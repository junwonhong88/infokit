export type GlobalCountryCode =
  | 'kr'
  | 'us'
  | 'uk'
  | 'de'
  | 'jp'
  | 'cn'
  | 'fr'
  | 'ca'
  | 'au'
  | 'in'
  | 'br'
  | 'es';

export type RegionalCountryCode = Exclude<GlobalCountryCode, 'kr'>;

/**
 * Independent language/locale registry separated from countries.
 * Structured so future markets (e.g., zh-TW, zh-HK, en-SG, fr-SN) can be added without refactoring.
 */
export type GlobalLocaleCode =
  | 'ko-KR'
  | 'en-US'
  | 'en-GB'
  | 'de-DE'
  | 'ja-JP'
  | 'zh-CN'
  | 'fr-FR'
  | 'en-CA'
  | 'fr-CA'
  | 'en-AU'
  | 'en-IN'
  | 'pt-BR'
  | 'es-ES';

export type GlobalCurrencyCode =
  | 'KRW'
  | 'USD'
  | 'GBP'
  | 'EUR'
  | 'JPY'
  | 'CNY'
  | 'CAD'
  | 'AUD'
  | 'INR'
  | 'BRL';

export type GlobalInfoPageId = 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer';

export interface GlobalLocaleMeta {
  code: GlobalLocaleCode;
  languageTag: string;
  scriptNote?: string;
  nativeLabel: string;
  shortLabel: string;
  htmlLang: string;
  hreflang: GlobalLocaleCode;
  intlLocale: string;
  ogLocale: string;
}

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
  languageDisplay: string;
  flag: string;
  homePath: string;
  canonicalHomeUrl: string;
  defaultLocale: GlobalLocaleCode;
  supportedLocales: GlobalLocaleCode[];
  localePaths: Partial<Record<GlobalLocaleCode, string>>;
  // Backwards-compatible convenience fields matching defaultLocale
  htmlLang: string;
  hreflang: GlobalLocaleCode;
  intlLocale: string;
  ogLocale: string;
  currency: {
    code: GlobalCurrencyCode;
    symbol: string;
    decimals: number;
  };
  dateFormatExample: string;
  defaultTimezone: string;
  temperatureUnit: 'C' | 'F';
  windUnit: 'km/h' | 'mph';
  weatherRegions: CountryWeatherRegion[];
  officialAgencies: OfficialAgencyLink[];
  hasRegionalToolsBuilt: boolean;
}

export const GLOBAL_SITE_ORIGIN = 'https://infokit.site';

