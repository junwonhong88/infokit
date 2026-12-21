export type GlobalCountryCode = 'kr' | 'us' | 'uk' | 'de' | 'jp';

export type GlobalInfoPageId = 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer';

export interface CountryWeatherRegion {
  id: string;
  label: string;
  lat: number;
  lon: number;
}

export interface OfficialAgencyLink {
  label: string;
  url: string;
}

export interface GlobalCountryConfig {
  code: GlobalCountryCode;
  nativeName: string;
  englishName: string;
  languageName: string;
  flag: string;
  homePath: string;
  canonicalHomeUrl: string;
  htmlLang: string;
  hreflang: string;
  intlLocale: string;
  ogLocale: string;
  currency: {
    code: 'KRW' | 'USD' | 'GBP' | 'EUR' | 'JPY';
    symbol: string;
    decimals: number;
  };
  dateFormatExample: string;
  defaultTimezone: string;
  temperatureUnit: 'C' | 'F';
  windUnit: 'km/h' | 'mph';
  weatherRegions: CountryWeatherRegion[];
  officialAgencies: OfficialAgencyLink[];
}

export const GLOBAL_SITE_ORIGIN = 'https://infokit.site';

export const GLOBAL_COUNTRY_ORDER: GlobalCountryCode[] = ['kr', 'us', 'uk', 'de', 'jp'];

