import {useEffect, useState} from 'react';
import {Download, FileUp, RotateCcw} from 'lucide-react';
import type {UtilityUiStrings} from '../../config/utilityI18n';
import {formatBytes} from '../../utils/textUtilities';

const INPUT_CLS =
  'mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#1E293B] tabular-nums focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';

interface ProcessedImage {
  name: string;
  originalSize: number;
  newSize: number;
  width: number;
  height: number;
  mime: string;
  url: string;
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

export function ImageToolWidget({slug, ui}: {slug: string; ui: UtilityUiStrings}) {
  const [files, setFiles] = useState<File[]>([]);
  const [dims, setDims] = useState<Array<{name: string; w: number; h: number; size: number; type: string; preview: string}>>([]);
  const [quality, setQuality] = useState(82);
  const [targetW, setTargetW] = useState(1200);
  const [targetH, setTargetH] = useState(800);
  const [lockAspect, setLockAspect] = useState(true);
  const [naturalRatio, setNaturalRatio] = useState(1.5);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(400);
  const [cropH, setCropH] = useState(400);
  const [format, setFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>(() =>
    slug === 'image-to-jpg' ? 'image/jpeg' : slug === 'image-to-png' ? 'image/png' : 'image/webp'
  );
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [results, setResults] = useState<ProcessedImage[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Bitmap / File Size converter state
  const [fsValue, setFsValue] = useState('1024');
  const [fsUnit, setFsUnit] = useState('MiB');
  const [bmpW, setBmpW] = useState(1920);
  const [bmpH, setBmpH] = useState(1080);
  const [bmpBpp, setBmpBpp] = useState(24);

  useEffect(() => {
    setFormat(slug === 'image-to-jpg' ? 'image/jpeg' : slug === 'image-to-png' ? 'image/png' : 'image/webp');
    setResults([]);
    setError('');
  }, [slug]);

  useEffect(() => {
    return () => {
      results.forEach((r) => URL.revokeObjectURL(r.url));
      dims.forEach((d) => URL.revokeObjectURL(d.preview));
    };
  }, [results, dims]);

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
    setResults([]);
    const list = Array.from(incoming).filter((f) => f.type.startsWith('image/'));
    if (list.length === 0) {
      setError('Please select valid image files (JPG, PNG, WebP, GIF, BMP).');
      return;
    }
    setFiles(list);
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
      setCropX(0);
      setCropY(0);
      setCropW(Math.min(meta[0].w, Math.round(meta[0].w * 0.8)));
      setCropH(Math.min(meta[0].h, Math.round(meta[0].h * 0.8)));
    }
  };

  const processImages = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError('');
    results.forEach((r) => URL.revokeObjectURL(r.url));
    const nextResults: ProcessedImage[] = [];

    try {
      for (const f of files) {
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
          }

          canvas.width = outW;
          canvas.height = outH;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas 2D context unavailable.');

          const outMime =
            slug === 'image-compressor'
              ? f.type === 'image/png'
                ? 'image/webp'
                : f.type === 'image/webp'
                  ? 'image/webp'
                  : 'image/jpeg'
              : slug === 'image-resizer' || slug === 'image-cropper'
                ? f.type === 'image/jpeg'
                  ? 'image/jpeg'
                  : f.type === 'image/webp'
                    ? 'image/webp'
                    : 'image/png'
                : format;

          if (outMime === 'image/jpeg') {
            ctx.fillStyle = bgColor;
            ctx.fillRect(0, 0, outW, outH);
          }

          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, outMime, outMime === 'image/png' ? undefined : quality / 100)
          );
          if (!blob) throw new Error(`Encoding failed for ${f.name}`);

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
            downloadName: `${baseName}-${slug}.${ext}`,
          });
        } finally {
          URL.revokeObjectURL(url);
        }
      }
      setResults(nextResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image processing error.');
    } finally {
      setBusy(false);
    }
  };

  const showJpgNotice =
    slug === 'image-to-jpg' ||
    ((slug === 'image-format-converter' || slug === 'image-compressor') && format === 'image/jpeg');

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-white px-6 py-8 text-center transition-colors hover:border-[#2B63B8] hover:bg-[#F8FBFF]">
        <FileUp className="h-8 w-8 text-[#2B63B8]" aria-hidden="true" />
        <span className="mt-2 text-sm font-bold text-[#1E334A]">{ui.uploadPrompt}</span>
        <span className="mt-1 text-xs text-[#64748B]">JPG, PNG, WebP — 100% browser-local Canvas processing</span>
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
              <img src={d.preview} alt={d.name} className="h-44 w-full object-contain bg-[#F8FAFC]" />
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
          {slug === 'image-format-converter' && (
            <div>
              <label className="text-xs font-semibold text-[#1E334A]">Target format</label>
              <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className={INPUT_CLS}>
                <option value="image/webp">WebP (.webp)</option>
                <option value="image/jpeg">JPG (.jpg)</option>
                <option value="image/png">PNG (.png)</option>
              </select>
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
          )}

          {slug === 'image-cropper' && dims[0] && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div><label className="text-xs font-semibold">X (px)</label><input type="number" min={0} max={dims[0].w} value={cropX} onChange={(e) => setCropX(Number(e.target.value) || 0)} className={INPUT_CLS} /></div>
                <div><label className="text-xs font-semibold">Y (px)</label><input type="number" min={0} max={dims[0].h} value={cropY} onChange={(e) => setCropY(Number(e.target.value) || 0)} className={INPUT_CLS} /></div>
                <div><label className="text-xs font-semibold">Width (px)</label><input type="number" min={1} max={dims[0].w} value={cropW} onChange={(e) => setCropW(Number(e.target.value) || 1)} className={INPUT_CLS} /></div>
                <div><label className="text-xs font-semibold">Height (px)</label><input type="number" min={1} max={dims[0].h} value={cropH} onChange={(e) => setCropH(Number(e.target.value) || 1)} className={INPUT_CLS} /></div>
              </div>
              <p className="text-xs text-[#64748B]">Original size: {dims[0].w} × {dims[0].h} px</p>
            </div>
          )}

          {(slug === 'image-compressor' || slug === 'image-format-converter' || slug === 'image-to-jpg' || slug === 'image-to-webp') && (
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
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2B63B8] px-5 text-sm font-semibold text-white hover:bg-[#1E4F96] disabled:opacity-50"
            >
              <span>{busy ? ui.processing : 'Process images'}</span>
            </button>
            <button
              type="button"
              onClick={() => { setFiles([]); setDims([]); setResults([]); setError(''); }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#475569]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> {ui.reset}
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="rounded-xl border border-[#F5D0D6] bg-[#FFF5F6] p-3 text-xs font-semibold text-[#B64758]">
          {ui.errorPrefix}: {error}
        </p>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {results.map((r) => {
            const deltaPct = r.originalSize > 0 ? Math.round(((r.newSize - r.originalSize) / r.originalSize) * 100) : 0;
            return (
              <div key={r.downloadName + r.newSize} className="overflow-hidden rounded-2xl border border-[#D5E4F7] bg-white">
                <img src={r.url} alt={r.downloadName} className="h-44 w-full object-contain bg-[#F8FAFC]" />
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
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2B63B8] px-3.5 text-xs font-semibold text-white hover:bg-[#1E4F96]"
                  >
                    <Download className="h-3.5 w-3.5" /> {ui.download}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
