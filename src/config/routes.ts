import type {CalendarPageId} from '../components/CalendarPage';
import type {CategoryId} from './catalog';
import {ALL_CATEGORIES, getCategoryById, getToolsByCategory} from './catalog';
import {CALCULATOR_DEFINITIONS, getCalculatorById} from './calculatorMeta';
import {
  GUIDE_CATEGORIES,
  GUIDE_HUB_SEO,
  getGuideCategoryById,
  type GuideCategoryId,
} from './guideContent';
import {
  FAQ_CATEGORIES,
  FAQ_HUB_SEO,
  getFaqByPath,
  getFaqCategoryById,
} from './faqContent';
import type {CalculatorId} from '../types/calculator';
import {
  GLOBAL_COUNTRIES,
  GLOBAL_COUNTRY_ORDER,
  GLOBAL_LOCALES,
  REGIONAL_COUNTRY_ORDER,
  getCountryHomePath,
  getGlobalInfoPath,
  type GlobalCountryCode,
  type GlobalInfoPageId,
  type GlobalLocaleCode,
  type RegionalCountryCode,
} from './globalCountries';
import {getGlobalToolByPath} from './globalToolsCatalog';
import {getCommonToolByPath} from './commonToolsCatalog';
import {getUiDictionary} from './globalTranslations';
import {
  getPlatformCategoryById,
  getPlatformCategoryCopy,
  isLivePlatformCategoryId,
  type LivePlatformCategoryId,
} from './platformRegistry';
import {
  getExcelToolMetaBySlug,
  isExcelToolSlug,
  type ExcelToolSlug,
} from './excelSuiteMeta';
import {
  getDocsToolMetaBySlug,
  isDocsToolSlug,
  type DocsToolSlug,
} from './docsSuiteMeta';
import {
  FILE_STUDIO_HUB_META,
  getFileStudioToolBySlug,
  isFileStudioSlug,
  type FileStudioSlug,
} from './fileStudioMeta';
import {
  PHOTO_STUDIO_HUB_META,
  getPhotoStudioToolBySlug,
  isPhotoStudioSlug,
  type PhotoStudioSlug,
} from './photoStudioMeta';
import {
  getProductivityToolMetaBySlug,
  isProductivityToolSlug,
  type ProductivityToolSlug,
} from './productivityMeta';
import {getProductivityStrings} from './productivityI18n';
import {TEMP_WORLD_NOINDEX} from './siteMode';

export type InfoPageId = 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer';

export interface HreflangLink {
  hreflang: string;
  href: string;
}

export type AppRoute =
  | {type: 'home'; path: '/' | '/kr/'}
  | {type: 'global-home'; path: string; country: RegionalCountryCode; locale: GlobalLocaleCode}
  | {type: 'global-tool'; path: string; country: RegionalCountryCode; locale: GlobalLocaleCode; toolId: string}
  | {type: 'global-info'; path: string; country: RegionalCountryCode; locale: GlobalLocaleCode; pageId: GlobalInfoPageId}
  | {type: 'global-common-hub'; path: '/global/'}
  | {type: 'global-common-tool'; path: string; slug: string}
  | {type: 'platform-category'; path: string; platformCategoryId: LivePlatformCategoryId}
  | {type: 'excel-tool'; path: string; slug: ExcelToolSlug}
  | {type: 'docs-tool'; path: string; slug: DocsToolSlug}
  | {type: 'file-studio-hub'; path: '/platform/file-studio'}
  | {type: 'file-studio-tool'; path: string; slug: FileStudioSlug}
  | {type: 'photo-studio-hub'; path: '/platform/photo-studio'}
  | {type: 'photo-studio-tool'; path: string; slug: PhotoStudioSlug}
  | {type: 'productivity-tool'; path: string; slug: ProductivityToolSlug}
  | {type: 'category'; path: string; categoryId: CategoryId}
  | {type: 'calculator'; path: string; calculatorId: CalculatorId}
  | {type: 'guide'; path: string; categoryId?: GuideCategoryId}
  | {type: 'faq'; path: string; categoryId?: GuideCategoryId; faqPath?: string}
  | {type: 'salary-table'; path: '/salary-table'}
  | {type: 'monthly-salary-table'; path: '/monthly-salary-table'}
  | {type: 'letter'; path: '/letter'}
  | {type: 'calendar'; path: string; page: CalendarPageId}
  | {type: 'sitemap'; path: '/sitemap'}
  | {type: 'info'; path: string; pageId: InfoPageId}
  | {type: 'not-found'; path: string};

export interface InfoPageMeta {
  id: InfoPageId;
  path: string;
  label: string;
  seoTitle: string;
  seoDescription: string;
}

