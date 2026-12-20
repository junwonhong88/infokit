export const INFOKIT_SITE_ORIGIN = 'https://infokit.site';

export interface ShareResultPayload {
  toolTitle: string;
  primaryLabel: string;
  primaryValue: string;
  summaryLines?: string[];
  pathname?: string;
}

/**
 * 민감한 입력값(급여·대출금·비밀번호·원문 텍스트 등)을 URL 쿼리스트링에 포함하지 않도록
 * 순수 경로(pathname)만 추출해 정규화된 공개 도구 URL을 반환합니다.
 */
export function buildCanonicalShareUrl(pathname?: string): string {
  const raw =
    pathname ??
    (typeof window !== 'undefined' ? window.location.pathname : '/') ??
    '/';
  const cleanPath = raw.split('?')[0].split('#')[0].trim() || '/';
  const normalized = cleanPath === '/' ? '/' : cleanPath.replace(/\/+$/, '');
  return `${INFOKIT_SITE_ORIGIN}${normalized.startsWith('/') ? normalized : `/${normalized}`}`;
}

export function buildDefaultShareMessage(payload: ShareResultPayload): string {
  const shareUrl = buildCanonicalShareUrl(payload.pathname);
  const lines: string[] = [
    `[infokit 인포킷 · ${payload.toolTitle}]`,
    `${payload.primaryLabel}: ${payload.primaryValue}`,
  ];

  if (payload.summaryLines && payload.summaryLines.length > 0) {
    for (const line of payload.summaryLines.slice(0, 4)) {
      if (line.trim()) {
        lines.push(`• ${line.trim()}`);
      }
    }
  }

  lines.push('');
  lines.push(`직접 계산하기: ${shareUrl}`);
  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    }
    return false;
  } catch {
    return false;
  }
}

export function canUseNativeWebShare(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
}

export async function triggerNativeShare(params: {
  title: string;
  text: string;
  url: string;
}): Promise<'shared' | 'aborted' | 'unavailable'> {
  if (!canUseNativeWebShare()) {
    return 'unavailable';
  }
  try {
    await navigator.share({
      title: params.title,
      text: params.text,
      url: params.url,
    });
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'aborted';
    }
    return 'unavailable';
  }
}