export const GLOBAL_LOCALES: Record<GlobalLocaleCode, GlobalLocaleMeta> = {
  'ko-KR': {
    code: 'ko-KR',
    languageTag: 'ko',
    nativeLabel: '한국어',
    shortLabel: 'KO',
    htmlLang: 'ko',
    hreflang: 'ko-KR',
    intlLocale: 'ko-KR',
    ogLocale: 'ko_KR',
  },
  'en-US': {
    code: 'en-US',
    languageTag: 'en',
    scriptNote: 'US English',
    nativeLabel: 'English (US)',
    shortLabel: 'EN',
    htmlLang: 'en-US',
    hreflang: 'en-US',
    intlLocale: 'en-US',
    ogLocale: 'en_US',
  },
  'en-GB': {
    code: 'en-GB',
    languageTag: 'en',
    scriptNote: 'UK English',
    nativeLabel: 'English (UK)',
    shortLabel: 'EN',
    htmlLang: 'en-GB',
    hreflang: 'en-GB',
    intlLocale: 'en-GB',
    ogLocale: 'en_GB',
  },
  'de-DE': {
    code: 'de-DE',
    languageTag: 'de',
    nativeLabel: 'Deutsch',
    shortLabel: 'DE',
    htmlLang: 'de',
    hreflang: 'de-DE',
    intlLocale: 'de-DE',
    ogLocale: 'de_DE',
  },
  'ja-JP': {
    code: 'ja-JP',
    languageTag: 'ja',
    nativeLabel: '日本語',
    shortLabel: 'JA',
    htmlLang: 'ja',
    hreflang: 'ja-JP',
    intlLocale: 'ja-JP',
    ogLocale: 'ja_JP',
  },
  'zh-CN': {
    code: 'zh-CN',
    languageTag: 'zh',
    scriptNote: 'Simplified Chinese (Hans)',
    nativeLabel: '简体中文',
    shortLabel: 'ZH',
    htmlLang: 'zh-CN',
    hreflang: 'zh-CN',
    intlLocale: 'zh-CN',
    ogLocale: 'zh_CN',
  },
  'fr-FR': {
    code: 'fr-FR',
    languageTag: 'fr',
    nativeLabel: 'Français',
    shortLabel: 'FR',
    htmlLang: 'fr',
    hreflang: 'fr-FR',
    intlLocale: 'fr-FR',
    ogLocale: 'fr_FR',
  },
  'en-CA': {
    code: 'en-CA',
    languageTag: 'en',
    scriptNote: 'Canadian English',
    nativeLabel: 'English (CA)',
    shortLabel: 'EN',
    htmlLang: 'en-CA',
    hreflang: 'en-CA',
    intlLocale: 'en-CA',
    ogLocale: 'en_CA',
  },
  'fr-CA': {
    code: 'fr-CA',
    languageTag: 'fr',
    scriptNote: 'Canadian French',
    nativeLabel: 'Français (CA)',
    shortLabel: 'FR',
    htmlLang: 'fr-CA',
    hreflang: 'fr-CA',
    intlLocale: 'fr-CA',
    ogLocale: 'fr_CA',
  },
  'en-AU': {
    code: 'en-AU',
    languageTag: 'en',
    scriptNote: 'Australian English',
    nativeLabel: 'English (AU)',
    shortLabel: 'EN',
    htmlLang: 'en-AU',
    hreflang: 'en-AU',
    intlLocale: 'en-AU',
    ogLocale: 'en_AU',
  },
  'en-IN': {
    code: 'en-IN',
    languageTag: 'en',
    scriptNote: 'Indian English',
    nativeLabel: 'English (IN)',
    shortLabel: 'EN',
    htmlLang: 'en-IN',
    hreflang: 'en-IN',
    intlLocale: 'en-IN',
    ogLocale: 'en_IN',
  },
  'pt-BR': {
    code: 'pt-BR',
    languageTag: 'pt',
    scriptNote: 'Brazilian Portuguese',
    nativeLabel: 'Português (BR)',
    shortLabel: 'PT',
    htmlLang: 'pt-BR',
    hreflang: 'pt-BR',
    intlLocale: 'pt-BR',
    ogLocale: 'pt_BR',
  },
  'es-ES': {
    code: 'es-ES',
    languageTag: 'es',
    scriptNote: 'Castilian Spanish',
    nativeLabel: 'Español',
    shortLabel: 'ES',
    htmlLang: 'es-ES',
    hreflang: 'es-ES',
    intlLocale: 'es-ES',
    ogLocale: 'es_ES',
  },
};

export const GLOBAL_COUNTRY_ORDER: GlobalCountryCode[] = [
  'kr',
  'us',
  'uk',
  'de',
  'jp',
  'cn',
  'fr',
  'ca',
  'au',
  'in',
  'br',
  'es',
];

export const REGIONAL_COUNTRY_ORDER: RegionalCountryCode[] = [
  'us',
  'uk',
  'de',
  'jp',
  'cn',
  'fr',
  'ca',
  'au',
  'in',
  'br',
  'es',
];

