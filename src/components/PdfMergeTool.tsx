import {useMemo, useRef, useState} from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  FilePlus2,
  FileText,
  Lock,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {PdfInspectionInfo} from '../types/stage3DocWork';
import {formatByteSize, inspectPdfBytes, mergePdfBuffers, PDF_LIMITS} from '../utils/pdfTools';
import {DevToolShareActions} from './DevToolShareActions';

interface MergeQueueItem extends PdfInspectionInfo {
  bytes: Uint8Array;
}

export function PdfMergeTool() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<MergeQueueItem[]>([]);
  const [outputFileName, setOutputFileName] = useState<string>('merged_document.pdf');
  const [isInspecting, setIsInspecting] = useState<boolean>(false);
  const [isMerging, setIsMerging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [mergedStats, setMergedStats] = useState<{
    pageCount: number;
    byteSize: number;
    downloadUrl: string;
    fileName: string;
  } | null>(null);

  const totalBytes = useMemo(() => files.reduce((sum, f) => sum + f.byteSize, 0), [files]);
  const totalPages = useMemo(() => files.reduce((sum, f) => sum + f.pageCount, 0), [files]);

  const clearMergedPreview = () => {
    setMergedStats((prev) => {
      if (prev) URL.revokeObjectURL(prev.downloadUrl);
      return null;
    });
  };

  const handleAddFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setIsInspecting(true);
    clearMergedPreview();

    try {
      const incoming = Array.from(fileList);
      const nextItems: MergeQueueItem[] = [];

      for (const file of incoming) {
        const isPdf =
          file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        if (!isPdf) {
          throw new Error(`"${file.name}"은(는) PDF 파일이 아닙니다. (.pdf 파일만 선택 가능)`);
        }
        const buf = await file.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const {pageCount} = await inspectPdfBytes(bytes);
        nextItems.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          fileName: file.name,
          byteSize: bytes.byteLength,
          pageCount,
          bytes,
        });
      }

      const combinedBytes = totalBytes + nextItems.reduce((s, x) => s + x.byteSize, 0);
      if (combinedBytes > PDF_LIMITS.MAX_TOTAL_BYTES) {
        throw new Error(
          `전체 합산 용량이 ${formatByteSize(PDF_LIMITS.MAX_TOTAL_BYTES)}를 초과했습니다.`
        );
      }

      setFiles((prev) => [...prev, ...nextItems]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF 파일을 불러오지 못했습니다.');
    } finally {
      setIsInspecting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= files.length) return;
    clearMergedPreview();
    setFiles((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const removeItem = (id: string) => {
    clearMergedPreview();
    setFiles((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMerge = async () => {
    setError(null);
    if (files.length < 2) {
      setError('PDF를 합치려면 최소 2개 이상의 PDF 파일을 추가해 주세요.');
      return;
    }

    clearMergedPreview();
    setIsMerging(true);
    try {
      const {pdfBytes, pageCount} = await mergePdfBuffers(
        files.map((f) => ({name: f.fileName, bytes: f.bytes}))
      );
      const safeName = (outputFileName.trim() || 'merged_document')
        .replace(/[/\\:*?"<>|]/g, '_')
        .replace(/\.pdf$/i, '');
      const finalFileName = `${safeName}.pdf`;
      const blob = new Blob([new Uint8Array(pdfBytes)], {type: 'application/pdf'});
      const url = URL.createObjectURL(blob);
      setMergedStats({
        pageCount,
        byteSize: pdfBytes.byteLength,
        downloadUrl: url,
        fileName: finalFileName,
      });

      const a = document.createElement('a');
      a.href = url;
      a.download = finalFileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF 합치기 중 오류가 발생했습니다.');
    } finally {
      setIsMerging(false);
    }
  };

  const handleReset = () => {
    clearMergedPreview();
    setFiles([]);
    setOutputFileName('merged_document.pdf');
    setError(null);
  };

  const sharePayload = useMemo(
    () => ({
      toolTitle: 'PDF 합치기',
      pathname: '/pdf-merge',
      primaryLabel: '브라우저 PDF 병합',
      primaryValue: mergedStats
        ? `총 ${mergedStats.pageCount}쪽 (${formatByteSize(mergedStats.byteSize)}) 생성`
        : `${files.length}개 파일 대기 중`,
      summaryLines: ['서버 전송 없이 브라우저 메모리에서 안전하게 PDF 병합'],
    }),
    [files.length, mergedStats]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">PDF 파일 선택 및 순서 정렬</h2>
            <p className="mt-1 text-sm text-[#718096]">
              합칠 PDF 파일 여러 개를 선택한 뒤 위·아래 버튼으로 순서를 맞추어 하나의 PDF 문서로 결합하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>목록 초기화</span>
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>
            선택하신 PDF 파일은 외부 서버로 업로드되지 않고 사용자의 브라우저 메모리 안에서만 즉시 처리됩니다.
          </span>
        </div>

        <div className="mt-5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            multiple
            onChange={(e) => handleAddFiles(e.target.files)}
            className="hidden"
            id="pdf-merge-upload"
          />
          <label
            htmlFor="pdf-merge-upload"
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-8 text-center transition-colors hover:border-[#263B53] hover:bg-[#E8EFF5]/40"
          >
            <FilePlus2 className="h-9 w-9 text-[#263B53]" aria-hidden="true" />
            <span className="mt-2 text-sm font-bold text-[#273444]">
              {isInspecting ? 'PDF 페이지 정보 확인 중...' : 'PDF 파일 추가하기 (여러 개 선택 가능)'}
            </span>
            <span className="mt-1 text-xs text-[#718096]">
              파일당 최대 50MB · 합계 최대 100MB · 최대 {PDF_LIMITS.MAX_TOTAL_PAGES}페이지 지원
            </span>
          </label>
        </div>

        {files.length > 0 && (
          <div className="mt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#718096]">
              <span>
                총 <strong className="font-mono-num text-[#263B53]">{files.length}개</strong> 파일 ·{' '}
                <strong className="font-mono-num text-[#263B53]">{totalPages}쪽</strong> ·{' '}
                <span className="font-mono-num">{formatByteSize(totalBytes)}</span>
              </span>
              <span>위에서 아래 순서대로 병합됩니다</span>
            </div>

            <ul className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white">
              {files.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E8EFF5] font-mono-num text-xs font-bold text-[#263B53]">
                      {idx + 1}
                    </span>
                    <FileText className="h-4 w-4 shrink-0 text-[#3975C6]" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#273444]">
                        {item.fileName}
                      </p>
                      <p className="font-mono-num text-xs text-[#718096]">
                        {item.pageCount}페이지 · {formatByteSize(item.byteSize)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`${item.fileName} 위로 이동`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#273444] hover:bg-[#F4F6F8] disabled:opacity-40"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === files.length - 1}
                      aria-label={`${item.fileName} 아래로 이동`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#273444] hover:bg-[#F4F6F8] disabled:opacity-40"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`${item.fileName} 삭제`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="merged-filename"
                  className="block text-xs font-semibold text-[#273444]"
                >
                  저장할 파일 이름
                </label>
                <input
                  id="merged-filename"
                  type="text"
                  value={outputFileName}
                  onChange={(e) => setOutputFileName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#273444] focus:border-[#263B53] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleMerge}
                disabled={isMerging || files.length < 2}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#263B53] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1D2E42] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{isMerging ? 'PDF 병합 중...' : 'PDF 합치기 및 다운로드'}</span>
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {mergedStats && (
        <section
          aria-live="polite"
          className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
            <div>
              <p className="text-xs font-semibold text-[#31966B]">PDF 병합 완료</p>
              <h3 className="mt-0.5 text-xl font-bold text-[#273444]">{mergedStats.fileName}</h3>
            </div>
            <DevToolShareActions payload={sharePayload} copyButtonLabel="정보 복사" />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#273444]">
              총 <strong className="font-mono-num text-[#263B53]">{mergedStats.pageCount}페이지</strong> ·{' '}
              <span className="font-mono-num">{formatByteSize(mergedStats.byteSize)}</span>
            </p>
            <a
              href={mergedStats.downloadUrl}
              download={mergedStats.fileName}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-bold text-[#263B53] hover:bg-[#F4F6F8]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>다시 다운로드</span>
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
