import {useEffect, useRef, useState} from 'react';
import {
  ArrowRight,
  Calculator,
  CheckSquare,
  ChevronDown,
  Clock,
  FileSpreadsheet,
  FileText,
  FolderArchive,
  Image as ImageIcon,
  Layers,
  Menu,
  Search,
  Star,
  X,
} from 'lucide-react';
import {
  getCountryHomePath,
  getGlobalInfoPath,
  type GlobalCountryCode,
  type GlobalLocaleCode,
} from '../config/globalCountries';
import {getUiDictionary} from '../config/globalTranslations';
import {
  UNIFIED_CATEGORY_ORDER,
  getGlobalHomeI18n,
  type UnifiedPlatformCatId,
} from '../config/globalHomeI18n';
import {HUB_CATEGORY_REQUEST_KEY} from '../config/sharedToolsI18n';
import {getMain6Categories, type PlatformIconKey} from '../config/platformRegistry';
import {SPECIALIZED_STUDIOS} from '../config/studiosConfig';
import {saveCountryPreference} from '../utils/geoDetection';
import {
  getCountryForRoute,
  getLocaleForRoute,
  toTrailingSlashPath,
  type AppRoute,
} from '../config/routes';
import {CountrySwitcher} from './CountrySwitcher';

interface SiteHeaderProps {
  currentRoute: AppRoute;
  onNavigate: (path: string) => void;
}

const CATEGORY_ICON_MAP: Partial<Record<PlatformIconKey, typeof Calculator>> = {
  calculator: Calculator,
  sheet: FileSpreadsheet,
  'file-text': FileText,
  layers: Layers,
  'check-square': CheckSquare,
};

const UNIFIED_ICON_MAP: Record<
  UnifiedPlatformCatId,
  {Icon: typeof Calculator; bg: string; border: string; text: string}
> = {
  calculators: {
    Icon: Calculator,
    bg: 'bg-[#EEF4FC]',
    border: 'border-[#D5E4F7]',
    text: 'text-[#2B63B8]',
  },
  excel: {
    Icon: FileSpreadsheet,
    bg: 'bg-[#EAF6F1]',
    border: 'border-[#CBE9DC]',
    text: 'text-[#247A59]',
  },
  docs: {
    Icon: FileText,
    bg: 'bg-[#F0ECFB]',
    border: 'border-[#DED4F5]',
    text: 'text-[#664FB2]',
  },
  'pdf-files': {
    Icon: Layers,
    bg: 'bg-[#EFF6FF]',
    border: 'border-[#BFDBFE]',
    text: 'text-[#1D4ED8]',
  },
  'life-tools': {
    Icon: Clock,
    bg: 'bg-[#ECF6FC]',
    border: 'border-[#CBE6F6]',
    text: 'text-[#1D6A96]',
  },
  productivity: {
    Icon: CheckSquare,
    bg: 'bg-[#FEF3C7]/60',
    border: 'border-[#FDE68A]',
    text: 'text-[#B45309]',
  },
};

const STUDIO_ICON_MAP = {
  'file-studio': FileText,
  'photo-studio': ImageIcon,
  'file-organizer': FolderArchive,
} as const;

const STUDIO_COLOR_MAP = {
  'file-studio': {
    accentBg: 'bg-[#EFF6FF]',
    accentBorder: 'border-[#BFDBFE]',
    accentText: 'text-[#2563EB]',
    hoverBorder: 'hover:border-[#3975C6]',
  },
  'photo-studio': {
    accentBg: 'bg-[#F0FDFA]',
    accentBorder: 'border-[#99F6E4]',
    accentText: 'text-[#0F766E]',
    hoverBorder: 'hover:border-[#0D9488]',
  },
  'file-organizer': {
    accentBg: 'bg-[#EEF2FF]',
    accentBorder: 'border-[#C7D2FE]',
    accentText: 'text-[#4338CA]',
    hoverBorder: 'hover:border-[#4F46E5]',
  },
} as const;