export const INFO_PAGES: InfoPageMeta[] = [
  {
    id: 'about',
    path: '/about',
    label: '사이트 소개',
    seoTitle: '사이트 소개 – 인포킷(infokit) 생활 도구 플랫폼 | 인포킷',
    seoDescription:
      '인포킷(infokit)의 운영 목적, 핵심 도구 216종(PDF 3종 통합 기준 고유 213종: 한국어 전용 61종·엑셀 6종·문서 9종·파일 스튜디오 8종·사진 스튜디오 7종·생산성 5종·글로벌 유틸리티 120종)과 해외 11개국 계산기 51종 제공 원칙, 브라우저 내 처리 구조와 업데이트 기준을 소개합니다.',
  },
  {
    id: 'contact',
    path: '/contact',
    label: '문의하기',
    seoTitle: '문의하기 | 인포킷',
    seoDescription:
      '인포킷(infokit) 계산 오류 신고, 기능 개선 및 신규 도구 제안, 사이트 이용 문의를 접수하고 공식 이메일 안내를 확인할 수 있습니다.',
  },
  {
    id: 'privacy',
    path: '/privacy',
    label: '개인정보처리방침',
    seoTitle: '개인정보처리방침 | 인포킷',
    seoDescription:
      '인포킷(infokit)의 개인정보 미수집 원칙, 브라우저 내 계산 처리 구조, 쿠키 및 Google Analytics·광고 서비스 이용 안내를 확인하세요.',
  },
  {
    id: 'terms',
    path: '/terms',
    label: '이용약관',
    seoTitle: '이용약관 | 인포킷',
    seoDescription:
      '인포킷(infokit) 서비스의 이용 조건, 무료 계산기 제공 범위, 지식재산권 및 책임 한계에 관한 이용약관입니다.',
  },
  {
    id: 'disclaimer',
    path: '/disclaimer',
    label: '계산 기준 및 면책 안내',
    seoTitle: '계산 기준 및 면책 안내 | 인포킷',
    seoDescription:
      '인포킷(infokit) 내 급여·세금·금융·부동산·자동차·생활 계산기에 적용된 법령 기준과 계산 결과의 참고용 성격 및 법적 책임 한계를 안내합니다.',
  },
];

export const SITE_ORIGIN = 'https://infokit.site';

export const HOME_SEO = {
  title: '인포킷 | 생활 계산기와 온라인 도구',
  ogTitle: '인포킷 - 급여·세금 계산기와 생활 유틸리티',
  description:
    '인포킷은 월급·시급·주휴수당·퇴직금·세금 등 생활에 필요한 무료 계산기와 실용 정보를 제공합니다.',
};

const REGIONAL_HOME_SEO: Record<
  Exclude<GlobalLocaleCode, 'ko-KR'>,
  {title: string; description: string}
> = {
  'en-US': {
    title: 'infokit US | Free Paycheck, Tax, Mortgage & Local PDF/Photo Tools',
    description:
      '8 free U.S. calculators (paycheck, federal & state income tax, property tax, sales tax, mortgage, 401(k), tip) plus browser-local PDF, photo, and CSV/JSON tools.',
  },
  'en-GB': {
    title: 'infokit UK | Take-Home Pay, Tax, NI, VAT & Local PDF/Photo Tools',
    description:
      '7 free UK calculators (take-home pay, Income Tax, National Insurance, Stamp Duty, VAT, mortgage, pension) plus browser-local PDF, image, and data tools in GBP (£).',
  },
  'de-DE': {
    title: 'infokit Deutschland | MwSt., Einkommensteuer, Kredit & lokale PDF-Tools',
    description:
      '6 kostenlose DE-Rechner (MwSt., Einkommensteuer, Sozialversicherung, Kredit, Mietkosten, Gehaltsvergleich) plus lokale PDF-, Foto- und Daten-Tools in Euro (€).',
  },
  'ja-JP': {
    title: 'infokit 日本 | 消費税・所得税・住民税・住宅ローン & ローカルPDF・画像ツール',
    description:
      '消費税（10%・8%）・所得税・住民税・住宅ローンの無料試算ツールと、サーバー送信不要のPDF・画像・CSV/JSONツールを登録不要で提供します。',
  },
  'zh-CN': {
    title: 'infokit 中国 | 免费个税、增值税、房贷与本地 PDF/图片工具',
    description:
      '提供个人所得税、增值税与等额本息房贷计算器（¥ CNY），以及无需上传服务器的本地 PDF、图片与 CSV/JSON 工具；社保与公积金测算仍在准备中。',
  },
  'fr-FR': {
    title: 'infokit France | Impôt, TVA, crédit immobilier & outils PDF/Photo locaux',
    description:
      'Calculateurs gratuits en euros (€) pour l’impôt sur le revenu, la TVA et le crédit immobilier, plus outils PDF, photo et CSV/JSON sans envoi serveur.',
  },
  'en-CA': {
    title: 'infokit Canada | Federal Tax, GST/HST, RRSP, Mortgage & PDF/Photo Tools',
    description:
      'Free CAD ($) calculators for Canadian federal tax, GST/HST, RRSP, and mortgages, plus browser-local PDF, photo, and data utilities. Provincial tools remain in verification.',
  },
  'fr-CA': {
    title: 'infokit Canada (FR) | Impôt fédéral, TPS/TVH, REER & outils PDF/Photo',
    description:
      'Calculateurs gratuits en CAD ($) pour l’impôt fédéral, la TPS/TVH, le REER et l’hypothèque, avec utilitaires PDF, photo et CSV/JSON sans téléversement.',
  },
  'en-AU': {
    title: 'infokit Australia | Income Tax, Medicare, Super, GST & PDF/Photo Tools',
    description:
      '5 free AUD ($) calculators for income tax, Medicare levy, superannuation, GST, and home loans, plus private browser-local PDF, photo, and CSV/JSON utilities.',
  },
  'en-IN': {
    title: 'infokit India | Income Tax, GST, EPF, EMI & Local PDF/Photo Tools',
    description:
      'Free INR (₹) calculators for income tax, GST, EPF, and home loan EMI with official links, plus browser-local PDF, image, and CSV/JSON productivity tools.',
  },
  'pt-BR': {
    title: 'infokit Brasil | INSS, Salário Líquido, FGTS, Financiamento & PDF/Fotos',
    description:
      'Calculadoras gratuitas em reais (R$) para INSS, salário líquido, FGTS e financiamento, além de ferramentas locais de PDF, imagens e CSV/JSON no navegador.',
  },
  'es-ES': {
    title: 'infokit España | Nómina, IVA, Hipoteca & herramientas PDF/Foto locales',
    description:
      'Calculadoras gratuitas en euros (€) para nómina neta, IVA e hipoteca, junto con herramientas locales de PDF, imágenes y CSV/JSON sin subir archivos.',
  },
};

