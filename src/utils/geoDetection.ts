import type {GlobalCountryCode} from '../config/globalCountries';

export const COUNTRY_PREF_STORAGE_KEY = 'infokit_country_pref_v1';
export const GEO_CHECK_SESSION_KEY = 'infokit_geo_checked_v1';

const BOT_USER_AGENT_REGEX =
  /bot|crawl|spider|slurp|yeti|daum|naver|bingpreview|google|baidu|yandex|duckduck|facebookexternalhit|twitterbot|linkedinbot|whatsapp|applebot|semrush|ahrefs|mj12bot/i;

const ISO_TO_COUNTRY_CODE: Record<string, GlobalCountryCode> = {
  KR: 'kr',
  US: 'us',
  GB: 'uk',
  UK: 'uk',
  DE: 'de',
  AT: 'de',
  CH: 'de',
  JP: 'jp',
};

export function isSearchBot(userAgent?: string): boolean {
  const ua = userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  if (!ua) return false;
  return BOT_USER_AGENT_REGEX.test(ua);
}

export function mapIsoCountryToSiteCountry(isoCode: string | null | undefined): GlobalCountryCode | null {
  if (!isoCode || typeof isoCode !== 'string') return null;
  const upper = isoCode.trim().toUpperCase();
  return ISO_TO_COUNTRY_CODE[upper] ?? null;
}

export function detectCountryFromBrowserSignals(
  languages?: readonly string[],
  timeZone?: string
): GlobalCountryCode {
  const langs =
    languages ??
    (typeof navigator !== 'undefined'
      ? navigator.languages?.length
        ? navigator.languages
        : [navigator.language]
      : []);

  for (const rawLang of langs) {
    if (!rawLang) continue;
    const norm = rawLang.trim().toLowerCase();
    if (norm.startsWith('ko')) return 'kr';
    if (norm.startsWith('ja')) return 'jp';
    if (norm.startsWith('de')) return 'de';
    if (norm === 'en-gb' || norm.startsWith('en-gb')) return 'uk';
    if (norm === 'en-us' || norm.startsWith('en-us')) return 'us';
    if (norm.startsWith('en')) {
      // Narrow generic English using timezone when available
      const tzCountry = mapTimezoneToCountry(timeZone);
      if (tzCountry === 'uk' || tzCountry === 'us') return tzCountry;
      return 'us';
    }
  }

  return mapTimezoneToCountry(timeZone) ?? 'kr';
}

export function mapTimezoneToCountry(timeZone?: string): GlobalCountryCode | null {
  const tz =
    timeZone ??
    (typeof Intl !== 'undefined'
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : '');
  if (!tz) return null;
  const lower = tz.toLowerCase();
  if (lower === 'asia/seoul') return 'kr';
  if (lower === 'asia/tokyo') return 'jp';
  if (lower === 'europe/london' || lower === 'europe/belfast') return 'uk';
  if (
    lower === 'europe/berlin' ||
    lower === 'europe/busingen' ||
    lower === 'europe/vienna' ||
    lower === 'europe/zurich'
  ) {
    return 'de';
  }
  if (lower.startsWith('america/') || lower.startsWith('us/') || lower === 'pacific/honolulu') {
    return 'us';
  }
  return null;
}

export function loadSavedCountryPreference(): GlobalCountryCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(COUNTRY_PREF_STORAGE_KEY);
    if (val === 'kr' || val === 'us' || val === 'uk' || val === 'de' || val === 'jp') {
      return val;
    }
  } catch {
    // ignore storage access issues
  }
  return null;
}

export function saveCountryPreference(country: GlobalCountryCode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COUNTRY_PREF_STORAGE_KEY, country);
    window.sessionStorage.setItem(GEO_CHECK_SESSION_KEY, '1');
  } catch {
    // ignore storage access issues
  }
}

export function hasCheckedGeoThisSession(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.sessionStorage.getItem(GEO_CHECK_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markGeoCheckedThisSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(GEO_CHECK_SESSION_KEY, '1');
  } catch {
    // ignore
  }
}

/**
 * Optional keyless client-side HTTPS country lookup for static hosting (GitHub Pages).
 * Requests only the 2-letter ISO country code, stores nothing on any server, and times out quickly.
 */
export async function lookupCountryByIp(timeoutMs = 2500): Promise<GlobalCountryCode | null> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return null;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch('https://get.geojs.io/v1/ip/country.json', {
      method: 'GET',
      signal: controller.signal,
      headers: {Accept: 'application/json'},
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as {country?: string};
    return mapIsoCountryToSiteCountry(payload.country);
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

/**
 * Resolves the target country ONLY for the initial visit to `/` when:
 * - Visitor is not a search engine bot
 * - Auto-detection hasn't already run in this session (prevents loops)
 * Priority:
 * 1. Explicit URL country path (handled before calling this)
 * 2. Saved localStorage preference
 * 3. IP country lookup (optional keyless HTTPS fallback)
 * 4. Browser language + timezone heuristic
 * 5. Default Korean ('kr')
 */
export async function resolveInitialRootCountry(): Promise<GlobalCountryCode | null> {
  if (typeof window === 'undefined') return null;
  if (isSearchBot()) return null;

  const saved = loadSavedCountryPreference();
  if (saved) {
    markGeoCheckedThisSession();
    return saved === 'kr' ? null : saved;
  }

  if (hasCheckedGeoThisSession()) return null;
  markGeoCheckedThisSession();

  const ipCountry = await lookupCountryByIp(2500);
  if (ipCountry) {
    return ipCountry === 'kr' ? null : ipCountry;
  }

  const browserCountry = detectCountryFromBrowserSignals();
  return browserCountry === 'kr' ? null : browserCountry;
}
