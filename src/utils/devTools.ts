
export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeSimilar: boolean;
  excludeChars: string;
}

export interface GeneratedPasswordResult {
  password: string;
  poolSize: number;
  entropyBits: number;
  strengthLabel: '매우 약함' | '보통' | '강함' | '매우 강함';
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?/';
const SIMILAR_CHARS = new Set(['0', 'O', 'o', '1', 'l', 'I', '|']);

/**
 * Cryptographically secure uniform random integer in [0, max) using rejection sampling
 * (avoids modulo bias completely).
 */
function secureRandomInt(max: number): number {
  if (max <= 0 || !Number.isInteger(max)) {
    throw new Error('유효한 범위가 아닙니다.');
  }
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj?.getRandomValues) {
    throw new Error('브라우저 암호화 난수(crypto.getRandomValues)를 사용할 수 없습니다.');
  }
  const range = 0x100000000;
  const limit = range - (range % max);
  const buf = new Uint32Array(1);
  let value = 0;
  do {
    cryptoObj.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
}

export function generateSecurePassword(options: PasswordOptions): GeneratedPasswordResult {
  const length = Math.max(4, Math.min(128, Math.round(options.length)));
  const excludedSet = new Set(options.excludeChars.split(''));

  const filterChars = (source: string): string =>
    source
      .split('')
      .filter((ch) => !excludedSet.has(ch) && (!options.excludeSimilar || !SIMILAR_CHARS.has(ch)))
      .join('');

  const buckets: string[] = [];
  if (options.uppercase) {
    const s = filterChars(UPPER);
    if (s.length > 0) buckets.push(s);
  }
  if (options.lowercase) {
    const s = filterChars(LOWER);
    if (s.length > 0) buckets.push(s);
  }
  if (options.numbers) {
    const s = filterChars(NUMBERS);
    if (s.length > 0) buckets.push(s);
  }
  if (options.symbols) {
    const s = filterChars(SYMBOLS);
    if (s.length > 0) buckets.push(s);
  }

  if (buckets.length === 0) {
    throw new Error('사용 가능한 문자 유형을 1가지 이상 선택해 주세요.');
  }

  const combinedPool = Array.from(new Set(buckets.join('').split(''))).join('');
  if (combinedPool.length === 0) {
    throw new Error('제외 문자를 제외한 사용 가능 문자가 없습니다.');
  }

  const chars: string[] = [];
  // Guarantee at least one character from each selected bucket when length permits
  for (let i = 0; i < Math.min(buckets.length, length); i++) {
    const bucket = buckets[i];
    chars.push(bucket[secureRandomInt(bucket.length)]);
  }
  while (chars.length < length) {
    chars.push(combinedPool[secureRandomInt(combinedPool.length)]);
  }

  // Fisher-Yates shuffle with CSPRNG
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  const password = chars.join('');
  const poolSize = combinedPool.length;
  const entropyBits = Math.round(password.length * Math.log2(Math.max(2, poolSize)) * 10) / 10;

  let strengthLabel: GeneratedPasswordResult['strengthLabel'] = '보통';
  if (entropyBits < 45) strengthLabel = '매우 약함';
  else if (entropyBits < 65) strengthLabel = '보통';
  else if (entropyBits < 90) strengthLabel = '강함';
  else strengthLabel = '매우 강함';

  return {
    password,
    poolSize,
    entropyBits,
    strengthLabel,
  };
}

export type DiffLineType = 'unchanged' | 'added' | 'removed';

export interface DiffLineItem {
  type: DiffLineType;
  text: string;
  leftLineNumber: number | null;
  rightLineNumber: number | null;
}

export interface TextDiffResult {
  lines: DiffLineItem[];
  addedCount: number;
  removedCount: number;
  unchangedCount: number;
}

/**
 * Computes line-by-line LCS diff for moderate text sizes safely in browser.
 */
export function computeLineDiff(
  originalText: string,
  modifiedText: string,
  options?: {ignoreCase?: boolean; trimTrailing?: boolean}
): TextDiffResult {
  const leftLines = originalText.replace(/\r\n/g, '\n').split('\n');
  const rightLines = modifiedText.replace(/\r\n/g, '\n').split('\n');

  const normalize = (line: string): string => {
    let out = options?.trimTrailing ? line.trimEnd() : line;
    if (options?.ignoreCase) out = out.toLowerCase();
    return out;
  };

  const n = leftLines.length;
  const m = rightLines.length;

  // Guard against huge quadratic DP matrices
  if (n * m > 900_000) {
    const fallbackLines: DiffLineItem[] = [];
    const maxLen = Math.max(n, m);
    let addedCount = 0;
    let removedCount = 0;
    let unchangedCount = 0;
    for (let i = 0; i < maxLen; i++) {
      const l = i < n ? leftLines[i] : undefined;
      const r = i < m ? rightLines[i] : undefined;
      if (l !== undefined && r !== undefined && normalize(l) === normalize(r)) {
        fallbackLines.push({type: 'unchanged', text: r, leftLineNumber: i + 1, rightLineNumber: i + 1});
        unchangedCount += 1;
      } else {
        if (l !== undefined) {
          fallbackLines.push({type: 'removed', text: l, leftLineNumber: i + 1, rightLineNumber: null});
          removedCount += 1;
        }
        if (r !== undefined) {
          fallbackLines.push({type: 'added', text: r, leftLineNumber: null, rightLineNumber: i + 1});
          addedCount += 1;
        }
      }
    }
    return {lines: fallbackLines, addedCount, removedCount, unchangedCount};
  }

  const dp: Uint32Array[] = Array.from({length: n + 1}, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    const normL = normalize(leftLines[i]);
    for (let j = m - 1; j >= 0; j--) {
      if (normL === normalize(rightLines[j])) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const resultLines: DiffLineItem[] = [];
  let i = 0;
  let j = 0;
  let addedCount = 0;
  let removedCount = 0;
  let unchangedCount = 0;

  while (i < n && j < m) {
    if (normalize(leftLines[i]) === normalize(rightLines[j])) {
      resultLines.push({
        type: 'unchanged',
        text: rightLines[j],
        leftLineNumber: i + 1,
        rightLineNumber: j + 1,
      });
      unchangedCount += 1;
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      resultLines.push({
        type: 'removed',
        text: leftLines[i],
        leftLineNumber: i + 1,
        rightLineNumber: null,
      });
      removedCount += 1;
      i += 1;
    } else {
      resultLines.push({
        type: 'added',
        text: rightLines[j],
        leftLineNumber: null,
        rightLineNumber: j + 1,
      });
      addedCount += 1;
      j += 1;
    }
  }

  while (i < n) {
    resultLines.push({
      type: 'removed',
      text: leftLines[i],
      leftLineNumber: i + 1,
      rightLineNumber: null,
    });
    removedCount += 1;
    i += 1;
  }

  while (j < m) {
    resultLines.push({
      type: 'added',
      text: rightLines[j],
      leftLineNumber: null,
      rightLineNumber: j + 1,
    });
    addedCount += 1;
    j += 1;
  }

  return {lines: resultLines, addedCount, removedCount, unchangedCount};
}

export interface JsonFormatResult {
  valid: boolean;
  formatted: string;
  minified: string;
  topLevelType: string;
  itemCount: number;
  lineCount: number;
  byteSize: number;
  errorMessage?: string;
  errorLine?: number;
  errorColumn?: number;
}

export function formatAndValidateJson(
  rawInput: string,
  indent: 2 | 4 | 'tab' = 2
): JsonFormatResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      formatted: '',
      minified: '',
      topLevelType: '없음',
      itemCount: 0,
      lineCount: 0,
      byteSize: 0,
      errorMessage: 'JSON 텍스트를 입력해 주세요.',
    };
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);
    const space = indent === 'tab' ? '\t' : indent;
    const formatted = JSON.stringify(parsed, null, space);
    const minified = JSON.stringify(parsed);

