import {
  resolveLocaleForCountry,
  type GlobalCountryCode,
  type GlobalInfoPageId,
  type GlobalLocaleCode,
} from './globalCountries';
import {EXTRA_TRANSLATIONS} from './globalTranslationsExtra';
import type {WeatherVisualType} from '../utils/weatherWidget';

export type GlobalToolCategoryKey = 'tax-salary' | 'vat-sales' | 'mortgage-loan' | 'everyday';

export interface GlobalUiDictionary {
  brandSubtitle: string;
  switcherAriaLabel: string;
  switcherTitle: string;
  currentRegionLabel: string;
  nav: {
    home: string;
    calculators: string;
    planned: string;
    about: string;
    contact: string;
    openMenu: string;
    closeMenu: string;
    mainMenuLabel: string;
    mobileMenuLabel: string;
  };
  hero: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchLabel: string;
    clearSearch: string;
    noResults: string;
    viewAllTools: string;
  };
  sections: {
    categories: string;
    availableTools: string;
    plannedTools: string;
    plannedNotice: string;
    recentTools: string;
    clearRecent: string;
    officialResources: string;
    availableBadge: string;
    comingSoonBadge: string;
    openCalculator: string;
    viewDetails: string;
    allRegionsLink: string;
  };
  categories: Record<GlobalToolCategoryKey, {label: string; description: string}>;
  weather: {
    sectionAria: string;
    checkingTime: string;
    loading: string;
    error: string;
    humidityLabel: string;
    staleLabel: string;
    selectLabel: string;
    currentLocation: string;
    geoButtonLabel: string;
    refreshLabel: string;
    geoUnsupported: string;
    geoDenied: string;
    conditions: {
      clear: string;
      mostlyClear: string;
      partlyCloudy: string;
      cloudy: string;
      fog: string;
      drizzle: string;
      rain: string;
      shower: string;
      snow: string;
      thunder: string;
      overcast: string;
    };
  };
  toolPage: {
    backToHome: string;
    referenceYearLabel: string;
    currencyLabel: string;
    formulaTitle: string;
    scopeTitle: string;
    faqTitle: string;
    officialLinksTitle: string;
    relatedToolsTitle: string;
    copyResult: string;
    copied: string;
    printPdf: string;
    reset: string;
    validationError: string;
    comingSoonTitle: string;
    comingSoonBody: string;
    comingSoonInputsTitle: string;
    disclaimerNote: string;
    resultHeading: string;
    invalidInput: string;
  };
  footer: {
    description: string;
    linksAria: string;
    disclaimer: string;
    copyright: string;
    links: Record<GlobalInfoPageId, string>;
    homeLink: string;
    koreaEditionLink: string;
  };
  infoPages: Record<
    GlobalInfoPageId,
    {
      title: string;
      seoTitle: string;
      seoDescription: string;
      lead: string;
      sections: Array<{heading: string; paragraphs: string[]}>;
    }
  >;
}

export function describeWmoWeatherForCountry(
  code: number,
  isDay: boolean,
  countryCode: GlobalCountryCode,
  locale?: GlobalLocaleCode
): {label: string; visual: WeatherVisualType} {
  const c = getUiDictionary(countryCode, locale).weather.conditions;
  if (code === 0) return {label: c.clear, visual: isDay ? 'clear-day' : 'clear-night'};
  if (code === 1) return {label: c.mostlyClear, visual: isDay ? 'clear-day' : 'clear-night'};
  if (code === 2) return {label: c.partlyCloudy, visual: 'partly-cloudy'};
  if (code === 3) return {label: c.cloudy, visual: 'cloudy'};
  if (code === 45 || code === 48) return {label: c.fog, visual: 'fog'};
  if (code >= 51 && code <= 57) return {label: c.drizzle, visual: 'drizzle'};
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return {label: code >= 80 ? c.shower : c.rain, visual: 'rain'};
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {label: c.snow, visual: 'snow'};
  }
  if (code >= 95) return {label: c.thunder, visual: 'thunder'};
  return {label: c.overcast, visual: 'cloudy'};
}

const CORE_COUNTRY_TRANSLATIONS: Record<
  Extract<GlobalCountryCode, 'kr' | 'us' | 'uk' | 'de' | 'jp'>,
  GlobalUiDictionary
