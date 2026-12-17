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
    seoTitle: '사이트 소개 – infokit 종합 생활 도구 플랫폼',
    seoDescription:
      'infokit의 운영 목적, 제공하는 계산기 및 생활정보 안내, 브라우저 내 데이터 처리 원칙과 업데이트 기준을 소개합니다.',
  },
  {
    id: 'contact',
    path: '/contact',
    label: '문의하기',
    seoTitle: '문의하기 – 오류 제보 및 기능 제안 | infokit',
    seoDescription:
      'infokit 계산 결과 오류 제보, 법령 기준 문의, 신규 도구 제안 시 확인 사항 및 문의 안내를 확인하세요.',
  },
  {
    id: 'privacy',
    path: '/privacy',
    label: '개인정보처리방침',
    seoTitle: '개인정보처리방침 | infokit',
    seoDescription:
      'infokit의 개인정보 미수집 원칙, 브라우저 내 계산 처리 구조, 쿠키 및 광고 서비스 이용 안내를 확인하세요.',
  },
  {
    id: 'terms',
    path: '/terms',
    label: '이용약관',
    seoTitle: '이용약관 | infokit',
    seoDescription:
      'infokit 서비스의 이용 조건, 무료 도구 제공 범위, 지식재산권 및 책임 한계에 관한 이용약관입니다.',
  },
  {
    id: 'disclaimer',
    path: '/disclaimer',
    label: '계산 기준 및 면책 안내',
    seoTitle: '계산 기준 및 면책 안내 | infokit',
    seoDescription:
      'infokit 내 급여·노동·생활 계산기에 적용된 법령 기준과 계산 결과의 참고용 성격 및 법적 책임 한계를 안내합니다.',
  },
];

export const SITE_ORIGIN = 'https://infokit.site';

export const HOME_SEO = {
  title: '생활에 필요한 다양한 계산기와 실용적인 정보를 한곳에서 제공하는 온라인 도구 플랫폼',
  description:
    '계산부터 생활정보까지, 일상에 필요한 도구를 쉽고 빠르게 찾아보세요. 월급 시급 환산, 주휴수당, 연장근로수당, 퇴직금 계산기와 생활정보를 무료로 제공합니다.',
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
      title: '페이지를 찾을 수 없습니다 (404) | infokit',
      description:
        '요청하신 페이지를 찾을 수 없습니다. infokit 메인 페이지 또는 전체 도구 목록에서 원하시는 계산기를 찾아보세요.',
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