export const GLOBAL_COUNTRIES: Record<GlobalCountryCode, GlobalCountryConfig> = {
  kr: {
    code: 'kr',
    nativeName: '대한민국',
    englishName: 'South Korea',
    languageDisplay: '한국어',
    flag: '🇰🇷',
    homePath: '/kr/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/kr/`,
    defaultLocale: 'ko-KR',
    supportedLocales: ['ko-KR'],
    localePaths: {'ko-KR': '/kr/'},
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
    hasRegionalToolsBuilt: true,
  },
  us: {
    code: 'us',
    nativeName: 'United States',
    englishName: 'United States',
    languageDisplay: 'English (US)',
    flag: '🇺🇸',
    homePath: '/us/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/us/`,
    defaultLocale: 'en-US',
    supportedLocales: ['en-US'],
    localePaths: {'en-US': '/us/'},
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
    hasRegionalToolsBuilt: true,
  },
  uk: {
    code: 'uk',
    nativeName: 'United Kingdom',
    englishName: 'United Kingdom',
    languageDisplay: 'English (UK)',
    flag: '🇬🇧',
    homePath: '/uk/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/uk/`,
    defaultLocale: 'en-GB',
    supportedLocales: ['en-GB'],
    localePaths: {'en-GB': '/uk/'},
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
    hasRegionalToolsBuilt: true,
  },
  de: {
    code: 'de',
    nativeName: 'Deutschland',
    englishName: 'Germany',
    languageDisplay: 'Deutsch',
    flag: '🇩🇪',
    homePath: '/de/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/de/`,
    defaultLocale: 'de-DE',
    supportedLocales: ['de-DE'],
    localePaths: {'de-DE': '/de/'},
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
    hasRegionalToolsBuilt: true,
  },
  jp: {
    code: 'jp',
    nativeName: '日本',
    englishName: 'Japan',
    languageDisplay: '日本語',
    flag: '🇯🇵',
    homePath: '/jp/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/jp/`,
    defaultLocale: 'ja-JP',
    supportedLocales: ['ja-JP'],
    localePaths: {'ja-JP': '/jp/'},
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
    hasRegionalToolsBuilt: true,
  },
  cn: {
    code: 'cn',
    nativeName: '中国',
    englishName: 'China',
    languageDisplay: '简体中文',
    flag: '🇨🇳',
    homePath: '/cn/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/cn/`,
    defaultLocale: 'zh-CN',
    supportedLocales: ['zh-CN'],
    localePaths: {'zh-CN': '/cn/'},
    htmlLang: 'zh-CN',
    hreflang: 'zh-CN',
    intlLocale: 'zh-CN',
    ogLocale: 'zh_CN',
    currency: {code: 'CNY', symbol: '¥', decimals: 2},
    dateFormatExample: 'YYYY-MM-DD',
    defaultTimezone: 'Asia/Shanghai',
    temperatureUnit: 'C',
    windUnit: 'km/h',
    weatherRegions: [
      {id: 'beijing', label: '北京', lat: 39.9042, lon: 116.4074},
      {id: 'shanghai', label: '上海', lat: 31.2304, lon: 121.4737},
      {id: 'shenzhen', label: '深圳', lat: 22.5431, lon: 114.0579},
      {id: 'guangzhou', label: '广州', lat: 23.1291, lon: 113.2644},
      {id: 'hangzhou', label: '杭州', lat: 30.2741, lon: 120.1551},
    ],
    officialAgencies: [
      {label: '国家税务总局', url: 'https://www.chinatax.gov.cn/'},
      {label: '人力资源和社会保障部', url: 'https://www.mohrss.gov.cn/'},
    ],
    hasRegionalToolsBuilt: false,
  },
  fr: {
    code: 'fr',
    nativeName: 'France',
    englishName: 'France',
    languageDisplay: 'Français',
    flag: '🇫🇷',
    homePath: '/fr/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/fr/`,
    defaultLocale: 'fr-FR',
    supportedLocales: ['fr-FR'],
    localePaths: {'fr-FR': '/fr/'},
    htmlLang: 'fr',
    hreflang: 'fr-FR',
    intlLocale: 'fr-FR',
    ogLocale: 'fr_FR',
    currency: {code: 'EUR', symbol: '€', decimals: 2},
    dateFormatExample: 'DD/MM/YYYY',
    defaultTimezone: 'Europe/Paris',
    temperatureUnit: 'C',
    windUnit: 'km/h',
    weatherRegions: [
      {id: 'paris', label: 'Paris', lat: 48.8566, lon: 2.3522},
      {id: 'lyon', label: 'Lyon', lat: 45.764, lon: 4.8357},
      {id: 'marseille', label: 'Marseille', lat: 43.2965, lon: 5.3698},
      {id: 'toulouse', label: 'Toulouse', lat: 43.6047, lon: 1.4442},
      {id: 'bordeaux', label: 'Bordeaux', lat: 44.8378, lon: -0.5792},
    ],
    officialAgencies: [
      {label: 'impots.gouv.fr', url: 'https://www.impots.gouv.fr/'},
      {label: 'Service-Public.fr', url: 'https://www.service-public.fr/'},
      {label: 'URSSAF', url: 'https://www.urssaf.fr/'},
    ],
    hasRegionalToolsBuilt: false,
  },
  ca: {
    code: 'ca',
    nativeName: 'Canada',
    englishName: 'Canada',
    languageDisplay: 'English / Français',
    flag: '🇨🇦',
    homePath: '/ca/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/ca/`,
    defaultLocale: 'en-CA',
    supportedLocales: ['en-CA', 'fr-CA'],
    localePaths: {'en-CA': '/ca/', 'fr-CA': '/ca/fr/'},
    htmlLang: 'en-CA',
    hreflang: 'en-CA',
    intlLocale: 'en-CA',
    ogLocale: 'en_CA',
    currency: {code: 'CAD', symbol: '$', decimals: 2},
    dateFormatExample: 'YYYY-MM-DD',
    defaultTimezone: 'America/Toronto',
    temperatureUnit: 'C',
    windUnit: 'km/h',
    weatherRegions: [
      {id: 'toronto', label: 'Toronto', lat: 43.6532, lon: -79.3832},
      {id: 'montreal', label: 'Montréal', lat: 45.5017, lon: -73.5673},
      {id: 'vancouver', label: 'Vancouver', lat: 49.2827, lon: -123.1207},
      {id: 'calgary', label: 'Calgary', lat: 51.0447, lon: -114.0719},
      {id: 'ottawa', label: 'Ottawa', lat: 45.4215, lon: -75.6972},
    ],
    officialAgencies: [
      {label: 'Canada Revenue Agency (CRA / ARC)', url: 'https://www.canada.ca/en/revenue-agency.html'},
      {label: 'Financial Consumer Agency of Canada', url: 'https://www.canada.ca/en/financial-consumer-agency.html'},
    ],
    hasRegionalToolsBuilt: false,
  },
  au: {
    code: 'au',
    nativeName: 'Australia',
    englishName: 'Australia',
    languageDisplay: 'English',
    flag: '🇦🇺',
    homePath: '/au/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/au/`,
    defaultLocale: 'en-AU',
    supportedLocales: ['en-AU'],
    localePaths: {'en-AU': '/au/'},
    htmlLang: 'en-AU',
    hreflang: 'en-AU',
    intlLocale: 'en-AU',
    ogLocale: 'en_AU',
    currency: {code: 'AUD', symbol: '$', decimals: 2},
    dateFormatExample: 'DD/MM/YYYY',
    defaultTimezone: 'Australia/Sydney',
    temperatureUnit: 'C',
    windUnit: 'km/h',
    weatherRegions: [
      {id: 'sydney', label: 'Sydney', lat: -33.8688, lon: 151.2093},
      {id: 'melbourne', label: 'Melbourne', lat: -37.8136, lon: 144.9631},
      {id: 'brisbane', label: 'Brisbane', lat: -27.4705, lon: 153.026},
      {id: 'perth', label: 'Perth', lat: -31.9505, lon: 115.8605},
      {id: 'adelaide', label: 'Adelaide', lat: -34.9285, lon: 138.6007},
    ],
    officialAgencies: [
      {label: 'Australian Taxation Office (ATO)', url: 'https://www.ato.gov.au/'},
      {label: 'Moneysmart (ASIC)', url: 'https://moneysmart.gov.au/'},
    ],
    hasRegionalToolsBuilt: false,
  },
  in: {
    code: 'in',
    nativeName: 'India',
    englishName: 'India',
    languageDisplay: 'English',
    flag: '🇮🇳',
    homePath: '/in/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/in/`,
    defaultLocale: 'en-IN',
    supportedLocales: ['en-IN'],
    localePaths: {'en-IN': '/in/'},
    htmlLang: 'en-IN',
    hreflang: 'en-IN',
    intlLocale: 'en-IN',
    ogLocale: 'en_IN',
    currency: {code: 'INR', symbol: '₹', decimals: 2},
    dateFormatExample: 'DD-MM-YYYY',
    defaultTimezone: 'Asia/Kolkata',
    temperatureUnit: 'C',
    windUnit: 'km/h',
    weatherRegions: [
      {id: 'mumbai', label: 'Mumbai', lat: 19.076, lon: 72.8777},
      {id: 'delhi', label: 'New Delhi', lat: 28.6139, lon: 77.209},
      {id: 'bengaluru', label: 'Bengaluru', lat: 12.9716, lon: 77.5946},
      {id: 'hyderabad', label: 'Hyderabad', lat: 17.385, lon: 78.4867},
      {id: 'chennai', label: 'Chennai', lat: 13.0827, lon: 80.2707},
    ],
    officialAgencies: [
      {label: 'Income Tax Department of India', url: 'https://www.incometax.gov.in/'},
      {label: 'GST Council Portal', url: 'https://www.gst.gov.in/'},
    ],
    hasRegionalToolsBuilt: false,
  },
  br: {
    code: 'br',
    nativeName: 'Brasil',
    englishName: 'Brazil',
    languageDisplay: 'Português',
    flag: '🇧🇷',
    homePath: '/br/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/br/`,
    defaultLocale: 'pt-BR',
    supportedLocales: ['pt-BR'],
    localePaths: {'pt-BR': '/br/'},
    htmlLang: 'pt-BR',
    hreflang: 'pt-BR',
    intlLocale: 'pt-BR',
    ogLocale: 'pt_BR',
    currency: {code: 'BRL', symbol: 'R$', decimals: 2},
    dateFormatExample: 'DD/MM/YYYY',
    defaultTimezone: 'America/Sao_Paulo',
    temperatureUnit: 'C',
    windUnit: 'km/h',
    weatherRegions: [
      {id: 'sao-paulo', label: 'São Paulo', lat: -23.5505, lon: -46.6333},
      {id: 'rio', label: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729},
      {id: 'brasilia', label: 'Brasília', lat: -15.7975, lon: -47.8919},
      {id: 'belo-horizonte', label: 'Belo Horizonte', lat: -19.9167, lon: -43.9345},
      {id: 'curitiba', label: 'Curitiba', lat: -25.4284, lon: -49.2733},
    ],
    officialAgencies: [
      {label: 'Receita Federal do Brasil', url: 'https://www.gov.br/receitafederal/'},
      {label: 'Banco Central do Brasil', url: 'https://www.bcb.gov.br/'},
    ],
    hasRegionalToolsBuilt: false,
  },
  es: {
    code: 'es',
    nativeName: 'España',
    englishName: 'Spain',
    languageDisplay: 'Español',
    flag: '🇪🇸',
    homePath: '/es/',
    canonicalHomeUrl: `${GLOBAL_SITE_ORIGIN}/es/`,
    defaultLocale: 'es-ES',
    supportedLocales: ['es-ES'],
    localePaths: {'es-ES': '/es/'},
    htmlLang: 'es-ES',
    hreflang: 'es-ES',
    intlLocale: 'es-ES',
    ogLocale: 'es_ES',
    currency: {code: 'EUR', symbol: '€', decimals: 2},
    dateFormatExample: 'DD/MM/YYYY',
    defaultTimezone: 'Europe/Madrid',
    temperatureUnit: 'C',
    windUnit: 'km/h',
    weatherRegions: [
      {id: 'madrid', label: 'Madrid', lat: 40.4168, lon: -3.7038},
      {id: 'barcelona', label: 'Barcelona', lat: 41.3874, lon: 2.1686},
      {id: 'valencia', label: 'Valencia', lat: 39.4699, lon: -0.3763},
      {id: 'seville', label: 'Sevilla', lat: 37.3891, lon: -5.9845},
      {id: 'bilbao', label: 'Bilbao', lat: 43.263, lon: -2.935},
    ],
    officialAgencies: [
      {label: 'Agencia Tributaria (AEAT)', url: 'https://sede.agenciatributaria.gob.es/'},
      {label: 'Seguridad Social', url: 'https://www.seg-social.es/'},
    ],
    hasRegionalToolsBuilt: false,
  },
};

