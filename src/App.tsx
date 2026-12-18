import {useEffect, useRef, useState} from 'react';
import {ArrowRight, Search, Star, X} from 'lucide-react';
import {getCalculatorById} from './config/calculatorMeta';
import {
  CATEGORIES,
  TOOLS_CATALOG,
  getCategoryLabel,
  getToolsByCategory,
  type CategoryId,
} from './config/catalog';
import {
  INFO_PAGES,
  getSeoForRoute,
  normalizePathname,
  resolveRoute,
  type AppRoute,
} from './config/routes';
import {buildStructuredDataForRoute} from './config/structuredData';
import {
  CATEGORY_COLOR_THEME,
  CategoryIconBadge,
  ToolIconBadge,
} from './components/CategoryIcon';
import {SiteHeader} from './components/SiteHeader';
import {CategoryDirectoryPage} from './components/CategoryDirectoryPage';
import {CalculatorDetailPage} from './components/CalculatorDetailPage';
import {InfoPolicyPage} from './components/InfoPolicyPage';
import {NotFoundPage} from './components/NotFoundPage';
import {SavedToolsSection} from './components/SavedToolsSection';
import {ToolCard} from './components/ToolCard';
import {
  getAvailableToolByCalculatorId,
  loadFavoriteToolIds,
  loadRecentToolEntries,
  recordRecentToolVisit,
  saveFavoriteToolIds,
  saveRecentToolEntries,
  searchAvailableTools,
  type RecentToolEntry,
} from './utils/toolPreferences';

const USEFUL_LIFE_GUIDES: Array<{
  toolId: string;
  categoryId: Exclude<CategoryId, 'all'>;
  kicker: string;
  title: string;
  summary: string;
  path: string;
}> = [
  {
    toolId: 'tool-dsr-calculator',
    categoryId: 'finance-loan',
    kicker: '금융·대출 기준',
    title: '2026년 3단계 스트레스 DSR이 대출 한도에 미치는 영향',
    summary:
      '금리 유형(변동·혼합·주기·고정)과 지역에 따라 스트레스 가산금리 반영 비율이 달라져 실제 DSR 대출 한도가 크게 차이 납니다.',
    path: '/dsr-calculator',
  },
  {
    toolId: 'tool-jeonse-vs-rent',
    categoryId: 'real-estate',
    kicker: '부동산 비교 기준',
    title: '전세 vs 월세, 내 현금 기회비용까지 넣어야 정확합니다',
    summary:
      '전세대출 이자와 월세 단순 비교를 넘어 보증금에 묶이는 자기자본의 예금 이자 기회비용까지 합산해 손익분기 금리를 확인하세요.',
    path: '/jeonse-vs-rent',
  },
  {
    toolId: 'tool-car-acquisition-tax',
    categoryId: 'automotive',
    kicker: '자동차 세금 기준',
    title: '2026년 전기차·다자녀(2자녀·3자녀) 자동차 취득세 감면 정리',
    summary:
      '경차(75만)·전기차(140만)·2자녀(50% 최대 70만)·3자녀 감면은 중복 적용이 불가하므로 가장 유리한 1개를 선택해야 합니다.',
    path: '/car-acquisition-tax',
  },
  {
    toolId: 'tool-salary-after-tax',
    categoryId: 'tax-insurance',
    kicker: '급여·세금 기준',
    title: '비과세 식대 20만 원과 간이세액표 구간별 실수령액 차이',
    summary:
      '비과세 수당이 제외된 과세급여 기준으로 4대보험과 근로소득세가 산정되므로 연봉 계약 시 과세·비과세 구성을 함께 확인하세요.',
    path: '/salary-after-tax',
  },
];

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

interface AppProps {
  initialPath?: string;
}

