import type {Row} from 'write-excel-file/universal-single-thread';
import type {
  CsvDelimiterOption,
  CsvEncodingOption,
  ParsedSpreadsheetResult,
  ParsedSpreadsheetSheet,
} from '../types/stage3DocWork';

export const SPREADSHEET_LIMITS = {
  MAX_FILE_BYTES: 15 * 1024 * 1024, // 15MB
  MAX_PREVIEW_ROWS: 100,
  MAX_CELLS_EXPORT: 150_000,
};

export function decodeCsvBuffer(
  bytes: Uint8Array,
  encoding: CsvEncodingOption = 'auto'
): {text: string; detectedEncoding: string} {
  if (bytes.byteLength === 0) {
    throw new Error('빈 CSV 파일입니다.');
  }

  // Strip UTF-8 BOM if present
  const hasUtf8Bom =
    bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;

  if (encoding === 'utf-8') {
    const text = new TextDecoder('utf-8').decode(bytes).replace(/^\uFEFF/, '');
    return {text, detectedEncoding: hasUtf8Bom ? 'UTF-8 (BOM)' : 'UTF-8'};
  }

  if (encoding === 'euc-kr') {
    const text = new TextDecoder('euc-kr').decode(bytes);
    return {text, detectedEncoding: 'EUC-KR / CP949'};
  }

  // auto mode: strict UTF-8 first, fallback to EUC-KR if invalid UTF-8 sequences exist
  try {
    const strictDecoder = new TextDecoder('utf-8', {fatal: true});
    const text = strictDecoder.decode(bytes).replace(/^\uFEFF/, '');
    return {text, detectedEncoding: hasUtf8Bom ? 'UTF-8 (BOM)' : 'UTF-8'};
  } catch {
    const eucText = new TextDecoder('euc-kr').decode(bytes);
    return {text: eucText, detectedEncoding: 'EUC-KR (자동 감지)'};
  }
}

/** RFC 4180 호환 제로 의존성 CSV 파서 (따옴표 내부 구분자·줄바꿈·이중 따옴표 지원) */
export function parseCsvText(
  rawText: string,
  delimiter: CsvDelimiterOption = ','
): string[][] {
  const cleanText = rawText.replace(/^\uFEFF/, '');
  if (!cleanText.trim()) {
    return [];
  }

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i += 1) {
    const ch = cleanText[i];

    if (inQuotes) {
      if (ch === '"') {
        if (cleanText[i + 1] === '"') {
          currentField += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"' && currentField === '') {
      inQuotes = true;
      continue;
    }

    if (ch === delimiter) {
      currentRow.push(currentField);
      currentField = '';
      continue;
    }

    if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && cleanText[i + 1] === '\n') {
        i += 1;
      }
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      continue;
    }

    currentField += ch;
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  // Normalize trailing blank line at EOF
  if (rows.length > 0) {
    const last = rows[rows.length - 1];
    if (last.length === 1 && last[0] === '') {
      rows.pop();
    }
  }

  const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 0);
  return rows.map((row) => {
    if (row.length === maxCols) return row;
    return [...row, ...new Array(maxCols - row.length).fill('')];
  });
}

export function serializeCsvText(
  rows: string[][],
  delimiter: CsvDelimiterOption = ',',
  includeUtf8Bom = true
): string {
  const escapeCell = (val: string): string => {
    const needsQuote =
      val.includes(delimiter) ||
      val.includes('"') ||
      val.includes('\n') ||
      val.includes('\r');
    if (!needsQuote) return val;
    return `"${val.replace(/"/g, '""')}"`;
  };

  const lines = rows.map((row) => row.map((cell) => escapeCell(cell ?? '')).join(delimiter));
  const body = lines.join('\r\n');
  return includeUtf8Bom ? `\uFEFF${body}` : body;
}

