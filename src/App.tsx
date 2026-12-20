import {useEffect, useRef, useState} from 'react';
import {ArrowRight, BookOpen, HelpCircle, Search, Star, X} from 'lucide-react';
import {getCalculatorById} from './config/calculatorMeta';
import {
  CATEGORIES,
  TOOLS_CATALOG,
  getCategoryLabel,
  getToolsByCategory,
  type CategoryId,
} from './config/catalog';
import {FAQ_CATEGORIES, FAQ_ITEMS} from './config/faqContent';
import {GUIDE_CATEGORIES} from './config/guideContent';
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
import {FaqPage} from './components/FaqPage';
import {GuidePage} from './components/GuidePage';
import {HtmlSitemapPage} from './components/HtmlSitemapPage';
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

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

interface AppProps {
  initialPath?: string;
}

const QUICK_SEARCH_TERMS = [
  '4대보험',
  '세전·세후',
  '연차수당',
  'DSR',
  '전세 vs 월세',
  'QR코드',
  'JSON',
  '글자 수',
];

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

  useEffect(() => {
    setFavoriteToolIds(loadFavoriteToolIds());
    setRecentEntries(loadRecentToolEntries());
    setPreferencesLoaded(true);
  }, []);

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

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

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
  const popularTools = TOOLS_CATALOG.filter(
    (tool) => tool.status === 'available' && tool.isPopular
  ).slice(0, 6);
  const featuredGuides = GUIDE_CATEGORIES.slice(0, 3);
  const featuredFaqs = FAQ_CATEGORIES.map((cat) =>
    FAQ_ITEMS.find((item) => item.category === cat.id)
  )
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 6);

  const activeCalculatorTool =
    currentRoute.type === 'calculator'
      ? getAvailableToolByCalculatorId(currentRoute.calculatorId)
      : undefined;

  const hasSavedItems = favoriteToolIds.length > 0 || recentEntries.length > 0;

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#273444] flex flex-col">
      <SiteHeader currentRoute={currentRoute} onNavigate={handleNavigate} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 print:max-w-none print:p-0">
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

        {currentRoute.type === 'guide' && (
          <GuidePage
            categoryId={currentRoute.categoryId}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute.type === 'faq' && (
          <FaqPage
            categoryId={currentRoute.categoryId}
            faqPath={currentRoute.faqPath}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute.type === 'sitemap' && (
          <HtmlSitemapPage onNavigate={handleNavigate} />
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
            {/* ① 메인 검색 히어로 */}
            <section
              aria-labelledby="main-page-heading"
              className="rounded-3xl border border-[#E2E8F0] bg-gradient-to-br from-white via-white to-[#EFF4F9] p-6 shadow-[0_4px_24px_-6px_rgba(38,59,83,0.08)] sm:p-10 lg:p-12"
            >
              <div className="mx-auto max-w-3xl text-center">
                <p className="text-xs font-bold tracking-wide text-[#4A647A] sm:text-sm">
                  infokit · 인포킷 무료 생활 계산기·유틸리티 플랫폼
                </p>
                <h1
                  id="main-page-heading"
                  className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#273444] sm:text-4xl lg:leading-[1.2]"
                >
                  필요한 계산과 생활 도구, 인포킷에서 한 번에
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[#718096] sm:text-base">
                  복잡한 계산부터 일상 속 유용한 도구까지 무료로 이용하세요.
                </p>

                {/* 통합 실시간 검색창 */}
                <div className="mt-7 text-left">
                  <label htmlFor="infokit-global-search" className="sr-only">
                    전체 계산기·온라인 도구 검색
                  </label>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#263B53]/75"
                      aria-hidden="true"
                    />
                    <input
                      id="infokit-global-search"
                      type="search"
                      maxLength={80}
                      value={homeSearchQuery}
                      onChange={(e) => setHomeSearchQuery(e.target.value)}
                      placeholder="4대보험, 월급 실수령액, DSR, 전세 vs 월세, QR코드, JSON 등을 검색하세요"
                      className="w-full rounded-2xl border border-[#CBD5E1] bg-white py-4 pl-12 pr-12 text-base text-[#273444] shadow-[0_6px_22px_-8px_rgba(38,59,83,0.14)] transition-all placeholder:text-[#718096]/80 focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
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

                  {/* 빠른 키워드 */}
                  <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                    <span className="text-xs font-medium text-[#718096]">추천 검색</span>
                    {QUICK_SEARCH_TERMS.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setHomeSearchQuery(term)}
                        className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#263B53] transition-colors hover:border-[#263B53]/35 hover:bg-[#E8EFF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap"
                      >
                        {term}
                      </button>
                    ))}
                  </div>

                  {/* 실시간 검색 결과 영역 */}
                  {normalizedHomeQuery && (
                    <div className="mt-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_8px_24px_-8px_rgba(38,59,83,0.12)] sm:p-5">
                      <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                        <p className="text-xs font-semibold text-[#273444]">
                          검색 결과{' '}
                          <span className="text-[#263B53] tabular-nums">
                            ({homeSearchResults.length}건)
                          </span>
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

                {/* 간결한 신뢰 지표 */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-[#E2E8F0]/80 pt-5 text-xs font-medium text-[#718096]">
                  <span>
                    <strong className="font-bold text-[#263B53] tabular-nums">
                      {availableToolsCount}종
                    </strong>{' '}
                    무료 도구 즉시 이용
                  </span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">|</span>
                  <span>
                    <strong className="font-bold text-[#263B53] tabular-nums">
                      {shortcutCategories.length}개
                    </strong>{' '}
                    분야별 맞춤 계산
                  </span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">|</span>
                  <span>회원가입 없이 브라우저 내 즉시 처리</span>
                </div>
              </div>
            </section>

            {/* 즐겨찾기·최근 기록이 있는 재방문 사용자에게만 노출 */}
            {hasSavedItems && (
              <SavedToolsSection
                favoriteToolIds={favoriteToolIds}
                recentEntries={recentEntries}
                onToggleFavorite={handleToggleFavorite}
                onRemoveRecent={handleRemoveRecent}
                onClearRecent={handleClearRecent}
                onNavigate={handleNavigate}
              />
            )}

            {/* ② 주요 카테고리 (7개) */}
            <section aria-labelledby="home-categories-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <h2
                    id="home-categories-heading"
                    className="text-xl font-bold text-[#273444] sm:text-2xl"
                  >
                    주요 카테고리
                  </h2>
                  <p className="mt-1 text-sm text-[#718096]">
                    급여·세금·금융·부동산·자동차·생활·텍스트·개발 7개 분야 도구를 한눈에 탐색하세요.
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
                  <span>전체 {availableToolsCount}종 도구 보기</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {shortcutCategories.map((category) => {
                  const catId = category.id as Exclude<CategoryId, 'all'>;
                  const count = getToolsByCategory(category.id).filter(
                    (tool) => tool.status === 'available'
                  ).length;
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
                        <div className="flex items-center justify-between gap-2">
                          <CategoryIconBadge
                            categoryId={catId}
                            size="md"
                            className="transition-transform duration-200 group-hover:scale-105"
                          />
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F6F8] px-2.5 py-1 text-xs font-semibold text-[#263B53] tabular-nums">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${theme.dotClass}`}
                              aria-hidden="true"
                            />
                            <span>{count}종</span>
                          </span>
                        </div>
                        <h3 className="mt-4 text-base font-bold text-[#273444] group-hover:text-[#263B53]">
                          {category.label}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#718096] line-clamp-2">
                          {category.description}
                        </p>
                      </div>
                      <p className="mt-4 flex items-center justify-between border-t border-[#E2E8F0]/80 pt-3 text-xs font-semibold text-[#263B53]">
                        <span>{category.label} 바로가기</span>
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

            {/* ③ 인기 도구 (최대 6개, 중복 없음) */}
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
                    많은 분들이 자주 찾는 인포킷 핵심 계산기 6선입니다.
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

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                        <p className="mt-2 text-sm leading-relaxed text-[#718096] line-clamp-2">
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
                          <span>도구 열기</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* ④ 전체 도구 요약 (7개 카테고리별 정돈된 요약 + /tools 이동 CTA) */}
            <section
              aria-labelledby="home-all-summary-heading"
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
                <div>
                  <h2
                    id="home-all-summary-heading"
                    className="text-xl font-bold text-[#273444] sm:text-2xl"
                  >
                    전체 도구 한눈에 보기
                  </h2>
                  <p className="mt-1 text-sm text-[#718096]">
                    분야별 {availableToolsCount}개 도구를 빠르게 확인하고 원하는 기능으로 바로 이동하세요.
                  </p>
                </div>
                <a
                  href="/tools"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/tools');
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#263B53] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D2E42] whitespace-nowrap shrink-0"
                >
                  <span>전체 {availableToolsCount}종 도구 자세히 보기</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {shortcutCategories.map((cat) => {
                  const catId = cat.id as Exclude<CategoryId, 'all'>;
                  const catTools = getToolsByCategory(cat.id).filter(
                    (t) => t.status === 'available'
                  );
                  const theme = CATEGORY_COLOR_THEME[catId];
                  return (
                    <div
                      key={cat.id}
                      className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/55 p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <a
                            href={cat.path}
                            onClick={(e) => {
                              e.preventDefault();
                              handleNavigate(cat.path);
                            }}
                            className="inline-flex items-center gap-2 font-bold text-[#273444] hover:text-[#263B53]"
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${theme.dotClass}`}
                              aria-hidden="true"
                            />
                            <span className="text-sm">{cat.label}</span>
                          </a>
                          <span className="text-xs font-semibold text-[#718096] tabular-nums">
                            {catTools.length}종
                          </span>
                        </div>
                        <ul className="mt-3 space-y-1.5">
                          {catTools.map((t) => (
                            <li key={t.id}>
                              <a
                                href={t.path ?? cat.path}
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleNavigate(t.path ?? cat.path);
                                }}
                                className="block truncate text-xs font-medium text-[#273444]/85 hover:text-[#263B53] hover:underline"
                              >
                                • {t.name}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <a
                        href={cat.path}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigate(cat.path);
                        }}
                        className="mt-3 inline-flex items-center gap-1 pt-2 border-t border-[#E2E8F0] text-xs font-semibold text-[#263B53] hover:underline"
                      >
                        <span>{cat.label} 카테고리 보기</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* ⑤ 생활정보 가이드 (대표 3개 + /guide 연결) */}
            <section aria-labelledby="home-life-info-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <h2
                    id="home-life-info-heading"
                    className="text-xl font-bold text-[#273444] sm:text-2xl"
                  >
                    생활정보 가이드
                  </h2>
                  <p className="mt-1 text-sm text-[#718096]">
                    계산 전 알아두면 유익한 최신 법령·세율·제도 핵심 기준을 정리했습니다.
                  </p>
                </div>
                <a
                  href="/guide"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/guide');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#263B53] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>가이드 {GUIDE_CATEGORIES.length}개 분야 전체 보기</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                {featuredGuides.map((guide) => {
                  const guideTheme = CATEGORY_COLOR_THEME[guide.linkedCategoryId];
                  return (
                    <article
                      key={guide.id}
                      className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_12px_28px_-10px_rgba(38,59,83,0.10)]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <CategoryIconBadge
                              categoryId={guide.linkedCategoryId}
                              size="md"
                              className="group-hover:scale-105"
                            />
                            <p className={`text-xs font-semibold ${guideTheme.textClass}`}>
                              {guide.categoryLabel} 가이드
                            </p>
                          </div>
                          <span className="text-xs text-[#718096] tabular-nums">
                            {guide.sections.length}개 주제
                          </span>
                        </div>
                        <h3 className="mt-3.5 text-base font-bold leading-snug text-[#273444] group-hover:text-[#263B53]">
                          <a
                            href={guide.path}
                            onClick={(e) => {
                              e.preventDefault();
                              handleNavigate(guide.path);
                            }}
                            className="hover:underline"
                          >
                            {guide.subtitle}
                          </a>
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#718096] line-clamp-2">
                          {guide.summary}
                        </p>
                      </div>
                      <div className="mt-4 border-t border-[#E2E8F0]/80 pt-3.5">
                        <a
                          href={guide.path}
                          onClick={(e) => {
                            e.preventDefault();
                            handleNavigate(guide.path);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#263B53] hover:underline"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{guide.categoryLabel} 가이드 읽기</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* ⑥ 자주 묻는 질문 (FAQ 요약 + /faq 연결) */}
            <section aria-labelledby="home-faq-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <h2
                    id="home-faq-heading"
                    className="text-xl font-bold text-[#273444] sm:text-2xl"
                  >
                    자주 묻는 질문
                  </h2>
                  <p className="mt-1 text-sm text-[#718096]">
                    자주 궁금해하는 핵심 질문과 계산 예시를 빠르게 확인하세요.
                  </p>
                </div>
                <a
                  href="/faq"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/faq');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#263B53] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>FAQ {FAQ_ITEMS.length}건 전체 보기</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {featuredFaqs.map((faq) => (
                  <article
                    key={faq.id}
                    className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_12px_28px_-10px_rgba(38,59,83,0.10)]"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#4A647A]">
                        <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {FAQ_CATEGORIES.find((c) => c.id === faq.category)?.label ?? 'FAQ'}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-base font-bold leading-snug text-[#273444] group-hover:text-[#263B53]">
                        <a
                          href={faq.path}
                          onClick={(e) => {
                            e.preventDefault();
                            handleNavigate(faq.path);
                          }}
                          className="hover:underline"
                        >
                          {faq.question}
                        </a>
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#718096] line-clamp-3">
                        {faq.shortConclusion}
                      </p>
                    </div>
                    <div className="mt-4 border-t border-[#E2E8F0]/80 pt-3">
                      <a
                        href={faq.path}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigate(faq.path);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#263B53] hover:underline"
                      >
                        <span>상세 답변 보기</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* ⑦ 푸터 */}
      <footer className="mt-16 border-t border-[#E2E8F0] bg-white print:hidden">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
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
                <span>infokit · 인포킷</span>
              </a>
              <p className="mt-2.5 text-xs leading-relaxed text-[#718096]">
                인포킷(infokit)의 모든 계산은 사용자 브라우저 내부에서 즉시 처리되며, 입력한 급여·금융·텍스트·비밀번호 정보는 서버로 전송되거나 저장되지 않습니다.
              </p>
            </div>

            <div>
              <h2 className="text-xs font-bold text-[#273444]">카테고리 · 콘텐츠 허브</h2>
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
                <li>
                  <a
                    href="/guide"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/guide');
                    }}
                    className="hover:text-[#263B53] hover:underline whitespace-nowrap"
                  >
                    생활정보 가이드
                  </a>
                </li>
                <li>
                  <a
                    href="/faq"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/faq');
                    }}
                    className="hover:text-[#263B53] hover:underline whitespace-nowrap"
                  >
                    자주 묻는 질문
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-bold text-[#273444]">사이트 안내 · 사이트맵 · 정책</h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-xs font-medium text-[#718096]">
                <li>
                  <a
                    href="/sitemap"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/sitemap');
                    }}
                    className="hover:text-[#263B53] hover:underline whitespace-nowrap"
                  >
                    전체 사이트맵
                  </a>
                </li>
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
              본 계산 결과는 일반적인 법령 기준과 공공기관 고시 수치를 바탕으로 산출한 참고용 예상 금액이며, 실제 적용 시에는 개별 계약 조건과 관계 기관의 공식 안내를 함께 확인해 주세요.
            </p>
            <p className="mt-2 text-[#273444]/80">© 2026 infokit · 인포킷. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
