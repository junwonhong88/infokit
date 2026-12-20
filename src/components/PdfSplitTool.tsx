import {useEffect, useMemo, useRef, useState} from 'react';
import {Download, FileText, Lock, RotateCcw, Scissors, ShieldCheck, Upload} from 'lucide-react';
import type {PdfSplitMode} from '../types/stage3DocWork';
import {
  formatByteSize,
  inspectPdfBytes,
  parsePageRanges,
  PDF_LIMITS,
  splitPdfExtractRange,
  splitPdfPerPage,
} from '../utils/pdfTools';
import {DevToolShareActions} from './DevToolShareActions';

interface GeneratedPartItem {
  label: string;
  fileName: string;
  pageCount: number;
  byteSize: number;
  url: string;
}

export function PdfSplitTool() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [sourceFile, setSourceFile] = useState<{
    fileName: string;
    bytes: Uint8Array;
    pageCount: number;
  } | null>(null);
  const [mode, setMode] = useState<PdfSplitMode>('range');
  const [rangeInput, setRangeInput] = useState<string>('1-2');
  const [isWorking, setIsWorking] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedParts, setGeneratedParts] = useState<GeneratedPartItem[]>([]);

  const revokeParts = (items: GeneratedPartItem[]) => {
    items.forEach((p) => URL.revokeObjectURL(p.url));
  };

  useEffect(() => {
    return () => {
      setGeneratedParts((curr) => {
        revokeParts(curr);
        return [];
      });
    };
  }, []);

  const clearOutputs = () => {
    setGeneratedParts((prev) => {
      revokeParts(prev);
      return [];
    });
  };

  const handleUpload = async (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    setError(null);
    clearOutputs();

    try {
      const isPdf =
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        throw new Error('PDF 파일(.pdf)만 선택할 수 있습니다.');
      }
      const buf = await file.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const {pageCount} = await inspectPdfBytes(bytes);
      setSourceFile({
        fileName: file.name,
        bytes,
        pageCount,
      });
      setRangeInput(pageCount >= 2 ? '1-2' : '1');
    } catch (err) {
      setSourceFile(null);
      setError(err instanceof Error ? err.message : 'PDF를 읽을 수 없습니다.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSplit = async () => {
    if (!sourceFile) {
      setError('먼저 분할할 PDF 파일을 선택해 주세요.');
      return;
    }
    setError(null);
    clearOutputs();
    setIsWorking(true);

    try {
      const baseName = sourceFile.fileName.replace(/\.pdf$/i, '') || 'document';
      if (mode === 'range') {
        const pages = parsePageRanges(rangeInput, sourceFile.pageCount);
        const {pdfBytes, pageCount} = await splitPdfExtractRange(sourceFile.bytes, pages);
        const fileName = `${baseName}_extracted.pdf`;
        const url = URL.createObjectURL(
          new Blob([new Uint8Array(pdfBytes)], {type: 'application/pdf'})
        );
        setGeneratedParts([
          {
            label: `선택 페이지 (${pages.join(', ')})`,
            fileName,
            pageCount,
            byteSize: pdfBytes.byteLength,
            url,
          },
        ]);

        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        const parts = await splitPdfPerPage(sourceFile.bytes, sourceFile.fileName);
        const mapped: GeneratedPartItem[] = parts.map((p) => ({
          label: `${p.pageNumber}페이지`,
          fileName: p.fileName,
          pageCount: 1,
          byteSize: p.pdfBytes.byteLength,
          url: URL.createObjectURL(
            new Blob([new Uint8Array(p.pdfBytes)], {type: 'application/pdf'})
          ),
        }));
        setGeneratedParts(mapped);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF 분할 중 오류가 발생했습니다.');
    } finally {
      setIsWorking(false);
    }
  };

  const handleReset = () => {
    clearOutputs();
    setSourceFile(null);
    setRangeInput('1-2');
    setMode('range');
    setError(null);
  };

  const sharePayload = useMemo(
    () => ({
      toolTitle: 'PDF 분할하기',
      pathname: '/pdf-split',
      primaryLabel: '분할 추출 결과',
      primaryValue:
        generatedParts.length > 0
          ? `${generatedParts.length}개 파일 생성`
          : '브라우저 내 PDF 페이지 추출',
      summaryLines: ['원본 파일을 변경하지 않고 원하는 페이지만 새 PDF로 저장'],
    }),
    [generatedParts.length]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">PDF 업로드 및 페이지 범위 설정</h2>
            <p className="mt-1 text-sm text-[#718096]">
              특정 페이지 범위(예: 1-3, 5, 7-9)만 새 PDF로 추출하거나 각 페이지를 개별 파일로 분리합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>원본 PDF 파일은 수정되지 않으며 브라우저 메모리에서만 비파괴 추출이 이루어집니다.</span>
        </div>

        <div className="mt-5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => handleUpload(e.target.files)}
            className="hidden"
            id="pdf-split-upload"
          />
          <label
            htmlFor="pdf-split-upload"
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-7 text-center transition-colors hover:border-[#263B53] hover:bg-[#E8EFF5]/40"
          >
            <Upload className="h-8 w-8 text-[#263B53]" aria-hidden="true" />
            <span className="mt-2 text-sm font-bold text-[#273444]">
              {sourceFile ? '다른 PDF 파일 선택하기' : '분할할 PDF 파일 선택하기'}
            </span>
            <span className="mt-1 text-xs text-[#718096]">
              최대 {formatByteSize(PDF_LIMITS.MAX_FILE_BYTES)} · 암호 없는 PDF 파일 지원
            </span>
          </label>
        </div>

        {sourceFile && (
          <div className="mt-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="h-5 w-5 shrink-0 text-[#3975C6]" aria-hidden="true" />
                <span className="truncate text-sm font-bold text-[#273444]">
                  {sourceFile.fileName}
                </span>
              </div>
              <span className="font-mono-num text-xs font-bold text-[#263B53]">
                총 {sourceFile.pageCount}페이지 · {formatByteSize(sourceFile.bytes.byteLength)}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMode('range')}
                className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${
                  mode === 'range'
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#E2E8F0] bg-[#F4F6F8] text-[#273444] hover:bg-[#E8EFF5]'
                }`}
              >
                페이지 범위 지정 추출 (1개의 PDF)
              </button>
              <button
                type="button"
                onClick={() => setMode('all-pages')}
                className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${
                  mode === 'all-pages'
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#E2E8F0] bg-[#F4F6F8] text-[#273444] hover:bg-[#E8EFF5]'
                }`}
              >
                1페이지씩 전체 개별 분할
              </button>
            </div>

            {mode === 'range' ? (
              <div>
                <label
                  htmlFor="pdf-split-range"
                  className="block text-sm font-semibold text-[#273444]"
                >
                  추출할 페이지 범위 (전체 1 ~ {sourceFile.pageCount}페이지)
                </label>
                <input
                  id="pdf-split-range"
                  type="text"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  placeholder="예: 1-3, 5, 7-9"
                  className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 font-mono-num text-sm text-[#273444] focus:border-[#263B53] focus:outline-none"
                />
                <p className="mt-1.5 text-xs text-[#718096]">
                  쉼표(,)로 여러 페이지나 범위를 구분하세요. 입력한 순서대로 새 PDF 파일에 담깁니다.
                </p>
              </div>
            ) : (
              <p className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs text-[#718096]">
                1페이지부터 {sourceFile.pageCount}페이지까지 각 장을 독립된 PDF 파일로 분리합니다.
                (개별 분할은 최대 {PDF_LIMITS.MAX_PER_PAGE_SPLIT}페이지까지 지원)
              </p>
            )}

            <button
              type="button"
              onClick={handleSplit}
              disabled={isWorking}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#263B53] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1D2E42] disabled:opacity-50"
            >
              <Scissors className="h-4 w-4" aria-hidden="true" />
              <span>{isWorking ? '분할 처리 중...' : 'PDF 분할 실행하기'}</span>
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {generatedParts.length > 0 && (
        <section
          aria-live="polite"
          className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
            <div>
              <p className="text-xs font-semibold text-[#31966B]">PDF 분할 완료</p>
              <h3 className="mt-0.5 text-xl font-bold text-[#273444]">
                생성된 PDF 파일 ({generatedParts.length}건)
              </h3>
            </div>
            <DevToolShareActions payload={sharePayload} copyButtonLabel="정보 복사" />
          </div>

          <ul className="mt-5 divide-y divide-[#CBD5E1]/60 rounded-xl border border-[#E2E8F0] bg-white">
            {generatedParts.map((part) => (
              <li
                key={part.fileName}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#273444]">{part.fileName}</p>
                  <p className="font-mono-num text-xs text-[#718096]">
                    {part.label} · {part.pageCount}페이지 · {formatByteSize(part.byteSize)}
                  </p>
                </div>
                <a
                  href={part.url}
                  download={part.fileName}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#263B53] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D2E42]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>다운로드</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