function normalizeExcelCellValue(cell: unknown): string {
  if (cell === null || cell === undefined) return '';
  if (cell instanceof Date) {
    if (Number.isNaN(cell.getTime())) return '';
    const y = cell.getUTCFullYear();
    const m = String(cell.getUTCMonth() + 1).padStart(2, '0');
    const d = String(cell.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  if (typeof cell === 'boolean') return cell ? 'TRUE' : 'FALSE';
  return String(cell);
}

export async function parseXlsxBuffer(
  buffer: ArrayBuffer,
  fileName: string
): Promise<ParsedSpreadsheetResult> {
  if (buffer.byteLength === 0) {
    throw new Error('빈 엑셀(.xlsx) 파일입니다.');
  }
  if (buffer.byteLength > SPREADSHEET_LIMITS.MAX_FILE_BYTES) {
    throw new Error('파일 크기가 15MB를 초과합니다.');
  }

  const {default: readXlsxFile} = await import('read-excel-file/universal-single-thread');
  let rawSheets;
  try {
    rawSheets = await readXlsxFile(buffer);
  } catch {
    throw new Error(
      '엑셀(.xlsx) 파일을 읽을 수 없습니다. .xlsx 형식 파일인지, 암호화나 손상이 없는지 확인해 주세요.'
    );
  }

  if (!rawSheets || rawSheets.length === 0) {
    throw new Error('엑셀 파일에서 시트 데이터를 찾을 수 없습니다.');
  }

  const sheets: ParsedSpreadsheetSheet[] = rawSheets.map((sheet) => {
    const strRows = sheet.data.map((row) => row.map((cell) => normalizeExcelCellValue(cell)));
    const maxCols = strRows.reduce((m, r) => Math.max(m, r.length), 0);
    const normalizedRows = strRows.map((r) =>
      r.length === maxCols ? r : [...r, ...new Array(maxCols - r.length).fill('')]
    );
    return {
      name: sheet.sheet || 'Sheet1',
      rows: normalizedRows,
    };
  });

  return {
    sourceType: 'xlsx',
    fileName,
    byteSize: buffer.byteLength,
    detectedEncoding: 'XLSX (UTF-8 XML)',
    sheets,
  };
}

export function parseCsvBytesToResult(
  bytes: Uint8Array,
  fileName: string,
  delimiter: CsvDelimiterOption,
  encoding: CsvEncodingOption
): ParsedSpreadsheetResult {
  if (bytes.byteLength > SPREADSHEET_LIMITS.MAX_FILE_BYTES) {
    throw new Error('파일 크기가 15MB를 초과합니다.');
  }
  const {text, detectedEncoding} = decodeCsvBuffer(bytes, encoding);
  const rows = parseCsvText(text, delimiter);
  if (rows.length === 0) {
    throw new Error('CSV 파일에 표시할 데이터 행이 없습니다.');
  }
  return {
    sourceType: 'csv',
    fileName,
    byteSize: bytes.byteLength,
    detectedEncoding,
    sheets: [{name: 'CSV_Data', rows}],
  };
}

export async function buildXlsxArrayBuffer(
  rows: string[][],
  sheetName = 'Sheet1'
): Promise<ArrayBuffer> {
  if (rows.length === 0) {
    throw new Error('엑셀 파일로 변환할 데이터가 비어 있습니다.');
  }
  const totalCells = rows.reduce((sum, r) => sum + r.length, 0);
  if (totalCells > SPREADSHEET_LIMITS.MAX_CELLS_EXPORT) {
    throw new Error(
      `브라우저 안정성을 위해 총 셀 수 ${SPREADSHEET_LIMITS.MAX_CELLS_EXPORT.toLocaleString('ko-KR')}개 이하의 데이터만 변환할 수 있습니다.`
    );
  }

  const {default: writeXlsxFile} = await import('write-excel-file/universal-single-thread');
  const safeSheetName = sheetName.replace(/[\\/?*[\]:]/g, '_').slice(0, 31) || 'Sheet1';

  const sheetData: Row[] = rows.map((row) =>
    row.map((val) => ({
      value: val ?? '',
      type: String,
    }))
  );

  const output = writeXlsxFile(sheetData, {sheet: safeSheetName});
  return output.toArrayBuffer();
}
