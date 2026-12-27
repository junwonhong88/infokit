import {useEffect, useRef, useState} from 'react';
import {
  AlertTriangle,
  Archive,
  Download,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {formatByteSize, downloadBlobSafe} from '../../utils/fileStudioEngine';
import {
  PHOTO_STUDIO_LIMITS,
  validatePhotoFileMeta,
  type ProcessedPhotoResult,
  type SupportedImageMime,
} from '../../utils/photoStudioEngine';
import {
  FileDropZone,
  StudioErrorBanner,
  StudioPrivacyNotice,
  StudioProgressBar,
  useBlobUrls,
} from '../file-studio/FileStudioCommon';

interface SelectedPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

interface ResultPreviewItem extends ProcessedPhotoResult {
  previewUrl: string;
}

function makePhotoEntries(
  picked: File[],
  existingCount: number,
  maxFiles: number,
  createUrl: (b: Blob) => string
): {entries: SelectedPhoto[]; errors: string[]} {
  const entries: SelectedPhoto[] = [];
  const errors: string[] = [];
  const remaining = Math.max(0, maxFiles - existingCount);
  if (picked.length > remaining) {
    errors.push(`한 번에 최대 ${maxFiles}장까지 등록할 수 있어 초과 파일은 제외했습니다.`);
  }
  picked.slice(0, remaining).forEach((f, idx) => {
    const err = validatePhotoFileMeta(f);
    if (err) {
      errors.push(err);
      return;
    }
    entries.push({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file: f,
      previewUrl: createUrl(f),
    });
  });
  return {entries, errors};
}

function SelectedFileQueue({
  items,
  busy,
  onRemove,
  onClear,
}: {
  items: SelectedPhoto[];
  busy: boolean;
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  const totalBytes = items.reduce((s, i) => s + i.file.size, 0);
  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-3">
        <p className="text-xs font-bold text-[#1E334A]">
          선택된 사진 {items.length}장 · 총 {formatByteSize(totalBytes)}
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={onClear}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#DC2626] disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          전체 초기화
        </button>
      </div>
      <ul className="max-h-64 divide-y divide-[#F1F5F9] overflow-y-auto">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
            <img
              src={item.previewUrl}
              alt={item.file.name}
              className="h-11 w-11 shrink-0 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#1E334A] sm:text-sm">
                {item.file.name}
              </p>
              <p className="text-[11px] text-[#64748B]">{formatByteSize(item.file.size)}</p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => onRemove(item.id)}
              aria-label={`${item.file.name} 제거`}
              className="rounded-lg border border-[#FECACA] p-1.5 text-[#DC2626] hover:bg-[#FEF2F2] disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BatchResultList({
  results,
  zipName,
  onReset,
}: {
  results: ResultPreviewItem[];
  zipName: string;
  onReset: () => void;
}) {
  const totalBefore = results.reduce((s, r) => s + r.origBytes, 0);
  const totalAfter = results.reduce((s, r) => s + r.outputBytes, 0);
  const totalDiffPct =
    totalAfter >= totalBefore
      ? 0
      : Number((((totalBefore - totalAfter) / totalBefore) * 100).toFixed(1));
  const [zipBusy, setZipBusy] = useState(false);

  const handleZip = async () => {
    setZipBusy(true);
    try {
      const {downloadPhotosAsZip} = await import('../../utils/photoStudioEngine');
      await downloadPhotosAsZip(
        results.map((r) => ({name: r.outputName, blob: r.blob})),
        zipName
      );
    } finally {
      setZipBusy(false);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#99F6E4] bg-[#F0FDFA] p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[#134E4A]">
            총 {results.length}장 처리 완료
          </p>
          <p className="mt-0.5 text-xs text-[#0F766E]">
            전체 용량: {formatByteSize(totalBefore)} → {formatByteSize(totalAfter)}
            {totalAfter < totalBefore
              ? ` (${totalDiffPct}% 절감)`
              : totalAfter > totalBefore
                ? ' (일부 또는 전체가 원본보다 커짐)'
                : ' (동일)'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleZip}
            disabled={zipBusy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-bold text-white hover:bg-[#115E59] disabled:opacity-50"
          >
            <Archive className="h-4 w-4" aria-hidden="true" />
            {zipBusy ? 'ZIP 생성 중...' : `ZIP 일괄 다운로드 (${results.length}장)`}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            새 작업
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((r) => (
          <div
            key={r.id}
            className="flex flex-col justify-between rounded-xl border border-[#CBD5E1] bg-white p-3"
          >
            <div>
              <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg border border-[#F1F5F9] bg-[#F8FAFC]">
                <img
                  src={r.previewUrl}
                  alt={r.outputName}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <p className="mt-2 truncate text-xs font-bold text-[#1E334A]">{r.outputName}</p>
              <p className="mt-0.5 text-[11px] text-[#475569]">
                {r.origWidth}×{r.origHeight} → <strong>{r.outputWidth}×{r.outputHeight}</strong>px
              </p>
              <p className="mt-0.5 text-[11px] text-[#64748B]">
                {formatByteSize(r.origBytes)} → {formatByteSize(r.outputBytes)}{' '}
                {r.outputBytes < r.origBytes ? (
                  <span className="font-bold text-[#059669]">(-{r.reductionPercent}%)</span>
                ) : r.grewLarger ? (
                  <span className="font-bold text-[#B45309]">(원본보다 커짐)</span>
                ) : null}
              </p>
              {r.note && (
                <p className="mt-1.5 rounded-md bg-[#FFFBEB] px-2 py-1 text-[11px] leading-snug text-[#92400E]">
                  {r.note}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => downloadBlobSafe(r.blob, r.outputName)}
              className="mt-3 flex w-full items-center justify-center gap-1 rounded-lg border border-[#CBD5E1] py-1.5 text-xs font-semibold text-[#1E334A] hover:bg-[#F1F5F9]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              개별 다운로드
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================================
 * 3-1. Photo Resizer
 * ========================================================================= */
export function PhotoResizerTool() {
  const srcUrls = useBlobUrls();
  const resUrls = useBlobUrls();
  const [files, setFiles] = useState<SelectedPhoto[]>([]);
  const [mode, setMode] = useState<'max' | 'exact'>('max');
  const [width, setWidth] = useState<number>(1280);
  const [height, setHeight] = useState<number>(1280);
  const [keepAspectRatio, setKeepAspectRatio] = useState<boolean>(true);
  const [quality, setQuality] = useState<number>(0.9);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{current: number; total: number} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [itemErrors, setItemErrors] = useState<string[]>([]);
  const [results, setResults] = useState<ResultPreviewItem[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleAdd = (picked: File[]) => {
    setError(null);
    const {entries, errors} = makePhotoEntries(
      picked,
      files.length,
      PHOTO_STUDIO_LIMITS.MAX_BATCH_FILES,
      srcUrls.create
    );
    if (entries.length) setFiles((prev) => [...prev, ...entries]);
    if (errors.length) setError(errors.join(' '));
  };

  const handleRemove = (id: string) => {
    const target = files.find((f) => f.id === id);
    if (target) srcUrls.revoke(target.previewUrl);
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClear = () => {
    abortRef.current?.abort();
    srcUrls.revokeAll();
    resUrls.revokeAll();
    setFiles([]);
    setResults([]);
    setItemErrors([]);
    setError(null);
  };

  const handleRun = async () => {
    if (files.length === 0) return;
    setError(null);
    setItemErrors([]);
    resUrls.revokeAll();
    setResults([]);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const {resizePhotoItem} = await import('../../utils/photoStudioEngine');
      const done: ResultPreviewItem[] = [];
      const errs: string[] = [];
      for (let i = 0; i < files.length; i += 1) {
        if (controller.signal.aborted) break;
        const item = files[i];
        setProgress({current: i + 1, total: files.length});
        try {
          const r = await resizePhotoItem(item.id, item.file, {
            mode,
            targetWidth: width > 0 ? width : undefined,
            targetHeight: height > 0 ? height : undefined,
            keepAspectRatio,
            jpegWebpQuality: quality,
          });
          done.push({...r, previewUrl: resUrls.create(r.blob)});
        } catch (err) {
          errs.push(`${item.file.name}: ${err instanceof Error ? err.message : '처리 실패'}`);
        }
      }
      setResults(done);
      setItemErrors(errs);
    } finally {
      setBusy(false);
      setProgress(null);
      abortRef.current = null;
    }
  };

  return (
    <div className="space-y-5">
      <StudioPrivacyNotice text="모든 이미지 크기 조절은 브라우저 메모리에서만 실행되며 결과 이미지에서 EXIF·GPS 위치 메타데이터는 유지되지 않습니다." />

      <FileDropZone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        disabled={busy}
        title="크기를 조절할 사진을 끌어다 놓거나 선택하세요"
        hint={`JPG, JPEG, PNG, WebP · 한 번에 최대 ${PHOTO_STUDIO_LIMITS.MAX_BATCH_FILES}장 · 파일당 최대 30MB`}
        buttonLabel="사진 추가"
        onFiles={handleAdd}
      />

      {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

      {files.length > 0 && (
        <>
          <SelectedFileQueue
            items={files}
            busy={busy}
            onRemove={handleRemove}
            onClear={handleClear}
          />

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMode('max')}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  mode === 'max'
                    ? 'border-[#0D9488] bg-[#F0FDFA]'
                    : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                }`}
              >
                <p className="text-xs font-bold text-[#1E334A]">최대 너비·높이 맞춤 (권장)</p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  작은 사진은 확대하지 않고 큰 사진만 비율을 지켜 축소
                </p>
              </button>
              <button
                type="button"
                onClick={() => setMode('exact')}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  mode === 'exact'
                    ? 'border-[#0D9488] bg-[#F0FDFA]'
                    : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                }`}
              >
                <p className="text-xs font-bold text-[#1E334A]">가로·세로 픽셀 지정</p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  원하는 픽셀 크기로 직접 변경 (비율 유지 선택 가능)
                </p>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#475569]">
                  {mode === 'max' ? '최대 너비 (px)' : '가로 (px)'}
                </span>
                <input
                  type="number"
                  min={0}
                  max={12000}
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#1E334A]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#475569]">
                  {mode === 'max' ? '최대 높이 (px)' : '세로 (px)'}
                </span>
                <input
                  type="number"
                  min={0}
                  max={12000}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#1E334A]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#475569]">
                  저장 품질 ({Math.round(quality * 100)}%, JPG/WebP)
                </span>
                <input
                  type="range"
                  min={0.5}
                  max={0.98}
                  step={0.02}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-2 w-full accent-[#0D9488]"
                />
              </label>
            </div>

            {mode === 'exact' && (
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E334A]">
                <input
                  type="checkbox"
                  checked={keepAspectRatio}
                  onChange={(e) => setKeepAspectRatio(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0D9488]"
                />
                원본 가로·세로 비율 유지
              </label>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={handleRun}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#115E59] disabled:opacity-50"
              >
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
                일괄 크기 조절 실행 ({files.length}장)
              </button>
            </div>
          </div>
        </>
      )}

      {progress && (
        <StudioProgressBar
          current={progress.current}
          total={progress.total}
          label="이미지 크기 조절 중"
          onCancel={() => abortRef.current?.abort()}
        />
      )}

      {itemErrors.length > 0 && (
        <StudioErrorBanner
          message={`일부 파일 오류 (${itemErrors.length}건): ${itemErrors.join(' / ')}`}
          onDismiss={() => setItemErrors([])}
        />
      )}

      {results.length > 0 && (
        <BatchResultList
          results={results}
          zipName="infokit-resized-photos.zip"
          onReset={handleClear}
        />
      )}
    </div>
  );
}

/* =========================================================================
 * 3-2. Photo Compressor (honest: NO lossy slider for PNG)
 * ========================================================================= */
export function PhotoCompressorTool() {
  const srcUrls = useBlobUrls();
  const resUrls = useBlobUrls();
  const [files, setFiles] = useState<SelectedPhoto[]>([]);
  const [quality, setQuality] = useState<number>(0.76);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{current: number; total: number} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [itemErrors, setItemErrors] = useState<string[]>([]);
  const [results, setResults] = useState<ResultPreviewItem[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const hasPng = files.some((f) => /\.png$/i.test(f.file.name) || f.file.type === 'image/png');
  const onlyPng =
    files.length > 0 &&
    files.every((f) => /\.png$/i.test(f.file.name) || f.file.type === 'image/png');

  const handleAdd = (picked: File[]) => {
    setError(null);
    const {entries, errors} = makePhotoEntries(
      picked,
      files.length,
      PHOTO_STUDIO_LIMITS.MAX_BATCH_FILES,
      srcUrls.create
    );
    if (entries.length) setFiles((prev) => [...prev, ...entries]);
    if (errors.length) setError(errors.join(' '));
  };

  const handleRemove = (id: string) => {
    const target = files.find((f) => f.id === id);
    if (target) srcUrls.revoke(target.previewUrl);
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClear = () => {
    abortRef.current?.abort();
    srcUrls.revokeAll();
    resUrls.revokeAll();
    setFiles([]);
    setResults([]);
    setItemErrors([]);
    setError(null);
  };

  const handleRun = async () => {
    if (files.length === 0) return;
    setError(null);
    setItemErrors([]);
    resUrls.revokeAll();
    setResults([]);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const {compressPhotoItem} = await import('../../utils/photoStudioEngine');
      const done: ResultPreviewItem[] = [];
      const errs: string[] = [];
      for (let i = 0; i < files.length; i += 1) {
        if (controller.signal.aborted) break;
        const item = files[i];
        setProgress({current: i + 1, total: files.length});
        try {
          const r = await compressPhotoItem(item.id, item.file, quality);
          done.push({...r, previewUrl: resUrls.create(r.blob)});
        } catch (err) {
          errs.push(`${item.file.name}: ${err instanceof Error ? err.message : '압축 실패'}`);
        }
      }
      setResults(done);
      setItemErrors(errs);
    } finally {
      setBusy(false);
      setProgress(null);
      abortRef.current = null;
    }
  };

  return (
    <div className="space-y-5">
      <StudioPrivacyNotice text="원본 파일은 변경되지 않으며 재인코딩된 JPEG·WebP 결과에서는 EXIF 및 GPS 위치 메타데이터가 제거됩니다." />

      <FileDropZone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        disabled={busy}
        title="용량을 줄일 JPEG·WebP 사진을 끌어다 놓거나 선택하세요"
        hint="JPEG·WebP 품질 압축 지원 (PNG는 무손실 형식이므로 손실 품질 슬라이더를 적용하지 않음)"
        buttonLabel="사진 추가"
        onFiles={handleAdd}
      />

      {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

      {files.length > 0 && (
        <>
          <SelectedFileQueue
            items={files}
            busy={busy}
            onRemove={handleRemove}
            onClear={handleClear}
          />

          {hasPng && (
            <div className="flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs leading-relaxed text-[#92400E]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
              <span>
                PNG 파일은 무손실 포맷이므로 손실 압축 품질 설정을 제공하지 않습니다. PNG 용량을 크게 줄이려면 <strong>이미지 형식 변환</strong>에서 WebP 또는 JPG로 변환하세요.
              </span>
            </div>
          )}

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            {!onlyPng && (
              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#1E334A]">
                  JPEG / WebP 압축 품질: {Math.round(quality * 100)}%
                </span>
                <input
                  type="range"
                  min={0.15}
                  max={0.96}
                  step={0.01}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-[#0D9488]"
                />
                <span className="flex justify-between text-[11px] text-[#64748B]">
                  <span>최대 압축 (작은 용량)</span>
                  <span>균형 권장 (70~85%)</span>
                  <span>고화질</span>
                </span>
              </label>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={handleRun}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#115E59] disabled:opacity-50"
              >
                <Minimize2 className="h-4 w-4" aria-hidden="true" />
                일괄 압축 실행 ({files.length}장)
              </button>
            </div>
          </div>
        </>
      )}

      {progress && (
        <StudioProgressBar
          current={progress.current}
          total={progress.total}
          label="사진 용량 압축 중"
          onCancel={() => abortRef.current?.abort()}
        />
      )}

      {itemErrors.length > 0 && (
        <StudioErrorBanner
          message={`일부 파일 오류 (${itemErrors.length}건): ${itemErrors.join(' / ')}`}
          onDismiss={() => setItemErrors([])}
        />
      )}

      {results.length > 0 && (
        <BatchResultList
          results={results}
          zipName="infokit-compressed-photos.zip"
          onReset={handleClear}
        />
      )}
    </div>
  );
}

/* =========================================================================
 * 3-3. Photo Format Converter (JPG/PNG/WebP + transparent JPG bg color)
 * ========================================================================= */
export function PhotoConverterTool() {
  const srcUrls = useBlobUrls();
  const resUrls = useBlobUrls();
  const [files, setFiles] = useState<SelectedPhoto[]>([]);
  const [outputMime, setOutputMime] = useState<SupportedImageMime>('image/webp');
  const [quality, setQuality] = useState<number>(0.86);
  const [jpegBgColor, setJpegBgColor] = useState<string>('#FFFFFF');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{current: number; total: number} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [itemErrors, setItemErrors] = useState<string[]>([]);
  const [results, setResults] = useState<ResultPreviewItem[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleAdd = (picked: File[]) => {
    setError(null);
    const {entries, errors} = makePhotoEntries(
      picked,
      files.length,
      PHOTO_STUDIO_LIMITS.MAX_BATCH_FILES,
      srcUrls.create
    );
    if (entries.length) setFiles((prev) => [...prev, ...entries]);
    if (errors.length) setError(errors.join(' '));
  };

  const handleRemove = (id: string) => {
    const target = files.find((f) => f.id === id);
    if (target) srcUrls.revoke(target.previewUrl);
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClear = () => {
    abortRef.current?.abort();
    srcUrls.revokeAll();
    resUrls.revokeAll();
    setFiles([]);
    setResults([]);
    setItemErrors([]);
    setError(null);
  };

  const handleRun = async () => {
    if (files.length === 0) return;
    setError(null);
    setItemErrors([]);
    resUrls.revokeAll();
    setResults([]);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const {convertPhotoItem} = await import('../../utils/photoStudioEngine');
      const done: ResultPreviewItem[] = [];
      const errs: string[] = [];
      for (let i = 0; i < files.length; i += 1) {
        if (controller.signal.aborted) break;
        const item = files[i];
        setProgress({current: i + 1, total: files.length});
        try {
          const r = await convertPhotoItem(item.id, item.file, {
            outputMime,
            quality,
            jpegBgColor,
          });
          done.push({...r, previewUrl: resUrls.create(r.blob)});
        } catch (err) {
          errs.push(`${item.file.name}: ${err instanceof Error ? err.message : '변환 실패'}`);
        }
      }
      setResults(done);
      setItemErrors(errs);
    } finally {
      setBusy(false);
      setProgress(null);
      abortRef.current = null;
    }
  };

  return (
    <div className="space-y-5">
      <StudioPrivacyNotice text="JPG·PNG·WebP 형식 변환은 기기 내 캔버스에서만 수행되며 EXIF·GPS 위치 메타데이터는 유지되지 않습니다." />

      <FileDropZone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        disabled={busy}
        title="변환할 JPG·PNG·WebP 이미지를 끌어다 놓거나 선택하세요"
        hint={`지원 형식: JPG/JPEG, PNG, WebP만 지원 (HEIC·AVIF·GIF 등 미지원) · 최대 ${PHOTO_STUDIO_LIMITS.MAX_BATCH_FILES}장`}
        buttonLabel="사진 추가"
        onFiles={handleAdd}
      />

      {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

      {files.length > 0 && (
        <>
          <SelectedFileQueue
            items={files}
            busy={busy}
            onRemove={handleRemove}
            onClear={handleClear}
          />

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#475569]">출력 형식</span>
                <select
                  value={outputMime}
                  onChange={(e) => setOutputMime(e.target.value as SupportedImageMime)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E334A]"
                >
                  <option value="image/webp">WebP (웹 최적화 · 투명 유지)</option>
                  <option value="image/jpeg">JPG (높은 호환성 · 투명 미지원)</option>
                  <option value="image/png">PNG (무손실 · 투명 유지)</option>
                </select>
              </label>

              {outputMime !== 'image/png' && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#475569]">
                    품질 ({Math.round(quality * 100)}%)
                  </span>
                  <input
                    type="range"
                    min={0.3}
                    max={0.98}
                    step={0.02}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="mt-2 w-full accent-[#0D9488]"
                  />
                </label>
              )}

              {outputMime === 'image/jpeg' && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#475569]">
                    투명 배경 채움색 (JPG 전용)
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={jpegBgColor}
                      onChange={(e) => setJpegBgColor(e.target.value)}
                      className="h-9 w-12 cursor-pointer rounded border border-[#CBD5E1]"
                    />
                    <input
                      type="text"
                      value={jpegBgColor}
                      onChange={(e) => setJpegBgColor(e.target.value)}
                      className="w-24 rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#1E334A]"
                    />
                  </div>
                </label>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={handleRun}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#115E59] disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                일괄 형식 변환 ({files.length}장)
              </button>
            </div>
          </div>
        </>
      )}

      {progress && (
        <StudioProgressBar
          current={progress.current}
          total={progress.total}
          label="이미지 형식 변환 중"
          onCancel={() => abortRef.current?.abort()}
        />
      )}

      {itemErrors.length > 0 && (
        <StudioErrorBanner
          message={`일부 파일 오류 (${itemErrors.length}건): ${itemErrors.join(' / ')}`}
          onDismiss={() => setItemErrors([])}
        />
      )}

      {results.length > 0 && (
        <BatchResultList
          results={results}
          zipName="infokit-converted-photos.zip"
          onReset={handleClear}
        />
      )}
    </div>
  );
}
