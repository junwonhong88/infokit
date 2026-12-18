import {useEffect, useRef, useState, type ReactNode} from 'react';
import {
  ArrowRight,
  Briefcase,
  Calculator,
  FileText,
  Landmark,
  Search,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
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

const CATEGORY_ICONS: Record<Exclude<CategoryId, 'all'>, ReactNode> = {
  'salary-labor': <Briefcase className="h-5 w-5 text-blue-900" aria-hidden="true" />,
  'tax-insurance': <ShieldCheck className="h-5 w-5 text-blue-900" aria-hidden="true" />,
  'finance-loan': <Landmark className="h-5 w-5 text-blue-900" aria-hidden="true" />,
  'life-calc': <Calculator className="h-5 w-5 text-blue-900" aria-hidden="true" />,
  'info-docs': <FileText className="h-5 w-5 text-blue-900" aria-hidden="true" />,
};

const USEFUL_LIFE_GUIDES = [
  {
    kicker: '급여·노동 기준',
    title: '월급을 시급으로 계산할 때 왜 209시간을 기준으로 하나요?',
    summary:
      '주 40시간 근무와 유급 주휴 8시간을 합한 주 48시간에 월 평균 주수(약 4.345주)를 곱한 표준 환산 기준을 확인하세요.',
    path: '/hourly-wage',
  },
  {
    kicker: '단시간 근로 안내',
    title: '아르바이트도 주 15시간 이상이면 주휴수당 대상이 됩니다',
    summary:
      '주 15시간 이상 40시간 미만 근로자의 비례 주휴시간 산정 방법과 소정근로일 개근 요건의 핵심 내용을 정리했습니다.',
    path: '/weekly-allowance',
  },
  {
    kicker: '가산수당 기준',
    title: '5인 이상과 5인 미만 사업장의 연장근로수당 차이',
    summary:
      '근로기준법 제56조 가산수당(50%) 적용 조건과 상시근로자 수에 따른 계산 기준, 예외 사항을 확인해 보세요.',
    path: '/overtime-pay',
  },
  {
    kicker: '퇴직금 기준',
    title: '퇴직금 계산 시 1일 평균임금과 통상임금을 비교하는 이유',
    summary:
      '근로기준법 제2조에 따라 평균임금이 통상임금보다 적으면 통상임금을 적용하는 기준과 1년·주 15시간 요건을 확인하세요.',
    path: '/severance-pay',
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

    const setMetaContent = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMetaContent('meta[name="description"]', seo.description);
    setMetaContent('meta[name="robots"]', seo.robots);
    setMetaContent('meta[property="og:title"]', seo.title);
    setMetaContent('meta[property="og:description"]', seo.description);
    setMetaContent('meta[property="og:url"]', seo.canonicalUrl ?? '');
    setMetaContent('meta[name="twitter:title"]', seo.title);
    setMetaContent('meta[name="twitter:description"]', seo.description);

    const canonical = document.querySelector('link[rel="canonical"]');
    if (seo.canonicalUrl) {
      if (canonical) {
        canonical.setAttribute('href', seo.canonicalUrl);
      } else {
        const createdCanonical = document.createElement('link');
        createdCanonical.setAttribute('rel', 'canonical');
        createdCanonical.setAttribute('href', seo.canonicalUrl);
        document.head.appendChild(createdCanonical);
      }
    } else if (canonical) {
      canonical.remove();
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
  const popularTools = TOOLS_CATALOG.filter((tool) => tool.isPopular);
  const recentTools = TOOLS_CATALOG.filter((tool) => tool.isRecent);

  const activeCalculatorTool =
    currentRoute.type === 'calculator'
      ? getAvailableToolByCalculatorId(currentRoute.calculatorId)
      : undefined;

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <SiteHeader currentRoute={currentRoute} onNavigate={handleNavigate} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12 print:max-w-none print:p-0">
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
          <div className="space-y-12">
            {/* ① 메인 소개 & ② 통합 검색창 */}
            <section
              aria-labelledby="main-page-heading"
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-10"
            >
              <div className="max-w-3xl">
                <h1
                  id="main-page-heading"
                  className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                >
                  필요한 도구를 한곳에서
                </h1>
                <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
                  계산부터 생활정보까지, 일상에 필요한 도구를 쉽고 빠르게 찾아보세요.
                </p>
              </div>

              {/* 통합 검색창 */}
              <div className="mt-7 max-w-2xl">
                <label
                  htmlFor="infokit-global-search"
                  className="block text-xs font-semibold text-slate-600"
                >
                  전체 계산기·도구 검색
                </label>
                <div className="relative mt-2">
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="infokit-global-search"
                    type="search"
                    value={homeSearchQuery}
                    onChange={(e) => setHomeSearchQuery(e.target.value)}
                    placeholder="시급, 주휴수당, 연장근로, 퇴직금, 4대보험, 대출이자 등을 검색하세요"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pl-12 pr-11 text-base text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                  {homeSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setHomeSearchQuery('')}
                      aria-label="검색어 지우기"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* 실시간 검색 결과 영역 */}
                {normalizedHomeQuery && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <p className="text-xs font-semibold text-slate-700">
                        검색 결과 ({homeSearchResults.length}건)
                      </p>
                      <button
                        type="button"
                        onClick={() => setHomeSearchQuery('')}
                        className="text-xs font-medium text-blue-800 hover:underline"
                      >
                        검색 닫기
                      </button>
                    </div>

                    {homeSearchResults.length > 0 ? (
                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                        <p className="text-sm font-semibold text-slate-800">
                          검색 결과가 없습니다.
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          다른 키워드로 검색하거나 아래 카테고리에서 도구를 찾아보세요.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* 즐겨찾기 및 최근 사용 기록 */}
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
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2
                    id="home-categories-heading"
                    className="text-xl font-bold text-slate-900"
                  >
                    카테고리 바로가기
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    분야별 계산기와 안내 도구를 선택해 바로 확인하세요.
                  </p>
                </div>
                <a
                  href="/tools"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/tools');
                  }}
                  className="text-xs font-semibold text-blue-800 hover:underline whitespace-nowrap shrink-0"
                >
                  전체 도구 보기
                </a>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {shortcutCategories.map((category) => {
                  const catId = category.id as Exclude<CategoryId, 'all'>;
                  const count = getToolsByCategory(category.id).length;
                  return (
                    <a
                      key={category.id}
                      href={category.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(category.path);
                      }}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                    >
                      <div>
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                          {CATEGORY_ICONS[catId]}
                        </div>
                        <h3 className="mt-3.5 text-base font-bold text-slate-900">
                          {category.label}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {category.description}
                        </p>
                      </div>
                      <p className="mt-4 text-xs font-semibold text-blue-900 tabular-nums">
                        {count}개 도구 보기
                      </p>
                    </a>
                  );
                })}
              </div>
            </section>

            {/* ④ 인기 도구 (실제 구현된 계산기 중심) */}
            <section
              aria-labelledby="home-popular-heading"
              className="border-t border-slate-200 pt-10"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <h2
                    id="home-popular-heading"
                    className="text-xl font-bold text-slate-900"
                  >
                    인기 도구
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    지금 바로 사용할 수 있는 infokit의 핵심 급여 계산기입니다.
                  </p>
                </div>
                <a
                  href="/category/salary-labor"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/category/salary-labor');
                  }}
                  className="text-xs font-semibold text-blue-800 hover:underline whitespace-nowrap shrink-0"
                >
                  급여·노동 전체 보기
                </a>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {popularTools.map((tool) => {
                  const isFav = favoriteToolIds.includes(tool.id);
                  return (
                    <article
                      key={tool.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-6 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/50"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <p className="pt-1 text-xs font-medium text-blue-800">
                            {getCategoryLabel(tool.categoryId)} · 바로 사용 가능
                          </p>
                          <button
                            type="button"
                            onClick={() => handleToggleFavorite(tool.id)}
                            aria-pressed={isFav}
                            aria-label={
                              isFav ? `${tool.name} 즐겨찾기 해제` : `${tool.name} 즐겨찾기 등록`
                            }
                            title={isFav ? '즐겨찾기 해제' : '즐겨찾기 등록'}
                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                              isFav
                                ? 'border-amber-200 bg-amber-50 text-amber-500 hover:bg-amber-100'
                                : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-600'
                            }`}
                          >
                            <Star
                              className={`h-4 w-4 ${isFav ? 'fill-amber-400' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                        <h3 className="mt-2 text-lg font-bold text-slate-900">
                          <a
                            href={tool.path ?? '/tools'}
                            onClick={(e) => {
                              e.preventDefault();
                              if (tool.path) handleNavigate(tool.path);
                            }}
                            className="hover:text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
                          >
                            {tool.name}
                          </a>
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {tool.description}
                        </p>
                      </div>
                      <a
                        href={tool.path ?? '/tools'}
                        onClick={(e) => {
                          e.preventDefault();
                          if (tool.path) handleNavigate(tool.path);
                        }}
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-900 hover:underline"
                      >
                        <span>계산기 열기</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* ⑤ 새로 추가된 도구 */}
            <section
              aria-labelledby="home-recent-heading"
              className="border-t border-slate-200 pt-10"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <h2
                    id="home-recent-heading"
                    className="text-xl font-bold text-slate-900"
                  >
                    새로 추가된 도구
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    현재 이용 가능한 도구와 순차 오픈을 준비 중인 도구 목록입니다.
                  </p>
                </div>
                <a
                  href="/tools"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/tools');
                  }}
                  className="text-xs font-semibold text-blue-800 hover:underline whitespace-nowrap shrink-0"
                >
                  전체 도구 목록
                </a>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
            <section
              aria-labelledby="home-life-info-heading"
              className="border-t border-slate-200 pt-10"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <h2
                    id="home-life-info-heading"
                    className="text-xl font-bold text-slate-900"
                  >
                    유용한 생활정보
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    계산 전에 함께 알아두면 도움이 되는 법령 기준과 실무 가이드입니다.
                  </p>
                </div>
                <a
                  href="/disclaimer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/disclaimer');
                  }}
                  className="text-xs font-semibold text-blue-800 hover:underline whitespace-nowrap shrink-0"
                >
                  계산 기준 및 면책 안내
                </a>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {USEFUL_LIFE_GUIDES.map((guide) => (
                  <article
                    key={guide.title}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
                  >
                    <div>
                      <p className="text-xs font-semibold text-blue-800">
                        {guide.kicker}
                      </p>
                      <h3 className="mt-2 text-base font-bold leading-snug text-slate-900">
                        {guide.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {guide.summary}
                      </p>
                    </div>
                    <div className="mt-5 border-t border-slate-100 pt-3">
                      <a
                        href={guide.path}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigate(guide.path);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-900 hover:underline"
                      >
                        <span>기준 및 계산기 보기</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* 모든 페이지 공통 푸터 */}
      <footer className="mt-16 border-t border-slate-200 bg-slate-50 print:hidden">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('/');
                }}
                className="inline-flex items-center gap-2 text-sm font-bold text-slate-900"
              >
                <img
                  src="/favicon.svg"
                  alt="infokit 로고"
                  width={22}
                  height={22}
                  className="h-5 w-5 rounded"
                />
                <span>infokit</span>
              </a>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                모든 계산은 사용자 브라우저 내부에서 즉시 처리되며, 입력한 정보는 서버로 전송되거나 저장되지 않습니다.
              </p>
            </div>

            <div>
              <h2 className="text-xs font-bold text-slate-900">카테고리</h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-xs font-medium text-slate-600">
                {CATEGORIES.map((category) => (
                  <li key={category.id}>
                    <a
                      href={category.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(category.path);
                      }}
                      className="hover:text-slate-900 hover:underline whitespace-nowrap"
                    >
                      {category.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-bold text-slate-900">사이트 안내 및 정책</h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-xs font-medium text-slate-600">
                {INFO_PAGES.map((page) => (
                  <li key={page.id}>
                    <a
                      href={page.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(page.path);
                      }}
                      className="hover:text-slate-900 hover:underline whitespace-nowrap"
                    >
                      {page.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-5 text-xs text-slate-500">
            <p>
              본 계산 결과는 일반적인 법령 기준을 바탕으로 산출한 참고용 예상 금액이며, 실제 적용 시에는 개별 계약 조건과 관계 기관의 공식 안내를 함께 확인해 주세요.
            </p>
            <p className="mt-2">© 2026 infokit. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