    let topLevelType: string = typeof parsed;
    let itemCount = 1;
    if (Array.isArray(parsed)) {
      topLevelType = 'Array';
      itemCount = parsed.length;
    } else if (parsed === null) {
      topLevelType = 'null';
    } else if (typeof parsed === 'object') {
      topLevelType = 'Object';
      itemCount = Object.keys(parsed as Record<string, unknown>).length;
    }

    return {
      valid: true,
      formatted,
      minified,
      topLevelType,
      itemCount,
      lineCount: formatted.split('\n').length,
      byteSize: new TextEncoder().encode(formatted).length,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : '유효하지 않은 JSON 형식입니다.';
    let errorLine: number | undefined;
    let errorColumn: number | undefined;

    const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
    if (lineColMatch) {
      errorLine = Number(lineColMatch[1]);
      errorColumn = Number(lineColMatch[2]);
    } else {
      const posMatch = message.match(/position\s+(\d+)/i);
      if (posMatch) {
        const pos = Math.min(trimmed.length, Number(posMatch[1]));
        const prefix = trimmed.slice(0, pos);
        const lines = prefix.split('\n');
        errorLine = lines.length;
        errorColumn = lines[lines.length - 1].length + 1;
      }
    }

    return {
      valid: false,
      formatted: '',
      minified: '',
      topLevelType: '오류',
      itemCount: 0,
      lineCount: 0,
      byteSize: new TextEncoder().encode(trimmed).length,
      errorMessage: message,
      errorLine,
      errorColumn,
    };
  }
}

