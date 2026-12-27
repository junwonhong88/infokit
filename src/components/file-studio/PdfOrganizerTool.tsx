import {useEffect, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  RotateCcw,
  RotateCw,
  Save,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  FILE_STUDIO_LIMITS,
  downloadBytesSafe,
  formatByteSize,
  inspectPdfBytes,
  organizePdfPages,
  renderPdfThumbnails,
  stripPdfExt,
  toFriendlyStudioError,
  validatePdfFile,
} from '../../utils/fileStudioEngine';
import {
  FileDropZone,
  StudioDownloadCard,
  StudioErrorBanner,
  StudioPrivacyNotice,
  StudioProgressBar,
} from './FileStudioCommon';

interface OrganizerPageItem {
  id: string;
  pageNumber: number; // original 1-based page index
  dataUrl: string;
  rotationDelta: number; // 0, 90, 180, 270
  selected: boolean;
}

export function PdfOrganizerTool() {
  const [source, setSource] = useState<{
    name: string;
    size: number;
    pageCount: number;
    bytes: Uint8Array;
  } | null>(null);
  const [pages, setPages] = useState<OrganizerPageItem[]>([]);
  const [initialPages, setInitialPages] = useState<OrganizerPageItem[]>([]);
  const [deletedPages, setDeletedPages] = useState<OrganizerPageItem[]>([]);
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
    setPages([]);
    setInitialPages([]);
    setDeletedPages([]);
    abortRef.current?.abort();

    const msg = validatePdfFile(file);
    if (msg) {
      setError(msg);
      return;
    }

    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const info = await inspectPdfBytes(bytes);
      setSource({name: file.name, size: file.size, pageCount: info.pageCount, bytes});

      setProgress({
        current: 0,
        total: Math.min(info.pageCount, FILE_STUDIO_LIMITS.MAX_THUMB_PAGES_ORGANIZER),
        label: '페이지 썸네일 생성 중',
      });

      const rendered = await renderPdfThumbnails(
        bytes,
        {maxPages: FILE_STUDIO_LIMITS.MAX_THUMB_PAGES_ORGANIZER, scale: 0.36},
        (c, t) => {
          if (!controller.signal.aborted) {
            setProgress({current: c, total: t, label: '페이지 썸네일 생성 중'});
          }
        },
        controller.signal
      );

      if (controller.signal.aborted) return;

      const items: OrganizerPageItem[] = rendered.thumbnails.map((t) => ({
        id: `p-${t.pageNumber}`,
        pageNumber: t.pageNumber,
        dataUrl: t.dataUrl,
        rotationDelta: 0,
        selected: false,
      }));
      setPages(items);
      setInitialPages(items);
    } catch (err) {
      setError(toFriendlyStudioError(err));
      setSource(null);
    } finally {
      setBusy(false);
      setProgress(null);
      abortRef.current = null;
    }
  };

  const movePage = (from: number, to: number) => {
    if (to < 0 || to >= pages.length || from === to) return;
    setResult(null);
    setPages((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const rotatePage = (id: string) => {
    setResult(null);
    setPages((prev) =>
      prev.map((p) => (p.id === id ? {...p, rotationDelta: (p.rotationDelta + 90) % 360} : p))
    );
  };

  const deletePage = (id: string) => {
    setResult(null);
    const target = pages.find((p) => p.id === id);
    if (!target) return;
    setPages((prev) => prev.filter((p) => p.id !== id));
    setDeletedPages((prev) => [...prev, {...target, selected: false}]);
  };

  const restorePage = (id: string) => {
    setResult(null);
    const target = deletedPages.find((p) => p.id === id);
    if (!target) return;
    setDeletedPages((prev) => prev.filter((p) => p.id !== id));
    setPages((prev) => [...prev, target]);
  };

  const toggleSelect = (id: string) => {
    setPages((prev) => prev.map((p) => (p.id === id ? {...p, selected: !p.selected} : p)));
  };

  const resetOrder = () => {
    setResult(null);
    setPages(initialPages.map((p) => ({...p, rotationDelta: 0, selected: false})));
    setDeletedPages([]);
  };

  const handleSave = async (onlySelected: boolean) => {
    if (!source) return;
    const targets = onlySelected ? pages.filter((p) => p.selected) : pages;
    if (targets.length === 0) {
      setError(
        onlySelected
          ? '추출할 페이지를 먼저 선택해 주세요.'
          : '저장할 페이지가 1개 이상 남아 있어야 합니다.'
      );
      return;
    }

    setError(null);
    setResult(null);
    setBusy(true);
    try {
      setProgress({current: 0, total: targets.length, label: '정리된 PDF 생성 중'});
      const out = await organizePdfPages(
        source.bytes,
        targets.map((p) => ({pageNumber: p.pageNumber, rotationDelta: p.rotationDelta})),
        (c, t) => setProgress({current: c, total: t, label: '정리된 PDF 생성 중'})
      );
      const base = stripPdfExt(source.name);
      setResult({
        fileName: onlySelected ? `${base}_selected_${out.pageCount}p.pdf` : `${base}_organized.pdf`,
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

  const handleResetAll = () => {
    abortRef.current?.abort();
    setSource(null);
    setPages([]);
    setInitialPages([]);
    setDeletedPages([]);
    setResult(null);
    setError(null);
    setProgress(null);
  };

  const selectedCount = pages.filter((p) => p.selected).length;

  return (
    <div className="space-y-5">
      <StudioPrivacyNotice />

      {!source ? (
        <FileDropZone
          accept="application/pdf,.pdf"
          disabled={busy}
          title="정리할 PDF 파일을 끌어다 놓거나 선택하세요"
          hint={`최대 ${formatByteSize(FILE_STUDIO_LIMITS.MAX_FILE_BYTES)} · 썸네일 최대 ${FILE_STUDIO_LIMITS.MAX_THUMB_PAGES_ORGANIZER}페이지 · 순서 변경·90° 회전·삭제·선택 추출`}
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
                  현재 {pages.length}쪽 / 원본 {source.pageCount}쪽 · {formatByteSize(source.size)}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={resetOrder}
                disabled={busy}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                원래 상태로
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9]"
              >
                다른 파일
              </button>
            </div>
          </div>

          {source.pageCount > FILE_STUDIO_LIMITS.MAX_THUMB_PAGES_ORGANIZER && (
            <p className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E]">
              원본이 {source.pageCount}페이지로 썸네일 한도({FILE_STUDIO_LIMITS.MAX_THUMB_PAGES_ORGANIZER}페이지)를 초과해 앞 {FILE_STUDIO_LIMITS.MAX_THUMB_PAGES_ORGANIZER}페이지만 불러왔습니다.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#64748B]">
              카드를 드래그하거나 “←/→” 버튼으로 순서를 바꾸세요.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busy || selectedCount === 0}
                onClick={() => handleSave(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#3975C6] bg-white px-3.5 py-2 text-xs font-bold text-[#3975C6] hover:bg-[#EFF6FF] disabled:opacity-40"
              >
                선택한 페이지 추출 ({selectedCount})
              </button>
              <button
                type="button"
                disabled={busy || pages.length === 0}
                onClick={() => handleSave(false)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#3975C6] px-4 py-2 text-xs font-bold text-white hover:bg-[#2C62AD] disabled:opacity-40"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                현재 순서로 저장 ({pages.length}쪽)
              </button>
            </div>
          </div>

          {pages.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {pages.map((p, idx) => (
                <div
                  key={p.id}
                  draggable={!busy}
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null) movePage(dragIdx, idx);
                    setDragIdx(null);
                  }}
                  onDragEnd={() => setDragIdx(null)}
                  className={`flex flex-col rounded-xl border p-2.5 transition-colors ${
                    p.selected
                      ? 'border-[#3975C6] bg-[#EFF6FF]'
                      : dragIdx === idx
                        ? 'border-[#3975C6] bg-[#F0F7FF]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-[#1E334A]">
                      {idx + 1}. 원본 {p.pageNumber}쪽
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSelect(p.id)}
                      aria-label={`원본 ${p.pageNumber}페이지 선택`}
                      aria-pressed={p.selected}
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md border transition-colors ${
                        p.selected
                          ? 'border-[#3975C6] bg-[#3975C6] text-white'
                          : 'border-[#CBD5E1] bg-white text-transparent hover:border-[#3975C6]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg border border-[#E2E8F0] bg-white p-1">
                    <img
                      src={p.dataUrl}
                      alt={`원본 ${p.pageNumber}페이지 미리보기`}
                      style={{transform: `rotate(${p.rotationDelta}deg)`}}
                      className="max-h-full max-w-full object-contain transition-transform duration-150"
                    />
                  </div>

                  <div className="mt-2.5 grid grid-cols-4 gap-1">
                    <button
                      type="button"
                      aria-label="앞으로 이동"
                      title="앞으로"
                      disabled={busy || idx === 0}
                      onClick={() => movePage(idx, idx - 1)}
                      className="flex items-center justify-center rounded-md border border-[#CBD5E1] bg-white py-1.5 text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-35"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="뒤로 이동"
                      title="뒤로"
                      disabled={busy || idx === pages.length - 1}
                      onClick={() => movePage(idx, idx + 1)}
                      className="flex items-center justify-center rounded-md border border-[#CBD5E1] bg-white py-1.5 text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-35"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="90도 회전"
                      title={`회전 (${p.rotationDelta}°)`}
                      disabled={busy}
                      onClick={() => rotatePage(p.id)}
                      className="flex items-center justify-center rounded-md border border-[#CBD5E1] bg-white py-1.5 text-[#475569] hover:bg-[#F1F5F9]"
                    >
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="페이지 삭제"
                      title="삭제"
                      disabled={busy}
                      onClick={() => deletePage(p.id)}
                      className="flex items-center justify-center rounded-md border border-[#FECACA] bg-white py-1.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  {p.rotationDelta !== 0 && (
                    <p className="mt-1 text-center text-[10px] font-semibold text-[#3975C6]">
                      +{p.rotationDelta}° 회전 적용
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {deletedPages.length > 0 && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <p className="text-xs font-bold text-[#475569]">
                삭제된 페이지 ({deletedPages.length}쪽)
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {deletedPages.map((dp) => (
                  <button
                    key={dp.id}
                    type="button"
                    onClick={() => restorePage(dp.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1E334A] hover:bg-[#EFF6FF]"
                  >
                    <Undo2 className="h-3 w-3" aria-hidden="true" />
                    원본 {dp.pageNumber}쪽 복원
                  </button>
                ))}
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
          onCancel={() => abortRef.current?.abort()}
        />
      )}

      {result && (
        <StudioDownloadCard
          title="정리된 PDF가 준비되었습니다"
          summary={`${result.fileName} · 총 ${result.pageCount}페이지 · ${formatByteSize(result.bytes.byteLength)}`}
          downloadLabel="정리된 PDF 다운로드"
          onDownload={() => downloadBytesSafe(result.bytes, result.fileName)}
          onReset={handleResetAll}
        />
      )}
    </div>
  );
}
