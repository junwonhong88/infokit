import {
  GLOBAL_COUNTRIES,
  getCountryHomePath,
  isGlobalCountryCode,
  isGlobalLocaleCode,
  resolveLocaleForCountry,
  type GlobalCountryCode,
  type GlobalLocaleCode,
} from '../config/globalCountries';
import {KOREAN_FIRST_MODE} from '../config/siteMode';

export const COUNTRY_PREF_STORAGE_KEY = 'infokit_country_pref_v1';
export const LOCALE_PREF_STORAGE_KEY = 'infokit_lang_pref_v1';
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
  CN: 'cn',
  FR: 'fr',
  CA: 'ca',
  AU: 'au',
  IN: 'in',
  BR: 'br',
  ES: 'es',
};

export interface GeoDetectionTarget {
  country: GlobalCountryCode;
  locale: GlobalLocaleCode;
  path: string;
}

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
  if (lower === 'asia/shanghai' || lower === 'asia/chongqing' || lower === 'asia/harbin' || lower === 'asia/urumqi') {
    return 'cn';
  }
  if (lower === 'asia/kolkata' || lower === 'asia/calcutta') return 'in';
  if (lower.startsWith('australia/')) return 'au';
  if (lower === 'europe/london' || lower === 'europe/belfast') return 'uk';
  if (lower === 'europe/paris') return 'fr';
  if (lower === 'europe/madrid' || lower === 'atlantic/canary') return 'es';
  if (
    lower === 'europe/berlin' ||
    lower === 'europe/busingen' ||
    lower === 'europe/vienna' ||
    lower === 'europe/zurich'
  ) {
    return 'de';
  }
  if (
    lower === 'america/sao_paulo' ||
    lower === 'america/fortaleza' ||
    lower === 'america/recife' ||
    lower === 'america/bahia' ||
    lower === 'america/manaus' ||
    lower === 'america/belem'
  ) {
    return 'br';
  }
  if (
    lower === 'america/toronto' ||
    lower === 'america/montreal' ||
    lower === 'america/vancouver' ||
    lower === 'america/edmonton' ||
    lower === 'america/winnipeg' ||
    lower === 'america/halifax' ||
    lower === 'america/st_johns' ||
    lower === 'america/regina'
  ) {
    return 'ca';
  }
  if (lower.startsWith('america/') || lower.startsWith('us/') || lower === 'pacific/honolulu') {
    return 'us';
  }
  return null;
}

export function detectLocaleAndCountryFromBrowserSignals(
  languages?: readonly string[],
  timeZone?: string
): {country: GlobalCountryCode; locale: GlobalLocaleCode} {
  const langs =
    languages ??
    (typeof navigator !== 'undefined'
      ? navigator.languages?.length
        ? navigator.languages
        : [navigator.language]
      : []);

  const tzCountry = mapTimezoneToCountry(timeZone);

  for (const rawLang of langs) {
    if (!rawLang) continue;
    const norm = rawLang.trim().toLowerCase();

    if (norm.startsWith('ko')) return {country: 'kr', locale: 'ko-KR'};
    if (norm.startsWith('ja')) return {country: 'jp', locale: 'ja-JP'};
    if (norm === 'zh-cn' || norm.startsWith('zh-hans') || norm === 'zh') {
      return {country: 'cn', locale: 'zh-CN'};
    }
    if (norm.startsWith('de')) return {country: 'de', locale: 'de-DE'};
    if (norm === 'fr-ca') return {country: 'ca', locale: 'fr-CA'};
    if (norm.startsWith('fr')) {
      if (tzCountry === 'ca') return {country: 'ca', locale: 'fr-CA'};
      return {country: 'fr', locale: 'fr-FR'};
    }
    if (norm === 'pt-br' || norm.startsWith('pt-br')) return {country: 'br', locale: 'pt-BR'};
    if (norm === 'es-es' || norm.startsWith('es-es')) return {country: 'es', locale: 'es-ES'};
    if (norm === 'en-gb') return {country: 'uk', locale: 'en-GB'};
    if (norm === 'en-ca') return {country: 'ca', locale: 'en-CA'};
    if (norm === 'en-au') return {country: 'au', locale: 'en-AU'};
    if (norm === 'en-in' || norm.startsWith('hi-in')) return {country: 'in', locale: 'en-IN'};
    if (norm === 'en-us') return {country: 'us', locale: 'en-US'};
    if (norm.startsWith('en')) {
      if (tzCountry === 'uk' || tzCountry === 'ca' || tzCountry === 'au' || tzCountry === 'in' || tzCountry === 'us') {
        return {country: tzCountry, locale: GLOBAL_COUNTRIES[tzCountry].defaultLocale};
      }
      return {country: 'us', locale: 'en-US'};
    }
  }

  if (tzCountry) {
    return {country: tzCountry, locale: GLOBAL_COUNTRIES[tzCountry].defaultLocale};
  }
  return {country: 'kr', locale: 'ko-KR'};
}

