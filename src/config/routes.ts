import type {CategoryId} from './catalog';
import {CATEGORIES, getCategoryById, getToolsByCategory} from './catalog';
import {CALCULATOR_DEFINITIONS, getCalculatorById} from './calculatorMeta';
import type {CalculatorId} from '../types/calculator';

export type InfoPageId = 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer';

export type AppRoute =
  | {type: 'home'; path: '/'}
  | {type: 'category'; path: string; categoryId: CategoryId}
  | {type: 'calculator'; path: string; calculatorId: CalculatorId}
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
      '인포킷(infokit)의 운영 목적, 급여·생활 계산기 및 실용 정보 제공 원칙, 브라우저 내 즉시 계산 처리 구조와 업데이트 기준을 소개합니다.',
  },
  {
    id: 'contact',
    path: '/contact',
    label: '문의하기',
    seoTitle: '문의하기 – 오류 제보 및 기능 제안 | 인포킷',
    seoDescription:
      '인포킷(infokit) 계산 결과 오류 제보, 법령 기준 문의, 신규 계산기 제안 시 확인 사항 및 문의 안내를 확인하세요.',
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
      '인포킷(infokit) 내 급여·노동·생활 계산기에 적용된 법령 기준과 계산 결과의 참고용 성격 및 법적 책임 한계를 안내합니다.',
  },
];

export const SITE_ORIGIN = 'https://infokit.site';

export const HOME_SEO = {
  title: '인포킷 | 무료 생활 계산기·급여·세금·금융 도구',
  description:
    '인포킷(infokit)은 월급 실수령액, 시급, 주휴수당, 퇴직금, 4대보험 등 생활에 필요한 계산기와 유용한 정보를 쉽고 빠르게 제공하는 온라인 도구 모음입니다.',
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

  const matchedCalc = CALCULATOR_DEFINITIONS.find((c) => c.path === pathname);
  if (matchedCalc) {
    return {
      type: 'calculator',
      path: matchedCalc.path,
      calculatorId: matchedCalc.id,
    };
  }

  const matchedCategory = CATEGORIES.find((c) => c.path === pathname);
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