export function SiteHeader({currentRoute, onNavigate}: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [mobileCatsExpanded, setMobileCatsExpanded] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const catTriggerRef = useRef<HTMLButtonElement>(null);

  const activeCountry: GlobalCountryCode = getCountryForRoute(currentRoute);
  const activeLocale: GlobalLocaleCode = getLocaleForRoute(currentRoute);
  const isRegional = activeCountry !== 'kr';
  const dict = getUiDictionary(activeCountry, activeLocale);
  const homePack = getGlobalHomeI18n(activeLocale);

  const brandHref = isRegional
    ? getCountryHomePath(activeCountry, activeLocale)
    : '/';

  const main6Categories = !isRegional ? getMain6Categories('kr', 'ko-KR') : [];

  const isToolsActive = isRegional
    ? currentRoute.type === 'global-common-hub'
    : currentRoute.type === 'category' && currentRoute.categoryId === 'all';
  const isCategoryOrStudioActive =
    (currentRoute.type === 'category' && currentRoute.categoryId !== 'all') ||
    currentRoute.type === 'calculator' ||
    currentRoute.type === 'platform-category' ||
    currentRoute.type === 'excel-tool' ||
    currentRoute.type === 'docs-tool' ||
    currentRoute.type === 'file-studio-hub' ||
    currentRoute.type === 'file-studio-tool' ||
    currentRoute.type === 'photo-studio-hub' ||
    currentRoute.type === 'photo-studio-tool' ||
    currentRoute.type === 'global-tool';

  // Close desktop category mega menu on outside click or Escape key
  useEffect(() => {
    if (!categoryMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setCategoryMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCategoryMenuOpen(false);
        catTriggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [categoryMenuOpen]);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    setCategoryMenuOpen(false);
    onNavigate(path);
  };

  const handleSearchClick = () => {
    setMobileMenuOpen(false);
    setCategoryMenuOpen(false);
    if (isRegional) {
      if (currentRoute.type === 'global-home') {
        const input = document.getElementById(`global-search-${activeCountry}-${activeLocale}`);
        if (input) {
          input.scrollIntoView({behavior: 'smooth', block: 'center'});
          window.setTimeout(() => input.focus(), 180);
          return;
        }
      }
      saveCountryPreference(activeCountry, activeLocale);
      onNavigate('/global/');
      return;
    }
    if (currentRoute.type === 'home') {
      const input = document.getElementById('infokit-global-search');
      if (input) {
        input.scrollIntoView({behavior: 'smooth', block: 'center'});
        window.setTimeout(() => input.focus(), 180);
        return;
      }
    }
    onNavigate('/tools');
  };

  const handleRegionalCategoryClick = (catId: UnifiedPlatformCatId) => {
    setMobileMenuOpen(false);
    setCategoryMenuOpen(false);
    const cat = homePack.categories[catId];
    if (cat.target === 'local') {
      handleNavClick(`${brandHref}#global-calculators`);
      return;
    }
    saveCountryPreference(activeCountry, activeLocale);
    try {
      window.sessionStorage.setItem(HUB_CATEGORY_REQUEST_KEY, cat.target);
    } catch {
      // ignore
    }
    onNavigate('/global/');
  };

  const regionalAboutPath =
    activeCountry !== 'kr'
      ? getGlobalInfoPath(activeCountry, 'about', activeLocale)
      : '/about';
  const regionalContactPath =
    activeCountry !== 'kr'
      ? getGlobalInfoPath(activeCountry, 'contact', activeLocale)
      : '/contact';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a
          href={brandHref}
          onClick={(e) => {
            e.preventDefault();
            handleNavClick(brandHref);
          }}
          aria-label={
            isRegional
              ? `infokit ${dict.brandSubtitle} ${dict.nav.home}`
              : '인포킷(infokit) 홈으로 이동'
          }
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg py-1 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40"
        >
          <img
            src="/favicon.svg"
            alt={isRegional ? `infokit ${dict.brandSubtitle}` : '인포킷(infokit) 로고'}
            width={30}
            height={30}
            className="h-[30px] w-[30px] shrink-0 rounded-lg"
          />
          <span className="flex items-baseline gap-1.5 leading-none">
            <span className="text-[18px] font-extrabold tracking-tight text-[#1E334A]">
              infokit
            </span>
            <span className="text-xs font-bold text-[#4A647A] sm:text-[13px]">
              {isRegional ? dict.brandSubtitle : '인포킷'}
            </span>
          </span>
        </a>

        <div className="flex items-center gap-2 md:gap-4 lg:gap-5">
          {/* Desktop Navigation (Unified Architecture for KR & all 12 Regional Locales) */}
          <nav
            aria-label={dict.nav.mainMenuLabel}
            className="hidden items-center gap-4 md:flex lg:gap-6"
          >
            <a
              href={isRegional ? '/global/' : '/tools/'}
              onClick={(e) => {
                e.preventDefault();
                if (isRegional) {
                  saveCountryPreference(activeCountry, activeLocale);
                  handleNavClick('/global/');
                } else {
                  handleNavClick('/tools');
                }
              }}
              aria-current={isToolsActive ? 'page' : undefined}
              className={`relative shrink-0 whitespace-nowrap rounded py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40 ${
                isToolsActive
                  ? 'font-bold text-[#1E334A]'
                  : 'font-medium text-[#475569] hover:text-[#1E334A]'
              }`}
            >
              {isRegional ? homePack.header.allTools : '전체 도구'}
              {isToolsActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[2px] h-0.5 rounded-full bg-[#3975C6]"
                />
              )}
            </a>

            {/* Click-toggle Category & Specialized Studios Mega Menu */}
            <div ref={menuContainerRef} className="relative">
              <button
                ref={catTriggerRef}
                type="button"
                aria-expanded={categoryMenuOpen}
                aria-haspopup="true"
                aria-controls="header-category-mega-menu"
                onClick={() => setCategoryMenuOpen((prev) => !prev)}
                className={`relative inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40 ${
                  isCategoryOrStudioActive || categoryMenuOpen
                    ? 'font-bold text-[#1E334A]'
                    : 'font-medium text-[#475569] hover:text-[#1E334A]'
                }`}
              >
                <span>{isRegional ? homePack.header.categories : '카테고리'}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    categoryMenuOpen ? 'rotate-180 text-[#3975C6]' : 'text-[#64748B]'
                  }`}
                  aria-hidden="true"
                />
                {isCategoryOrStudioActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[2px] h-0.5 rounded-full bg-[#3975C6]"
                  />
                )}
              </button>

              {categoryMenuOpen && (
                <div
                  id="header-category-mega-menu"
                  role="region"
                  aria-label={isRegional ? homePack.header.menuLabel : '카테고리 및 전문 작업실 메뉴'}
                  className="absolute right-0 top-[calc(100%+12px)] z-50 w-[min(700px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_18px_42px_-12px_rgba(30,51,74,0.2)] transition-all duration-150"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12">
                    {/* Left: 6 Core Categories */}
                    <div className="p-4 sm:col-span-7 sm:p-5">
                      <p className="mb-2.5 px-2 text-[11px] font-bold tracking-wide text-[#64748B]">
                        {isRegional ? homePack.header.coreCategoriesTitle : '주요 카테고리 (6대 분야)'}
                      </p>
                      <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                        {isRegional
                          ? UNIFIED_CATEGORY_ORDER.map((catId) => {
                              const cat = homePack.categories[catId];
                              const theme = UNIFIED_ICON_MAP[catId];
                              const Icon = theme.Icon;
                              return (
                                <li key={catId}>
                                  <button
                                    type="button"
                                    onClick={() => handleRegionalCategoryClick(catId)}
                                    className="group flex w-full items-start gap-2.5 rounded-xl p-2.5 text-left transition-colors hover:bg-[#F1F5F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40"
                                  >
                                    <span
                                      className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${theme.border} ${theme.bg} ${theme.text}`}
                                    >
                                      <Icon className="h-4 w-4" aria-hidden="true" />
                                    </span>
                                    <span className="min-w-0">
                                      <span className="block break-words text-xs font-bold text-[#1E334A] group-hover:text-[#2B63B8]">
                                        {cat.label}
                                      </span>
                                      <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-[#64748B]">
                                        {cat.shortDesc}
                                      </span>
                                    </span>
                                  </button>
                                </li>
                              );
                            })
                          : main6Categories.map((cat) => {
                              const Icon = CATEGORY_ICON_MAP[cat.icon] ?? Layers;
                              return (
                                <li key={cat.id}>
                                  <a
                                    href={toTrailingSlashPath(cat.path)}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleNavClick(cat.path);
                                    }}
                                    className="group flex items-start gap-2.5 rounded-xl p-2.5 transition-colors hover:bg-[#F1F5F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40"
                                  >
                                    <span
                                      className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${cat.accentBorder} ${cat.accentBg} ${cat.accentText}`}
                                    >
                                      <Icon className="h-4 w-4" aria-hidden="true" />
                                    </span>
                                    <span className="min-w-0">
                                      <span className="block text-xs font-bold text-[#1E334A] group-hover:text-[#2B63B8]">
                                        {cat.label}
                                      </span>
                                      <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-[#64748B]">
                                        {cat.shortDesc}
                                      </span>
                                    </span>
                                  </a>
                                </li>
                              );
                            })}
                      </ul>
                    </div>

                    {/* Right: Distinct Specialized Studios Section */}
                    <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:col-span-5 sm:border-l sm:border-t-0 sm:p-5">
                      <p className="mb-2.5 text-[11px] font-bold tracking-wide text-[#1E334A]">
                        {isRegional ? homePack.header.studiosMenuTitle : '전문 작업실 (브라우저 로컬 처리)'}
                      </p>
                      <div className="space-y-2.5">
                        {isRegional
                          ? homePack.studios.map((studio) => {
                              const StudioIcon = STUDIO_ICON_MAP[studio.id];
                              const colors = STUDIO_COLOR_MAP[studio.id];
                              return (
                                <a
                                  key={studio.id}
                                  href={toTrailingSlashPath(studio.primaryPath)}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    saveCountryPreference(activeCountry, activeLocale);
                                    handleNavClick(studio.primaryPath);
                                  }}
                                  className={`group block rounded-xl border border-[#E2E8F0] bg-white p-3 transition-colors ${colors.hoverBorder} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40`}
                                >
                                  <div className="flex items-start gap-2.5">
                                    <span
                                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${colors.accentBorder} ${colors.accentBg} ${colors.accentText}`}
                                    >
                                      <StudioIcon className="h-4 w-4" aria-hidden="true" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="truncate text-xs font-extrabold text-[#1E334A] group-hover:text-[#2563EB]">
                                          {studio.title}
                                        </span>
                                        <ArrowRight
                                          className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1E334A]"
                                          aria-hidden="true"
                                        />
                                      </div>
                                      <p className="mt-0.5 text-[11px] leading-snug text-[#64748B]">
                                        {studio.menuDesc}
                                      </p>
                                    </div>
                                  </div>
                                </a>
                              );
                            })
                          : SPECIALIZED_STUDIOS.map((studio) => {
                              const StudioIcon = STUDIO_ICON_MAP[studio.id];
                              return (
                                <a
                                  key={studio.id}
                                  href={toTrailingSlashPath(studio.path)}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleNavClick(studio.path);
                                  }}
                                  className={`group block rounded-xl border border-[#E2E8F0] bg-white p-3 transition-colors ${studio.hoverBorder} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40`}
                                >
                                  <div className="flex items-start gap-2.5">
                                    <span
                                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${studio.accentBorder} ${studio.accentBg} ${studio.accentText}`}
                                    >
                                      <StudioIcon className="h-4 w-4" aria-hidden="true" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="text-xs font-extrabold text-[#1E334A] group-hover:text-[#2563EB]">
                                          {studio.title}
                                        </span>
                                        <ArrowRight
                                          className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1E334A]"
                                          aria-hidden="true"
                                        />
                                      </div>
                                      <p className="mt-0.5 text-[11px] leading-snug text-[#64748B]">
                                        {studio.menuDesc}
                                      </p>
                                    </div>
                                  </div>
                                </a>
                              );
                            })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSearchClick}
              aria-label={isRegional ? homePack.header.search : '도구 검색'}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#475569] transition-colors hover:border-[#CBD5E1] hover:bg-white hover:text-[#1E334A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isRegional ? homePack.header.search : '검색'}</span>
            </button>

            <a
              href={isRegional ? `${brandHref}#global-saved` : '/#home-saved'}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(isRegional ? `${brandHref}#global-saved` : '/#home-saved');
              }}
              aria-label={isRegional ? homePack.header.favorites : '즐겨찾기'}
              title={isRegional ? homePack.header.favorites : '즐겨찾기'}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded py-1 text-sm font-medium text-[#475569] transition-colors hover:text-[#1E334A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40"
            >
              <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              <span className="hidden lg:inline">
                {isRegional ? homePack.header.favorites : '즐겨찾기'}
              </span>
            </a>
          </nav>

          <CountrySwitcher
            activeCountry={activeCountry}
            activeLocale={activeLocale}
            onSelectCountry={(_code, _locale, targetPath) => handleNavClick(targetPath)}
          />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-main-menu"
            aria-label={mobileMenuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#1E334A] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-main-menu"
          aria-label={dict.nav.mobileMenuLabel}
          className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-[#E2E8F0] bg-white px-4 py-3 md:hidden"
        >
          <div className="mx-auto max-w-6xl space-y-4">
            {/* Specialized Studios (Prominent on Mobile) */}
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <p className="mb-2 px-1 text-[11px] font-bold text-[#475569]">
                {isRegional ? homePack.header.studiosMenuTitle : '전문 작업실'}
              </p>
              <div className="grid grid-cols-1 gap-2">
                {isRegional
                  ? homePack.studios.map((studio) => {
                      const StudioIcon = STUDIO_ICON_MAP[studio.id];
                      const colors = STUDIO_COLOR_MAP[studio.id];
                      return (
                        <a
                          key={studio.id}
                          href={toTrailingSlashPath(studio.primaryPath)}
                          onClick={(e) => {
                            e.preventDefault();
                            saveCountryPreference(activeCountry, activeLocale);
                            handleNavClick(studio.primaryPath);
                          }}
                          className="flex min-h-[48px] items-center gap-3 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 active:bg-[#F1F5F9]"
                        >
                          <span
                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${colors.accentBorder} ${colors.accentBg} ${colors.accentText}`}
                          >
                            <StudioIcon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold text-[#1E334A]">
                              {studio.title}
                            </span>
                            <span className="block truncate text-[11px] text-[#64748B]">
                              {studio.menuDesc}
                            </span>
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                        </a>
                      );
                    })
                  : SPECIALIZED_STUDIOS.map((studio) => {
                      const StudioIcon = STUDIO_ICON_MAP[studio.id];
                      return (
                        <a
                          key={studio.id}
                          href={toTrailingSlashPath(studio.path)}
                          onClick={(e) => {
                            e.preventDefault();
                            handleNavClick(studio.path);
                          }}
                          className="flex min-h-[48px] items-center gap-3 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 active:bg-[#F1F5F9]"
                        >
                          <span
                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${studio.accentBorder} ${studio.accentBg} ${studio.accentText}`}
                          >
                            <StudioIcon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold text-[#1E334A]">
                              {studio.title}
                            </span>
                            <span className="block truncate text-[11px] text-[#64748B]">
                              {studio.menuDesc}
                            </span>
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                        </a>
                      );
                    })}
              </div>
            </div>

            <ul className="divide-y divide-[#F1F5F9]">
              <li>
                <a
                  href={isRegional ? '/global/' : '/tools/'}
                  onClick={(e) => {
                    e.preventDefault();
                    if (isRegional) {
                      saveCountryPreference(activeCountry, activeLocale);
                      handleNavClick('/global/');
                    } else {
                      handleNavClick('/tools');
                    }
                  }}
                  className={`flex min-h-[44px] items-center px-2 py-2.5 text-sm ${
                    isToolsActive ? 'font-bold text-[#3975C6]' : 'font-medium text-[#273444]'
                  }`}
                >
                  {isRegional ? homePack.header.allTools : '전체 도구'}
                </a>
              </li>

              <li>
                <button
                  type="button"
                  aria-expanded={mobileCatsExpanded}
                  onClick={() => setMobileCatsExpanded((prev) => !prev)}
                  className="flex min-h-[44px] w-full items-center justify-between px-2 py-2.5 text-sm font-medium text-[#273444]"
                >
                  <span>{isRegional ? homePack.header.coreCategoriesTitle : '6대 카테고리'}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#64748B] transition-transform ${
                      mobileCatsExpanded ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {mobileCatsExpanded && (
                  <ul className="mb-2 space-y-1 pl-2">
                    {isRegional
                      ? UNIFIED_CATEGORY_ORDER.map((catId) => {
                          const cat = homePack.categories[catId];
                          const theme = UNIFIED_ICON_MAP[catId];
                          const Icon = theme.Icon;
                          return (
                            <li key={catId}>
                              <button
                                type="button"
                                onClick={() => handleRegionalCategoryClick(catId)}
                                className="flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-xs font-semibold text-[#334155] hover:bg-[#F1F5F9]"
                              >
                                <Icon className={`h-4 w-4 shrink-0 ${theme.text}`} aria-hidden="true" />
                                <span>{cat.label}</span>
                              </button>
                            </li>
                          );
                        })
                      : main6Categories.map((cat) => {
                          const Icon = CATEGORY_ICON_MAP[cat.icon] ?? Layers;
                          return (
                            <li key={cat.id}>
                              <a
                                href={toTrailingSlashPath(cat.path)}
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleNavClick(cat.path);
                                }}
                                className="flex min-h-[42px] items-center gap-2.5 rounded-lg px-2 py-2 text-xs font-semibold text-[#334155] hover:bg-[#F1F5F9]"
                              >
                                <Icon className={`h-4 w-4 shrink-0 ${cat.accentText}`} aria-hidden="true" />
                                <span>{cat.label}</span>
                              </a>
                            </li>
                          );
                        })}
                  </ul>
                )}
              </li>

              <li>
                <button
                  type="button"
                  onClick={handleSearchClick}
                  className="flex min-h-[44px] w-full items-center gap-2 px-2 py-2.5 text-sm font-medium text-[#273444]"
                >
                  <Search className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                  <span>{isRegional ? homePack.header.search : '도구 검색'}</span>
                </button>
              </li>

              <li>
                <a
                  href={isRegional ? `${brandHref}#global-saved` : '/#home-saved'}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(isRegional ? `${brandHref}#global-saved` : '/#home-saved');
                  }}
                  className="flex min-h-[44px] items-center gap-2 px-2 py-2.5 text-sm font-medium text-[#273444]"
                >
                  <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  <span>{isRegional ? homePack.header.favorites : '즐겨찾기'}</span>
                </a>
              </li>

              {isRegional ? (
                <>
                  <li>
                    <a
                      href={toTrailingSlashPath(regionalAboutPath)}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(regionalAboutPath);
                      }}
                      className="flex min-h-[44px] items-center px-2 py-2.5 text-sm font-medium text-[#64748B]"
                    >
                      {homePack.header.about}
                    </a>
                  </li>
                  <li>
                    <a
                      href={toTrailingSlashPath(regionalContactPath)}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(regionalContactPath);
                      }}
                      className="flex min-h-[44px] items-center px-2 py-2.5 text-sm font-medium text-[#64748B]"
                    >
                      {homePack.header.contact}
                    </a>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <a
                      href="/faq/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick('/faq');
                      }}
                      className="flex min-h-[44px] items-center px-2 py-2.5 text-sm font-medium text-[#64748B]"
                    >
                      자주 묻는 질문 (FAQ)
                    </a>
                  </li>
                  <li>
                    <a
                      href="/contact/"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick('/contact');
                      }}
                      className="flex min-h-[44px] items-center px-2 py-2.5 text-sm font-medium text-[#64748B]"
                    >
                      문의하기
                    </a>
                  </li>
                </>
              )}
            </ul>
          </div>

          <CountrySwitcher
            variant="mobile"
            activeCountry={activeCountry}
            activeLocale={activeLocale}
            onSelectCountry={(_code, _locale, targetPath) => handleNavClick(targetPath)}
          />
        </nav>
      )}
    </header>
  );
}
