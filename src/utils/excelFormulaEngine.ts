/**
 * Safe, zero-eval Excel/CSV engines:
 * - CSV formula-injection neutralization
 * - XLSX ZIP magic-byte validation
 * - Rule-based natural-language formula generator
 * - Safe spreadsheet formula evaluator (for Practice Lab)
 * - Strict type-aware column statistics & chart aggregation engine
 */

export interface SpreadsheetSecurityCheck {
  ok: boolean;
  error?: string;
}

/** Verify uploaded XLSX has a real ZIP/PK header (0x50 0x4B) to avoid renamed malicious files. */
export function verifyXlsxMagicBytes(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 4) return false;
  const view = new Uint8Array(buffer, 0, 4);
  return view[0] === 0x50 && view[1] === 0x4b && (view[2] === 0x03 || view[2] === 0x05 || view[2] === 0x07);
}

/** Neutralize spreadsheet formula injection when exporting untrusted cell values to CSV/TSV. */
export function neutralizeCsvFormulaCell(value: string): string {
  if (!value) return value;
  const first = value[0];
  if (first === '=' || first === '+' || first === '-' || first === '@' || first === '\t' || first === '\r') {
    return `'${value}`;
  }
  return value;
}

export function applyFormulaSafetyToRows(rows: string[][]): string[][] {
  return rows.map((row) => row.map((cell) => neutralizeCsvFormulaCell(cell ?? '')));
}

export type FormulaIntentId =
  | 'duplicate-check'
  | 'sum-threshold'
  | 'current-month-sum'
  | 'concat-fields'
  | 'conditional-count'
  | 'list-mismatch'
  | 'lookup-value'
  | 'if-pass-fail'
  | 'safe-divide'
  | 'percent-change';

export interface GeneratedFormulaResult {
  matched: boolean;
  intentId?: FormulaIntentId;
  recommendedFn: string;
  formula: string;
  partsKo: string[];
  partsEn: string[];
  excelNoteKo: string;
  excelNoteEn: string;
  sampleHeaders: string[];
  sampleRows: string[][];
  sampleResult: string;
  unsupportedReasonKo?: string;
  unsupportedReasonEn?: string;
}

export interface FormulaGeneratorParams {
  intentId?: FormulaIntentId;
  prompt?: string;
  colA?: string;
  colB?: string;
  startRow?: number;
  endRow?: number;
  threshold?: string;
  criteriaText?: string;
}

function cleanCol(raw: string | undefined, fallback: string): string {
  const cleaned = (raw ?? fallback).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
  return cleaned || fallback;
}

function detectIntentFromPrompt(prompt: string): FormulaIntentId | null {
  const q = prompt.trim().toLowerCase();
  if (!q) return null;
  if (/중복|duplicate|두 번|겹치/.test(q)) return 'duplicate-check';
  if (/불일치|없는 항목|다른 항목|mismatch|not in|missing|차이/.test(q)) return 'list-mismatch';
  if (/이번\s*달|이번달|당월|this month|current month/.test(q)) return 'current-month-sum';
  if (/결합|합치|붙이|이어|concat|combine|join|전화번호/.test(q)) return 'concat-fields';
  if (/개수|몇 개|카운트|count/.test(q)) return 'conditional-count';
  if (/찾아|불러|조회|매칭|lookup|vlookup|xlookup/.test(q)) return 'lookup-value';
  if (/나누|비율 오류|div\/0|divide|iferror/.test(q)) return 'safe-divide';
  if (/증감|성장률|percent change|growth|변화율/.test(q)) return 'percent-change';
  if (/합계|더하|총합|sum|total/.test(q)) return 'sum-threshold';
  if (/합격|불합격|이상.*이면|pass|fail|조건.*표시|if /.test(q)) return 'if-pass-fail';
  if (/이상|이하|금액|매출/.test(q)) return 'sum-threshold';
  return null;
}