export type UrlEncodeMode = 'component' | 'uri';
export type UrlCodecDirection = 'encode' | 'decode';

export interface UrlCodecResult {
  ok: boolean;
  output: string;
  inputBytes: number;
  outputBytes: number;
  errorMessage?: string;
}

export function transformUrlText(
  input: string,
  direction: UrlCodecDirection,
  mode: UrlEncodeMode
): UrlCodecResult {
  const inputBytes = new TextEncoder().encode(input).length;
  if (!input) {
    return {ok: true, output: '', inputBytes: 0, outputBytes: 0};
  }

  try {
    const output =
      direction === 'encode'
        ? mode === 'component'
          ? encodeURIComponent(input)
          : encodeURI(input)
        : mode === 'component'
          ? decodeURIComponent(input)
          : decodeURI(input);
    return {
      ok: true,
      output,
      inputBytes,
      outputBytes: new TextEncoder().encode(output).length,
    };
  } catch {
    return {
      ok: false,
      output: '',
      inputBytes,
      outputBytes: 0,
      errorMessage:
        '잘못된 퍼센트 인코딩(%XX) 문자열이 포함되어 있어 디코딩할 수 없습니다. 입력값을 확인해 주세요.',
    };
  }
}

export type QrErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export async function generateQrCodeDataUrl(params: {
  text: string;
  size: number;
  errorCorrectionLevel: QrErrorCorrectionLevel;
  darkColor?: string;
  lightColor?: string;
}): Promise<{dataUrl: string; svgString: string}> {
  const content = params.text.trim();
  if (!content) {
    throw new Error('QR코드로 변환할 텍스트나 URL을 입력해 주세요.');
  }
  const width = Math.max(128, Math.min(1024, Math.round(params.size)));
  const color = {
    dark: params.darkColor ?? '#1D2E42',
    light: params.lightColor ?? '#FFFFFF',
  };

  const QRCodeMod = await import('qrcode');
  const QRCode = QRCodeMod.default ?? QRCodeMod;

  const [dataUrl, svgString] = await Promise.all([
    QRCode.toDataURL(content, {
      width,
      margin: 2,
      errorCorrectionLevel: params.errorCorrectionLevel,
      color,
    }),
    QRCode.toString(content, {
      type: 'svg',
      width,
      margin: 2,
      errorCorrectionLevel: params.errorCorrectionLevel,
      color,
    }),
  ]);

  return {dataUrl, svgString};
}
