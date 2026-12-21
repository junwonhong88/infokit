import {
  GLOBAL_COUNTRIES,
  GLOBAL_LOCALES,
  resolveLocaleForCountry,
  type GlobalCountryCode,
  type GlobalLocaleCode,
} from '../config/globalCountries';

/**
 * Display-only currency formatting using native Intl.NumberFormat.
 * Never performs foreign-exchange conversion; caller passes amounts in the country's own currency.
 */
export function formatCountryCurrency(
  amount: number,
  countryCode: GlobalCountryCode,
  options?: {
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
    locale?: GlobalLocaleCode;
  }
): string {
  const country = GLOBAL_COUNTRIES[countryCode];
  const resolvedLocale = resolveLocaleForCountry(countryCode, options?.locale);
  const intlLocale = GLOBAL_LOCALES[resolvedLocale].intlLocale;
  const safe = Number.isFinite(amount) ? amount : 0;
  const maxFrac = options?.maximumFractionDigits ?? country.currency.decimals;
  const minFrac = options?.minimumFractionDigits ?? Math.min(country.currency.decimals, maxFrac);

  return new Intl.NumberFormat(intlLocale, {
    style: 'currency',
    currency: country.currency.code,
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
  }).format(safe);
}

export function formatCountryNumber(
  value: number,
  countryCode: GlobalCountryCode,
  maxFractionDigits = 2,
  locale?: GlobalLocaleCode
): string {
  const resolvedLocale = resolveLocaleForCountry(countryCode, locale);
  const intlLocale = GLOBAL_LOCALES[resolvedLocale].intlLocale;
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: maxFractionDigits,
  }).format(safe);
}

export function formatCountryPercent(
  percentValue: number,
  countryCode: GlobalCountryCode,
  maxFractionDigits = 2,
  locale?: GlobalLocaleCode
): string {
  const resolvedLocale = resolveLocaleForCountry(countryCode, locale);
  const intlLocale = GLOBAL_LOCALES[resolvedLocale].intlLocale;
  const safe = Number.isFinite(percentValue) ? percentValue : 0;
  return `${new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: maxFractionDigits,
  }).format(safe)}%`;
}

/**
 * Formats a Date into each country's preferred numeric date format:
 * - KR: YYYY.MM.DD
 * - US: MM/DD/YYYY
 * - UK: DD/MM/YYYY
 * - DE: DD.MM.YYYY
 * - JP: YYYY/MM/DD
 * - CN: YYYY-MM-DD
 * - FR: DD/MM/YYYY
 * - CA: YYYY-MM-DD
 * - AU: DD/MM/YYYY
 * - IN: DD-MM-YYYY
 * - BR: DD/MM/YYYY
 * - ES: DD/MM/YYYY
 */
export function formatCountryDate(date: Date, countryCode: GlobalCountryCode): string {
  const yyyy = String(date.getFullYear());
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');

  switch (countryCode) {
    case 'us':
      return `${mm}/${dd}/${yyyy}`;
    case 'de':
      return `${dd}.${mm}.${yyyy}`;
    case 'jp':
      return `${yyyy}/${mm}/${dd}`;
    case 'cn':
    case 'ca':
      return `${yyyy}-${mm}-${dd}`;
    case 'in':
      return `${dd}-${mm}-${yyyy}`;
    case 'uk':
    case 'fr':
    case 'au':
    case 'br':
    case 'es':
      return `${dd}/${mm}/${yyyy}`;
    case 'kr':
    default:
      return `${yyyy}.${mm}.${dd}`;
  }
}

export function formatCountryClockSnapshot(
  date: Date,
  countryCode: GlobalCountryCode,
  locale?: GlobalLocaleCode
): {
  fullDate: string;
  shortDate: string;
  timeText: string;
  isoTime: string;
} {
  const resolvedLocale = resolveLocaleForCountry(countryCode, locale);
  const intlLocale = GLOBAL_LOCALES[resolvedLocale].intlLocale;
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');

  if (countryCode === 'kr') {
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'] as const;
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekday = weekdays[date.getDay()] ?? '일';
    return {
      fullDate: `${year}년 ${month}월 ${day}일 ${weekday}요일`,
      shortDate: `${month}월 ${day}일(${weekday})`,
      timeText: `${hh}:${min}`,
      isoTime: `${hh}:${min}`,
    };
  }

  const weekdayLong = new Intl.DateTimeFormat(intlLocale, {weekday: 'long'}).format(date);
  const weekdayShort = new Intl.DateTimeFormat(intlLocale, {weekday: 'short'}).format(date);
  const numericDate = formatCountryDate(date, countryCode);

  const use12Hour =
    countryCode === 'us' || countryCode === 'au' || countryCode === 'in';

  const timeText = new Intl.DateTimeFormat(intlLocale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: use12Hour,
  }).format(date);

  return {
    fullDate: `${weekdayLong}, ${numericDate}`,
    shortDate: `${weekdayShort}, ${numericDate}`,
    timeText,
    isoTime: `${hh}:${min}`,
  };
}

export function celsiusToFahrenheit(c: number): number {
  return Math.round(((c * 9) / 5 + 32) * 10) / 10;
}

export function formatTemperatureForCountry(
  tempC: number,
  countryCode: GlobalCountryCode
): string {
  if (GLOBAL_COUNTRIES[countryCode].temperatureUnit === 'F') {
    return `${celsiusToFahrenheit(tempC).toFixed(1)}°F`;
  }
  if (countryCode === 'kr') {
    return `${tempC.toFixed(1)}℃`;
  }
  return `${tempC.toFixed(1)}°C`;
}
