import {useState} from 'react';
import {ArrowDown, ArrowUp, Download, FileUp, RotateCcw, RotateCw, Trash2, Undo2} from 'lucide-react';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {getStage4UiStrings} from '../../config/stage4ToolsI18n';
import type {UtilityUiStrings} from '../../config/utilityI18n';
import {formatBytes} from '../../utils/textUtilities';
import {processJson} from '../../utils/devUtilities';

const INPUT_CLS =
  'mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#1E293B] focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';

const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB local browser safety limit
const MAX_TEXT_FILE_BYTES = 10 * 1024 * 1024; // 10 MB preview limit

interface EditablePageItem {
  originalIndex: number;
  rotationDelta: 0 | 90 | 180 | 270;
  deleted: boolean;
}

interface EditableMetadata {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
}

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

function friendlyPdfError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? 'Unknown PDF error.');
  if (/encrypt|password/i.test(msg)) {
    return 'This PDF is password-protected or encrypted. Remove the password before processing it in your browser.';
  }
  if (/invalid pdf|failed to parse|no pdf header|corrupt/i.test(msg)) {
    return 'Could not parse this file as a valid PDF. It may be corrupted or not a real PDF document.';
  }
  return msg;
}

/** Parse 1-based page selections like "1, 3-5, 8" into sorted 0-based unique indices. */
function parsePageRanges(spec: string, totalPages: number): number[] {
  const trimmed = spec.trim();
  if (!trimmed) return [];
  const indices = new Set<number>();
  const parts = trimmed.split(',').map((s) => s.trim()).filter(Boolean);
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

export function PdfDocToolWidget({
  slug,
  ui,
  locale = 'en-US',
}: {
  slug: string;
  ui: UtilityUiStrings;
  locale?: GlobalLocaleCode;
}) {
  const stage4Ui = getStage4UiStrings(locale);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [pageSpec, setPageSpec] = useState('1-2');
  const [splitMode, setSplitMode] = useState<'range' | 'individual'>('range');
  const [rotation, setRotation] = useState<90 | 180 | 270>(90);

  // Page number options
  const [numPosition, setNumPosition] = useState<'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-right'>('bottom-center');
  const [numFormat, setNumFormat] = useState<'plain' | 'of-total' | 'dashed'>('plain');
  const [numFontSize, setNumFontSize] = useState(11);
  const [numRangeSpec, setNumRangeSpec] = useState('');
  const [startNumber, setStartNumber] = useState(1);

  // Image-to-PDF options
  const [imgPdfSize, setImgPdfSize] = useState<'original' | 'a4' | 'letter'>('original');
  const [imgPdfOrient, setImgPdfOrient] = useState<'portrait' | 'landscape'>('portrait');
  const [imgPdfMargin, setImgPdfMargin] = useState<'none' | 'normal'>('none');

  // PDF-to-Image options
  const [imgFormat, setImgFormat] = useState<'png' | 'jpeg'>('png');
  const [renderScale, setRenderScale] = useState<1 | 1.5 | 2>(1.5);
  const [renderedImages, setRenderedImages] = useState<Array<{page: number; dataUrl: string; name: string}>>([]);

  // Compress options
  const [compressMode, setCompressMode] = useState<'lossless' | 'raster'>('lossless');
  const [rasterQuality, setRasterQuality] = useState(72);
  const [rasterScale, setRasterScale] = useState<1 | 1.25 | 1.5>(1.25);

  // Watermark options
  const [wmText, setWmText] = useState('CONFIDENTIAL');
  const [wmPosition, setWmPosition] = useState<'center' | 'bottom-right' | 'top-left' | 'diagonal-grid'>('center');
  const [wmFontSize, setWmFontSize] = useState(42);
  const [wmOpacity, setWmOpacity] = useState(0.25);
  const [wmAngle, setWmAngle] = useState(35);
  const [wmRangeSpec, setWmRangeSpec] = useState('');

  // Interactive page editor state
  const [pageItems, setPageItems] = useState<EditablePageItem[]>([]);

  // Metadata viewer + editor
  const [metadata, setMetadata] = useState<Array<{label: string; value: string}>>([]);
  const [editMeta, setEditMeta] = useState<EditableMetadata>({
    title: '',
    author: '',
    subject: '',
    keywords: '',
    creator: '',
    producer: '',
  });

  // Viewers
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
    setPageItems([]);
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
    setPageItems([]);
    const list = Array.from(incoming);

    if (slug === 'txt-file-viewer' || slug === 'csv-viewer' || slug === 'json-file-viewer') {
      const f = list[0];
      if (f.size > MAX_TEXT_FILE_BYTES) {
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

    if (slug === 'image-to-pdf') {
      const oversized = list.find((f) => f.size > 25 * 1024 * 1024);
      if (oversized) {
        setError(`"${oversized.name}" exceeds the 25 MB per-image browser limit.`);
        return;
      }
      setFiles((prev) => [...prev, ...list]);
      return;
    }

    const oversizedPdf = list.find((f) => f.size > MAX_PDF_BYTES);
    if (oversizedPdf) {
      setError(`"${oversizedPdf.name}" exceeds the 50 MB local PDF limit.`);
      return;
    }

    if (slug === 'pdf-merge') {
      setFiles((prev) => [...prev, ...list]);
      return;
    }

    const single = list[0];
    setFiles([single]);
    if (single.type === 'application/pdf' || single.name.toLowerCase().endsWith('.pdf')) {
      try {
        const {PDFDocument} = await import('pdf-lib');
        const bytes = await single.arrayBuffer();
        const doc = await PDFDocument.load(bytes, {ignoreEncryption: true});
        const count = doc.getPageCount();
        setPdfPageCount(count);

        if (slug === 'pdf-page-editor') {
          setPageItems(
            Array.from({length: count}, (_, i) => ({
              originalIndex: i,
              rotationDelta: 0 as const,
              deleted: false,
            }))
          );
        }

        if (slug === 'pdf-metadata-viewer') {
          const title = doc.getTitle() || '';
          const author = doc.getAuthor() || '';
          const subject = doc.getSubject() || '';
          const keywords = doc.getKeywords() || '';
          const creator = doc.getCreator() || '';
          const producer = doc.getProducer() || '';
          setEditMeta({title, author, subject, keywords, creator, producer});
          setMetadata([
            {label: 'File name', value: single.name},
            {label: 'File size', value: formatBytes(single.size, false).label},
            {label: 'Pages', value: String(count)},
            {label: 'Created', value: doc.getCreationDate()?.toISOString() || '—'},
            {label: 'Modified', value: doc.getModificationDate()?.toISOString() || '—'},
            {label: 'Encrypted', value: doc.isEncrypted ? 'Yes' : 'No'},
          ]);
        }
      } catch (err) {
        setError(friendlyPdfError(err));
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

  const movePageItem = (index: number, delta: -1 | 1) => {
    setPageItems((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const rotatePageItem = (index: number) => {
    setPageItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? {...item, rotationDelta: ((item.rotationDelta + 90) % 360) as 0 | 90 | 180 | 270}
          : item
      )
    );
  };

  const toggleDeletePageItem = (index: number) => {
    setPageItems((prev) =>
      prev.map((item, i) => (i === index ? {...item, deleted: !item.deleted} : item))
    );
  };

  const saveEditedMetadata = async () => {
    if (!files[0]) return;
    setBusy(true);
    setError('');
    setStatus('');
    try {
      const {PDFDocument} = await import('pdf-lib');
      const doc = await PDFDocument.load(await files[0].arrayBuffer());
      doc.setTitle(editMeta.title);
      doc.setAuthor(editMeta.author);
      doc.setSubject(editMeta.subject);
      doc.setKeywords(
        editMeta.keywords
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      );
      doc.setCreator(editMeta.creator);
      doc.setProducer(editMeta.producer);
      doc.setModificationDate(new Date());
      const out = await doc.save();
      downloadBytes(out, 'metadata-updated.pdf');
      setStatus(`Saved updated metadata into metadata-updated.pdf (${formatBytes(out.byteLength, false).label}).`);
    } catch (err) {
      setError(friendlyPdfError(err));
    } finally {
      setBusy(false);
    }
  };

  const runAction = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError('');
    setStatus('');

    try {
      const {PDFDocument, StandardFonts, degrees, rgb} = await import('pdf-lib');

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
      } else if (slug === 'pdf-page-editor') {
        const kept = pageItems.filter((item) => !item.deleted);
        if (kept.length === 0) throw new Error('Cannot remove every page. Restore at least 1 page before saving.');
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(src, kept.map((k) => k.originalIndex));
        copied.forEach((page, i) => {
          const delta = kept[i].rotationDelta;
          if (delta !== 0) {
            const current = page.getRotation().angle;
            page.setRotation(degrees((current + delta) % 360));
          }
          outDoc.addPage(page);
        });
        const out = await outDoc.save();
        downloadBytes(out, 'edited-pages.pdf');
        setStatus(`Saved ${kept.length} reordered/edited page(s) into edited-pages.pdf (${formatBytes(out.byteLength, false).label}).`);
      } else if (slug === 'pdf-watermark') {
        const text = wmText.trim();
        if (!text) throw new Error('Enter watermark text before downloading.');
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const font = await src.embedFont(StandardFonts.HelveticaBold);
        const pages = src.getPages();
        const targetIdxs = wmRangeSpec.trim()
          ? new Set(parsePageRanges(wmRangeSpec, pages.length))
          : new Set(pages.map((_, i) => i));
        if (targetIdxs.size === 0) throw new Error(`Enter valid page range between 1 and ${pages.length}.`);
        const size = Math.max(8, Math.min(120, wmFontSize));
        const opacity = Math.max(0.05, Math.min(0.95, wmOpacity));
        const color = rgb(0.28, 0.35, 0.45);
        pages.forEach((page, idx) => {
          if (!targetIdxs.has(idx)) return;
          const {width, height} = page.getSize();
          const textW = font.widthOfTextAtSize(text, size);
          if (wmPosition === 'diagonal-grid') {
            const stepX = Math.max(180, textW + 70);
            const stepY = Math.max(130, size * 3.4);
            for (let y = 40; y < height + 40; y += stepY) {
              for (let x = 20; x < width + 20; x += stepX) {
                page.drawText(text, {x, y, size: Math.min(size, 32), font, color, opacity, rotate: degrees(wmAngle)});
              }
            }
          } else if (wmPosition === 'bottom-right') {
            page.drawText(text, {x: Math.max(20, width - textW - 28), y: 28, size: Math.min(size, 28), font, color, opacity});
          } else if (wmPosition === 'top-left') {
            page.drawText(text, {x: 28, y: Math.max(28, height - size - 20), size: Math.min(size, 28), font, color, opacity});
          } else {
            page.drawText(text, {
              x: (width - textW) / 2,
              y: height / 2 - size / 3,
              size,
              font,
              color,
              opacity,
              rotate: degrees(wmAngle),
            });
          }
        });
        const out = await src.save();
        downloadBytes(out, 'watermarked.pdf');
        setStatus(`Stamped watermark on ${targetIdxs.size} page(s) in watermarked.pdf. Note: Helvetica supports standard Latin/ASCII characters.`);
      } else if (slug === 'image-to-pdf') {
        const outDoc = await PDFDocument.create();
        const marginPt = imgPdfMargin === 'normal' ? 32 : 0;
        const pageDims: Record<'a4' | 'letter', [number, number]> = {
          a4: [595.28, 841.89],
          letter: [612, 792],
        };
        for (const file of files) {
          const isJpg = file.type === 'image/jpeg';
          const isPng = file.type === 'image/png';
          const img = isJpg
            ? await outDoc.embedJpg(await file.arrayBuffer())
            : isPng
              ? await outDoc.embedPng(await file.arrayBuffer())
              : await outDoc.embedPng(await imageFileToPngBytes(file));
          if (imgPdfSize === 'original') {
            const page = outDoc.addPage([img.width + marginPt * 2, img.height + marginPt * 2]);
            page.drawImage(img, {x: marginPt, y: marginPt, width: img.width, height: img.height});
          } else {
            const [baseW, baseH] = pageDims[imgPdfSize];
            const pw = imgPdfOrient === 'landscape' ? baseH : baseW;
            const ph = imgPdfOrient === 'landscape' ? baseW : baseH;
            const availW = pw - marginPt * 2;
            const availH = ph - marginPt * 2;
            const ratio = Math.min(availW / img.width, availH / img.height);
            const dw = img.width * ratio;
            const dh = img.height * ratio;
            const page = outDoc.addPage([pw, ph]);
            page.drawImage(img, {x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh});
          }
        }
        const out = await outDoc.save();
        downloadBytes(out, 'images.pdf');
        setStatus(`Created images.pdf with ${files.length} page(s) (${formatBytes(out.byteLength, false).label}).`);
      } else if (slug === 'pdf-page-number') {
        const src = await PDFDocument.load(await files[0].arrayBuffer());
        const font = await src.embedFont(StandardFonts.Helvetica);
        const pages = src.getPages();
        const targetIdxs = numRangeSpec.trim()
          ? new Set(parsePageRanges(numRangeSpec, pages.length))
          : new Set(pages.map((_, i) => i));
        if (targetIdxs.size === 0) throw new Error(`Enter valid page numbers between 1 and ${pages.length}.`);
        const fontSize = Math.max(8, Math.min(28, numFontSize));
        let printed = 0;
        pages.forEach((page, idx) => {
          if (!targetIdxs.has(idx)) return;
          const {width, height} = page.getSize();
          const num = startNumber + printed;
          printed++;
          const label =
            numFormat === 'of-total'
              ? `${num} / ${targetIdxs.size + startNumber - 1}`
              : numFormat === 'dashed'
                ? `- ${num} -`
                : `${num}`;
          const textW = font.widthOfTextAtSize(label, fontSize);
          const x =
            numPosition === 'bottom-center'
              ? (width - textW) / 2
              : numPosition === 'bottom-left'
                ? 36
                : width - textW - 36;
          const y = numPosition === 'top-right' ? height - 30 : 24;
          page.drawText(label, {x, y, size: fontSize, font, color: rgb(0.2, 0.25, 0.35)});
        });
        const out = await src.save();
        downloadBytes(out, 'numbered.pdf');
        setStatus(`Added page numbers to ${printed} page(s) in numbered.pdf.`);
      } else if (slug === 'pdf-compress') {
        const originalBytes = new Uint8Array(await files[0].arrayBuffer());
        const before = originalBytes.byteLength;
        if (compressMode === 'lossless') {
          const src = await PDFDocument.load(originalBytes);
          const repacked = await src.save({useObjectStreams: true, addDefaultPage: false});
          const after = repacked.byteLength;
          const delta = before - after;
          if (delta > 0) {
            const pct = ((delta / before) * 100).toFixed(1);
            downloadBytes(repacked, 'compressed-lossless.pdf');
            setStatus(`Losslessly reduced from ${formatBytes(before, false).label} to ${formatBytes(after, false).label} (−${pct}%).`);
          } else {
            setStatus(
              `Already tightly packed (${formatBytes(before, false).label} → ${formatBytes(after, false).label}). Lossless repacking did not reduce size, so no larger file was downloaded. Try Raster mode only if selectable text is not required.`
            );
          }
        } else {
          // Optional rasterized JPEG re-encoding (honestly converts text to images)
          const pdfjsLib = await import('pdfjs-dist');
          const workerMod = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
          pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;
          const pdf = await pdfjsLib.getDocument({data: originalBytes}).promise;
          const cap = Math.min(pdf.numPages, 30);
          const outDoc = await PDFDocument.create();
          for (let i = 1; i <= cap; i++) {
            const page = await pdf.getPage(i);
            const origVp = page.getViewport({scale: 1});
            const renderVp = page.getViewport({scale: rasterScale});
            const canvas = document.createElement('canvas');
            canvas.width = Math.ceil(renderVp.width);
            canvas.height = Math.ceil(renderVp.height);
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({canvasContext: ctx, viewport: renderVp, canvas}).promise;
            const blob = await new Promise<Blob | null>((resolve) =>
              canvas.toBlob(resolve, 'image/jpeg', Math.max(0.25, Math.min(0.95, rasterQuality / 100)))
            );
            if (!blob) continue;
            const jpg = await outDoc.embedJpg(await blob.arrayBuffer());
            const p = outDoc.addPage([origVp.width, origVp.height]);
            p.drawImage(jpg, {x: 0, y: 0, width: origVp.width, height: origVp.height});
          }
          const out = await outDoc.save({useObjectStreams: true});
          const after = out.byteLength;
          if (after < before) {
            const pct = (((before - after) / before) * 100).toFixed(1);
            downloadBytes(out, 'compressed-raster.pdf');
            setStatus(
              `Raster-compressed ${cap} page(s)${pdf.numPages > 30 ? ` (first 30 of ${pdf.numPages})` : ''}: ${formatBytes(before, false).label} → ${formatBytes(after, false).label} (−${pct}%). Text is now rasterized as images.`
            );
          } else {
            setStatus(
              `Raster output (${formatBytes(after, false).label}) was not smaller than the original (${formatBytes(before, false).label}). Lower the quality/scale or keep the original file.`
            );
          }
        }
      } else if (slug === 'pdf-to-image') {
        const pdfjsLib = await import('pdfjs-dist');
        const workerMod = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;
        const bytes = new Uint8Array(await files[0].arrayBuffer());
        const pdf = await pdfjsLib.getDocument({data: bytes}).promise;
        const cap = Math.min(pdf.numPages, 20);
        const results: Array<{page: number; dataUrl: string; name: string}> = [];
        for (let i = 1; i <= cap; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({scale: renderScale});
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
        setStatus(`Rendered ${results.length} page(s) at ${renderScale}×${pdf.numPages > 20 ? ` (first 20 of ${pdf.numPages} pages)` : ''}.`);
      }
    } catch (err) {
      setError(friendlyPdfError(err));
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
            ? 'JPG, PNG, WebP (multiple files, max 25 MB each)'
            : slug === 'txt-file-viewer'
              ? 'Local TXT/LOG/MD file (max 10 MB)'
              : slug === 'csv-viewer'
                ? 'RFC-4180 CSV file (max 10 MB, 500-row preview)'
                : slug === 'json-file-viewer'
                  ? 'Local JSON file (max 10 MB)'
                  : multiple
                    ? 'Select 2 or more PDF files (max 50 MB each)'
                    : 'Select a PDF file (max 50 MB, processed locally)'}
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

      {slug === 'pdf-page-editor' && pageItems.length > 0 && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#1E334A]">
              Page Order &amp; Edits ({pageItems.filter((p) => !p.deleted).length} kept / {pageItems.length} total)
            </h2>
            <button
              type="button"
              onClick={() =>
                setPageItems(
                  Array.from({length: pdfPageCount ?? pageItems.length}, (_, i) => ({
                    originalIndex: i,
                    rotationDelta: 0 as const,
                    deleted: false,
                  }))
                )
              }
              className="min-h-[36px] rounded-lg px-2 text-xs font-semibold text-[#64748B] hover:text-[#1E334A]"
            >
              Restore original order
            </button>
          </div>
          {pageItems.every((p) => p.deleted) && (
            <p
              role="alert"
              className="mb-3 rounded-xl border border-[#F5D0D6] bg-[#FFF5F6] px-3.5 py-2.5 text-xs font-semibold text-[#B64758]"
            >
              {stage4Ui.allPagesDeletedWarning}
            </p>
          )}
          <ul className="divide-y divide-[#F1F5F9]">
            {pageItems.map((item, idx) => (
              <li
                key={`${item.originalIndex}-${idx}`}
                className={`flex flex-col gap-2.5 py-3 text-xs sm:flex-row sm:items-center sm:justify-between ${
                  item.deleted ? 'opacity-55' : ''
                }`}
              >
                <span className={`font-semibold text-[#1E334A] tabular-nums ${item.deleted ? 'line-through' : ''}`}>
                  Pos {idx + 1} · Original page {item.originalIndex + 1}
                  {item.rotationDelta > 0 && (
                    <span className="ml-2 font-mono text-[#2B63B8]">+{item.rotationDelta}°</span>
                  )}
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => movePageItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move page up"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => movePageItem(idx, 1)}
                    disabled={idx === pageItems.length - 1}
                    aria-label="Move page down"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => rotatePageItem(idx)}
                    aria-label="Rotate page 90 degrees"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 text-xs font-semibold text-[#1E334A] hover:bg-[#EEF4FC]"
                  >
                    <RotateCw className="h-3.5 w-3.5" /> 90°
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleDeletePageItem(idx)}
                    aria-label={item.deleted ? 'Restore page' : 'Delete page'}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold ${
                      item.deleted
                        ? 'border-[#CBE9DC] bg-[#EAF6F1] text-[#247A59]'
                        : 'border-[#F5D0D6] bg-[#FFF5F6] text-[#B64758]'
                    }`}
                  >
                    {item.deleted ? <Undo2 className="h-3.5 w-3.5" /> : <Trash2 className="h-3.5 w-3.5" />}
                    {item.deleted ? 'Restore' : 'Delete'}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {slug === 'pdf-watermark' && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-2">
            <label className="text-xs font-semibold text-[#1E334A]">Watermark text (Latin/ASCII)</label>
            <input type="text" value={wmText} onChange={(e) => setWmText(e.target.value)} maxLength={60} className={INPUT_CLS} />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Placement</label>
            <select value={wmPosition} onChange={(e) => setWmPosition(e.target.value as typeof wmPosition)} className={INPUT_CLS}>
              <option value="center">Center (angled)</option>
              <option value="diagonal-grid">Diagonal repeating grid</option>
              <option value="bottom-right">Bottom right</option>
              <option value="top-left">Top left</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Font size ({wmFontSize} pt)</label>
            <input type="range" min={12} max={96} value={wmFontSize} onChange={(e) => setWmFontSize(Number(e.target.value))} className="mt-2.5 w-full accent-[#2B63B8]" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Opacity ({Math.round(wmOpacity * 100)}%)</label>
            <input type="range" min={10} max={90} value={Math.round(wmOpacity * 100)} onChange={(e) => setWmOpacity(Number(e.target.value) / 100)} className="mt-2.5 w-full accent-[#2B63B8]" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Rotation angle ({wmAngle}°)</label>
            <input type="range" min={-60} max={60} value={wmAngle} onChange={(e) => setWmAngle(Number(e.target.value))} className="mt-2.5 w-full accent-[#2B63B8]" />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="text-xs font-semibold text-[#1E334A]">Page range (optional, e.g. 1-3, 5 — blank = all pages)</label>
            <input type="text" value={wmRangeSpec} onChange={(e) => setWmRangeSpec(e.target.value)} placeholder="All pages" className={INPUT_CLS} />
          </div>
        </div>
      )}

      {slug === 'image-to-pdf' && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-3">
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Page size</label>
            <select value={imgPdfSize} onChange={(e) => setImgPdfSize(e.target.value as typeof imgPdfSize)} className={INPUT_CLS}>
              <option value="original">Match image size</option>
              <option value="a4">A4 (210 × 297 mm)</option>
              <option value="letter">US Letter (8.5 × 11 in)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Orientation</label>
            <select value={imgPdfOrient} onChange={(e) => setImgPdfOrient(e.target.value as typeof imgPdfOrient)} disabled={imgPdfSize === 'original'} className={`${INPUT_CLS} disabled:opacity-50`}>
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Page margin</label>
            <select value={imgPdfMargin} onChange={(e) => setImgPdfMargin(e.target.value as typeof imgPdfMargin)} className={INPUT_CLS}>
              <option value="none">None (edge-to-edge)</option>
              <option value="normal">Normal (32 pt)</option>
            </select>
          </div>
        </div>
      )}

      {slug === 'pdf-page-number' && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Position</label>
            <select value={numPosition} onChange={(e) => setNumPosition(e.target.value as typeof numPosition)} className={INPUT_CLS}>
              <option value="bottom-center">Bottom center</option>
              <option value="bottom-right">Bottom right</option>
              <option value="bottom-left">Bottom left</option>
              <option value="top-right">Top right</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Format</label>
            <select value={numFormat} onChange={(e) => setNumFormat(e.target.value as typeof numFormat)} className={INPUT_CLS}>
              <option value="plain">1, 2, 3</option>
              <option value="of-total">1 / N</option>
              <option value="dashed">- 1 -</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Start # / Font pt</label>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min={1} value={startNumber} onChange={(e) => setStartNumber(Math.max(1, Number(e.target.value) || 1))} className={INPUT_CLS} aria-label="Starting number" />
              <input type="number" min={8} max={28} value={numFontSize} onChange={(e) => setNumFontSize(Number(e.target.value) || 11)} className={INPUT_CLS} aria-label="Font size" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Page range (optional)</label>
            <input type="text" value={numRangeSpec} onChange={(e) => setNumRangeSpec(e.target.value)} placeholder="All pages" className={INPUT_CLS} />
          </div>
        </div>
      )}

      {slug === 'pdf-to-image' && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Output image format</label>
            <select value={imgFormat} onChange={(e) => setImgFormat(e.target.value as 'png' | 'jpeg')} className={INPUT_CLS}>
              <option value="png">PNG (lossless)</option>
              <option value="jpeg">JPG (white background)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Resolution scale</label>
            <select value={renderScale} onChange={(e) => setRenderScale(Number(e.target.value) as 1 | 1.5 | 2)} className={INPUT_CLS}>
              <option value={1}>1× (Fast / smaller)</option>
              <option value={1.5}>1.5× (Balanced)</option>
              <option value={2}>2× (Sharp / print)</option>
            </select>
          </div>
        </div>
      )}

      {slug === 'pdf-compress' && (
        <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCompressMode('lossless')}
              className={`min-h-[38px] rounded-lg border px-4 text-xs font-semibold ${
                compressMode === 'lossless' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'
              }`}
            >
              Lossless repack (keeps selectable text)
            </button>
            <button
              type="button"
              onClick={() => setCompressMode('raster')}
              className={`min-h-[38px] rounded-lg border px-4 text-xs font-semibold ${
                compressMode === 'raster' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'
              }`}
            >
              Raster JPEG optimization (image-heavy PDFs)
            </button>
          </div>
          {compressMode === 'lossless' ? (
            <p className="rounded-xl border border-[#D5E4F7] bg-[#F8FBFF] p-3 text-xs leading-relaxed text-[#475569]">
              Performs lossless PDF object-stream repacking locally inside your browser. Already-compressed scanned PDFs may not shrink further; if size does not decrease, we report exact bytes honestly instead of forcing a larger file.
            </p>
          ) : (
            <div className="space-y-3">
              <p className="rounded-xl border border-[#F5D0D6] bg-[#FFF5F6] p-3 text-xs leading-relaxed text-[#B64758]">
                <strong>Important warning:</strong> Raster mode renders each page (up to 30 pages) into a JPEG image and rebuilds the PDF. Selectable text, links, and vector sharpness will be converted into flat images.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#1E334A]">
                    <span>JPEG quality</span>
                    <span className="tabular-nums">{rasterQuality}%</span>
                  </div>
                  <input type="range" min={30} max={90} value={rasterQuality} onChange={(e) => setRasterQuality(Number(e.target.value))} className="mt-2 w-full accent-[#2B63B8]" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#1E334A]">Render scale</label>
                  <select value={rasterScale} onChange={(e) => setRasterScale(Number(e.target.value) as 1 | 1.25 | 1.5)} className={INPUT_CLS}>
                    <option value={1}>1× (Smallest file)</option>
                    <option value={1.25}>1.25× (Balanced)</option>
                    <option value={1.5}>1.5× (Higher clarity)</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action button for PDF mutators/converters */}
      {!['pdf-metadata-viewer', 'txt-file-viewer', 'csv-viewer', 'json-file-viewer'].includes(slug) && (
        <button
          type="button"
          disabled={
            files.length === 0 ||
            busy ||
            (slug === 'pdf-page-editor' && pageItems.length > 0 && pageItems.every((p) => p.deleted))
          }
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

      {/* Metadata viewer + editor */}
      {slug === 'pdf-metadata-viewer' && metadata.length > 0 && (
        <div className="space-y-4">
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
          <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <h2 className="text-sm font-bold text-[#1E334A]">Edit &amp; Save PDF Metadata</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div><label className="text-xs font-semibold text-[#1E334A]">Title</label><input type="text" value={editMeta.title} onChange={(e) => setEditMeta((p) => ({...p, title: e.target.value}))} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold text-[#1E334A]">Author</label><input type="text" value={editMeta.author} onChange={(e) => setEditMeta((p) => ({...p, author: e.target.value}))} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold text-[#1E334A]">Subject</label><input type="text" value={editMeta.subject} onChange={(e) => setEditMeta((p) => ({...p, subject: e.target.value}))} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold text-[#1E334A]">Keywords (comma-separated)</label><input type="text" value={editMeta.keywords} onChange={(e) => setEditMeta((p) => ({...p, keywords: e.target.value}))} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold text-[#1E334A]">Creator</label><input type="text" value={editMeta.creator} onChange={(e) => setEditMeta((p) => ({...p, creator: e.target.value}))} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold text-[#1E334A]">Producer</label><input type="text" value={editMeta.producer} onChange={(e) => setEditMeta((p) => ({...p, producer: e.target.value}))} className={INPUT_CLS} /></div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void saveEditedMetadata()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2B63B8] px-5 text-xs font-semibold text-white hover:bg-[#1E4F96] disabled:opacity-50"
            >
              <Download className="h-4 w-4" /> Save Updated PDF
            </button>
          </div>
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