> = {
  kr: {
    brandSubtitle: '인포킷',
    switcherAriaLabel: '국가 및 언어 선택',
    switcherTitle: '국가 · 언어',
    currentRegionLabel: '현재 지역',
    nav: {
      home: '홈',
      calculators: '전체 도구',
      planned: '국가별 도구',
      about: '소개',
      contact: '문의하기',
      openMenu: '메뉴 열기',
      closeMenu: '메뉴 닫기',
      mainMenuLabel: '주 메뉴',
      mobileMenuLabel: '모바일 주 메뉴',
    },
    hero: {
      title: '필요한 도구를, 더 간편하게.',
      subtitle: '생활 속 계산과 유용한 도구를 회원가입 없이 브라우저에서 바로 이용하세요.',
      searchPlaceholder: '4대보험, 월급 실수령액, 더치페이, 이미지 압축 검색',
      searchLabel: '계산기 검색',
      clearSearch: '검색어 지우기',
      noResults: '일치하는 도구를 찾지 못했습니다.',
      viewAllTools: '전체 도구 보기',
    },
    sections: {
      categories: '카테고리별 도구',
      availableTools: '바로 사용 가능한 계산기',
      plannedTools: '준비 중인 도구',
      plannedNotice: '세법 검증이 완료된 계산기부터 순차적으로 공개합니다.',
      recentTools: '최근 사용한 도구',
      clearRecent: '기록 지우기',
      officialResources: '공식 참고 기관',
      availableBadge: '이용 가능',
      comingSoonBadge: '준비 중',
      openCalculator: '계산기 열기',
      viewDetails: '안내 보기',
      allRegionsLink: '대한민국 메인',
    },
    categories: {
      'tax-salary': {label: '급여·세금', description: '실수령액, 소득세, 4대보험 계산'},
      'vat-sales': {label: '부가세·소비세', description: '세전·세후 금액 및 세액 산출'},
      'mortgage-loan': {label: '대출·모기지', description: '상환액과 총 이자 시뮬레이션'},
      everyday: {label: '생활·비교', description: '일상에서 바로 쓰는 계산 도구'},
    },
    weather: {
      sectionAria: '오늘 날짜·시간 및 현재 날씨',
      checkingTime: '날짜·시간 확인 중',
      loading: '날씨 조회 중...',
      error: '날씨 정보를 불러올 수 없습니다',
      humidityLabel: '습도',
      staleLabel: '(이전 조회)',
      selectLabel: '날씨 지역 선택',
      currentLocation: '현재 위치',
      geoButtonLabel: '내 위치로 날씨 조회',
      refreshLabel: '날씨 새로고침',
      geoUnsupported: '이 브라우저에서는 위치 조회를 지원하지 않습니다.',
      geoDenied: '위치 권한이 거부되었거나 확인할 수 없습니다.',
      conditions: {
        clear: '맑음',
        mostlyClear: '대체로 맑음',
        partlyCloudy: '구름 조금',
        cloudy: '흐림',
        fog: '안개',
        drizzle: '이슬비',
        rain: '비',
        shower: '소나기',
        snow: '눈',
        thunder: '천둥번개',
        overcast: '구름 많음',
      },
    },
    toolPage: {
      backToHome: '홈으로 돌아가기',
      referenceYearLabel: '기준 연도',
      currencyLabel: '기준 통화',
      formulaTitle: '계산식 안내',
      scopeTitle: '적용 범위 및 유의사항',
      faqTitle: '자주 묻는 질문',
      officialLinksTitle: '공식 참고 기관',
      relatedToolsTitle: '같은 지역 다른 도구',
      copyResult: '결과 복사',
      copied: '복사됨',
      printPdf: '인쇄 / PDF 저장',
      reset: '초기화',
      validationError: '올바른 숫자를 입력해 주세요.',
      comingSoonTitle: '공식 세법 기준 검증 후 공개 예정입니다',
      comingSoonBody: '정확한 세액 계산을 위해 적용 연도 기준 법령·지역별 규칙을 검증하고 있습니다.',
      comingSoonInputsTitle: '향후 지원 예정 입력 항목',
      disclaimerNote: '계산 결과는 참고용 예상치이며 실제 신고·계약 시 공식 기관 안내를 확인해 주세요.',
      resultHeading: '계산 결과',
      invalidInput: '0 이상의 유효한 숫자를 입력해 주세요.',
    },
    footer: {
      description: '인포킷(infokit)은 브라우저 내에서 즉시 계산되는 무료 생활·업무 도구 플랫폼입니다.',
      linksAria: '푸터 안내 링크',
      disclaimer: '본 계산 결과는 참고용 예상치이며 실제 계약·신고 시 관계 기관 안내를 확인해 주세요.',
      copyright: '© 2026 infokit · 인포킷. All rights reserved.',
      links: {
        about: '소개',
        contact: '문의하기',
        privacy: '개인정보처리방침',
        terms: '이용약관',
        disclaimer: '계산 기준 및 면책 안내',
      },
      homeLink: '대한민국 홈',
      koreaEditionLink: '한국어판',
    },
    infoPages: {
      about: {
        title: '인포킷(infokit) 소개',
        seoTitle: '소개 | 인포킷',
        seoDescription: '인포킷 소개 페이지입니다.',
        lead: '인포킷은 일상과 업무에 필요한 계산기를 무료로 제공합니다.',
        sections: [],
      },
      contact: {
        title: '문의하기',
        seoTitle: '문의하기 | 인포킷',
        seoDescription: '인포킷 문의 페이지입니다.',
        lead: '문의: business0808@naver.com',
        sections: [],
      },
      privacy: {
        title: '개인정보처리방침',
        seoTitle: '개인정보처리방침 | 인포킷',
        seoDescription: '인포킷 개인정보처리방침입니다.',
        lead: '입력한 수치는 서버로 전송되지 않습니다.',
        sections: [],
      },
      terms: {
        title: '이용약관',
        seoTitle: '이용약관 | 인포킷',
        seoDescription: '인포킷 이용약관입니다.',
        lead: '서비스 이용 조건입니다.',
        sections: [],
      },
      disclaimer: {
        title: '면책 안내',
        seoTitle: '면책 안내 | 인포킷',
        seoDescription: '인포킷 면책 안내입니다.',
        lead: '계산 결과는 참고용입니다.',
        sections: [],
      },
    },
  },
  us: {
    brandSubtitle: 'US',
    switcherAriaLabel: 'Select country and language',
    switcherTitle: 'Region',
    currentRegionLabel: 'Current region',
    nav: {
      home: 'Home',
      calculators: 'Calculators',
      planned: 'Coming Soon',
      about: 'About',
      contact: 'Contact',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      mainMenuLabel: 'Primary navigation',
      mobileMenuLabel: 'Mobile navigation',
    },
    hero: {
      title: 'Practical calculators, ready in seconds.',
      subtitle: 'Run U.S. sales tax, mortgage, and tipping calculations directly in your browser—no account required.',
      searchPlaceholder: 'Search sales tax, mortgage, tip, paycheck...',
      searchLabel: 'Search U.S. calculators',
      clearSearch: 'Clear search',
      noResults: 'No matching calculators found.',
      viewAllTools: 'Browse all U.S. tools',
    },
    sections: {
      categories: 'Browse by category',
      availableTools: 'Available U.S. calculators',
      plannedTools: 'Tax & payroll calculators in verification',
      plannedNotice: 'Federal and state payroll calculators will launch after verifying 2026 official IRS and state withholding tables.',
      recentTools: 'Recently used',
      clearRecent: 'Clear history',
      officialResources: 'Official U.S. resources',
      availableBadge: 'Available',
      comingSoonBadge: 'Coming soon',
      openCalculator: 'Open calculator',
      viewDetails: 'View details',
      allRegionsLink: 'infokit US',
    },
    categories: {
      'tax-salary': {
        label: 'Paycheck & Income Tax',
        description: 'Federal, state, and FICA tax planning resources (in verification).',
      },
      'vat-sales': {
        label: 'Sales Tax',
        description: 'Combined state and local sales tax calculator (exclusive & inclusive).',
      },
      'mortgage-loan': {
        label: 'Mortgage & Loans',
        description: 'Monthly principal, interest, property tax, insurance, and HOA estimator.',
      },
      everyday: {
        label: 'Everyday Money',
        description: 'Fast restaurant tip calculator and bill-splitting tool.',
      },
    },
    weather: {
      sectionAria: 'Local date, time, and current weather',
      checkingTime: 'Syncing local clock',
      loading: 'Loading weather...',
      error: 'Weather unavailable right now',
      humidityLabel: 'Humidity',
      staleLabel: '(cached)',
      selectLabel: 'Select city for weather',
      currentLocation: 'Current location',
      geoButtonLabel: 'Use my current location for weather',
      refreshLabel: 'Refresh weather',
      geoUnsupported: 'Geolocation is not supported in this browser.',
      geoDenied: 'Location permission was denied or unavailable.',
      conditions: {
        clear: 'Clear',
        mostlyClear: 'Mostly clear',
        partlyCloudy: 'Partly cloudy',
        cloudy: 'Cloudy',
        fog: 'Fog',
        drizzle: 'Drizzle',
        rain: 'Rain',
        shower: 'Showers',
        snow: 'Snow',
        thunder: 'Thunderstorm',
        overcast: 'Overcast',
      },
    },
    toolPage: {
      backToHome: 'Back to U.S. home',
      referenceYearLabel: 'Reference year',
      currencyLabel: 'Currency',
      formulaTitle: 'How it is calculated',
      scopeTitle: 'Scope & important notes',
      faqTitle: 'Frequently asked questions',
      officialLinksTitle: 'Official resources',
      relatedToolsTitle: 'More U.S. calculators',
      copyResult: 'Copy result',
      copied: 'Copied',
      printPdf: 'Print / Save PDF',
      reset: 'Reset',
      validationError: 'Please enter valid numbers.',
      comingSoonTitle: 'In tax-table verification',
      comingSoonBody: 'We do not publish estimated federal or state withholding formulas until official tables for every applicable filing status and state are verified.',
      comingSoonInputsTitle: 'Planned inputs',
      disclaimerNote: 'All results are browser-computed estimates for informational purposes only and do not constitute tax, legal, or financial advice.',
      resultHeading: 'Estimated results',
      invalidInput: 'Enter a valid non-negative number.',
    },
    footer: {
      description: 'infokit provides free, browser-based calculators designed around local currencies, formats, and everyday financial formulas. Your entered figures stay on your device.',
      linksAria: 'Footer links',
      disclaimer: 'Results are estimates for reference only. Please verify final tax, loan, or legal figures with official agencies (IRS, state tax departments) or a licensed advisor.',
      copyright: '© 2026 infokit. All rights reserved.',
      links: {
        about: 'About',
        contact: 'Contact',
        privacy: 'Privacy Policy',
        terms: 'Terms of Use',
        disclaimer: 'Disclaimer',
      },
      homeLink: 'infokit US',
      koreaEditionLink: 'Korea (한국어)',
    },
    infoPages: {
      about: {
        title: 'About infokit US',
        seoTitle: 'About infokit US | Free Browser-Based Calculators',
        seoDescription: 'Learn how infokit US builds free, privacy-first calculators for sales tax, mortgages, and everyday spending directly in your browser.',
        lead: 'infokit US is the United States regional edition of infokit, delivering clean, fast financial calculators without sign-ups or hidden data collection.',
        sections: [
          {
            heading: 'Privacy-first local calculation',
            paragraphs: [
              'Every calculation runs strictly inside your web browser. Dollar amounts, mortgage terms, and bill totals you type are never transmitted to or stored on an infokit server.',
            ],
          },
          {
            heading: 'Transparent formula policy',
            paragraphs: [
              'Mathematical calculators such as Sales Tax, Mortgage P&I, and Tip calculators are available immediately with disclosed formulas. Complex statutory tools covering federal and 50-state payroll or income taxes are clearly marked as pending verification rather than showing unverified tax brackets.',
            ],
          },
        ],
      },
      contact: {
        title: 'Contact infokit',
        seoTitle: 'Contact | infokit US',
        seoDescription: 'Report a calculation issue, suggest a new U.S. calculator, or reach the infokit team by email.',
        lead: 'Questions, corrections, or suggestions for new U.S. calculators are always welcome.',
        sections: [
          {
            heading: 'Email support',
            paragraphs: [
              'Reach us at business0808@naver.com. Please include the calculator URL and the inputs that produced an unexpected result (avoid sending sensitive personal financial documents).',
            ],
          },
        ],
      },
      privacy: {
        title: 'Privacy Policy (US)',
        seoTitle: 'Privacy Policy | infokit US',
        seoDescription: 'Read how infokit US handles browser storage, optional IP country detection, Open-Meteo weather requests, analytics, advertising, and CCPA rights.',
        lead: 'infokit requires no account and does not collect or store the financial figures you enter into calculators.',
        sections: [
          {
            heading: 'Client-side calculator inputs',
            paragraphs: [
              'All calculations execute locally in your browser. Preferences such as your selected country, weather city, and recent tool list are saved solely in your browser localStorage and can be cleared anytime.',
            ],
          },
          {
            heading: 'Region detection & weather widget',
            paragraphs: [
              'On an initial visit to the root domain without a saved country preference, infokit may perform a one-time HTTPS lookup via GeoJS to obtain only your two-letter country code (no IP address is stored by infokit). When you view the weather widget, coordinates for your chosen city—or your device location only after you click the location button—are sent to Open-Meteo. In the shared currency converter, only the base currency code is sent to the Frankfurter API (no personal data or amounts).',
            ],
          },
          {
            heading: 'Analytics, advertising & California privacy notice (CCPA)',
            paragraphs: [
              'We use Google Analytics 4 (GA4) to understand aggregate page visits and Google AdSense to display advertisements. Third-party vendors may use cookies in accordance with their own privacy policies. California residents have the right to request disclosure or deletion of personal information collected by third-party ad partners; we do not sell personal information entered into our calculators.',
            ],
          },
        ],
      },
      terms: {
        title: 'Terms of Use',
        seoTitle: 'Terms of Use | infokit US',
        seoDescription: 'Terms governing use of infokit US calculators, intellectual property, and limitation of liability.',
        lead: 'By accessing infokit US, you agree to use the calculators and guides for informational purposes under these terms.',
        sections: [
          {
            heading: 'Informational use only',
            paragraphs: [
              'Tools are provided "as is" without warranties of completeness or legal suitability. Always confirm tax filings, loan disclosures, and contractual obligations with official agencies or qualified professionals.',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Calculation Basis & Disclaimer',
        seoTitle: 'Calculation Disclaimer | infokit US',
        seoDescription: 'Understand how infokit US estimates sales tax, mortgages, and tips, and review limitations on federal/state tax calculations.',
        lead: 'All infokit US results are estimates based on standard mathematical formulas and user-supplied rates.',
        sections: [
          {
            heading: 'No tax or financial advice',
            paragraphs: [
              'Sales tax varies by state, county, city, and product exemption. Mortgage estimates exclude lender-specific fees, PMI unless noted, and escrow adjustments. infokit is not a tax preparer, lender, or licensed financial advisor.',
            ],
          },
        ],
      },
    },
  },
  uk: {
    brandSubtitle: 'UK',
    switcherAriaLabel: 'Select country and language',
    switcherTitle: 'Region',
    currentRegionLabel: 'Current region',
    nav: {
      home: 'Home',
      calculators: 'Calculators',
      planned: 'Coming Soon',
      about: 'About',
      contact: 'Contact',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      mainMenuLabel: 'Primary navigation',
      mobileMenuLabel: 'Mobile navigation',
    },
    hero: {
      title: 'Clear UK calculators, right in your browser.',
      subtitle: 'Calculate UK VAT (20% / 5% / 0%) and mortgage repayments instantly—free, private, and no login required.',
      searchPlaceholder: 'Search VAT, mortgage, salary, National Insurance...',
      searchLabel: 'Search UK calculators',
      clearSearch: 'Clear search',
      noResults: 'No matching calculators found.',
      viewAllTools: 'Browse all UK tools',
    },
    sections: {
      categories: 'Browse by category',
      availableTools: 'Available UK calculators',
      plannedTools: 'HMRC tax & NI calculators in verification',
      plannedNotice: 'Take-home pay, Income Tax, and National Insurance tools are held until current-year HMRC thresholds for England/Wales/NI and Scotland are fully verified.',
      recentTools: 'Recently used',
      clearRecent: 'Clear history',
      officialResources: 'Official UK resources',
      availableBadge: 'Available',
      comingSoonBadge: 'Coming soon',
      openCalculator: 'Open calculator',
      viewDetails: 'View details',
      allRegionsLink: 'infokit UK',
    },
    categories: {
      'tax-salary': {
        label: 'Salary & Income Tax',
        description: 'Take-home pay, Income Tax, and National Insurance guides (in verification).',
      },
      'vat-sales': {
        label: 'VAT',
        description: 'Add or remove UK VAT at 20% standard, 5% reduced, or 0% rate.',
      },
      'mortgage-loan': {
        label: 'Mortgages',
        description: 'Repayment and interest-only monthly mortgage estimator in GBP (£).',
      },
      everyday: {
        label: 'Everyday Tools',
        description: 'Simple, reliable calculations tailored for the United Kingdom.',
      },
    },
    weather: {
      sectionAria: 'Local date, time, and current weather',
      checkingTime: 'Syncing local clock',
      loading: 'Loading weather...',
      error: 'Weather unavailable right now',
      humidityLabel: 'Humidity',
      staleLabel: '(cached)',
      selectLabel: 'Select UK city for weather',
      currentLocation: 'Current location',
      geoButtonLabel: 'Use my current location for weather',
      refreshLabel: 'Refresh weather',
      geoUnsupported: 'Geolocation is not supported in this browser.',
      geoDenied: 'Location permission was denied or unavailable.',
      conditions: {
        clear: 'Clear',
        mostlyClear: 'Mostly clear',
        partlyCloudy: 'Partly cloudy',
        cloudy: 'Cloudy',
        fog: 'Fog',
        drizzle: 'Drizzle',
        rain: 'Rain',
        shower: 'Showers',
        snow: 'Snow',
        thunder: 'Thunderstorm',
        overcast: 'Overcast',
      },
    },
    toolPage: {
      backToHome: 'Back to UK home',
      referenceYearLabel: 'Tax year / basis',
      currencyLabel: 'Currency',
      formulaTitle: 'How it is calculated',
      scopeTitle: 'Scope & important notes',
      faqTitle: 'Frequently asked questions',
      officialLinksTitle: 'Official UK resources',
      relatedToolsTitle: 'More UK calculators',
      copyResult: 'Copy result',
      copied: 'Copied',
      printPdf: 'Print / Save PDF',
      reset: 'Reset',
      validationError: 'Please enter valid numbers.',
      comingSoonTitle: 'In HMRC rule verification',
      comingSoonBody: 'We are verifying current UK tax year thresholds, including England/Wales/NI versus Scottish Income Tax bands and National Insurance rates, before activating this calculator.',
      comingSoonInputsTitle: 'Planned inputs',
      disclaimerNote: 'All results are browser-computed estimates for reference only and are not regulated financial or tax advice.',
      resultHeading: 'Estimated results',
      invalidInput: 'Enter a valid non-negative number.',
    },
    footer: {
      description: 'infokit UK delivers free, browser-based calculators formatted in GBP (£) and DD/MM/YYYY dates. Inputs stay locally on your device.',
      linksAria: 'Footer links',
      disclaimer: 'Figures are indicative estimates only. Confirm official tax, VAT, or mortgage obligations with HMRC, GOV.UK, or a regulated adviser.',
      copyright: '© 2026 infokit. All rights reserved.',
      links: {
        about: 'About',
        contact: 'Contact',
        privacy: 'Privacy Policy',
        terms: 'Terms of Use',
        disclaimer: 'Disclaimer',
      },
      homeLink: 'infokit UK',
      koreaEditionLink: 'Korea (한국어)',
    },
    infoPages: {
      about: {
        title: 'About infokit UK',
        seoTitle: 'About infokit UK | Free Online Calculators',
        seoDescription: 'Learn about infokit UK, our browser-based calculation policy, and our verification process for HMRC tax tools.',
        lead: 'infokit UK provides fast, clutter-free financial calculators tailored to United Kingdom formats and tax rates.',
        sections: [
          {
            heading: 'Accuracy first',
            paragraphs: [
              'Tools with exact statutory or mathematical definitions—such as the 20% / 5% VAT calculator and mortgage repayment estimator—are live now. Regional salary and National Insurance tools remain marked as coming soon until every current tax year band is verified against GOV.UK.',
            ],
          },
        ],
      },
      contact: {
        title: 'Contact infokit UK',
        seoTitle: 'Contact | infokit UK',
        seoDescription: 'Contact the infokit team with UK calculator feedback or corrections.',
        lead: 'Send feedback, bug reports, or new calculator requests to business0808@naver.com.',
        sections: [
          {
            heading: 'Helpful details to include',
            paragraphs: [
              'Please share the page URL, browser used, and sample figures so we can reproduce any issue quickly without needing personal information. Do not include National Insurance numbers or private financial documents.',
              'Reports on VAT rate changes, mortgage rounding behavior, and ideas for new UK calculators are welcome at any time; individual tax or financial advice cannot be provided.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Privacy Policy (UK GDPR)',
        seoTitle: 'Privacy Policy | infokit UK',
        seoDescription: 'UK GDPR privacy notice covering local browser calculation, localStorage, Open-Meteo weather, analytics, and advertising cookies.',
        lead: 'infokit processes calculator inputs solely inside your browser under a strict data-minimisation approach.',
        sections: [
          {
            heading: 'Data controller & local storage',
            paragraphs: [
              'Your entered amounts are never uploaded to our servers. Browser localStorage holds only optional preferences (region, weather city, recent tools). You may erase these anytime via your browser settings.',
            ],
          },
          {
            heading: 'External services & UK GDPR rights',
            paragraphs: [
              'We use Google Analytics 4 for aggregate traffic insights, Google AdSense for advertising, Open-Meteo for optional city weather lookups, the Frankfurter API in the shared currency converter (base currency code only, no personal data or amounts), and a one-time keyless GeoJS lookup on the root page solely to detect your country code without storing IP addresses. Under UK GDPR you have rights to access, rectify, erase, or object to personal data processing by third-party processors.',
            ],
          },
        ],
      },
      terms: {
        title: 'Terms of Use',
        seoTitle: 'Terms of Use | infokit UK',
        seoDescription: 'Terms of use for infokit UK calculators and guides.',
        lead: 'infokit UK calculators are provided free of charge for general reference.',
        sections: [
          {
            heading: 'Permitted use & service changes',
            paragraphs: [
              'You may use infokit UK free of charge for personal and informational estimates directly in your browser without creating an account. Automated scraping or republishing of site layouts and copy for commercial resale is not permitted.',
              'Calculators, reference text, and supported features may be updated or paused without prior notice as official HMRC rates or technical standards change.',
            ],
          },
          {
            heading: 'Limitation of liability',
            paragraphs: [
              'We aim to maintain accurate mathematical logic but accept no liability for decisions made solely on indicative calculator results. Always check official GOV.UK guidance.',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Calculation Basis & Disclaimer',
        seoTitle: 'Disclaimer | infokit UK',
        seoDescription: 'Basis of calculations, UK VAT rates, and mortgage limitations on infokit UK.',
        lead: 'UK VAT rates reflect HMRC published standard (20%) and reduced (5%) rates; exemptions and zero-rating depend on the specific goods or services supplied.',
        sections: [
          {
            heading: 'Regional tax differences',
            paragraphs: [
              'Income Tax bands differ between Scotland and England, Wales, and Northern Ireland. Mortgage calculations exclude arrangement fees, stamp duty (SDLT/LBTT/LTT), and insurance unless entered manually.',
            ],
          },
        ],
      },
    },
  },
  de: {
    brandSubtitle: 'DE',
    switcherAriaLabel: 'Land und Sprache wählen',
    switcherTitle: 'Region',
    currentRegionLabel: 'Aktuelle Region',
    nav: {
      home: 'Startseite',
      calculators: 'Rechner',
      planned: 'In Prüfung',
      about: 'Über uns',
      contact: 'Kontakt',
      openMenu: 'Menü öffnen',
      closeMenu: 'Menü schließen',
      mainMenuLabel: 'Hauptnavigation',
      mobileMenuLabel: 'Mobile Navigation',
    },
    hero: {
      title: 'Präzise Rechner, direkt im Browser.',
      subtitle: 'Berechnen Sie Mehrwertsteuer (19 % / 7 %) und Brutto-Gehaltsvergleiche sofort in Euro (€) – kostenlos und ohne Anmeldung.',
      searchPlaceholder: 'MwSt., Gehaltsvergleich, Brutto-Netto, Steuer suchen...',
      searchLabel: 'Deutsche Rechner durchsuchen',
      clearSearch: 'Suche löschen',
      noResults: 'Keine passenden Rechner gefunden.',
      viewAllTools: 'Alle DE-Rechner ansehen',
    },
    sections: {
      categories: 'Kategorien',
      availableTools: 'Sofort verfügbare Rechner',
      plannedTools: 'Steuer- & Sozialversicherungsrechner in Prüfung',
      plannedNotice: 'Brutto-Netto-, Einkommensteuer- und Sozialversicherungsrechner werden erst nach vollständiger Prüfung des BMF-Programmablaufplans und der Beitragsbemessungsgrenzen freigeschaltet.',
      recentTools: 'Zuletzt genutzt',
      clearRecent: 'Verlauf löschen',
      officialResources: 'Offizielle Stellen (DE)',
      availableBadge: 'Verfügbar',
      comingSoonBadge: 'Demnächst',
      openCalculator: 'Rechner öffnen',
      viewDetails: 'Details ansehen',
      allRegionsLink: 'infokit Deutschland',
    },
    categories: {
      'tax-salary': {
        label: 'Gehalt & Steuern',
        description: 'Brutto-Netto, Einkommensteuer und Sozialversicherung (in Vorbereitung).',
      },
      'vat-sales': {
        label: 'Mehrwertsteuer (MwSt.)',
        description: 'Netto ↔ Brutto mit 19 % Regelsteuersatz oder 7 % ermäßigtem Satz.',
      },
      'mortgage-loan': {
        label: 'Baufinanzierung',
        description: 'Finanzierungs- und Tilgungsrechner für den deutschen Markt.',
      },
      everyday: {
        label: 'Gehaltsvergleich',
        description: 'Jahres-, Monats- und Stundenlohn (Brutto) transparent vergleichen.',
      },
    },
    weather: {
      sectionAria: 'Aktuelles Datum, Uhrzeit und Wetter',
      checkingTime: 'Uhrzeit wird geladen',
      loading: 'Wetter wird geladen...',
      error: 'Wetterdaten derzeit nicht verfügbar',
      humidityLabel: 'Luftfeuchtigkeit',
      staleLabel: '(zwischengespeichert)',
      selectLabel: 'Stadt für Wetter wählen',
      currentLocation: 'Aktueller Standort',
      geoButtonLabel: 'Wetter für aktuellen Standort abrufen',
      refreshLabel: 'Wetter aktualisieren',
      geoUnsupported: 'Standortermittlung wird von diesem Browser nicht unterstützt.',
      geoDenied: 'Standortfreigabe wurde verweigert oder ist nicht verfügbar.',
      conditions: {
        clear: 'Klar',
        mostlyClear: 'Überwiegend klar',
        partlyCloudy: 'Leicht bewölkt',
        cloudy: 'Bewölkt',
        fog: 'Nebel',
        drizzle: 'Nieselregen',
        rain: 'Regen',
        shower: 'Schauer',
        snow: 'Schnee',
        thunder: 'Gewitter',
        overcast: 'Bedeckt',
      },
    },
    toolPage: {
      backToHome: 'Zurück zur Startseite',
      referenceYearLabel: 'Stand / Basis',
      currencyLabel: 'Währung',
      formulaTitle: 'Berechnungsformel',
      scopeTitle: 'Geltungsbereich & Hinweise',
      faqTitle: 'Häufige Fragen',
      officialLinksTitle: 'Offizielle Informationsquellen',
      relatedToolsTitle: 'Weitere Rechner',
      copyResult: 'Ergebnis kopieren',
      copied: 'Kopiert',
      printPdf: 'Drucken / PDF',
      reset: 'Zurücksetzen',
      validationError: 'Bitte gültige Zahlen eingeben.',
      comingSoonTitle: 'In amtlicher Tarifprüfung',
      comingSoonBody: 'Für zuverlässige Ergebnisse prüfen wir Steuerklassen (I–VI), Kirchensteuer nach Bundesland, Solidaritätszuschlag sowie aktuelle Beitragssätze der Sozialversicherung vor der Freischaltung.',
      comingSoonInputsTitle: 'Geplante Eingaben',
      disclaimerNote: 'Alle Ergebnisse sind unverbindliche Schätzwerte auf Basis Ihrer Eingaben und ersetzen keine Steuer- oder Rechtsberatung.',
      resultHeading: 'Ergebnis',
      invalidInput: 'Bitte eine gültige Zahl ≥ 0 eingeben.',
    },
    footer: {
      description: 'infokit Deutschland bietet kostenlose Rechner im Browser – formatiert in Euro (€) und TT.MM.JJJJ. Ihre Eingaben bleiben lokal auf Ihrem Gerät.',
      linksAria: 'Fußzeilen-Links',
      disclaimer: 'Unverbindliche Orientierungswerte. Bitte prüfen Sie verbindliche Steuer- und Abgabenbeträge beim Finanzamt oder über den offiziellen BMF-Rechner.',
      copyright: '© 2026 infokit. Alle Rechte vorbehalten.',
      links: {
        about: 'Über uns',
        contact: 'Kontakt',
        privacy: 'Datenschutz',
        terms: 'Nutzungsbedingungen',
        disclaimer: 'Haftungsausschluss',
      },
      homeLink: 'infokit DE',
      koreaEditionLink: 'Korea (한국어)',
    },
    infoPages: {
      about: {
        title: 'Über infokit Deutschland',
        seoTitle: 'Über uns | infokit Deutschland',
        seoDescription: 'Informationen über infokit Deutschland, Datenschutz im Browser und unser Qualitätsprinzip für Steuerrechner.',
        lead: 'infokit Deutschland stellt übersichtliche, kostenlose Online-Rechner für Euro-Beträge und deutsche Datumsformate bereit.',
        sections: [
          {
            heading: 'Keine ungeprüften Steuersätze',
            paragraphs: [
              'Mathematisch eindeutige Rechner (Mehrwertsteuer 19 % / 7 %, Brutto-Gehaltsvergleich) stehen sofort bereit. Komplexe Lohnsteuer- und Sozialversicherungsrechner sind bis zur vollständigen Prüfung klar als „Demnächst“ gekennzeichnet.',
            ],
          },
        ],
      },
      contact: {
        title: 'Kontakt',
        seoTitle: 'Kontakt | infokit Deutschland',
        seoDescription: 'Kontaktmöglichkeit für Hinweise, Korrekturen oder neue Rechnervorschläge auf infokit Deutschland.',
        lead: 'Bei Fragen oder Korrekturhinweisen erreichen Sie uns per E-Mail unter business0808@naver.com.',
        sections: [
          {
            heading: 'Hinweis zur Anfrage',
            paragraphs: [
              'Bitte nennen Sie die URL des Rechners, Ihren Browser und Beispielwerte – senden Sie jedoch keine Steuer-IDs, Gehaltsabrechnungen oder sensiblen persönlichen Dokumente.',
              'Rückmeldungen zu Steuersätzen, Darstellungsfehlern sowie Vorschläge für weitere Werkzeuge auf infokit Deutschland sind jederzeit willkommen; eine individuelle Steuerberatung wird nicht angeboten.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Datenschutzerklärung (DSGVO)',
        seoTitle: 'Datenschutzerklärung | infokit Deutschland',
        seoDescription: 'DSGVO-Hinweise zu lokalen Browser-Berechnungen, localStorage, Open-Meteo, Google Analytics und Google AdSense.',
        lead: 'Ihre eingegebenen Rechenwerte werden ausschließlich lokal in Ihrem Browser verarbeitet und nicht an infokit-Server übertragen.',
        sections: [
          {
            heading: 'Speicherung & Drittdienste',
            paragraphs: [
              'Im localStorage Ihres Browsers werden nur optionale Komforteinstellungen (gewählte Region, Wetter-Stadt, Verlauf) gespeichert. Bei erstmaligem Aufruf der Startseite ohne Regionswahl kann eine einmalige HTTPS-Abfrage über GeoJS ausschließlich den zweistelligen Ländercode ermitteln (ohne Speicherung der IP-Adresse).',
              'Zudem werden Google Analytics 4 (Reichweitenmessung), Google AdSense (Werbung), Open-Meteo (Wetterdaten) und die Frankfurter API (gemeinsamer Währungsrechner: nur Basiswährungscode, keine personenbezogenen Daten oder Beträge) eingesetzt. Es gelten Ihre Rechte nach DSGVO (Auskunft, Berichtigung, Löschung, Widerspruch).',
            ],
          },
        ],
      },
      terms: {
        title: 'Nutzungsbedingungen',
        seoTitle: 'Nutzungsbedingungen | infokit Deutschland',
        seoDescription: 'Nutzungsbedingungen für die kostenlosen Rechner von infokit Deutschland.',
        lead: 'Die Nutzung der infokit-Rechner erfolgt kostenlos und auf eigene Verantwortung zu Informationszwecken.',
        sections: [
          {
            heading: 'Nutzungsumfang & Änderungen',
            paragraphs: [
              'Die Werkzeuge stehen ohne Registrierung kostenlos für private und allgemeine Informationszwecke direkt im Browser bereit. Eine automatisierte Massenabfrage oder kommerzielle Weiterverbreitung der Inhalte ohne Genehmigung ist untersagt.',
              'Bei Gesetzesänderungen oder technischen Anpassungen können Berechnungslogik, Texte und Funktionsumfang jederzeit aktualisiert oder vorübergehend pausiert werden.',
            ],
          },
          {
            heading: 'Haftung',
            paragraphs: [
              'Trotz sorgfältiger Prüfung wird keine Gewähr für die Vollständigkeit oder steuerrechtliche Verbindlichkeit der Ergebnisse übernommen.',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Berechnungsgrundlage & Haftungsausschluss',
        seoTitle: 'Haftungsausschluss | infokit Deutschland',
        seoDescription: 'Hinweise zu Mehrwertsteuersätzen (19 % / 7 %) seit 2026 und zum unverbindlichen Charakter der Ergebnisse.',
        lead: 'Der Mehrwertsteuer-Rechner unterstützt den Regelsteuersatz (19 %), den ermäßigten Satz (7 %, inkl. Speisen in der Gastronomie ab 01.01.2026; Getränke weiterhin 19 %) sowie freie Sätze.',
        sections: [
          {
            heading: 'Keine Steuerberatung',
            paragraphs: [
              'Der Gehaltsvergleich vergleicht ausschließlich Bruttobeträge vor Steuern und Sozialabgaben. Für rechtsverbindliche Auskünfte nutzen Sie bitte den offiziellen BMF-Rechner oder einen Steuerberater.',
            ],
          },
        ],
      },
    },
  },
  jp: {
    brandSubtitle: 'JP',
    switcherAriaLabel: '国と言語を選択',
    switcherTitle: '地域・言語',
    currentRegionLabel: '現在の地域',
    nav: {
      home: 'ホーム',
      calculators: '計算ツール',
      planned: '準備中',
      about: 'サイトについて',
      contact: 'お問い合わせ',
      openMenu: 'メニューを開く',
      closeMenu: 'メニューを閉じる',
      mainMenuLabel: 'メインメニュー',
      mobileMenuLabel: 'モバイルメニュー',
    },
    hero: {
      title: '必要な計算を、ブラウザですぐに。',
      subtitle: '消費税（10%・8%）や住宅ローンの返済シミュレーションを、登録不要・無料でご利用いただけます。',
      searchPlaceholder: '消費税、住宅ローン、手取り、所得税を検索...',
      searchLabel: '日本の計算ツールを検索',
      clearSearch: '検索をクリア',
      noResults: '一致するツールが見つかりませんでした。',
      viewAllTools: '日本のツール一覧へ',
    },
    sections: {
      categories: 'カテゴリから探す',
      availableTools: 'すぐ使える計算ツール',
      plannedTools: '税率・保険料を検証中のツール',
      plannedNotice: '給与手取り・所得税・社会保険料計算は、最新の税率・住民税・都道府県別料率を検証後に順次公開します。',
      recentTools: '最近使ったツール',
      clearRecent: '履歴を消去',
      officialResources: '公的機関リンク',
      availableBadge: '利用可能',
      comingSoonBadge: '準備中',
      openCalculator: '計算する',
      viewDetails: '詳細を見る',
      allRegionsLink: 'infokit 日本',
    },
    categories: {
      'tax-salary': {
        label: '給与・税金',
        description: '手取り・所得税・年金・社会保険料（検証中）。',
      },
      'vat-sales': {
        label: '消費税',
        description: '標準税率10%・軽減税率8%の税抜・税込計算。',
      },
      'mortgage-loan': {
        label: '住宅ローン',
        description: '元利均等・元金均等の毎月返済額と総利息を比較。',
      },
      everyday: {
        label: '暮らしの計算',
        description: '日常の買い物や返済計画に役立つツール。',
      },
    },
    weather: {
      sectionAria: '現在の日時と天気',
      checkingTime: '時刻を取得中',
      loading: '天気を取得中...',
      error: '現在、天気情報を取得できません',
      humidityLabel: '湿度',
      staleLabel: '(キャッシュ)',
      selectLabel: '天気の都市を選択',
      currentLocation: '現在地',
      geoButtonLabel: '現在地の天気を取得',
      refreshLabel: '天気を更新',
      geoUnsupported: 'このブラウザでは位置情報を利用できません。',
      geoDenied: '位置情報の許可が拒否されたか取得できませんでした。',
      conditions: {
        clear: '快晴',
        mostlyClear: '晴れ',
        partlyCloudy: '晴れ時々曇り',
        cloudy: '曇り',
        fog: '霧',
        drizzle: '霧雨',
        rain: '雨',
        shower: 'にわか雨',
        snow: '雪',
        thunder: '雷雨',
        overcast: '厚い曇り',
      },
    },
    toolPage: {
      backToHome: '日本トップへ戻る',
      referenceYearLabel: '基準・税率',
      currencyLabel: '通貨',
      formulaTitle: '計算式のご案内',
      scopeTitle: '対象範囲・注意事項',
      faqTitle: 'よくある質問',
      officialLinksTitle: '公的機関・参考リンク',
      relatedToolsTitle: 'その他の日本のツール',
      copyResult: '結果をコピー',
      copied: 'コピーしました',
      printPdf: '印刷 / PDF保存',
      reset: 'リセット',
      validationError: '有効な数値を入力してください。',
      comingSoonTitle: '最新の法令・料率を確認中です',
      comingSoonBody: '所得税・住民税・健康保険・厚生年金・雇用保険は控除や自治体・都道府県ごとの差異が大きいため、正確な基準を確認した上で公開します。',
      comingSoonInputsTitle: '対応予定の入力項目',
      disclaimerNote: '計算結果は参考値です。実際の確定申告・契約・融資審査では公的機関や専門家にご確認ください。',
      resultHeading: '計算結果',
      invalidInput: '0以上の有効な数値を入力してください。',
    },
    footer: {
      description: 'infokit 日本版は、日本円（¥）・YYYY/MM/DD形式に対応した無料のブラウザ計算ツールです。入力内容はサーバーへ送信されません。',
      linksAria: 'フッターリンク',
      disclaimer: '計算結果は目安です。正式な税額・保険料・ローン条件は国税庁・日本年金機構・各金融機関の案内をご確認ください。',
      copyright: '© 2026 infokit. All rights reserved.',
      links: {
        about: 'サイトについて',
        contact: 'お問い合わせ',
        privacy: 'プライバシーポリシー',
        terms: '利用規約',
        disclaimer: '免責事項',
      },
      homeLink: 'infokit 日本',
      koreaEditionLink: '韓国語版 (한국어)',
    },
    infoPages: {
      about: {
        title: 'infokit 日本版について',
        seoTitle: 'サイトについて | infokit 日本',
        seoDescription: 'infokit 日本版の運営方針、ブラウザ内計算のプライバシー保護、税率検証ポリシーをご紹介します。',
        lead: 'infokit 日本版は、日常や家計の計算をシンプルに行える無料オンラインツールプラットフォームです。',
        sections: [
          {
            heading: '正確な計算式を優先',
            paragraphs: [
              '消費税（10%・8%）や住宅ローン返済計算など数式・税率が明確なツールを先行公開しています。給与手取りや社会保険料など条件分岐が複雑なツールは、正確な基準を確認するまで「準備中」として明示しています。',
            ],
          },
          {
            heading: 'ブラウザ内処理とプライバシー',
            paragraphs: [
              '会員登録は不要で、入力した金額や条件はすべてご利用の端末ブラウザ内でのみ計算されます。計算データがinfokitのサーバーへ送信・保存されることはありません。通貨は日本円（¥）、日付は西暦表示に対応しています。',
            ],
          },
          {
            heading: '公式情報との併用について',
            paragraphs: [
              '各ツールの結果は一般的な数式および公表基準に基づく参考値です。実際の税務申告、給与計算、住宅ローン契約では、国税庁・日本年金機構・各金融機関の最新案内をあわせてご確認ください。',
            ],
          },
        ],
      },
      contact: {
        title: 'お問い合わせ',
        seoTitle: 'お問い合わせ | infokit 日本',
        seoDescription: 'infokit 日本版へのご意見・不具合報告・新規ツールのリクエスト窓口です。',
        lead: 'ご意見や計算結果に関するご連絡は business0808@naver.com までお送りください。',
        sections: [
          {
            heading: 'ご連絡時のお願い',
            paragraphs: [
              '対象ページのURL、入力値の例、表示された結果と想定される結果をご記載いただけると確認がスムーズです。マイナンバー、源泉徴収票、口座番号などの個人情報や機密書類は絶対に送付しないでください。',
            ],
          },
          {
            heading: '受付可能な内容',
            paragraphs: [
              '計算ロジックの誤り報告、スマートフォンや各ブラウザでの表示不具合、追加してほしい日本向け計算ツールのご提案などを受け付けております。個別の税務・法務・融資相談には回答いたしかねますのでご了承ください。',
            ],
          },
        ],
      },
      privacy: {
        title: 'プライバシーポリシー',
        seoTitle: 'プライバシーポリシー | infokit 日本',
        seoDescription: 'ブラウザ内計算、localStorage、位置情報・天気、GA4、Google AdSense、GeoJS地域判定に関する方針です。',
        lead: '入力された金額や条件はすべてブラウザ内で処理され、infokitのサーバーには送信・保存されません。',
        sections: [
          {
            heading: '利用する外部サービスと保存情報',
            paragraphs: [
              'ブラウザのlocalStorageには地域設定・天気の都市・最近使ったツール履歴のみ保存されます。ルートページ初回アクセス時のみ、保存設定がない場合にGeoJSのHTTPS通信で国コードのみを判定します（IPアドレスの保存は行いません）。',
              'アクセス解析（Google Analytics 4）、広告配信（Google AdSense）、天気情報（Open-Meteo）、および共通通貨換算ツールのFrankfurter API（基準通貨コードのみ送信し、個人情報や入力金額は送信しません）を利用しており、各サービス提供元のポリシーに従ってCookie等が利用される場合があります。ブラウザ設定からCookieやローカルストレージをいつでも削除できます。',
            ],
          },
        ],
      },
      terms: {
        title: '利用規約',
        seoTitle: '利用規約 | infokit 日本',
        seoDescription: 'infokit 日本版の利用条件・免責に関する規約です。',
        lead: '当サイトのツールは無料・登録不要・情報提供目的で提供されます。',
        sections: [
          {
            heading: '利用条件と禁止事項',
            paragraphs: [
              '個人利用および一般的な参考計算のために自由にご利用いただけます。サイト運営を妨害する自動化された大量アクセスや、デザイン・文章の無断複製・商用再配布はご遠慮ください。',
            ],
          },
          {
            heading: 'サービス変更・免責事項',
            paragraphs: [
              '法令改正や技術改善に伴い、事前予告なく計算式・表示内容・提供ツールを変更または休止する場合があります。計算結果の正確性には努めておりますが、最終的な税務・契約・融資判断は必ず公的機関や専門家へご確認ください。',
            ],
          },
        ],
      },
      disclaimer: {
        title: '計算基準・免責事項',
        seoTitle: '免責事項 | infokit 日本',
        seoDescription: '消費税10%・8%と住宅ローン計算の前提条件および免責案内です。',
        lead: '消費税計算は標準税率10%・軽減税率8%（飲食料品のテイクアウト・宅配等）を基準としています。',
        sections: [
          {
            heading: '端数処理と住宅ローン条件',
            paragraphs: [
              '実際のインボイス制度での端数処理（切捨て・四捨五入・切上げ）は事業者設定により異なります。住宅ローン計算には諸費用・団体信用生命保険・ボーナス返済・金利変動リスク等は含まれていません。',
            ],
          },
          {
            heading: '専門的助言ではないこと',
            paragraphs: [
              '本サイトは税理士・社会保険労務士・弁護士・金融アドバイザーによる個別助言を提供するものではありません。確定申告、インボイス発行、融資審査に関する正確な判断は国税庁や各金融機関の公式案内をご参照ください。',
            ],
          },
        ],
      },
    },
  },
};

export const GLOBAL_TRANSLATIONS: Record<GlobalCountryCode, GlobalUiDictionary> = {
  ...CORE_COUNTRY_TRANSLATIONS,
  cn: EXTRA_TRANSLATIONS['zh-CN'],
  fr: EXTRA_TRANSLATIONS['fr-FR'],
  ca: EXTRA_TRANSLATIONS['en-CA'],
  au: EXTRA_TRANSLATIONS['en-AU'],
  in: EXTRA_TRANSLATIONS['en-IN'],
  br: EXTRA_TRANSLATIONS['pt-BR'],
  es: EXTRA_TRANSLATIONS['es-ES'],
};

export const LOCALE_TRANSLATIONS: Record<GlobalLocaleCode, GlobalUiDictionary> = {
  'ko-KR': CORE_COUNTRY_TRANSLATIONS.kr,
  'en-US': CORE_COUNTRY_TRANSLATIONS.us,
  'en-GB': CORE_COUNTRY_TRANSLATIONS.uk,
  'de-DE': CORE_COUNTRY_TRANSLATIONS.de,
  'ja-JP': CORE_COUNTRY_TRANSLATIONS.jp,
  ...EXTRA_TRANSLATIONS,
};

export function getUiDictionary(
  countryCode: GlobalCountryCode,
  locale?: GlobalLocaleCode | null
): GlobalUiDictionary {
  const resolved = resolveLocaleForCountry(countryCode, locale);
  return LOCALE_TRANSLATIONS[resolved];
}
