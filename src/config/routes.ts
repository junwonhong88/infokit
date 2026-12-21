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

export type InfoPageId = 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer';

export type AppRoute =
  | {type: 'home'; path: '/'}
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
      '인포킷(infokit)의 운영 목적, 급여·세금·금융·부동산·자동차·생활·문서·개발 61종 도구 제공 원칙, 브라우저 내 즉시 계산 처리 구조와 업데이트 기준을 소개합니다.',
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
  title: '인포킷(infokit) | 무료 생활 계산기·급여·세금·금융·부동산·자동차·생활·개발 도구',
  description:
    '인포킷은 월급·시급·주휴수당·퇴직금·세금 등 생활에 필요한 무료 계산기와 실용 정보를 제공합니다.',
};

export function normalizePathname(rawPathname: string): string {
  if (!rawPathname || rawPathname === '/') return '/';
  return rawPathname.replace(/\/+$/, '') || '/';
}

export function isCategoryIndexable(categoryId: CategoryId): boolean {
  if (categoryId === 'all') return true;
  return getToolsByCategory(categoryId).some((tool) => tool.status === 'available');
}

export function resolveRoute(rawPathname: string): AppRoute {
  const pathname = normalizePathname(rawPathname);

  if (pathname === '/') {
    return {type: 'home', path: '/'};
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

export function getSeoForRoute(route: AppRoute): {
  title: string;
  description: string;
  canonicalUrl: string | null;
  robots: string;
} {
  if (route.type === 'calculator') {
    const calc = getCalculatorById(route.calculatorId);
    return {
      title: calc.seoTitle,
      description: calc.seoDescription,
      canonicalUrl: `${SITE_ORIGIN}${calc.path}`,
      robots: 'index, follow',
    };
  }

  if (route.type === 'category') {
    const cat = getCategoryById(route.categoryId);
    return {
      title: cat.seoTitle,
      description: cat.seoDescription,
      canonicalUrl: `${SITE_ORIGIN}${cat.path}`,
      robots: isCategoryIndexable(route.categoryId) ? 'index, follow' : 'noindex, follow',
    };
  }

  if (route.type === 'guide') {
    if (route.categoryId) {
      const guide = getGuideCategoryById(route.categoryId);
      return {
        title: guide.seoTitle,
        description: guide.seoDescription,
        canonicalUrl: `${SITE_ORIGIN}${guide.path}`,
        robots: 'index, follow',
      };
    }
    return {
      title: GUIDE_HUB_SEO.title,
      description: GUIDE_HUB_SEO.description,
      canonicalUrl: `${SITE_ORIGIN}${GUIDE_HUB_SEO.path}`,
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
          canonicalUrl: `${SITE_ORIGIN}${item.path}`,
          robots: 'index, follow',
        };
      }
    }
    if (route.categoryId) {
      const faqCat = getFaqCategoryById(route.categoryId);
      return {
        title: faqCat.seoTitle,
        description: faqCat.seoDescription,
        canonicalUrl: `${SITE_ORIGIN}${faqCat.path}`,
        robots: 'index, follow',
      };
    }
    return {
      title: FAQ_HUB_SEO.title,
      description: FAQ_HUB_SEO.description,
      canonicalUrl: `${SITE_ORIGIN}${FAQ_HUB_SEO.path}`,
      robots: 'index, follow',
    };
  }

  if (route.type === 'sitemap') {
    return {
      title: '전체 사이트맵 – 계산기·생활정보·FAQ 안내 | 인포킷',
      description:
        '인포킷(infokit)에서 운영하는 61종 무료 계산기·생활·문서 도구와 분야별 생활정보 가이드, 자주 묻는 질문(FAQ) 24건, 정책 페이지를 한눈에 확인할 수 있습니다.',
      canonicalUrl: `${SITE_ORIGIN}/sitemap`,
      robots: 'index, follow',
    };
  }

  if (route.type === 'info') {
    const page = INFO_PAGES.find((p) => p.id === route.pageId) ?? INFO_PAGES[0];
    return {
      title: page.seoTitle,
      description: page.seoDescription,
      canonicalUrl: `${SITE_ORIGIN}${page.path}`,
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

  return {
    title: HOME_SEO.title,
    description: HOME_SEO.description,
    canonicalUrl: `${SITE_ORIGIN}/`,
    robots: 'index, follow',
  };
}

