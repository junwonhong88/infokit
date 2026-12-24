import {useEffect, useRef, useState} from 'react';
import {Archive, Download, FileUp, FlipHorizontal, FlipVertical, RotateCcw, RotateCw} from 'lucide-react';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {getStage4UiStrings} from '../../config/stage4ToolsI18n';
import type {UtilityUiStrings} from '../../config/utilityI18n';
import {formatBytes} from '../../utils/textUtilities';
import {createZipBlob, type ZipFileEntry} from '../../utils/zipBuilder';

const INPUT_CLS =
  'mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#1E293B] tabular-nums focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';

const MAX_IMAGE_BYTES = 25 * 1024 * 1024; // 25 MB per image safety cap

interface ProcessedImage {
  name: string;
  originalSize: number;
  newSize: number;
  width: number;
  height: number;
  mime: string;
  url: string;
  bytes: Uint8Array;
  downloadName: string;
}

function loadImageElement(file: File): Promise<{img: HTMLImageElement; url: string}> {
  const url = URL.createObjectURL(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({img, url});
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Unable to read image: ${file.name}`));
    };
    img.src = url;
  });
}

function mimeToExt(mime: string): string {
  if (mime === 'image/jpeg') return 'jpg';
  if (mime === 'image/webp') return 'webp';
  return 'png';
}

export function ImageToolWidget({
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
  const [dims, setDims] = useState<Array<{name: string; w: number; h: number; size: number; type: string; preview: string}>>([]);
  const [quality, setQuality] = useState(82);
  const [targetW, setTargetW] = useState(1200);
  const [targetH, setTargetH] = useState(800);
  const [maxBatchWidth, setMaxBatchWidth] = useState(0);
  const [lockAspect, setLockAspect] = useState(true);
  const [naturalRatio, setNaturalRatio] = useState(1.5);

  // Interactive crop state
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(400);
  const [cropH, setCropH] = useState(400);
  const [cropRatio, setCropRatio] = useState<'free' | '1:1' | '4:3' | '16:9' | '3:2'>('free');
  const [cropFormat, setCropFormat] = useState<'original' | 'image/png' | 'image/jpeg' | 'image/webp'>('original');
  const dragStartRef = useRef<{x: number; y: number} | null>(null);
  const previewBoxRef = useRef<HTMLDivElement | null>(null);

  // Rotate / Flip state
  const [rotDeg, setRotDeg] = useState<0 | 90 | 180 | 270>(90);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);

  const [format, setFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>(() =>
    slug === 'image-to-jpg' ? 'image/jpeg' : slug === 'image-to-png' ? 'image/png' : 'image/webp'
  );
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [results, setResults] = useState<ProcessedImage[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{done: number; total: number; currentName: string} | null>(null);
  const [failedFiles, setFailedFiles] = useState<Array<{name: string; reason: string}>>([]);

  // Bitmap / File Size converter state
  const [fsValue, setFsValue] = useState('1024');
  const [fsUnit, setFsUnit] = useState('MiB');
  const [bmpW, setBmpW] = useState(1920);
  const [bmpH, setBmpH] = useState(1080);
  const [bmpBpp, setBmpBpp] = useState(24);

  useEffect(() => {
    setFormat(slug === 'image-to-jpg' ? 'image/jpeg' : slug === 'image-to-png' ? 'image/png' : 'image/webp');
    setResults((prev) => {
      prev.forEach((r) => URL.revokeObjectURL(r.url));
      return [];
    });
    setError('');
    setProgress(null);
    setFailedFiles([]);
  }, [slug]);

  useEffect(() => {
    return () => {
      results.forEach((r) => URL.revokeObjectURL(r.url));
    };
  }, [results]);

  useEffect(() => {
    return () => {
      dims.forEach((d) => URL.revokeObjectURL(d.preview));
    };
  }, [dims]);

  // Pure calculators: file-size-converter & image-file-size-converter
  if (slug === 'file-size-converter') {
    const val = Number(fsValue);
    const factors: Record<string, number> = {
      b: 1 / 8,
      B: 1,
      KB: 1e3,
      MB: 1e6,
      GB: 1e9,
      TB: 1e12,
      KiB: 1024,
      MiB: 1024 ** 2,
      GiB: 1024 ** 3,
      TiB: 1024 ** 4,
    };
    const bytes = Number.isFinite(val) && val >= 0 ? val * (factors[fsUnit] ?? 1) : 0;
    const rows = [
      ['Bits (b)', bytes * 8],
      ['Bytes (B)', bytes],
      ['KB (10³)', bytes / 1e3],
      ['MB (10⁶)', bytes / 1e6],
      ['GB (10⁹)', bytes / 1e9],
      ['TB (10¹²)', bytes / 1e12],
      ['KiB (2¹⁰)', bytes / 1024],
      ['MiB (2²⁰)', bytes / 1024 ** 2],
      ['GiB (2³⁰)', bytes / 1024 ** 3],
      ['TiB (2⁴⁰)', bytes / 1024 ** 4],
    ] as const;
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
          <div>
            <label className="text-sm font-semibold text-[#1E334A]">Value</label>
            <input type="number" min="0" step="any" value={fsValue} onChange={(e) => setFsValue(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className="text-sm font-semibold text-[#1E334A]">Unit</label>
            <select value={fsUnit} onChange={(e) => setFsUnit(e.target.value)} className={INPUT_CLS}>
              {Object.keys(factors).map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <p className="text-xs text-[#64748B]">SI decimal units use powers of 1,000. IEC binary units (KiB/MiB/GiB/TiB) use powers of 1,024.</p>
        </div>
        <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 lg:col-span-7">
          <h2 className="text-sm font-bold text-[#1E334A]">{ui.outputLabel}</h2>
          <div className="mt-3 divide-y divide-[#E2E8F0]">
            {rows.map(([label, num]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 py-2 text-sm">
                <span className="text-[#475569]">{label}</span>
                <span className="font-mono-num font-bold text-[#1E334A] tabular-nums">
                  {new Intl.NumberFormat('en-US', {maximumFractionDigits: 6}).format(num)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'image-file-size-converter') {
    const rawBytes = Math.max(0, bmpW) * Math.max(0, bmpH) * (Math.max(1, bmpBpp) / 8);
    const si = formatBytes(rawBytes, false);
    const iec = formatBytes(rawBytes, true);
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#1E334A]">Width (px)</label>
              <input type="number" min={1} value={bmpW} onChange={(e) => setBmpW(Number(e.target.value) || 1)} className={INPUT_CLS} />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#1E334A]">Height (px)</label>
              <input type="number" min={1} value={bmpH} onChange={(e) => setBmpH(Number(e.target.value) || 1)} className={INPUT_CLS} />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">Color depth (bits per pixel)</label>
            <select value={bmpBpp} onChange={(e) => setBmpBpp(Number(e.target.value))} className={INPUT_CLS}>
              <option value={8}>8-bit (Indexed / Grayscale)</option>
              <option value={16}>16-bit (High Color)</option>
              <option value={24}>24-bit (True Color RGB)</option>
              <option value={32}>32-bit (RGBA with alpha)</option>
              <option value={48}>48-bit (16-bit/channel HDR)</option>
            </select>
          </div>
        </div>
        <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 lg:col-span-7">
          <h2 className="text-sm font-bold text-[#1E334A]">Uncompressed Bitmap Size</h2>
          <div className="mt-3 divide-y divide-[#E2E8F0] text-sm">
            <div className="flex justify-between py-2"><span>Total pixels</span><strong className="font-mono-num tabular-nums">{(bmpW * bmpH).toLocaleString()} px</strong></div>
            <div className="flex justify-between py-2"><span>SI Decimal</span><strong className="font-mono-num text-[#2B63B8] tabular-nums">{si.label}</strong></div>
            <div className="flex justify-between py-2"><span>IEC Binary</span><strong className="font-mono-num tabular-nums">{iec.label}</strong></div>
            <div className="flex justify-between py-2"><span>Exact Bytes</span><strong className="font-mono-num tabular-nums">{Math.round(rawBytes).toLocaleString()} B</strong></div>
          </div>
          <p className="mt-3 text-xs text-[#64748B]">Actual JPG, PNG, and WebP file sizes depend on image complexity and compression settings.</p>
        </div>
      </div>
    );
  }

  const handleSelect = async (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    setError('');
    setProgress(null);
    setFailedFiles([]);
    setResults((prev) => {
      prev.forEach((r) => URL.revokeObjectURL(r.url));
      return [];
    });
    const list = Array.from(incoming).filter((f) => f.type.startsWith('image/'));
    if (list.length === 0) {
      setError('Please select valid image files (JPG, PNG, WebP, GIF, BMP).');
      return;
    }
    const oversized = list.find((f) => f.size > MAX_IMAGE_BYTES);
    if (oversized) {
      setError(`"${oversized.name}" exceeds the 25 MB per-image browser safety limit.`);
      return;
    }
    setFiles(list);
    dims.forEach((d) => URL.revokeObjectURL(d.preview));
    const meta: typeof dims = [];
    for (const f of list) {
      try {
        const {img, url} = await loadImageElement(f);
        meta.push({name: f.name, w: img.naturalWidth, h: img.naturalHeight, size: f.size, type: f.type, preview: url});
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not decode image.');
      }
    }
    setDims(meta);
    if (meta[0]) {
      setTargetW(meta[0].w);
      setTargetH(meta[0].h);
      setNaturalRatio(meta[0].w / Math.max(1, meta[0].h));
      setCropX(Math.round(meta[0].w * 0.1));
      setCropY(Math.round(meta[0].h * 0.1));
      setCropW(Math.max(1, Math.round(meta[0].w * 0.8)));
      setCropH(Math.max(1, Math.round(meta[0].h * 0.8)));
    }
  };

  const applyScalePreset = (pct: number) => {
    if (!dims[0]) return;
    const nw = Math.max(1, Math.min(8000, Math.round((dims[0].w * pct) / 100)));
    const nh = Math.max(1, Math.min(8000, Math.round((dims[0].h * pct) / 100)));
    setTargetW(nw);
    setTargetH(nh);
  };

  const applyCropRatio = (nextRatio: typeof cropRatio) => {
    setCropRatio(nextRatio);
    if (!dims[0] || nextRatio === 'free') return;
    const [rw, rh] = nextRatio.split(':').map(Number);
    const target = rw / rh;
    let nw = cropW;
    let nh = Math.round(nw / target);
    if (cropY + nh > dims[0].h) {
      nh = Math.max(1, dims[0].h - cropY);
      nw = Math.round(nh * target);
    }
    if (cropX + nw > dims[0].w) {
      nw = Math.max(1, dims[0].w - cropX);
      nh = Math.round(nw / target);
    }
    setCropW(Math.max(1, nw));
    setCropH(Math.max(1, nh));
  };

  const toNaturalPoint = (clientX: number, clientY: number) => {
    const el = previewBoxRef.current;
    const meta = dims[0];
    if (!el || !meta) return null;
    const rect = el.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const yPct = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));
    return {x: Math.round(xPct * meta.w), y: Math.round(yPct * meta.h)};
  };

  const handleCropPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const pt = toNaturalPoint(e.clientX, e.clientY);
    if (!pt) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = pt;
    setCropX(pt.x);
    setCropY(pt.y);
    setCropW(1);
    setCropH(1);
  };

  const handleCropPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || !dims[0]) return;
    const pt = toNaturalPoint(e.clientX, e.clientY);
    if (!pt) return;
    const s = dragStartRef.current;
    let x = Math.min(s.x, pt.x);
    let y = Math.min(s.y, pt.y);
    let w = Math.max(1, Math.abs(pt.x - s.x));
    let h = Math.max(1, Math.abs(pt.y - s.y));
    if (cropRatio !== 'free') {
      const [rw, rh] = cropRatio.split(':').map(Number);
      const target = rw / rh;
      h = Math.max(1, Math.round(w / target));
      if (y + h > dims[0].h) {
        h = dims[0].h - y;
        w = Math.max(1, Math.round(h * target));
      }
      if (pt.x < s.x) x = Math.max(0, s.x - w);
      if (pt.y < s.y) y = Math.max(0, s.y - h);
    }
    setCropX(Math.max(0, Math.min(dims[0].w - 1, x)));
    setCropY(Math.max(0, Math.min(dims[0].h - 1, y)));
    setCropW(Math.max(1, Math.min(dims[0].w - x, w)));
    setCropH(Math.max(1, Math.min(dims[0].h - y, h)));
  };

  const handleCropPointerUp = () => {
    dragStartRef.current = null;
  };

  const processImages = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError('');
    setFailedFiles([]);
    results.forEach((r) => URL.revokeObjectURL(r.url));
    const nextResults: ProcessedImage[] = [];
    const failures: Array<{name: string; reason: string}> = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        setProgress({done: i, total: files.length, currentName: f.name});
        try {
          const {img, url} = await loadImageElement(f);
          try {
            const canvas = document.createElement('canvas');
            let outW = img.naturalWidth;
            let outH = img.naturalHeight;
            let sx = 0;
            let sy = 0;
            let sw = img.naturalWidth;
            let sh = img.naturalHeight;

            if (slug === 'image-resizer') {
              outW = Math.max(1, Math.min(8000, Math.round(targetW)));
              outH = Math.max(1, Math.min(8000, Math.round(targetH)));
            } else if (slug === 'image-cropper') {
              sx = Math.max(0, Math.min(img.naturalWidth - 1, Math.round(cropX)));
              sy = Math.max(0, Math.min(img.naturalHeight - 1, Math.round(cropY)));
              sw = Math.max(1, Math.min(img.naturalWidth - sx, Math.round(cropW)));
              sh = Math.max(1, Math.min(img.naturalHeight - sy, Math.round(cropH)));
              outW = sw;
              outH = sh;
            } else if (slug === 'image-batch-converter' && maxBatchWidth > 0 && img.naturalWidth > maxBatchWidth) {
              const ratio = maxBatchWidth / img.naturalWidth;
              outW = Math.max(1, Math.round(maxBatchWidth));
              outH = Math.max(1, Math.round(img.naturalHeight * ratio));
            } else if (slug === 'image-rotate-flip') {
              const swap = rotDeg === 90 || rotDeg === 270;
              outW = swap ? img.naturalHeight : img.naturalWidth;
              outH = swap ? img.naturalWidth : img.naturalHeight;
            }

            canvas.width = outW;
            canvas.height = outH;
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('Canvas 2D context unavailable.');

            const defaultMime =
              f.type === 'image/jpeg'
                ? 'image/jpeg'
                : f.type === 'image/webp'
                  ? 'image/webp'
                  : 'image/png';

            const outMime =
              slug === 'image-compressor'
                ? f.type === 'image/png' || f.type === 'image/webp'
                  ? 'image/webp'
                  : 'image/jpeg'
                : slug === 'image-cropper'
                  ? cropFormat === 'original'
                    ? defaultMime
                    : cropFormat
                  : slug === 'image-resizer' || slug === 'image-rotate-flip'
                    ? defaultMime
                    : format;

            if (outMime === 'image/jpeg') {
              ctx.fillStyle = bgColor;
              ctx.fillRect(0, 0, outW, outH);
            }

            if (slug === 'image-rotate-flip') {
              ctx.save();
              ctx.translate(outW / 2, outH / 2);
              ctx.rotate((rotDeg * Math.PI) / 180);
              ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
              ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
              ctx.restore();
            } else {
              ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
            }

            const blob = await new Promise<Blob | null>((resolve) =>
              canvas.toBlob(resolve, outMime, outMime === 'image/png' ? undefined : quality / 100)
            );
            if (!blob) throw new Error(`Encoding failed for ${f.name}`);

            const bytes = new Uint8Array(await blob.arrayBuffer());
            const ext = mimeToExt(blob.type || outMime);
            const baseName = f.name.replace(/\.[^.]+$/, '');
            nextResults.push({
              name: f.name,
              originalSize: f.size,
              newSize: blob.size,
              width: outW,
              height: outH,
              mime: blob.type || outMime,
              url: URL.createObjectURL(blob),
              bytes,
              downloadName: `${baseName}-${slug}.${ext}`,
            });
          } finally {
            URL.revokeObjectURL(url);
          }
        } catch (fileErr) {
          failures.push({
            name: f.name,
            reason: fileErr instanceof Error ? fileErr.message : 'Image processing error.',
          });
        }
      }
      setResults(nextResults);
      setFailedFiles(failures);
      if (nextResults.length === 0 && failures.length > 0) {
        setError(failures[0].reason);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image processing error.');
    } finally {
      setProgress(null);
      setBusy(false);
    }
  };

  const downloadAllZip = () => {
    if (results.length === 0) return;
    const entries: ZipFileEntry[] = results.map((r) => ({name: r.downloadName, data: r.bytes}));
    const zipBlob = createZipBlob(entries);
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `infokit-images-${results.length}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const showJpgNotice =
    slug === 'image-to-jpg' ||
    ((slug === 'image-format-converter' || slug === 'image-batch-converter' || slug === 'image-compressor') && format === 'image/jpeg') ||
    (slug === 'image-cropper' && cropFormat === 'image/jpeg');

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-white px-6 py-8 text-center transition-colors hover:border-[#2B63B8] hover:bg-[#F8FBFF]">
        <FileUp className="h-8 w-8 text-[#2B63B8]" aria-hidden="true" />
        <span className="mt-2 text-sm font-bold text-[#1E334A]">{ui.uploadPrompt}</span>
        <span className="mt-1 text-xs text-[#64748B]">JPG, PNG, WebP (max 25 MB each) — 100% browser-local Canvas processing</span>
        <input
          type="file"
          accept="image/*"
          multiple={slug !== 'image-cropper'}
          onChange={(e) => {
            void handleSelect(e.target.files);
            e.target.value = '';
          }}
          className="sr-only"
        />
      </label>

      {showJpgNotice && (
        <p className="rounded-xl border border-[#F5D0D6] bg-[#FFF5F6] p-3 text-xs leading-relaxed text-[#B64758]">
          {ui.transparencyNotice}
        </p>
      )}

      {dims.length > 0 && slug === 'image-dimension-viewer' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dims.map((d) => (
            <div key={d.name + d.size} className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
              <img src={d.preview} alt={d.name} className="h-44 w-full bg-[#F8FAFC] object-contain" />
              <div className="space-y-1 p-4 text-xs">
                <p className="truncate font-bold text-[#1E334A]">{d.name}</p>
                <p className="text-[#475569]">Dimensions: <strong className="tabular-nums">{d.w} × {d.h} px</strong></p>
                <p className="text-[#475569]">Megapixels: <strong className="tabular-nums">{((d.w * d.h) / 1e6).toFixed(2)} MP</strong></p>
                <p className="text-[#475569]">Aspect ratio: <strong className="tabular-nums">{(d.w / Math.max(1, d.h)).toFixed(2)}:1</strong></p>
                <p className="text-[#475569]">Size: <strong>{formatBytes(d.size, false).label}</strong> · {d.type || 'image'}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {files.length > 0 && slug !== 'image-dimension-viewer' && (
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
          {(slug === 'image-format-converter' || slug === 'image-batch-converter') && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#1E334A]">Target format</label>
                <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className={INPUT_CLS}>
                  <option value="image/webp">WebP (.webp)</option>
                  <option value="image/jpeg">JPG (.jpg)</option>
                  <option value="image/png">PNG (.png)</option>
                </select>
              </div>
              {slug === 'image-batch-converter' && (
                <div>
                  <label className="text-xs font-semibold text-[#1E334A]">Max width (px, 0 = keep original)</label>
                  <input type="number" min={0} max={8000} value={maxBatchWidth} onChange={(e) => setMaxBatchWidth(Math.max(0, Number(e.target.value) || 0))} className={INPUT_CLS} />
                </div>
              )}
            </div>
          )}

          {slug === 'image-rotate-flip' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {([0, 90, 180, 270] as const).map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => setRotDeg(deg)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold ${
                      rotDeg === deg ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'
                    }`}
                  >
                    <RotateCw className="h-3.5 w-3.5" /> {deg}°
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFlipH((v) => !v)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold ${
                    flipH ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'
                  }`}
                >
                  <FlipHorizontal className="h-3.5 w-3.5" /> Flip Horizontal
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV((v) => !v)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold ${
                    flipV ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'
                  }`}
                >
                  <FlipVertical className="h-3.5 w-3.5" /> Flip Vertical
                </button>
              </div>
            </div>
          )}

          {showJpgNotice && (
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-[#1E334A]">Background color for transparency:</label>
              <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-8 w-12 cursor-pointer rounded border border-[#CBD5E1]" />
              <span className="font-mono text-xs text-[#64748B]">{bgColor}</span>
            </div>
          )}

          {slug === 'image-resizer' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#64748B]">Quick scale:</span>
                {[25, 50, 75, 150, 200].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => applyScalePreset(pct)}
                    className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#1E334A] hover:border-[#2B63B8] hover:bg-[#EEF4FC]"
                  >
                    {pct}%
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-[#1E334A]">Width (px)</label>
                  <input
                    type="number"
                    min={1}
                    max={8000}
                    value={targetW}
                    onChange={(e) => {
                      const w = Number(e.target.value) || 1;
                      setTargetW(w);
                      if (lockAspect) setTargetH(Math.max(1, Math.round(w / naturalRatio)));
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#1E334A]">Height (px)</label>
                  <input
                    type="number"
                    min={1}
                    max={8000}
                    value={targetH}
                    onChange={(e) => {
                      const h = Number(e.target.value) || 1;
                      setTargetH(h);
                      if (lockAspect) setTargetW(Math.max(1, Math.round(h * naturalRatio)));
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <label className="flex items-center gap-2 pt-6 text-xs font-medium text-[#334155]">
                  <input type="checkbox" checked={lockAspect} onChange={(e) => setLockAspect(e.target.checked)} />
                  Lock aspect ratio
                </label>
              </div>
            </div>
          )}

          {slug === 'image-cropper' && dims[0] && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#64748B]">Ratio:</span>
                {(['free', '1:1', '4:3', '16:9', '3:2'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => applyCropRatio(r)}
                    className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                      cropRatio === r ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'
                    }`}
                  >
                    {r === 'free' ? 'Free' : r}
                  </button>
                ))}
                <select
                  value={cropFormat}
                  onChange={(e) => setCropFormat(e.target.value as typeof cropFormat)}
                  className="ml-auto rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-semibold text-[#1E334A]"
                >
                  <option value="original">Original format</option>
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </div>

              <div className="flex justify-center rounded-xl border border-[#E2E8F0] bg-[#0F172A]/5 p-3">
                <div
                  ref={previewBoxRef}
                  onPointerDown={handleCropPointerDown}
                  onPointerMove={handleCropPointerMove}
                  onPointerUp={handleCropPointerUp}
                  onPointerCancel={handleCropPointerUp}
                  className="relative inline-block max-w-full cursor-crosshair select-none touch-none overflow-hidden rounded"
                >
                  <img
                    src={dims[0].preview}
                    alt="Crop preview"
                    draggable={false}
                    className="block max-h-[380px] w-auto max-w-full"
                  />
                  <div
                    className="pointer-events-none absolute border-2 border-[#2B63B8] bg-[#2B63B8]/20 shadow-[0_0_0_9999px_rgba(15,23,42,0.42)]"
                    style={{
                      left: `${(cropX / dims[0].w) * 100}%`,
                      top: `${(cropY / dims[0].h) * 100}%`,
                      width: `${(cropW / dims[0].w) * 100}%`,
                      height: `${(cropH / dims[0].h) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div><label className="text-xs font-semibold">X (px)</label><input type="number" min={0} max={dims[0].w - 1} value={cropX} onChange={(e) => setCropX(Math.max(0, Math.min(dims[0].w - 1, Number(e.target.value) || 0)))} className={INPUT_CLS} /></div>
                <div><label className="text-xs font-semibold">Y (px)</label><input type="number" min={0} max={dims[0].h - 1} value={cropY} onChange={(e) => setCropY(Math.max(0, Math.min(dims[0].h - 1, Number(e.target.value) || 0)))} className={INPUT_CLS} /></div>
                <div><label className="text-xs font-semibold">Width (px)</label><input type="number" min={1} max={dims[0].w} value={cropW} onChange={(e) => setCropW(Math.max(1, Math.min(dims[0].w - cropX, Number(e.target.value) || 1)))} className={INPUT_CLS} /></div>
                <div><label className="text-xs font-semibold">Height (px)</label><input type="number" min={1} max={dims[0].h} value={cropH} onChange={(e) => setCropH(Math.max(1, Math.min(dims[0].h - cropY, Number(e.target.value) || 1)))} className={INPUT_CLS} /></div>
              </div>
              <p className="text-xs text-[#64748B]">Drag directly on the image preview (mouse or touch) or adjust numeric coordinates. Original: {dims[0].w} × {dims[0].h} px.</p>
            </div>
          )}

          {(slug === 'image-compressor' || slug === 'image-format-converter' || slug === 'image-batch-converter' || slug === 'image-to-jpg' || slug === 'image-to-webp') && (
            <div>
              <div className="flex justify-between text-xs font-semibold text-[#1E334A]">
                <span>Quality</span>
                <span className="tabular-nums">{quality}%</span>
              </div>
              <input type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="mt-2 w-full accent-[#2B63B8]" />
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void processImages()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2B63B8] px-5 text-sm font-semibold text-white hover:bg-[#1E4F96] disabled:opacity-50"
            >
              <span>{busy ? ui.processing : 'Process images'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setDims([]);
                setResults([]);
                setError('');
                setProgress(null);
                setFailedFiles([]);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#475569]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> {ui.reset}
            </button>
          </div>
          {busy && progress && (
            <p className="rounded-lg border border-[#D5E4F7] bg-[#F8FBFF] px-3 py-2 text-xs font-medium text-[#1E334A] tabular-nums">
              {stage4Ui.batchProgressLabel(progress.done, progress.total, progress.currentName)}
            </p>
          )}
        </div>
      )}

      {error && (
        <p className="rounded-xl border border-[#F5D0D6] bg-[#FFF5F6] p-3 text-xs font-semibold text-[#B64758]">
          {ui.errorPrefix}: {error}
        </p>
      )}

      {failedFiles.length > 0 && (
        <div role="alert" className="rounded-xl border border-[#F5D0D6] bg-[#FFF5F6] p-3.5 text-xs text-[#B64758]">
          <p className="font-bold">{stage4Ui.batchFailedHeading(failedFiles.length)}</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4">
            {failedFiles.map((f, i) => (
              <li key={`${f.name}-${i}`} className="break-all">
                <strong>{f.name}</strong>: {f.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          {(results.length > 1 || slug === 'image-batch-converter') && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D5E4F7] bg-[#F8FBFF] px-4 py-3">
              <span className="text-xs font-bold text-[#1E334A]">
                {results.length} processed image(s) ready
              </span>
              <button
                type="button"
                onClick={downloadAllZip}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#1E334A] px-4 text-xs font-semibold text-white hover:bg-[#0F172A]"
              >
                <Archive className="h-3.5 w-3.5" /> Download All (ZIP)
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {results.map((r) => {
              const deltaPct = r.originalSize > 0 ? Math.round(((r.newSize - r.originalSize) / r.originalSize) * 100) : 0;
              return (
                <div key={r.downloadName + r.newSize} className="overflow-hidden rounded-2xl border border-[#D5E4F7] bg-white">
                  <img src={r.url} alt={r.downloadName} className="h-44 w-full bg-[#F8FAFC] object-contain" />
                  <div className="space-y-2 p-4 text-xs">
                    <p className="truncate font-bold text-[#1E334A]">{r.downloadName}</p>
                    <p className="text-[#475569]">
                      {r.width} × {r.height} px · {r.mime}
                    </p>
                    <p className="text-[#475569]">
                      {formatBytes(r.originalSize, false).label} → <strong>{formatBytes(r.newSize, false).label}</strong>{' '}
                      <span className={deltaPct <= 0 ? 'font-semibold text-[#247A59]' : 'font-semibold text-[#B64758]'}>
                        ({deltaPct > 0 ? '+' : ''}{deltaPct}%)
                      </span>
                    </p>
                    <a
                      href={r.url}
                      download={r.downloadName}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#2B63B8] px-4 text-xs font-semibold text-white hover:bg-[#1E4F96]"
                    >
                      <Download className="h-3.5 w-3.5" /> {ui.download}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