export default function App({initialPath}: AppProps) {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() => {
    if (initialPath !== undefined) {
      return resolveRoute(initialPath);
    }
    return typeof window !== 'undefined'
      ? resolveRoute(window.location.pathname)
      : {type: 'home', path: '/'};
  });
  const [transferredHourlyWage, setTransferredHourlyWage] = useState<number | null>(
    null
  );
  const [homeSearchQuery, setHomeSearchQuery] = useState<string>('');
  const [favoriteToolIds, setFavoriteToolIds] = useState<string[]>([]);
  const [recentEntries, setRecentEntries] = useState<RecentToolEntry[]>([]);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const lastTrackedPathRef = useRef<string | null>(null);

  // 브라우저 localStorage에서 즐겨찾기·최근 사용 기록 불러오기 (SSR 하이드레이션 일치 보장)
  useEffect(() => {
    setFavoriteToolIds(loadFavoriteToolIds());
    setRecentEntries(loadRecentToolEntries());
    setPreferencesLoaded(true);
  }, []);

  // 계산기 페이지 진입 시 최근 사용 기록 갱신 (중복 없이 최신 시각 기준 최대 20개)
  useEffect(() => {
    if (!preferencesLoaded || currentRoute.type !== 'calculator') return;
    const tool = getAvailableToolByCalculatorId(currentRoute.calculatorId);
    if (!tool) return;
    setRecentEntries((prev) => {
      const next = recordRecentToolVisit(prev, tool.id);
      saveRecentToolEntries(next);
      return next;
    });
  }, [preferencesLoaded, currentRoute]);

  // 브라우저 뒤로가기/앞으로가기 동기화
  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // 실제 URL 기반 페이지별 고유 제목·설명·OpenGraph·Canonical URL 동기화
  useEffect(() => {
    const seo = getSeoForRoute(currentRoute);
    document.title = seo.title;

    const upsertMeta = (
      attrName: 'name' | 'property',
      attrValue: string,
      content: string | null
    ) => {
      const selector = `meta[${attrName}="${attrValue}"]`;
      const matches = Array.from(document.head.querySelectorAll(selector));
      if (content === null) {
        matches.forEach((node) => node.remove());
        return;
      }
      if (matches.length > 0) {
        matches[0].setAttribute('content', content);
        matches.slice(1).forEach((dup) => dup.remove());
      } else {
        const created = document.createElement('meta');
        created.setAttribute(attrName, attrValue);
        created.setAttribute('content', content);
        document.head.appendChild(created);
      }
    };

    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'robots', seo.robots);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', seo.canonicalUrl);
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);

    const canonicalNodes = Array.from(document.head.querySelectorAll('link[rel="canonical"]'));
    if (seo.canonicalUrl) {
      if (canonicalNodes.length > 0) {
        canonicalNodes[0].setAttribute('href', seo.canonicalUrl);
        canonicalNodes.slice(1).forEach((dup) => dup.remove());
      } else {
        const createdCanonical = document.createElement('link');
        createdCanonical.setAttribute('rel', 'canonical');
        createdCanonical.setAttribute('href', seo.canonicalUrl);
        document.head.appendChild(createdCanonical);
      }
    } else {
      canonicalNodes.forEach((node) => node.remove());
    }

    const structuredDataScript = document.getElementById('structured-data');
    if (structuredDataScript) {
      structuredDataScript.textContent = JSON.stringify(
        buildStructuredDataForRoute(currentRoute)
      );
    }

    if (
      typeof window !== 'undefined' &&
      typeof window.gtag === 'function' &&
      lastTrackedPathRef.current !== currentRoute.path
    ) {
      lastTrackedPathRef.current = currentRoute.path;
      window.gtag('event', 'page_view', {
        page_path: currentRoute.path,
        page_location: `${window.location.origin}${currentRoute.path}`,
        page_title: seo.title,
      });
    }
  }, [currentRoute]);

  const handleNavigate = (targetPath: string) => {
    const normalized = normalizePathname(targetPath);
    const nextRoute = resolveRoute(normalized);

    if (
      typeof window !== 'undefined' &&
      normalizePathname(window.location.pathname) !== nextRoute.path
    ) {
      window.history.pushState({}, '', nextRoute.path);
    }

    setCurrentRoute(nextRoute);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleTransferHourlyWage = (
    hourlyWage: number,
    target: 'weekly-allowance' | 'overtime'
  ) => {
    setTransferredHourlyWage(hourlyWage);
    const targetCalc = getCalculatorById(target);
    handleNavigate(targetCalc.path);
  };

  const handleToggleFavorite = (toolId: string) => {
    setFavoriteToolIds((prev) => {
      const exists = prev.includes(toolId);
      const next = exists ? prev.filter((id) => id !== toolId) : [toolId, ...prev];
      saveFavoriteToolIds(next);
      return next;
    });
  };

  const handleRemoveRecent = (toolId: string) => {
    setRecentEntries((prev) => {
      const next = prev.filter((entry) => entry.toolId !== toolId);
      saveRecentToolEntries(next);
      return next;
    });
  };

  const handleClearRecent = () => {
    setRecentEntries([]);
    saveRecentToolEntries([]);
  };

  const normalizedHomeQuery = homeSearchQuery.trim().toLowerCase();
  const homeSearchResults = normalizedHomeQuery
    ? searchAvailableTools(homeSearchQuery)
    : [];

  const shortcutCategories = CATEGORIES.filter((cat) => cat.id !== 'all');
  const availableToolsCount = TOOLS_CATALOG.filter((tool) => tool.status === 'available').length;
  const popularTools = TOOLS_CATALOG.filter((tool) => tool.isPopular);
  const recentTools = TOOLS_CATALOG.filter((tool) => tool.isRecent);

  const activeCalculatorTool =
    currentRoute.type === 'calculator'
      ? getAvailableToolByCalculatorId(currentRoute.calculatorId)
      : undefined;

const QUICK_SEARCH_TERMS = ['대출이자', 'DSR', '주택담보대출', '전세 vs 월세', '취득세', '자동차세', '4대보험', '세전·세후 급여'];

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#273444] flex flex-col">
      <SiteHeader currentRoute={currentRoute} onNavigate={handleNavigate} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 print:max-w-none print:p-0">
        {currentRoute.type === 'category' && (
          <CategoryDirectoryPage
            activeCategory={currentRoute.categoryId}
            onNavigate={handleNavigate}
            favoriteToolIds={favoriteToolIds}
            recentEntries={recentEntries}
            onToggleFavorite={handleToggleFavorite}
            onRemoveRecent={handleRemoveRecent}
            onClearRecent={handleClearRecent}
          />
        )}

        {currentRoute.type === 'calculator' && (
          <CalculatorDetailPage
            calculatorId={currentRoute.calculatorId}
            prefilledHourlyWage={transferredHourlyWage}
            onTransferHourlyWage={handleTransferHourlyWage}
            onNavigate={handleNavigate}
            isFavorite={
              activeCalculatorTool
                ? favoriteToolIds.includes(activeCalculatorTool.id)
                : false
            }
            onToggleFavorite={
              activeCalculatorTool
                ? () => handleToggleFavorite(activeCalculatorTool.id)
                : undefined
            }
          />
        )}

        {currentRoute.type === 'info' && (
          <InfoPolicyPage
            pageId={currentRoute.pageId}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute.type === 'not-found' && (
          <NotFoundPage
            requestedPath={currentRoute.path}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute.type === 'home' && (
          <div className="space-y-12 sm:space-y-14">
            {/* ① 메인 히어로 & 통합 검색창 */}
            <section
              aria-labelledby="main-page-heading"
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_2px_16px_-4px_rgba(38,59,83,0.06)] sm:p-10 lg:p-12"
            >
              <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold tracking-wide text-[#638F8A]">
                    인포킷 (infokit) · 무료 생활 계산기 플랫폼
                  </p>
                  <h1
                    id="main-page-heading"
                    className="mt-2.5 text-3xl font-bold tracking-tight text-[#273444] sm:text-4xl"
                  >
                    필요한 도구를 한곳에서
                  </h1>
                  <p className="mt-3 text-base leading-relaxed text-[#718096] sm:text-lg">
                    인포킷(infokit)에서 급여·노동(8종), 세금·보험(5종), 금융·대출(5종), 부동산(6종), 자동차(5종) 분야의 29종 무료 계산기를 회원가입 없이 바로 이용해 보세요.
                  </p>
                </div>

                <div className="hidden lg:grid grid-cols-2 gap-3 rounded-xl border border-[#E2E8F0] bg-[#E8EFF5]/55 px-5 py-4 text-left shrink-0">
                  <div>
                    <p className="text-xs font-medium text-[#718096]">바로 이용 가능</p>
                    <p className="mt-0.5 font-mono-num text-xl font-bold text-[#263B53]">{availableToolsCount}종 계산기</p>
                  </div>
                  <div className="border-l border-[#CBD5E1] pl-4">
                    <p className="text-xs font-medium text-[#718096]">계산 처리 방식</p>
                    <p className="mt-0.5 text-sm font-bold text-[#273444]">브라우저 즉시 계산</p>
                  </div>
                </div>
              </div>

              {/* 통합 검색창 */}
              <div className="mt-7 max-w-3xl">
                <label
                  htmlFor="infokit-global-search"
                  className="block text-xs font-semibold text-[#718096]"
                >
                  전체 계산기 · 도구 검색
                </label>
                <div className="relative mt-2">
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#263B53]/70"
                    aria-hidden="true"
                  />
                  <input
                    id="infokit-global-search"
                    type="search"
                    value={homeSearchQuery}
                    onChange={(e) => setHomeSearchQuery(e.target.value)}
                    placeholder="대출이자, DSR, 주택담보대출, 전세 vs 월세, 취득세, 자동차세, 4대보험 등을 검색하세요"
                    className="w-full rounded-2xl border border-[#CBD5E1] bg-white py-4 pl-12 pr-12 text-base text-[#273444] shadow-[0_4px_20px_-6px_rgba(38,59,83,0.12)] transition-all placeholder:text-[#718096]/80 focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
                  />
                  {homeSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setHomeSearchQuery('')}
                      aria-label="검색어 지우기"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#718096] transition-colors hover:bg-[#F4F6F8] hover:text-[#273444]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* 자주 찾는 키워드 버튼 */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#718096]">자주 찾는 키워드</span>
                  {QUICK_SEARCH_TERMS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setHomeSearchQuery(term)}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F4F6F8] px-2.5 py-1 text-xs font-semibold text-[#263B53] transition-colors hover:border-[#263B53]/30 hover:bg-[#E8EFF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap"
                    >
                      {term}
                    </button>
                  ))}
                </div>

                {/* 실시간 검색 결과 영역 */}
                {normalizedHomeQuery && (
                  <div className="mt-4 rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                      <p className="text-xs font-semibold text-[#273444]">
                        검색 결과 <span className="text-[#263B53] tabular-nums">({homeSearchResults.length}건)</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setHomeSearchQuery('')}
                        className="text-xs font-semibold text-[#263B53] hover:underline"
                      >
                        검색 닫기
                      </button>
                    </div>

                    {homeSearchResults.length > 0 ? (
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {homeSearchResults.map((tool) => (
                          <ToolCard
                            key={tool.id}
                            tool={tool}
                            onNavigate={(path) => {
                              setHomeSearchQuery('');
                              handleNavigate(path);
                            }}
                            isFavorite={favoriteToolIds.includes(tool.id)}
                            onToggleFavorite={handleToggleFavorite}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="py-6 text-center">
                        <p className="text-sm font-semibold text-[#273444]">
                          검색 결과가 없습니다.
                        </p>
                        <p className="mt-1 text-xs text-[#718096]">
                          다른 키워드로 검색하거나 아래 카테고리에서 도구를 찾아보세요.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* ② 즐겨찾기 및 최근 사용 기록 */}
            <SavedToolsSection
              favoriteToolIds={favoriteToolIds}
              recentEntries={recentEntries}
              onToggleFavorite={handleToggleFavorite}
              onRemoveRecent={handleRemoveRecent}
              onClearRecent={handleClearRecent}
              onNavigate={handleNavigate}
            />

            {/* ③ 카테고리 바로가기 (5개 카테고리 카드) */}
            <section aria-labelledby="home-categories-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <h2
                    id="home-categories-heading"
                    className="text-xl font-bold text-[#273444] sm:text-2xl"
                  >
                    카테고리 바로가기
                  </h2>
                  <p className="mt-1 text-sm text-[#718096]">
                    분야별 계산기와 안내 도구를 선택해 바로 확인하세요.
                  </p>
                </div>
                <a
                  href="/tools"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/tools');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#263B53] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>전체 도구 보기</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {shortcutCategories.map((category) => {
                  const catId = category.id as Exclude<CategoryId, 'all'>;
                  const count = getToolsByCategory(category.id).length;
                  const theme = CATEGORY_COLOR_THEME[catId];
                  return (
                    <a
                      key={category.id}
                      href={category.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(category.path);
                      }}
                      className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 text-left shadow-[0_1px_4px_rgba(38,59,83,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_12px_28px_-10px_rgba(38,59,83,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40"
                    >
                      <div>
                        <CategoryIconBadge
                          categoryId={catId}
                          size="md"
                          className="transition-transform duration-200 group-hover:scale-105"
                        />
                        <h3 className="mt-4 text-base font-bold text-[#273444] group-hover:text-[#263B53]">
                          {category.label}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#718096]">
                          {category.description}
                        </p>
                      </div>
                      <p className="mt-4 flex items-center justify-between border-t border-[#E2E8F0]/80 pt-3 text-xs font-semibold text-[#263B53] tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${theme.dotClass}`}
                            aria-hidden="true"
                          />
                          <span>{count}개 도구</span>
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </p>
                    </a>
                  );
                })}
              </div>
            </section>

            {/* ④ 인기 도구 (핵심 급여 계산기) */}
            <section aria-labelledby="home-popular-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <h2
                    id="home-popular-heading"
                    className="text-xl font-bold text-[#273444] sm:text-2xl"
                  >
                    인기 도구
                  </h2>
                  <p className="mt-1 text-sm text-[#718096]">
                    가장 많이 찾는 infokit의 핵심 생활 계산기입니다.
                  </p>
                </div>
                <a
                  href="/tools"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/tools');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#263B53] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>전체 {availableToolsCount}종 보기</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {popularTools.map((tool) => {
                  const isFav = favoriteToolIds.includes(tool.id);
                  const theme = CATEGORY_COLOR_THEME[tool.categoryId];
                  return (
                    <article
                      key={tool.id}
                      className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 text-left shadow-[0_1px_4px_rgba(38,59,83,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_12px_28px_-10px_rgba(38,59,83,0.12)]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <ToolIconBadge
                              toolId={tool.id}
                              categoryId={tool.categoryId}
                              size="md"
                              className="group-hover:scale-105"
                            />
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              <span className={`font-semibold ${theme.textClass}`}>
                                {getCategoryLabel(tool.categoryId)}
                              </span>
                              <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                              <span className="font-semibold text-[#638F8A]">인기</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleFavorite(tool.id)}
                            aria-pressed={isFav}
                            aria-label={
                              isFav ? `${tool.name} 즐겨찾기 해제` : `${tool.name} 즐겨찾기 등록`
                            }
                            title={isFav ? '즐겨찾기 해제' : '즐겨찾기 등록'}
                            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 ${
                              isFav
                                ? 'border-amber-200 bg-amber-50 text-amber-500 hover:bg-amber-100'
                                : 'border-[#E2E8F0] bg-[#F4F6F8]/70 text-[#718096] hover:border-[#CBD5E1] hover:bg-white hover:text-[#263B53]'
                            }`}
                          >
                            <Star
                              className={`h-4 w-4 ${isFav ? 'fill-amber-400' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                        <h3 className="mt-4 text-lg font-bold text-[#273444]">
                          <a
                            href={tool.path ?? '/tools'}
                            onClick={(e) => {
                              e.preventDefault();
                              if (tool.path) handleNavigate(tool.path);
                            }}
                            className="hover:text-[#263B53] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 rounded"
                          >
                            {tool.name}
                          </a>
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#718096]">
                          {tool.description}
                        </p>
                      </div>
                      <div className="mt-5 border-t border-[#E2E8F0]/80 pt-3.5">
                        <a
                          href={tool.path ?? '/tools'}
                          onClick={(e) => {
                            e.preventDefault();
                            if (tool.path) handleNavigate(tool.path);
                          }}
                          className="inline-flex min-h-[42px] w-full items-center justify-between rounded-xl bg-[#F4F6F8] px-4 py-2 text-sm font-semibold text-[#263B53] transition-colors group-hover:bg-[#263B53] group-hover:text-white"
                        >
                          <span>계산기 열기</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* ⑤ 새로 추가된 도구 및 전체 도구 안내 */}
            <section aria-labelledby="home-recent-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <h2
                    id="home-recent-heading"
                    className="text-xl font-bold text-[#273444] sm:text-2xl"
                  >
                    새로 추가된 금융·부동산·자동차 계산기
                  </h2>
                  <p className="mt-1 text-sm text-[#718096]">
                    대출이자·예적금·DSR·카드할부, 주담대·전월세·중개보수·취득세·평수, 자동차 할부·취득세·자동차세·유지비·구매비교 16종을 새로 추가했습니다.
                  </p>
                </div>
                <a
                  href="/tools"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/tools');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#263B53] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>전체 도구 목록</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {recentTools.map((tool) => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    onNavigate={handleNavigate}
                    isFavorite={favoriteToolIds.includes(tool.id)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            </section>

            {/* ⑥ 유용한 생활정보 */}
            <section aria-labelledby="home-life-info-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <h2
                    id="home-life-info-heading"
                    className="text-xl font-bold text-[#273444] sm:text-2xl"
                  >
                    유용한 생활정보
                  </h2>
                  <p className="mt-1 text-sm text-[#718096]">
                    계산 전에 함께 알아두면 도움이 되는 법령 기준과 실무 가이드입니다.
                  </p>
                </div>
                <a
                  href="/disclaimer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/disclaimer');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#263B53] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>계산 기준 및 면책 안내</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {USEFUL_LIFE_GUIDES.map((guide) => {
                  const guideTheme = CATEGORY_COLOR_THEME[guide.categoryId];
                  return (
                    <article
                      key={guide.title}
                      className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_12px_28px_-10px_rgba(38,59,83,0.10)]"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <ToolIconBadge
                            toolId={guide.toolId}
                            categoryId={guide.categoryId}
                            size="sm"
                            className="group-hover:scale-105"
                          />
                          <p className={`text-xs font-semibold ${guideTheme.textClass}`}>
                            {guide.kicker}
                          </p>
                        </div>
                      <h3 className="mt-3.5 text-base font-bold leading-snug text-[#273444] group-hover:text-[#263B53]">
                        {guide.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#718096]">
                        {guide.summary}
                      </p>
                    </div>
                    <div className="mt-5 border-t border-[#E2E8F0]/80 pt-3.5">
                      <a
                        href={guide.path}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigate(guide.path);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#263B53] hover:underline"
                      >
                        <span>기준 및 계산기 보기</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* 모든 페이지 공통 푸터 */}
      <footer className="mt-16 border-t border-[#E2E8F0] bg-white print:hidden">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('/');
                }}
                className="inline-flex items-center gap-2 text-base font-bold text-[#263B53]"
              >
                <img
                  src="/favicon.svg"
                  alt="인포킷(infokit) 로고"
                  width={24}
                  height={24}
                  className="h-6 w-6 rounded-md"
                />
                <span>인포킷 · infokit</span>
              </a>
              <p className="mt-2.5 text-xs leading-relaxed text-[#718096]">
                인포킷(infokit)의 모든 계산은 사용자 브라우저 내부에서 즉시 처리되며, 입력한 정보는 서버로 전송되거나 저장되지 않습니다.
              </p>
            </div>

            <div>
              <h2 className="text-xs font-bold text-[#273444]">카테고리</h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-xs font-medium text-[#718096]">
                {CATEGORIES.map((category) => (
                  <li key={category.id}>
                    <a
                      href={category.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(category.path);
                      }}
                      className="hover:text-[#263B53] hover:underline whitespace-nowrap"
                    >
                      {category.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-bold text-[#273444]">사이트 안내 및 정책</h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-xs font-medium text-[#718096]">
                {INFO_PAGES.map((page) => (
                  <li key={page.id}>
                    <a
                      href={page.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(page.path);
                      }}
                      className="hover:text-[#263B53] hover:underline whitespace-nowrap"
                    >
                      {page.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-[#E2E8F0] pt-5 text-xs text-[#718096]">
            <p>
              본 계산 결과는 일반적인 법령 기준을 바탕으로 산출한 참고용 예상 금액이며, 실제 적용 시에는 개별 계약 조건과 관계 기관의 공식 안내를 함께 확인해 주세요.
            </p>
            <p className="mt-2 text-[#273444]/80">© 2026 infokit. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
