import {useState} from 'react';
import {ArrowDown, ArrowUp, Download, FileUp, RotateCcw, Trash2} from 'lucide-react';
import {PDFDocument, StandardFonts, degrees, rgb} from 'pdf-lib';
import type {UtilityUiStrings} from '../../config/utilityI18n';
import {formatBytes} from '../../utils/textUtilities';
import {processJson} from '../../utils/devUtilities';

const INPUT_CLS =
  'mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#1E293B] focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';

function downloadBytes(bytes: Uint8Array, filename: string, mime = 'application/pdf') {
  const safeCopy = new Uint8Array(bytes.byteLength);
  safeCopy.set(bytes);
  const blob = new Blob([safeCopy], {type: mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/** Parse 1-based page selections like "1, 3-5, 8" into sorted 0-based unique indices. */
function parsePageRanges(spec: string, totalPages: number): number[] {
  const indices = new Set<number>();
  const parts = spec.split(',').map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = Math.max(1, Number(rangeMatch[1]));
      const end = Math.min(totalPages, Number(rangeMatch[2]));
      for (let p = Math.min(start, end); p <= Math.max(start, end); p++) {
        indices.add(p - 1);
      }
    } else if (/^\d+$/.test(part)) {
      const p = Number(part);
      if (p >= 1 && p <= totalPages) indices.add(p - 1);
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

/** RFC-4180 quote-safe CSV parser. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell);
        cell = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

async function imageFileToPngBytes(file: File): Promise<Uint8Array> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to decode image: ${file.name}`));
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Image conversion failed.');
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function PdfDocToolWidget({slug, ui}: {slug: string; ui: UtilityUiStrings}) {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [pageSpec, setPageSpec] = useState('1-2');
  const [splitMode, setSplitMode] = useState<'range' | 'individual'>('range');
  const [rotation, setRotation] = useState<90 | 180 | 270>(90);
  const [numPosition, setNumPosition] = useState<'bottom-center' | 'bottom-right' | 'top-right'>('bottom-center');
  const [startNumber, setStartNumber] = useState(1);
  const [imgFormat, setImgFormat] = useState<'png' | 'jpeg'>('png');
  const [renderedImages, setRenderedImages] = useState<Array<{page: number; dataUrl: string; name: string}>>([]);
  const [metadata, setMetadata] = useState<Array<{label: string; value: string}>>([]);
  const [textContent, setTextContent] = useState('');
  const [csvRows, setCsvRows] = useState<string[][]>([]);
  const [csvFilter, setCsvFilter] = useState('');
  const [jsonValidation, setJsonValidation] = useState<{ok: boolean; summary: string; formatted: string} | null>(null);
  const [pdfPageCount, setPdfPageCount] = useState<number | null>(null);

  const resetAll = () => {
    setFiles([]);
    setBusy(false);
    setError('');
    setStatus('');
    setRenderedImages([]);
    setMetadata([]);
    setTextContent('');
    setCsvRows([]);
    setCsvFilter('');
    setJsonValidation(null);
    setPdfPageCount(null);
  };

  const handleFilesSelected = async (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    setError('');
    setStatus('');
    setRenderedImages([]);
    setMetadata([]);
    const list = Array.from(incoming);

    if (slug === 'txt-file-viewer' || slug === 'csv-viewer' || slug === 'json-file-viewer') {
      const f = list[0];
      if (f.size > 10 * 1024 * 1024) {
        setError('File exceeds the 10 MB local browser preview limit.');
        return;
      }
      setFiles([f]);
      const raw = await f.text();
      if (slug === 'txt-file-viewer') {
        setTextContent(raw);
      } else if (slug === 'csv-viewer') {
        setCsvRows(parseCsv(raw));
      } else {
        const res = processJson(raw, 'format', 2);
        setJsonValidation({
          ok: res.ok,
          summary: res.ok
            ? `Valid JSON (${formatBytes(f.size, false).label})`
            : `${res.error ?? 'Invalid JSON'}${res.line ? ` (Line ${res.line}, Col ${res.column ?? 1})` : ''}`,
          formatted: res.ok ? res.output : raw,
        });
      }
      return;
    }

    if (slug === 'pdf-merge' || slug === 'image-to-pdf') {
      setFiles((prev) => [...prev, ...list]);
      return;
    }

    const single = list[0];
    setFiles([single]);
    if (single.type === 'application/pdf' || single.name.toLowerCase().endsWith('.pdf')) {
      try {
        const bytes = await single.arrayBuffer();
        const doc = await PDFDocument.load(bytes, {ignoreEncryption: true});
        setPdfPageCount(doc.getPageCount());
        if (slug === 'pdf-metadata-viewer') {
          setMetadata([
            {label: 'File name', value: single.name},
            {label: 'File size', value: formatBytes(single.size, false).label},
            {label: 'Pages', value: String(doc.getPageCount())},
            {label: 'Title', value: doc.getTitle() || '—'},
            {label: 'Author', value: doc.getAuthor() || '—'},
            {label: 'Subject', value: doc.getSubject() || '—'},
            {label: 'Creator', value: doc.getCreator() || '—'},
            {label: 'Producer', value: doc.getProducer() || '—'},
            {label: 'Keywords', value: doc.getKeywords() || '—'},
            {label: 'Created', value: doc.getCreationDate()?.toISOString() || '—'},
            {label: 'Modified', value: doc.getModificationDate()?.toISOString() || '—'},
            {label: 'Encrypted', value: doc.isEncrypted ? 'Yes' : 'No'},
          ]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to read PDF file.');
      }
    }
  };

  const moveFile = (index: number, delta: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const runAction = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError('');
    setStatus('');

    try {
      if (slug === 'pdf-merge') {
        if (files.length < 2) throw new Error('Select at least 2 PDF files to merge.');
        const merged = await PDFDocument.create();
        for (const file of files) {
          const doc = await PDFDocument.load(await file.arrayBuffer());
          const pages = await merged.copyPages(doc, doc.getPageIndices());
          pages.forEach((p) => merged.addPage(p));
        }
        const out = await merged.save();
        downloadBytes(out, 'merged.pdf');
        setStatus(`Merged ${files.length} files (${merged.getPageCount()} pages, ${formatBytes(out.byteLength, false).label}).`);
      } else if (slug === 'pdf-split') {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const total = src.getPageCount();
        if (splitMode === 'individual') {
          const cap = Math.min(total, 20);
          for (let i = 0; i < cap; i++) {
            const single = await PDFDocument.create();
            const [p] = await single.copyPages(src, [i]);
            single.addPage(p);
            const out = await single.save();
            downloadBytes(out, `page-${i + 1}.pdf`);
          }
          setStatus(`Downloaded ${cap} individual page PDF(s)${total > 20 ? ' (first 20 pages capped)' : ''}.`);
        } else {
          const idxs = parsePageRanges(pageSpec, total);
          if (idxs.length === 0) throw new Error(`Enter valid page numbers between 1 and ${total}.`);
          const outDoc = await PDFDocument.create();
          const pages = await outDoc.copyPages(src, idxs);
          pages.forEach((p) => outDoc.addPage(p));
          const out = await outDoc.save();
          downloadBytes(out, 'split-pages.pdf');
          setStatus(`Extracted ${idxs.length} page(s) into split-pages.pdf.`);
        }
      } else if (slug === 'pdf-rotate') {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        for (const page of src.getPages()) {
          const current = page.getRotation().angle;
          page.setRotation(degrees((current + rotation) % 360));
        }
        const out = await src.save();
        downloadBytes(out, 'rotated.pdf');
        setStatus(`Rotated all ${src.getPageCount()} pages by ${rotation}°.`);
      } else if (slug === 'pdf-page-extract') {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const idxs = parsePageRanges(pageSpec, src.getPageCount());
        if (idxs.length === 0) throw new Error(`Enter valid page numbers between 1 and ${src.getPageCount()}.`);
        const outDoc = await PDFDocument.create();
        const pages = await outDoc.copyPages(src, idxs);
        pages.forEach((p) => outDoc.addPage(p));
        const out = await outDoc.save();
        downloadBytes(out, 'extracted-pages.pdf');
        setStatus(`Extracted ${idxs.length} page(s) into extracted-pages.pdf.`);
      } else if (slug === 'pdf-page-delete') {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const total = src.getPageCount();
        const toDelete = new Set(parsePageRanges(pageSpec, total));
        if (toDelete.size === 0) throw new Error(`Enter page numbers to delete (1–${total}).`);
        const keep = Array.from({length: total}, (_, i) => i).filter((i) => !toDelete.has(i));
        if (keep.length === 0) throw new Error('Cannot delete every page. At least 1 page must remain.');
        const outDoc = await PDFDocument.create();
        const pages = await outDoc.copyPages(src, keep);
        pages.forEach((p) => outDoc.addPage(p));
        const out = await outDoc.save();
        downloadBytes(out, 'trimmed.pdf');
        setStatus(`Removed ${toDelete.size} page(s). ${keep.length} page(s) remaining.`);
      } else if (slug === 'image-to-pdf') {
        const outDoc = await PDFDocument.create();
        for (const file of files) {
          const isJpg = file.type === 'image/jpeg';
          const isPng = file.type === 'image/png';
          const img = isJpg
            ? await outDoc.embedJpg(await file.arrayBuffer())
            : isPng
              ? await outDoc.embedPng(await file.arrayBuffer())
              : await outDoc.embedPng(await imageFileToPngBytes(file));
          const page = outDoc.addPage([img.width, img.height]);
          page.drawImage(img, {x: 0, y: 0, width: img.width, height: img.height});
        }
        const out = await outDoc.save();
        downloadBytes(out, 'images.pdf');
        setStatus(`Created images.pdf with ${files.length} page(s) (${formatBytes(out.byteLength, false).label}).`);
      } else if (slug === 'pdf-page-number') {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const font = await src.embedFont(StandardFonts.Helvetica);
        const pages = src.getPages();
        pages.forEach((page, idx) => {
          const {width, height} = page.getSize();
          const label = `${startNumber + idx}`;
          const fontSize = 11;
          const textW = font.widthOfTextAtSize(label, fontSize);
          const x =
            numPosition === 'bottom-center'
              ? (width - textW) / 2
              : width - textW - 36;
          const y = numPosition === 'top-right' ? height - 30 : 24;
          page.drawText(label, {x, y, size: fontSize, font, color: rgb(0.2, 0.25, 0.35)});
        });
        const out = await src.save();
        downloadBytes(out, 'numbered.pdf');
        setStatus(`Added page numbers (${startNumber}–${startNumber + pages.length - 1}) to numbered.pdf.`);
      } else if (slug === 'pdf-compress') {
        const originalBytes = new Uint8Array(await files[0].arrayBuffer());
        const src = await PDFDocument.load(originalBytes);
        // Lossless object-stream repacking (no server upload, no destructive image loss)
        const repacked = await src.save({useObjectStreams: true, addDefaultPage: false});
        const before = originalBytes.byteLength;
        const after = repacked.byteLength;
        const delta = before - after;
        if (delta > 0) {
          const pct = ((delta / before) * 100).toFixed(1);
          downloadBytes(repacked, 'repacked.pdf');
          setStatus(`Losslessly reduced from ${formatBytes(before, false).label} to ${formatBytes(after, false).label} (−${pct}%).`);
        } else {
          setStatus(
            `This PDF is already tightly packed (${formatBytes(before, false).label} → ${formatBytes(after, false).label}). Browser-local lossless repacking did not reduce its size — no altered file was forced.`
          );
        }
      } else if (slug === 'pdf-to-image') {
        // Dynamic import keeps Node SSR prerendering safe from missing DOMMatrix
        const pdfjsLib = await import('pdfjs-dist');
        const workerMod = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;
        const bytes = new Uint8Array(await files[0].arrayBuffer());
        const pdf = await pdfjsLib.getDocument({data: bytes}).promise;
        const cap = Math.min(pdf.numPages, 20);
        const results: Array<{page: number; dataUrl: string; name: string}> = [];
        for (let i = 1; i <= cap; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({scale: 1.5});
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;
          if (imgFormat === 'jpeg') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          await page.render({canvasContext: ctx, viewport, canvas}).promise;
          const mime = imgFormat === 'jpeg' ? 'image/jpeg' : 'image/png';
          const dataUrl = canvas.toDataURL(mime, 0.92);
          results.push({page: i, dataUrl, name: `page-${i}.${imgFormat === 'jpeg' ? 'jpg' : 'png'}`});
        }
        setRenderedImages(results);
        setStatus(`Rendered ${results.length} page(s)${pdf.numPages > 20 ? ` (first 20 of ${pdf.numPages} pages)` : ''}.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF processing failed.');
    } finally {
      setBusy(false);
    }
  };

  const accept =
    slug === 'image-to-pdf'
      ? 'image/png,image/jpeg,image/webp'
      : slug === 'txt-file-viewer'
        ? '.txt,.log,.md,text/plain'
        : slug === 'csv-viewer'
          ? '.csv,text/csv'
          : slug === 'json-file-viewer'
            ? '.json,application/json'
            : 'application/pdf,.pdf';
  const multiple = slug === 'pdf-merge' || slug === 'image-to-pdf';

  const csvHeader = csvRows[0] ?? [];
  const csvBody = csvRows.slice(1).filter((r) => {
    const f = csvFilter.trim().toLowerCase();
    if (!f) return true;
    return r.some((cell) => cell.toLowerCase().includes(f));
  });

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-white px-6 py-8 text-center transition-colors hover:border-[#2B63B8] hover:bg-[#F8FBFF]">
        <FileUp className="h-8 w-8 text-[#2B63B8]" aria-hidden="true" />
        <span className="mt-2 text-sm font-bold text-[#1E334A]">{ui.uploadPrompt}</span>
        <span className="mt-1 text-xs text-[#64748B]">
          {slug === 'image-to-pdf'
            ? 'Supports JPG, PNG, WebP (multiple files)'
            : slug === 'txt-file-viewer'
              ? 'Local TXT/LOG/MD file (max 10 MB)'
              : slug === 'csv-viewer'
                ? 'RFC-4180 CSV file (max 10 MB, 500-row preview)'
                : slug === 'json-file-viewer'
                  ? 'Local JSON file (max 10 MB)'
                  : multiple
                    ? 'Select 2 or more PDF files'
                    : 'Select a PDF file'}
        </span>
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            void handleFilesSelected(e.target.files);
            e.target.value = '';
          }}
          className="sr-only"
        />
      </label>

      {files.length > 0 && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <span className="text-xs font-bold text-[#1E334A]">
              Selected files ({files.length}){pdfPageCount ? ` · ${pdfPageCount} page(s)` : ''}
            </span>
            <button type="button" onClick={resetAll} className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#1E334A]">
              <RotateCcw className="h-3.5 w-3.5" /> {ui.reset}
            </button>
          </div>
          <ul className="divide-y divide-[#F1F5F9]">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 py-2 text-xs">
                <span className="truncate font-medium text-[#1E293B]">
                  {i + 1}. {f.name} <span className="text-[#64748B]">({formatBytes(f.size, false).label})</span>
                </span>
                {multiple && (
                  <span className="flex shrink-0 items-center gap-1">
                    <button type="button" onClick={() => moveFile(i, -1)} disabled={i === 0} aria-label="Move up" className="rounded p-1 text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => moveFile(i, 1)} disabled={i === files.length - 1} aria-label="Move down" className="rounded p-1 text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))} aria-label="Remove file" className="rounded p-1 text-[#B64758] hover:bg-[#FFF5F6]"><Trash2 className="h-3.5 w-3.5" /></button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Specific tool controls */}
      {slug === 'pdf-split' && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Split mode</label>
            <select value={splitMode} onChange={(e) => setSplitMode(e.target.value as 'range' | 'individual')} className={INPUT_CLS}>
              <option value="range">Extract page range to 1 PDF</option>
              <option value="individual">Download each page separately (max 20)</option>
            </select>
          </div>
          {splitMode === 'range' && (
            <div>
              <label className="text-xs font-semibold text-[#1E334A]">Page range (e.g. 1-3, 5)</label>
              <input type="text" value={pageSpec} onChange={(e) => setPageSpec(e.target.value)} className={INPUT_CLS} />
            </div>
          )}
        </div>
      )}

      {(slug === 'pdf-page-extract' || slug === 'pdf-page-delete') && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <label className="text-xs font-semibold text-[#1E334A]">
            {slug === 'pdf-page-delete' ? 'Pages to delete (e.g. 2, 4-5)' : 'Pages to extract (e.g. 1, 3-4)'}
          </label>
          <input type="text" value={pageSpec} onChange={(e) => setPageSpec(e.target.value)} className={INPUT_CLS} />
        </div>
      )}

      {slug === 'pdf-rotate' && (
        <div className="flex flex-wrap gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-4">
          {([90, 180, 270] as const).map((deg) => (
            <button
              key={deg}
              type="button"
              onClick={() => setRotation(deg)}
              className={`min-h-[38px] rounded-lg border px-4 text-xs font-semibold ${
                rotation === deg ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'
              }`}
            >
              Rotate {deg}° clockwise
            </button>
          ))}
        </div>
      )}

      {slug === 'pdf-page-number' && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Position</label>
            <select value={numPosition} onChange={(e) => setNumPosition(e.target.value as typeof numPosition)} className={INPUT_CLS}>
              <option value="bottom-center">Bottom center</option>
              <option value="bottom-right">Bottom right</option>
              <option value="top-right">Top right</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Starting number</label>
            <input type="number" min={1} value={startNumber} onChange={(e) => setStartNumber(Math.max(1, Number(e.target.value) || 1))} className={INPUT_CLS} />
          </div>
        </div>
      )}

      {slug === 'pdf-to-image' && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <label className="text-xs font-semibold text-[#1E334A]">Output image format</label>
          <select value={imgFormat} onChange={(e) => setImgFormat(e.target.value as 'png' | 'jpeg')} className={INPUT_CLS}>
            <option value="png">PNG (lossless)</option>
            <option value="jpeg">JPG (white background)</option>
          </select>
        </div>
      )}

      {slug === 'pdf-compress' && (
        <p className="rounded-xl border border-[#D5E4F7] bg-[#F8FBFF] p-3.5 text-xs leading-relaxed text-[#475569]">
          This tool performs lossless PDF object-stream repacking locally inside your browser. Already-compressed scanned PDFs may not shrink further; if size does not decrease, we tell you honestly instead of forcing a larger file.
        </p>
      )}

      {/* Action button for PDF mutators/converters */}
      {!['pdf-metadata-viewer', 'txt-file-viewer', 'csv-viewer', 'json-file-viewer'].includes(slug) && (
        <button
          type="button"
          disabled={files.length === 0 || busy}
          onClick={() => void runAction()}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2B63B8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1E4F96] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          <span>{busy ? ui.processing : ui.download}</span>
        </button>
      )}

      {error && (
        <p className="rounded-xl border border-[#F5D0D6] bg-[#FFF5F6] p-3.5 text-xs font-semibold text-[#B64758]">
          {ui.errorPrefix}: {error}
        </p>
      )}
      {status && (
        <p className="rounded-xl border border-[#CBE9DC] bg-[#EAF6F1] p-3.5 text-xs font-semibold text-[#247A59]">
          {status}
        </p>
      )}

      {/* PDF-to-Image gallery */}
      {renderedImages.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {renderedImages.map((img) => (
            <div key={img.page} className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white p-3">
              <img src={img.dataUrl} alt={`PDF Page ${img.page}`} className="w-full rounded border border-[#E2E8F0]" />
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#475569]">Page {img.page}</span>
                <a href={img.dataUrl} download={img.name} className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8] hover:underline">
                  <Download className="h-3.5 w-3.5" /> {ui.download}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Metadata viewer */}
      {slug === 'pdf-metadata-viewer' && metadata.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-[#D5E4F7] bg-white">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-[#F1F5F9]">
              {metadata.map((m) => (
                <tr key={m.label}>
                  <th className="w-36 bg-[#F8FBFF] px-4 py-2.5 text-xs font-bold text-[#1E334A]">{m.label}</th>
                  <td className="break-all px-4 py-2.5 font-mono text-xs text-[#334155]">{m.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TXT Viewer */}
      {slug === 'txt-file-viewer' && textContent && (
        <pre className="max-h-[480px] overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-[#E2E8F0] bg-white p-4 font-mono text-xs leading-relaxed text-[#1E293B]">
          {textContent}
        </pre>
      )}

      {/* CSV Viewer */}
      {slug === 'csv-viewer' && csvRows.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              type="search"
              value={csvFilter}
              onChange={(e) => setCsvFilter(e.target.value)}
              placeholder="Filter rows…"
              className="w-full max-w-xs rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs"
            />
            <span className="text-xs text-[#64748B]">
              Showing {Math.min(csvBody.length, 500)} of {csvBody.length} rows
            </span>
          </div>
          <div className="max-h-[460px] overflow-auto rounded-2xl border border-[#E2E8F0] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-[#F8FBFF]">
                <tr>
                  {csvHeader.map((h, i) => (
                    <th key={i} className="whitespace-nowrap border-b border-[#D5E4F7] px-3 py-2 font-bold text-[#1E334A]">{h || `Col ${i + 1}`}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {csvBody.slice(0, 500).map((row, ri) => (
                  <tr key={ri}>
                    {csvHeader.map((_, ci) => (
                      <td key={ci} className="whitespace-nowrap px-3 py-2 text-[#334155]">{row[ci] ?? ''}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* JSON File Viewer */}
      {slug === 'json-file-viewer' && jsonValidation && (
        <div className="space-y-3">
          <p
            className={`rounded-xl border p-3 text-xs font-semibold ${
              jsonValidation.ok
                ? 'border-[#CBE9DC] bg-[#EAF6F1] text-[#247A59]'
                : 'border-[#F5D0D6] bg-[#FFF5F6] text-[#B64758]'
            }`}
          >
            {jsonValidation.summary}
          </p>
          <pre className="max-h-[480px] overflow-auto rounded-2xl border border-[#E2E8F0] bg-[#0F172A] p-4 font-mono text-xs leading-relaxed text-[#E2E8F0]">
            {jsonValidation.formatted}
          </pre>
        </div>
      )}
    </div>
  );
}
