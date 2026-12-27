import {useEffect, useRef, useState} from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileText,
  GripVertical,
  Layers,
  RotateCcw,
  Scissors,
  Trash2,
} from 'lucide-react';
import {
  FILE_STUDIO_LIMITS,
  downloadBytesSafe,
  formatByteSize,
  inspectPdfBytes,
  mergePdfBuffers,
  parsePageRanges,
  renderPdfThumbnails,
  splitPdfExtractRange,
  splitPdfMultiRanges,
  splitPdfPerPage,
  stripPdfExt,
  toFriendlyStudioError,
  validatePdfFile,
  type MultiRangeOutput,
  type PdfThumbnailItem,
} from '../../utils/fileStudioEngine';
import {
  FileDropZone,
  StudioDownloadCard,
  StudioErrorBanner,
  StudioPrivacyNotice,
  StudioProgressBar,
} from './FileStudioCommon';

interface MergeFileEntry {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
}

export function PdfMergeTool() {
  const [files, setFiles] = useState<MergeFileEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{current: number; total: number; label: string} | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [mergedResult, setMergedResult] = useState<{
    bytes: Uint8Array;
    pageCount: number;
    fileName: string;
  } | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const totalBytes = files.reduce((acc, f) => acc + f.size, 0);
  const totalPages = files.reduce((acc, f) => acc + f.pageCount, 0);

  const handleAddFiles = async (picked: File[]) => {
    setError(null);
    setMergedResult(null);

    if (files.length + picked.length > FILE_STUDIO_LIMITS.MAX_MERGE_FILES) {
      setError(`한 번에 최대 ${FILE_STUDIO_LIMITS.MAX_MERGE_FILES}개의 PDF 파일만 병합할 수 있습니다.`);
      return;
    }

    setBusy(true);
    const added: MergeFileEntry[] = [];
    const errors: string[] = [];
    let runningBytes = totalBytes;
    let runningPages = totalPages;

    try {
      for (let i = 0; i < picked.length; i += 1) {
        const f = picked[i];
        setProgress({current: i + 1, total: picked.length, label: 'PDF 유효성 및 페이지 확인 중'});
        const validationMsg = validatePdfFile(f);
        if (validationMsg) {
          errors.push(validationMsg);
          continue;
        }
        if (runningBytes + f.size > FILE_STUDIO_LIMITS.MAX_TOTAL_BYTES) {
          errors.push(
            `전체 합계 용량이 한도(${formatByteSize(FILE_STUDIO_LIMITS.MAX_TOTAL_BYTES)})를 초과하여 "${f.name}"을(를) 제외했습니다.`
          );
          continue;
        }
        try {
          const buf = new Uint8Array(await f.arrayBuffer());
          const info = await inspectPdfBytes(buf);
          if (runningPages + info.pageCount > FILE_STUDIO_LIMITS.MAX_TOTAL_PAGES) {
            errors.push(
              `총 페이지 수가 한도(${FILE_STUDIO_LIMITS.MAX_TOTAL_PAGES}쪽)를 초과하여 "${f.name}"을(를) 제외했습니다.`
            );
            continue;
          }
          runningBytes += f.size;
          runningPages += info.pageCount;
          added.push({
            id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
            name: f.name,
            size: f.size,
            pageCount: info.pageCount,
            bytes: buf,
          });
        } catch (err) {
          errors.push(`${f.name}: ${toFriendlyStudioError(err)}`);
        }
      }

      if (added.length > 0) {
        setFiles((prev) => [...prev, ...added]);
      }
      if (errors.length > 0) {
        setError(errors.join(' '));
      }
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= files.length || from === to) return;
    setMergedResult(null);
    setFiles((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const removeItem = (id: string) => {
    setMergedResult(null);
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError('병합하려면 PDF 파일을 2개 이상 추가해 주세요.');
      return;
    }
    setError(null);
    setMergedResult(null);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      setProgress({current: 1, total: files.length, label: 'PDF 병합 중'});
      const result = await mergePdfBuffers(
        files.map((f) => ({name: f.name, bytes: f.bytes}))
      );
      if (controller.signal.aborted) return;
      setProgress({current: files.length, total: files.length, label: 'PDF 병합 중'});
      const firstBase = stripPdfExt(files[0].name);
      setMergedResult({
        bytes: result.pdfBytes,
        pageCount: result.pageCount,
        fileName: `${firstBase}_merged.pdf`,
      });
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
    setFiles([]);
    setMergedResult(null);
    setError(null);
    setProgress(null);
  };

  return (
    <div className="space-y-5">
      <StudioPrivacyNotice />

      <FileDropZone
        accept="application/pdf,.pdf"
        multiple
        disabled={busy}
        title="합칠 PDF 파일을 이곳에 끌어다 놓거나 클릭해 추가하세요"
        hint={`파일당 최대 ${formatByteSize(FILE_STUDIO_LIMITS.MAX_FILE_BYTES)} · 합계 최대 ${formatByteSize(FILE_STUDIO_LIMITS.MAX_TOTAL_BYTES)} · 최대 ${FILE_STUDIO_LIMITS.MAX_TOTAL_PAGES}페이지 (${FILE_STUDIO_LIMITS.MAX_MERGE_FILES}개 파일)`}
        buttonLabel="PDF 파일 추가"
        onFiles={handleAddFiles}
      />

      {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

      {progress && (
        <StudioProgressBar
          current={progress.current}
          total={progress.total}
          label={progress.label}
          onCancel={() => abortRef.current?.abort()}
        />
      )}

      {files.length > 0 && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-3.5">
            <p className="text-xs font-bold text-[#1E334A]">
              선택된 파일 {files.length}개 · 총 {totalPages}페이지 · {formatByteSize(totalBytes)}
            </p>
            <button
              type="button"
              onClick={handleReset}
              disabled={busy}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#DC2626] disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              전체 비우기
            </button>
          </div>

          <ul className="divide-y divide-[#F1F5F9]">
            {files.map((item, idx) => (
              <li
                key={item.id}
                draggable={!busy}
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIdx !== null) moveItem(dragIdx, idx);
                  setDragIdx(null);
                }}
                onDragEnd={() => setDragIdx(null)}
                className={`flex items-center gap-3 px-4 py-3 transition-colors ${
                  dragIdx === idx ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                }`}
              >
                <GripVertical
                  className="hidden h-4 w-4 shrink-0 cursor-grab text-[#94A3B8] sm:block"
                  aria-hidden="true"
                />
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EBF3FE] text-xs font-bold text-[#3975C6]">
                  {idx + 1}
                </span>
                <FileText className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#1E334A]">{item.name}</p>
                  <p className="text-xs text-[#64748B]">
                    {item.pageCount}페이지 · {formatByteSize(item.size)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={`${idx + 1}번째 파일 위로 이동`}
                    disabled={busy || idx === 0}
                    onClick={() => moveItem(idx, idx - 1)}
                    className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${idx + 1}번째 파일 아래로 이동`}
                    disabled={busy || idx === files.length - 1}
                    onClick={() => moveItem(idx, idx + 1)}
                    className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${item.name} 제거`}
                    disabled={busy}
                    onClick={() => removeItem(item.id)}
                    className="rounded-lg border border-[#FECACA] p-1.5 text-[#DC2626] hover:bg-[#FEF2F2] disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 rounded-b-2xl">
            <p className="text-xs text-[#64748B]">
              위 목록 순서대로 병합되며 원본 파일은 변경되지 않습니다.
            </p>
            <button
              type="button"
              onClick={handleMerge}
              disabled={busy || files.length < 2}
              className="inline-flex items-center gap-2 rounded-lg bg-[#3975C6] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#2C62AD] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              PDF 합치기 ({files.length}개)
            </button>
          </div>
        </div>
      )}

      {mergedResult && (
        <StudioDownloadCard
          title="PDF 병합이 완료되었습니다"
          summary={`${mergedResult.fileName} · 총 ${mergedResult.pageCount}페이지 · ${formatByteSize(mergedResult.bytes.byteLength)}`}
          downloadLabel="병합된 PDF 다운로드"
          onDownload={() => downloadBytesSafe(mergedResult.bytes, mergedResult.fileName)}
          onReset={handleReset}
        />
      )}
    </div>
  );
}

type SplitMode = 'single' | 'multi' | 'per-page';

export function PdfSplitTool() {
  const [source, setSource] = useState<{
    name: string;
    size: number;
    pageCount: number;
    bytes: Uint8Array;
  } | null>(null);
  const [thumbnails, setThumbnails] = useState<PdfThumbnailItem[]>([]);
  const [thumbLoading, setThumbLoading] = useState(false);
  const [mode, setMode] = useState<SplitMode>('single');
  const [singleSpec, setSingleSpec] = useState('1');
  const [multiSpec, setMultiSpec] = useState('1-2; 3-4');
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{current: number; total: number; label: string} | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [singleOutput, setSingleOutput] = useState<{
    fileName: string;
    pageCount: number;
    bytes: Uint8Array;
  } | null>(null);
  const [multiOutputs, setMultiOutputs] = useState<MultiRangeOutput[]>([]);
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
    setSingleOutput(null);
    setMultiOutputs([]);
    setThumbnails([]);
    setSelectedPages(new Set());
    abortRef.current?.abort();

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
      const defaultEnd = Math.min(2, info.pageCount);
      setSingleSpec(info.pageCount === 1 ? '1' : `1-${defaultEnd}`);
      setMultiSpec(
        info.pageCount >= 4
          ? `1-2; 3-${info.pageCount}`
          : info.pageCount >= 2
            ? `1; 2-${info.pageCount}`
            : '1'
      );

      // Load thumbnails lazily in background
      setThumbLoading(true);
      const controller = new AbortController();
      abortRef.current = controller;
      renderPdfThumbnails(
        bytes,
        {maxPages: FILE_STUDIO_LIMITS.MAX_THUMB_PAGES_SPLIT, scale: 0.32},
        undefined,
        controller.signal
      )
        .then((res) => {
          if (!controller.signal.aborted) {
            setThumbnails(res.thumbnails);
          }
        })
        .catch(() => {
          // Thumbnail preview failure should not block splitting
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setThumbLoading(false);
          }
        });
    } catch (err) {
      setError(toFriendlyStudioError(err));
      setSource(null);
    } finally {
      setBusy(false);
    }
  };

  const toggleThumbPage = (pageNum: number) => {
    if (mode !== 'single') return;
    setSingleOutput(null);
    setSelectedPages((prev) => {
      const next = new Set(prev);
      if (next.has(pageNum)) {
        next.delete(pageNum);
      } else {
        next.add(pageNum);
      }
      const sorted = Array.from(next).sort((a, b) => a - b);
      setSingleSpec(sorted.join(', '));
      return next;
    });
  };

  const handleSplit = async () => {
    if (!source) return;
    setError(null);
    setSingleOutput(null);
    setMultiOutputs([]);
    setBusy(true);

    try {
      const cleanBase = stripPdfExt(source.name);
      if (mode === 'single') {
        const trimmed = singleSpec.trim();
        if (!trimmed) {
          throw new Error('추출할 페이지 범위를 입력하거나 썸네일을 선택해 주세요.');
        }
        const pages = parsePageRanges(trimmed, source.pageCount);
        setProgress({current: 1, total: 1, label: '선택한 페이지 추출 중'});
        const res = await splitPdfExtractRange(source.bytes, pages);
        setSingleOutput({
          fileName: `${cleanBase}_extracted_${pages.length}p.pdf`,
          pageCount: res.pageCount,
          bytes: res.pdfBytes,
        });
      } else if (mode === 'multi') {
        setProgress({current: 0, total: 1, label: '여러 구간으로 분할 중'});
        const outputs = await splitPdfMultiRanges(source.bytes, multiSpec, source.name, (c, t) =>
          setProgress({current: c, total: t, label: '여러 구간으로 분할 중'})
        );
        setMultiOutputs(outputs);
      } else {
        if (source.pageCount > FILE_STUDIO_LIMITS.MAX_PER_PAGE_SPLIT) {
          throw new Error(
            `개별 페이지 분할은 최대 ${FILE_STUDIO_LIMITS.MAX_PER_PAGE_SPLIT}페이지까지 지원합니다.`
          );
        }
        setProgress({current: 1, total: source.pageCount, label: '페이지별 분할 중'});
        const parts = await splitPdfPerPage(source.bytes, cleanBase);
        setProgress({current: source.pageCount, total: source.pageCount, label: '페이지별 분할 중'});
        setMultiOutputs(
          parts.map((p) => ({
            label: `${p.pageNumber}페이지`,
            fileName: p.fileName,
            pageCount: 1,
            pdfBytes: p.pdfBytes,
          }))
        );
      }
    } catch (err) {
      setError(toFriendlyStudioError(err));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const handleDownloadAllSequentially = () => {
    multiOutputs.forEach((out, idx) => {
      window.setTimeout(() => {
        downloadBytesSafe(out.pdfBytes, out.fileName);
      }, idx * 220);
    });
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setSource(null);
    setThumbnails([]);
    setSelectedPages(new Set());
    setSingleOutput(null);
    setMultiOutputs([]);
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
          title="분할할 PDF 파일을 끌어다 놓거나 선택하세요"
          hint={`최대 ${formatByteSize(FILE_STUDIO_LIMITS.MAX_FILE_BYTES)} · 썸네일 미리보기 최대 ${FILE_STUDIO_LIMITS.MAX_THUMB_PAGES_SPLIT}페이지`}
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
              다른 파일 선택
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              {id: 'single' as SplitMode, label: '단일 범위 추출', desc: '예: 1-3, 5'},
              {id: 'multi' as SplitMode, label: '여러 구간 분할', desc: '예: 1-2; 3-5'},
              {id: 'per-page' as SplitMode, label: '페이지별 개별 분할', desc: '1장씩 별도 PDF'},
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMode(opt.id);
                  setError(null);
                  setSingleOutput(null);
                  setMultiOutputs([]);
                }}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  mode === opt.id
                    ? 'border-[#3975C6] bg-[#EFF6FF]'
                    : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                }`}
              >
                <p className="text-xs font-bold text-[#1E334A]">{opt.label}</p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">{opt.desc}</p>
              </button>
            ))}
          </div>

          {mode === 'single' && (
            <div className="space-y-2">
              <label htmlFor="fs-split-single" className="block text-xs font-bold text-[#1E334A]">
                추출할 페이지 범위 (전체 {source.pageCount}쪽)
              </label>
              <input
                id="fs-split-single"
                type="text"
                value={singleSpec}
                onChange={(e) => {
                  setSingleSpec(e.target.value);
                  setSingleOutput(null);
                }}
                placeholder="예: 1-3, 5, 7"
                className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#1E334A] focus:border-[#3975C6] focus:outline-none focus:ring-2 focus:ring-[#3975C6]/25"
              />
              <p className="text-xs text-[#64748B]">
                아래 썸네일을 클릭하면 페이지가 자동 선택됩니다.
              </p>
            </div>
          )}

          {mode === 'multi' && (
            <div className="space-y-2">
              <label htmlFor="fs-split-multi" className="block text-xs font-bold text-[#1E334A]">
                여러 구간 입력 (세미콜론 ; 또는 줄바꿈으로 구분)
              </label>
              <textarea
                id="fs-split-multi"
                rows={2}
                value={multiSpec}
                onChange={(e) => {
                  setMultiSpec(e.target.value);
                  setMultiOutputs([]);
                }}
                placeholder="예: 1-2; 3-5; 6"
                className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#1E334A] focus:border-[#3975C6] focus:outline-none focus:ring-2 focus:ring-[#3975C6]/25"
              />
              <p className="text-xs text-[#64748B]">
                각 구간마다 별도의 PDF 파일이 생성됩니다.
              </p>
            </div>
          )}

          {mode === 'per-page' && (
            <p className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs text-[#475569]">
              총 {source.pageCount}개 페이지를 각각 1페이지짜리 PDF 파일 {source.pageCount}개로 분리합니다. (최대 {FILE_STUDIO_LIMITS.MAX_PER_PAGE_SPLIT}페이지)
            </p>
          )}

          <button
            type="button"
            onClick={handleSplit}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg bg-[#3975C6] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#2C62AD] disabled:opacity-50"
          >
            <Scissors className="h-4 w-4" aria-hidden="true" />
            PDF 분할 실행
          </button>

          {thumbLoading && (
            <p className="text-xs text-[#64748B]">페이지 썸네일 미리보기를 준비하고 있습니다...</p>
          )}

          {thumbnails.length > 0 && (
            <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
              <p className="text-xs font-bold text-[#1E334A]">
                페이지 미리보기 ({thumbnails.length}/{source.pageCount}쪽 표시
                {source.pageCount > FILE_STUDIO_LIMITS.MAX_THUMB_PAGES_SPLIT
                  ? ' · 초과 페이지는 범위 입력으로 추출 가능'
                  : ''}
                )
              </p>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
                {thumbnails.map((thumb) => {
                  const isSelected = mode === 'single' && selectedPages.has(thumb.pageNumber);
                  return (
                    <button
                      key={thumb.pageNumber}
                      type="button"
                      onClick={() => toggleThumbPage(thumb.pageNumber)}
                      disabled={mode !== 'single'}
                      className={`overflow-hidden rounded-lg border p-1.5 text-center transition-colors ${
                        isSelected
                          ? 'border-[#3975C6] bg-[#EFF6FF] ring-2 ring-[#3975C6]/30'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#94A3B8]'
                      } ${mode !== 'single' ? 'cursor-default' : ''}`}
                    >
                      <img
                        src={thumb.dataUrl}
                        alt={`${thumb.pageNumber}페이지 미리보기`}
                        className="mx-auto aspect-[3/4] w-full rounded bg-white object-contain"
                      />
                      <span className="mt-1 block text-[11px] font-semibold text-[#334155]">
                        {thumb.pageNumber}쪽
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

      {progress && (
        <StudioProgressBar
          current={progress.current}
          total={progress.total}
          label={progress.label}
        />
      )}

      {singleOutput && (
        <StudioDownloadCard
          title="페이지 추출이 완료되었습니다"
          summary={`${singleOutput.fileName} · ${singleOutput.pageCount}페이지 · ${formatByteSize(singleOutput.bytes.byteLength)}`}
          downloadLabel="추출된 PDF 다운로드"
          onDownload={() => downloadBytesSafe(singleOutput.bytes, singleOutput.fileName)}
          onReset={handleReset}
        />
      )}

      {multiOutputs.length > 0 && (
        <StudioDownloadCard
          title={`총 ${multiOutputs.length}개 PDF 파일로 분할되었습니다`}
          summary="개별 다운로드하거나 전체 순차 다운로드를 클릭하세요."
          downloadLabel={`전체 다운로드 (${multiOutputs.length}개)`}
          onDownload={handleDownloadAllSequentially}
          onReset={handleReset}
          extra={
            <ul className="max-h-60 divide-y divide-[#D1FAE5] overflow-y-auto rounded-xl border border-[#A7F3D0] bg-white">
              {multiOutputs.map((out) => (
                <li
                  key={out.fileName}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#1E334A]">{out.fileName}</p>
                    <p className="text-[#64748B]">
                      {out.label} · {formatByteSize(out.pdfBytes.byteLength)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBytesSafe(out.pdfBytes, out.fileName)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#CBD5E1] px-2.5 py-1.5 font-semibold text-[#1E334A] hover:bg-[#F1F5F9]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    저장
                  </button>
                </li>
              ))}
            </ul>
          }
        />
      )}
    </div>
  );
}