export function normalizePathname(rawPathname: string): string {
  if (!rawPathname || rawPathname === '/') return '/';
  return rawPathname.replace(/\/+$/, '') || '/';
}

/**
 * Normalizes an internal path to end with a trailing slash so URLs match
 * GitHub Pages static directory output (`dist/.../index.html`) directly.
 */
export function toTrailingSlashPath(rawPath: string): string {
  if (!rawPath || rawPath === '/') return '/';
  if (/^https?:\/\//i.test(rawPath) || rawPath.startsWith('#') || rawPath.startsWith('mailto:')) {
    return rawPath;
  }
  const [withoutHash, hash] = rawPath.split('#');
  const [pathOnly, query] = withoutHash.split('?');
  if (!pathOnly || pathOnly === '/') {
    return `/${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
  }
  const withLeading = pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`;
  const isFile = /\.[a-z0-9]{1,8}$/i.test(withLeading);
  const normalized = isFile || withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
  return `${normalized}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
}

export function toCanonicalUrl(rawPath: string): string {
  return `${SITE_ORIGIN}${toTrailingSlashPath(rawPath)}`;
}

export function isCategoryIndexable(categoryId: CategoryId): boolean {
  if (categoryId === 'all') return true;
  return getToolsByCategory(categoryId).some((tool) => tool.status === 'available');
}

export function getCountryForRoute(route: AppRoute): GlobalCountryCode {
  if (
    route.type === 'global-home' ||
    route.type === 'global-tool' ||
    route.type === 'global-info'
  ) {
    return route.country;
  }
  return 'kr';
}

export function getLocaleForRoute(route: AppRoute): GlobalLocaleCode {
  if (
    route.type === 'global-home' ||
    route.type === 'global-tool' ||
    route.type === 'global-info'
  ) {
    return route.locale;
  }
  if (route.type === 'global-common-hub' || route.type === 'global-common-tool') {
    return 'en-US';
  }
  return 'ko-KR';
}

function isGlobalInfoSegment(value: string): value is GlobalInfoPageId {
  return (
    value === 'about' ||
    value === 'contact' ||
    value === 'privacy' ||
    value === 'terms' ||
    value === 'disclaimer'
  );
}

export function resolveRoute(rawPathname: string): AppRoute {
  const pathname = normalizePathname(rawPathname);

  if (pathname === '/') {
    return {type: 'home', path: '/'};
  }

  if (pathname === '/kr') {
    return {type: 'home', path: '/kr/'};
  }

  // Global Common Calculators Hub & 35 Canonical Tools
  if (pathname === '/global') {
    return {type: 'global-common-hub', path: '/global/'};
  }
  if (pathname.startsWith('/global/')) {
    const matchedCommon = getCommonToolByPath(pathname);
    if (matchedCommon) {
      return {
        type: 'global-common-tool',
        path: matchedCommon.path,
        slug: matchedCommon.slug,
      };
    }
    return {type: 'not-found', path: pathname};
  }

  // Stage 2 Excel Productivity Suite routes: /platform/excel/{slug}
  if (pathname.startsWith('/platform/excel/')) {
    const slug = pathname.slice('/platform/excel/'.length);
    if (isExcelToolSlug(slug)) {
      return {
        type: 'excel-tool',
        path: `/platform/excel/${slug}`,
        slug,
      };
    }
    return {type: 'not-found', path: pathname};
  }

  // Stage 3 Work Documents Suite routes: /platform/docs/{slug}
  if (pathname.startsWith('/platform/docs/')) {
    const slug = pathname.slice('/platform/docs/'.length);
    if (isDocsToolSlug(slug)) {
      return {
        type: 'docs-tool',
        path: `/platform/docs/${slug}`,
        slug,
      };
    }
    return {type: 'not-found', path: pathname};
  }

  // Infokit File Studio routes: /platform/file-studio and /platform/file-studio/{slug}
  if (pathname === '/platform/file-studio') {
    return {type: 'file-studio-hub', path: '/platform/file-studio'};
  }
  if (pathname.startsWith('/platform/file-studio/')) {
    const slug = pathname.slice('/platform/file-studio/'.length);
    if (isFileStudioSlug(slug)) {
      return {
        type: 'file-studio-tool',
        path: `/platform/file-studio/${slug}`,
        slug,
      };
    }
    return {type: 'not-found', path: pathname};
  }

  // Infokit Photo Studio routes: /platform/photo-studio and /platform/photo-studio/{slug}
  if (pathname === '/platform/photo-studio') {
    return {type: 'photo-studio-hub', path: '/platform/photo-studio'};
  }
  if (pathname.startsWith('/platform/photo-studio/')) {
    const slug = pathname.slice('/platform/photo-studio/'.length);
    if (isPhotoStudioSlug(slug)) {
      return {
        type: 'photo-studio-tool',
        path: `/platform/photo-studio/${slug}`,
        slug,
      };
    }
    return {type: 'not-found', path: pathname};
  }

  // Stage 5 Personal & Work Productivity Suite routes: /platform/productivity/{slug}
  if (pathname.startsWith('/platform/productivity/')) {
    const slug = pathname.slice('/platform/productivity/'.length);
    if (isProductivityToolSlug(slug)) {
      return {
        type: 'productivity-tool',
        path: `/platform/productivity/${slug}`,
        slug,
      };
    }
    return {type: 'not-found', path: pathname};
  }

  // Stage 1 Platform Category Hubs (live categories only: excel, docs, life-tools)
  if (pathname.startsWith('/platform/')) {
    const seg = pathname.slice('/platform/'.length);
    if (isLivePlatformCategoryId(seg)) {
      return {
        type: 'platform-category',
        path: `/platform/${seg}`,
        platformCategoryId: seg,
      };
    }
    return {type: 'not-found', path: pathname};
  }

  // Bilingual Canada French routes: /ca/fr/ and /ca/fr/{info}/
  if (pathname === '/ca/fr') {
    return {type: 'global-home', path: '/ca/fr/', country: 'ca', locale: 'fr-CA'};
  }
  if (pathname.startsWith('/ca/fr/')) {
    const rest = pathname.slice('/ca/fr/'.length);
    if (isGlobalInfoSegment(rest)) {
      return {
        type: 'global-info',
        path: getGlobalInfoPath('ca', rest, 'fr-CA'),
        country: 'ca',
        locale: 'fr-CA',
        pageId: rest,
      };
    }
    return {type: 'not-found', path: pathname};
  }

  // Regional country homepages & pages: /us/, /uk/, /de/, /jp/, /cn/, /fr/, /ca/, /au/, /in/, /br/, /es/
  for (const code of REGIONAL_COUNTRY_ORDER) {
    const defaultLocale = GLOBAL_COUNTRIES[code].defaultLocale;
    if (pathname === `/${code}`) {
      return {type: 'global-home', path: `/${code}/`, country: code, locale: defaultLocale};
    }
    if (pathname.startsWith(`/${code}/`)) {
      const rest = pathname.slice(code.length + 2);
      if (isGlobalInfoSegment(rest)) {
        return {
          type: 'global-info',
          path: getGlobalInfoPath(code, rest, defaultLocale),
          country: code,
          locale: defaultLocale,
          pageId: rest,
        };
      }
      const matchedTool = getGlobalToolByPath(pathname);
      if (matchedTool && matchedTool.country === code) {
        return {
          type: 'global-tool',
          path: matchedTool.path,
          country: code,
          locale: defaultLocale,
          toolId: matchedTool.id,
        };
      }
      return {type: 'not-found', path: pathname};
    }
  }

  if (pathname === '/salary-table') {
    return {type: 'salary-table', path: '/salary-table'};
  }

  if (pathname === '/monthly-salary-table') {
    return {type: 'monthly-salary-table', path: '/monthly-salary-table'};
  }

  if (pathname === '/letter') {
    return {type: 'letter', path: '/letter'};
  }

  if (pathname === '/calendar') {
    return {type: 'calendar', path: '/calendar', page: 'hub'};
  }
  if (pathname === '/calendar/2027') {
    return {type: 'calendar', path: '/calendar/2027', page: 'year-2027'};
  }
  if (pathname === '/calendar/year-end-tax') {
    return {type: 'calendar', path: '/calendar/year-end-tax', page: 'year-end-tax'};
  }
  if (pathname === '/calendar/auto-tax-january') {
    return {type: 'calendar', path: '/calendar/auto-tax-january', page: 'auto-tax-january'};
  }
  if (pathname === '/calendar/vat-january') {
    return {type: 'calendar', path: '/calendar/vat-january', page: 'vat-january'};
  }
  if (pathname === '/calendar/national-scholarship-2027-1') {
    return {
      type: 'calendar',
      path: '/calendar/national-scholarship-2027-1',
      page: 'national-scholarship-2027-1',
    };
  }
  if (pathname === '/calendar/youth-future-savings-3') {
    return {
      type: 'calendar',
      path: '/calendar/youth-future-savings-3',
      page: 'youth-future-savings-3',
    };
  }

  if (pathname === '/sitemap') {
    return {type: 'sitemap', path: '/sitemap'};
  }

  if (pathname === '/guide') {
    return {type: 'guide', path: '/guide'};
  }

  const matchedGuideCategory = GUIDE_CATEGORIES.find((g) => g.path === pathname);
  if (matchedGuideCategory) {
    return {
      type: 'guide',
      path: matchedGuideCategory.path,
      categoryId: matchedGuideCategory.id,
    };
  }

  if (pathname === '/faq') {
    return {type: 'faq', path: '/faq'};
  }

  const matchedFaqCategory = FAQ_CATEGORIES.find((c) => c.path === pathname);
  if (matchedFaqCategory) {
    return {
      type: 'faq',
      path: matchedFaqCategory.path,
      categoryId: matchedFaqCategory.id,
    };
  }

  const matchedFaqItem = getFaqByPath(pathname);
  if (matchedFaqItem) {
    return {
      type: 'faq',
      path: matchedFaqItem.path,
      categoryId: matchedFaqItem.category,
      faqPath: matchedFaqItem.path,
    };
  }

  if (pathname === '/tools/qr-generator') {
    return {
      type: 'calculator',
      path: '/qr-generator',
      calculatorId: 'qr-generator',
    };
  }

  const matchedCalc = CALCULATOR_DEFINITIONS.find((c) => c.path === pathname);
  if (matchedCalc) {
    return {
      type: 'calculator',
      path: matchedCalc.path,
      calculatorId: matchedCalc.id,
    };
  }

  const matchedCategory = ALL_CATEGORIES.find((c) => c.path === pathname);
  if (matchedCategory) {
    return {
      type: 'category',
      path: matchedCategory.path,
      categoryId: matchedCategory.id,
    };
  }

  const matchedInfo = INFO_PAGES.find((p) => p.path === pathname);
  if (matchedInfo) {
    return {
      type: 'info',
      path: matchedInfo.path,
      pageId: matchedInfo.id,
    };
  }

  return {type: 'not-found', path: pathname};
}

export function getHreflangsForRoute(route: AppRoute): HreflangLink[] {
  if (route.type === 'home' && route.path === '/kr/') {
    return [];
  }
  if (route.type === 'home' || route.type === 'global-home') {
    const links: HreflangLink[] = [];
    for (const code of GLOBAL_COUNTRY_ORDER) {
      for (const locale of GLOBAL_COUNTRIES[code].supportedLocales) {
        const hrefPath = code === 'kr' ? '/' : getCountryHomePath(code, locale);
        links.push({
          hreflang: GLOBAL_LOCALES[locale].hreflang,
          href: toCanonicalUrl(hrefPath),
        });
      }
    }
    links.push({hreflang: 'x-default', href: `${SITE_ORIGIN}/`});
    return links;
  }

  if (route.type === 'info' || route.type === 'global-info') {
    const pageId = route.pageId;
    const links: HreflangLink[] = [
      {hreflang: 'ko-KR', href: toCanonicalUrl(`/${pageId}`)},
    ];
    for (const code of REGIONAL_COUNTRY_ORDER) {
      for (const locale of GLOBAL_COUNTRIES[code].supportedLocales) {
        const infoPath = getGlobalInfoPath(code, pageId, locale);
        if (!isGlobalInfoIndexable(infoPath)) continue;
        links.push({
          hreflang: GLOBAL_LOCALES[locale].hreflang,
          href: toCanonicalUrl(infoPath),
        });
      }
    }
    links.push({hreflang: 'x-default', href: toCanonicalUrl(`/${pageId}`)});
    return links;
  }

  return [];
}

export function getHtmlLangForRoute(route: AppRoute): string {
  if (route.type === 'global-common-hub' || route.type === 'global-common-tool') {
    return 'en';
  }
  return GLOBAL_LOCALES[getLocaleForRoute(route)].htmlLang;
}

export function getOgLocaleForRoute(route: AppRoute): string {
  if (route.type === 'global-common-hub' || route.type === 'global-common-tool') {
    return 'en_US';
  }
  return GLOBAL_LOCALES[getLocaleForRoute(route)].ogLocale;
}

const KO_DEFAULT_KEYWORDS =
  '인포킷, infokit, 인포킷 계산기, 월급 계산기, 월급 실수령액 계산기, 시급 계산기, 주휴수당 계산기, 퇴직금 계산기, 연차수당 계산기, 최저임금 계산기, 통상임금 계산기';

const LOCALE_OG_IMAGE_ALT: Record<GlobalLocaleCode, string> = {
  'ko-KR': '인포킷(infokit) – 무료 생활 계산기 및 온라인 도구 모음',
  'en-US': 'infokit – Free online calculators and browser utilities',
  'en-GB': 'infokit – Free online calculators and browser utilities',
  'en-CA': 'infokit – Free online calculators and browser utilities',
  'en-AU': 'infokit – Free online calculators and browser utilities',
  'en-IN': 'infokit – Free online calculators and browser utilities',
  'de-DE': 'infokit – Kostenlose Online-Rechner und Browser-Tools',
  'ja-JP': 'infokit – 無料オンライン計算機・ブラウザツール',
  'zh-CN': 'infokit – 免费在线计算器与浏览器工具',
  'fr-FR': 'infokit – Calculateurs en ligne et outils gratuits dans le navigateur',
  'fr-CA': 'infokit – Calculateurs en ligne et outils gratuits dans le navigateur',
  'pt-BR': 'infokit – Calculadoras online e ferramentas gratuitas no navegador',
  'es-ES': 'infokit – Calculadoras online y herramientas gratuitas en el navegador',
};

export function getBrandMetaForRoute(route: AppRoute): {
  ogSiteName: string;
  ogImageAlt: string;
  keywords: string | null;
} {
  if (route.type === 'global-common-hub' || route.type === 'global-common-tool') {
    return {
      ogSiteName: 'infokit',
      ogImageAlt: LOCALE_OG_IMAGE_ALT['en-US'],
      keywords: null,
    };
  }
  const locale = getLocaleForRoute(route);
  if (locale === 'ko-KR') {
    return {
      ogSiteName: '인포킷 (infokit)',
      ogImageAlt: LOCALE_OG_IMAGE_ALT['ko-KR'],
      keywords: KO_DEFAULT_KEYWORDS,
    };
  }
  return {
    ogSiteName: 'infokit',
    ogImageAlt: LOCALE_OG_IMAGE_ALT[locale],
    keywords: null,
  };
}

const THIN_GLOBAL_INFO_PATHS = new Set<string>([
  '/de/contact/',
  '/fr/contact/',
  '/de/disclaimer/',
  '/es/disclaimer/',
  '/de/about/',
  '/es/contact/',
  '/ca/fr/about/',
  '/br/contact/',
  '/br/disclaimer/',
  '/fr/about/',
  '/ca/about/',
  '/in/contact/',
  '/au/contact/',
  '/uk/disclaimer/',
  '/ca/fr/contact/',
  '/au/disclaimer/',
  '/ca/fr/disclaimer/',
  '/es/about/',
  '/br/about/',
  '/uk/contact/',
  '/in/disclaimer/',
  '/ca/disclaimer/',
  '/fr/disclaimer/',
  '/in/terms/',
  '/cn/contact/',
  '/ca/contact/',
  '/br/terms/',
  '/es/terms/',
  '/au/terms/',
  '/in/about/',
  '/cn/disclaimer/',
  '/de/terms/',
  '/au/about/',
  '/fr/terms/',
  '/ca/fr/terms/',
  '/uk/about/',
]);

export function isGlobalInfoIndexable(rawPath: string): boolean {
  return !THIN_GLOBAL_INFO_PATHS.has(toTrailingSlashPath(rawPath));
}

const PDF_REPRESENTATIVE_CANONICAL: Partial<Record<CalculatorId, string>> = {
  'pdf-merge': toCanonicalUrl('/platform/file-studio/pdf-merge'),
  'pdf-split': toCanonicalUrl('/platform/file-studio/pdf-split'),
  'image-to-pdf': toCanonicalUrl('/platform/file-studio/image-to-pdf'),
};

export function getSeoForRoute(route: AppRoute): {
  title: string;
  ogTitle?: string;
  description: string;
  canonicalUrl: string | null;
  robots: string;
} {
  if (route.type === 'global-home') {
    const seoKey =
      route.locale === 'ko-KR' ? 'en-US' : route.locale;
    const seo = REGIONAL_HOME_SEO[seoKey];
    return {
      title: seo.title,
      description: seo.description,
      canonicalUrl: toCanonicalUrl(route.path),
      robots: TEMP_WORLD_NOINDEX ? 'noindex, follow' : 'index, follow',
    };
  }

  if (route.type === 'global-tool') {
    const tool = getGlobalToolByPath(route.path);
    if (tool) {
      return {
        title: tool.seoTitle,
        description: tool.seoDescription,
        canonicalUrl: toCanonicalUrl(tool.path),
        robots: TEMP_WORLD_NOINDEX
          ? 'noindex, follow'
          : tool.status === 'available'
            ? 'index, follow'
            : 'noindex, follow',
      };
    }
  }

  if (route.type === 'global-info') {
    const page = getUiDictionary(route.country, route.locale).infoPages[route.pageId];
    return {
      title: page.seoTitle,
      description: page.seoDescription,
      canonicalUrl: toCanonicalUrl(route.path),
      robots: TEMP_WORLD_NOINDEX
        ? 'noindex, follow'
        : isGlobalInfoIndexable(route.path)
          ? 'index, follow'
          : 'noindex, follow',
    };
  }

  if (route.type === 'global-common-hub') {
    return {
      title: 'Global Common Calculators & Utilities (120 Free Browser Tools) | infokit',
      description:
        '120 free browser-local utilities and calculators for currency exchange, math, dates, unit conversion, text, PDF, images, QR/barcodes, and developer workflows.',
      canonicalUrl: toCanonicalUrl('/global/'),
      robots: TEMP_WORLD_NOINDEX ? 'noindex, follow' : 'index, follow',
    };
  }

  if (route.type === 'global-common-tool') {
    const tool = getCommonToolByPath(route.path);
    if (tool) {
      return {
        title: tool.seoTitle,
        description: tool.seoDescription,
        canonicalUrl: toCanonicalUrl(tool.path),
        robots: TEMP_WORLD_NOINDEX ? 'noindex, follow' : 'index, follow',
      };
    }
  }

  if (route.type === 'excel-tool') {
    const meta = getExcelToolMetaBySlug(route.slug);
    if (meta) {
      return {
        title: meta.seoTitleKo,
        description: meta.seoDescKo,
        canonicalUrl: toCanonicalUrl(meta.path),
        robots: 'index, follow',
      };
    }
  }

  if (route.type === 'docs-tool') {
    const meta = getDocsToolMetaBySlug(route.slug);
    if (meta) {
      return {
        title: meta.seoTitleKo,
        description: meta.seoDescKo,
        canonicalUrl: toCanonicalUrl(meta.path),
        robots: 'index, follow',
      };
    }
  }

  if (route.type === 'file-studio-hub') {
    return {
      title: FILE_STUDIO_HUB_META.seoTitle,
      description: FILE_STUDIO_HUB_META.seoDescription,
      canonicalUrl: toCanonicalUrl(FILE_STUDIO_HUB_META.path),
      robots: 'index, follow',
    };
  }

  if (route.type === 'file-studio-tool') {
    const meta = getFileStudioToolBySlug(route.slug);
    if (meta) {
      return {
        title: meta.seoTitle,
        description: meta.seoDescription,
        canonicalUrl: toCanonicalUrl(meta.path),
        robots: 'index, follow',
      };
    }
  }

  if (route.type === 'photo-studio-hub') {
    return {
      title: PHOTO_STUDIO_HUB_META.seoTitle,
      description: PHOTO_STUDIO_HUB_META.seoDescription,
      canonicalUrl: toCanonicalUrl(PHOTO_STUDIO_HUB_META.path),
      robots: 'index, follow',
    };
  }

  if (route.type === 'photo-studio-tool') {
    const meta = getPhotoStudioToolBySlug(route.slug);
    if (meta) {
      return {
        title: meta.seoTitle,
        description: meta.seoDescription,
        canonicalUrl: toCanonicalUrl(meta.path),
        robots: 'index, follow',
      };
    }
  }

  if (route.type === 'productivity-tool') {
    const meta = getProductivityToolMetaBySlug(route.slug);
    if (meta) {
      const copy = getProductivityStrings('ko-KR').tools[route.slug];
      return {
        title: copy.seoTitle,
        description: copy.seoDescription,
        canonicalUrl: toCanonicalUrl(meta.path),
        robots: 'index, follow',
      };
    }
  }

  if (route.type === 'platform-category') {
    const cat = getPlatformCategoryById(route.platformCategoryId);
    const copy = getPlatformCategoryCopy(route.platformCategoryId, 'ko-KR');
    if (cat) {
      return {
        title: copy.seoTitle,
        description: copy.seoDescription,
        canonicalUrl: toCanonicalUrl(cat.path),
        robots: 'index, follow',
      };
    }
  }

  if (route.type === 'calculator') {
    const calc = getCalculatorById(route.calculatorId);
    return {
      title: calc.seoTitle,
      description: calc.seoDescription,
      canonicalUrl: PDF_REPRESENTATIVE_CANONICAL[route.calculatorId] ?? toCanonicalUrl(calc.path),
      robots: 'index, follow',
    };
  }

  if (route.type === 'category') {
    const cat = getCategoryById(route.categoryId);
    return {
      title: cat.seoTitle,
      description: cat.seoDescription,
      canonicalUrl: toCanonicalUrl(cat.path),
      robots: isCategoryIndexable(route.categoryId) ? 'index, follow' : 'noindex, follow',
    };
  }

  if (route.type === 'guide') {
    if (route.categoryId) {
      const guide = getGuideCategoryById(route.categoryId);
      return {
        title: guide.seoTitle,
        description: guide.seoDescription,
        canonicalUrl: toCanonicalUrl(guide.path),
        robots: 'index, follow',
      };
    }
    return {
      title: GUIDE_HUB_SEO.title,
      description: GUIDE_HUB_SEO.description,
      canonicalUrl: toCanonicalUrl(GUIDE_HUB_SEO.path),
      robots: 'index, follow',
    };
  }

  if (route.type === 'faq') {
    if (route.faqPath) {
      const item = getFaqByPath(route.faqPath);
      if (item) {
        return {
          title: item.seoTitle,
          description: item.seoDescription,
          canonicalUrl: toCanonicalUrl(item.path),
          robots: 'index, follow',
        };
      }
    }
    if (route.categoryId) {
      const faqCat = getFaqCategoryById(route.categoryId);
      return {
        title: faqCat.seoTitle,
        description: faqCat.seoDescription,
        canonicalUrl: toCanonicalUrl(faqCat.path),
        robots: 'index, follow',
      };
    }
    return {
      title: FAQ_HUB_SEO.title,
      description: FAQ_HUB_SEO.description,
      canonicalUrl: toCanonicalUrl(FAQ_HUB_SEO.path),
      robots: 'index, follow',
    };
  }

  if (route.type === 'salary-table') {
    return {
      title: '연봉별 월 실수령액 표 (2027년 기준) | 인포킷',
      description:
        '2027년 기준 연봉 2,400만 원부터 1억 2,000만 원까지 100만 원 단위 연봉 실수령액 표입니다. 본인 1명, 비과세 식대 20만 원, 퇴직금 별도(÷12), 원천징수 100% 기준 월 실수령액과 월 공제 합계(4대보험+세금)를 확인하세요.',
      canonicalUrl: toCanonicalUrl('/salary-table'),
      robots: 'index, follow',
    };
  }

  if (route.type === 'monthly-salary-table') {
    return {
      title: '월급별 실수령액 표 (2027년 기준) | 인포킷',
      description:
        '2027년 기준 세전 월급 200만 원부터 1,000만 원까지 10만 원 단위 월급별 실수령액 표입니다. 본인 1명, 비과세 식대 20만 원, 퇴직금 별도, 원천징수 100% 기준 월 실수령액과 연간 실수령액을 한눈에 확인하세요.',
      canonicalUrl: toCanonicalUrl('/monthly-salary-table'),
      robots: 'index, follow',
    };
  }

  if (route.type === 'letter') {
    return {
      title: '인포킷 레터 — 2027년 제도·법령, 뭐가 바뀌나 | 인포킷',
      description:
        '2027년 1월부터 바뀌는 4대보험료·최저임금·실업급여·고용보험 가입 기준, 연말정산 간소화 일정, 대중교통 소득공제 폐지까지 날짜순으로 정리한 인포킷 레터입니다. 항목별 적용 시점과 공식 출처, 관련 계산기를 확인하세요.',
      canonicalUrl: toCanonicalUrl('/letter'),
      robots: 'index, follow',
    };
  }

  if (route.type === 'calendar') {
    const calendarSeoMap: Record<CalendarPageId, {title: string; description: string}> = {
      hub: {
        title: '2027년 제도 일정 캘린더 — 놓치면 손해 보는 마감일 | 인포킷',
        description:
          '2027년 연말정산 간소화·국가장학금·부가세·자동차세 연납 등 놓치면 손해 보는 제도 마감일을 D-day로 정리했습니다. 다음 7일·30일 마감 일정과 월별 일정, 상시 신청 제도를 확인하세요.',
      },
      'year-2027': {
        title: '2027년 제도 일정표 — 법정 세금·기관 공고 일정 | 인포킷',
        description:
          '2027년 1~12월 부가세·종합소득세·재산세·자동차세·종합부동산세 등 법정 세금 일정과 연말정산·국가장학금·근로장려금·청년미래적금 기관 공고 일정을 한 표로 정리했습니다. 기한 이월과 미확정 일정을 표시했습니다.',
      },
      'year-end-tax': {
        title: '2027년 연말정산 간소화 개통 1월 15일·일괄제공 동의 1월 19일 | 인포킷',
        description:
          '2027년 연말정산 간소화 서비스 1월 15일 개통(자료 46종, 국민성장펀드 추가), 회사 명단 등록 1월 14일, 의료비 신고센터 1월 15~17일, 일괄제공 동의 1월 19일, 지급명세서 3월 10일, 환급 법정 기한 4월 9일 일정을 정리했습니다.',
      },
      'auto-tax-january': {
        title: '2027년 자동차세 1월 연납 — 1월 16일~2월 1일 약 4.6% 할인 | 인포킷',
        description:
          '2027년 자동차세 1월 연납 기간은 1월 16일부터 2월 1일까지입니다(1월 31일 일요일 이월). 약 4.6%(공제율 5%) 할인과 3·6·9월 연납 할인 축소 안내, 자동차세 계산기 링크를 확인하세요.',
      },
      'vat-january': {
        title: '2027년 1월 부가세 신고 — 2026년 2기 확정 1월 1일~25일 | 인포킷',
        description:
          '2026년 2기 확정 부가세 신고·납부 기간은 2027년 1월 1일부터 1월 25일까지입니다. 개인 일반과세자 대상과 부가세 계산기, 공식 신고 경로를 안내합니다.',
      },
      'national-scholarship-2027-1': {
        title: '2027년 1학기 국가장학금 1차 — 1월 7일 18시 신청 마감 | 인포킷',
        description:
          '2027년 1학기 국가장학금 1차 신청은 2026년 11월 24일 09시부터 2027년 1월 7일 18시까지입니다. 서류·가구원 동의는 1월 14일 18시까지이며 2차 일정은 추후 공지입니다.',
      },
      'youth-future-savings-3': {
        title: '청년미래적금 3차 모집 — 2027년 1분기 예정 (날짜 미공고) | 인포킷',
        description:
          '청년미래적금 3차 모집은 2027년 1분기 예정으로 정확한 날짜는 아직 공고되지 않았습니다. 직전 2차 모집(2026년 10월 7일~16일) 흐름과 확인 방법을 안내합니다.',
      },
    };
    const meta = calendarSeoMap[route.page];
    return {
      title: meta.title,
      description: meta.description,
      canonicalUrl: toCanonicalUrl(route.path),
      robots: 'index, follow',
    };
  }

  if (route.type === 'sitemap') {
    return {
      title: '전체 사이트맵 – 계산기·생활정보·FAQ 안내 | 인포킷',
      description:
        '인포킷(infokit)에서 운영하는 핵심 도구 216종(고유 213종), 해외 11개국 계산기 51종, 분야별 생활정보 가이드(6개), 자주 묻는 질문(FAQ 24건), 정책 페이지를 한눈에 확인할 수 있습니다.',
      canonicalUrl: toCanonicalUrl('/sitemap'),
      robots: 'index, follow',
    };
  }

  if (route.type === 'info') {
    const page = INFO_PAGES.find((p) => p.id === route.pageId) ?? INFO_PAGES[0];
    return {
      title: page.seoTitle,
      description: page.seoDescription,
      canonicalUrl: toCanonicalUrl(page.path),
      robots: 'index, follow',
    };
  }

  if (route.type === 'not-found') {
    return {
      title: '페이지를 찾을 수 없습니다 (404) | 인포킷',
      description:
        '요청하신 페이지를 찾을 수 없습니다. 인포킷(infokit) 메인 페이지 또는 전체 도구 목록에서 원하시는 계산기를 찾아보세요.',
      canonicalUrl: null,
      robots: 'noindex, nofollow',
    };
  }

  // Both `/` and `/kr/` consolidate to canonical `https://infokit.site/`
  return {
    title: HOME_SEO.title,
    ogTitle: HOME_SEO.ogTitle,
    description: HOME_SEO.description,
    canonicalUrl: `${SITE_ORIGIN}/`,
    robots: 'index, follow',
  };
}

