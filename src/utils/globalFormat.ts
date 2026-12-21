import {GLOBAL_COUNTRIES, type GlobalCountryCode} from '../config/globalCountries';

/**
 * Display-only currency formatting using native Intl.NumberFormat.
 * Never performs foreign-exchange conversion; caller passes amounts in the country's own currency.
 */
export function formatCountryCurrency(
  amount: number,
  countryCode: GlobalCountryCode,
  options?: {minimumFractionDigits?: number; maximumFractionDigits?: number}
): string {
  const country = GLOBAL_COUNTRIES[countryCode];
  const safe = Number.isFinite(amount) ? amount : 0;
  const maxFrac = options?.maximumFractionDigits ?? country.currency.decimals;
  const minFrac = options?.minimumFractionDigits ?? Math.min(country.currency.decimals, maxFrac);

  return new Intl.NumberFormat(country.intlLocale, {
    style: 'currency',
    currency: country.currency.code,
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
  }).format(safe);
}

export function formatCountryNumber(
  value: number,
  countryCode: GlobalCountryCode,
  maxFractionDigits = 2
): string {
  const country = GLOBAL_COUNTRIES[countryCode];
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(country.intlLocale, {
    maximumFractionDigits: maxFractionDigits,
  }).format(safe);
}

export function formatCountryPercent(
  percentValue: number,
  countryCode: GlobalCountryCode,
  maxFractionDigits = 2
): string {
  const country = GLOBAL_COUNTRIES[countryCode];
  const safe = Number.isFinite(percentValue) ? percentValue : 0;
  return `${new Intl.NumberFormat(country.intlLocale, {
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
 */
export function formatCountryDate(date: Date, countryCode: GlobalCountryCode): string {
  const yyyy = String(date.getFullYear());
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');

  switch (countryCode) {
    case 'us':
      return `${mm}/${dd}/${yyyy}`;
    case 'uk':
      return `${dd}/${mm}/${yyyy}`;
    case 'de':
      return `${dd}.${mm}.${yyyy}`;
    case 'jp':
      return `${yyyy}/${mm}/${dd}`;
    case 'kr':
    default:
      return `${yyyy}.${mm}.${dd}`;
  }
}

export function formatCountryClockSnapshot(
  date: Date,
  countryCode: GlobalCountryCode
): {
  fullDate: string;
  shortDate: string;
  timeText: string;
  isoTime: string;
} {
  const country = GLOBAL_COUNTRIES[countryCode];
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

  const weekdayLong = new Intl.DateTimeFormat(country.intlLocale, {weekday: 'long'}).format(date);
  const weekdayShort = new Intl.DateTimeFormat(country.intlLocale, {weekday: 'short'}).format(date);
  const numericDate = formatCountryDate(date, countryCode);

  const timeText = new Intl.DateTimeFormat(country.intlLocale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: countryCode === 'us',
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