export const GLOBAL_COUNTRIES: Record<GlobalCountryCode, GlobalCountryConfig> = {
  kr: {
    code: 'kr',
    nativeName: '대한민국',
    englishName: 'South Korea',
    languageName: '한국어',
    flag: '🇰🇷',
    homePath: '/kr/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/kr/`,
    htmlLang: 'ko',
    hreflang: 'ko-KR',
    intlLocale: 'ko-KR',
    ogLocale: 'ko_KR',
    currency: {code: 'KRW', symbol: '₩', decimals: 0},
    dateFormatExample: 'YYYY.MM.DD',
    defaultTimezone: 'Asia/Seoul',
    temperatureUnit: 'C',
    windUnit: 'km/h',
    weatherRegions: [
      {id: 'seoul', label: '서울', lat: 37.5665, lon: 126.978},
      {id: 'incheon', label: '인천', lat: 37.4563, lon: 126.7052},
      {id: 'suwon', label: '수원', lat: 37.2636, lon: 127.0286},
      {id: 'busan', label: '부산', lat: 35.1796, lon: 129.0756},
      {id: 'daegu', label: '대구', lat: 35.8714, lon: 128.6014},
      {id: 'daejeon', label: '대전', lat: 36.3504, lon: 127.3845},
      {id: 'gwangju', label: '광주', lat: 35.1595, lon: 126.8526},
      {id: 'ulsan', label: '울산', lat: 35.5384, lon: 129.3114},
      {id: 'sejong', label: '세종', lat: 36.4801, lon: 127.289},
      {id: 'chuncheon', label: '춘천', lat: 37.8813, lon: 127.7298},
      {id: 'gangneung', label: '강릉', lat: 37.7519, lon: 128.8761},
      {id: 'cheongju', label: '청주', lat: 36.6424, lon: 127.489},
      {id: 'jeonju', label: '전주', lat: 35.8242, lon: 127.148},
      {id: 'changwon', label: '창원', lat: 35.228, lon: 128.6811},
      {id: 'jeju', label: '제주', lat: 33.4996, lon: 126.5312},
    ],
    officialAgencies: [
      {label: '국세청', url: 'https://www.nts.go.kr/'},
      {label: '고용노동부', url: 'https://www.moel.go.kr/'},
      {label: '국민연금공단', url: 'https://www.nps.or.kr/'},
    ],
  },
  us: {
    code: 'us',
    nativeName: 'United States',
    englishName: 'United States',
    languageName: 'English (US)',
    flag: '🇺🇸',
    homePath: '/us/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/us/`,
    htmlLang: 'en-US',
    hreflang: 'en-US',
    intlLocale: 'en-US',
    ogLocale: 'en_US',
    currency: {code: 'USD', symbol: '$', decimals: 2},
    dateFormatExample: 'MM/DD/YYYY',
    defaultTimezone: 'America/New_York',
    temperatureUnit: 'F',
    windUnit: 'mph',
    weatherRegions: [
      {id: 'new-york', label: 'New York', lat: 40.7128, lon: -74.006},
      {id: 'los-angeles', label: 'Los Angeles', lat: 34.0522, lon: -118.2437},
      {id: 'chicago', label: 'Chicago', lat: 41.8781, lon: -87.6298},
      {id: 'seattle', label: 'Seattle', lat: 47.6062, lon: -122.3321},
      {id: 'austin', label: 'Austin', lat: 30.2672, lon: -97.7431},
      {id: 'miami', label: 'Miami', lat: 25.7617, lon: -80.1918},
    ],
    officialAgencies: [
      {label: 'IRS (Internal Revenue Service)', url: 'https://www.irs.gov/'},
      {label: 'Social Security Administration', url: 'https://www.ssa.gov/'},
      {label: 'Consumer Financial Protection Bureau', url: 'https://www.consumerfinance.gov/'},
    ],
  },
  uk: {
    code: 'uk',
    nativeName: 'United Kingdom',
    englishName: 'United Kingdom',
    languageName: 'English (UK)',
    flag: '🇬🇧',
    homePath: '/uk/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/uk/`,
    htmlLang: 'en-GB',
    hreflang: 'en-GB',
    intlLocale: 'en-GB',
    ogLocale: 'en_GB',
    currency: {code: 'GBP', symbol: '£', decimals: 2},
    dateFormatExample: 'DD/MM/YYYY',
    defaultTimezone: 'Europe/London',
    temperatureUnit: 'C',
    windUnit: 'mph',
    weatherRegions: [
      {id: 'london', label: 'London', lat: 51.5072, lon: -0.1276},
      {id: 'manchester', label: 'Manchester', lat: 53.4808, lon: -2.2426},
      {id: 'birmingham', label: 'Birmingham', lat: 52.4862, lon: -1.8904},
      {id: 'edinburgh', label: 'Edinburgh', lat: 55.9533, lon: -3.1883},
      {id: 'bristol', label: 'Bristol', lat: 51.4545, lon: -2.5879},
    ],
    officialAgencies: [
      {label: 'GOV.UK Income Tax & VAT', url: 'https://www.gov.uk/browse/tax'},
      {label: 'HMRC (HM Revenue & Customs)', url: 'https://www.gov.uk/government/organisations/hm-revenue-customs'},
      {label: 'MoneyHelper UK', url: 'https://www.moneyhelper.org.uk/'},
    ],
  },
  de: {
    code: 'de',
    nativeName: 'Deutschland',
    englishName: 'Germany',
    languageName: 'Deutsch',
    flag: '🇩🇪',
    homePath: '/de/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/de/`,
    htmlLang: 'de',
    hreflang: 'de-DE',
    intlLocale: 'de-DE',
    ogLocale: 'de_DE',
    currency: {code: 'EUR', symbol: '€', decimals: 2},
    dateFormatExample: 'DD.MM.YYYY',
    defaultTimezone: 'Europe/Berlin',
    temperatureUnit: 'C',
    windUnit: 'km/h',
    weatherRegions: [
      {id: 'berlin', label: 'Berlin', lat: 52.52, lon: 13.405},
      {id: 'munich', label: 'München', lat: 48.1351, lon: 11.582},
      {id: 'hamburg', label: 'Hamburg', lat: 53.5511, lon: 9.9937},
      {id: 'frankfurt', label: 'Frankfurt am Main', lat: 50.1109, lon: 8.6821},
      {id: 'cologne', label: 'Köln', lat: 50.9375, lon: 6.9603},
    ],
    officialAgencies: [
      {label: 'Bundesministerium der Finanzen', url: 'https://www.bundesfinanzministerium.de/'},
      {label: 'BMF Lohn- und Einkommensteuerrechner', url: 'https://www.bmf-steuerrechner.de/'},
      {label: 'Deutsche Rentenversicherung', url: 'https://www.deutsche-rentenversicherung.de/'},
    ],
  },
  jp: {
    code: 'jp',
    nativeName: '日本',
    englishName: 'Japan',
    languageName: '日本語',
    flag: '🇯🇵',
    homePath: '/jp/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/jp/`,
    htmlLang: 'ja',
    hreflang: 'ja-JP',
    intlLocale: 'ja-JP',
    ogLocale: 'ja_JP',
    currency: {code: 'JPY', symbol: '¥', decimals: 0},
    dateFormatExample: 'YYYY/MM/DD',
    defaultTimezone: 'Asia/Tokyo',
    temperatureUnit: 'C',
    windUnit: 'km/h',
    weatherRegions: [
      {id: 'tokyo', label: '東京', lat: 35.6762, lon: 139.6503},
      {id: 'osaka', label: '大阪', lat: 34.6937, lon: 135.5023},
      {id: 'yokohama', label: '横浜', lat: 35.4437, lon: 139.638},
      {id: 'nagoya', label: '名古屋', lat: 35.1815, lon: 136.9066},
      {id: 'fukuoka', label: '福岡', lat: 33.5902, lon: 130.4017},
      {id: 'sapporo', label: '札幌', lat: 43.0618, lon: 141.3545},
    ],
    officialAgencies: [
      {label: '国税庁 (NTA)', url: 'https://www.nta.go.jp/'},
      {label: '日本年金機構', url: 'https://www.nenkin.go.jp/'},
      {label: '厚生労働省', url: 'https://www.mhlw.go.jp/'},
    ],
  },
};

export function isGlobalCountryCode(value: string): value is GlobalCountryCode {
  return value in GLOBAL_COUNTRIES;
}

export function getCountryConfig(code: GlobalCountryCode): GlobalCountryConfig {
  return GLOBAL_COUNTRIES[code];
}

export function getGlobalInfoPath(code: Exclude<GlobalCountryCode, 'kr'>, pageId: GlobalInfoPageId): string {
  return `/${code}/${pageId}/`;
}
