import {useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  BarChart3,
  Download,
  FileSpreadsheet,
  GitMerge,
  LineChart,
  PieChart,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {getExcelSuiteStrings} from '../../config/excelSuiteMeta';
import type {CsvDelimiterOption, CsvEncodingOption} from '../../types/stage3DocWork';
import {
  buildXlsxArrayBuffer,
  parseCsvBytesToResult,
  parseXlsxBuffer,
  serializeCsvText,
  SPREADSHEET_LIMITS,
} from '../../utils/csvExcelTools';
import {formatByteSize} from '../../utils/pdfTools';
import {
  EXCEL_EDITOR_HANDOFF_KEY,
  analyzeDataset,
  applyFormulaSafetyToRows,
  indexToColLetters,
  parseStrictNumeric,
  verifyXlsxMagicBytes,
} from '../../utils/excelFormulaEngine';
import {EXCEL_TEMPLATES, getTemplateCurrency} from '../../utils/excelTemplatesData';

function triggerDownload(content: BlobPart, filename: string, mime: string) {
  const blob = new Blob([content], {type: mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const SAMPLE_EDITOR_HEADERS = ['Date', 'Department', 'Product', 'Amount', 'Status'];
const SAMPLE_EDITOR_ROWS = [
  ['2026-12-01', 'Sales', 'Plan A', '120000', 'Paid'],
  ['2026-12-02', 'Sales', 'Plan B', '240000', 'Paid'],
  ['2026-12-02', 'Sales', 'Plan B', '240000', 'Paid'],
  ['2026-12-05', 'Design', 'Audit', '180000', 'Pending'],
  ['', '', '', '', ''],
  ['2026-12-08', 'Dev', 'Support', '95000', 'Paid'],
  ['2026-12-12', 'Dev', 'Setup', '', 'Pending'],
];

/* =========================================================================
 * 4. Excel / CSV Data Editor
 * ========================================================================= */
export function ExcelCsvEditorTool({
  locale,
  onNavigate,
}: {
  locale: GlobalLocaleCode;
  onNavigate: (path: string) => void;
}) {
  const isKo = locale === 'ko-KR';
  const ui = getExcelSuiteStrings(locale);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const mergeRef = useRef<HTMLInputElement | null>(null);

  const [fileName, setFileName] = useState('sample_sales.csv');
  const [byteSize, setByteSize] = useState(0);
  const [encoding, setEncoding] = useState<CsvEncodingOption>('auto');
  const [detectedEncoding, setDetectedEncoding] = useState('UTF-8');
  const [delimiter, setDelimiter] = useState<CsvDelimiterOption>(',');
  const [originalData, setOriginalData] = useState<{headers: string[]; rows: string[][]}>({
    headers: [...SAMPLE_EDITOR_HEADERS],
    rows: SAMPLE_EDITOR_ROWS.map((r) => [...r]),
  });
  const [headers, setHeaders] = useState<string[]>([...SAMPLE_EDITOR_HEADERS]);
  const [rows, setRows] = useState<string[][]>(SAMPLE_EDITOR_ROWS.map((r) => [...r]));
  const [rawBytes, setRawBytes] = useState<Uint8Array | null>(null);
  const [filterText, setFilterText] = useState('');
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [highlightDupes, setHighlightDupes] = useState(false);
  const [highlightBlanks, setHighlightBlanks] = useState(false);
  const [formulaSafe, setFormulaSafe] = useState(true);
  const [mobileCardView, setMobileCardView] = useState(false);
  const [findVal, setFindVal] = useState('');
  const [replaceVal, setReplaceVal] = useState('');
  const [splitColIdx, setSplitColIdx] = useState(0);
  const [splitDelim, setSplitDelim] = useState('-');
  const [mergeA, setMergeA] = useState(0);
  const [mergeB, setMergeB] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadFromFile = async (file: File, appendMode: boolean) => {
    if (file.size > SPREADSHEET_LIMITS.MAX_FILE_BYTES) {
      throw new Error(isKo ? '최대 15MB 이하 파일만 지원합니다.' : 'Maximum file size is 15MB.');
    }
    const lower = file.name.toLowerCase();
    let parsedHeaders: string[] = [];
    let parsedRows: string[][] = [];
    let enc = 'UTF-8';

    if (lower.endsWith('.xlsx')) {
      const buf = await file.arrayBuffer();
      if (!verifyXlsxMagicBytes(buf)) {
        throw new Error(
          isKo
            ? '올바른 XLSX 파일(ZIP 서명)이 아닙니다.'
            : 'Invalid XLSX file signature.'
        );
      }
      const res = await parseXlsxBuffer(buf, file.name);
      const sheet = res.sheets[0];
      parsedHeaders = sheet.rows[0] ?? [];
      parsedRows = sheet.rows.slice(1);
      enc = res.detectedEncoding;
      if (!appendMode) setRawBytes(null);
    } else if (lower.endsWith('.csv') || lower.endsWith('.tsv') || lower.endsWith('.txt')) {
      const useDelim: CsvDelimiterOption = lower.endsWith('.tsv') ? '\t' : delimiter;
      const bytes = new Uint8Array(await file.arrayBuffer());
      const res = parseCsvBytesToResult(bytes, file.name, useDelim, encoding);
      const sheet = res.sheets[0];
      parsedHeaders = sheet.rows[0] ?? [];
      parsedRows = sheet.rows.slice(1);
      enc = res.detectedEncoding;
      if (!appendMode) {
        setRawBytes(bytes);
        setDelimiter(useDelim);
      }
    } else {
      throw new Error(
        isKo
          ? '현재 CSV(.csv), TSV(.tsv), XLSX(.xlsx) 형식만 지원합니다.'
          : 'Only .csv, .tsv, and .xlsx files are supported.'
      );
    }

    if (appendMode) {
      const colCount = Math.max(headers.length, parsedHeaders.length);
      const paddedHeaders =
        headers.length >= colCount
          ? headers
          : [...headers, ...parsedHeaders.slice(headers.length)];
      const normalizeRow = (r: string[]) =>
        r.length === colCount ? r : [...r, ...new Array(colCount - r.length).fill('')];
      setHeaders(paddedHeaders);
      setRows((prev) => [...prev.map(normalizeRow), ...parsedRows.map(normalizeRow)]);
      setNotice(
        isKo
          ? `${file.name} (${parsedRows.length}행)을 현재 표에 병합했습니다.`
          : `Merged ${parsedRows.length} rows from ${file.name}.`
      );
    } else {
      setFileName(file.name);
      setByteSize(file.size);
      setDetectedEncoding(enc);
      setOriginalData({
        headers: [...parsedHeaders],
        rows: parsedRows.map((r) => [...r]),
      });
      setHeaders(parsedHeaders);
      setRows(parsedRows);
      setSortCol(null);
      setFilterText('');
      setNotice(null);
    }
  };

  const onFilePick = async (files: FileList | null, appendMode: boolean) => {
    if (!files || files.length === 0) return;
    setError(null);
    setBusy(true);
    try {
      for (const f of Array.from(files)) {
        await loadFromFile(f, appendMode);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'File error');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
      if (mergeRef.current) mergeRef.current.value = '';
    }
  };

  const redecode = (nextEnc: CsvEncodingOption, nextDelim: CsvDelimiterOption) => {
    setEncoding(nextEnc);
    setDelimiter(nextDelim);
    if (!rawBytes) return;
    try {
      const res = parseCsvBytesToResult(rawBytes, fileName, nextDelim, nextEnc);
      const sheet = res.sheets[0];
      setDetectedEncoding(res.detectedEncoding);
      setHeaders(sheet.rows[0] ?? []);
      setRows(sheet.rows.slice(1));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Decode error');
    }
  };

  const dupeRowKeys = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of rows) {
      const key = r.map((c) => (c ?? '').trim()).join('\u0001');
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const set = new Set<string>();
    for (const [k, c] of counts) {
      if (c > 1 && k.replace(/\u0001/g, '') !== '') set.add(k);
    }
    return set;
  }, [rows]);

  const displayedIndices = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    let idxs = rows.map((_, i) => i);
    if (q) {
      idxs = idxs.filter((i) =>
        rows[i].some((c) => (c ?? '').toLowerCase().includes(q))
      );
    }
    if (sortCol !== null) {
      idxs.sort((a, b) => {
        const va = rows[a][sortCol] ?? '';
        const vb = rows[b][sortCol] ?? '';
        const na = parseStrictNumeric(va);
        const nb = parseStrictNumeric(vb);
        if (na !== null && nb !== null) return sortAsc ? na - nb : nb - na;
        return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
      });
    }
    return idxs;
  }, [rows, filterText, sortCol, sortAsc]);

  const removeDuplicates = () => {
    const seen = new Set<string>();
    const next: string[][] = [];
    for (const r of rows) {
      const key = r.map((c) => (c ?? '').trim()).join('\u0001');
      if (seen.has(key)) continue;
      seen.add(key);
      next.push(r);
    }
    setNotice(
      isKo
        ? `중복 행 ${rows.length - next.length}개를 제거했습니다.`
        : `Removed ${rows.length - next.length} duplicate rows.`
    );
    setRows(next);
  };

  const removeEmptyRows = () => {
    const next = rows.filter((r) => r.some((c) => (c ?? '').trim() !== ''));
    setNotice(
      isKo
        ? `빈 행 ${rows.length - next.length}개를 제거했습니다.`
        : `Removed ${rows.length - next.length} empty rows.`
    );
    setRows(next);
  };

  const applyFindReplace = () => {
    if (!findVal) return;
    let replaced = 0;
    const next = rows.map((r) =>
      r.map((c) => {
        if (!c.includes(findVal)) return c;
        replaced += 1;
        return c.split(findVal).join(replaceVal);
      })
    );
    setRows(next);
    setNotice(isKo ? `${replaced}개 셀 값을 바꿨습니다.` : `Updated ${replaced} cells.`);
  };

  const splitColumn = () => {
    const idx = Math.min(Math.max(0, splitColIdx), headers.length - 1);
    const delim = splitDelim || ' ';
    const baseName = headers[idx];
    setHeaders((prev) => [
      ...prev.slice(0, idx + 1),
      `${baseName}_2`,
      ...prev.slice(idx + 1),
    ]);
    setRows((prev) =>
      prev.map((r) => {
        const val = r[idx] ?? '';
        const pos = val.indexOf(delim);
        const left = pos >= 0 ? val.slice(0, pos) : val;
        const right = pos >= 0 ? val.slice(pos + delim.length) : '';
        return [...r.slice(0, idx), left, right, ...r.slice(idx + 1)];
      })
    );
  };

  const mergeColumns = () => {
    if (mergeA === mergeB || mergeA >= headers.length || mergeB >= headers.length) return;
    setHeaders((prev) => [...prev, `${prev[mergeA]}_${prev[mergeB]}`]);
    setRows((prev) =>
      prev.map((r) => [...r, `${r[mergeA] ?? ''} ${r[mergeB] ?? ''}`.trim()])
    );
  };

  const transformNumbersClean = (colIdx: number) => {
    setRows((prev) =>
      prev.map((r) =>
        r.map((c, i) => {
          if (i !== colIdx) return c;
          const n = parseStrictNumeric(c);
          return n !== null ? String(n) : c;
        })
      )
    );
    setNotice(isKo ? `${headers[colIdx]} 열 숫자 형식을 정규화했습니다.` : `Normalized numeric values in ${headers[colIdx]}.`);
  };

  const handleExport = async (format: 'csv' | 'tsv' | 'json' | 'xlsx') => {
    const base = fileName.replace(/\.(csv|tsv|xlsx|txt)$/i, '') || 'infokit-data';
    const allRows = [headers, ...rows];
    const safeRows = formulaSafe ? applyFormulaSafetyToRows(allRows) : allRows;

    if (format === 'csv') {
      triggerDownload(serializeCsvText(safeRows, ',', true), `${base}_edited.csv`, 'text/csv;charset=utf-8;');
    } else if (format === 'tsv') {
      triggerDownload(serializeCsvText(safeRows, '\t', true), `${base}_edited.tsv`, 'text/tab-separated-values;charset=utf-8;');
    } else if (format === 'json') {
      const objects = rows.map((r) => {
        const obj: Record<string, string> = {};
        headers.forEach((h, i) => {
          obj[h || `col_${i + 1}`] = r[i] ?? '';
        });
        return obj;
      });
      triggerDownload(JSON.stringify(objects, null, 2), `${base}_edited.json`, 'application/json;charset=utf-8;');
    } else {
      try {
        setBusy(true);
        const buf = await buildXlsxArrayBuffer(allRows, 'Data');
        triggerDownload(
          buf,
          `${base}_edited.xlsx`,
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'XLSX export failed');
      } finally {
        setBusy(false);
      }
    }
  };

  const sendToAnalyzer = () => {
    try {
      window.sessionStorage.setItem(
        EXCEL_EDITOR_HANDOFF_KEY,
        JSON.stringify({fileName, headers, rows})
      );
    } catch {
      // ignore storage errors
    }
    onNavigate('/platform/excel/analyzer');
  };

  const sendToQuotation = () => {
    try {
      window.sessionStorage.setItem(
        EXCEL_EDITOR_HANDOFF_KEY,
        JSON.stringify({fileName, headers, rows})
      );
    } catch {
      // ignore storage errors
    }
    onNavigate('/platform/docs/quotation');
  };

  const previewRows = displayedIndices.slice(0, SPREADSHEET_LIMITS.MAX_PREVIEW_ROWS);

  return (
    <div className="space-y-5">
      {/* Upload & File Info Bar */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.tsv,.xlsx,.txt"
            className="hidden"
            onChange={(e) => onFilePick(e.target.files, false)}
          />
          <input
            ref={mergeRef}
            type="file"
            multiple
            accept=".csv,.tsv,.xlsx,.txt"
            className="hidden"
            onChange={(e) => onFilePick(e.target.files, true)}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#247A59] px-3.5 text-xs font-semibold text-white hover:bg-[#1D6348]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{isKo ? 'CSV·TSV·XLSX 열기' : 'Upload File'}</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => mergeRef.current?.click()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155]"
          >
            <GitMerge className="h-3.5 w-3.5" />
            <span>{isKo ? '파일 병합 추가' : 'Merge Files'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setHeaders([...originalData.headers]);
              setRows(originalData.rows.map((r) => [...r]));
              setNotice(isKo ? '원본 데이터로 되돌렸습니다.' : 'Restored original snapshot.');
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isKo ? '원본 복원' : 'Restore Original'}</span>
          </button>
          <button
            type="button"
            onClick={sendToAnalyzer}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#2B63B8] bg-[#EEF4FC] px-3 text-xs font-semibold text-[#2B63B8]"
          >
            <span>{ui.openInAnalyzer}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={sendToQuotation}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DED4F5] bg-[#F0ECFB] px-3 text-xs font-semibold text-[#664FB2]"
          >
            <span>{isKo ? '견적서로 보내기' : 'Send to Quote'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#64748B]">
          <span>
            <strong className="text-[#1E334A]">{fileName}</strong>
            {byteSize > 0 ? ` (${formatByteSize(byteSize)})` : ''}
          </span>
          <span>
            {rows.length} {isKo ? '행' : 'rows'} × {headers.length} {isKo ? '열' : 'cols'}
          </span>
          <span>{detectedEncoding}</span>
          {rawBytes && (
            <div className="inline-flex items-center gap-1.5">
              <select
                value={encoding}
                onChange={(e) => redecode(e.target.value as CsvEncodingOption, delimiter)}
                aria-label="Encoding"
                className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs"
              >
                <option value="auto">Auto</option>
                <option value="utf-8">UTF-8</option>
                <option value="euc-kr">EUC-KR</option>
              </select>
              <select
                value={delimiter}
                onChange={(e) => redecode(encoding, e.target.value as CsvDelimiterOption)}
                aria-label="Delimiter"
                className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs"
              >
                <option value=",">Comma (,)</option>
                <option value=";">Semicolon (;)</option>
                <option value={'\t'}>Tab (TSV)</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-[#CBE9DC] bg-[#EAF6F1] px-4 py-2.5 text-xs font-semibold text-[#1E5C43]">
          {notice}
        </div>
      )}

      {/* Transform Toolbar */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={isKo ? '표 필터 검색…' : 'Filter rows…'}
              className="w-full rounded-lg border border-[#CBD5E1] py-1.5 pl-8 pr-2 text-xs"
            />
          </div>
          <button type="button" onClick={() => setHighlightDupes((v) => !v)} className={`min-h-[32px] rounded-lg border px-2.5 text-xs font-semibold ${highlightDupes ? 'border-[#D97706] bg-[#FFFBEB] text-[#B45309]' : 'border-[#CBD5E1] bg-white'}`}>
            {isKo ? `중복 표시 (${dupeRowKeys.size})` : `Highlight Dupes (${dupeRowKeys.size})`}
          </button>
          <button type="button" onClick={removeDuplicates} className="min-h-[32px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold">
            {isKo ? '중복 제거' : 'Dedupe'}
          </button>
          <button type="button" onClick={removeEmptyRows} className="min-h-[32px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold">
            {isKo ? '빈 행 제거' : 'Drop Empty Rows'}
          </button>
          <button type="button" onClick={() => setHighlightBlanks((v) => !v)} className={`min-h-[32px] rounded-lg border px-2.5 text-xs font-semibold ${highlightBlanks ? 'border-[#B04565] bg-[#FDF1F4] text-[#B04565]' : 'border-[#CBD5E1] bg-white'}`}>
            {isKo ? '빈 셀 찾기' : 'Find Blanks'}
          </button>
          <button type="button" onClick={() => setRows((p) => [...p, new Array(headers.length).fill('')])} className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold">
            <Plus className="h-3 w-3" /> {isKo ? '행' : 'Row'}
          </button>
          <button type="button" onClick={() => { setHeaders((p) => [...p, `Col${p.length + 1}`]); setRows((p) => p.map((r) => [...r, ''])); }} className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold">
            <Plus className="h-3 w-3" /> {isKo ? '열' : 'Col'}
          </button>
          <button type="button" onClick={() => setMobileCardView((v) => !v)} className="min-h-[32px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-xs font-semibold md:hidden">
            {mobileCardView ? (isKo ? '표 보기' : 'Table View') : (isKo ? '카드 편집' : 'Card View')}
          </button>
        </div>

        {/* Find/Replace + Split/Merge */}
        <div className="grid grid-cols-1 gap-2 border-t border-[#F1F5F9] pt-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          <div className="flex items-center gap-1.5">
            <input value={findVal} onChange={(e) => setFindVal(e.target.value)} placeholder={isKo ? '찾을 값' : 'Find'} className="w-24 rounded border border-[#CBD5E1] px-2 py-1" />
            <input value={replaceVal} onChange={(e) => setReplaceVal(e.target.value)} placeholder={isKo ? '바꿀 값' : 'Replace'} className="w-24 rounded border border-[#CBD5E1] px-2 py-1" />
            <button type="button" onClick={applyFindReplace} className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-1 font-semibold">
              {isKo ? '바꾸기' : 'Replace'}
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <select value={splitColIdx} onChange={(e) => setSplitColIdx(Number(e.target.value))} className="max-w-[110px] rounded border border-[#CBD5E1] px-1.5 py-1">
              {headers.map((h, i) => <option key={i} value={i}>{h}</option>)}
            </select>
            <input value={splitDelim} onChange={(e) => setSplitDelim(e.target.value)} className="w-10 rounded border border-[#CBD5E1] px-1.5 py-1 text-center" />
            <button type="button" onClick={splitColumn} className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-1 font-semibold">
              {isKo ? '열 분리' : 'Split'}
            </button>
            <button type="button" onClick={() => transformNumbersClean(splitColIdx)} className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-1 font-semibold">
              {isKo ? '숫자 정리' : 'Clean #'}
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <select value={mergeA} onChange={(e) => setMergeA(Number(e.target.value))} className="max-w-[95px] rounded border border-[#CBD5E1] px-1.5 py-1">
              {headers.map((h, i) => <option key={i} value={i}>{h}</option>)}
            </select>
            <select value={mergeB} onChange={(e) => setMergeB(Number(e.target.value))} className="max-w-[95px] rounded border border-[#CBD5E1] px-1.5 py-1">
              {headers.map((h, i) => <option key={i} value={i}>{h}</option>)}
            </select>
            <button type="button" onClick={mergeColumns} className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-1 font-semibold">
              {isKo ? '열 결합' : 'Merge'}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Card View */}
      {mobileCardView ? (
        <div className="space-y-3 md:hidden">
          {previewRows.map((rowIdx) => {
            const row = rows[rowIdx];
            const key = row.map((c) => (c ?? '').trim()).join('\u0001');
            const isDupe = highlightDupes && dupeRowKeys.has(key);
            return (
              <div key={rowIdx} className={`rounded-xl border p-3 space-y-2 ${isDupe ? 'border-[#D97706] bg-[#FFFBEB]' : 'border-[#E2E8F0] bg-white'}`}>
                <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
                  <span>#{rowIdx + 1}</span>
                  <button type="button" onClick={() => setRows((p) => p.filter((_, i) => i !== rowIdx))} aria-label="Delete row">
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </button>
                </div>
                {headers.map((h, ci) => (
                  <label key={ci} className="block text-xs">
                    <span className="font-semibold text-[#475569]">{h}</span>
                    <input
                      value={row[ci] ?? ''}
                      onChange={(e) =>
                        setRows((p) => p.map((r, ri) => (ri === rowIdx ? r.map((c, j) => (j === ci ? e.target.value : c)) : r)))
                      }
                      className="mt-0.5 w-full rounded border border-[#CBD5E1] px-2 py-1.5"
                    />
                  </label>
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
          <table className="w-full min-w-[640px] border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC]">
                <th className="w-10 border border-[#E2E8F0] px-2 py-2 text-center">#</th>
                {headers.map((h, ci) => (
                  <th key={ci} className="border border-[#E2E8F0] px-2 py-2 text-left">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] text-[#247A59]">
                        {indexToColLetters(ci)}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (sortCol === ci) setSortAsc((v) => !v);
                            else { setSortCol(ci); setSortAsc(true); }
                          }}
                          aria-label={`Sort ${h}`}
                          className="rounded p-0.5 text-[#64748B] hover:bg-[#E2E8F0]"
                        >
                          <ArrowUpDown className="h-3 w-3" />
                        </button>
                        {headers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setHeaders((p) => p.filter((_, i) => i !== ci));
                              setRows((p) => p.map((r) => r.filter((_, i) => i !== ci)));
                            }}
                            aria-label={`Delete ${h}`}
                            className="rounded p-0.5 text-[#64748B] hover:text-red-600"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <input
                      value={h}
                      onChange={(e) => setHeaders((p) => p.map((x, i) => (i === ci ? e.target.value : x)))}
                      className="mt-0.5 w-full bg-transparent font-bold text-[#1E334A] focus:outline-none"
                    />
                  </th>
                ))}
                <th className="w-8 border border-[#E2E8F0]" />
              </tr>
            </thead>
            <tbody>
              {previewRows.map((rowIdx) => {
                const row = rows[rowIdx];
                const key = row.map((c) => (c ?? '').trim()).join('\u0001');
                const isDupe = highlightDupes && dupeRowKeys.has(key);
                return (
                  <tr key={rowIdx} className={isDupe ? 'bg-[#FFFBEB]' : ''}>
                    <td className="border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-center font-mono text-[11px] text-[#64748B]">
                      {rowIdx + 1}
                    </td>
                    {headers.map((_, ci) => {
                      const val = row[ci] ?? '';
                      const isEmpty = highlightBlanks && val.trim() === '';
                      return (
                        <td key={ci} className={`border border-[#E2E8F0] p-0 ${isEmpty ? 'bg-[#FDF1F4]' : ''}`}>
                          <input
                            value={val}
                            onChange={(e) =>
                              setRows((p) =>
                                p.map((r, ri) => (ri === rowIdx ? r.map((c, j) => (j === ci ? e.target.value : c)) : r))
                              )
                            }
                            className="w-full bg-transparent px-2.5 py-1.5 text-[#1E293B] focus:bg-[#EAF6F1]/40 focus:outline-none"
                          />
                        </td>
                      );
                    })}
                    <td className="border border-[#E2E8F0] text-center">
                      <button type="button" onClick={() => setRows((p) => p.filter((_, i) => i !== rowIdx))} aria-label="Delete row" className="p-1 text-[#94A3B8] hover:text-red-600">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {displayedIndices.length > SPREADSHEET_LIMITS.MAX_PREVIEW_ROWS && (
            <p className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#64748B]">
              {isKo
                ? `성능 보호를 위해 상위 ${SPREADSHEET_LIMITS.MAX_PREVIEW_ROWS}행만 미리보기로 표시 중입니다. 다운로드 시 전체 ${rows.length}행이 포함됩니다.`
                : `Showing first ${SPREADSHEET_LIMITS.MAX_PREVIEW_ROWS} rows for performance. Exports include all ${rows.length} rows.`}
            </p>
          )}
        </div>
      )}

      {/* Export Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569]">
          <input type="checkbox" checked={formulaSafe} onChange={(e) => setFormulaSafe(e.target.checked)} />
          <span>{ui.formulaSafeToggle}</span>
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => handleExport('csv')} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#247A59] px-3 text-xs font-semibold text-white">
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
          <button type="button" onClick={() => handleExport('tsv')} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold">
            <Download className="h-3.5 w-3.5" /> TSV
          </button>
          <button type="button" onClick={() => handleExport('json')} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold">
            <Download className="h-3.5 w-3.5" /> JSON
          </button>
          <button type="button" onClick={() => handleExport('xlsx')} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#247A59] bg-[#EAF6F1] px-3 text-xs font-semibold text-[#1E5C43]">
            <Download className="h-3.5 w-3.5" /> XLSX
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
 * 5. Data Analyzer & SVG Charts (Bar, Line, Pie)
 * ========================================================================= */
const CHART_COLORS = ['#2B63B8', '#247A59', '#664FB2', '#D97706', '#1D6A96', '#B04565', '#475569', '#0EA5E9'];

export function ExcelDataAnalyzerTool({locale}: {locale: GlobalLocaleCode}) {
  const isKo = locale === 'ko-KR';
  const ui = getExcelSuiteStrings(locale);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [datasetName, setDatasetName] = useState('sample_sales.csv');
  const [headers, setHeaders] = useState<string[]>(['Month', 'Category', 'Amount']);
  const [rows, setRows] = useState<string[][]>([
    ['2026-09', 'Software', '42000'],
    ['2026-10', 'Hardware', '28000'],
    ['2026-10', 'Software', '51000'],
    ['2026-11', 'Consulting', '36000'],
    ['2026-11', 'Software', '64000'],
    ['2026-12', 'Hardware', '33000'],
    ['2026-12', 'Software', '79000'],
  ]);
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie'>('bar');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(EXCEL_EDITOR_HANDOFF_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {fileName?: string; headers?: string[]; rows?: string[][]};
      if (Array.isArray(parsed.headers) && Array.isArray(parsed.rows) && parsed.headers.length > 0) {
        setDatasetName(parsed.fileName || 'editor_data.csv');
        setHeaders(parsed.headers);
        setRows(parsed.rows);
      }
      window.sessionStorage.removeItem(EXCEL_EDITOR_HANDOFF_KEY);
    } catch {
      // ignore
    }
  }, []);

  const summary = useMemo(() => analyzeDataset(headers, rows), [headers, rows]);
  const firstNumericCol = summary.columns.find((c) => c.type === 'number' && c.numericStats);
  const firstCatCol = summary.columns.find((c) => c.type === 'text' && c.topCategories.length > 0);
  const firstDateCol = summary.columns.find((c) => c.type === 'date' && c.monthlySeries.length > 0);

  const chartData = useMemo(() => {
    if (firstCatCol && firstNumericCol) {
      const map = new Map<string, number>();
      for (const r of rows) {
        const k = (r[firstCatCol.index] ?? '').trim() || '(Blank)';
        const v = parseStrictNumeric(r[firstNumericCol.index] ?? '');
        if (v !== null) map.set(k, (map.get(k) ?? 0) + v);
      }
      return Array.from(map.entries())
        .map(([label, value]) => ({label, value}))
        .sort((a, b) => b.value - a.value)
        .slice(0, 8);
    }
    if (firstNumericCol) {
      return firstNumericCol.topValues;
    }
    if (firstCatCol) {
      return firstCatCol.topCategories.map((x) => ({label: x.label, value: x.count}));
    }
    return [];
  }, [rows, firstCatCol, firstNumericCol]);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      if (file.size > SPREADSHEET_LIMITS.MAX_FILE_BYTES) {
        throw new Error(isKo ? '최대 15MB 이하만 지원합니다.' : 'Max 15MB allowed.');
      }
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.xlsx')) {
        const buf = await file.arrayBuffer();
        if (!verifyXlsxMagicBytes(buf)) throw new Error('Invalid XLSX signature');
        const res = await parseXlsxBuffer(buf, file.name);
        setHeaders(res.sheets[0].rows[0] ?? []);
        setRows(res.sheets[0].rows.slice(1));
      } else if (lower.endsWith('.csv') || lower.endsWith('.tsv')) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const res = parseCsvBytesToResult(bytes, file.name, lower.endsWith('.tsv') ? '\t' : ',', 'auto');
        setHeaders(res.sheets[0].rows[0] ?? []);
        setRows(res.sheets[0].rows.slice(1));
      } else {
        throw new Error(isKo ? 'CSV·TSV·XLSX만 지원합니다.' : 'Only CSV, TSV, XLSX supported.');
      }
      setDatasetName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const downloadSummaryCsv = () => {
    const out: string[][] = [
      ['Column', 'Type', 'NonEmpty', 'Empty', 'Unique', 'Duplicates', 'Sum', 'Mean', 'Min', 'Max', 'Median'],
      ...summary.columns.map((c) => [
        c.name,
        c.type,
        String(c.nonEmptyCount),
        String(c.emptyCount),
        String(c.uniqueCount),
        String(c.duplicateCount),
        c.numericStats ? String(c.numericStats.sum) : '',
        c.numericStats ? c.numericStats.mean.toFixed(2) : '',
        c.numericStats ? String(c.numericStats.min) : '',
        c.numericStats ? String(c.numericStats.max) : '',
        c.numericStats ? String(c.numericStats.median) : '',
      ]),
    ];
    triggerDownload(
      serializeCsvText(applyFormulaSafetyToRows(out), ',', true),
      `analysis-${datasetName.replace(/\.[^.]+$/, '')}.csv`,
      'text/csv;charset=utf-8;'
    );
  };

  const maxVal = Math.max(1, ...chartData.map((d) => d.value));
  const totalChart = Math.max(1, chartData.reduce((s, d) => s + Math.max(0, d.value), 0));

  // Build SVG pie arcs
  const pieSlices = useMemo(() => {
    let angle = 0;
    return chartData.map((d, i) => {
      const frac = Math.max(0, d.value) / totalChart;
      const start = angle;
      angle += frac * Math.PI * 2;
      const x1 = 90 + 72 * Math.cos(start - Math.PI / 2);
      const y1 = 90 + 72 * Math.sin(start - Math.PI / 2);
      const x2 = 90 + 72 * Math.cos(angle - Math.PI / 2);
      const y2 = 90 + 72 * Math.sin(angle - Math.PI / 2);
      const largeArc = frac > 0.5 ? 1 : 0;
      const path =
        frac >= 0.999
          ? `M 90 18 A 72 72 0 1 1 89.99 18 Z`
          : `M 90 90 L ${x1} ${y1} A 72 72 0 ${largeArc} 1 ${x2} ${y2} Z`;
      return {label: d.label, value: d.value, pct: frac * 100, path, color: CHART_COLORS[i % CHART_COLORS.length]};
    });
  }, [chartData, totalChart]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileRef} type="file" accept=".csv,.tsv,.xlsx" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0])} />
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#247A59] px-3.5 text-xs font-semibold text-white">
            <Upload className="h-3.5 w-3.5" /> {isKo ? '데이터 업로드' : 'Upload Data'}
          </button>
          <span className="text-xs font-semibold text-[#475569]">{datasetName}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={downloadSummaryCsv} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold">
            <Download className="h-3.5 w-3.5" /> {ui.downloadCsv}
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#2B63B8] bg-[#EEF4FC] px-3 text-xs font-semibold text-[#2B63B8]">
            <Printer className="h-3.5 w-3.5" /> {ui.printPdf}
          </button>
        </div>
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">{error}</p>}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          [isKo ? '총 행 수' : 'Total Rows', summary.totalRows.toLocaleString()],
          [isKo ? '총 열 수' : 'Total Columns', summary.totalCols.toLocaleString()],
          [isKo ? '빈 셀 수' : 'Empty Cells', summary.totalEmptyCells.toLocaleString()],
          [isKo ? '중복 행 수' : 'Duplicate Rows', summary.duplicateRowCount.toLocaleString()],
        ].map(([label, val]) => (
          <div key={label} className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <p className="text-xs text-[#64748B]">{label}</p>
            <p className="mt-1 text-xl font-extrabold text-[#1E334A]">{val}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      {chartData.length > 0 && (
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#1E334A]">
              {isKo ? '자동 차트' : 'Visual Summary'}{' '}
              {firstNumericCol ? `(${firstNumericCol.name})` : ''}
            </h2>
            <div className="flex gap-1.5 print:hidden">
              {[
                {id: 'bar' as const, label: ui.barChart, Icon: BarChart3},
                {id: 'line' as const, label: ui.lineChart, Icon: LineChart},
                {id: 'pie' as const, label: ui.pieChart, Icon: PieChart},
              ].map(({id, label, Icon}) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setChartType(id)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    chartType === id
                      ? 'border-[#1E334A] bg-[#1E334A] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#475569]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>
          </div>

          {chartType === 'bar' && (
            <div className="space-y-2">
              {chartData.map((d, i) => (
                <div key={d.label} className="grid grid-cols-[110px_1fr_80px] items-center gap-2 text-xs">
                  <span className="truncate font-semibold text-[#334155]">{d.label}</span>
                  <div className="h-5 overflow-hidden rounded bg-[#F1F5F9]">
                    <div
                      className="h-full rounded transition-all"
                      style={{
                        width: `${Math.max(2, (d.value / maxVal) * 100)}%`,
                        backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                      }}
                    />
                  </div>
                  <span className="text-right font-mono font-semibold text-[#1E334A]">
                    {d.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}

          {chartType === 'line' && (
            <div className="overflow-x-auto">
              <svg viewBox="0 0 560 210" className="h-52 w-full min-w-[360px]">
                <line x1="40" y1="170" x2="540" y2="170" stroke="#CBD5E1" />
                <polyline
                  fill="none"
                  stroke="#2B63B8"
                  strokeWidth="2.5"
                  points={chartData
                    .map((d, i) => {
                      const x = chartData.length === 1 ? 290 : 40 + (i / (chartData.length - 1)) * 490;
                      const y = 170 - (d.value / maxVal) * 140;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
                {chartData.map((d, i) => {
                  const x = chartData.length === 1 ? 290 : 40 + (i / (chartData.length - 1)) * 490;
                  const y = 170 - (d.value / maxVal) * 140;
                  return (
                    <g key={d.label}>
                      <circle cx={x} cy={y} r="4" fill="#2B63B8" />
                      <text x={x} y="190" textAnchor="middle" fontSize="10" fill="#475569">
                        {d.label.slice(0, 10)}
                      </text>
                      <text x={x} y={y - 8} textAnchor="middle" fontSize="10" fill="#1E334A">
                        {d.value.toLocaleString()}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {chartType === 'pie' && (
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <svg viewBox="0 0 180 180" className="h-44 w-44 shrink-0">
                {pieSlices.map((s) => (
                  <path key={s.label} d={s.path} fill={s.color} stroke="#fff" strokeWidth="1.5" />
                ))}
              </svg>
              <div className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                {pieSlices.map((s) => (
                  <div key={s.label} className="flex items-center gap-2">
                    <span className="h-3 w-3 shrink-0 rounded-sm" style={{backgroundColor: s.color}} />
                    <span className="font-semibold text-[#334155]">{s.label}</span>
                    <span className="font-mono text-[#64748B]">{s.pct.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Column Stats Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
        <table className="w-full min-w-[680px] border-collapse text-xs">
          <thead>
            <tr className="bg-[#F8FAFC] text-left">
              <th className="border border-[#E2E8F0] px-3 py-2">{isKo ? '열 이름' : 'Column'}</th>
              <th className="border border-[#E2E8F0] px-3 py-2">{isKo ? '유형' : 'Type'}</th>
              <th className="border border-[#E2E8F0] px-3 py-2">{isKo ? '합계' : 'Sum'}</th>
              <th className="border border-[#E2E8F0] px-3 py-2">{isKo ? '평균' : 'Mean'}</th>
              <th className="border border-[#E2E8F0] px-3 py-2">{isKo ? '중앙값' : 'Median'}</th>
              <th className="border border-[#E2E8F0] px-3 py-2">{isKo ? '최소/최대' : 'Min / Max'}</th>
              <th className="border border-[#E2E8F0] px-3 py-2">{isKo ? '빈 셀/중복' : 'Empty / Dup'}</th>
            </tr>
          </thead>
          <tbody>
            {summary.columns.map((c) => (
              <tr key={c.index}>
                <td className="border border-[#E2E8F0] px-3 py-2 font-bold text-[#1E334A]">{c.name}</td>
                <td className="border border-[#E2E8F0] px-3 py-2 font-mono">{c.type}</td>
                <td className="border border-[#E2E8F0] px-3 py-2 font-mono">{c.numericStats ? c.numericStats.sum.toLocaleString() : '—'}</td>
                <td className="border border-[#E2E8F0] px-3 py-2 font-mono">{c.numericStats ? c.numericStats.mean.toLocaleString(undefined, {maximumFractionDigits: 2}) : '—'}</td>
                <td className="border border-[#E2E8F0] px-3 py-2 font-mono">{c.numericStats ? c.numericStats.median.toLocaleString() : '—'}</td>
                <td className="border border-[#E2E8F0] px-3 py-2 font-mono">{c.numericStats ? `${c.numericStats.min.toLocaleString()} / ${c.numericStats.max.toLocaleString()}` : '—'}</td>
                <td className="border border-[#E2E8F0] px-3 py-2 font-mono">{c.emptyCount} / {c.duplicateCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Date Aggregation */}
      {firstDateCol && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <h3 className="text-xs font-bold text-[#1E334A]">
            {isKo ? `날짜별 집계 (${firstDateCol.name})` : `Monthly Aggregation (${firstDateCol.name})`}
          </h3>
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            {firstDateCol.monthlySeries.map((m) => (
              <span key={m.month} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono">
                {m.month}: {m.count} {isKo ? '건' : 'rows'}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
 * 6. Localized Excel Template Library (17 templates)
 * ========================================================================= */
export function ExcelTemplatesTool({
  locale,
  onNavigate,
}: {
  locale: GlobalLocaleCode;
  onNavigate: (path: string) => void;
}) {
  const isKo = locale === 'ko-KR';
  const ui = getExcelSuiteStrings(locale);
  const currency = getTemplateCurrency(locale);

  const [cat, setCat] = useState<'all' | 'personal' | 'sales' | 'hr' | 'operations'>('all');
  const [previewId, setPreviewId] = useState<string>(EXCEL_TEMPLATES[0].id);

  const filtered = useMemo(
    () => EXCEL_TEMPLATES.filter((t) => cat === 'all' || t.category === cat),
    [cat]
  );

  const activeTemplate =
    EXCEL_TEMPLATES.find((t) => t.id === previewId) ?? EXCEL_TEMPLATES[0];

  const downloadTemplate = async (tplId: string, fmt: 'xlsx' | 'csv') => {
    const tpl = EXCEL_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    const headers = isKo ? tpl.headersKo : tpl.headersEn;
    const dataRows = tpl.buildSampleRows(locale, currency, '');
    const allRows = [headers, ...dataRows];
    if (fmt === 'csv') {
      triggerDownload(
        serializeCsvText(applyFormulaSafetyToRows(allRows), ',', true),
        `infokit-${tpl.id}-${locale}.csv`,
        'text/csv;charset=utf-8;'
      );
    } else {
      const buf = await buildXlsxArrayBuffer(allRows, (isKo ? tpl.titleKo : tpl.titleEn).slice(0, 28));
      triggerDownload(
        buf,
        `infokit-${tpl.id}-${locale}.xlsx`,
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
    }
  };

  const openInEditor = (tplId: string) => {
    const tpl = EXCEL_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    try {
      window.sessionStorage.setItem(
        EXCEL_EDITOR_HANDOFF_KEY,
        JSON.stringify({
          fileName: `${tpl.id}.csv`,
          headers: isKo ? tpl.headersKo : tpl.headersEn,
          rows: tpl.buildSampleRows(locale, currency, ''),
        })
      );
    } catch {
      // ignore
    }
    onNavigate('/platform/excel/editor');
  };

  const previewHeaders = isKo ? activeTemplate.headersKo : activeTemplate.headersEn;
  const previewRows = activeTemplate.buildSampleRows(locale, currency, '');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          ['all', ui.allFilter],
          ['personal', isKo ? '개인·가계' : 'Personal'],
          ['sales', isKo ? '매출·영업' : 'Sales'],
          ['hr', isKo ? '인사·근태' : 'HR & Payroll'],
          ['operations', isKo ? '재고·운영' : 'Operations'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setCat(id as typeof cat)}
            className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
              cat === id
                ? 'border-[#1E334A] bg-[#1E334A] text-white'
                : 'border-[#E2E8F0] bg-white text-[#475569]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Preview Panel */}
      <section className="rounded-xl border border-[#CBE9DC] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#247A59]">
              {ui.preview} · {currency}
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-[#1E334A]">
              {isKo ? activeTemplate.titleKo : activeTemplate.titleEn}
            </h2>
            <p className="mt-1 text-xs text-[#475569]">
              {isKo ? activeTemplate.usageKo : activeTemplate.usageEn}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => downloadTemplate(activeTemplate.id, 'xlsx')} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#247A59] px-3 text-xs font-semibold text-white">
              <Download className="h-3.5 w-3.5" /> XLSX
            </button>
            <button type="button" onClick={() => downloadTemplate(activeTemplate.id, 'csv')} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold">
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
            <button type="button" onClick={() => openInEditor(activeTemplate.id)} className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#2B63B8] bg-[#EEF4FC] px-3 text-xs font-semibold text-[#2B63B8]">
              <span>{ui.openInEditor}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="overflow-x-auto rounded-lg border border-[#E2E8F0]">
          <table className="w-full min-w-[480px] border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC]">
                {previewHeaders.map((h) => (
                  <th key={h} className="border border-[#E2E8F0] px-3 py-2 text-left font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {previewRows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} className="border border-[#E2E8F0] px-3 py-1.5">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {(activeTemplate.purposeKo ||
          activeTemplate.autoCalcLabelKo ||
          (isKo ? activeTemplate.formulaTipsKo : activeTemplate.formulaTipsEn)?.length) && (
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#1E334A]">
                {isKo ? '사용 목적 및 활용 팁' : 'Purpose & Usage Tip'}
              </p>
              <p className="text-xs leading-relaxed text-[#475569]">
                {isKo && activeTemplate.purposeKo
                  ? activeTemplate.purposeKo
                  : isKo
                    ? activeTemplate.descKo
                    : activeTemplate.descEn}
              </p>
              {isKo && activeTemplate.autoCalcLabelKo && (
                <p className="pt-1 text-[11px] font-semibold text-[#247A59]">
                  자동 계산 기준: {activeTemplate.autoCalcLabelKo}
                </p>
              )}
            </div>
            {(isKo ? activeTemplate.formulaTipsKo : activeTemplate.formulaTipsEn)?.length ? (
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#1E334A]">
                  {isKo ? '엑셀 추천 수식' : 'Recommended Formulas'}
                </p>
                <ul className="space-y-1 text-xs text-[#334155]">
                  {(isKo ? activeTemplate.formulaTipsKo : activeTemplate.formulaTipsEn)!.map((tip) => (
                    <li key={tip} className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1 font-mono text-[11px]">
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        )}
      </section>

      {/* Template Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tpl) => {
          const active = tpl.id === activeTemplate.id;
          return (
            <div
              key={tpl.id}
              className={`flex flex-col justify-between rounded-xl border bg-white p-4 transition-all ${
                active ? 'border-[#247A59] ring-2 ring-[#247A59]/15' : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF6F1] text-[#247A59]">
                    <FileSpreadsheet className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-bold text-[#1E334A]">
                    {isKo ? tpl.titleKo : tpl.titleEn}
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                  {isKo ? tpl.descKo : tpl.descEn}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {(isKo ? tpl.featuresKo : tpl.featuresEn).map((f) => (
                    <span key={f} className="rounded bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#475569]">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#F1F5F9] pt-3">
                <button type="button" onClick={() => setPreviewId(tpl.id)} className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#334155]">
                  {ui.preview}
                </button>
                <button type="button" onClick={() => downloadTemplate(tpl.id, 'xlsx')} className="rounded bg-[#247A59] px-2.5 py-1 text-xs font-semibold text-white">
                  XLSX
                </button>
                <button type="button" onClick={() => downloadTemplate(tpl.id, 'csv')} className="rounded border border-[#247A59] bg-[#EAF6F1] px-2.5 py-1 text-xs font-semibold text-[#1E5C43]">
                  CSV
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