export function detectCountryFromBrowserSignals(
  languages?: readonly string[],
  timeZone?: string
): GlobalCountryCode {
  return detectLocaleAndCountryFromBrowserSignals(languages, timeZone).country;
}

export function loadSavedCountryPreference(): GlobalCountryCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(COUNTRY_PREF_STORAGE_KEY);
    if (val && isGlobalCountryCode(val)) {
      return val;
    }
  } catch {
    // ignore storage access issues
  }
  return null;
}

export function loadSavedLocalePreference(): GlobalLocaleCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(LOCALE_PREF_STORAGE_KEY);
    if (val && isGlobalLocaleCode(val)) {
      return val;
    }
  } catch {
    // ignore storage access issues
  }
  return null;
}

export function saveCountryPreference(
  country: GlobalCountryCode,
  locale?: GlobalLocaleCode
): void {
  if (typeof window === 'undefined') return;
  try {
    const resolvedLocale = resolveLocaleForCountry(country, locale);
    window.localStorage.setItem(COUNTRY_PREF_STORAGE_KEY, country);
    window.localStorage.setItem(LOCALE_PREF_STORAGE_KEY, resolvedLocale);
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
 * Requests only the 2-letter ISO country code, stores no IP address, and fails gracefully.
 */
export async function lookupCountryByIp(timeoutMs = 2500): Promise<GlobalCountryCode | null> {
  if (KOREAN_FIRST_MODE) return null;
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
 * Resolves the target country + locale ONLY on initial root `/` visit when:
 * - Visitor is not a search engine bot
 * - Auto-detection hasn't already run in this session (prevents redirect loops)
 * Priority:
 * 1. Explicit URL path (handled before calling this)
 * 2. Saved localStorage country & language preference
 * 3. Optional keyless HTTPS IP lookup (GeoJS, country code only)
 * 4. Browser language + timezone heuristic
 * 5. Default Korean ('kr' at `/`)
 */
export async function resolveInitialRootTarget(): Promise<GeoDetectionTarget | null> {
  if (KOREAN_FIRST_MODE) return null;
  if (typeof window === 'undefined') return null;
  if (isSearchBot()) return null;

  const savedCountry = loadSavedCountryPreference();
  const savedLocale = loadSavedLocalePreference();
  if (savedCountry) {
    markGeoCheckedThisSession();
    if (savedCountry === 'kr') return null;
    const resolvedLocale = resolveLocaleForCountry(savedCountry, savedLocale);
    return {
      country: savedCountry,
      locale: resolvedLocale,
      path: getCountryHomePath(savedCountry, resolvedLocale),
    };
  }

  if (hasCheckedGeoThisSession()) return null;
  markGeoCheckedThisSession();

  const browserSignal = detectLocaleAndCountryFromBrowserSignals();
  const ipCountry = await lookupCountryByIp(2500);

  if (ipCountry) {
    if (ipCountry === 'kr') return null;
    // If IP says Canada and browser prefers French, pick fr-CA cleanly
    const preferredForIp =
      ipCountry === 'ca' && browserSignal.locale === 'fr-CA' ? 'fr-CA' : undefined;
    const locale = resolveLocaleForCountry(ipCountry, preferredForIp);
    return {country: ipCountry, locale, path: getCountryHomePath(ipCountry, locale)};
  }

  if (browserSignal.country === 'kr') return null;
  return {
    country: browserSignal.country,
    locale: browserSignal.locale,
    path: getCountryHomePath(browserSignal.country, browserSignal.locale),
  };
}
