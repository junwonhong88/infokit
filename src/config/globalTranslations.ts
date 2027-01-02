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
      sections: Array<{
        heading: string;
        paragraphs: string[];
        bullets?: string[];
        links?: Array<{label: string; href: string}>;
      }>;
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
      copyright: '© 2027 infokit · 인포킷. All rights reserved.',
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
      title: 'Practical calculators & browser tools, ready in seconds.',
      subtitle: 'Run U.S. paycheck, tax, sales tax, mortgage, and 401(k) calculators plus local PDF and photo tools—no sign-up required.',
      searchPlaceholder: 'Search paycheck, sales tax, mortgage, PDF, image...',
      searchLabel: 'Search U.S. calculators',
      clearSearch: 'Clear search',
      noResults: 'No matching calculators found.',
      viewAllTools: 'Browse all U.S. tools',
    },
    sections: {
      categories: 'Browse by category',
      availableTools: 'Available U.S. calculators',
      plannedTools: 'Upcoming calculators',
      plannedNotice: 'All 8 core U.S. tax, paycheck, mortgage, property tax, and 401(k) calculators are currently available.',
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
        description: 'Paycheck, federal income tax, state tax, and 401(k) estimators in USD.',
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
      copyright: '© 2027 infokit. All rights reserved.',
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
        seoDescription: 'Learn how infokit US builds free, browser-based calculators for federal tax, sales tax, mortgages, paychecks, and everyday spending without accounts.',
        lead: 'infokit US is the United States regional edition of infokit, built to deliver fast, readable financial calculators and everyday browser utilities without sign-ups, installs, or server uploads.',
        sections: [
          {
            heading: 'What infokit US offers',
            paragraphs: [
              'The US edition focuses on everyday American dollar ($) calculations formatted with MM/DD/YYYY dates, paired with our shared library of browser-based document, image, spreadsheet, and conversion utilities.',
            ],
            bullets: [
              'Tax and income estimators: US Federal Income Tax (2026 IRS brackets & standard deduction) and Paycheck Estimator (federal, FICA, optional 401(k), and verified no-tax or flat-rate states).',
              'Everyday spending and housing: Sales Tax Calculator (user-supplied rates), US Mortgage Calculator (P&I with optional property tax, insurance, and HOA), and US Tip & Bill Split Calculator.',
              'Shared browser utilities: PDF merging/splitting, image resizing/compression, text tools, currency conversion using ECB reference rates, and unit converters.',
            ],
          },
          {
            heading: 'Privacy-first local calculation',
            paragraphs: [
              'Every calculation and file operation runs directly inside your web browser. Dollar amounts, mortgage terms, paycheck figures, and files you open are not uploaded to or stored on an infokit server.',
            ],
          },
          {
            heading: 'Transparent scope and verification',
            paragraphs: [
              'Each calculator states its reference year, formula summary, and exclusions—such as state-specific progressive income tax tables, local county surtaxes, or lender-specific escrow adjustments—so you can see exactly what is and is not included before relying on an estimate.',
            ],
          },
        ],
      },
      contact: {
        title: 'Contact infokit US',
        seoTitle: 'Contact | infokit US',
        seoDescription: 'Report a calculation issue, share feedback, or suggest a new US calculator by emailing the infokit operator directly.',
        lead: 'We welcome bug reports, formula corrections, display issue notices, and ideas for new US calculators. Reach the infokit operator directly by email—no support portal account or contact form tracking is required.',
        sections: [
          {
            heading: 'What to include for faster review',
            paragraphs: [
              'When reporting an unexpected calculation result or layout issue on desktop or mobile, including a few basic details helps us reproduce and verify the problem quickly:',
            ],
            bullets: [
              'The calculator name or full page URL (for example, /us/mortgage-calculator/).',
              'The sample input values you entered and whether you expected a different figure.',
              'Your device type and web browser (for example, iPhone Safari or desktop Chrome).',
            ],
          },
          {
            heading: 'Please do not send sensitive personal information',
            paragraphs: [
              'Email messages should never include Social Security numbers, W-2 or tax return PDFs, bank statements, credit card numbers, or private loan disclosures. Simplified hypothetical sample numbers are always enough for us to test a formula.',
            ],
          },
          {
            heading: 'Scope of email support',
            paragraphs: [
              'Messages are reviewed for site maintenance, accuracy checks, translation fixes, and future tool planning. infokit does not provide individualized tax preparation, legal counsel, mortgage underwriting, or financial planning advice.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Privacy Policy — infokit US',
        seoTitle: 'Privacy Policy | infokit US',
        seoDescription: 'Learn how infokit US handles browser-local calculations, local storage preferences, optional weather and exchange-rate requests, analytics, and advertising.',
        lead: 'infokit requires no account and does not collect or store the financial figures or files you process in its calculators and browser tools. Last updated: 2026-12-28.',
        sections: [
          {
            heading: '1. Local processing and no user database',
            paragraphs: [
              'infokit runs as a static website without user accounts, login forms, or an application database. Dollar amounts, tax assumptions, loan inputs, and files opened in PDF, image, or spreadsheet tools are processed strictly inside your browser memory and are not uploaded to infokit servers.',
            ],
          },
          {
            heading: '2. Browser local storage',
            paragraphs: [
              'To remember your preferences across visits, infokit stores small pieces of non-sensitive information in your browser’s local storage. You can remove all saved items at any time by clearing site data in your browser settings.',
            ],
            bullets: [
              'Selected country and language edition.',
              'Recently used tools and favorites.',
              'Selected weather city and short-lived weather or exchange-rate reference cache.',
            ],
          },
          {
            heading: '3. External services used for specific features',
            paragraphs: [
              'When you use certain optional features, your browser communicates directly with the corresponding third-party service below:',
            ],
            bullets: [
              'Weather widget (Open-Meteo): sends only latitude and longitude coordinates for your selected city—or your device location only after you press the location button and approve permission—to fetch current weather data.',
              'Currency converter (Frankfurter): sends only the base currency code to retrieve European Central Bank reference exchange rates. Personal details and entered conversion amounts are not sent.',
              'IP-based country detection (currently paused): automatic country detection on the root page is disabled while the site operates in Korean-first default mode, so no automatic country lookup request is sent when you visit the root URL.',
              'Web fonts (Google Fonts): your browser makes standard web requests to Google servers to load display fonts.',
              'Direct email contact: on infokit US, inquiries go straight through your email app to business0808@naver.com without passing through an embedded third-party form relay.',
            ],
            links: [
              {label: 'Open-Meteo terms', href: 'https://open-meteo.com/en/terms'},
              {label: 'Frankfurter project', href: 'https://www.frankfurter.app/'},
              {label: 'Google Privacy Policy', href: 'https://policies.google.com/privacy'},
            ],
          },
          {
            heading: '4. Cookies, analytics, and advertising',
            paragraphs: [
              'infokit uses Google Analytics 4 to understand aggregate page visits and improve site usability, and Google AdSense to display ads that keep the tools free. Calculator inputs, document text, and local file names or contents are not sent to analytics.',
              'Third-party advertising vendors, including Google, may use cookies to serve ads based on prior visits to this or other websites. You can block or delete cookies in your browser settings and manage ad personalization or opt out of Google Analytics using the official links below.',
            ],
            links: [
              {label: 'How Google uses cookies in advertising', href: 'https://policies.google.com/technologies/ads'},
              {label: 'Google My Ad Center', href: 'https://myadcenter.google.com/'},
              {label: 'Google Analytics opt-out add-on', href: 'https://tools.google.com/dlpage/gaoptout'},
            ],
          },
          {
            heading: '5. External links and contact',
            paragraphs: [
              'Official agency links (such as IRS or CFPB resources) are included for verification. External websites operate under their own privacy policies. If you have questions about this notice, email business0808@naver.com.',
            ],
          },
        ],
      },
      terms: {
        title: 'Terms of Use — infokit US',
        seoTitle: 'Terms of Use | infokit US',
        seoDescription: 'Clear terms governing free access, informational use, acceptable behavior, local file handling, and limitations of liability on infokit US.',
        lead: 'By accessing infokit US, you agree to use its calculators, guides, and browser utilities for general informational purposes under the terms below. Last updated: 2026-12-28.',
        sections: [
          {
            heading: '1. Free informational service',
            paragraphs: [
              'infokit US provides free, no-account browser calculators and general reference utilities covering US federal income tax estimates, paycheck withholding approximations, sales tax, mortgages, tipping, and everyday conversions.',
              'Content, formulas, and available tools may be updated, paused, or removed as tax-year brackets, technical standards, or maintenance priorities change.',
            ],
          },
          {
            heading: '2. Not tax, legal, or financial advice',
            paragraphs: [
              'All calculations and explanatory notes are provided for illustration and planning estimates only. They do not constitute tax preparation, accounting, legal, mortgage lending, or investment advice.',
              'Actual tax bills, paycheck withholding, and loan payments depend on personal deductions, credits, state and local tax rules, lender fees, escrow items, and official agency determinations. Always verify final figures with official agencies (such as the IRS, SSA, or your state department of revenue) or a qualified professional.',
            ],
          },
          {
            heading: '3. Local file processing and backups',
            paragraphs: [
              'When using linked browser-based PDF, image, or spreadsheet tools, files stay in your browser memory and your original files are not deleted or overwritten automatically. Because browser memory limits and format differences can affect output quality, always keep backup copies of important documents and review exported files before sending or filing them.',
            ],
          },
          {
            heading: '4. Acceptable use and intellectual property',
            paragraphs: [
              'You are free to use infokit US for personal, educational, and general workplace estimates. Automated scraping that disrupts service availability, injecting malicious inputs, or copying and reselling the site’s interface, copy, or code without permission is not permitted.',
            ],
          },
          {
            heading: '5. Limitation of liability and external links',
            paragraphs: [
              'Tools are provided on an "as is" basis without warranties of completeness, uninterrupted availability, or suitability for a particular legal or financial purpose. To the extent permitted by applicable law, infokit is not responsible for decisions or outcomes resulting solely from relying on estimated tool outputs or content on linked third-party websites.',
            ],
          },
          {
            heading: '6. Contact for corrections',
            paragraphs: [
              'If you spot a formula discrepancy, outdated rate reference, or broken link, please email business0808@naver.com so we can review and update the page.',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Calculation Basis & Disclaimer — infokit US',
        seoTitle: 'Calculation Disclaimer | infokit US',
        seoDescription: 'Understand how infokit US estimates federal taxes, paychecks, sales tax, mortgages, and tips, plus key exclusions to verify.',
        lead: 'All infokit US results are estimates based on standard mathematical formulas, disclosed reference thresholds, and user-supplied inputs.',
        sections: [
          {
            heading: 'Federal and state tax exclusions',
            paragraphs: [
              'Federal income tax and paycheck estimates use published ordinary income brackets and standard deductions for the stated tax year. They do not model itemized deductions, tax credits (such as the Child Tax Credit), AMT, capital gains rates, progressive state income taxes, local city taxes, or custom W-4 adjustments.',
            ],
          },
          {
            heading: 'Sales tax, mortgages, and tipping',
            paragraphs: [
              'Sales tax depends on state, county, city, and product exemptions, so rates are supplied directly by the user. Mortgage estimates show principal and interest plus any optional tax, insurance, or HOA figures you enter, and exclude closing costs, lender origination fees, and PMI unless accounted for separately.',
              'infokit is not a tax preparer, payroll provider, lender, or licensed financial advisor. Always check official IRS, SSA, CFPB, or state agency resources before filing or signing.',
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
      title: 'Clear UK calculators & browser tools, right in your browser.',
      subtitle: 'Calculate UK take-home pay, Income Tax, National Insurance, Stamp Duty, VAT, mortgages, and pensions—plus local PDF and image tools.',
      searchPlaceholder: 'Search salary, VAT, mortgage, stamp duty, PDF...',
      searchLabel: 'Search UK calculators',
      clearSearch: 'Clear search',
      noResults: 'No matching calculators found.',
      viewAllTools: 'Browse all UK tools',
    },
    sections: {
      categories: 'Browse by category',
      availableTools: 'Available UK calculators',
      plannedTools: 'Upcoming calculators',
      plannedNotice: 'All 7 core UK tax, National Insurance, salary, VAT, mortgage, Stamp Duty, and pension calculators are currently available.',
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
        description: 'Take-home pay, Income Tax, National Insurance, and pension estimators in GBP.',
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
      copyright: '© 2027 infokit. All rights reserved.',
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
        seoDescription: 'Learn about infokit UK, our live GBP calculators for Income Tax, NI, VAT, Stamp Duty, mortgages, and pensions, and our browser-only approach.',
        lead: 'infokit UK provides fast, clutter-free financial calculators formatted in GBP (£) and DD/MM/YYYY dates—running directly in your browser without registration.',
        sections: [
          {
            heading: 'Live UK calculators',
            paragraphs: [
              'Our UK edition includes estimators for take-home pay, Income Tax (England/Wales/NI and Scotland), Class 1 and Class 4 National Insurance, VAT (20%, 5%, 0%), Stamp Duty, mortgages (repayment and interest-only), and pension contributions, alongside shared browser document and image tools.',
            ],
          },
          {
            heading: 'Browser-only processing',
            paragraphs: [
              'Salary figures, VAT invoices, loan balances, and opened files stay strictly inside your browser memory. Nothing you enter into a calculator is uploaded to or stored on an infokit server.',
            ],
          },
          {
            heading: 'Transparent reference basis',
            paragraphs: [
              'Every tool states the tax year, formula summary, and exclusions (such as student loan plans, non-standard tax codes, or devolved property tax differences) and links to GOV.UK or HMRC for final verification.',
            ],
          },
        ],
      },
      contact: {
        title: 'Contact infokit UK',
        seoTitle: 'Contact | infokit UK',
        seoDescription: 'Contact the infokit team with UK calculator feedback, HMRC rate updates, or bug reports.',
        lead: 'Send feedback, bug reports, or new UK calculator requests directly to business0808@naver.com.',
        sections: [
          {
            heading: 'Helpful details to include',
            paragraphs: [
              'Please share the relevant page URL, browser used, and hypothetical sample figures so we can reproduce any calculation or display issue quickly without needing personal information.',
            ],
            bullets: [
              'Page URL (for example, /uk/salary-take-home-calculator/).',
              'Sample input numbers and the output you expected.',
              'Device and browser (for example, desktop Chrome or mobile Safari).',
            ],
          },
          {
            heading: 'Data safety and support scope',
            paragraphs: [
              'Do not send National Insurance numbers, payslips, P60s, or private financial records by email. Reports on VAT or tax-band updates are always welcome, though individual tax or financial advice cannot be provided.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Privacy Policy — infokit UK',
        seoTitle: 'Privacy Policy | infokit UK',
        seoDescription: 'Read how infokit UK handles local browser calculation, browser storage, optional weather and exchange-rate requests, analytics, and advertising.',
        lead: 'infokit processes calculator inputs solely inside your browser without requiring an account or operating a user database. Last updated: 2026-12-28.',
        sections: [
          {
            heading: '1. Local processing and browser storage',
            paragraphs: [
              'Your entered amounts and local tool files are never uploaded to infokit servers. Your browser’s local storage holds only optional convenience preferences such as your chosen region, weather city, recently used tools, and temporary weather or exchange-rate reference cache. You can clear these anytime in your browser settings.',
            ],
          },
          {
            heading: '2. External services',
            paragraphs: [
              'Optional features communicate with specific third-party providers only when used:',
            ],
            bullets: [
              'Open-Meteo (weather widget): receives only coordinates for your chosen city, or your device location only after you press the location button.',
              'Frankfurter (shared currency converter): receives only the base currency code to fetch ECB reference rates, with no personal data or amounts.',
              'IP-based country detection (currently paused): disabled while the site operates in Korean-first default mode, so no automatic country lookup request runs when visiting the root page.',
              'Google Fonts: standard web requests made by your browser to load page fonts.',
              'Email inquiries: messages sent to business0808@naver.com go directly through your email application.',
            ],
            links: [
              {label: 'Open-Meteo terms', href: 'https://open-meteo.com/en/terms'},
              {label: 'Frankfurter project', href: 'https://www.frankfurter.app/'},
              {label: 'Google Privacy Policy', href: 'https://policies.google.com/privacy'},
            ],
          },
          {
            heading: '3. Cookies, analytics, and advertising',
            paragraphs: [
              'We use Google Analytics 4 for aggregate visit statistics and Google AdSense for advertising. Calculator inputs and local files are not sent to analytics. Third-party ad vendors may use cookies according to their own privacy policies; you can block cookies in your browser or use the official controls below.',
            ],
            links: [
              {label: 'Google advertising & cookies', href: 'https://policies.google.com/technologies/ads'},
              {label: 'Google My Ad Center', href: 'https://myadcenter.google.com/'},
              {label: 'Google Analytics opt-out', href: 'https://tools.google.com/dlpage/gaoptout'},
            ],
          },
          {
            heading: '4. External links and inquiries',
            paragraphs: [
              'Links to GOV.UK, HMRC, and MoneyHelper are provided for reference and follow their own privacy notices. For privacy questions, email business0808@naver.com.',
            ],
          },
        ],
      },
      terms: {
        title: 'Terms of Use — infokit UK',
        seoTitle: 'Terms of Use | infokit UK',
        seoDescription: 'Terms of use for infokit UK calculators and informational browser utilities.',
        lead: 'infokit UK calculators are provided free of charge for general reference without registration. Last updated: 2026-12-28.',
        sections: [
          {
            heading: '1. Permitted use and service updates',
            paragraphs: [
              'You may use infokit UK free of charge for personal and general informational estimates directly in your browser. Automated scraping or republishing of site layouts, code, and copy for commercial resale is not permitted.',
              'Calculators, reference notes, and supported features may be updated or paused as official HMRC tax bands or technical standards change.',
            ],
          },
          {
            heading: '2. Backups and local tools',
            paragraphs: [
              'Browser-based PDF, image, and spreadsheet tools process files locally and do not modify original files on your device. Always keep backups of important documents and review exported results before sharing them.',
            ],
          },
          {
            heading: '3. Limitation of liability',
            paragraphs: [
              'Tools are provided "as is" for reference only and do not constitute regulated financial, mortgage, or tax advice. Always confirm official tax, NI, VAT, and property obligations with HMRC, GOV.UK, or a qualified adviser.',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Calculation Basis & Disclaimer — infokit UK',
        seoTitle: 'Disclaimer | infokit UK',
        seoDescription: 'Basis of calculations, UK VAT rates, Income Tax regional differences, and mortgage limitations on infokit UK.',
        lead: 'UK results are indicative browser estimates based on published HMRC rates and standard formulas.',
        sections: [
          {
            heading: 'VAT and regional tax differences',
            paragraphs: [
              'VAT rates reflect standard (20%), reduced (5%), and zero (0%) categories; exemptions depend on the specific goods or services supplied. Income Tax bands differ between Scotland and England, Wales, and Northern Ireland, while Class 1/4 National Insurance uses standard UK-wide thresholds.',
            ],
          },
          {
            heading: 'Mortgages and official verification',
            paragraphs: [
              'Mortgage estimates exclude arrangement fees, valuation costs, insurance, and Stamp Duty (SDLT/LBTT/LTT) unless checked separately. Always confirm final figures with GOV.UK, HMRC, MoneyHelper, or a regulated adviser.',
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
      title: 'Präzise Rechner & lokale Tools, direkt im Browser.',
      subtitle: 'MwSt., Einkommensteuer, Sozialversicherung, Kredit, Mietkosten und Gehaltsvergleich in Euro (€) – plus lokale PDF- und Fototools.',
      searchPlaceholder: 'MwSt., Einkommensteuer, Kredit, PDF, Bild suchen...',
      searchLabel: 'Deutsche Rechner durchsuchen',
      clearSearch: 'Suche löschen',
      noResults: 'Keine passenden Rechner gefunden.',
      viewAllTools: 'Alle DE-Rechner ansehen',
    },
    sections: {
      categories: 'Kategorien',
      availableTools: 'Sofort verfügbare Rechner',
      plannedTools: 'Rechner in Prüfung',
      plannedNotice: 'Der Brutto-Netto-Rechner wird erst nach abschließender Prüfung des offiziellen BMF-Programmablaufplans freigeschaltet.',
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
        description: 'Einkommensteuer, Sozialversicherung und Gehaltsvergleich in Euro (€).',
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
      copyright: '© 2027 infokit. Alle Rechte vorbehalten.',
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
        seoDescription: 'Informationen über infokit Deutschland, lokale Berechnung im Browser und unser Qualitätsprinzip.',
        lead: 'infokit Deutschland stellt übersichtliche, kostenlose Online-Rechner in Euro (€) und deutschem Datumsformat (TT.MM.JJJJ) ohne Registrierung bereit.',
        sections: [
          {
            heading: 'Verfügbare Rechner & Prüfprinzip',
            paragraphs: [
              'Sofort nutzbar sind Rechner für Mehrwertsteuer (19 % / 7 %), Einkommensteuer, Sozialversicherung, Baufinanzierung, Mietkaution und Gehaltsvergleich sowie lokale PDF-, Bild- und Tabellen-Werkzeuge.',
              'Komplexe Konstellationen, die erst vollständig geprüft werden müssen, bleiben ausdrücklich als „Demnächst“ gekennzeichnet (und von Suchmaschinen ausgeschlossen).',
            ],
          },
          {
            heading: 'Lokale Verarbeitung im Browser',
            paragraphs: [
              'Alle Berechnungen und Dateiverarbeitungen erfolgen direkt im Arbeitsspeicher Ihres Browsers. Ihre Eingaben werden weder an infokit-Server hochgeladen noch in einer Benutzerdatenbank gespeichert.',
            ],
          },
        ],
      },
      contact: {
        title: 'Kontakt — infokit Deutschland',
        seoTitle: 'Kontakt | infokit Deutschland',
        seoDescription: 'Kontaktmöglichkeit für Hinweise, Korrekturen oder neue Rechnervorschläge auf infokit Deutschland.',
        lead: 'Bei Fragen, Fehlerhinweisen oder Vorschlägen für weitere Werkzeuge erreichen Sie uns direkt per E-Mail unter business0808@naver.com.',
        sections: [
          {
            heading: 'Hilfreiche Angaben für eine schnelle Prüfung',
            paragraphs: [
              'Bitte nennen Sie bei Darstellungs- oder Rechenfehlern die URL des Rechners, Ihren Browser sowie unverbindliche Beispielwerte, damit wir das Verhalten nachvollziehen können.',
            ],
          },
          {
            heading: 'Keine sensiblen Dokumente senden',
            paragraphs: [
              'Bitte senden Sie keine Steuer-IDs, Gehaltsabrechnungen, Kontoauszüge oder Ausweisdokumente per E-Mail. Eine individuelle Steuer-, Rechts- oder Finanzberatung wird nicht angeboten.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Datenschutzerklärung — infokit Deutschland',
        seoTitle: 'Datenschutzerklärung | infokit Deutschland',
        seoDescription: 'Hinweise zu lokalen Browser-Berechnungen, Browserspeicher, Wetter- und Wechselkursabfragen, Statistik und Werbung.',
        lead: 'infokit benötigt kein Benutzerkonto. Ihre eingegebenen Rechenwerte und Dateien werden ausschließlich lokal in Ihrem Browser verarbeitet. Stand: 2026-12-28.',
        sections: [
          {
            heading: '1. Lokale Verarbeitung & Browserspeicher',
            paragraphs: [
              'infokit betreibt keine eigene Benutzerdatenbank. Im lokalen Speicher Ihres Browsers verbleiben lediglich optionale Komforteinstellungen (gewählte Region, Wetter-Stadt, Verlauf sowie kurzzeitige Wetter- und Referenzkurs-Zwischenspeicher). Diese Daten können Sie jederzeit über die Browser-Einstellungen löschen.',
            ],
          },
          {
            heading: '2. Externe Dienste bei Nutzung einzelner Funktionen',
            paragraphs: [
              'Bestimmte Zusatzfunktionen greifen nur bei aktiver Nutzung direkt auf folgende externe Dienste zu:',
            ],
            bullets: [
              'Open-Meteo (Wetter-Widget): übermittelt nur Koordinaten der gewählten Stadt bzw. Ihres Standorts nach ausdrücklicher Freigabe.',
              'Frankfurter (gemeinsamer Währungsrechner): übermittelt ausschließlich den Code der Basiswährung zum Abruf von EZB-Referenzkursen (keine Beträge oder personenbezogenen Daten).',
              'IP-basierte Ländererkennung (derzeit pausiert): im aktiven koreanisch-vorrangigen Standardmodus ist die automatische Länderabfrage auf der Startseite deaktiviert; es erfolgt kein automatischer Abruf.',
              'Google Fonts: Standard-Webanfragen Ihres Browsers zum Laden der Schriftarten.',
              'E-Mail-Kontakt: Anfragen an business0808@naver.com werden direkt über Ihr eigenes E-Mail-Programm versandt.',
            ],
            links: [
              {label: 'Open-Meteo Hinweise', href: 'https://open-meteo.com/en/terms'},
              {label: 'Frankfurter Projekt', href: 'https://www.frankfurter.app/'},
              {label: 'Google Datenschutzerklärung', href: 'https://policies.google.com/privacy'},
            ],
          },
          {
            heading: '3. Cookies, Statistik und Werbung',
            paragraphs: [
              'Zur anonymen Auswertung von Seitenaufrufen nutzen wir Google Analytics 4 und zur Finanzierung des kostenlosen Angebots Google AdSense. Eingaben in Rechnern sowie Inhalte lokaler Dateien werden nicht an Analysedienste übermittelt. Über Ihre Browser-Einstellungen sowie die folgenden offiziellen Links können Sie Cookies verwalten und personalisierte Werbung oder Statistiken einschränken.',
            ],
            links: [
              {label: 'Google Werbung & Cookies', href: 'https://policies.google.com/technologies/ads'},
              {label: 'Google Mein Anzeigen-Center', href: 'https://myadcenter.google.com/'},
              {label: 'Google Analytics Deaktivierung', href: 'https://tools.google.com/dlpage/gaoptout'},
            ],
          },
          {
            heading: '4. Externe Links & Kontakt',
            paragraphs: [
              'Links zu offiziellen Stellen (z. B. BMF oder Gesetze im Internet) unterliegen deren eigenen Datenschutzhinweisen. Fragen richten Sie bitte an business0808@naver.com.',
            ],
          },
        ],
      },
      terms: {
        title: 'Nutzungsbedingungen — infokit Deutschland',
        seoTitle: 'Nutzungsbedingungen | infokit Deutschland',
        seoDescription: 'Nutzungsbedingungen für die kostenlosen Rechner von infokit Deutschland.',
        lead: 'Die Nutzung von infokit Deutschland erfolgt kostenlos, ohne Registrierung und ausschließlich zu Informationszwecken. Stand: 2026-12-28.',
        sections: [
          {
            heading: '1. Nutzungsumfang & Änderungen',
            paragraphs: [
              'Die Werkzeuge stehen für private und allgemeine Informationszwecke direkt im Browser bereit. Automatisierte Massenabfragen oder die ungenehmigte kommerzielle Weiterverbreitung von Layout, Texten oder Code sind nicht gestattet.',
              'Bei Gesetzesänderungen oder technischen Anpassungen können Berechnungslogik, Hinweise und Funktionsumfang jederzeit aktualisiert oder pausiert werden.',
            ],
          },
          {
            heading: '2. Lokale Dateien & Datensicherung',
            paragraphs: [
              'PDF-, Bild- und Tabellen-Werkzeuge arbeiten lokal im Browser und verändern keine Originaldateien auf Ihrem Gerät. Bewahren Sie von wichtigen Unterlagen stets eine Sicherungskopie auf und prüfen Sie exportierte Ergebnisse vor der Weiterverwendung.',
            ],
          },
          {
            heading: '3. Haftungsbeschränkung',
            paragraphs: [
              'Es wird keine Gewähr für Vollständigkeit oder steuerrechtliche Verbindlichkeit übernommen. Verbindliche Auskünfte erhalten Sie beim Finanzamt, über offizielle BMF-Angebote oder bei einem Steuerberater.',
            ],
          },
        ],
      },
      disclaimer: {
        title: 'Berechnungsgrundlage & Haftungsausschluss — infokit Deutschland',
        seoTitle: 'Haftungsausschluss | infokit Deutschland',
        seoDescription: 'Hinweise zu Mehrwertsteuersätzen (19 % / 7 %) und zum unverbindlichen Charakter der Ergebnisse.',
        lead: 'Alle Ergebnisse auf infokit Deutschland sind unverbindliche Orientierungswerte auf Basis veröffentlichter Tarife und Ihrer Eingaben.',
        sections: [
          {
            heading: 'Mehrwertsteuer & Gehaltsvergleich',
            paragraphs: [
              'Der Mehrwertsteuer-Rechner unterstützt den Regelsteuersatz (19 %), den ermäßigten Satz (7 %, inkl. Speisen in der Gastronomie ab 01.01.2026; Getränke weiterhin 19 %) sowie freie Sätze. Der Brutto-Gehaltsvergleich berücksichtigt keine individuellen Steuerklassen oder Freibeträge.',
            ],
          },
          {
            heading: 'Keine Steuer- oder Rechtsberatung',
            paragraphs: [
              'Für rechtsverbindliche Berechnungen zu Steuern, Sozialabgaben, Mietrecht oder Baufinanzierungen nutzen Sie bitte offizielle Stellen oder qualifizierte Fachberater.',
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
      title: '必要な計算とブラウザツールを、すぐに。',
      subtitle: '消費税（10%・8%）、住宅ローン、所得税、住民税の試算に加え、アップロード不要のPDF・画像ツールを無料で利用できます。',
      searchPlaceholder: '消費税、住宅ローン、所得税、住民税、PDFを検索...',
      searchLabel: '日本の計算ツールを検索',
      clearSearch: '検索をクリア',
      noResults: '一致するツールが見つかりませんでした。',
      viewAllTools: '日本のツール一覧へ',
    },
    sections: {
      categories: 'カテゴリから探す',
      availableTools: 'すぐ使える計算ツール',
      plannedTools: '検証中のツール',
      plannedNotice: '給与手取り・社会保険料計算は、最新の都道府県別料率および基準を確認後に順次公開します。',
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
        description: '所得税・住民税の試算（手取り・社会保険料は検証中）。',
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
      copyright: '© 2027 infokit. All rights reserved.',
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
        seoDescription: 'infokit 日本版の運営方針、ブラウザ内計算の仕組み、提供ツールをご紹介します。',
        lead: 'infokit 日本版は、会員登録やインストール不要で日常や家計の計算を行える無料のオンラインツール集です。',
        sections: [
          {
            heading: '公開中の計算ツールと検証方針',
            paragraphs: [
              '消費税（10%・8%）、住宅ローン返済、所得税、住民税の概算ツールに加え、PDF・画像・テキスト等のブラウザ内ユーティリティを提供しています。給与手取りや社会保険料など自治体・控除条件の差異が大きいツールは、基準を確認するまで「準備中」（検索非公開）として区別しています。',
            ],
          },
          {
            heading: 'ブラウザ内処理と公式情報との併用',
            paragraphs: [
              '入力した金額や作業中のファイルはご利用のブラウザ内でのみ処理され、infokitのサーバーへ送信・保存されません。表示される数値は参考値ですので、正式な申告や契約前には国税庁・日本年金機構・各金融機関の最新案内をご確認ください。',
            ],
          },
        ],
      },
      contact: {
        title: 'お問い合わせ — infokit 日本',
        seoTitle: 'お問い合わせ | infokit 日本',
        seoDescription: 'infokit 日本版へのご意見・不具合報告・新規ツールのリクエスト窓口です。',
        lead: 'ご意見、計算結果のご指摘、表示不具合のご報告は business0808@naver.com までメールでお送りください。',
        sections: [
          {
            heading: 'ご連絡時に添えていただくと助かる情報',
            paragraphs: [
              '迅速な確認のため、可能な範囲で以下をご記載ください。',
            ],
            bullets: [
              '対象ページのURL（例：/jp/consumption-tax-calculator/）',
              '入力したサンプル数値、表示された結果、想定される結果',
              'ご利用の端末とブラウザ（例：スマートフォンSafari、PC Chrome）',
            ],
          },
          {
            heading: '個人情報・受付範囲に関するご注意',
            paragraphs: [
              'マイナンバー、源泉徴収票、口座番号などの個人情報や機密書類は絶対に送付しないでください。不具合報告や新ツールの提案は随時受け付けておりますが、個別の税務・法務・融資相談には対応しておりません。',
            ],
          },
        ],
      },
      privacy: {
        title: 'プライバシーポリシー — infokit 日本',
        seoTitle: 'プライバシーポリシー | infokit 日本',
        seoDescription: 'ブラウザ内計算、保存情報、天気・為替連携、アクセス解析、広告配信に関するご案内です。',
        lead: 'infokitはアカウント登録を必要とせず、入力された金額や処理中のファイルを自社サーバーに送信・保存しません。更新日：2026-12-28。',
        sections: [
          {
            heading: '1. ブラウザ内処理と保存情報',
            paragraphs: [
              '計算ツールへの入力値やPDF・画像等のファイルは端末のブラウザ内でのみ処理されます。ブラウザのローカル保存領域には、地域・言語設定、天気の選択都市、最近使ったツール履歴、天気・参考為替の一時キャッシュのみを保持し、ブラウザ設定からいつでも削除できます。',
            ],
          },
          {
            heading: '2. 特定機能で利用する外部サービス',
            paragraphs: [
              '以下の機能を利用された場合のみ、ブラウザから各提供元へ必要最小限のリクエストが行われます。',
            ],
            bullets: [
              '天気ウィジェット（Open-Meteo）：選択した都市の座標、またはユーザーが現在地ボタンを押して許可した場合のみ位置座標を送信します。',
              '共通通貨換算ツール（Frankfurter）：欧州中央銀行の参考為替レート取得のため基準通貨コードのみを送信し、金額や個人情報は送信しません。',
              'IPによる国自動判定（現在は停止中）：現在は韓国語優先モードで運用しているため、トップページ初回アクセス時の外部国判定リクエストは送信されません。',
              'Webフォント（Google Fonts）：画面表示用フォント読み込みのためブラウザがGoogleサーバーと通信します。',
              'メールでのお問い合わせ：business0808@naver.com 宛のメールはご利用のメールアプリから直接送信されます。',
            ],
            links: [
              {label: 'Open-Meteo 利用案内', href: 'https://open-meteo.com/en/terms'},
              {label: 'Frankfurter 公式サイト', href: 'https://www.frankfurter.app/'},
              {label: 'Google プライバシーポリシー', href: 'https://policies.google.com/privacy'},
            ],
          },
          {
            heading: '3. Cookie・アクセス解析・広告配信',
            paragraphs: [
              'サイトの利用状況把握のため Google Analytics 4、無料運営のため Google AdSense を利用しています。計算ツールの入力値やローカルファイル名・内容は解析ツールへ送信されません。広告配信事業者は過去のアクセス情報に基づき Cookie を使用する場合があります。ブラウザ設定または下記の公式ページから管理・停止が可能です。',
            ],
            links: [
              {label: 'Google 広告と Cookie について', href: 'https://policies.google.com/technologies/ads'},
              {label: 'Google マイ アド センター', href: 'https://myadcenter.google.com/'},
              {label: 'Google アナリティクス オプトアウト', href: 'https://tools.google.com/dlpage/gaoptout'},
            ],
          },
          {
            heading: '4. 外部リンクおよびお問い合わせ先',
            paragraphs: [
              '国税庁・総務省等の公的リンク先は各機関のプライバシー方針に従います。本方針に関するお問い合わせは business0808@naver.com までご連絡ください。',
            ],
          },
        ],
      },
      terms: {
        title: '利用規約 — infokit 日本',
        seoTitle: '利用規約 | infokit 日本',
        seoDescription: 'infokit 日本版の利用条件・禁止事項・免責に関する規約です。',
        lead: '当サイトのツールは無料・登録不要で、一般的な情報確認および参考計算のために提供されます。更新日：2026-12-28。',
        sections: [
          {
            heading: '1. 利用条件と禁止事項',
            paragraphs: [
              '個人利用や日常の試算目的で自由にご利用いただけます。サイト運営を妨げる自動化された大量アクセスや、デザイン・文章・コードの無断複製および商用再配布はご遠慮ください。',
            ],
          },
          {
            heading: '2. ファイル作業ツールの利用とバックアップ',
            paragraphs: [
              'PDF・画像等のブラウザ処理ツールは端末内の元ファイルを直接上書き・削除しません。ブラウザのメモリ上限や形式差による影響を避けるため、大切な書類や写真は必ずバックアップを保管し、出力結果をご確認の上でご利用ください。',
            ],
          },
          {
            heading: '3. 内容変更および免責事項',
            paragraphs: [
              '法令改正や技術改善に伴い、予告なく計算式・表示内容・提供ツールを変更または休止する場合があります。計算結果の正確性には努めておりますが、最終的な税務・契約・融資判断は必ず公的機関や専門家へご確認ください。',
            ],
          },
        ],
      },
      disclaimer: {
        title: '計算基準・免責事項 — infokit 日本',
        seoTitle: '免責事項 | infokit 日本',
        seoDescription: '消費税10%・8%、所得税、住民税、住宅ローン計算の前提条件および免責案内です。',
        lead: '消費税計算は標準税率10%・軽減税率8%を基準とし、所得税・住民税・住宅ローン計算は公開基準に基づく概算シミュレーションです。',
        sections: [
          {
            heading: '端数処理・各種控除・ローン条件',
            paragraphs: [
              'インボイス制度での端数処理（切捨て・四捨五入・切上げ）は事業者設定により異なります。所得税・住民税の概算では個別の税額控除や自治体独自の超過課税等は反映されない場合があります。住宅ローン計算には諸費用・団体信用生命保険・ボーナス返済・金利変動リスク等は含まれていません。',
            ],
          },
          {
            heading: '専門的助言ではないこと',
            paragraphs: [
              '本サイトは税理士・社会保険労務士・弁護士・金融アドバイザーによる個別助言を提供するものではありません。確定申告や融資審査に関する正確な判断は国税庁・総務省・各金融機関の公式案内をご参照ください。',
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
