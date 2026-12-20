/**
 * 숫자 입력 문자열에서 숫자와 소수점만 남기고 파싱합니다.
 */
export function parseNumberInput(raw: string): number {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) return NaN;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : NaN;
}

/**
 * 정수 문자열 입력 시 천 단위 쉼표(,)를 적용해 반환합니다.
 */
export function formatIntegerInputWithCommas(
  raw: string,
  allowNegative = false
): string {
  const isNeg = allowNegative && raw.trim().startsWith('-');
  const digitsOnly = raw.replace(/[^\d]/g, '');
  if (!digitsOnly) return isNeg ? '-' : '';
  const num = Number(digitsOnly);
  if (!Number.isFinite(num)) return '';
  return `${isNeg ? '-' : ''}${num.toLocaleString('ko-KR')}`;
}

/**
 * 소수점을 허용하는 숫자 입력 시 정수부에 천 단위 쉼표(,)를 적용합니다.
 */
export function formatDecimalInputWithCommas(
  raw: string,
  allowNegative = false
): string {
  const isNeg = allowNegative && raw.trim().startsWith('-');
  const sanitized = raw.replace(/[^\d.]/g, '');
  if (!sanitized) return isNeg ? '-' : '';

  const parts = sanitized.split('.');
  const integerPart = parts[0] ? Number(parts[0]).toLocaleString('ko-KR') : '0';

  if (parts.length > 1) {
    const decimalPart = parts.slice(1).join('').slice(0, 2);
    return `${isNeg ? '-' : ''}${integerPart}.${decimalPart}`;
  }
  return `${isNeg ? '-' : ''}${integerPart}`;
}

/**
 * 숫자를 천 단위 쉼표가 포함된 문자열로 변환합니다.
 */
export function formatNumber(value: number, maxFractionDigits = 0): string {
  return value.toLocaleString('ko-KR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFractionDigits,
  });
}

/**
 * 금액을 "000,000원" 형식으로 반환합니다.
 */
export function formatWon(value: number): string {
  return `${Math.round(value).toLocaleString('ko-KR')}원`;
}
