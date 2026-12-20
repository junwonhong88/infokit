/**
 * 클라이언트 사이드 입력값·URL·텍스트 안전 검증 유틸리티
 * - 브라우저 DOM 직접 조작 없이 React 안전한 텍스트 바인딩과 결합해 사용합니다.
 */

const SAFE_EXTERNAL_PROTOCOLS = new Set(['https:', 'http:']);

/**
 * 외부 링크가 http: 또는 https: 인지 검증하여 javascript:/data:/vbscript: 스킴을 차단합니다.
 */
export function sanitizeExternalUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (!SAFE_EXTERNAL_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * 제어문자(\x00~\x1F, \x7F 등) 제거 및 길이 제한 (줄바꿈 허용 여부 선택 가능)
 */
export function sanitizePlainText(
  raw: string,
  maxLength: number,
  allowNewlines = false
): string {
  if (typeof raw !== 'string') return '';
  let cleaned = '';
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    const isLineBreak = code === 10 || code === 13;
    const isControl = (code >= 0 && code <= 31 && !(allowNewlines && isLineBreak)) || code === 127;
    if (!isControl) {
      cleaned += raw[i];
    }
  }
  return cleaned.slice(0, maxLength);
}

/**
 * 내부 경로 유효성 검사 (프로토콜 삽입, 역슬래시, 제어문자, 과도한 길이 차단)
 */
export function sanitizeInternalPath(rawPath: string): string {
  if (typeof rawPath !== 'string') return '/';
  const cleaned = sanitizePlainText(rawPath, 256, false).trim();
  if (!cleaned || !cleaned.startsWith('/') || cleaned.startsWith('//') || cleaned.includes('\\')) {
    return '/';
  }
  return cleaned.replace(/\/+$/, '') || '/';
}

/**
 * YYYY-MM-DD 형식의 실제 달력 날짜인지 검증 (연도 1900 ~ 2100 제한)
 */
export function isValidIsoDate(dateStr: string, minYear = 1900, maxYear = 2100): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  if (y < minYear || y > maxYear || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/**
 * 유한한 숫자 범위 검증
 */
export function isWithinNumberRange(value: number, min: number, max: number): boolean {
  return Number.isFinite(value) && value >= min && value <= max;
}