export function generateExcelFormula(params: FormulaGeneratorParams): GeneratedFormulaResult {
  const resolvedIntent = params.intentId ?? detectIntentFromPrompt(params.prompt ?? '');
  const colA = cleanCol(params.colA, 'A');
  const colB = cleanCol(params.colB, 'B');
  const r1 = Math.max(1, Math.min(99999, Math.floor(params.startRow ?? 2)));
  const r2 = Math.max(r1, Math.min(99999, Math.floor(params.endRow ?? 100)));
  const thresholdNum = Number((params.threshold ?? '10000').replace(/,/g, ''));
  const safeThreshold = Number.isFinite(thresholdNum) ? String(thresholdNum) : '10000';
  const safeCriteria = (params.criteriaText ?? 'Active').replace(/"/g, '').trim() || 'Active';

  if (!resolvedIntent) {
    return {
      matched: false,
      recommendedFn: '—',
      formula: '',
      partsKo: [],
      partsEn: [],
      excelNoteKo: '지원되지 않는 자연어 패턴입니다. 검증되지 않은 수식을 추정해 표시하지 않습니다.',
      excelNoteEn: 'Request pattern is not recognized. Unverified formulas are not fabricated.',
      sampleHeaders: [],
      sampleRows: [],
      sampleResult: '',
      unsupportedReasonKo:
        '아래 대표 시나리오 중 하나를 선택하거나 “중복”, “합계”, “이번 달 매출”, “결합”, “개수”, “불일치”, “찾기”, “증감률” 같은 키워드를 포함해 입력해 보세요.',
      unsupportedReasonEn:
        'Select one of the preset scenarios or include keywords such as duplicate, sum, this month, combine, count, mismatch, lookup, or percent change.',
    };
  }

  switch (resolvedIntent) {
    case 'duplicate-check':
      return {
        matched: true,
        intentId: resolvedIntent,
        recommendedFn: 'COUNTIF + IF',
        formula: `=IF(COUNTIF($${colA}$${r1}:$${colA}$${r2}, ${colA}${r1})>1, "Duplicate", "Unique")`,
        partsKo: [
          `COUNTIF($${colA}$${r1}:$${colA}$${r2}, ${colA}${r1}): ${colA}열 전체에서 현재 행 값이 몇 번 나타나는지 셉니다.`,
          '>1: 2회 이상 등장하면 중복으로 판단합니다.',
          'IF(...): 결과에 따라 "Duplicate" 또는 "Unique"를 표시합니다.',
        ],
        partsEn: [
          `COUNTIF($${colA}$${r1}:$${colA}$${r2}, ${colA}${r1}): Counts occurrences of the current row value.`,
          '>1: Flags values appearing more than once.',
          'IF(...): Labels each row as "Duplicate" or "Unique".',
        ],
        excelNoteKo: '모든 Excel 버전 및 Google Sheets에서 동일하게 작동합니다.',
        excelNoteEn: 'Compatible with all versions of Excel and Google Sheets.',
        sampleHeaders: [colA, 'Check Result'],
        sampleRows: [
          ['Kim', 'Duplicate'],
          ['Lee', 'Unique'],
          ['Kim', 'Duplicate'],
        ],
        sampleResult: 'Kim → Duplicate (2 occurrences)',
      };
    case 'sum-threshold':
      return {
        matched: true,
        intentId: resolvedIntent,
        recommendedFn: 'SUMIF',
        formula: `=SUMIF(${colB}${r1}:${colB}${r2}, ">=${safeThreshold}")`,
        partsKo: [
          `${colB}${r1}:${colB}${r2}: 금액이 들어 있는 범위입니다.`,
          `">=${safeThreshold}": ${Number(safeThreshold).toLocaleString()} 이상인 값만 조건으로 필터링합니다.`,
        ],
        partsEn: [
          `${colB}${r1}:${colB}${r2}: Range containing numeric amounts.`,
          `">=${safeThreshold}": Includes only values greater than or equal to ${safeThreshold}.`,
        ],
        excelNoteKo: 'Excel·Google Sheets 공통 지원. 숫자가 텍스트로 저장된 경우 합계에서 제외됩니다.',
        excelNoteEn: 'Works in both Excel and Google Sheets. Text-formatted numbers are ignored.',
        sampleHeaders: [colA, colB],
        sampleRows: [
          ['Order 1', '8000'],
          ['Order 2', '15000'],
          ['Order 3', '22000'],
        ],
        sampleResult: Number(safeThreshold) <= 15000 ? '37,000' : '22,000',
      };
    case 'current-month-sum':
      return {
        matched: true,
        intentId: resolvedIntent,
        recommendedFn: 'SUMIFS + EOMONTH',
        formula: `=SUMIFS(${colB}${r1}:${colB}${r2}, ${colA}${r1}:${colA}${r2}, ">="&EOMONTH(TODAY(), -1)+1, ${colA}${r1}:${colA}${r2}, "<="&EOMONTH(TODAY(), 0))`,
        partsKo: [
          `EOMONTH(TODAY(), -1)+1: 이번 달 1일 날짜를 자동 계산합니다.`,
          `EOMONTH(TODAY(), 0): 이번 달 말일을 자동 계산합니다.`,
          `SUMIFS(...): 두 날짜 사이의 ${colB}열 매출만 합산합니다.`,
        ],
        partsEn: [
          'EOMONTH(TODAY(), -1)+1: First day of the current month.',
          'EOMONTH(TODAY(), 0): Last day of the current month.',
          `SUMIFS(...): Sums ${colB} values within the current month.`,
        ],
        excelNoteKo: '날짜 열이 실제 날짜 형식(YYYY-MM-DD)이어야 정확히 계산됩니다.',
        excelNoteEn: 'Date column must store real date values (not plain strings).',
        sampleHeaders: ['Date', 'Sales'],
        sampleRows: [
          ['2026-12-02', '120000'],
          ['2026-11-28', '85000'],
          ['2026-12-15', '210000'],
        ],
        sampleResult: '330,000 (current month only)',
      };
    case 'concat-fields':
      return {
        matched: true,
        intentId: resolvedIntent,
        recommendedFn: 'CONCAT',
        formula: `=CONCAT(${colA}${r1}, " / ", ${colB}${r1})`,
        partsKo: [
          `${colA}${r1}: 첫 번째 항목(예: 이름).`,
          '" / ": 사이에 넣을 구분 문자.',
          `${colB}${r1}: 두 번째 항목(예: 전화번호).`,
        ],
        partsEn: [
          `${colA}${r1}: First value (e.g., Name).`,
          '" / ": Separator text.',
          `${colB}${r1}: Second value (e.g., Phone).`,
        ],
        excelNoteKo: '구버전 Excel(2016 이하)에서는 CONCAT 대신 CONCATENATE 또는 & 연산자를 사용하세요.',
        excelNoteEn: 'In older Excel (2016 or earlier), use CONCATENATE or the & operator.',
        sampleHeaders: [colA, colB, 'Combined'],
        sampleRows: [
          ['Minho', '010-1234-5678', 'Minho / 010-1234-5678'],
        ],
        sampleResult: 'Minho / 010-1234-5678',
      };
    case 'conditional-count':
      return {
        matched: true,
        intentId: resolvedIntent,
        recommendedFn: 'COUNTIF',
        formula: `=COUNTIF(${colA}${r1}:${colA}${r2}, "${safeCriteria}")`,
        partsKo: [
          `${colA}${r1}:${colA}${r2}: 검사할 목록 범위.`,
          `"${safeCriteria}": 일치 여부를 셀 기준 값.`,
        ],
        partsEn: [
          `${colA}${r1}:${colA}${r2}: Range to scan.`,
          `"${safeCriteria}": Criteria string to count.`,
        ],
        excelNoteKo: '대소문자는 구분하지 않으며, 와일드카드(*, ?) 사용이 가능합니다.',
        excelNoteEn: 'Case-insensitive; supports wildcards (* and ?).',
        sampleHeaders: [colA],
        sampleRows: [[safeCriteria], ['Other'], [safeCriteria]],
        sampleResult: '2',
      };
    case 'list-mismatch':
      return {
        matched: true,
        intentId: resolvedIntent,
        recommendedFn: 'IF + COUNTIF',
        formula: `=IF(COUNTIF($${colB}$${r1}:$${colB}$${r2}, ${colA}${r1})=0, "Missing", "Matched")`,
        partsKo: [
          `COUNTIF($${colB}$${r1}:$${colB}$${r2}, ${colA}${r1}): ${colA}열 값이 ${colB}열에 몇 개 있는지 확인합니다.`,
          '=0: 0개면 비교 목록에 없는(불일치) 항목입니다.',
        ],
        partsEn: [
          `COUNTIF($${colB}$${r1}:$${colB}$${r2}, ${colA}${r1}): Searches for each ${colA} item inside ${colB}.`,
          '=0: Marks items missing from the reference list.',
        ],
        excelNoteKo: 'Excel 전 버전 및 Google Sheets 호환. 앞뒤 공백은 TRIM()으로 정리하는 것이 좋습니다.',
        excelNoteEn: 'Universal Excel/Sheets compatibility. Trim leading/trailing spaces first.',
        sampleHeaders: ['List A', 'List B', 'Status'],
        sampleRows: [
          ['SKU-101', 'SKU-101', 'Matched'],
          ['SKU-102', 'SKU-105', 'Missing'],
        ],
        sampleResult: 'SKU-102 → Missing',
      };
    case 'lookup-value':
      return {
        matched: true,
        intentId: resolvedIntent,
        recommendedFn: 'XLOOKUP',
        formula: `=XLOOKUP(${colA}${r1}, $${colA}$${r1}:$${colA}$${r2}, $${colB}$${r1}:$${colB}$${r2}, "Not Found")`,
        partsKo: [
          `${colA}${r1}: 찾을 기준 값(코드·이름).`,
          `$${colA}$${r1}:$${colA}$${r2}: 기준 값이 있는 열.`,
          `$${colB}$${r1}:$${colB}$${r2}: 가져올 결과가 있는 열.`,
          '"Not Found": 일치 항목이 없을 때 표시할 값.',
        ],
        partsEn: [
          `${colA}${r1}: Lookup key.`,
          `$${colA}$${r1}:$${colA}$${r2}: Column containing lookup keys.`,
          `$${colB}$${r1}:$${colB}$${r2}: Return value column.`,
          '"Not Found": Safe fallback value.',
        ],
        excelNoteKo: 'XLOOKUP은 Excel 365/2021+·Google Sheets 전용입니다. 구버전 Excel은 VLOOKUP/INDEX+MATCH를 사용하세요.',
        excelNoteEn: 'XLOOKUP requires Excel 365/2021+ or Google Sheets. Older Excel needs VLOOKUP or INDEX/MATCH.',
        sampleHeaders: ['Key', 'Value'],
        sampleRows: [['P-01', '15,000'], ['P-02', '24,000']],
        sampleResult: 'P-02 → 24,000',
      };
    case 'if-pass-fail':
      return {
        matched: true,
        intentId: resolvedIntent,
        recommendedFn: 'IF',
        formula: `=IF(${colB}${r1}>=${safeThreshold}, "Pass", "Fail")`,
        partsKo: [
          `${colB}${r1}>=${safeThreshold}: 기준값 이상인지 판단합니다.`,
          '"Pass" / "Fail": 참/거짓에 따라 결과 텍스트를 출력합니다.',
        ],
        partsEn: [
          `${colB}${r1}>=${safeThreshold}: Compares the cell against threshold.`,
          '"Pass" / "Fail": Output text based on result.',
        ],
        excelNoteKo: '모든 Excel 및 Google Sheets 버전에서 작동합니다.',
        excelNoteEn: 'Supported across all Excel and Google Sheets versions.',
        sampleHeaders: ['Name', 'Score', 'Result'],
        sampleRows: [['Minho', '82', 'Pass'], ['Sujin', '64', 'Fail']],
        sampleResult: `Threshold >= ${safeThreshold}`,
      };
    case 'safe-divide':
      return {
        matched: true,
        intentId: resolvedIntent,
        recommendedFn: 'IFERROR',
        formula: `=IFERROR(${colA}${r1}/${colB}${r1}, 0)`,
        partsKo: [
          `${colA}${r1}/${colB}${r1}: 나눗셈 수식.`,
          '0: 분모가 0이거나 빈 셀일 때 #DIV/0! 대신 0을 반환합니다.',
        ],
        partsEn: [
          `${colA}${r1}/${colB}${r1}: Division expression.`,
          '0: Fallback value when denominator is zero or empty.',
        ],
        excelNoteKo: '오류 숨김용으로 사용하되 실제 데이터 이상 여부도 함께 확인하세요.',
        excelNoteEn: 'Prevents #DIV/0! display errors across Excel & Sheets.',
        sampleHeaders: ['Numerator', 'Denominator', 'Safe Ratio'],
        sampleRows: [['100', '0', '0'], ['100', '4', '25']],
        sampleResult: '100 / 0 → 0',
      };
    case 'percent-change':
      return {
        matched: true,
        intentId: resolvedIntent,
        recommendedFn: 'IFERROR',
        formula: `=IFERROR((${colB}${r1}-${colA}${r1})/${colA}${r1}, 0)`,
        partsKo: [
          `(${colB}${r1}-${colA}${r1}): 현재 값에서 이전 값을 뺀 증감액.`,
          `/${colA}${r1}: 이전 값으로 나누어 증감률을 구합니다.`,
          '셀 서식을 백분율(%)로 지정해 확인하세요.',
        ],
        partsEn: [
          `(${colB}${r1}-${colA}${r1}): Change amount (New - Old).`,
          `/${colA}${r1}: Divides by Old value for ratio.`,
          'Format the result cell as Percentage (%).',
        ],
        excelNoteKo: 'Excel·Google Sheets 공통 지원.',
        excelNoteEn: 'Universal compatibility in Excel and Google Sheets.',
        sampleHeaders: ['Previous', 'Current', 'Change %'],
        sampleRows: [['100', '125', '25.0%']],
        sampleResult: '25.0%',
      };
  }
}

/* =========================================================================
 * Safe, zero-eval spreadsheet formula evaluator (for Practice Lab)
 * Supports: SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, COUNTBLANK, ROUND,
 *           ROUNDUP, ROUNDDOWN, LEN, CONCAT, IF, SUMIF, COUNTIF
 *           plus cell references (A1, B2), ranges (A1:A10), arithmetic.
 * ========================================================================= */

function colLettersToIndex(col: string): number {
  let idx = 0;
  for (let i = 0; i < col.length; i += 1) {
    idx = idx * 26 + (col.charCodeAt(i) - 64);
  }
  return idx - 1;
}

export function indexToColLetters(index: number): string {
  let n = index + 1;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

export function parseStrictNumeric(raw: string): number | null {
  const cleaned = (raw ?? '').replace(/[,\s₩$£€¥₹R]/g, '');
  if (!cleaned || cleaned === '-') return null;
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function getCellValue(grid: string[][], ref: string): string {
  const m = /^([A-Za-z]+)(\d+)$/.exec(ref.trim());
  if (!m) return '';
  const col = colLettersToIndex(m[1].toUpperCase());
  const row = parseInt(m[2], 10) - 1; // 1-based where row 1 is header row 0 in grid
  if (row < 0 || row >= grid.length || col < 0) return '';
  return grid[row][col] ?? '';
}

function expandRangeValues(grid: string[][], token: string): string[] {
  const clean = token.trim().replace(/\$/g, '');
  if (clean.includes(':')) {
    const [a, b] = clean.split(':');
    const ma = /^([A-Za-z]+)(\d+)$/.exec(a.trim());
    const mb = /^([A-Za-z]+)(\d+)$/.exec(b.trim());
    if (!ma || !mb) return [];
    const c1 = colLettersToIndex(ma[1].toUpperCase());
    const r1 = parseInt(ma[2], 10) - 1;
    const c2 = colLettersToIndex(mb[1].toUpperCase());
    const r2 = parseInt(mb[2], 10) - 1;
    const vals: string[] = [];
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r += 1) {
      for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c += 1) {
        vals.push(grid[r]?.[c] ?? '');
      }
    }
    return vals;
  }
  if (/^[A-Za-z]+\d+$/.test(clean)) {
    return [getCellValue(grid, clean)];
  }
  return [clean.replace(/^"|"$/g, '')];
}

function splitTopLevelArgs(argStr: string): string[] {
  const args: string[] = [];
  let cur = '';
  let depth = 0;
  let inQuotes = false;
  for (let i = 0; i < argStr.length; i += 1) {
    const ch = argStr[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      cur += ch;
    } else if (!inQuotes && ch === '(') {
      depth += 1;
      cur += ch;
    } else if (!inQuotes && ch === ')') {
      depth -= 1;
      cur += ch;
    } else if (!inQuotes && depth === 0 && (ch === ',' || ch === ';')) {
      args.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) args.push(cur.trim());
  return args;
}

function matchCriteria(cellVal: string, criteriaRaw: string): boolean {
  const criteria = criteriaRaw.trim().replace(/^"|"$/g, '');
  const cmpMatch = /^(>=|<=|<>|>|<|=)(.+)$/.exec(criteria);
  if (cmpMatch) {
    const op = cmpMatch[1];
    const targetNum = parseStrictNumeric(cmpMatch[2]);
    const cellNum = parseStrictNumeric(cellVal);
    if (targetNum !== null && cellNum !== null) {
      if (op === '>=') return cellNum >= targetNum;
      if (op === '<=') return cellNum <= targetNum;
      if (op === '>') return cellNum > targetNum;
      if (op === '<') return cellNum < targetNum;
      if (op === '=') return cellNum === targetNum;
      if (op === '<>') return cellNum !== targetNum;
    }
    if (op === '=') return cellVal.toLowerCase() === cmpMatch[2].toLowerCase();
    if (op === '<>') return cellVal.toLowerCase() !== cmpMatch[2].toLowerCase();
    return false;
  }
  return cellVal.trim().toLowerCase() === criteria.toLowerCase();
}

function evalSimpleArithmetic(expr: string, grid: string[][]): number | null {
  const cleaned = expr.replace(/\$/g, '').replace(/[A-Za-z]+\d+/g, (ref) => {
    const n = parseStrictNumeric(getCellValue(grid, ref));
    return n !== null ? String(n) : '0';
  });
  if (!/^[\d\s+\-*/().]+$/.test(cleaned)) return null;
  // Tiny safe recursive-descent parser (NO eval / NO Function)
  let pos = 0;
  const peek = () => {
    while (cleaned[pos] === ' ') pos += 1;
    return cleaned[pos];
  };
  const parseExpr = (): number => {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = cleaned[pos++];
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };
  const parseTerm = (): number => {
    let left = parseFactor();
    while (peek() === '*' || peek() === '/') {
      const op = cleaned[pos++];
      const right = parseFactor();
      if (op === '/') {
        if (right === 0) throw new Error('#DIV/0!');
        left /= right;
      } else {
        left *= right;
      }
    }
    return left;
  };
  const parseFactor = (): number => {
    const ch = peek();
    if (ch === '(') {
      pos += 1;
      const val = parseExpr();
      if (peek() !== ')') throw new Error('#ERROR!');
      pos += 1;
      return val;
    }
    if (ch === '-') {
      pos += 1;
      return -parseFactor();
    }
    const start = pos;
    while (/[\d.]/.test(cleaned[pos] ?? '')) pos += 1;
    const n = Number(cleaned.slice(start, pos));
    if (!Number.isFinite(n)) throw new Error('#VALUE!');
    return n;
  };
  try {
    const val = parseExpr();
    return Number.isFinite(val) ? val : null;
  } catch {
    return null;
  }
}

export function evaluateSafeExcelFormula(
  rawFormula: string,
  grid: string[][]
): {ok: boolean; display: string; numeric?: number; error?: string} {
  const input = rawFormula.trim();
  if (!input.startsWith('=')) {
    return {ok: false, display: '', error: 'Formula must start with ='};
  }
  const body = input.slice(1).trim();
  const fnMatch = /^([A-Za-z]+)\(([\s\S]*)\)$/.exec(body);

  if (!fnMatch) {
    const arith = evalSimpleArithmetic(body, grid);
    if (arith === null) {
      return {ok: false, display: '#ERROR!', error: 'Unsupported expression in practice lab'};
    }
    return {ok: true, display: formatCalcNum(arith), numeric: arith};
  }

  const fnName = fnMatch[1].toUpperCase();
  const args = splitTopLevelArgs(fnMatch[2]);

  const numericValues = (tokens: string[]) =>
    tokens
      .flatMap((t) => expandRangeValues(grid, t))
      .map((v) => parseStrictNumeric(v))
      .filter((n): n is number => n !== null);

  if (fnName === 'SUM') {
    const total = numericValues(args).reduce((s, n) => s + n, 0);
    return {ok: true, display: formatCalcNum(total), numeric: total};
  }
  if (fnName === 'AVERAGE') {
    const nums = numericValues(args);
    if (nums.length === 0) return {ok: false, display: '#DIV/0!', error: 'No numeric values'};
    const avg = nums.reduce((s, n) => s + n, 0) / nums.length;
    return {ok: true, display: formatCalcNum(avg), numeric: avg};
  }
  if (fnName === 'MIN') {
    const nums = numericValues(args);
    if (nums.length === 0) return {ok: true, display: '0', numeric: 0};
    const m = Math.min(...nums);
    return {ok: true, display: formatCalcNum(m), numeric: m};
  }
  if (fnName === 'MAX') {
    const nums = numericValues(args);
    if (nums.length === 0) return {ok: true, display: '0', numeric: 0};
    const m = Math.max(...nums);
    return {ok: true, display: formatCalcNum(m), numeric: m};
  }
  if (fnName === 'COUNT') {
    const count = numericValues(args).length;
    return {ok: true, display: String(count), numeric: count};
  }
  if (fnName === 'COUNTA') {
    const count = args
      .flatMap((t) => expandRangeValues(grid, t))
      .filter((v) => v.trim() !== '').length;
    return {ok: true, display: String(count), numeric: count};
  }
  if (fnName === 'COUNTBLANK') {
    const count = args
      .flatMap((t) => expandRangeValues(grid, t))
      .filter((v) => v.trim() === '').length;
    return {ok: true, display: String(count), numeric: count};
  }
  if (fnName === 'LEN') {
    const val = expandRangeValues(grid, args[0] ?? '')[0] ?? '';
    return {ok: true, display: String(val.length), numeric: val.length};
  }
  if (fnName === 'CONCAT') {
    const text = args.flatMap((t) => expandRangeValues(grid, t)).join('');
    return {ok: true, display: text};
  }
  if (fnName === 'ROUND' || fnName === 'ROUNDUP' || fnName === 'ROUNDDOWN') {
    const val = evalSimpleArithmetic(args[0] ?? '0', grid);
    const digits = parseStrictNumeric(args[1] ?? '0') ?? 0;
    if (val === null) return {ok: false, display: '#VALUE!', error: 'Invalid numeric argument'};
    const factor = Math.pow(10, digits);
    const res =
      fnName === 'ROUND'
        ? Math.round(val * factor) / factor
        : fnName === 'ROUNDUP'
          ? (val >= 0 ? Math.ceil(val * factor) : Math.floor(val * factor)) / factor
          : (val >= 0 ? Math.floor(val * factor) : Math.ceil(val * factor)) / factor;
    return {ok: true, display: formatCalcNum(res), numeric: res};
  }
  if (fnName === 'COUNTIF') {
    if (args.length < 2) return {ok: false, display: '#ERROR!', error: 'Requires 2 arguments'};
    const rangeVals = expandRangeValues(grid, args[0]);
    const count = rangeVals.filter((v) => matchCriteria(v, args[1])).length;
    return {ok: true, display: String(count), numeric: count};
  }
  if (fnName === 'SUMIF') {
    if (args.length < 2) return {ok: false, display: '#ERROR!', error: 'Requires range and criteria'};
    const condVals = expandRangeValues(grid, args[0]);
    const sumVals = args[2] ? expandRangeValues(grid, args[2]) : condVals;
    let total = 0;
    for (let i = 0; i < condVals.length; i += 1) {
      if (matchCriteria(condVals[i], args[1])) {
        const n = parseStrictNumeric(sumVals[i] ?? '');
        if (n !== null) total += n;
      }
    }
    return {ok: true, display: formatCalcNum(total), numeric: total};
  }
  if (fnName === 'IF') {
    if (args.length < 3) return {ok: false, display: '#ERROR!', error: 'Requires 3 arguments'};
    const cond = args[0];
    const m = /^(.+?)(>=|<=|<>|>|<|=)(.+)$/.exec(cond);
    let truth = false;
    if (m) {
      const lv = m[1].trim().replace(/\$/g, '');
      const rv = m[3].trim().replace(/\$/g, '').replace(/^"|"$/g, '');
      const lStr = /^[A-Za-z]+\d+$/.test(lv) ? getCellValue(grid, lv) : lv.replace(/^"|"$/g, '');
      const rStr = /^[A-Za-z]+\d+$/.test(rv) ? getCellValue(grid, rv) : rv;
      const ln = parseStrictNumeric(lStr);
      const rn = parseStrictNumeric(rStr);
      if (ln !== null && rn !== null) {
        if (m[2] === '>=') truth = ln >= rn;
        else if (m[2] === '<=') truth = ln <= rn;
        else if (m[2] === '>') truth = ln > rn;
        else if (m[2] === '<') truth = ln < rn;
        else if (m[2] === '=') truth = ln === rn;
        else if (m[2] === '<>') truth = ln !== rn;
      } else {
        if (m[2] === '=') truth = lStr.toLowerCase() === rStr.toLowerCase();
        else if (m[2] === '<>') truth = lStr.toLowerCase() !== rStr.toLowerCase();
      }
    }
    const chosen = (truth ? args[1] : args[2]).replace(/^"|"$/g, '');
    return {ok: true, display: chosen};
  }

  return {
    ok: false,
    display: '#NAME?',
    error: `Function ${fnName} is not supported in Practice Lab`,
  };
}

function formatCalcNum(n: number): string {
  const rounded = Math.round(n * 10000) / 10000;
  return Number.isInteger(rounded)
    ? rounded.toLocaleString('en-US')
    : rounded.toLocaleString('en-US', {maximumFractionDigits: 2});
}

/* =========================================================================
 * Strict type-aware column statistics & chart aggregation engine
 * ========================================================================= */

export type DetectedColumnType = 'number' | 'date' | 'text' | 'empty';

export interface ColumnAnalysis {
  index: number;
  name: string;
  type: DetectedColumnType;
  nonEmptyCount: number;
  emptyCount: number;
  uniqueCount: number;
  duplicateCount: number;
  numericStats?: {
    count: number;
    sum: number;
    mean: number;
    min: number;
    max: number;
    median: number;
  };
  topCategories: Array<{label: string; count: number}>;
  topValues: Array<{label: string; value: number}>;
  bottomValues: Array<{label: string; value: number}>;
  monthlySeries: Array<{month: string; sum: number; count: number}>;
}

export interface DatasetAnalysisSummary {
  totalRows: number;
  totalCols: number;
  totalCells: number;
  totalEmptyCells: number;
  duplicateRowCount: number;
  columns: ColumnAnalysis[];
}

function isDateLike(raw: string): boolean {
  const s = raw.trim();
  return /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(s);
}

export function analyzeDataset(headers: string[], dataRows: string[][]): DatasetAnalysisSummary {
  const totalRows = dataRows.length;
  const totalCols = headers.length;
  let totalEmptyCells = 0;

  const rowSigCounts = new Map<string, number>();
  for (const row of dataRows) {
    const sig = row.map((c) => (c ?? '').trim()).join('\u0001');
    rowSigCounts.set(sig, (rowSigCounts.get(sig) ?? 0) + 1);
  }
  let duplicateRowCount = 0;
  for (const count of rowSigCounts.values()) {
    if (count > 1) duplicateRowCount += count - 1;
  }

  const columns: ColumnAnalysis[] = headers.map((name, colIdx) => {
    const values = dataRows.map((r) => (r[colIdx] ?? '').trim());
    const nonEmpty = values.filter((v) => v !== '');
    const emptyCount = totalRows - nonEmpty.length;
    totalEmptyCells += emptyCount;

    const freq = new Map<string, number>();
    let numCount = 0;
    let dateCount = 0;
    const nums: number[] = [];

    for (const v of nonEmpty) {
      freq.set(v, (freq.get(v) ?? 0) + 1);
      const parsed = parseStrictNumeric(v);
      if (parsed !== null) {
        numCount += 1;
        nums.push(parsed);
      } else if (isDateLike(v)) {
        dateCount += 1;
      }
    }

    const type: DetectedColumnType =
      nonEmpty.length === 0
        ? 'empty'
        : numCount / nonEmpty.length >= 0.8
          ? 'number'
          : dateCount / nonEmpty.length >= 0.8
            ? 'date'
            : 'text';

    let duplicateCount = 0;
    for (const c of freq.values()) {
      if (c > 1) duplicateCount += c - 1;
    }

    let numericStats: ColumnAnalysis['numericStats'];
    let topValues: Array<{label: string; value: number}> = [];
    let bottomValues: Array<{label: string; value: number}> = [];

    if (type === 'number' && nums.length > 0) {
      const sorted = [...nums].sort((a, b) => a - b);
      const sum = sorted.reduce((acc, x) => acc + x, 0);
      const mid = Math.floor(sorted.length / 2);
      const median =
        sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
      numericStats = {
        count: sorted.length,
        sum,
        mean: sum / sorted.length,
        min: sorted[0],
        max: sorted[sorted.length - 1],
        median,
      };

      const labeled = dataRows
        .map((r, i) => ({
          label: (r[0] ?? '').trim() || `Row ${i + 1}`,
          value: parseStrictNumeric(r[colIdx] ?? ''),
        }))
        .filter((x): x is {label: string; value: number} => x.value !== null);
      topValues = [...labeled].sort((a, b) => b.value - a.value).slice(0, 5);
      bottomValues = [...labeled].sort((a, b) => a.value - b.value).slice(0, 5);
    }

    const topCategories = Array.from(freq.entries())
      .map(([label, count]) => ({label, count}))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const monthlySeriesMap = new Map<string, {sum: number; count: number}>();
    if (type === 'date') {
      for (const r of dataRows) {
        const d = (r[colIdx] ?? '').trim().replace(/[/.]/g, '-');
        if (!/^\d{4}-\d{1,2}/.test(d)) continue;
        const ym = d.slice(0, 7);
        const cur = monthlySeriesMap.get(ym) ?? {sum: 0, count: 0};
        cur.count += 1;
        monthlySeriesMap.set(ym, cur);
      }
    }
    const monthlySeries = Array.from(monthlySeriesMap.entries())
      .map(([month, v]) => ({month, sum: v.sum, count: v.count}))
      .sort((a, b) => a.month.localeCompare(b.month));

    return {
      index: colIdx,
      name: name || `Column ${colIdx + 1}`,
      type,
      nonEmptyCount: nonEmpty.length,
      emptyCount,
      uniqueCount: freq.size,
      duplicateCount,
      numericStats,
      topCategories,
      topValues,
      bottomValues,
      monthlySeries,
    };
  });

  return {
    totalRows,
    totalCols,
    totalCells: totalRows * totalCols,
    totalEmptyCells,
    duplicateRowCount,
    columns,
  };
}

/** Shared sessionStorage handoff key from CSV Editor -> Data Analyzer */
export const EXCEL_EDITOR_HANDOFF_KEY = 'infokit_excel_handoff_v1';
