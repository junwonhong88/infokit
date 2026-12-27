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
      '인포킷(infokit)의 운영 목적, 핵심 도구 201종(한국어 전용 61종·엑셀·문서·생산성·글로벌 유틸리티 120종)과 해외 11개국 계산기 51종 제공 원칙, 브라우저 내 처리 구조와 업데이트 기준을 소개합니다.',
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
    title: 'infokit US | Free Sales Tax, Mortgage & Tip Calculators',
    description:
      'Free browser-based U.S. calculators for sales tax, mortgage monthly payments, and restaurant tipping—formatted in USD ($) with no sign-up required.',
  },
  'en-GB': {
    title: 'infokit UK | Free VAT & Mortgage Calculators',
    description:
      'Free UK calculators for HMRC VAT (20% / 5% / 0%) and repayment or interest-only mortgages—formatted in GBP (£) right in your browser.',
  },
  'de-DE': {
    title: 'infokit Deutschland | Kostenlose MwSt.- & Gehaltsvergleich-Rechner',
    description:
      'Kostenlose Online-Rechner für Deutschland: Mehrwertsteuer (19 % / 7 %) und Brutto-Gehaltsvergleich in Euro (€) – direkt im Browser ohne Anmeldung.',
  },
  'ja-JP': {
    title: 'infokit 日本 | 無料の消費税（10%・8%）・住宅ローン計算ツール',
    description:
      '日本円（¥）対応の無料ブラウザ計算ツール。消費税（10%・8%軽減税率）と住宅ローン返済額（元利均等・元金均等）を登録不要で即座に試算できます。',
  },
  'zh-CN': {
    title: 'infokit 中国 | 免费个人所得税、增值税与房贷月供计算器',
    description:
      '面向中国用户的 infokit 免费在线计算器：支持个人所得税、增值税（含税/不含税）及等额本息房贷月供测算（¥ CNY，YYYY-MM-DD），社保与公积金测算仍在准备中。',
  },
  'fr-FR': {
    title: 'infokit France | Calculateurs impôt, TVA et crédit immobilier',
    description:
      'Calculateurs gratuits pour la France en euros (€) et date JJ/MM/AAAA : impôt sur le revenu, TVA (HT/TTC) et crédit immobilier. Les outils salaire net et cotisations restent en préparation.',
  },
  'en-CA': {
    title: 'infokit Canada | Free Federal Tax, GST/HST, RRSP & Mortgage Calculators',
    description:
      'infokit Canada (English): free CAD ($) calculators for federal income tax, GST/HST, RRSP estimates, and Canadian mortgages. Provincial tax and paycheque tools remain in preparation.',
  },
  'fr-CA': {
    title: 'infokit Canada (Français) | Impôt fédéral, TPS/TVH, REER et hypothèque',
    description:
      'infokit Canada en français : calculateurs gratuits en CAD ($) pour l’impôt fédéral, la TPS/TVH, le REER et le prêt hypothécaire. Les outils provinciaux et de paie restent en préparation.',
  },
  'en-AU': {
    title: 'infokit Australia | Free Income Tax, Medicare Levy, GST & Home Loan Calculators',
    description:
      'infokit Australia: free AUD ($) calculators for income tax, Medicare levy, superannuation, GST, and home loan repayments—plus official ATO & Moneysmart reference links.',
  },
  'en-IN': {
    title: 'infokit India | Free Income Tax, GST, EPF & Home Loan EMI Calculators',
    description:
      'infokit India: free INR (₹) calculators for income tax, GST, EPF, and home loan EMI with DD-MM-YYYY formatting and official Income Tax Department & GST Council links.',
  },
  'pt-BR': {
    title: 'infokit Brasil | Calculadoras de INSS, Salário Líquido, FGTS e Financiamento',
    description:
      'Edição brasileira do infokit: calculadoras gratuitas em reais (R$) para INSS, salário líquido, FGTS e financiamento imobiliário, com links oficiais da Receita Federal e Banco Central.',
  },
  'es-ES': {
    title: 'infokit España | Calculadoras de nómina, IVA e hipoteca',
    description:
      'Edición española de infokit: calculadoras gratuitas en euros (€) para nómina neta, IVA y cuota hipotecaria, junto con enlaces oficiales a la Agencia Tributaria y Seguridad Social.',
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
        links.push({
          hreflang: GLOBAL_LOCALES[locale].hreflang,
          href: toCanonicalUrl(getGlobalInfoPath(code, pageId, locale)),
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
      robots: 'index, follow',
    };
  }

  if (route.type === 'global-tool') {
    const tool = getGlobalToolByPath(route.path);
    if (tool) {
      return {
        title: tool.seoTitle,
        description: tool.seoDescription,
        canonicalUrl: toCanonicalUrl(tool.path),
        robots: tool.status === 'available' ? 'index, follow' : 'noindex, follow',
      };
    }
  }

  if (route.type === 'global-info') {
    const page = getUiDictionary(route.country, route.locale).infoPages[route.pageId];
    return {
      title: page.seoTitle,
      description: page.seoDescription,
      canonicalUrl: toCanonicalUrl(route.path),
      robots: 'index, follow',
    };
  }

  if (route.type === 'global-common-hub') {
    return {
      title: 'Global Common Calculators & Utilities (120 Free Browser Tools) | infokit',
      description:
        '120 free browser-local utilities and calculators for currency exchange, math, dates, unit conversion, text, PDF, images, QR/barcodes, and developer workflows.',
      canonicalUrl: toCanonicalUrl('/global/'),
      robots: 'index, follow',
    };
  }

  if (route.type === 'global-common-tool') {
    const tool = getCommonToolByPath(route.path);
    if (tool) {
      return {
        title: tool.seoTitle,
        description: tool.seoDescription,
        canonicalUrl: toCanonicalUrl(tool.path),
        robots: 'index, follow',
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
      canonicalUrl: toCanonicalUrl(calc.path),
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

  if (route.type === 'sitemap') {
    return {
      title: '전체 사이트맵 – 계산기·생활정보·FAQ 안내 | 인포킷',
      description:
        '인포킷(infokit)에서 운영하는 핵심 도구 201종, 해외 11개국 계산기 51종, 분야별 생활정보 가이드(6개), 자주 묻는 질문(FAQ 24건), 정책 페이지를 한눈에 확인할 수 있습니다.',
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

