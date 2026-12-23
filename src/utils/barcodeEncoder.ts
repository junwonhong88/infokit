/**
 * Pure TypeScript 1D barcode encoders (Code 128B & EAN-13) with strict validation.
 * Zero external dependencies, works identically in browser and Node tests.
 */

export interface BarcodeEncodedResult {
  ok: boolean;
  error?: string;
  format: 'CODE128' | 'EAN13';
  normalizedValue: string;
  /** Binary string where '1' = black bar module and '0' = white space module */
  pattern: string;
}

// Standard ISO/IEC 15417 Code 128 bar/space widths (indices 0..106)
const CODE128_PATTERNS: readonly string[] = [
  '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
  '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
  '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
  '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
  '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
  '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
  '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
  '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
  '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
  '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
  '114131','311141','411131','211412','211214','211232','2331112',
];

function widthsToBits(widths: string): string {
  let bits = '';
  for (let i = 0; i < widths.length; i++) {
    const count = Number(widths[i]);
    const ch = i % 2 === 0 ? '1' : '0';
    bits += ch.repeat(count);
  }
  return bits;
}

export function encodeCode128B(input: string): BarcodeEncodedResult {
  const value = input.trim();
  if (!value) {
    return {ok: false, error: 'Enter text to encode.', format: 'CODE128', normalizedValue: '', pattern: ''};
  }
  if (value.length > 64) {
    return {ok: false, error: 'Maximum length for Code 128B is 64 characters.', format: 'CODE128', normalizedValue: value, pattern: ''};
  }

  const codes: number[] = [104]; // START B
  let checksum = 104;

  for (let i = 0; i < value.length; i++) {
    const ascii = value.charCodeAt(i);
    if (ascii < 32 || ascii > 126) {
      return {
        ok: false,
        error: `Character "${value[i]}" is outside printable ASCII (32–126) supported by Code 128B.`,
        format: 'CODE128',
        normalizedValue: value,
        pattern: '',
      };
    }
    const sym = ascii - 32;
    codes.push(sym);
    checksum += sym * (i + 1);
  }

  codes.push(checksum % 103);
  codes.push(106); // STOP

  const pattern = codes.map((c) => widthsToBits(CODE128_PATTERNS[c])).join('');
  return {ok: true, format: 'CODE128', normalizedValue: value, pattern};
}

// EAN-13 digit encoding tables
const EAN_L = [
  '0001101','0011001','0010011','0111101','0100011',
  '0110001','0101111','0111011','0110111','0001011',
] as const;

const EAN_G = [
  '0100111','0110011','0011011','0100001','0011101',
  '0111001','0000101','0010001','0001001','0010111',
] as const;

const EAN_R = [
  '1110010','1100110','1101100','1000010','1011100',
  '1001110','1010000','1000100','1001000','1110100',
] as const;

const EAN_PARITY = [
  'LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG',
  'LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL',
] as const;

export function computeEan13CheckDigit(digits12: string): number {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const n = Number(digits12[i]);
    sum += i % 2 === 0 ? n : n * 3;
  }
  return (10 - (sum % 10)) % 10;
}

export function encodeEan13(input: string): BarcodeEncodedResult {
  const digits = input.replace(/\s+/g, '');
  if (!/^\d{12,13}$/.test(digits)) {
    return {
      ok: false,
      error: 'EAN-13 requires exactly 12 digits (auto check digit) or 13 valid digits.',
      format: 'EAN13',
      normalizedValue: digits,
      pattern: '',
    };
  }
  const base12 = digits.slice(0, 12);
  const expected = computeEan13CheckDigit(base12);
  if (digits.length === 13 && Number(digits[12]) !== expected) {
    return {
      ok: false,
      error: `Invalid EAN-13 check digit. Expected ${expected} for ${base12}.`,
      format: 'EAN13',
      normalizedValue: digits,
      pattern: '',
    };
  }
  const full13 = `${base12}${expected}`;
  const first = Number(full13[0]);
  const parity = EAN_PARITY[first];

  let pattern = '101'; // Left guard
  for (let i = 0; i < 6; i++) {
    const d = Number(full13[i + 1]);
    pattern += parity[i] === 'L' ? EAN_L[d] : EAN_G[d];
  }
  pattern += '01010'; // Center guard
  for (let i = 0; i < 6; i++) {
    const d = Number(full13[i + 7]);
    pattern += EAN_R[d];
  }
  pattern += '101'; // Right guard

  return {ok: true, format: 'EAN13', normalizedValue: full13, pattern};
}

export function buildBarcodeSvg(
  encoded: BarcodeEncodedResult,
  options: {height?: number; barWidth?: number; showLabel?: boolean; fg?: string; bg?: string} = {}
): string {
  const height = Math.max(40, Math.min(240, options.height ?? 90));
  const barWidth = Math.max(1, Math.min(5, options.barWidth ?? 2));
  const showLabel = options.showLabel ?? true;
  const fg = /^#[0-9A-Fa-f]{6}$/.test(options.fg ?? '') ? options.fg! : '#000000';
  const bg = /^#[0-9A-Fa-f]{6}$/.test(options.bg ?? '') ? options.bg! : '#FFFFFF';

  const quiet = 10;
  const totalModules = encoded.pattern.length + quiet * 2;
  const width = totalModules * barWidth;
  const labelHeight = showLabel ? 22 : 0;
  const totalH = height + 16 + labelHeight;

  const rects: string[] = [];
  let i = 0;
  while (i < encoded.pattern.length) {
    if (encoded.pattern[i] === '1') {
      let j = i;
      while (j < encoded.pattern.length && encoded.pattern[j] === '1') j++;
      const x = (quiet + i) * barWidth;
      const w = (j - i) * barWidth;
      rects.push(`<rect x="${x}" y="8" width="${w}" height="${height}" fill="${fg}"/>`);
      i = j;
    } else {
      i++;
    }
  }

  const safeLabel = encoded.normalizedValue
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const textNode = showLabel
    ? `<text x="${width / 2}" y="${height + 26}" text-anchor="middle" font-family="monospace" font-size="14" font-weight="600" fill="${fg}">${safeLabel}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${totalH}" viewBox="0 0 ${width} ${totalH}"><rect width="${width}" height="${totalH}" fill="${bg}"/>${rects.join('')}${textNode}</svg>`;
}
