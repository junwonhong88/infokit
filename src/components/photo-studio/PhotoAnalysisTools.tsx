import {useEffect, useRef, useState} from 'react';
import {
  CheckCircle2,
  CopyCheck,
  Info,
  RotateCcw,
  ScanSearch,
  Trash2,
} from 'lucide-react';
import {formatByteSize} from '../../utils/fileStudioEngine';
import {
  PHOTO_STUDIO_LIMITS,
  validatePhotoFileMeta,
  type DuplicateGroup,
  type SimilarPhotoGroup,
  type SimilarPhotoItem,
} from '../../utils/photoStudioEngine';
import {
  FileDropZone,
  StudioErrorBanner,
  StudioPrivacyNotice,
  StudioProgressBar,
  useBlobUrls,
} from '../file-studio/FileStudioCommon';

interface SelectedFile {
  id: string;
  file: File;
  previewUrl: string;
}

/* =========================================================================
 * 3-4. Exact Duplicate Finder (Web Crypto API SHA-256)
 * ========================================================================= */
export function DuplicateFinderTool() {
  const blobUrls = useBlobUrls();
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{current: number; total: number} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [itemErrors, setItemErrors] = useState<string[]>([]);
  const [report, setReport] = useState<{
    analyzedCount: number;
    groups: DuplicateGroup[];
    duplicateFileCount: number;
    totalWastedBytes: number;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleAdd = (picked: File[]) => {
    setError(null);
    setReport(null);
    const remaining = Math.max(0, PHOTO_STUDIO_LIMITS.MAX_DUPLICATE_FILES - files.length);
    const errs: string[] = [];
    if (picked.length > remaining) {
      errs.push(`최대 ${PHOTO_STUDIO_LIMITS.MAX_DUPLICATE_FILES}장까지 분석할 수 있습니다.`);
    }
    const next: SelectedFile[] = [];
    picked.slice(0, remaining).forEach((f, i) => {
      const m = validatePhotoFileMeta(f);
      if (m) {
        errs.push(m);
        return;
      }
      next.push({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        file: f,
        previewUrl: blobUrls.create(f),
      });
    });
    if (next.length) setFiles((prev) => [...prev, ...next]);
    if (errs.length) setError(errs.join(' '));
  };

  const handleRemove = (id: string) => {
    const t = files.find((f) => f.id === id);
    if (t) blobUrls.revoke(t.previewUrl);
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setReport(null);
  };

  const handleClear = () => {
    abortRef.current?.abort();
    blobUrls.revokeAll();
    setFiles([]);
    setReport(null);
    setItemErrors([]);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (files.length < 2) {
      setError('중복 여부를 비교하려면 사진을 2장 이상 추가해 주세요.');
      return;
    }
    if (!globalThis.crypto?.subtle) {
      setError('이 브라우저 환경에서는 Web Crypto API(SHA-256)를 사용할 수 없습니다.');
      return;
    }
    setError(null);
    setItemErrors([]);
    setReport(null);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const {
        readAndValidatePhotoFile,
        decodeImageBitmap,
        computeSha256Hex,
        groupExactDuplicates,
      } = await import('../../utils/photoStudioEngine');

      const metas = [];
      const errs: string[] = [];
      for (let i = 0; i < files.length; i += 1) {
        if (controller.signal.aborted) break;
        const item = files[i];
        setProgress({current: i + 1, total: files.length});
        try {
          const {bytes, mime} = await readAndValidatePhotoFile(item.file);
          const sha256 = await computeSha256Hex(bytes);
          let width = 0;
          let height = 0;
          try {
            const decoded = await decodeImageBitmap(new Blob([bytes.slice()], {type: mime}));
            width = decoded.width;
            height = decoded.height;
            decoded.bitmap.close();
          } catch {
            // Keep dimensions 0 if decode fails while hash succeeded
          }
          metas.push({
            id: item.id,
            name: item.file.name,
            size: item.file.size,
            width,
            height,
            sha256,
            previewUrl: item.previewUrl,
          });
        } catch (err) {
          errs.push(`${item.file.name}: ${err instanceof Error ? err.message : '분석 실패'}`);
        }
      }
      if (!controller.signal.aborted) {
        const grouped = groupExactDuplicates(metas);
        setReport({
          analyzedCount: metas.length,
          ...grouped,
        });
        setItemErrors(errs);
      }
    } finally {
      setBusy(false);
      setProgress(null);
      abortRef.current = null;
    }
  };

  return (
    <div className="space-y-5">
      <StudioPrivacyNotice text="SHA-256 해시는 브라우저 내부 Web Crypto API로만 계산되며 사진이나 해시값이 외부로 전송되지 않습니다." />

      <div className="flex items-start gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-xs leading-relaxed text-[#1E3A8A]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
        <span>
          <strong>완전 중복 판별 기준:</strong> 파일명이 같아도 내용이 다르면 중복으로 분류하지 않으며,{' '}
          <strong>SHA-256 해시값이 100% 동일한 파일</strong>만 그룹으로 묶습니다. 데이터 보호를 위해 자동 삭제 기능은 제공하지 않습니다.
        </span>
      </div>

      <FileDropZone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        disabled={busy}
        title="완전 중복을 찾을 사진을 한 번에 등록하세요"
        hint={`JPG, JPEG, PNG, WebP · 최대 ${PHOTO_STUDIO_LIMITS.MAX_DUPLICATE_FILES}장 · 자동 삭제 없음`}
        buttonLabel="사진 추가"
        onFiles={handleAdd}
      />

      {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

      {files.length > 0 && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#1E334A]">
              등록된 사진 {files.length}장 · 총{' '}
              {formatByteSize(files.reduce((s, f) => s + f.file.size, 0))}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleClear}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                전체 초기화
              </button>
              <button
                type="button"
                disabled={busy || files.length < 2}
                onClick={handleAnalyze}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-bold text-white hover:bg-[#115E59] disabled:opacity-50"
              >
                <CopyCheck className="h-4 w-4" aria-hidden="true" />
                SHA-256 중복 탐색 시작
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {files.slice(0, 12).map((f) => (
              <div
                key={f.id}
                className="relative flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 pr-2 text-[11px]"
              >
                <img src={f.previewUrl} alt={f.file.name} className="h-7 w-7 rounded object-cover" />
                <span className="max-w-[110px] truncate text-[#334155]">{f.file.name}</span>
                <button
                  type="button"
                  disabled={busy}
                  aria-label={`${f.file.name} 제거`}
                  onClick={() => handleRemove(f.id)}
                  className="text-[#94A3B8] hover:text-[#DC2626]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            ))}
            {files.length > 12 && (
              <span className="self-center text-xs text-[#64748B]">외 {files.length - 12}장</span>
            )}
          </div>
        </div>
      )}

      {progress && (
        <StudioProgressBar
          current={progress.current}
          total={progress.total}
          label="SHA-256 해시 계산 중"
          onCancel={() => abortRef.current?.abort()}
        />
      )}

      {itemErrors.length > 0 && (
        <StudioErrorBanner
          message={`일부 파일 오류 (${itemErrors.length}건): ${itemErrors.join(' / ')}`}
          onDismiss={() => setItemErrors([])}
        />
      )}

      {report && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-center">
              <p className="text-xs text-[#64748B]">분석 파일</p>
              <p className="mt-1 text-xl font-extrabold text-[#1E334A]">
                {report.analyzedCount}장
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-center">
              <p className="text-xs text-[#64748B]">중복 사본 수</p>
              <p className="mt-1 text-xl font-extrabold text-[#B45309]">
                {report.duplicateFileCount}장 ({report.groups.length}그룹)
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-center">
              <p className="text-xs text-[#64748B]">예상 절약 용량</p>
              <p className="mt-1 text-xl font-extrabold text-[#0F766E]">
                {formatByteSize(report.totalWastedBytes)}
              </p>
            </div>
          </div>

          {report.groups.length === 0 ? (
            <div className="flex items-center gap-2 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-5 text-sm text-[#065F46]">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#059669]" aria-hidden="true" />
              <span>완전히 동일한 SHA-256 해시를 가진 중복 사진이 발견되지 않았습니다.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {report.groups.map((grp, idx) => (
                <div
                  key={grp.hash}
                  className="rounded-2xl border border-[#FDE68A] bg-white p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
                    <p className="text-xs font-bold text-[#1E334A]">
                      완전 중복 그룹 #{idx + 1} · {grp.files.length}장 동일
                    </p>
                    <span className="text-xs font-semibold text-[#B45309]">
                      예상 절약: {formatByteSize(grp.wastedBytes)}
                    </span>
                  </div>
                  <p className="break-all font-mono text-[11px] text-[#64748B]">
                    SHA-256: {grp.hash}
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {grp.files.map((f) => (
                      <div
                        key={f.id}
                        className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5"
                      >
                        <img
                          src={f.previewUrl}
                          alt={f.name}
                          className="h-14 w-14 shrink-0 rounded-lg border border-[#E2E8F0] bg-white object-cover"
                        />
                        <div className="min-w-0 text-xs">
                          <p className="truncate font-bold text-[#1E334A]">{f.name}</p>
                          <p className="text-[#475569]">{formatByteSize(f.size)}</p>
                          <p className="text-[11px] text-[#64748B]">
                            {f.width > 0 ? `${f.width}×${f.height}px` : '해상도 확인 불가'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* =========================================================================
 * 3-5. Similar Photo Finder (64-bit Perceptual dHash, ZERO AI API)
 * ========================================================================= */
export function SimilarFinderTool() {
  const blobUrls = useBlobUrls();
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [threshold, setThreshold] = useState<number>(88);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{current: number; total: number} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [itemErrors, setItemErrors] = useState<string[]>([]);
  const [analyzedItems, setAnalyzedItems] = useState<SimilarPhotoItem[]>([]);
  const [groups, setGroups] = useState<SimilarPhotoGroup[] | null>(null);
  const [comparePair, setComparePair] = useState<{
    a: SimilarPhotoItem;
    b: SimilarPhotoItem;
    similarity: number;
    isExact: boolean;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleAdd = (picked: File[]) => {
    setError(null);
    setGroups(null);
    setAnalyzedItems([]);
    setComparePair(null);
    const remaining = Math.max(0, PHOTO_STUDIO_LIMITS.MAX_SIMILAR_FILES - files.length);
    const errs: string[] = [];
    if (picked.length > remaining) {
      errs.push(`최대 ${PHOTO_STUDIO_LIMITS.MAX_SIMILAR_FILES}장까지 분석할 수 있습니다.`);
    }
    const next: SelectedFile[] = [];
    picked.slice(0, remaining).forEach((f, i) => {
      const m = validatePhotoFileMeta(f);
      if (m) {
        errs.push(m);
        return;
      }
      next.push({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        file: f,
        previewUrl: blobUrls.create(f),
      });
    });
    if (next.length) setFiles((prev) => [...prev, ...next]);
    if (errs.length) setError(errs.join(' '));
  };

  const handleClear = () => {
    abortRef.current?.abort();
    blobUrls.revokeAll();
    setFiles([]);
    setAnalyzedItems([]);
    setGroups(null);
    setComparePair(null);
    setItemErrors([]);
    setError(null);
  };

  const handleThresholdChange = async (nextThreshold: number) => {
    setThreshold(nextThreshold);
    if (analyzedItems.length >= 2) {
      const {groupSimilarPhotos} = await import('../../utils/photoStudioEngine');
      setGroups(groupSimilarPhotos(analyzedItems, nextThreshold));
    }
  };

  const handleAnalyze = async () => {
    if (files.length < 2) {
      setError('유사도를 비교하려면 사진을 2장 이상 추가해 주세요.');
      return;
    }
    setError(null);
    setItemErrors([]);
    setGroups(null);
    setComparePair(null);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const {
        readAndValidatePhotoFile,
        decodeImageBitmap,
        computeSha256Hex,
        computePhotoDHash,
        groupSimilarPhotos,
      } = await import('../../utils/photoStudioEngine');

      const items: SimilarPhotoItem[] = [];
      const errs: string[] = [];
      for (let i = 0; i < files.length; i += 1) {
        if (controller.signal.aborted) break;
        const entry = files[i];
        setProgress({current: i + 1, total: files.length});
        try {
          const {bytes, mime} = await readAndValidatePhotoFile(entry.file);
          const sha256 = globalThis.crypto?.subtle ? await computeSha256Hex(bytes) : entry.id;
          const decoded = await decodeImageBitmap(new Blob([bytes.slice()], {type: mime}));
          try {
            const dHash = await computePhotoDHash(decoded.bitmap);
            items.push({
              id: entry.id,
              name: entry.file.name,
              size: entry.file.size,
              width: decoded.width,
              height: decoded.height,
              sha256,
              dHash,
              previewUrl: entry.previewUrl,
            });
          } finally {
            decoded.bitmap.close();
          }
        } catch (err) {
          errs.push(`${entry.file.name}: ${err instanceof Error ? err.message : '분석 실패'}`);
        }
      }
      if (!controller.signal.aborted) {
        setAnalyzedItems(items);
        setGroups(groupSimilarPhotos(items, threshold));
        setItemErrors(errs);
      }
    } finally {
      setBusy(false);
      setProgress(null);
      abortRef.current = null;
    }
  };

  return (
    <div className="space-y-5">
      <StudioPrivacyNotice text="외부 AI API나 서버 없이 브라우저 내부 64비트 Perceptual dHash 알고리즘으로만 유사 후보를 분석합니다." />

      <div className="flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs leading-relaxed text-[#92400E]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
        <span>
          <strong>참고용 후보 안내:</strong> 유사 사진 분석은 완전 중복(SHA-256)과 달리 시각적 지문 기반의{' '}
          <strong>참고 후보</strong>입니다. 반드시 나란히 비교 화면으로 직접 확인 후 정리해 주세요. (자동 삭제 없음)
        </span>
      </div>

      <FileDropZone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        disabled={busy}
        title="유사 사진을 비교할 이미지들을 등록하세요"
        hint={`JPG, JPEG, PNG, WebP · 최대 ${PHOTO_STUDIO_LIMITS.MAX_SIMILAR_FILES}장 · 연사/리사이즈/재압축 후보 탐색`}
        buttonLabel="사진 추가"
        onFiles={handleAdd}
      />

      {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

      {files.length > 0 && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#1E334A]">등록된 사진 {files.length}장</p>
            <button
              type="button"
              disabled={busy}
              onClick={handleClear}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#DC2626]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              전체 초기화
            </button>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#475569]">
              유사도 임계값: <strong>{threshold}%</strong> 이상
            </span>
            <input
              type="range"
              min={70}
              max={98}
              step={1}
              value={threshold}
              onChange={(e) => handleThresholdChange(Number(e.target.value))}
              className="w-full accent-[#0D9488]"
            />
            <span className="flex justify-between text-[11px] text-[#64748B]">
              <span>넓게 탐색 (70%)</span>
              <span>연사·미세 차이 (85%)</span>
              <span>거의 동일 (95%+)</span>
            </span>
          </label>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={busy || files.length < 2}
              onClick={handleAnalyze}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#115E59] disabled:opacity-50"
            >
              <ScanSearch className="h-4 w-4" aria-hidden="true" />
              유사 사진 분석 시작 ({files.length}장)
            </button>
          </div>
        </div>
      )}

      {progress && (
        <StudioProgressBar
          current={progress.current}
          total={progress.total}
          label="이미지 지문(dHash) 분석 중"
          onCancel={() => abortRef.current?.abort()}
        />
      )}

      {itemErrors.length > 0 && (
        <StudioErrorBanner
          message={`일부 파일 오류 (${itemErrors.length}건): ${itemErrors.join(' / ')}`}
          onDismiss={() => setItemErrors([])}
        />
      )}

      {comparePair && (
        <div className="rounded-2xl border border-[#0D9488] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-[#1E334A]">
              나란히 비교 · 유사도 {comparePair.similarity}%{' '}
              {comparePair.isExact ? '(SHA-256 완전 동일)' : '(dHash 참고 후보)'}
            </p>
            <button
              type="button"
              onClick={() => setComparePair(null)}
              className="rounded-md border border-[#CBD5E1] px-2.5 py-1 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9]"
            >
              비교 닫기
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[comparePair.a, comparePair.b].map((img) => (
              <div key={img.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <img
                  src={img.previewUrl}
                  alt={img.name}
                  className="mx-auto max-h-64 w-full rounded bg-white object-contain"
                />
                <p className="mt-2 truncate text-xs font-bold text-[#1E334A]">{img.name}</p>
                <p className="text-[11px] text-[#64748B]">
                  {img.width}×{img.height}px · {formatByteSize(img.size)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {groups && (
        groups.length === 0 ? (
          <div className="flex items-center gap-2 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-5 text-sm text-[#065F46]">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#059669]" aria-hidden="true" />
            <span>임계값 {threshold}% 이상인 유사 사진 후보가 없습니다. 임계값을 낮춰 다시 비교해 보세요.</span>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs font-bold text-[#1E334A]">
              유사 사진 후보 그룹 {groups.length}개 발견 (클릭해 나란히 비교)
            </p>
            {groups.map((grp) => {
              const firstPair = grp.pairs[0];
              const byId = new Map(grp.items.map((x) => [x.id, x]));
              return (
                <div
                  key={grp.groupId}
                  className="rounded-2xl border border-[#CBD5E1] bg-white p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
                    <p className="text-xs font-bold text-[#1E334A]">
                      후보 그룹 #{grp.groupId} · {grp.items.length}장 · 유사도{' '}
                      {grp.minSimilarity === grp.maxSimilarity
                        ? `${grp.maxSimilarity}%`
                        : `${grp.minSimilarity}~${grp.maxSimilarity}%`}
                    </p>
                    <span
                      className={`text-[11px] font-bold ${
                        grp.containsExactDuplicate ? 'text-[#B45309]' : 'text-[#0F766E]'
                      }`}
                    >
                      {grp.containsExactDuplicate ? '완전 중복 포함' : '유사 참고 후보'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {grp.items.map((img) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => {
                          const partner = grp.items.find((o) => o.id !== img.id);
                          if (!partner) return;
                          const matched = grp.pairs.find(
                            (p) =>
                              (p.aId === img.id && p.bId === partner.id) ||
                              (p.bId === img.id && p.aId === partner.id)
                          );
                          setComparePair({
                            a: img,
                            b: partner,
                            similarity: matched?.similarity ?? grp.maxSimilarity,
                            isExact: matched?.isExact ?? false,
                          });
                        }}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-left transition-colors hover:border-[#0D9488]"
                      >
                        <img
                          src={img.previewUrl}
                          alt={img.name}
                          className="aspect-[4/3] w-full rounded bg-white object-contain"
                        />
                        <p className="mt-1.5 truncate text-[11px] font-bold text-[#1E334A]">
                          {img.name}
                        </p>
                        <p className="text-[10px] text-[#64748B]">
                          {img.width}×{img.height} · {formatByteSize(img.size)}
                        </p>
                      </button>
                    ))}
                  </div>

                  {firstPair && byId.get(firstPair.aId) && byId.get(firstPair.bId) && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setComparePair({
                            a: byId.get(firstPair.aId)!,
                            b: byId.get(firstPair.bId)!,
                            similarity: firstPair.similarity,
                            isExact: firstPair.isExact,
                          })
                        }
                        className="text-xs font-semibold text-[#0F766E] hover:underline"
                      >
                        대표 2장 나란히 비교 →
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
