import {useMemo, useRef, useState} from 'react';
import {
  Download,
  FileSpreadsheet,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import type {
  CsvDelimiterOption,
  CsvEncodingOption,
  ParsedSpreadsheetResult,
} from '../types/stage3DocWork';
import {
  buildXlsxArrayBuffer,
  parseCsvBytesToResult,
  parseXlsxBuffer,
  serializeCsvText,
  SPREADSHEET_LIMITS,
} from '../utils/csvExcelTools';
import {formatByteSize} from '../utils/pdfTools';
import {DevToolShareActions} from './DevToolShareActions';

const SAMPLE_CSV_TEXT = [
  '부서,이름,입사일,기본급,비고',
  '개발팀,김민수,2024-03-02,4200000,"재택·유연근무 적용"',
  '디자인팀,이서연,2025-01-15,3800000,"식대 200,000원 별도"',
  '마케팅팀,박지훈,2023-08-01,4000000,정규직',
].join('\n');

export function CsvExcelConverterTool() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [rawCsvBytes, setRawCsvBytes] = useState<Uint8Array | null>(null);
  const [rawFileName, setRawFileName] = useState<string>('');
  const [delimiter, setDelimiter] = useState<CsvDelimiterOption>(',');
  const [encoding, setEncoding] = useState<CsvEncodingOption>('auto');
  const [includeBomOnCsv, setIncludeBomOnCsv] = useState<boolean>(true);
  const [parsed, setParsed] = useState<ParsedSpreadsheetResult | null>(null);
  const [activeSheetIdx, setActiveSheetIdx] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const activeSheet = parsed?.sheets[activeSheetIdx] ?? parsed?.sheets[0] ?? null;

  const reparseCsvIfNeeded = (
    bytes: Uint8Array,
    fileName: string,
    nextDelimiter: CsvDelimiterOption,
    nextEncoding: CsvEncodingOption
  ) => {
    try {
      const result = parseCsvBytesToResult(bytes, fileName, nextDelimiter, nextEncoding);
      setParsed(result);
      setActiveSheetIdx(0);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'CSV 데이터를 해석할 수 없습니다.');
    }
  };

  const handleFileUpload = async (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    setError(null);
    setIsLoading(true);

    try {
      if (file.size > SPREADSHEET_LIMITS.MAX_FILE_BYTES) {
        throw new Error('파일 크기는 최대 15MB까지 지원합니다.');
      }

      const lower = file.name.toLowerCase();
      if (lower.endsWith('.xlsx')) {
        const buffer = await file.arrayBuffer();
        const result = await parseXlsxBuffer(buffer, file.name);
        setRawCsvBytes(null);
        setRawFileName(file.name);
        setParsed(result);
        setActiveSheetIdx(0);
      } else if (lower.endsWith('.csv') || lower.endsWith('.tsv') || lower.endsWith('.txt')) {
        const nextDelim: CsvDelimiterOption = lower.endsWith('.tsv') ? '\t' : delimiter;
        if (lower.endsWith('.tsv')) setDelimiter('\t');
        const bytes = new Uint8Array(await file.arrayBuffer());
        setRawCsvBytes(bytes);
        setRawFileName(file.name);
        reparseCsvIfNeeded(bytes, file.name, nextDelim, encoding);
      } else {
        throw new Error('CSV(.csv, .tsv) 또는 Excel(.xlsx) 파일만 업로드해 주세요.');
      }
    } catch (err) {
      setParsed(null);
      setError(err instanceof Error ? err.message : '파일을 처리하는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLoadSample = () => {
    const bytes = new TextEncoder().encode(SAMPLE_CSV_TEXT);
    setRawCsvBytes(bytes);
    setRawFileName('sample_employees.csv');
    setDelimiter(',');
    setEncoding('auto');
    reparseCsvIfNeeded(bytes, 'sample_employees.csv', ',', 'auto');
  };

  const handleDelimiterChange = (nextDelimiter: CsvDelimiterOption) => {
    setDelimiter(nextDelimiter);
    if (rawCsvBytes && rawFileName) {
      reparseCsvIfNeeded(rawCsvBytes, rawFileName, nextDelimiter, encoding);
    }
  };

  const handleEncodingChange = (nextEncoding: CsvEncodingOption) => {
    setEncoding(nextEncoding);
    if (rawCsvBytes && rawFileName) {
      reparseCsvIfNeeded(rawCsvBytes, rawFileName, delimiter, nextEncoding);
    }
  };

  const handleDownloadCsv = () => {
    if (!activeSheet) return;
    setError(null);
    try {
      const csvText = serializeCsvText(activeSheet.rows, delimiter, includeBomOnCsv);
      const blob = new Blob([csvText], {type: 'text/csv;charset=utf-8;'});
      const url = URL.createObjectURL(blob);
      const base = (parsed?.fileName ?? 'converted').replace(/\.(csv|tsv|txt|xlsx)$/i, '');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${base}_${activeSheet.name}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'CSV 다운로드에 실패했습니다.');
    }
  };

  const handleDownloadXlsx = async () => {
    if (!activeSheet) return;
    setError(null);
    setIsLoading(true);
    try {
      const xlsxBuffer = await buildXlsxArrayBuffer(activeSheet.rows, activeSheet.name);
      const blob = new Blob([xlsxBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const base = (parsed?.fileName ?? 'converted').replace(/\.(csv|tsv|txt|xlsx)$/i, '');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${base}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'XLSX 엑셀 변환 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setRawCsvBytes(null);
    setRawFileName('');
    setParsed(null);
    setActiveSheetIdx(0);
    setDelimiter(',');
    setEncoding('auto');
    setIncludeBomOnCsv(true);
    setError(null);
  };

  const previewRows = useMemo(
    () => (activeSheet ? activeSheet.rows.slice(0, SPREADSHEET_LIMITS.MAX_PREVIEW_ROWS) : []),
    [activeSheet]
  );

  const sharePayload = useMemo(
    () => ({
      toolTitle: '엑셀·CSV 데이터 변환기',
      pathname: '/csv-excel-converter',
      primaryLabel: '변환 현황',
      primaryValue: activeSheet
        ? `${activeSheet.rows.length}행 × ${activeSheet.rows[0]?.length ?? 0}열`
        : 'CSV ↔ XLSX 브라우저 변환',
      summaryLines: ['UTF-8 BOM 한글 호환 · 구분자 선택 · 시트 미리보기 지원'],
    }),
    [activeSheet]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">CSV · 엑셀(.xlsx) 업로드 및 옵션</h2>
            <p className="mt-1 text-sm text-[#718096]">
              CSV 파일을 엑셀(.xlsx)로 변환하거나 엑셀(.xlsx) 시트를 한글 깨짐 없는 UTF-8 BOM CSV로 변환해 내려받으세요.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-1.5 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>예제 CSV 불러오기</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>초기화</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>데이터 파일은 외부 서버에 저장·전송되지 않고 브라우저 안에서만 파싱 및 변환됩니다.</span>
        </div>

        <div className="mt-5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.txt,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={(e) => handleFileUpload(e.target.files)}
            className="hidden"
            id="csv-excel-upload"
          />
          <label
            htmlFor="csv-excel-upload"
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-7 text-center transition-colors hover:border-[#263B53] hover:bg-[#E8EFF5]/40"
          >
            <Upload className="h-8 w-8 text-[#263B53]" aria-hidden="true" />
            <span className="mt-2 text-sm font-bold text-[#273444]">
              {isLoading ? '파일 분석 중...' : 'CSV 또는 엑셀(.xlsx) 파일 선택하기'}
            </span>
            <span className="mt-1 text-xs text-[#718096]">
              최대 15MB · UTF-8(BOM) 및 EUC-KR 자동 감지 지원
            </span>
          </label>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-3">
          <div>
            <label htmlFor="csv-delim" className="block text-xs font-bold text-[#273444]">
              CSV 구분자 (읽기·저장 공용)
            </label>
            <select
              id="csv-delim"
              value={delimiter}
              onChange={(e) => handleDelimiterChange(e.target.value as CsvDelimiterOption)}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#273444]"
            >
              <option value=",">쉼표 ( , )</option>
              <option value=";">세미콜론 ( ; )</option>
              <option value={'\t'}>탭 ( Tab / TSV )</option>
              <option value="|">파이프 ( | )</option>
            </select>
          </div>
          <div>
            <label htmlFor="csv-encoding" className="block text-xs font-bold text-[#273444]">
              CSV 읽기 인코딩
            </label>
            <select
              id="csv-encoding"
              value={encoding}
              onChange={(e) => handleEncodingChange(e.target.value as CsvEncodingOption)}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#273444]"
            >
              <option value="auto">자동 감지 (UTF-8 → EUC-KR)</option>
              <option value="utf-8">UTF-8</option>
              <option value="euc-kr">EUC-KR / CP949 (한글 엑셀)</option>
            </select>
          </div>
          <div className="flex items-end">
            <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#273444]">
              <input
                type="checkbox"
                checked={includeBomOnCsv}
                onChange={(e) => setIncludeBomOnCsv(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              <span>CSV 저장 시 UTF-8 BOM 포함 (한글 호환)</span>
            </label>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
      </section>

      {parsed && activeSheet && (
        <section
          aria-live="polite"
          className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
            <div>
              <p className="text-xs font-semibold text-[#638F8A]">
                {parsed.fileName} · {formatByteSize(parsed.byteSize)} · {parsed.detectedEncoding}
              </p>
              <h3 className="mt-0.5 text-xl font-bold text-[#273444]">
                총 {activeSheet.rows.length}행 × {activeSheet.rows[0]?.length ?? 0}열 미리보기
              </h3>
            </div>
            <DevToolShareActions payload={sharePayload} copyButtonLabel="정보 복사" />
          </div>

          {parsed.sheets.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {parsed.sheets.map((s, idx) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => setActiveSheetIdx(idx)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
                    idx === activeSheetIdx
                      ? 'border-[#263B53] bg-[#263B53] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  {s.name} ({s.rows.length}행)
                </button>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleDownloadXlsx}
              disabled={isLoading}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#263B53] px-5 py-2 text-xs font-bold text-white hover:bg-[#1D2E42] disabled:opacity-50"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>엑셀(.xlsx)로 변환 다운로드</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-2 text-xs font-bold text-[#273444] hover:bg-[#F4F6F8]"
            >
              <Download className="h-4 w-4 text-[#263B53]" aria-hidden="true" />
              <span>CSV(.csv)로 변환 다운로드</span>
            </button>
          </div>

          {activeSheet.rows.length > SPREADSHEET_LIMITS.MAX_PREVIEW_ROWS && (
            <p className="mt-3 text-xs text-[#718096]">
              화면에서는 성능을 위해 상위 {SPREADSHEET_LIMITS.MAX_PREVIEW_ROWS}행만 미리보기로 표시하며, 파일 다운로드 시 전체{' '}
              {activeSheet.rows.length.toLocaleString('ko-KR')}행이 모두 저장됩니다.
            </p>
          )}

          <div className="mt-4 max-h-[420px] overflow-auto rounded-xl border border-[#E2E8F0] bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <tbody>
                {previewRows.map((row, rowIdx) => (
                  <tr
                    key={rowIdx}
                    className={
                      rowIdx === 0
                        ? 'sticky top-0 bg-[#F4F6F8] font-bold text-[#263B53] border-b border-[#CBD5E1]'
                        : 'border-b border-[#E2E8F0] last:border-b-0'
                    }
                  >
                    <td className="border-r border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 font-mono-num text-[#718096]">
                      {rowIdx + 1}
                    </td>
                    {row.map((cell, colIdx) => (
                      <td
                        key={colIdx}
                        className="max-w-[260px] truncate border-r border-[#E2E8F0] px-3 py-2 text-[#273444] last:border-r-0"
                        title={cell}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