export function isGlobalCountryCode(value: string): value is GlobalCountryCode {
  return value in GLOBAL_COUNTRIES;
}

export function isGlobalLocaleCode(value: string): value is GlobalLocaleCode {
  return value in GLOBAL_LOCALES;
}

export function getCountryConfig(code: GlobalCountryCode): GlobalCountryConfig {
  return GLOBAL_COUNTRIES[code];
}

export function getLocaleMeta(locale: GlobalLocaleCode): GlobalLocaleMeta {
  return GLOBAL_LOCALES[locale];
}

export function resolveLocaleForCountry(
  country: GlobalCountryCode,
  preferredLocale?: GlobalLocaleCode | null
): GlobalLocaleCode {
  const cfg = GLOBAL_COUNTRIES[country];
  if (preferredLocale && cfg.supportedLocales.includes(preferredLocale)) {
    return preferredLocale;
  }
  return cfg.defaultLocale;
}

export function getCountryHomePath(
  country: GlobalCountryCode,
  locale?: GlobalLocaleCode
): string {
  const cfg = GLOBAL_COUNTRIES[country];
  const resolved = resolveLocaleForCountry(country, locale);
  return cfg.localePaths[resolved] ?? cfg.homePath;
}

export function getGlobalInfoPath(
  code: RegionalCountryCode,
  pageId: GlobalInfoPageId,
  locale?: GlobalLocaleCode
): string {
  const base = getCountryHomePath(code, locale);
  return `${base}${pageId}/`;
}
