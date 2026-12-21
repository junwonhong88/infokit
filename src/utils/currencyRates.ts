/**
 * Live foreign-exchange rate service using Frankfurter API (open-source, keyless, ECB official reference rates).
 * Never presents hardcoded static rates as live data.
 */

export const FX_CACHE_STORAGE_KEY = 'infokit_fx_cache_v1';

export interface CurrencyMeta {
  code: string;
  name: string;
  symbol: string;
}

export const SUPPORTED_FX_CURRENCIES: CurrencyMeta[] = [
  {code: 'USD', name: 'US Dollar', symbol: '$'},
  {code: 'EUR', name: 'Euro', symbol: '€'},
  {code: 'GBP', name: 'British Pound', symbol: '£'},
  {code: 'JPY', name: 'Japanese Yen', symbol: '¥'},
  {code: 'KRW', name: 'South Korean Won', symbol: '₩'},
  {code: 'CNY', name: 'Chinese Yuan', symbol: '¥'},
  {code: 'CAD', name: 'Canadian Dollar', symbol: 'C$'},
  {code: 'AUD', name: 'Australian Dollar', symbol: 'A$'},
  {code: 'INR', name: 'Indian Rupee', symbol: '₹'},
  {code: 'BRL', name: 'Brazilian Real', symbol: 'R$'},
  {code: 'CHF', name: 'Swiss Franc', symbol: 'CHF'},
  {code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$'},
  {code: 'SGD', name: 'Singapore Dollar', symbol: 'S$'},
  {code: 'MXN', name: 'Mexican Peso', symbol: 'MX$'},
  {code: 'SEK', name: 'Swedish Krona', symbol: 'kr'},
  {code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$'},
];

export interface FxRatesSnapshot {
  base: string;
  date: string; // YYYY-MM-DD published by ECB via Frankfurter
  fetchedAtIso: string;
  sourceName: string;
  sourceUrl: string;
  rates: Record<string, number>;
  isCachedFallback?: boolean;
}

export function loadCachedFxSnapshot(base: string): FxRatesSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${FX_CACHE_STORAGE_KEY}_${base}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FxRatesSnapshot;
    if (parsed && parsed.base === base && parsed.rates && typeof parsed.date === 'string') {
      return {...parsed, isCachedFallback: true};
    }
  } catch {
    // ignore storage access issues
  }
  return null;
}

function saveCachedFxSnapshot(snapshot: FxRatesSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      `${FX_CACHE_STORAGE_KEY}_${snapshot.base}`,
      JSON.stringify({...snapshot, isCachedFallback: false})
    );
  } catch {
    // ignore quota issues
  }
}

export async function fetchLatestFxRates(base = 'USD', timeoutMs = 4500): Promise<{
  snapshot: FxRatesSnapshot | null;
  errorMessage: string | null;
}> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`https://api.frankfurter.app/latest?from=${encodeURIComponent(base)}`, {
      method: 'GET',
      signal: controller.signal,
      headers: {Accept: 'application/json'},
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      base: string;
      date: string;
      rates: Record<string, number>;
    };
    if (!json?.rates || typeof json.date !== 'string') {
      throw new Error('Malformed response');
    }
    const snapshot: FxRatesSnapshot = {
      base: json.base || base,
      date: json.date,
      fetchedAtIso: new Date().toISOString(),
      sourceName: 'Frankfurter (European Central Bank reference rates)',
      sourceUrl: 'https://www.frankfurter.app/',
      rates: {...json.rates, [base]: 1},
      isCachedFallback: false,
    };
    saveCachedFxSnapshot(snapshot);
    return {snapshot, errorMessage: null};
  } catch {
    const cached = loadCachedFxSnapshot(base);
    if (cached) {
      return {
        snapshot: cached,
        errorMessage:
          'Unable to reach the live exchange rate service right now. Showing the last saved ECB reference rates.',
      };
    }
    return {
      snapshot: null,
      errorMessage:
        'Live exchange rates could not be loaded (network or external API unavailable). No placeholder rates are shown.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}
