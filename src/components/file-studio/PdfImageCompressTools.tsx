import {useEffect, useRef, useState} from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Download,
  FileImage,
  FileText,
  GripVertical,
  Minimize2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  FILE_STUDIO_LIMITS,
  compressPdfSmart,
  detectImageFormat,
  downloadBlobSafe,
  downloadBytesSafe,
  formatByteSize,
  imagesToPdf,
  inspectPdfBytes,
  parsePageRanges,
  renderPdfPagesToImages,
  stripPdfExt,
  toFriendlyStudioError,
  validateImageFile,
  validatePdfFile,
  type PdfCompressOptions,
  type PdfCompressResult,
  type RenderedPdfImage,
} from '../../utils/fileStudioEngine';
import {
  FileDropZone,
  StudioDownloadCard,
  StudioErrorBanner,
  StudioPrivacyNotice,
  StudioProgressBar,
  useBlobUrls,
} from './FileStudioCommon';

/* =========================================================================
 * Image -> PDF Tool
 * ========================================================================= */
interface ImageEntry {
  id: string;
  name: string;
  size: number;
  bytes: Uint8Array;
  previewUrl: string;
}

export function ImageToPdfTool() {
  const blobUrls = useBlobUrls();
  const [images, setImages] = useState<ImageEntry[]>([]);
  const [pageSize, setPageSize] = useState<'a4' | 'original'>('a4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [margin, setMargin] = useState<'none' | 'normal'>('normal');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{current: number; total: number; label: string} | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    fileName: string;
    pageCount: number;
    bytes: Uint8Array;
  } | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const totalBytes = images.reduce((s, img) => s + img.size, 0);

  const handleAddImages = async (picked: File[]) => {
    setError(null);
    setResult(null);
    if (images.length + picked.length > FILE_STUDIO_LIMITS.MAX_IMAGES) {
      setError(`한 번에 최대 ${FILE_STUDIO_LIMITS.MAX_IMAGES}장까지 변환할 수 있습니다.`);
      return;
    }

    setBusy(true);
    const added: ImageEntry[] = [];
    const errors: string[] = [];
    let runningBytes = totalBytes;

    try {
      for (const f of picked) {
        const msg = validateImageFile(f);
        if (msg) {
          errors.push(msg);
          continue;
        }
        if (runningBytes + f.size > FILE_STUDIO_LIMITS.MAX_IMAGE_TOTAL_BYTES) {
          errors.push(
            `이미지 총 용량이 한도(${formatByteSize(FILE_STUDIO_LIMITS.MAX_IMAGE_TOTAL_BYTES)})를 초과해 "${f.name}"을(를) 제외했습니다.`
          );
          continue;
        }
        const bytes = new Uint8Array(await f.arrayBuffer());
        try {
          detectImageFormat(bytes, f.type);
        } catch {
          errors.push(`"${f.name}"은(는) 손상되었거나 실제 JPG/PNG 형식이 아닙니다.`);
          continue;
        }
        runningBytes += f.size;
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: f.name,
          size: f.size,
          bytes,
          previewUrl: blobUrls.create(f),
        });
      }
      if (added.length > 0) setImages((prev) => [...prev, ...added]);
      if (errors.length > 0) setError(errors.join(' '));
    } finally {
      setBusy(false);
    }
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= images.length || from === to) return;
    setResult(null);
    setImages((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const removeItem = (id: string) => {
    setResult(null);
    const target = images.find((i) => i.id === id);
    if (target) blobUrls.revoke(target.previewUrl);
    setImages((prev) => prev.filter((i) => i.id !== id));
  };

  const handleConvert = async () => {
    if (images.length === 0) {
      setError('PDF로 변환할 JPG 또는 PNG 이미지를 1장 이상 추가해 주세요.');
      return;
    }
    setError(null);
    setResult(null);
    setBusy(true);
    try {
      setProgress({current: 1, total: images.length, label: '이미지 PDF 변환 중'});
      const out = await imagesToPdf(
        images.map((i) => ({name: i.name, bytes: i.bytes})),
        {pageSize, orientation, margin: pageSize === 'a4' ? margin : 'none'}
      );
      setProgress({current: images.length, total: images.length, label: '이미지 PDF 변환 중'});
      setResult({
        fileName: `images_to_pdf_${out.pageCount}p.pdf`,
        pageCount: out.pageCount,
        bytes: out.pdfBytes,
      });
    } catch (err) {
      setError(toFriendlyStudioError(err));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const handleReset = () => {
    blobUrls.revokeAll();
    setImages([]);
    setResult(null);
    setError(null);
    setProgress(null);
  };

  return (
    <div className="space-y-5">
      <StudioPrivacyNotice />

      <FileDropZone
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        multiple
        disabled={busy}
        title="PDF로 만들 JPG·PNG 이미지를 끌어다 놓거나 선택하세요"
        hint={`최대 ${FILE_STUDIO_LIMITS.MAX_IMAGES}장 · 총 용량 최대 ${formatByteSize(FILE_STUDIO_LIMITS.MAX_IMAGE_TOTAL_BYTES)}`}
        buttonLabel="이미지 추가"
        onFiles={handleAddImages}
      />

      {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

      {images.length > 0 && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-3.5">
            <p className="text-xs font-bold text-[#1E334A]">
              이미지 {images.length}장 · 총 {formatByteSize(totalBytes)}
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#DC2626]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              전체 비우기
            </button>
          </div>

          <ul className="divide-y divide-[#F1F5F9]">
            {images.map((img, idx) => (
              <li
                key={img.id}
                draggable={!busy}
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIdx !== null) moveItem(dragIdx, idx);
                  setDragIdx(null);
                }}
                onDragEnd={() => setDragIdx(null)}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F8FAFC]"
              >
                <GripVertical
                  className="hidden h-4 w-4 shrink-0 cursor-grab text-[#94A3B8] sm:block"
                  aria-hidden="true"
                />
                <img
                  src={img.previewUrl}
                  alt={img.name}
                  className="h-12 w-12 shrink-0 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#1E334A]">
                    {idx + 1}. {img.name}
                  </p>
                  <p className="text-xs text-[#64748B]">{formatByteSize(img.size)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label="위로 이동"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, idx - 1)}
                    className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="아래로 이동"
                    disabled={idx === images.length - 1}
                    onClick={() => moveItem(idx, idx + 1)}
                    className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${img.name} 삭제`}
                    onClick={() => removeItem(img.id)}
                    className="rounded-lg border border-[#FECACA] p-1.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-1 gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:grid-cols-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#475569]">용지 크기</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as 'a4' | 'original')}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E334A]"
              >
                <option value="a4">A4 표준 (210×297mm)</option>
                <option value="original">이미지 크기에 맞춤</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#475569]">방향</span>
              <select
                value={orientation}
                disabled={pageSize === 'original'}
                onChange={(e) => setOrientation(e.target.value as 'portrait' | 'landscape')}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E334A] disabled:opacity-50"
              >
                <option value="portrait">세로</option>
                <option value="landscape">가로</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#475569]">여백 (A4 기준)</span>
              <select
                value={margin}
                disabled={pageSize === 'original'}
                onChange={(e) => setMargin(e.target.value as 'none' | 'normal')}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E334A] disabled:opacity-50"
              >
                <option value="none">여백 없음</option>
                <option value="normal">보통 여백</option>
              </select>
            </label>
          </div>

          <div className="flex justify-end border-t border-[#E2E8F0] px-5 py-4">
            <button
              type="button"
              onClick={handleConvert}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg bg-[#3975C6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#2C62AD] disabled:opacity-50"
            >
              <FileImage className="h-4 w-4" aria-hidden="true" />
              PDF 생성 ({images.length}장)
            </button>
          </div>
        </div>
      )}

      {progress && (
        <StudioProgressBar
          current={progress.current}
          total={progress.total}
          label={progress.label}
        />
      )}

      {result && (
        <StudioDownloadCard
          title="이미지 PDF 변환이 완료되었습니다"
          summary={`${result.fileName} · ${result.pageCount}페이지 · ${formatByteSize(result.bytes.byteLength)}`}
          downloadLabel="변환된 PDF 다운로드"
          onDownload={() => downloadBytesSafe(result.bytes, result.fileName)}
          onReset={handleReset}
        />
      )}
    </div>
  );
}

/* =========================================================================
 * PDF -> Image Tool
 * ========================================================================= */
interface RenderedPreview extends RenderedPdfImage {
  url: string;
}

export function PdfToImageTool() {
  const blobUrls = useBlobUrls();
  const [source, setSource] = useState<{
    name: string;
    size: number;
    pageCount: number;
    bytes: Uint8Array;
  } | null>(null);
  const [rangeMode, setRangeMode] = useState<'all' | 'custom'>('all');
  const [rangeSpec, setRangeSpec] = useState('1');
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [scale, setScale] = useState<number>(2);
  const [quality, setQuality] = useState<number>(0.88);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{current: number; total: number; label: string} | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [outputs, setOutputs] = useState<RenderedPreview[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleLoadPdf = async (picked: File[]) => {
    const file = picked[0];
    if (!file) return;
    setError(null);
    blobUrls.revokeAll();
    setOutputs([]);
    const msg = validatePdfFile(file);
    if (msg) {
      setError(msg);
      return;
    }
    setBusy(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const info = await inspectPdfBytes(bytes);
      setSource({name: file.name, size: file.size, pageCount: info.pageCount, bytes});
      setRangeSpec(info.pageCount === 1 ? '1' : `1-${Math.min(3, info.pageCount)}`);
      if (info.pageCount > FILE_STUDIO_LIMITS.MAX_PDF_TO_IMAGE_PAGES) {
        setRangeMode('custom');
        setRangeSpec(`1-${FILE_STUDIO_LIMITS.MAX_PDF_TO_IMAGE_PAGES}`);
      } else {
        setRangeMode('all');
      }
    } catch (err) {
      setError(toFriendlyStudioError(err));
      setSource(null);
    } finally {
      setBusy(false);
    }
  };

  const handleConvert = async () => {
    if (!source) return;
    setError(null);
    blobUrls.revokeAll();
    setOutputs([]);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const pages =
        rangeMode === 'all'
          ? Array.from({length: source.pageCount}, (_, i) => i + 1)
          : parsePageRanges(rangeSpec, source.pageCount);
      setProgress({current: 0, total: pages.length, label: '이미지 렌더링 중'});
      const rendered = await renderPdfPagesToImages(
        source.bytes,
        pages,
        source.name,
        {format, scale, quality},
        (c, t) => {
          if (!controller.signal.aborted) {
            setProgress({current: c, total: t, label: '이미지 렌더링 중'});
          }
        },
        controller.signal
      );
      if (controller.signal.aborted) return;
      setOutputs(
        rendered.map((r) => ({
          ...r,
          url: blobUrls.create(r.blob),
        }))
      );
    } catch (err) {
      setError(toFriendlyStudioError(err));
    } finally {
      setBusy(false);
      setProgress(null);
      abortRef.current = null;
    }
  };

  const handleDownloadAll = () => {
    outputs.forEach((out, idx) => {
      window.setTimeout(() => {
        downloadBlobSafe(out.blob, out.fileName);
      }, idx * 240);
    });
  };

  const handleReset = () => {
    abortRef.current?.abort();
    blobUrls.revokeAll();
    setOutputs([]);
    setSource(null);
    setError(null);
    setProgress(null);
  };

  return (
    <div className="space-y-5">
      <StudioPrivacyNotice />

      {!source ? (
        <FileDropZone
          accept="application/pdf,.pdf"
          disabled={busy}
          title="이미지로 변환할 PDF 파일을 선택하세요"
          hint={`최대 ${formatByteSize(FILE_STUDIO_LIMITS.MAX_FILE_BYTES)} · 1회 최대 ${FILE_STUDIO_LIMITS.MAX_PDF_TO_IMAGE_PAGES}페이지 변환`}
          buttonLabel="PDF 파일 선택"
          onFiles={handleLoadPdf}
        />
      ) : (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF3FE] text-[#3975C6]">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#1E334A]">{source.name}</p>
                <p className="text-xs text-[#64748B]">
                  총 {source.pageCount}페이지 · {formatByteSize(source.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              다른 파일
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#475569]">출력 형식</span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as 'png' | 'jpeg')}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E334A]"
              >
                <option value="png">PNG (문서·표 선명)</option>
                <option value="jpeg">JPG (용량 절약)</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#475569]">해상도 배율</span>
              <select
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E334A]"
              >
                <option value={1}>1x (표준 · 빠름)</option>
                <option value={1.5}>1.5x (균형)</option>
                <option value={2}>2x (고화질 권장)</option>
                <option value={3}>3x (인쇄용 고해상도)</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#475569]">변환 범위</span>
              <select
                value={rangeMode}
                onChange={(e) => setRangeMode(e.target.value as 'all' | 'custom')}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E334A]"
              >
                <option value="all">전체 페이지 ({source.pageCount}쪽)</option>
                <option value="custom">특정 범위 지정</option>
              </select>
            </label>

            {rangeMode === 'custom' && (
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#475569]">페이지 입력</span>
                <input
                  type="text"
                  value={rangeSpec}
                  onChange={(e) => setRangeSpec(e.target.value)}
                  placeholder="예: 1-3, 5"
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#1E334A]"
                />
              </label>
            )}

            {format === 'jpeg' && (
              <label className="block space-y-1 sm:col-span-2">
                <span className="text-xs font-semibold text-[#475569]">
                  JPEG 품질 ({Math.round(quality * 100)}%)
                </span>
                <input
                  type="range"
                  min={0.5}
                  max={0.98}
                  step={0.02}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-[#3975C6]"
                />
              </label>
            )}
          </div>

          <button
            type="button"
            onClick={handleConvert}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg bg-[#3975C6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#2C62AD] disabled:opacity-50"
          >
            <FileImage className="h-4 w-4" aria-hidden="true" />
            이미지로 변환
          </button>
        </div>
      )}

      {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

      {progress && (
        <StudioProgressBar
          current={progress.current}
          total={progress.total}
          label={progress.label}
          onCancel={() => abortRef.current?.abort()}
        />
      )}

      {outputs.length > 0 && (
        <StudioDownloadCard
          title={`이미지 ${outputs.length}장 변환이 완료되었습니다`}
          summary="각 이미지를 미리 보고 개별 저장하거나 모두 순차 다운로드할 수 있습니다."
          downloadLabel={`전체 다운로드 (${outputs.length}장)`}
          onDownload={handleDownloadAll}
          onReset={handleReset}
          extra={
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {outputs.map((out) => (
                <div
                  key={out.fileName}
                  className="overflow-hidden rounded-xl border border-[#A7F3D0] bg-white p-2"
                >
                  <img
                    src={out.url}
                    alt={`${out.pageNumber}페이지 변환 이미지`}
                    className="mx-auto aspect-[3/4] w-full rounded bg-[#F8FAFC] object-contain"
                  />
                  <p className="mt-1.5 truncate text-[11px] font-bold text-[#1E334A]">
                    {out.pageNumber}쪽 · {formatByteSize(out.blob.size)}
                  </p>
                  <button
                    type="button"
                    onClick={() => downloadBlobSafe(out.blob, out.fileName)}
                    className="mt-1.5 flex w-full items-center justify-center gap-1 rounded-md border border-[#CBD5E1] py-1.5 text-[11px] font-semibold text-[#1E334A] hover:bg-[#F1F5F9]"
                  >
                    <Download className="h-3 w-3" aria-hidden="true" />
                    저장
                  </button>
                </div>
              ))}
            </div>
          }
        />
      )}
    </div>
  );
}

/* =========================================================================
 * PDF Compress Tool (Text-preserving default, honest compression report)
 * ========================================================================= */
export function PdfCompressTool() {
  const [source, setSource] = useState<{
    name: string;
    size: number;
    pageCount: number;
    bytes: Uint8Array;
  } | null>(null);
  const [mode, setMode] = useState<PdfCompressOptions['mode']>('image-only');
  const [quality, setQuality] = useState<number>(0.72);
  const [rasterScale, setRasterScale] = useState<number>(1.2);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{current: number; total: number; label: string} | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfCompressResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleLoadPdf = async (picked: File[]) => {
    const file = picked[0];
    if (!file) return;
    setError(null);
    setResult(null);
    const msg = validatePdfFile(file);
    if (msg) {
      setError(msg);
      return;
    }
    setBusy(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const info = await inspectPdfBytes(bytes);
      setSource({name: file.name, size: file.size, pageCount: info.pageCount, bytes});
    } catch (err) {
      setError(toFriendlyStudioError(err));
      setSource(null);
    } finally {
      setBusy(false);
    }
  };

  const handleCompress = async () => {
    if (!source) return;
    setError(null);
    setResult(null);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      setProgress({current: 0, total: 1, label: 'PDF 용량 최적화 중'});
      const res = await compressPdfSmart(
        source.bytes,
        {mode, quality, rasterScale},
        (c, t) => {
          if (!controller.signal.aborted) {
            setProgress({current: c, total: t, label: 'PDF 용량 최적화 중'});
          }
        },
        controller.signal
      );
      if (!controller.signal.aborted) {
        setResult(res);
      }
    } catch (err) {
      setError(toFriendlyStudioError(err));
    } finally {
      setBusy(false);
      setProgress(null);
      abortRef.current = null;
    }
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setSource(null);
    setResult(null);
    setError(null);
    setProgress(null);
  };

  return (
    <div className="space-y-5">
      <StudioPrivacyNotice />

      {!source ? (
        <FileDropZone
          accept="application/pdf,.pdf"
          disabled={busy}
          title="용량을 줄일 PDF 파일을 끌어다 놓거나 선택하세요"
          hint={`최대 ${formatByteSize(FILE_STUDIO_LIMITS.MAX_FILE_BYTES)} · 텍스트·벡터 품질을 유지하는 방식이 기본 적용됩니다`}
          buttonLabel="PDF 파일 선택"
          onFiles={handleLoadPdf}
        />
      ) : (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF3FE] text-[#3975C6]">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#1E334A]">{source.name}</p>
                <p className="text-xs text-[#64748B]">
                  {source.pageCount}페이지 · 원본 크기 {formatByteSize(source.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              다른 파일
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              {
                id: 'image-only' as PdfCompressOptions['mode'],
                title: '이미지 재압축 (권장)',
                desc: '텍스트·벡터를 그대로 유지하고 내장 JPEG만 재압축',
              },
              {
                id: 'lossless' as PdfCompressOptions['mode'],
                title: '무손실 구조 최적화',
                desc: '화질 손실 없이 객체 스트림 재패킹만 수행',
              },
              {
                id: 'raster' as PdfCompressOptions['mode'],
                title: '전체 이미지화 (선택)',
                desc: '모든 페이지를 사진으로 변환 · 텍스트 검색 불가',
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMode(opt.id);
                  setResult(null);
                }}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  mode === opt.id
                    ? opt.id === 'raster'
                      ? 'border-[#D97706] bg-[#FFFBEB]'
                      : 'border-[#3975C6] bg-[#EFF6FF]'
                    : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                }`}
              >
                <p className="text-xs font-bold text-[#1E334A]">{opt.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#64748B]">{opt.desc}</p>
              </button>
            ))}
          </div>

          {mode === 'raster' && (
            <div className="flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs leading-relaxed text-[#92400E]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
              <span>
                주의: 전체 이미지화 모드는 모든 페이지를 JPEG 사진으로 다시 저장하므로{' '}
                <strong>텍스트 드래그·복사·검색이 불가능</strong>해집니다. 최대 {FILE_STUDIO_LIMITS.MAX_COMPRESS_RASTER_PAGES}페이지까지만 처리합니다.
              </span>
            </div>
          )}

          {mode !== 'lossless' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#475569]">
                  이미지 압축 품질 ({Math.round(quality * 100)}%)
                </span>
                <input
                  type="range"
                  min={0.35}
                  max={0.9}
                  step={0.05}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-[#3975C6]"
                />
                <span className="flex justify-between text-[11px] text-[#64748B]">
                  <span>작은 용량</span>
                  <span>높은 화질</span>
                </span>
              </label>

              {mode === 'raster' && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#475569]">렌더링 배율</span>
                  <select
                    value={rasterScale}
                    onChange={(e) => setRasterScale(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E334A]"
                  >
                    <option value={1.0}>1.0x (최소 용량)</option>
                    <option value={1.2}>1.2x (권장)</option>
                    <option value={1.5}>1.5x (선명함 우선)</option>
                  </select>
                </label>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleCompress}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg bg-[#3975C6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#2C62AD] disabled:opacity-50"
          >
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
            용량 최적화 실행
          </button>
        </div>
      )}

      {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

      {progress && (
        <StudioProgressBar
          current={progress.current}
          total={progress.total}
          label={progress.label}
          onCancel={() => abortRef.current?.abort()}
        />
      )}

      {result && (
        <StudioDownloadCard
          tone={result.keptOriginal ? 'info' : 'success'}
          title={
            result.keptOriginal
              ? '원본 유지를 권장합니다'
              : `용량이 ${result.reductionPercent}% 줄었습니다`
          }
          summary={result.message}
          downloadLabel={result.keptOriginal ? '원본 PDF 그대로 저장' : '최적화된 PDF 다운로드'}
          onDownload={() =>
            downloadBytesSafe(
              result.pdfBytes,
              result.keptOriginal
                ? source?.name || 'document.pdf'
                : `${stripPdfExt(source?.name || 'document')}_compressed.pdf`
            )
          }
          onReset={handleReset}
          extra={
            <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#E2E8F0] bg-white p-3 text-center">
              <div>
                <p className="text-[11px] text-[#64748B]">압축 전</p>
                <p className="text-sm font-bold text-[#1E334A]">
                  {formatByteSize(result.beforeBytes)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">압축 후</p>
                <p className="text-sm font-bold text-[#1E334A]">
                  {formatByteSize(result.afterBytes)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">절감률</p>
                <p
                  className={`text-sm font-bold ${
                    result.keptOriginal ? 'text-[#64748B]' : 'text-[#059669]'
                  }`}
                >
                  {result.keptOriginal ? '0% (원본 유지)' : `-${result.reductionPercent}%`}
                </p>
              </div>
            </div>
          }
        />
      )}
    </div>
  );
}
