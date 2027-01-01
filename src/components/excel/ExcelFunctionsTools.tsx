import {useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Download,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {getExcelSuiteStrings} from '../../config/excelSuiteMeta';
import {
  EXCEL_FUNCTIONS,
  EXCEL_FUNCTION_CATEGORIES,
  getLocaleExcelConventions,
  localizeFormula,
  type ExcelFunctionCategory,
} from '../../utils/excelFunctionsData';
import {
  applyFormulaSafetyToRows,
  evaluateSafeExcelFormula,
  generateExcelFormula,
  indexToColLetters,
  type FormulaIntentId,
} from '../../utils/excelFormulaEngine';
import {PRACTICE_DATASETS} from '../../utils/excelTemplatesData';
import {serializeCsvText} from '../../utils/csvExcelTools';

function triggerDownload(content: BlobPart, filename: string, mime: string) {
  const blob = new Blob([content], {type: mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* =========================================================================
 * 1. Excel Function Dictionary
 * ========================================================================= */
export function ExcelFunctionsTool({
  locale,
  onNavigate,
}: {
  locale: GlobalLocaleCode;
  onNavigate: (path: string) => void;
}) {
  const isKo = locale === 'ko-KR';
  const ui = getExcelSuiteStrings(locale);
  const conv = getLocaleExcelConventions(locale);

  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'all' | ExcelFunctionCategory>('all');
  const [useLocalName, setUseLocalName] = useState(conv.usesLocalizedNames);
  const [copiedFn, setCopiedFn] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXCEL_FUNCTIONS.filter((fn) => {
      if (cat !== 'all' && fn.category !== cat) return false;
      if (!q) return true;
      const localName = conv.localNames?.[fn.name] ?? '';
      return [
        fn.name,
        localName,
        fn.summaryKo,
        fn.summaryEn,
        fn.exampleUseKo,
        fn.exampleUseEn,
        ...fn.keywords,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [query, cat, conv.localNames]);

  const handleCopy = async (name: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFn(name);
      setTimeout(() => setCopiedFn((p) => (p === name ? null : p)), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#CBE9DC] bg-[#EAF6F1]/70 px-4 py-3 text-xs text-[#1E334A]">
        <span className="font-bold text-[#247A59]">
          {isKo ? '국가별 수식 규칙' : 'Locale Formula Convention'}:
        </span>{' '}
        {conv.note}
      </div>

      {isKo && (
        <section
          aria-labelledby="excel-function-summary-table-heading"
          className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
            <h2
              id="excel-function-summary-table-heading"
              className="text-base font-bold text-[#1E334A] sm:text-lg"
            >
              엑셀 함수 정리표 (필수 {EXCEL_FUNCTIONS.length}종 한눈에 보기)
            </h2>
            <span className="text-xs text-[#64748B]">
              함수별 문법·예제 카드로 바로 이동
            </span>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#CBD5E1] bg-[#F4F6F8] text-xs font-bold text-[#273444]">
                  <th scope="col" className="px-3.5 py-2.5 whitespace-nowrap">
                    함수명
                  </th>
                  <th scope="col" className="px-3.5 py-2.5">
                    한 줄 설명
                  </th>
                  <th scope="col" className="px-3.5 py-2.5 text-right whitespace-nowrap">
                    문법·예시
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {EXCEL_FUNCTIONS.map((fn) => (
                  <tr key={fn.name} className="hover:bg-[#F8FAFC]">
                    <td className="px-3.5 py-2.5 font-mono text-xs font-bold text-[#1E334A] whitespace-nowrap sm:text-sm">
                      {fn.name}
                    </td>
                    <td className="px-3.5 py-2.5 text-xs text-[#475569] sm:text-sm">
                      {fn.summaryKo}
                    </td>
                    <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                      <a
                        href={`#fn-${fn.name.toLowerCase()}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#247A59] hover:underline"
                      >
                        <span>바로가기</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-lg">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ui.searchPlaceholder}
            aria-label={ui.searchPlaceholder}
            className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-9 text-sm focus:border-[#247A59] focus:outline-none focus:ring-4 focus:ring-[#247A59]/12"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#64748B] hover:bg-[#F1F5F9]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {conv.usesLocalizedNames && (
            <button
              type="button"
              onClick={() => setUseLocalName((v) => !v)}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155] hover:border-[#247A59]"
            >
              {useLocalName ? 'Local Names ON' : 'English Names ON'}
            </button>
          )}
          <a
            href="/platform/excel/formula-generator/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/platform/excel/formula-generator');
            }}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#247A59] bg-[#247A59] px-3.5 text-xs font-semibold text-white hover:bg-[#1D6348]"
          >
            <span>{ui.toolNames['formula-generator']}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCat('all')}
          className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
            cat === 'all'
              ? 'border-[#1E334A] bg-[#1E334A] text-white'
              : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
          }`}
        >
          {ui.allFilter} ({EXCEL_FUNCTIONS.length})
        </button>
        {EXCEL_FUNCTION_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
              cat === c.id
                ? 'border-[#1E334A] bg-[#1E334A] text-white'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
            }`}
          >
            {isKo ? c.labelKo : c.labelEn}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((fn) => {
          const dispName =
            useLocalName && conv.localNames?.[fn.name]
              ? conv.localNames[fn.name]
              : fn.name;
          const syntaxRaw = `=${fn.name}(${fn.syntaxArgs})`;
          const syntaxDisp = localizeFormula(syntaxRaw, locale, useLocalName);
          const formulaDisp = localizeFormula(fn.exampleFormula, locale, useLocalName);
          const args = isKo ? fn.argsKo : fn.argsEn;

          return (
            <article
              key={fn.name}
              id={`fn-${fn.name.toLowerCase()}`}
              className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-mono text-lg font-extrabold text-[#1E334A]">
                      {dispName}
                      {useLocalName && conv.localNames?.[fn.name] && (
                        <span className="ml-2 text-xs font-medium text-[#64748B]">
                          ({fn.name})
                        </span>
                      )}
                    </h2>
                    <p className="mt-1 text-sm text-[#475569]">
                      {isKo ? fn.summaryKo : fn.summaryEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(fn.name, formulaDisp)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#334155] hover:border-[#247A59]"
                  >
                    {copiedFn === fn.name ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#247A59]" />
                        <span>{ui.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{ui.copy}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-3 rounded-lg bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#1E334A] overflow-x-auto">
                  {syntaxDisp}
                </div>

                <ul className="mt-3 space-y-1 text-xs text-[#64748B]">
                  {args.map((a) => (
                    <li key={a}>• {a}</li>
                  ))}
                </ul>

                <div className="mt-3 rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] p-3 text-xs">
                  <p className="font-semibold text-[#334155]">
                    {isKo ? fn.exampleUseKo : fn.exampleUseEn}
                  </p>
                  <p className="mt-1 font-mono text-[#247A59] break-all">{formulaDisp}</p>
                  <p className="mt-1 text-[#64748B]">
                    → {isKo ? fn.exampleResultKo : fn.exampleResultEn}
                  </p>
                </div>

                {(fn.sheetsNoteKo || fn.sheetsNoteEn) && (
                  <p className="mt-2 text-xs text-[#9F5528]">
                    {isKo ? fn.sheetsNoteKo : fn.sheetsNoteEn}
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#F1F5F9] pt-3">
                <span className="text-xs font-semibold text-[#64748B]">
                  {isKo ? '유사 함수:' : 'Related:'}
                </span>
                {fn.related.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setCat('all');
                      setQuery(r);
                    }}
                    className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-xs font-semibold text-[#334155] hover:border-[#247A59]"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================================
 * 2. Rule-Based Excel Formula Generator
 * ========================================================================= */
const PRESET_INTENTS: Array<{id: FormulaIntentId; labelKo: string; labelEn: string}> = [
  {id: 'duplicate-check', labelKo: '중복된 항목 찾기', labelEn: 'Find duplicates'},
  {id: 'sum-threshold', labelKo: '조건 금액 이상 합계', labelEn: 'Sum >= threshold'},
  {id: 'current-month-sum', labelKo: '이번 달 매출 합계', labelEn: 'Current month sales'},
  {id: 'concat-fields', labelKo: '이름·전화번호 결합', labelEn: 'Combine two columns'},
  {id: 'conditional-count', labelKo: '조건 일치 개수 세기', labelEn: 'Conditional count'},
  {id: 'list-mismatch', labelKo: '두 목록 불일치 찾기', labelEn: 'Find list mismatches'},
  {id: 'lookup-value', labelKo: '코드로 값 조회', labelEn: 'Lookup value'},
  {id: 'if-pass-fail', labelKo: '기준 이상 합격 표시', labelEn: 'IF pass / fail'},
  {id: 'safe-divide', labelKo: '0으로 나누기 오류 방지', labelEn: 'Safe division'},
  {id: 'percent-change', labelKo: '증감률 계산', labelEn: 'Percent change'},
];

export function ExcelFormulaGeneratorTool({locale}: {locale: GlobalLocaleCode}) {
  const isKo = locale === 'ko-KR';
  const ui = getExcelSuiteStrings(locale);
  const conv = getLocaleExcelConventions(locale);

  const [prompt, setPrompt] = useState('');
  const [selectedIntent, setSelectedIntent] = useState<FormulaIntentId | undefined>('sum-threshold');
  const [colA, setColA] = useState('A');
  const [colB, setColB] = useState('B');
  const [startRow, setStartRow] = useState(2);
  const [endRow, setEndRow] = useState(100);
  const [threshold, setThreshold] = useState('10000');
  const [criteriaText, setCriteriaText] = useState('Active');
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () =>
      generateExcelFormula({
        intentId: prompt.trim() ? undefined : selectedIntent,
        prompt: prompt.trim() || undefined,
        colA,
        colB,
        startRow,
        endRow,
        threshold,
        criteriaText,
      }),
    [prompt, selectedIntent, colA, colB, startRow, endRow, threshold, criteriaText]
  );

  const localizedFormula = result.matched
    ? localizeFormula(result.formula, locale, conv.usesLocalizedNames)
    : '';

  const copyFormula = async () => {
    if (!localizedFormula) return;
    try {
      await navigator.clipboard.writeText(localizedFormula);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
        <div>
          <label className="block text-sm font-bold text-[#1E334A]">
            {isKo ? '원하는 작업을 입력해 주세요' : 'Describe what you want to calculate'}
          </label>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              isKo
                ? '예: B열 금액이 10000원 이상이면 합계 계산, A열 중복 찾기'
                : 'e.g., find duplicates in column A, sum values >= 1000'
            }
            className="mt-2 w-full rounded-xl border border-[#CBD5E1] px-4 py-2.5 text-sm focus:border-[#247A59] focus:outline-none focus:ring-4 focus:ring-[#247A59]/12"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_INTENTS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPrompt('');
                setSelectedIntent(p.id);
              }}
              className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                !prompt.trim() && selectedIntent === p.id
                  ? 'border-[#247A59] bg-[#EAF6F1] text-[#1E5C43]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]'
              }`}
            >
              {isKo ? p.labelKo : p.labelEn}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 pt-2">
          <label className="text-xs font-semibold text-[#475569]">
            {isKo ? '기준 열' : 'Column 1'}
            <input
              type="text"
              maxLength={2}
              value={colA}
              onChange={(e) => setColA(e.target.value.toUpperCase())}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-sm"
            />
          </label>
          <label className="text-xs font-semibold text-[#475569]">
            {isKo ? '대상 열' : 'Column 2'}
            <input
              type="text"
              maxLength={2}
              value={colB}
              onChange={(e) => setColB(e.target.value.toUpperCase())}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-sm"
            />
          </label>
          <label className="text-xs font-semibold text-[#475569]">
            {isKo ? '시작 행' : 'Start Row'}
            <input
              type="number"
              min={1}
              value={startRow}
              onChange={(e) => setStartRow(Number(e.target.value) || 2)}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm"
            />
          </label>
          <label className="text-xs font-semibold text-[#475569]">
            {isKo ? '끝 행' : 'End Row'}
            <input
              type="number"
              min={1}
              value={endRow}
              onChange={(e) => setEndRow(Number(e.target.value) || 100)}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm"
            />
          </label>
          <label className="text-xs font-semibold text-[#475569]">
            {isKo ? '기준 숫자' : 'Threshold'}
            <input
              type="text"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm"
            />
          </label>
          <label className="text-xs font-semibold text-[#475569]">
            {isKo ? '조건 문자' : 'Criteria Text'}
            <input
              type="text"
              value={criteriaText}
              onChange={(e) => setCriteriaText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm"
            />
          </label>
        </div>
      </div>

      {!result.matched ? (
        <div className="rounded-xl border border-[#F5D0A9] bg-[#FFF8F1] p-5 text-sm text-[#92400E]">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">{isKo ? result.excelNoteKo : result.excelNoteEn}</p>
              <p className="mt-1 text-xs">
                {isKo ? result.unsupportedReasonKo : result.unsupportedReasonEn}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border border-[#CBE9DC] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#247A59]">
              {isKo ? '추천 함수' : 'Recommended'}: {result.recommendedFn}
            </span>
            <button
              type="button"
              onClick={copyFormula}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#247A59] px-3.5 text-xs font-semibold text-white hover:bg-[#1D6348]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? ui.copied : ui.copy}</span>
            </button>
          </div>

          <pre className="overflow-x-auto rounded-xl bg-[#1E334A] p-4 font-mono text-sm text-[#ECFDF5]">
            {localizedFormula}
          </pre>

          <div className="space-y-1.5 text-sm text-[#334155]">
            <p className="text-xs font-bold text-[#475569]">
              {isKo ? '수식 구성 설명' : 'Formula Breakdown'}
            </p>
            {(isKo ? result.partsKo : result.partsEn).map((line) => (
              <p key={line} className="text-xs leading-relaxed">
                • {line}
              </p>
            ))}
          </div>

          <div className="rounded-lg bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#475569]">
            <span className="font-bold">{isKo ? '호환성 안내:' : 'Compatibility:'}</span>{' '}
            {isKo ? result.excelNoteKo : result.excelNoteEn}
          </div>

          {result.sampleHeaders.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[320px] border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F8FAFC] text-left">
                    {result.sampleHeaders.map((h) => (
                      <th key={h} className="border border-[#E2E8F0] px-3 py-2 font-bold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.sampleRows.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="border border-[#E2E8F0] px-3 py-1.5">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs font-semibold text-[#247A59]">
                {isKo ? '예시 결과' : 'Sample result'}: {result.sampleResult}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* =========================================================================
 * 3. Interactive Excel Practice Lab
 * ========================================================================= */
export function ExcelPracticeLabTool({locale}: {locale: GlobalLocaleCode}) {
  const isKo = locale === 'ko-KR';
  const ui = getExcelSuiteStrings(locale);

  const [datasetIdx, setDatasetIdx] = useState(0);
  const currentDs = PRACTICE_DATASETS[datasetIdx];

  const [headers, setHeaders] = useState<string[]>([...currentDs.headers]);
  const [rows, setRows] = useState<string[][]>(currentDs.rows.map((r) => [...r]));
  const [formulaInput, setFormulaInput] = useState(currentDs.challenges[0].formula);

  const loadDataset = (idx: number) => {
    const ds = PRACTICE_DATASETS[idx];
    setDatasetIdx(idx);
    setHeaders([...ds.headers]);
    setRows(ds.rows.map((r) => [...r]));
    setFormulaInput(ds.challenges[0].formula);
  };

  const fullGrid = useMemo(() => [headers, ...rows], [headers, rows]);
  const evalResult = useMemo(
    () => evaluateSafeExcelFormula(formulaInput, fullGrid),
    [formulaInput, fullGrid]
  );

  const updateCell = (rIdx: number, cIdx: number, val: string) => {
    setRows((prev) => prev.map((r, ri) => (ri === rIdx ? r.map((c, ci) => (ci === cIdx ? val : c)) : r)));
  };

  const addRow = () => {
    setRows((prev) => [...prev, new Array(headers.length).fill('')]);
  };
  const removeLastRow = () => {
    setRows((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };
  const addCol = () => {
    setHeaders((prev) => [...prev, `Col${prev.length + 1}`]);
    setRows((prev) => prev.map((r) => [...r, '']));
  };
  const removeLastCol = () => {
    if (headers.length <= 2) return;
    setHeaders((prev) => prev.slice(0, -1));
    setRows((prev) => prev.map((r) => r.slice(0, -1)));
  };

  const handleExportCsv = () => {
    const safeRows = applyFormulaSafetyToRows([headers, ...rows]);
    const csv = serializeCsvText(safeRows, ',', true);
    triggerDownload(csv, `infokit-practice-${currentDs.id}.csv`, 'text/csv;charset=utf-8;');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {PRACTICE_DATASETS.map((ds, idx) => (
          <button
            key={ds.id}
            type="button"
            onClick={() => loadDataset(idx)}
            className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold ${
              idx === datasetIdx
                ? 'border-[#247A59] bg-[#EAF6F1] text-[#1E5C43]'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
            }`}
          >
            {isKo ? ds.titleKo : ds.titleEn}
          </button>
        ))}
      </div>

      {/* Formula Bar */}
      <div className="rounded-xl border border-[#CBE9DC] bg-white p-4 space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <span className="shrink-0 font-mono text-xs font-bold text-[#247A59]">fx</span>
          <input
            type="text"
            value={formulaInput}
            onChange={(e) => setFormulaInput(e.target.value)}
            aria-label="Excel Formula"
            className="flex-1 rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm focus:border-[#247A59] focus:outline-none"
          />
          <div className="shrink-0 rounded-lg bg-[#EAF6F1] px-4 py-2 font-mono text-sm font-bold text-[#1E5C43]">
            = {evalResult.ok ? evalResult.display : evalResult.error ?? evalResult.display}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {currentDs.challenges.map((ch) => {
            const res = evaluateSafeExcelFormula(ch.formula, fullGrid);
            return (
              <button
                key={ch.formula}
                type="button"
                onClick={() => setFormulaInput(ch.formula)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs hover:border-[#247A59]"
              >
                <Play className="h-3 w-3 text-[#247A59]" />
                <span className="font-semibold text-[#334155]">
                  {isKo ? ch.labelKo : ch.labelEn}
                </span>
                <span className="font-mono text-xs text-[#247A59]">
                  ({res.ok ? res.display : 'err'})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={addRow} className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold">
          <Plus className="h-3.5 w-3.5" /> {isKo ? '행 추가' : 'Add Row'}
        </button>
        <button type="button" onClick={removeLastRow} className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold">
          <Trash2 className="h-3.5 w-3.5" /> {isKo ? '행 삭제' : 'Remove Row'}
        </button>
        <button type="button" onClick={addCol} className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold">
          <Plus className="h-3.5 w-3.5" /> {isKo ? '열 추가' : 'Add Col'}
        </button>
        <button type="button" onClick={removeLastCol} className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold">
          <Trash2 className="h-3.5 w-3.5" /> {isKo ? '열 삭제' : 'Remove Col'}
        </button>
        <button type="button" onClick={() => loadDataset(datasetIdx)} className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold">
          <RotateCcw className="h-3.5 w-3.5" /> {ui.reset}
        </button>
        <button type="button" onClick={handleExportCsv} className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#247A59] px-3 text-xs font-semibold text-white">
          <Download className="h-3.5 w-3.5" /> {ui.downloadCsv}
        </button>
      </div>

      {/* Editable Grid */}
      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
        <table className="w-full min-w-[520px] border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-[#F8FAFC]">
              <th className="w-10 border border-[#E2E8F0] px-2 py-2 text-center font-mono text-xs text-[#64748B]">
                #
              </th>
              {headers.map((h, ci) => (
                <th key={ci} className="border border-[#E2E8F0] px-2 py-2 text-left">
                  <div className="font-mono text-xs text-[#247A59]">
                    {indexToColLetters(ci)}1
                  </div>
                  <input
                    type="text"
                    value={h}
                    onChange={(e) =>
                      setHeaders((prev) => prev.map((x, i) => (i === ci ? e.target.value : x)))
                    }
                    className="mt-0.5 w-full bg-transparent font-bold text-[#1E334A] focus:outline-none"
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri}>
                <td className="border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1.5 text-center font-mono text-xs text-[#64748B]">
                  {ri + 2}
                </td>
                {row.map((cell, ci) => (
                  <td key={ci} className="border border-[#E2E8F0] p-0">
                    <input
                      type="text"
                      value={cell}
                      onChange={(e) => updateCell(ri, ci, e.target.value)}
                      className="w-full px-2.5 py-2 text-[#1E293B] focus:bg-[#EAF6F1]/40 focus:outline-none"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
