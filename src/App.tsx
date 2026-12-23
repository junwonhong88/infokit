import {useEffect, useRef, useState} from 'react';
import {
  ArrowRight,
  Briefcase,
  Calculator,
  Car,
  Home,
  Landmark,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {getCalculatorById} from './config/calculatorMeta';
import {TOOLS_CATALOG, getCategoryLabel} from './config/catalog';
import {
  INFO_PAGES,
  getCountryForRoute,
  getHreflangsForRoute,
  getHtmlLangForRoute,
  getLocaleForRoute,
  getOgLocaleForRoute,
  getSeoForRoute,
  normalizePathname,
  resolveRoute,
  type AppRoute,
} from './config/routes';
import {
  GLOBAL_COUNTRIES,
  GLOBAL_COUNTRY_ORDER,
  getCountryHomePath,
  getGlobalInfoPath,
  type GlobalInfoPageId,
} from './config/globalCountries';
import {getGlobalToolById} from './config/globalToolsCatalog';
import {getCommonToolBySlug} from './config/commonToolsCatalog';
import {getUiDictionary} from './config/globalTranslations';
import {getSharedSectionCopy, searchSharedTools} from './config/sharedToolsI18n';
import {resolveInitialRootTarget, saveCountryPreference} from './utils/geoDetection';
import {buildStructuredDataForRoute} from './config/structuredData';
import {CategoryIconBadge, CATEGORY_COLOR_THEME, ToolIconBadge} from './components/CategoryIcon';
import {ClockWeatherWidget} from './components/ClockWeatherWidget';
import {SiteHeader} from './components/SiteHeader';
import {CategoryDirectoryPage} from './components/CategoryDirectoryPage';
import {CalculatorDetailPage} from './components/CalculatorDetailPage';
import {CommonToolPage} from './components/CommonToolPage';
import {FaqPage} from './components/FaqPage';
import {GlobalCommonHubPage} from './components/GlobalCommonHubPage';
import {GlobalHomePage} from './components/GlobalHomePage';
import {GlobalInfoPage} from './components/GlobalInfoPage';
import {GlobalSharedSections} from './components/GlobalSharedSections';
import {GlobalToolPage} from './components/GlobalToolPage';
import {GuidePage} from './components/GuidePage';
import {HtmlSitemapPage} from './components/HtmlSitemapPage';
import {InfoPolicyPage} from './components/InfoPolicyPage';
import {NotFoundPage} from './components/NotFoundPage';
import {PlatformCategoryPage} from './components/PlatformCategoryPage';
import {PlatformPreviewSections} from './components/PlatformPreviewSections';
import {ExcelSuitePage} from './components/excel/ExcelSuitePage';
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

const HOME_CATEGORIES = [
  {
    id: 'salary-labor',
    label: '급여·노동',
    description: '월급·시급, 주휴·연장수당, 퇴직금, 연차수당, 통상임금 계산',
    path: '/category/salary-labor',
    Icon: Briefcase,
  },
  {
    id: 'tax-insurance',
    label: '세금·보험',
    description: '4대보험, 프리랜서 3.3%, 세전·세후 급여, 부가세·종합소득세',
    path: '/category/tax-insurance',
    Icon: ShieldCheck,
  },
  {
    id: 'finance-loan',
    label: '금융·대출',
    description: '대출이자, 상환방식 비교, 예적금 이자, 스트레스 DSR, 카드 할부',
    path: '/category/finance-loan',
    Icon: Landmark,
  },
  {
    id: 'real-estate',
    label: '부동산',
    description: '주택담보·전세대출, 전월세 비교, 중개보수, 취득세, 평수 변환',
    path: '/category/real-estate',
    Icon: Home,
  },
  {
    id: 'automotive',
    label: '자동차',
    description: '자동차 할부, 취득세 감면, 자동차세 연납, 유지비, 구매 비교',
    path: '/category/automotive',
    Icon: Car,
  },
  {
    id: 'life-calc',
    label: '생활·도구',
    description: '퍼센트·더치페이·단위당 가격·이미지 압축·랜덤 추첨·QR·PDF 도구',
    path: '/category/life-calc',
    Icon: Calculator,
  },
] as const;

const HOME_FEATURED_TOOL_PATHS = [
  '/social-insurance',
  '/salary-after-tax',
  '/severance-pay',
  '/loan-interest',
  '/tools/split-bill-calculator',
  '/tools/unit-price-calculator',
  '/tools/image-compressor',
  '/tools/random-picker',
] as const;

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
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const [favoriteToolIds, setFavoriteToolIds] = useState<string[]>([]);
  const [recentEntries, setRecentEntries] = useState<RecentToolEntry[]>([]);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const lastTrackedPathRef = useRef<string | null>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFavoriteToolIds(loadFavoriteToolIds());
    setRecentEntries(loadRecentToolEntries());
    setPreferencesLoaded(true);
  }, []);

  // Bot-safe, one-shot auto country+locale detection ONLY on exact root `/` (no popup, no loops)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (normalizePathname(window.location.pathname) !== '/') return;
    let cancelled = false;
    void resolveInitialRootTarget().then((target) => {
      if (cancelled || !target || target.country === 'kr') return;
      if (normalizePathname(window.location.pathname) !== '/') return;
      window.history.replaceState({}, '', target.path);
      setCurrentRoute(resolveRoute(target.path));
    });
    return () => {
      cancelled = true;
    };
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
    if (!searchFocused) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [searchFocused]);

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
    upsertMeta('property', 'og:title', seo.ogTitle ?? seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', seo.canonicalUrl);
    upsertMeta('property', 'og:locale', getOgLocaleForRoute(currentRoute));
    upsertMeta('name', 'twitter:title', seo.ogTitle ?? seo.title);
    upsertMeta('name', 'twitter:description', seo.description);

    if (typeof document !== 'undefined') {
      document.documentElement.lang = getHtmlLangForRoute(currentRoute);
    }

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

    // Sync hreflang alternates cleanly per route
    Array.from(document.head.querySelectorAll('link[rel="alternate"][hreflang]')).forEach((el) =>
      el.remove()
    );
    const hreflangs = getHreflangsForRoute(currentRoute);
    for (const alt of hreflangs) {
      const linkEl = document.createElement('link');
      linkEl.setAttribute('rel', 'alternate');
      linkEl.setAttribute('hreflang', alt.hreflang);
      linkEl.setAttribute('href', alt.href);
      document.head.appendChild(linkEl);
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
    const [rawPath, hashPart] = targetPath.split('#');
    const normalized = normalizePathname(rawPath || '/');
    const nextRoute = resolveRoute(normalized);

    if (
      typeof window !== 'undefined' &&
      window.location.pathname !== nextRoute.path
    ) {
      window.history.pushState({}, '', nextRoute.path);
    }

    setCurrentRoute(nextRoute);

    if (typeof window !== 'undefined') {
      if (hashPart === 'categories' && (nextRoute.path === '/' || nextRoute.path === '/kr/')) {
        window.requestAnimationFrame(() => {
          const targetEl = document.getElementById('home-categories');
          if (targetEl) {
            targetEl.scrollIntoView({behavior: 'smooth', block: 'start'});
          }
        });
      } else if (
        (hashPart === 'global-calculators' || hashPart === 'global-categories') &&
        nextRoute.type === 'global-home'
      ) {
        window.requestAnimationFrame(() => {
          const targetEl = document.getElementById(hashPart);
          if (targetEl) {
            targetEl.scrollIntoView({behavior: 'smooth', block: 'start'});
          }
        });
      } else {
        window.scrollTo({top: 0, behavior: 'smooth'});
      }
    }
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

  const normalizedHomeQuery = homeSearchQuery.trim();
  const homeSearchResults = normalizedHomeQuery
    ? searchAvailableTools(normalizedHomeQuery).slice(0, 6)
    : [];
  const homeSharedSearchResults = normalizedHomeQuery
    ? searchSharedTools(normalizedHomeQuery, 'ko-KR', 6)
    : [];
  const krSharedCopy = getSharedSectionCopy('ko-KR');
  const availableToolsCount = TOOLS_CATALOG.filter((tool) => tool.status === 'available').length;

  const activeCountry = getCountryForRoute(currentRoute);
  const activeLocale = getLocaleForRoute(currentRoute);
  const isRegional = activeCountry !== 'kr';
  const regionalDict = getUiDictionary(activeCountry, activeLocale);
  const regionalHomePath = isRegional
    ? getCountryHomePath(activeCountry, activeLocale)
    : '/';
  const regionalInfoPageIds: GlobalInfoPageId[] = [
    'about',
    'contact',
    'privacy',
    'terms',
    'disclaimer',
  ];

  const activeCalculatorTool =
    currentRoute.type === 'calculator'
      ? getAvailableToolByCalculatorId(currentRoute.calculatorId)
      : undefined;

  const activeGlobalTool =
    currentRoute.type === 'global-tool'
      ? getGlobalToolById(currentRoute.toolId)
      : undefined;

  const activeCommonTool =
    currentRoute.type === 'global-common-tool'
      ? getCommonToolBySlug(currentRoute.slug)
      : undefined;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex flex-col">
      <SiteHeader currentRoute={currentRoute} onNavigate={handleNavigate} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 print:max-w-none print:p-0">
        {currentRoute.type === 'global-home' && (
          <GlobalHomePage
            country={currentRoute.country}
            locale={currentRoute.locale}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute.type === 'global-tool' && activeGlobalTool && (
          <GlobalToolPage
            tool={activeGlobalTool}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute.type === 'global-info' && (
          <GlobalInfoPage
            country={currentRoute.country}
            locale={currentRoute.locale}
            pageId={currentRoute.pageId}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute.type === 'global-common-hub' && (
          <GlobalCommonHubPage onNavigate={handleNavigate} />
        )}

        {currentRoute.type === 'global-common-tool' && activeCommonTool && (
          <CommonToolPage tool={activeCommonTool} onNavigate={handleNavigate} />
        )}

        {currentRoute.type === 'platform-category' && (
          <PlatformCategoryPage
            categoryId={currentRoute.platformCategoryId}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute.type === 'excel-tool' && (
          <ExcelSuitePage
            slug={currentRoute.slug}
            onNavigate={handleNavigate}
          />
        )}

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
          <div className="space-y-14 sm:space-y-16">
            {/* ① 간결한 검색 중심 히어로 + 오늘 날짜·시계·날씨 위젯 */}
            <div className="space-y-6">
              <section
                aria-labelledby="main-page-heading"
                className="mx-auto max-w-2xl pt-2 pb-1 text-center sm:pt-6"
              >
                <h1
                  id="main-page-heading"
                  className="text-3xl font-extrabold tracking-tight text-[#1E334A] sm:text-[40px] sm:leading-[1.22]"
                >
                  필요한 도구를, 더 간편하게.
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
                  생활 속 계산과 유용한 도구를 회원가입 없이 브라우저에서 바로 이용하세요.
                </p>

                {/* 중앙 통합 검색 입력창 + 실시간 자동완성 */}
                <div ref={searchBoxRef} className="relative mt-7 text-left">
                  <label htmlFor="infokit-global-search" className="sr-only">
                    계산기 및 유틸리티 도구 검색
                  </label>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const topMatch = homeSearchResults[0];
                      const topShared = homeSharedSearchResults[0];
                      if (topMatch?.path) {
                        setHomeSearchQuery('');
                        setSearchFocused(false);
                        handleNavigate(topMatch.path);
                      } else if (topShared) {
                        setHomeSearchQuery('');
                        setSearchFocused(false);
                        saveCountryPreference('kr', 'ko-KR');
                        handleNavigate(topShared.tool.path);
                      }
                    }}
                  >
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]"
                        aria-hidden="true"
                      />
                      <input
                        id="infokit-global-search"
                        type="search"
                        maxLength={80}
                        autoComplete="off"
                        value={homeSearchQuery}
                        onFocus={() => setSearchFocused(true)}
                        onChange={(e) => {
                          setHomeSearchQuery(e.target.value);
                          setSearchFocused(true);
                        }}
                        placeholder="4대보험, 월급 실수령액, 더치페이, 이미지 압축, 단위당 가격, QR코드 검색"
                        className="w-full rounded-xl border border-[#CBD5E1] bg-white py-3.5 pl-12 pr-11 text-base text-[#1E293B] shadow-[0_2px_10px_rgba(30,51,74,0.04)] transition-colors placeholder:text-[#94A3B8] focus:border-[#2B63B8] focus:outline-none focus:ring-4 focus:ring-[#2B63B8]/12"
                      />
                      {homeSearchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setHomeSearchQuery('');
                            setSearchFocused(false);
                          }}
                          aria-label="검색어 지우기"
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#1E293B]"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </form>

                  {/* 실시간 자동완성 드롭다운 */}
                  {normalizedHomeQuery && searchFocused && (
                    <div
                      role="region"
                      aria-label="검색 자동완성 결과"
                      className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_12px_28px_-8px_rgba(30,51,74,0.14)]"
                    >
                      {homeSearchResults.length > 0 || homeSharedSearchResults.length > 0 ? (
                        <div className="max-h-96 overflow-y-auto">
                          {homeSearchResults.length > 0 && (
                            <div>
                              <p className="border-b border-[#F1F5F9] bg-[#F8FAFC] px-4 py-1.5 text-[11px] font-bold text-[#475569]">
                                {krSharedCopy.regionalSearchHeading}
                              </p>
                              <ul className="divide-y divide-[#F1F5F9]">
                                {homeSearchResults.map((tool) => {
                                  const theme = CATEGORY_COLOR_THEME[tool.categoryId];
                                  return (
                                    <li key={tool.id}>
                                      <a
                                        href={tool.path ?? '/tools'}
                                        onClick={(e) => {
                                          e.preventDefault();
                                          if (tool.path) {
                                            setHomeSearchQuery('');
                                            setSearchFocused(false);
                                            handleNavigate(tool.path);
                                          }
                                        }}
                                        className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#F8FAFC]"
                                      >
                                        <div className="flex min-w-0 items-center gap-3">
                                          <ToolIconBadge
                                            toolId={tool.id}
                                            calculatorId={tool.calculatorId}
                                            categoryId={tool.categoryId}
                                            size="sm"
                                          />
                                          <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                              <span className="text-sm font-bold text-[#1E334A]">
                                                {tool.name}
                                              </span>
                                              <span className={`text-xs font-semibold ${theme.textClass}`}>
                                                {getCategoryLabel(tool.categoryId)}
                                              </span>
                                            </div>
                                            <p className="mt-0.5 truncate text-xs text-[#64748B]">
                                              {tool.description}
                                            </p>
                                          </div>
                                        </div>
                                        <ArrowRight
                                          className="h-4 w-4 shrink-0 text-[#94A3B8]"
                                          aria-hidden="true"
                                        />
                                      </a>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          )}
                          {homeSharedSearchResults.length > 0 && (
                            <div>
                              <p className="border-y border-[#E2E8F0] bg-[#EEF4FC]/70 px-4 py-1.5 text-[11px] font-bold text-[#2B63B8]">
                                {krSharedCopy.globalSearchHeading}
                              </p>
                              <ul className="divide-y divide-[#F1F5F9]">
                                {homeSharedSearchResults.map(({tool, name, shortDesc}) => (
                                  <li key={tool.id}>
                                    <a
                                      href={tool.path}
                                      onClick={(e) => {
                                        e.preventDefault();
                                        setHomeSearchQuery('');
                                        setSearchFocused(false);
                                        saveCountryPreference('kr', 'ko-KR');
                                        handleNavigate(tool.path);
                                      }}
                                      className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#F8FAFC]"
                                    >
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                          <span className="text-sm font-bold text-[#1E334A]">
                                            {name}
                                          </span>
                                          <span className="text-xs font-semibold text-[#2B63B8]">
                                            {krSharedCopy.commonBadge}
                                          </span>
                                        </div>
                                        <p className="mt-0.5 truncate text-xs text-[#64748B]">
                                          {shortDesc}
                                        </p>
                                      </div>
                                      <ArrowRight
                                        className="h-4 w-4 shrink-0 text-[#94A3B8]"
                                        aria-hidden="true"
                                      />
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="px-4 py-6 text-center">
                          <p className="text-sm font-semibold text-[#1E293B]">
                            일치하는 도구를 찾지 못했습니다.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setHomeSearchQuery('');
                              setSearchFocused(false);
                              handleNavigate('/tools');
                            }}
                            className="mt-2 text-xs font-semibold text-[#2B63B8] hover:underline"
                          >
                            전체 {availableToolsCount}종 도구 목록에서 찾아보기
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>

              <ClockWeatherWidget />
            </div>

            {/* ② 핵심 6개 카테고리 그리드 (파스텔 컬러 시스템 적용) */}
            <section id="home-categories" aria-labelledby="home-categories-heading" className="scroll-mt-24">
              <div className="flex items-baseline justify-between gap-4 border-b border-[#E2E8F0] pb-3.5">
                <h2
                  id="home-categories-heading"
                  className="text-lg font-bold text-[#1E334A] sm:text-xl"
                >
                  카테고리별 도구
                </h2>
                <a
                  href="/tools"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/tools');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8] hover:underline whitespace-nowrap shrink-0 sm:text-sm"
                >
                  <span>전체 {availableToolsCount}종 보기</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-3">
                {HOME_CATEGORIES.map(({id, label, description, path}) => {
                  const theme = CATEGORY_COLOR_THEME[id];
                  return (
                    <a
                      key={id}
                      href={path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(path);
                      }}
                      className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_24px_-10px_rgba(30,51,74,0.10)] sm:p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B63B8]/40"
                    >
                      <div>
                        <CategoryIconBadge
                          categoryId={id}
                          size="md"
                          className="transition-transform duration-200 group-hover:scale-105"
                        />
                        <h3 className={`mt-4 text-base font-bold text-[#1E334A] sm:text-lg`}>
                          {label}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] line-clamp-2 sm:text-sm">
                          {description}
                        </p>
                      </div>
                      <span className={`mt-3 inline-flex items-center gap-1 text-xs font-semibold ${theme.textClass}`}>
                        <span>살펴보기</span>
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </a>
                  );
                })}
              </div>
            </section>

            {/* ③ 바로 쓰는 인기 · 신규 생활 도구 */}
            <section aria-labelledby="home-featured-heading">
              <div className="flex items-baseline justify-between gap-4 border-b border-[#E2E8F0] pb-3.5">
                <h2
                  id="home-featured-heading"
                  className="text-lg font-bold text-[#1E334A] sm:text-xl"
                >
                  자주 찾는 인기·신규 도구
                </h2>
                <a
                  href="/category/text-dev"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/category/text-dev');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D6A96] hover:underline whitespace-nowrap shrink-0 sm:text-sm"
                >
                  <span>QR·텍스트·개발 도구</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {HOME_FEATURED_TOOL_PATHS.map((toolPath) => {
                  const tool = TOOLS_CATALOG.find((item) => item.path === toolPath);
                  if (!tool) return null;
                  const theme = CATEGORY_COLOR_THEME[tool.categoryId];
                  return (
                    <a
                      key={tool.id}
                      href={tool.path}
                      onClick={(e) => {
                        e.preventDefault();
                        if (tool.path) handleNavigate(tool.path);
                      }}
                      className="group flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_8px_18px_-8px_rgba(30,51,74,0.10)]"
                    >
                      <ToolIconBadge
                        toolId={tool.id}
                        calculatorId={tool.calculatorId}
                        categoryId={tool.categoryId}
                        size="sm"
                        className="mt-0.5 group-hover:scale-105"
                      />
                      <div className="min-w-0 flex-1">
                        <p className={`text-[11px] font-semibold ${theme.textClass}`}>
                          {getCategoryLabel(tool.categoryId)}
                        </p>
                        <h3 className="mt-0.5 truncate text-sm font-bold text-[#1E334A] group-hover:text-[#2B63B8]">
                          {tool.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                          {tool.description}
                        </p>
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>

            {/* ③-2 플랫폼 확장 영역 (엑셀 도구 · 업무 문서 · 생활 도구 간략 보기) */}
            <PlatformPreviewSections
              country="kr"
              locale="ko-KR"
              onNavigate={handleNavigate}
            />

            {/* ④ 글로벌 유틸리티 (전 국가 공통 간소화 8종) */}
            <GlobalSharedSections
              country="kr"
              locale="ko-KR"
              onNavigate={handleNavigate}
            />

            {/* 주요 허브 연결 링크 */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-[#E2E8F0] pt-6 text-xs font-medium text-[#64748B] sm:text-sm">
                <a
                  href="/qr-generator"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/qr-generator');
                  }}
                  className="hover:text-[#1E334A] hover:underline"
                >
                  QR코드 생성기
                </a>
                <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                <a
                  href="/guide"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/guide');
                  }}
                  className="hover:text-[#1E334A] hover:underline"
                >
                  생활정보 가이드
                </a>
                <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                <a
                  href="/faq"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/faq');
                  }}
                  className="hover:text-[#1E334A] hover:underline"
                >
                  자주 묻는 질문(FAQ)
                </a>
                <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                <a
                  href="/sitemap"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/sitemap');
                  }}
                  className="hover:text-[#1E334A] hover:underline"
                >
                  전체 사이트맵
                </a>
              </div>
          </div>
        )}
      </main>

      {/* Footer (localized for regional editions; untouched Korean footer for KR) */}
      <footer className="mt-16 border-t border-[#E2E8F0] bg-white print:hidden">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          {isRegional ? (
            <>
              <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
                <div className="max-w-md">
                  <a
                    href={regionalHomePath}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate(regionalHomePath);
                    }}
                    className="inline-flex items-center gap-2 text-base font-bold text-[#1E334A]"
                  >
                    <img
                      src="/favicon.svg"
                      alt={`infokit ${regionalDict.brandSubtitle}`}
                      width={22}
                      height={22}
                      className="h-[22px] w-[22px] rounded-md"
                    />
                    <span>infokit · {regionalDict.brandSubtitle}</span>
                  </a>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#64748B]">
                    {regionalDict.footer.description}
                  </p>
                </div>

                <nav
                  aria-label={regionalDict.footer.linksAria}
                  className="grid grid-cols-2 gap-x-10 gap-y-2 text-xs font-medium text-[#475569] sm:grid-cols-3"
                >
                  <a
                    href={regionalHomePath}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate(regionalHomePath);
                    }}
                    className="hover:text-[#1E334A] hover:underline whitespace-nowrap"
                  >
                    {regionalDict.footer.homeLink}
                  </a>
                  {regionalInfoPageIds.map((pid) => {
                    const href = getGlobalInfoPath(activeCountry, pid, activeLocale);
                    return (
                      <a
                        key={pid}
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigate(href);
                        }}
                        className="hover:text-[#1E334A] hover:underline whitespace-nowrap"
                      >
                        {regionalDict.footer.links[pid]}
                      </a>
                    );
                  })}
                  <a
                    href="/kr/"
                    onClick={(e) => {
                      e.preventDefault();
                      saveCountryPreference('kr', 'ko-KR');
                      handleNavigate('/kr/');
                    }}
                    className="hover:text-[#1E334A] hover:underline whitespace-nowrap"
                  >
                    {regionalDict.footer.koreaEditionLink}
                  </a>
                </nav>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#F1F5F9] pt-4 text-xs text-[#64748B]">
                {GLOBAL_COUNTRY_ORDER.map((code) => {
                  const item = GLOBAL_COUNTRIES[code];
                  const href = code === 'kr' ? '/kr/' : item.homePath;
                  return (
                    <span key={code} className="inline-flex items-center gap-1">
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          saveCountryPreference(code, item.defaultLocale);
                          handleNavigate(href);
                        }}
                        className={`inline-flex items-center gap-1 hover:text-[#1E334A] hover:underline ${
                          code === activeCountry && activeLocale === item.defaultLocale
                            ? 'font-bold text-[#1E334A]'
                            : ''
                        }`}
                      >
                        <span aria-hidden="true">{item.flag}</span>
                        <span>{item.nativeName}</span>
                      </a>
                      {code === 'ca' && (
                        <a
                          href="/ca/fr/"
                          onClick={(e) => {
                            e.preventDefault();
                            saveCountryPreference('ca', 'fr-CA');
                            handleNavigate('/ca/fr/');
                          }}
                          className={`text-[11px] hover:text-[#1E334A] hover:underline ${
                            activeCountry === 'ca' && activeLocale === 'fr-CA'
                              ? 'font-bold text-[#1E334A]'
                              : 'text-[#64748B]'
                          }`}
                        >
                          (FR)
                        </a>
                      )}
                    </span>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-[#E2E8F0] pt-5 text-xs text-[#64748B]">
                <p>{regionalDict.footer.disclaimer}</p>
                <p className="mt-2 text-[#475569]">{regionalDict.footer.copyright}</p>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
                <div className="max-w-md">
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/');
                    }}
                    className="inline-flex items-center gap-2 text-base font-bold text-[#1E334A]"
                  >
                    <img
                      src="/favicon.svg"
                      alt="인포킷(infokit) 로고"
                      width={22}
                      height={22}
                      className="h-[22px] w-[22px] rounded-md"
                    />
                    <span>infokit · 인포킷</span>
                  </a>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#64748B]">
                    인포킷(infokit)은 생활 속 급여·세금·금융·부동산·자동차 계산과 유틸리티 도구를 브라우저 내에서 즉시 처리하는 무료 온라인 플랫폼입니다. 입력한 수치는 외부 서버로 전송되거나 저장되지 않습니다.
                  </p>
                </div>

                <nav aria-label="푸터 안내 링크" className="grid grid-cols-2 gap-x-10 gap-y-2 text-xs font-medium text-[#475569] sm:grid-cols-3">
                  <a
                    href="/tools"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/tools');
                    }}
                    className="hover:text-[#1E334A] hover:underline whitespace-nowrap"
                  >
                    전체 도구
                  </a>
                  <a
                    href="/guide"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/guide');
                    }}
                    className="hover:text-[#1E334A] hover:underline whitespace-nowrap"
                  >
                    생활정보 가이드
                  </a>
                  <a
                    href="/faq"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/faq');
                    }}
                    className="hover:text-[#1E334A] hover:underline whitespace-nowrap"
                  >
                    FAQ
                  </a>
                  {INFO_PAGES.map((page) => (
                    <a
                      key={page.id}
                      href={page.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(page.path);
                      }}
                      className="hover:text-[#1E334A] hover:underline whitespace-nowrap"
                    >
                      {page.id === 'about' ? '인포킷 소개' : page.label}
                    </a>
                  ))}
                  <a
                    href="/sitemap"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/sitemap');
                    }}
                    className="hover:text-[#1E334A] hover:underline whitespace-nowrap"
                  >
                    사이트맵
                  </a>
                </nav>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#F1F5F9] pt-4 text-xs text-[#64748B]">
                <span className="font-semibold text-[#475569]">국가별 서비스</span>
                {GLOBAL_COUNTRY_ORDER.map((code) => {
                  const item = GLOBAL_COUNTRIES[code];
                  const href = code === 'kr' ? '/kr/' : item.homePath;
                  return (
                    <span key={code} className="inline-flex items-center gap-1">
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          saveCountryPreference(code, item.defaultLocale);
                          handleNavigate(href);
                        }}
                        className={`inline-flex items-center gap-1 hover:text-[#1E334A] hover:underline ${
                          code === 'kr' ? 'font-bold text-[#1E334A]' : ''
                        }`}
                      >
                        <span aria-hidden="true">{item.flag}</span>
                        <span>{item.nativeName}</span>
                      </a>
                      {code === 'ca' && (
                        <a
                          href="/ca/fr/"
                          onClick={(e) => {
                            e.preventDefault();
                            saveCountryPreference('ca', 'fr-CA');
                            handleNavigate('/ca/fr/');
                          }}
                          className="text-[11px] text-[#64748B] hover:text-[#1E334A] hover:underline"
                        >
                          (FR)
                        </a>
                      )}
                    </span>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-[#E2E8F0] pt-5 text-xs text-[#64748B]">
                <p>
                  본 계산 결과는 일반적인 법령 및 공시 기준을 바탕으로 산출한 참고용 예상치이며, 실제 계약·신고·심사 시에는 관계 기관 또는 전문가의 공식 안내를 함께 확인해 주세요.
                </p>
                <p className="mt-2 text-[#475569]">© 2026 infokit · 인포킷. All rights reserved.</p>
              </div>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}
