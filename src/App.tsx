import {useEffect, useRef, useState} from 'react';
import {
  ArrowRight,
  Calculator,
  Calendar,
  CheckSquare,
  Clock,
  FileSpreadsheet,
  FileText,
  FolderArchive,
  Image as ImageIcon,
  Layers,
  Search,
  Star,
  X,
} from 'lucide-react';
import {getCalculatorById} from './config/calculatorMeta';
import {TOOLS_CATALOG, getCategoryLabel} from './config/catalog';
import {
  INFO_PAGES,
  getBrandMetaForRoute,
  getCountryForRoute,
  getHreflangsForRoute,
  getHtmlLangForRoute,
  getLocaleForRoute,
  getOgLocaleForRoute,
  getSeoForRoute,
  normalizePathname,
  resolveRoute,
  toTrailingSlashPath,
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
import {KOREAN_FIRST_MODE} from './config/siteMode';
import {buildStructuredDataForRoute} from './config/structuredData';
import {CATEGORY_COLOR_THEME, ToolIconBadge} from './components/CategoryIcon';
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
import {SalaryTablePage} from './components/SalaryTablePage';
import {MonthlySalaryTablePage} from './components/MonthlySalaryTablePage';
import {LetterPage} from './components/LetterPage';
import {
  CalendarPage,
  CALENDAR_SCHEDULES,
  formatDDayLabel,
  getDaysLeft,
  useTodayKst,
} from './components/CalendarPage';
import {PlatformCategoryPage} from './components/PlatformCategoryPage';
import {ExcelSuitePage} from './components/excel/ExcelSuitePage';
import {DocsSuitePage} from './components/docs/DocsSuitePage';
import {FileStudioPage} from './components/file-studio/FileStudioPage';
import {PhotoStudioPage} from './components/photo-studio/PhotoStudioPage';
import {FILE_STUDIO_TOOLS} from './config/fileStudioMeta';
import {PHOTO_STUDIO_TOOLS} from './config/photoStudioMeta';
import {SPECIALIZED_STUDIOS} from './config/studiosConfig';
import {ProductivityHubPage} from './components/productivity/ProductivityHubPage';
import {ProductivitySuitePage} from './components/productivity/ProductivitySuitePage';
import {getProductivityToolMetaBySlug} from './config/productivityMeta';
import {getProductivityStrings} from './config/productivityI18n';
import {
  clearProdRecent,
  loadProdFavorites,
  loadProdRecent,
  removeProdRecent,
  toggleProdFavorite,
  type ProdRecentEntry,
} from './utils/productivityStore';
import {
  getLocalizedPlatformTool,
  getMain6Categories,
  getUniqueKrLiveToolCount,
  searchPlatformTools,
  type PlatformIconKey,
} from './config/platformRegistry';
import {
  getAvailableToolByCalculatorId,
  getAvailableToolById,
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

const MAIN_CATEGORY_ICONS: Partial<Record<PlatformIconKey, typeof Calculator>> = {
  calculator: Calculator,
  sheet: FileSpreadsheet,
  'file-text': FileText,
  layers: Layers,
  'check-square': CheckSquare,
};

const HOME_RECOMMENDED_TOOLS = [
  {
    label: '세전·세후 급여 계산기',
    desc: '4대보험·소득세 반영 월 실수령액',
    path: '/salary-after-tax',
    categoryLabel: '계산 도구',
    accent: 'text-[#2B63B8]',
  },
  {
    label: '엑셀 수식 생성기',
    desc: '조건별 함수·수식 즉시 생성',
    path: '/platform/excel/formula-generator',
    categoryLabel: '엑셀·데이터',
    accent: 'text-[#247A59]',
  },
  {
    label: '견적서 생성기',
    desc: '공급자 저장·인쇄·PDF 저장',
    path: '/platform/docs/quotation',
    categoryLabel: '문서·서식',
    accent: 'text-[#664FB2]',
  },
  {
    label: 'PDF 합치기',
    desc: '드래그 순서대로 안전하게 병합',
    path: '/platform/file-studio/pdf-merge',
    categoryLabel: 'PDF·문서 작업실',
    accent: 'text-[#2563EB]',
  },
  {
    label: '사진 용량 줄이기',
    desc: 'JPEG·WebP 품질 조절 일괄 압축',
    path: '/platform/photo-studio/compressor',
    categoryLabel: '사진 작업실',
    accent: 'text-[#0F766E]',
  },
  {
    label: '할 일·업무 관리',
    desc: '브라우저 저장 기반 업무 체크',
    path: '/platform/productivity/todo',
    categoryLabel: '업무·생산성',
    accent: 'text-[#0F766E]',
  },
] as const;

const HOME_POPULAR_CALCULATOR_GROUPS: Array<{
  title: string;
  accent: string;
  dot: string;
  items: Array<{label: string; path: string}>;
}> = [
  {
    title: '세금·급여',
    accent: 'text-[#2B63B8]',
    dot: 'bg-[#2B63B8]',
    items: [
      {label: '세전·세후 급여 계산기', path: '/salary-after-tax/'},
      {label: '연봉별 실수령액 표', path: '/salary-table/'},
      {label: '월급별 실수령액 표', path: '/monthly-salary-table/'},
      {label: '4대보험 계산기', path: '/social-insurance/'},
      {label: '종합소득세 예상 계산기', path: '/income-tax/'},
      {label: '부가가치세 계산기', path: '/vat-calculator/'},
    ],
  },
  {
    title: '금융·대출',
    accent: 'text-[#247A59]',
    dot: 'bg-[#247A59]',
    items: [
      {label: 'DSR 계산기', path: '/dsr-calculator/'},
      {label: '대출이자 계산기', path: '/loan-interest/'},
      {label: '원리금 상환 비교', path: '/loan-comparison/'},
      {label: '예적금 이자 계산기', path: '/deposit-interest/'},
      {label: '신용카드 할부이자', path: '/card-installment/'},
      {label: '연봉 인상률 비교', path: '/salary-increase-calculator/'},
      {label: '주식 물타기 계산기', path: '/stock-average-calculator/'},
      {label: '배당금·수익률 계산기', path: '/dividend-calculator/'},
    ],
  },
  {
    title: '부동산',
    accent: 'text-[#664FB2]',
    dot: 'bg-[#664FB2]',
    items: [
      {label: '주택담보대출 계산기', path: '/mortgage-calculator/'},
      {label: '전세자금대출 계산기', path: '/jeonse-loan/'},
      {label: '전세 vs 월세 비교', path: '/jeonse-vs-rent/'},
      {label: '부동산 취득세 계산기', path: '/acquisition-tax/'},
      {label: '부동산 중개보수(복비)', path: '/real-estate-fee/'},
      {label: '평수·제곱미터 변환기', path: '/area-converter/'},
    ],
  },
  {
    title: '자동차',
    accent: 'text-[#B91C1C]',
    dot: 'bg-[#B91C1C]',
    items: [
      {label: '자동차세 계산기', path: '/car-tax/'},
      {label: '자동차 할부 계산기', path: '/car-loan/'},
      {label: '자동차 취득세 계산기', path: '/car-acquisition-tax/'},
      {label: '자동차 유지비 계산기', path: '/car-maintenance/'},
      {label: '자동차 유지비 상세', path: '/car-maintenance-calculator/'},
      {label: '구매방식 비교 계산기', path: '/car-purchase-comparison/'},
    ],
  },
  {
    title: '생활·건강',
    accent: 'text-[#C2410C]',
    dot: 'bg-[#C2410C]',
    items: [
      {label: '전기요금 예상 계산기', path: '/electricity-bill/'},
      {label: '연비·주유비 계산기', path: '/fuel-cost/'},
      {label: '퍼센트·증감률 계산기', path: '/percent-calculator/'},
      {label: '할인율·최종가격 계산기', path: '/discount-calculator/'},
      {label: '생활 단위 변환기', path: '/unit-converter/'},
      {label: '수면시간 계산기', path: '/sleep-calculator/'},
      {label: '기초대사량·칼로리 계산기', path: '/bmr-calculator/'},
    ],
  },
  {
    title: '문서·PDF·개발',
    accent: 'text-[#0F766E]',
    dot: 'bg-[#0F766E]',
    items: [
      {label: '문서 작성기', path: '/document-generator/'},
      {label: '이미지 PDF 변환기', path: '/image-to-pdf/'},
      {label: 'PDF 합치기', path: '/pdf-merge/'},
      {label: '비밀번호 생성기', path: '/password-generator/'},
      {label: 'URL 인코더·디코더', path: '/url-encoder/'},
    ],
  },
];

interface HomeCategoryAccent {
  bg: string;
  border: string;
  text: string;
  hoverText: string;
  hoverBg: string;
  dot: string;
}

const HOME_CATEGORY_ACCENTS: Record<string, HomeCategoryAccent> = {
  calculators: {
    bg: 'bg-[#EEF4FC]',
    border: 'border-[#D5E4F7]',
    text: 'text-[#2B63B8]',
    hoverText: 'hover:text-[#2B63B8]',
    hoverBg: 'hover:bg-[#EEF4FC]/70',
    dot: 'bg-[#2B63B8]',
  },
  excel: {
    bg: 'bg-[#EAF6F1]',
    border: 'border-[#CBE9DC]',
    text: 'text-[#247A59]',
    hoverText: 'hover:text-[#247A59]',
    hoverBg: 'hover:bg-[#EAF6F1]/75',
    dot: 'bg-[#247A59]',
  },
  docs: {
    bg: 'bg-[#F0ECFB]',
    border: 'border-[#DED4F5]',
    text: 'text-[#664FB2]',
    hoverText: 'hover:text-[#664FB2]',
    hoverBg: 'hover:bg-[#F0ECFB]/75',
    dot: 'bg-[#664FB2]',
  },
  'pdf-files': {
    bg: 'bg-[#FEF2F2]',
    border: 'border-[#FECACA]',
    text: 'text-[#B91C1C]',
    hoverText: 'hover:text-[#B91C1C]',
    hoverBg: 'hover:bg-[#FEF2F2]/80',
    dot: 'bg-[#B91C1C]',
  },
  'life-tools': {
    bg: 'bg-[#FFF7ED]',
    border: 'border-[#FED7AA]',
    text: 'text-[#C2410C]',
    hoverText: 'hover:text-[#C2410C]',
    hoverBg: 'hover:bg-[#FFF7ED]/80',
    dot: 'bg-[#C2410C]',
  },
  productivity: {
    bg: 'bg-[#F0FDFA]',
    border: 'border-[#99F6E4]',
    text: 'text-[#0F766E]',
    hoverText: 'hover:text-[#0F766E]',
    hoverBg: 'hover:bg-[#F0FDFA]/80',
    dot: 'bg-[#0F766E]',
  },
};

const HOME_CATEGORY_REPRESENTATIVES: Record<
  string,
  Array<{label: string; path: string}>
> = {
  calculators: [
    {label: '세전·세후 급여 계산기', path: '/salary-after-tax'},
    {label: '주휴수당 계산기', path: '/weekly-allowance'},
    {label: '퇴직금 계산기', path: '/severance-pay'},
    {label: '연차수당 계산기', path: '/annual-leave'},
    {label: '4대보험 계산기', path: '/social-insurance'},
    {label: '최저임금 계산기', path: '/minimum-wage'},
  ],
  excel: [
    {label: '엑셀·CSV 데이터 편집기', path: '/platform/excel/editor'},
    {label: '엑셀 수식 생성기', path: '/platform/excel/formula-generator'},
    {label: '엑셀 함수 사전', path: '/platform/excel/functions'},
    {label: '데이터 분석실', path: '/platform/excel/analyzer'},
    {label: '엑셀 템플릿 라이브러리', path: '/platform/excel/templates'},
  ],
  docs: [
    {label: '견적서 생성기', path: '/platform/docs/quotation'},
    {label: '거래명세서 생성기', path: '/platform/docs/transaction-statement'},
    {label: '계약서·업무 서식 생성기', path: '/platform/docs/contracts'},
    {label: '회의록 생성기', path: '/platform/docs/meeting-minutes'},
    {label: '업무일지 생성기', path: '/platform/docs/work-log'},
    {label: '영수증 생성기', path: '/platform/docs/receipt'},
  ],
  'pdf-files': [
    {label: 'PDF 합치기', path: '/platform/file-studio/pdf-merge'},
    {label: 'PDF 압축', path: '/global/pdf-compress/'},
    {label: 'PDF 분할하기', path: '/platform/file-studio/pdf-split'},
    {label: '이미지 포맷 변환', path: '/global/image-format-converter/'},
    {label: '이미지 압축기', path: '/tools/image-compressor'},
    {label: 'QR코드 생성기', path: '/qr-generator'},
  ],
  'life-tools': [
    {label: '날짜 차이·디데이 계산기', path: '/date-calculator'},
    {label: 'D-Day 계산기', path: '/global/dday-calculator/'},
    {label: '생활 단위 변환기', path: '/unit-converter'},
    {label: '글자 수·단어 수 계산기', path: '/character-counter'},
    {label: '세계 시계', path: '/global/world-clock/'},
    {label: '스톱워치', path: '/global/stopwatch/'},
  ],
  productivity: [
    {label: '할 일·업무 관리', path: '/platform/productivity/todo'},
    {label: '일정·주간 계획표', path: '/platform/productivity/calendar'},
    {label: '가계부·수입 지출 관리', path: '/platform/productivity/ledger'},
    {label: '습관·목표 관리', path: '/platform/productivity/habits'},
    {label: '집중력·시간 관리', path: '/platform/productivity/focus'},
    {label: '체크리스트 생성기', path: '/platform/docs/checklist'},
  ],
};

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
  const homeTodayKst = useTodayKst();
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const [favoriteToolIds, setFavoriteToolIds] = useState<string[]>([]);
  const [recentEntries, setRecentEntries] = useState<RecentToolEntry[]>([]);
  const [prodFavoriteSlugs, setProdFavoriteSlugs] = useState<string[]>([]);
  const [prodRecentEntries, setProdRecentEntries] = useState<ProdRecentEntry[]>([]);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const lastTrackedPathRef = useRef<string | null>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFavoriteToolIds(loadFavoriteToolIds());
    setRecentEntries(loadRecentToolEntries());
    setProdFavoriteSlugs(loadProdFavorites());
    setProdRecentEntries(loadProdRecent());
    setPreferencesLoaded(true);
  }, []);

  useEffect(() => {
    if (!preferencesLoaded || currentRoute.type !== 'home') return;
    setProdFavoriteSlugs(loadProdFavorites());
    setProdRecentEntries(loadProdRecent());
  }, [preferencesLoaded, currentRoute.type]);

  // Bot-safe, one-shot auto country+locale detection ONLY on exact root `/` (no popup, no loops)
  useEffect(() => {
    if (KOREAN_FIRST_MODE) return;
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

    const brandMeta = getBrandMetaForRoute(currentRoute);
    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'keywords', brandMeta.keywords);
    upsertMeta('name', 'robots', seo.robots);
    upsertMeta('property', 'og:site_name', brandMeta.ogSiteName);
    upsertMeta('property', 'og:title', seo.ogTitle ?? seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', seo.canonicalUrl);
    upsertMeta('property', 'og:locale', getOgLocaleForRoute(currentRoute));
    upsertMeta('property', 'og:image:alt', brandMeta.ogImageAlt);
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

    const targetHistoryPath =
      nextRoute.path === '/kr/' ? '/' : toTrailingSlashPath(nextRoute.path);
    if (
      typeof window !== 'undefined' &&
      window.location.pathname !== targetHistoryPath
    ) {
      window.history.pushState({}, '', targetHistoryPath);
    }

    setCurrentRoute(nextRoute);

    if (typeof window !== 'undefined') {
      if (
        (hashPart === 'categories' || hashPart === 'saved') &&
        (nextRoute.path === '/' || nextRoute.path === '/kr/')
      ) {
        const targetId = hashPart === 'saved' ? 'home-saved' : 'home-categories';
        window.requestAnimationFrame(() => {
          const targetEl = document.getElementById(targetId);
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
  const homeWorkspaceSearchResults = normalizedHomeQuery
    ? searchPlatformTools(normalizedHomeQuery, {
        country: 'kr',
        locale: 'ko-KR',
        limit: 16,
      })
        .filter(
          (entry) =>
            entry.source === 'excel' ||
            entry.source === 'docs-suite' ||
            entry.source === 'productivity-suite'
        )
        .slice(0, 6)
    : [];
  const homeSharedSearchResults = normalizedHomeQuery
    ? searchSharedTools(normalizedHomeQuery, 'ko-KR', 6)
    : [];
  const homeStudioSearchResults = normalizedHomeQuery
    ? [
        ...FILE_STUDIO_TOOLS.map((t) => ({
          id: t.id,
          name: t.title,
          desc: t.shortDesc,
          path: t.path,
          studio: 'file' as const,
          badge: 'PDF·문서 작업실',
        })),
        ...PHOTO_STUDIO_TOOLS.map((t) => ({
          id: t.id,
          name: t.title,
          desc: t.shortDesc,
          path: t.path,
          studio: 'photo' as const,
          badge: '사진 작업실',
        })),
      ]
        .filter((item) => {
          const q = normalizedHomeQuery.toLowerCase();
          return (
            item.name.toLowerCase().includes(q) ||
            item.desc.toLowerCase().includes(q) ||
            item.badge.toLowerCase().includes(q)
          );
        })
        .slice(0, 6)
    : [];
  const krSharedCopy = getSharedSectionCopy('ko-KR');
  const krProdStrings = getProductivityStrings('ko-KR');
  const availableToolsCount = TOOLS_CATALOG.filter((tool) => tool.status === 'available').length;
  const main6Categories = getMain6Categories('kr', 'ko-KR');
  const uniqueKrToolCount = getUniqueKrLiveToolCount();
  const homeFavoriteTools = [
    ...prodFavoriteSlugs
      .map((slug) => {
        const meta = getProductivityToolMetaBySlug(slug);
        if (!meta) return null;
        return {
          key: `prod:${slug}`,
          id: slug,
          name: krProdStrings.tools[meta.slug].name,
          path: meta.path,
          isProd: true,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    ...favoriteToolIds
      .map((id) => getAvailableToolById(id))
      .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool && tool.path))
      .map((tool) => ({
        key: tool.id,
        id: tool.id,
        name: tool.name,
        path: tool.path!,
        isProd: false,
      })),
  ].slice(0, 6);
  const homeRecentTools = [
    ...prodRecentEntries
      .map((entry) => {
        const meta = getProductivityToolMetaBySlug(entry.slug);
        if (!meta) return null;
        return {
          key: `prod:${entry.slug}`,
          id: entry.slug,
          name: krProdStrings.tools[meta.slug].name,
          path: meta.path,
          visitedAt: entry.visitedAt,
          isProd: true,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    ...recentEntries
      .map((entry) => {
        const tool = getAvailableToolById(entry.toolId);
        if (!tool || !tool.path) return null;
        return {
          key: tool.id,
          id: tool.id,
          name: tool.name,
          path: tool.path,
          visitedAt: entry.visitedAt,
          isProd: false,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item)),
  ]
    .sort((a, b) => b.visitedAt - a.visitedAt)
    .slice(0, 6);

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

  const homeDeadlineCandidates = CALENDAR_SCHEDULES
    .filter((item) => item.deadlineIso !== null)
    .map((item) => ({item, daysLeft: getDaysLeft(item.deadlineIso as string, homeTodayKst)}))
    .filter((entry) => entry.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft);
  const homeNextDeadline = homeDeadlineCandidates[0] ?? null;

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

        {currentRoute.type === 'platform-category' &&
          currentRoute.platformCategoryId === 'productivity' && (
            <ProductivityHubPage onNavigate={handleNavigate} />
          )}

        {currentRoute.type === 'platform-category' &&
          currentRoute.platformCategoryId !== 'productivity' && (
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

        {currentRoute.type === 'docs-tool' && (
          <DocsSuitePage
            slug={currentRoute.slug}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute.type === 'file-studio-hub' && (
          <FileStudioPage onNavigate={handleNavigate} />
        )}

        {currentRoute.type === 'file-studio-tool' && (
          <FileStudioPage
            slug={currentRoute.slug}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute.type === 'photo-studio-hub' && (
          <PhotoStudioPage onNavigate={handleNavigate} />
        )}

        {currentRoute.type === 'photo-studio-tool' && (
          <PhotoStudioPage
            slug={currentRoute.slug}
            onNavigate={handleNavigate}
          />
        )}

        {currentRoute.type === 'productivity-tool' && (
          <ProductivitySuitePage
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

        {currentRoute.type === 'salary-table' && (
          <SalaryTablePage onNavigate={handleNavigate} />
        )}

        {currentRoute.type === 'monthly-salary-table' && (
          <MonthlySalaryTablePage onNavigate={handleNavigate} />
        )}

        {currentRoute.type === 'letter' && (
          <LetterPage onNavigate={handleNavigate} />
        )}

        {currentRoute.type === 'calendar' && (
          <CalendarPage page={currentRoute.page} onNavigate={handleNavigate} />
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
            {/* 홈 히어로: 가장 급한 마감 · 오늘의 숫자 · 세 길 · 검색 */}
            <section aria-labelledby="main-page-heading" className="pt-2 pb-1 sm:pt-4">
              <div className="max-w-3xl">
                <p className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E4F7] bg-[#EEF4FC] px-3 py-1 text-xs font-semibold text-[#2B63B8]">
                  {`${homeTodayKst.slice(0, 4)}년 ${Number(homeTodayKst.slice(5, 7))}월 기준 · 매일 아침 갱신`}
                </p>
                <h1
                  id="main-page-heading"
                  className="mt-3 text-3xl font-extrabold tracking-tight text-[#1E334A] [text-wrap:balance] sm:text-[40px] sm:leading-[1.22] break-keep"
                >
                  놓치면 손해 보는 제도 일정과, 내 돈 계산을 한곳에
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
                  오늘 챙겨야 할 제도 마감과 생활 계산기를 한 화면에서 확인하세요.
                </p>
              </div>

              {/* 가장 급한 마감 카드 */}
              {homeNextDeadline ? (
                <div className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6">
                  <div className="flex items-center gap-4 sm:gap-6">
                    <div className="flex shrink-0 flex-col items-center justify-center rounded-xl bg-[#EEF4FC] px-4 py-3 text-[#2B63B8] sm:px-5 sm:py-4">
                      <span className="text-3xl font-extrabold leading-none tabular-nums sm:text-4xl">
                        {formatDDayLabel(homeNextDeadline.daysLeft)}
                      </span>
                      <span className="mt-1 text-[11px] font-semibold text-[#64748B]">가장 급한 마감</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#2B63B8]">
                        {homeNextDeadline.item.category} · {homeNextDeadline.item.status}
                      </p>
                      <p className="mt-1 text-base font-extrabold text-[#1E334A] sm:text-lg break-keep">
                        {homeNextDeadline.item.title}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#475569] sm:text-sm break-keep">
                        {homeNextDeadline.item.displayDate}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3.5">
                    <a
                      href={toTrailingSlashPath(homeNextDeadline.item.detailPath)}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(homeNextDeadline.item.detailPath);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8] hover:underline sm:text-sm"
                    >
                      <span>자세히 보기</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href="/calendar/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate('/calendar');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1E334A] hover:text-[#2B63B8] hover:underline sm:text-sm"
                    >
                      <span>전체 일정 보기</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6">
                  <p className="text-sm font-semibold text-[#1E334A]">지금은 예정된 마감이 없습니다.</p>
                  <a
                    href="/calendar/"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/calendar');
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#2B63B8] hover:underline sm:text-sm"
                  >
                    <span>전체 일정 보기</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}

              {/* 오늘의 숫자 칩 3개 */}
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <a href="/minimum-wage/" onClick={(e) => { e.preventDefault(); handleNavigate('/minimum-wage'); }} className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 transition-colors hover:border-[#3975C6] hover:bg-[#F8FAFC]">
                  <span className="text-xs font-semibold text-[#64748B]">2027 최저임금 시급</span>
                  <span className="text-sm font-extrabold tabular-nums text-[#1E334A]">10,700원</span>
                </a>
                <a href="/social-insurance/" onClick={(e) => { e.preventDefault(); handleNavigate('/social-insurance'); }} className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 transition-colors hover:border-[#3975C6] hover:bg-[#F8FAFC]">
                  <span className="text-xs font-semibold text-[#64748B]">국민연금 근로자 · 4대보험 계산</span>
                  <span className="text-sm font-extrabold tabular-nums text-[#1E334A]">5.0%</span>
                </a>
                <a href="/salary-after-tax/" onClick={(e) => { e.preventDefault(); handleNavigate('/salary-after-tax'); }} className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 transition-colors hover:border-[#3975C6] hover:bg-[#F8FAFC]">
                  <span className="text-xs font-semibold text-[#64748B]">연봉 4,800만 원 월 실수령</span>
                  <span className="text-sm font-extrabold tabular-nums text-[#1E334A]">3,433,370원</span>
                </a>
              </div>

              {/* 세 길 카드 3개 */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <a href="/calendar/" onClick={(e) => { e.preventDefault(); handleNavigate('/calendar'); }} className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#3975C6] hover:bg-[#F8FAFC] sm:p-5">
                  <div>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#D5E4F7] bg-[#EEF4FC] text-[#2B63B8]">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="mt-3 text-sm font-extrabold text-[#1E334A] sm:text-base">오늘 마감 보기</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">다음 7일 안에 마감하는 제도 일정</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#2B63B8] group-hover:underline">
                    <span>바로 가기</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </a>
                <a href="/salary-after-tax/" onClick={(e) => { e.preventDefault(); handleNavigate('/salary-after-tax'); }} className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#3975C6] hover:bg-[#F8FAFC] sm:p-5">
                  <div>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#D5E4F7] bg-[#EEF4FC] text-[#2B63B8]">
                      <Calculator className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="mt-3 text-sm font-extrabold text-[#1E334A] sm:text-base">내 월급·세금 계산</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">4대보험·소득세 반영 월 실수령액</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#2B63B8] group-hover:underline">
                    <span>바로 가기</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </a>
                <a href="/letter/" onClick={(e) => { e.preventDefault(); handleNavigate('/letter'); }} className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#3975C6] hover:bg-[#F8FAFC] sm:p-5">
                  <div>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#D5E4F7] bg-[#EEF4FC] text-[#2B63B8]">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="mt-3 text-sm font-extrabold text-[#1E334A] sm:text-base">2027 제도 변경 읽기</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">최저임금·4대보험 요율·연말정산 정리</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#2B63B8] group-hover:underline">
                    <span>바로 가기</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </a>
              </div>

              {/* 중앙 통합 검색 입력창 + 실시간 자동완성 */}
              <div ref={searchBoxRef} className="relative mt-6 text-left">
                <label htmlFor="infokit-global-search" className="sr-only">
                  계산기, 문서, 엑셀, 유틸리티 도구 검색
                </label>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const topMatch = homeSearchResults[0];
                    const topStudio = homeStudioSearchResults[0];
                    const topWorkspace = homeWorkspaceSearchResults[0];
                    const topShared = homeSharedSearchResults[0];
                    if (topStudio) {
                      setHomeSearchQuery('');
                      setSearchFocused(false);
                      handleNavigate(topStudio.path);
                    } else if (topMatch?.path) {
                      setHomeSearchQuery('');
                      setSearchFocused(false);
                      handleNavigate(topMatch.path);
                    } else if (topWorkspace) {
                      setHomeSearchQuery('');
                      setSearchFocused(false);
                      handleNavigate(topWorkspace.url);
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
                      placeholder="견적서, 4대보험, 엑셀 수식, PDF 병합, 월급 실수령액 검색"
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
                      className="absolute left-0 right-0 top-[56px] z-30 mt-2 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_12px_28px_-8px_rgba(30,51,74,0.14)]"
                    >
                      {homeStudioSearchResults.length > 0 ||
                      homeSearchResults.length > 0 ||
                      homeWorkspaceSearchResults.length > 0 ||
                      homeSharedSearchResults.length > 0 ? (
                        <div className="max-h-96 overflow-y-auto">
                          {homeStudioSearchResults.length > 0 && (
                            <div>
                              <p className="border-b border-[#E2E8F0] bg-[#EFF6FF] px-4 py-1.5 text-xs font-bold text-[#1D4ED8]">
                                전문 작업실 (PDF·문서 · 사진)
                              </p>
                              <ul className="divide-y divide-[#F1F5F9]">
                                {homeStudioSearchResults.map((entry) => {
                                  const isPhoto = entry.studio === 'photo';
                                  return (
                                    <li key={entry.id}>
                                      <a
                                        href={toTrailingSlashPath(entry.path)}
                                        onClick={(e) => {
                                          e.preventDefault();
                                          setHomeSearchQuery('');
                                          setSearchFocused(false);
                                          handleNavigate(entry.path);
                                        }}
                                        className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#F8FAFC]"
                                      >
                                        <div className="flex min-w-0 items-center gap-3">
                                          <span
                                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                                              isPhoto
                                                ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
                                                : 'border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]'
                                            }`}
                                          >
                                            {isPhoto ? (
                                              <ImageIcon className="h-4 w-4" aria-hidden="true" />
                                            ) : (
                                              <FileText className="h-4 w-4" aria-hidden="true" />
                                            )}
                                          </span>
                                          <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                              <span className="text-sm font-bold text-[#1E334A]">
                                                {entry.name}
                                              </span>
                                              <span
                                                className={`text-xs font-semibold ${
                                                  isPhoto ? 'text-[#0F766E]' : 'text-[#2563EB]'
                                                }`}
                                              >
                                                {entry.badge}
                                              </span>
                                            </div>
                                            <p className="mt-0.5 truncate text-xs text-[#64748B]">
                                              {entry.desc}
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
                          {homeWorkspaceSearchResults.length > 0 && (
                            <div>
                              <p className="border-b border-[#E2E8F0] bg-[#ECF6FC]/70 px-4 py-1.5 text-xs font-bold text-[#1D6A96]">
                                업무 문서 · 엑셀 · 생산성 도구
                              </p>
                              <ul className="divide-y divide-[#F1F5F9]">
                                {homeWorkspaceSearchResults.map((entry) => {
                                  const loc = getLocalizedPlatformTool(entry, 'ko-KR');
                                  const isExcel = entry.source === 'excel';
                                  const isProd = entry.source === 'productivity-suite';
                                  return (
                                    <li key={entry.id}>
                                      <a
                                        href={toTrailingSlashPath(entry.url)}
                                        onClick={(e) => {
                                          e.preventDefault();
                                          setHomeSearchQuery('');
                                          setSearchFocused(false);
                                          handleNavigate(entry.url);
                                        }}
                                        className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#F8FAFC]"
                                      >
                                        <div className="flex min-w-0 items-center gap-3">
                                          <span
                                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                                              isProd
                                                ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
                                                : isExcel
                                                  ? 'border-[#CBE9DC] bg-[#EAF6F1] text-[#247A59]'
                                                  : 'border-[#DED4F5] bg-[#F0ECFB] text-[#664FB2]'
                                            }`}
                                          >
                                            {isProd ? (
                                              <CheckSquare className="h-4 w-4" aria-hidden="true" />
                                            ) : isExcel ? (
                                              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                                            ) : (
                                              <FileText className="h-4 w-4" aria-hidden="true" />
                                            )}
                                          </span>
                                          <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                              <span className="text-sm font-bold text-[#1E334A]">
                                                {loc.name}
                                              </span>
                                              <span
                                                className={`text-xs font-semibold ${
                                                  isProd
                                                    ? 'text-[#0F766E]'
                                                    : isExcel
                                                      ? 'text-[#247A59]'
                                                      : 'text-[#664FB2]'
                                                }`}
                                              >
                                                {isProd ? '생산성' : isExcel ? '엑셀·데이터' : '문서·서식'}
                                              </span>
                                            </div>
                                            <p className="mt-0.5 truncate text-xs text-[#64748B]">
                                              {loc.description}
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
                          {homeSearchResults.length > 0 && (
                            <div>
                              <p className="border-y border-[#F1F5F9] bg-[#F8FAFC] px-4 py-1.5 text-xs font-bold text-[#475569]">
                                {krSharedCopy.regionalSearchHeading}
                              </p>
                              <ul className="divide-y divide-[#F1F5F9]">
                                {homeSearchResults.map((tool) => {
                                  const theme = CATEGORY_COLOR_THEME[tool.categoryId];
                                  return (
                                    <li key={tool.id}>
                                      <a
                                        href={toTrailingSlashPath(tool.path ?? '/tools')}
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
                              <p className="border-y border-[#E2E8F0] bg-[#EEF4FC]/70 px-4 py-1.5 text-xs font-bold text-[#2B63B8]">
                                {krSharedCopy.globalSearchHeading}
                              </p>
                              <ul className="divide-y divide-[#F1F5F9]">
                                {homeSharedSearchResults.map(({tool, name, shortDesc}) => (
                                  <li key={tool.id}>
                                    <a
                                      href={toTrailingSlashPath(tool.path)}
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
                            전체 {availableToolsCount}종 계산기·도구 목록에서 찾아보기
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>

            {/* ① 카테고리별 대표 도구 */}
            <section id="home-categories" aria-labelledby="home-categories-heading" className="scroll-mt-24">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <h2
                    id="home-categories-heading"
                    className="text-lg font-bold text-[#1E334A] sm:text-xl"
                  >
                    카테고리별 대표 도구
                  </h2>
                  <span className="text-xs text-[#64748B] tabular-nums">
                    고유 도구 {uniqueKrToolCount}종 · 일부 도구는 관련 카테고리에 함께 표시됩니다
                  </span>
                </div>
                <a
                  href="/tools/"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/tools');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8] hover:underline whitespace-nowrap shrink-0 sm:text-sm"
                >
                  <span>전체 도구 보기</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {main6Categories.map((cat) => {
                  const Icon = MAIN_CATEGORY_ICONS[cat.icon] ?? Layers;
                  const accent = HOME_CATEGORY_ACCENTS[cat.id] ?? {
                    bg: cat.accentBg,
                    border: cat.accentBorder,
                    text: cat.accentText,
                    hoverText: 'hover:text-[#2B63B8]',
                    hoverBg: 'hover:bg-[#F8FAFC]',
                    dot: 'bg-[#64748B]',
                  };
                  const reps = HOME_CATEGORY_REPRESENTATIVES[cat.id] ?? [];
                  return (
                    <article
                      key={cat.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-shadow duration-150 hover:shadow-[0_10px_24px_-12px_rgba(30,51,74,0.10)] sm:p-6"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-3">
                            <span
                              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${accent.border} ${accent.bg} ${accent.text}`}
                            >
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-base font-bold text-[#1E334A] sm:text-lg">
                                <a
                                  href={toTrailingSlashPath(cat.path)}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleNavigate(cat.path);
                                  }}
                                  className={`transition-colors ${accent.hoverText}`}
                                >
                                  {cat.label}
                                </a>
                              </h3>
                              <p className="mt-0.5 line-clamp-1 text-xs text-[#64748B] sm:text-sm">
                                {cat.shortDesc}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 pt-0.5 text-xs font-medium text-[#64748B] tabular-nums">
                            {cat.liveCount}개
                          </span>
                        </div>

                        {reps.length > 0 && (
                          <ul className="mt-4 grid grid-cols-1 gap-1.5 border-t border-[#F1F5F9] pt-3.5 sm:grid-cols-2">
                            {reps.map((tool) => (
                              <li key={`${cat.id}-${tool.path}`}>
                                <a
                                  href={toTrailingSlashPath(tool.path)}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleNavigate(tool.path);
                                  }}
                                  className={`group flex min-h-[40px] items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#334155] transition-colors sm:text-[13px] ${accent.hoverBg} ${accent.hoverText} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B63B8]/40`}
                                >
                                  <span className="flex min-w-0 items-center gap-2">
                                    <span
                                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${accent.dot} opacity-70`}
                                      aria-hidden="true"
                                    />
                                    <span className="truncate">{tool.label}</span>
                                  </span>
                                  <ArrowRight
                                    className="h-3.5 w-3.5 shrink-0 text-[#CBD5E1] transition-transform group-hover:translate-x-0.5 group-hover:text-current"
                                    aria-hidden="true"
                                  />
                                </a>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-end border-t border-[#F1F5F9] pt-3">
                        <a
                          href={toTrailingSlashPath(cat.path)}
                          onClick={(e) => {
                            e.preventDefault();
                            handleNavigate(cat.path);
                          }}
                          className={`inline-flex min-h-[34px] items-center gap-1 text-xs font-bold ${accent.text} hover:underline sm:text-sm`}
                        >
                          <span>전체 보기</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* ② 인기 계산기 */}
            <section
              id="home-popular-calculators"
              aria-labelledby="home-popular-heading"
              className="scroll-mt-24"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <h2
                    id="home-popular-heading"
                    className="text-lg font-bold text-[#1E334A] sm:text-xl"
                  >
                    인기 계산기
                  </h2>
                  <span className="text-xs text-[#64748B]">
                    {`분야별 핵심 계산기 ${HOME_POPULAR_CALCULATOR_GROUPS.reduce((total, group) => total + group.items.length, 0)}종 바로가기`}
                  </span>
                </div>
                <a
                  href="/sitemap/"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/sitemap');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8] hover:underline whitespace-nowrap shrink-0 sm:text-sm"
                >
                  <span>전체 사이트맵</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {HOME_POPULAR_CALCULATOR_GROUPS.map((group) => (
                  <div key={group.title}>
                    <h3 className={`text-xs font-bold ${group.accent}`}>
                      {group.title}
                    </h3>
                    <ul className="mt-2 grid grid-cols-1 gap-1.5">
                      {group.items.map((item) => (
                        <li key={item.path}>
                          <a
                            href={toTrailingSlashPath(item.path)}
                            onClick={(e) => {
                              e.preventDefault();
                              handleNavigate(item.path);
                            }}
                            className="group flex min-h-[38px] items-center justify-between gap-2 rounded-lg border border-[#F1F5F9] bg-[#F8FAFC]/80 px-3 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:border-[#CBD5E1] hover:bg-white hover:text-[#2B63B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B63B8]/40 sm:text-[13px]"
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span
                                className={`h-1.5 w-1.5 shrink-0 rounded-full ${group.dot} opacity-70`}
                                aria-hidden="true"
                              />
                              <span className="truncate">{item.label}</span>
                            </span>
                            <ArrowRight
                              className="h-3.5 w-3.5 shrink-0 text-[#CBD5E1] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2B63B8]"
                              aria-hidden="true"
                            />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* ③ 전문 작업실 (PDF·문서 작업실 / 사진 작업실) */}
            <section
              id="home-studios"
              aria-labelledby="home-studios-heading"
              className="scroll-mt-24"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
                <h2
                  id="home-studios-heading"
                  className="text-lg font-bold text-[#1E334A] sm:text-xl"
                >
                  전문 작업실
                </h2>
                <span className="text-xs text-[#64748B]">
                  서버 업로드 없음 · 브라우저 로컬 처리
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {SPECIALIZED_STUDIOS.map((studio) => {
                  const StudioIcon =
                    studio.id === 'photo-studio'
                      ? ImageIcon
                      : studio.id === 'file-organizer'
                        ? FolderArchive
                        : FileText;
                  return (
                    <a
                      key={studio.id}
                      href={toTrailingSlashPath(studio.path)}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(studio.path);
                      }}
                      className={`group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 transition-all duration-150 hover:shadow-[0_12px_28px_-14px_rgba(30,51,74,0.16)] ${studio.hoverBorder} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span
                              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${studio.accentBorder} ${studio.accentBg} ${studio.accentText}`}
                            >
                              <StudioIcon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div>
                              <span
                                className={`inline-block rounded-md px-2 py-0.5 text-xs font-bold ${studio.badgeBg}`}
                              >
                                {studio.badgeText}
                              </span>
                              <h3 className="mt-1 text-lg font-extrabold text-[#1E334A]">
                                {studio.title}
                              </h3>
                            </div>
                          </div>
                          <ArrowRight
                            className={`h-5 w-5 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-1 ${studio.accentText}`}
                            aria-hidden="true"
                          />
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                          {studio.shortDesc}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#F1F5F9] pt-3.5">
                          {studio.features.map((feat) => (
                            <span
                              key={feat}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#334155]"
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${studio.dotColor}`}
                                aria-hidden="true"
                              />
                              {feat}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-end">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold ${studio.accentText} group-hover:underline sm:text-sm`}
                        >
                          <span>{studio.title} 열기</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>

            {/* ④ 추천 도구 */}
            <section aria-labelledby="home-recommended-heading" className="scroll-mt-24">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
                <h2
                  id="home-recommended-heading"
                  className="text-lg font-bold text-[#1E334A] sm:text-xl"
                >
                  추천 도구
                </h2>
                <span className="text-xs text-[#64748B]">자주 찾는 실무·생활 핵심 도구</span>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {HOME_RECOMMENDED_TOOLS.map((tool) => (
                  <a
                    key={tool.path}
                    href={toTrailingSlashPath(tool.path)}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate(tool.path);
                    }}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3.5 transition-colors hover:border-[#3975C6] hover:bg-[#F8FAFC]"
                  >
                    <div className="min-w-0">
                      <p className={`text-xs font-semibold ${tool.accent}`}>
                        {tool.categoryLabel}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-bold text-[#1E334A] group-hover:text-[#2B63B8]">
                        {tool.label}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#64748B]">{tool.desc}</p>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#CBD5E1] transition-transform group-hover:translate-x-0.5 group-hover:text-[#3975C6]"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </section>

            {/* ④ 즐겨찾기 */}
            <section
              id="home-saved"
              aria-labelledby="home-favorites-heading"
              className="scroll-mt-24 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#F1F5F9] pb-3">
                <h2
                  id="home-favorites-heading"
                  className="flex items-center gap-1.5 text-base font-bold text-[#1E334A] sm:text-lg"
                >
                  <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  <span>즐겨찾기</span>
                  <span className="text-xs font-medium text-[#64748B] tabular-nums">
                    ({homeFavoriteTools.length})
                  </span>
                </h2>
                <a
                  href="/tools/"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('/tools');
                  }}
                  className="text-xs font-semibold text-[#2B63B8] hover:underline"
                >
                  전체 도구에서 관리 &rarr;
                </a>
              </div>

              {homeFavoriteTools.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {homeFavoriteTools.map((tool) => (
                    <div
                      key={tool.key}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 transition-colors hover:border-[#CBD5E1] hover:bg-white"
                    >
                      <a
                        href={tool.path ? toTrailingSlashPath(tool.path) : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          if (tool.path) handleNavigate(tool.path);
                        }}
                        className="min-w-0 flex-1 truncate text-sm font-semibold text-[#1E334A] hover:text-[#2B63B8]"
                      >
                        {tool.name}
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          if (tool.isProd) {
                            setProdFavoriteSlugs(toggleProdFavorite(tool.id));
                          } else {
                            handleToggleFavorite(tool.id);
                          }
                        }}
                        aria-label={`${tool.name} 즐겨찾기 해제`}
                        title="즐겨찾기 해제"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3.5">
                  <p className="text-xs leading-relaxed text-[#64748B] sm:text-sm">
                    아직 즐겨찾기한 도구가 없습니다. 도구 화면에서 별(★) 버튼을 누르면 여기에 저장됩니다.
                  </p>
                  <a
                    href="/tools/"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/tools');
                    }}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E334A] hover:border-[#2B63B8] hover:text-[#2B63B8]"
                  >
                    <span>도구 찾아보기</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              )}
            </section>

            {/* ④ 최근 사용 도구 */}
            <section
              aria-labelledby="home-recent-heading"
              className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#F1F5F9] pb-3">
                <h2
                  id="home-recent-heading"
                  className="flex items-center gap-1.5 text-base font-bold text-[#1E334A] sm:text-lg"
                >
                  <Clock className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                  <span>최근 사용 도구</span>
                  <span className="text-xs font-medium text-[#64748B] tabular-nums">
                    ({homeRecentTools.length})
                  </span>
                </h2>
                {homeRecentTools.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      handleClearRecent();
                      clearProdRecent();
                      setProdRecentEntries([]);
                    }}
                    className="text-xs font-medium text-[#64748B] hover:text-[#1E334A] hover:underline"
                  >
                    기록 비우기
                  </button>
                )}
              </div>

              {homeRecentTools.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {homeRecentTools.map((tool) => (
                    <div
                      key={tool.key}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 transition-colors hover:border-[#CBD5E1] hover:bg-white"
                    >
                      <a
                        href={tool.path ? toTrailingSlashPath(tool.path) : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          if (tool.path) handleNavigate(tool.path);
                        }}
                        className="min-w-0 flex-1 truncate text-sm font-semibold text-[#1E334A] hover:text-[#2B63B8]"
                      >
                        {tool.name}
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          if (tool.isProd) {
                            setProdRecentEntries(removeProdRecent(tool.id));
                          } else {
                            handleRemoveRecent(tool.id);
                          }
                        }}
                        aria-label={`${tool.name} 최근 기록 삭제`}
                        title="기록 삭제"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#E2E8F0] hover:text-[#1E334A]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3.5 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                  최근에 열어 본 계산기와 도구가 이 브라우저에 자동으로 기록됩니다.
                </p>
              )}
            </section>

            {/* ⑤ 글로벌 유틸리티 (한국어 우선 운영 모드에서는 메인 화면 임시 비노출) */}
            {!KOREAN_FIRST_MODE && (
              <GlobalSharedSections
                country="kr"
                locale="ko-KR"
                onNavigate={handleNavigate}
              />
            )}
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
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      saveCountryPreference('kr', 'ko-KR');
                      handleNavigate('/');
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
                  const href = code === 'kr' ? '/' : item.homePath;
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
                          className={`text-xs hover:text-[#1E334A] hover:underline ${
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
                    href="/tools/"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/tools');
                    }}
                    className="hover:text-[#1E334A] hover:underline whitespace-nowrap"
                  >
                    전체 도구
                  </a>
                  <a
                    href="/guide/"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/guide');
                    }}
                    className="hover:text-[#1E334A] hover:underline whitespace-nowrap"
                  >
                    생활정보 가이드
                  </a>
                  <a
                    href="/letter/"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/letter');
                    }}
                    className="hover:text-[#1E334A] hover:underline whitespace-nowrap"
                  >
                    인포킷 레터
                  </a>
                  <a
                    href="/calendar/"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('/calendar');
                    }}
                    className="hover:text-[#1E334A] hover:underline whitespace-nowrap"
                  >
                    제도 일정 캘린더
                  </a>
                  <a
                    href="/faq/"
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
                      href={toTrailingSlashPath(page.path)}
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
                    href="/sitemap/"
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

              {!KOREAN_FIRST_MODE && (
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#F1F5F9] pt-4 text-xs text-[#64748B]">
                  <span className="font-semibold text-[#475569]">국가별 서비스</span>
                  {GLOBAL_COUNTRY_ORDER.map((code) => {
                    const item = GLOBAL_COUNTRIES[code];
                    const href = code === 'kr' ? '/' : item.homePath;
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
                            className="text-xs text-[#64748B] hover:text-[#1E334A] hover:underline"
                          >
                            (FR)
                          </a>
                        )}
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="mt-5 border-t border-[#E2E8F0] pt-5 text-xs text-[#64748B]">
                <p>
                  본 계산 결과는 일반적인 법령 및 공시 기준을 바탕으로 산출한 참고용 예상치이며, 실제 계약·신고·심사 시에는 관계 기관 또는 전문가의 공식 안내를 함께 확인해 주세요.
                </p>
                <p className="mt-2 text-[#475569]">© 2027 infokit · 인포킷. All rights reserved.</p>
              </div>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}
