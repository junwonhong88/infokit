import {useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowRight,
  Calculator,
  CheckSquare,
  Clock,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FolderArchive,
  Home,
  Image as ImageIcon,
  Layers,
  Percent,
  Search,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import {
  GLOBAL_COUNTRIES,
  GLOBAL_LOCALES,
  getCountryHomePath,
  resolveLocaleForCountry,
  type GlobalLocaleCode,
  type RegionalCountryCode,
} from '../config/globalCountries';
import {
  getGlobalToolsByCountry,
  type GlobalToolDefinition,
} from '../config/globalToolsCatalog';
import {type CommonToolDefinition} from '../config/commonToolsCatalog';
import {
  getUiDictionary,
  type GlobalToolCategoryKey,
} from '../config/globalTranslations';
import {
  HOME_EXCEL_DATA_SLUGS,
  HOME_LIFE_PRODUCTIVITY_SLUGS,
  UNIFIED_CATEGORY_ORDER,
  getGlobalHomeI18n,
  resolveLocalizedGlobalToolCard,
  type UnifiedPlatformCatId,
} from '../config/globalHomeI18n';
import {
  HUB_CATEGORY_REQUEST_KEY,
  getSharedSectionCopy,
  searchSharedTools,
} from '../config/sharedToolsI18n';
import {saveCountryPreference} from '../utils/geoDetection';
import {toTrailingSlashPath} from '../config/routes';
import {ClockWeatherWidget} from './ClockWeatherWidget';
import {GlobalSharedSections} from './GlobalSharedSections';
import {ENGLISH_COUNTRY_HOME_GUIDES} from '../config/globalCountryGuides';

interface GlobalHomePageProps {
  country: RegionalCountryCode;
  locale?: GlobalLocaleCode;
  onNavigate: (path: string) => void;
}

const CATEGORY_STYLE: Record<
  GlobalToolCategoryKey,
  {bg: string; border: string; text: string; Icon: typeof Calculator}
> = {
  'tax-salary': {
    bg: 'bg-[#F0ECFB]',
    border: 'border-[#DED4F5]',
    text: 'text-[#664FB2]',
    Icon: ShieldCheck,
  },
  'vat-sales': {
    bg: 'bg-[#ECF6FC]',
    border: 'border-[#CBE6F6]',
    text: 'text-[#1D6A96]',
    Icon: Percent,
  },
  'mortgage-loan': {
    bg: 'bg-[#EEF4FC]',
    border: 'border-[#D5E4F7]',
    text: 'text-[#2B63B8]',
    Icon: Home,
  },
  everyday: {
    bg: 'bg-[#EAF6F1]',
    border: 'border-[#CBE9DC]',
    text: 'text-[#247A59]',
    Icon: Calculator,
  },
};

const UNIFIED_CAT_STYLE: Record<
  UnifiedPlatformCatId,
  {bg: string; border: string; text: string; Icon: typeof Calculator}
> = {
  calculators: {
    bg: 'bg-[#EEF4FC]',
    border: 'border-[#D5E4F7]',
    text: 'text-[#2B63B8]',
    Icon: Calculator,
  },
  excel: {
    bg: 'bg-[#EAF6F1]',
    border: 'border-[#CBE9DC]',
    text: 'text-[#247A59]',
    Icon: FileSpreadsheet,
  },
  docs: {
    bg: 'bg-[#F0ECFB]',
    border: 'border-[#DED4F5]',
    text: 'text-[#664FB2]',
    Icon: FileText,
  },
  'pdf-files': {
    bg: 'bg-[#EFF6FF]',
    border: 'border-[#BFDBFE]',
    text: 'text-[#1D4ED8]',
    Icon: Layers,
  },
  'life-tools': {
    bg: 'bg-[#ECF6FC]',
    border: 'border-[#CBE6F6]',
    text: 'text-[#1D6A96]',
    Icon: Clock,
  },
  productivity: {
    bg: 'bg-[#FEF3C7]/60',
    border: 'border-[#FDE68A]',
    text: 'text-[#B45309]',
    Icon: CheckSquare,
  },
};

const STUDIO_THEME = {
  'file-studio': {
    accentBg: 'bg-[#EFF6FF]',
    accentBorder: 'border-[#BFDBFE]',
    accentText: 'text-[#2563EB]',
    hoverBorder: 'hover:border-[#3975C6]',
    badgeBg: 'bg-[#DBEAFE] text-[#1D4ED8]',
    dotColor: 'bg-[#3975C6]',
    Icon: FileText,
  },
  'photo-studio': {
    accentBg: 'bg-[#F0FDFA]',
    accentBorder: 'border-[#99F6E4]',
    accentText: 'text-[#0F766E]',
    hoverBorder: 'hover:border-[#0D9488]',
    badgeBg: 'bg-[#CCFBF1] text-[#0F766E]',
    dotColor: 'bg-[#0D9488]',
    Icon: ImageIcon,
  },
  'file-organizer': {
    accentBg: 'bg-[#EEF2FF]',
    accentBorder: 'border-[#C7D2FE]',
    accentText: 'text-[#4338CA]',
    hoverBorder: 'hover:border-[#4F46E5]',
    badgeBg: 'bg-[#E0E7FF] text-[#3730A3]',
    dotColor: 'bg-[#4F46E5]',
    Icon: FolderArchive,
  },
} as const;

const FAV_STORAGE_KEY = 'infokit_global_favs_v1';

function getRecentStorageKey(country: RegionalCountryCode): string {
  return `infokit_global_recent_${country}_v1`;
}

export function GlobalHomePage({
  country,
  locale,
  onNavigate,
}: GlobalHomePageProps) {
  const countryCfg = GLOBAL_COUNTRIES[country];
  const activeLocale = resolveLocaleForCountry(country, locale);
  const dict = getUiDictionary(country, activeLocale);
  const homePack = getGlobalHomeI18n(activeLocale);
  const commonCopy = getSharedSectionCopy(activeLocale);

  const tools = getGlobalToolsByCountry(country);
  const availableTools = tools.filter((t) => t.status === 'available');
  const plannedTools = tools.filter((t) => t.status === 'coming_soon');
  const countryGuide = activeLocale.startsWith('en-')
    ? ENGLISH_COUNTRY_HOME_GUIDES[country]
    : undefined;

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery('');
    setSearchFocused(false);
    try {
      const rawRecent = window.localStorage.getItem(getRecentStorageKey(country));
      if (rawRecent) {
        const parsed = JSON.parse(rawRecent) as unknown;
        if (Array.isArray(parsed)) {
          setRecentIds(parsed.filter((id): id is string => typeof id === 'string').slice(0, 6));
        } else {
          setRecentIds([]);
        }
      } else {
        setRecentIds([]);
      }
    } catch {
      setRecentIds([]);
    }

    try {
      const rawFavs = window.localStorage.getItem(FAV_STORAGE_KEY);
      if (rawFavs) {
        const parsed = JSON.parse(rawFavs) as unknown;
        if (Array.isArray(parsed)) {
          setFavoriteSlugs(parsed.filter((s): s is string => typeof s === 'string').slice(0, 8));
        }
      }
    } catch {
      // ignore storage issues
    }
  }, [country]);

  useEffect(() => {
    if (!searchFocused) return;
    const onOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [searchFocused]);

  const excelDataCards = useMemo(
    () =>
      HOME_EXCEL_DATA_SLUGS.map((slug) => resolveLocalizedGlobalToolCard(slug, activeLocale)).filter(
        (item): item is NonNullable<typeof item> => Boolean(item)
      ),
    [activeLocale]
  );

  const lifeProdCards = useMemo(
    () =>
      HOME_LIFE_PRODUCTIVITY_SLUGS.map((slug) =>
        resolveLocalizedGlobalToolCard(slug, activeLocale)
      ).filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [activeLocale]
  );

  const favoriteCards = useMemo(
    () =>
      favoriteSlugs
        .map((slug) => resolveLocalizedGlobalToolCard(slug, activeLocale))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [favoriteSlugs, activeLocale]
  );

  const recentTools = useMemo(
    () =>
      recentIds
        .map((id) => tools.find((t) => t.id === id))
        .filter((t): t is GlobalToolDefinition => Boolean(t)),
    [recentIds, tools]
  );

  const trimmed = query.trim().toLowerCase();
  const toolMatches = trimmed
    ? tools.filter(
        (t) =>
          t.name.toLowerCase().includes(trimmed) ||
          t.shortDesc.toLowerCase().includes(trimmed) ||
          t.keywords.some((kw) => kw.toLowerCase().includes(trimmed))
      )
    : [];

  const commonMatches = trimmed ? searchSharedTools(query, activeLocale, 8) : [];

  const studioMatches = trimmed
    ? homePack.studios.filter(
        (s) =>
          s.title.toLowerCase().includes(trimmed) ||
          s.shortDesc.toLowerCase().includes(trimmed) ||
          s.features.some((f) => f.toLowerCase().includes(trimmed))
      )
    : [];

  const unifiedCatMatches = trimmed
    ? UNIFIED_CATEGORY_ORDER.filter((catId) => {
        const cat = homePack.categories[catId];
        return (
          cat.label.toLowerCase().includes(trimmed) ||
          cat.shortDesc.toLowerCase().includes(trimmed)
        );
      })
    : [];

  const handleOpenTool = (tool: GlobalToolDefinition) => {
    setQuery('');
    setSearchFocused(false);
    onNavigate(tool.path);
  };

  const handleOpenCommonTool = (tool: CommonToolDefinition) => {
    setQuery('');
    setSearchFocused(false);
    saveCountryPreference(country, activeLocale);
    onNavigate(tool.path);
  };

  const handleOpenUnifiedCategory = (catId: UnifiedPlatformCatId) => {
    const def = homePack.categories[catId];
    setQuery('');
    setSearchFocused(false);
    if (def.target === 'local') {
      const targetEl = document.getElementById('global-calculators');
      if (targetEl) {
        targetEl.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
      return;
    }
    saveCountryPreference(country, activeLocale);
    try {
      window.sessionStorage.setItem(HUB_CATEGORY_REQUEST_KEY, def.target);
    } catch {
      // ignore storage issues
    }
    onNavigate('/global/');
  };

  const handleClearRecent = () => {
    setRecentIds([]);
    try {
      window.localStorage.removeItem(getRecentStorageKey(country));
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-12 sm:space-y-14">
      {/* Hero + Search + Localized Clock/Weather */}
      <div className="space-y-6">
        <section
          aria-labelledby="global-home-heading"
          className="mx-auto max-w-2xl pt-2 pb-1 text-center sm:pt-6"
        >
          <p className="mb-2 inline-flex flex-wrap items-center justify-center gap-1.5 text-xs font-semibold text-[#475569]">
            <span aria-hidden="true">{countryCfg.flag}</span>
            <span>
              {countryCfg.nativeName} · {countryCfg.currency.code} ({countryCfg.currency.symbol}) ·{' '}
              {countryCfg.dateFormatExample}
            </span>
          </p>

          {countryCfg.supportedLocales.length > 1 && (
            <div className="mb-3 flex items-center justify-center gap-2">
              {countryCfg.supportedLocales.map((loc) => {
                const locMeta = GLOBAL_LOCALES[loc];
                const locPath = getCountryHomePath(country, loc);
                const isActive = loc === activeLocale;
                return (
                  <a
                    key={loc}
                    href={locPath}
                    onClick={(e) => {
                      e.preventDefault();
                      saveCountryPreference(country, loc);
                      onNavigate(locPath);
                    }}
                    aria-current={isActive ? 'true' : undefined}
                    className={`inline-flex min-h-[34px] items-center rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]'
                        : 'border-[#CBD5E1] bg-white text-[#475569] hover:border-[#94A3B8] hover:text-[#1E334A]'
                    }`}
                  >
                    {locMeta.nativeLabel}
                  </a>
                );
              })}
            </div>
          )}

          <h1
            id="global-home-heading"
            className="text-3xl font-extrabold tracking-tight text-[#1E334A] sm:text-[40px] sm:leading-[1.22]"
          >
            {dict.hero.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
            {dict.hero.subtitle}
          </p>

          <div ref={searchRef} className="relative mt-7 text-left">
            <label htmlFor={`global-search-${country}-${activeLocale}`} className="sr-only">
              {dict.hero.searchLabel}
            </label>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const firstAvailable = toolMatches.find((t) => t.status === 'available');
                if (firstAvailable) handleOpenTool(firstAvailable);
                else if (studioMatches[0]) {
                  saveCountryPreference(country, activeLocale);
                  setQuery('');
                  setSearchFocused(false);
                  onNavigate(studioMatches[0].primaryPath);
                } else if (commonMatches[0]) handleOpenCommonTool(commonMatches[0].tool);
              }}
            >
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  id={`global-search-${country}-${activeLocale}`}
                  type="search"
                  maxLength={80}
                  autoComplete="off"
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder={dict.hero.searchPlaceholder}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white py-3.5 pl-12 pr-11 text-base text-[#1E293B] shadow-[0_2px_10px_rgba(30,51,74,0.04)] transition-colors placeholder:text-[#94A3B8] focus:border-[#2B63B8] focus:outline-none focus:ring-4 focus:ring-[#2B63B8]/12"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setSearchFocused(false);
                    }}
                    aria-label={dict.hero.clearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </form>

            {trimmed && searchFocused && (
              <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_12px_28px_-8px_rgba(30,51,74,0.14)]">
                {toolMatches.length > 0 ||
                studioMatches.length > 0 ||
                commonMatches.length > 0 ||
                unifiedCatMatches.length > 0 ? (
                  <div className="max-h-96 overflow-y-auto">
                    {studioMatches.length > 0 && (
                      <div>
                        <p className="border-b border-[#F1F5F9] bg-[#EEF2FF]/70 px-4 py-1.5 text-xs font-bold text-[#4338CA]">
                          {homePack.sections.searchStudiosHeading}
                        </p>
                        <ul className="divide-y divide-[#F1F5F9]">
                          {studioMatches.map((studio) => (
                            <li key={studio.id}>
                              <a
                                href={toTrailingSlashPath(studio.primaryPath)}
                                onClick={(e) => {
                                  e.preventDefault();
                                  saveCountryPreference(country, activeLocale);
                                  setQuery('');
                                  setSearchFocused(false);
                                  onNavigate(studio.primaryPath);
                                }}
                                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F8FAFC]"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-[#1E334A]">
                                      {studio.title}
                                    </span>
                                    <span className="text-xs font-semibold text-[#4338CA]">
                                      {studio.badge}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 truncate text-xs text-[#64748B]">
                                    {studio.menuDesc}
                                  </p>
                                </div>
                                <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {toolMatches.length > 0 && (
                      <div>
                        <p className="border-b border-[#F1F5F9] bg-[#F8FAFC] px-4 py-1.5 text-xs font-bold text-[#475569]">
                          {commonCopy.regionalSearchHeading}
                        </p>
                        <ul className="divide-y divide-[#F1F5F9]">
                          {toolMatches.map((tool) => {
                            const style = CATEGORY_STYLE[tool.categoryKey];
                            if (tool.status !== 'available') {
                              return (
                                <li key={tool.id}>
                                  <div
                                    aria-disabled="true"
                                    className="flex cursor-default items-center justify-between gap-3 bg-[#F8FAFC]/60 px-4 py-3 opacity-80"
                                  >
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold text-[#475569]">
                                          {tool.name}
                                        </span>
                                        <span className="text-xs font-semibold text-[#64748B]">
                                          {dict.sections.comingSoonBadge}
                                        </span>
                                      </div>
                                      <p className="mt-0.5 truncate text-xs text-[#64748B]">
                                        {tool.shortDesc}
                                      </p>
                                    </div>
                                  </div>
                                </li>
                              );
                            }
                            return (
                              <li key={tool.id}>
                                <a
                                  href={tool.path}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleOpenTool(tool);
                                  }}
                                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F8FAFC]"
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm font-bold text-[#1E334A]">
                                        {tool.name}
                                      </span>
                                      <span className={`text-xs font-semibold ${style.text}`}>
                                        {dict.sections.availableBadge}
                                      </span>
                                    </div>
                                    <p className="mt-0.5 truncate text-xs text-[#64748B]">
                                      {tool.shortDesc}
                                    </p>
                                  </div>
                                  <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    {commonMatches.length > 0 && (
                      <div>
                        <p className="border-y border-[#E2E8F0] bg-[#EEF4FC]/70 px-4 py-1.5 text-xs font-bold text-[#2B63B8]">
                          {commonCopy.globalSearchHeading}
                        </p>
                        <ul className="divide-y divide-[#F1F5F9]">
                          {commonMatches.map(({tool, name, shortDesc}) => (
                            <li key={tool.id}>
                              <a
                                href={tool.path}
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleOpenCommonTool(tool);
                                }}
                                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F8FAFC]"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-[#1E334A]">
                                      {name}
                                    </span>
                                    <span className="text-xs font-semibold text-[#2B63B8]">
                                      {commonCopy.commonBadge}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 truncate text-xs text-[#64748B]">
                                    {shortDesc}
                                  </p>
                                </div>
                                <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {unifiedCatMatches.length > 0 && (
                      <div>
                        <p className="border-y border-[#F1F5F9] bg-[#F8FAFC] px-4 py-1.5 text-xs font-bold text-[#475569]">
                          {homePack.sections.searchCatsHeading}
                        </p>
                        <ul className="divide-y divide-[#F1F5F9]">
                          {unifiedCatMatches.map((catId) => {
                            const cat = homePack.categories[catId];
                            return (
                              <li key={catId}>
                                <button
                                  type="button"
                                  onClick={() => handleOpenUnifiedCategory(catId)}
                                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#F8FAFC]"
                                >
                                  <div className="min-w-0">
                                    <span className="text-sm font-bold text-[#1E334A]">
                                      {cat.label}
                                    </span>
                                    <p className="mt-0.5 truncate text-xs text-[#64748B]">
                                      {cat.shortDesc}
                                    </p>
                                  </div>
                                  <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="px-4 py-5 text-center text-sm text-[#64748B]">
                    {dict.hero.noResults}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <ClockWeatherWidget countryCode={country} localeCode={activeLocale} />
      </div>

      {/* 1. Unified 6 Core Categories */}
      <section
        id="global-categories"
        aria-labelledby="global-categories-heading"
        className="scroll-mt-24"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <div>
            <h2
              id="global-categories-heading"
              className="text-lg font-bold text-[#1E334A] sm:text-xl"
            >
              {homePack.sections.categoriesTitle}
            </h2>
            <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
              {homePack.sections.categoriesSubtitle}
            </p>
          </div>
          <a
            href="/global/"
            onClick={(e) => {
              e.preventDefault();
              saveCountryPreference(country, activeLocale);
              onNavigate('/global/');
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8] hover:underline"
          >
            <span>{homePack.header.viewAll}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {UNIFIED_CATEGORY_ORDER.map((catId) => {
            const cat = homePack.categories[catId];
            const style = UNIFIED_CAT_STYLE[catId];
            const Icon = style.Icon;
            return (
              <button
                key={catId}
                type="button"
                onClick={() => handleOpenUnifiedCategory(catId)}
                className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_24px_-10px_rgba(30,51,74,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B63B8]/40"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${style.border} ${style.bg} ${style.text}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1E334A]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3.5 break-words text-base font-bold text-[#1E334A] group-hover:text-[#2B63B8]">
                    {cat.label}
                  </h3>
                  <p className="mt-1.5 break-words text-xs leading-relaxed text-[#64748B] sm:text-sm">
                    {cat.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Specialized Studios (PDF & Document Studio / Photo Studio / Unified File Organizer) */}
      <section
        id="global-studios"
        aria-labelledby="global-studios-heading"
        className="scroll-mt-24"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <h2
            id="global-studios-heading"
            className="text-lg font-bold text-[#1E334A] sm:text-xl"
          >
            {homePack.sections.studiosTitle}
          </h2>
          <span className="text-xs font-medium text-[#065F46]">
            {homePack.sections.studiosBadge}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {homePack.studios.map((studio) => {
            const theme = STUDIO_THEME[studio.id];
            const StudioIcon = theme.Icon;
            return (
              <div
                key={studio.id}
                className={`flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-all duration-150 ${theme.hoverBorder} hover:shadow-[0_12px_28px_-14px_rgba(30,51,74,0.14)]`}
              >
                <div className="min-w-0">
                  <div className="flex items-start gap-3">
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${theme.accentBorder} ${theme.accentBg} ${theme.accentText}`}
                    >
                      <StudioIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-xs font-bold ${theme.badgeBg}`}
                      >
                        {studio.badge}
                      </span>
                      <h3 className="mt-1 break-words text-base font-extrabold text-[#1E334A] sm:text-lg">
                        {studio.title}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-3 break-words text-xs leading-relaxed text-[#475569] sm:text-sm">
                    {studio.shortDesc}
                  </p>

                  {studio.uiLangNote && (
                    <p className="mt-2 rounded-lg bg-[#EEF2FF] px-2.5 py-1.5 text-xs font-medium text-[#3730A3]">
                      {studio.uiLangNote}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#F1F5F9] pt-3">
                    {studio.quickLinks.map((ql) => {
                      const targetHref = ql.path ?? `/global/${ql.slug}/`;
                      return (
                        <a
                          key={targetHref}
                          href={toTrailingSlashPath(targetHref)}
                          onClick={(e) => {
                            e.preventDefault();
                            saveCountryPreference(country, activeLocale);
                            onNavigate(targetHref);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#334155] transition-colors hover:bg-[#E2E8F0] hover:text-[#1E334A]"
                        >
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${theme.dotColor}`}
                            aria-hidden="true"
                          />
                          <span>{ql.label}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-end">
                  <a
                    href={toTrailingSlashPath(studio.primaryPath)}
                    onClick={(e) => {
                      e.preventDefault();
                      saveCountryPreference(country, activeLocale);
                      onNavigate(studio.primaryPath);
                    }}
                    className={`inline-flex items-center gap-1 text-xs font-bold ${theme.accentText} hover:underline sm:text-sm`}
                  >
                    <span>{studio.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Recommended / Available Regional Calculators */}
      {availableTools.length > 0 && (
        <section
          id="global-calculators"
          aria-labelledby="global-available-heading"
          className="scroll-mt-24"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E2E8F0] pb-3.5">
            <div>
              <h2
                id="global-available-heading"
                className="text-lg font-bold text-[#1E334A] sm:text-xl"
              >
                {dict.sections.availableTools}
              </h2>
              <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
                {homePack.sections.recommendedSubtitle}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#247A59]">
              {availableTools.length} · {dict.sections.availableBadge}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {availableTools.map((tool) => {
              const style = CATEGORY_STYLE[tool.categoryKey];
              const Icon = style.Icon;
              return (
                <a
                  key={tool.id}
                  href={tool.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(tool.path);
                  }}
                  className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_24px_-10px_rgba(30,51,74,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B63B8]/40"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${style.border} ${style.bg} ${style.text}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-xs font-semibold text-[#247A59]">
                        {dict.sections.availableBadge}
                      </span>
                    </div>
                    <h3 className="mt-4 break-words text-base font-bold text-[#1E334A] group-hover:text-[#2B63B8] sm:text-lg">
                      {tool.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                      {tool.shortDesc}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3">
                    <span className="text-xs text-[#64748B]">{tool.referenceYear}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${style.text}`}
                    >
                      <span>{dict.sections.openCalculator}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* 3b. Country-specific overview guide (US / UK / CA / AU / IN) */}
      {countryGuide && (
        <section
          id="global-country-guide"
          aria-labelledby="global-country-guide-heading"
          className="scroll-mt-24 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F1F5F9] pb-3.5">
            <div className="min-w-0">
              <h2
                id="global-country-guide-heading"
                className="text-lg font-bold text-[#1E334A] sm:text-xl"
              >
                {countryGuide.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                {countryGuide.subtitle}
              </p>
            </div>
            <span className="shrink-0 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#334155]">
              {countryGuide.referenceYear}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {countryGuide.cards.map((card) => (
              <article
                key={card.heading}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-4"
              >
                <h3 className="text-sm font-bold text-[#1E334A]">{card.heading}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] sm:text-sm">
                  {card.body}
                </p>
              </article>
            ))}
          </div>
          <dl className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/60 p-4 text-xs leading-relaxed md:grid-cols-2">
            <div>
              <dt className="font-bold text-[#065F46]">Supported scope</dt>
              <dd className="mt-1 text-[#334155]">{countryGuide.supportedSummary}</dd>
            </div>
            <div>
              <dt className="font-bold text-[#9A3412]">Outside current scope</dt>
              <dd className="mt-1 text-[#334155]">{countryGuide.notSupportedSummary}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-[#64748B]">
            {countryGuide.scopeNote}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#F1F5F9] pt-3 text-xs">
            <span className="font-semibold text-[#475569]">Official sources:</span>
            {countryGuide.sources.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#2B63B8] hover:underline"
              >
                <span>{src.label}</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* 4. Excel & Data Tools */}
      {excelDataCards.length > 0 && (
        <section id="global-excel-data" aria-labelledby="global-excel-data-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
            <div>
              <h2
                id="global-excel-data-heading"
                className="text-lg font-bold text-[#1E334A] sm:text-xl"
              >
                {homePack.sections.excelDataTitle}
              </h2>
              <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
                {homePack.sections.excelDataSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenUnifiedCategory('excel')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#247A59] hover:underline"
            >
              <span>{homePack.header.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {excelDataCards.map(({tool, name, shortDesc}) => (
              <a
                key={tool.slug}
                href={toTrailingSlashPath(tool.path)}
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenCommonTool(tool);
                }}
                className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#247A59]/50 hover:shadow-xs"
              >
                <div>
                  <h3 className="break-words text-sm font-bold text-[#1E334A] group-hover:text-[#247A59] sm:text-base">
                    {name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{shortDesc}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#247A59]">
                  <span>{homePack.sections.openTool}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* 5. Life & Productivity Tools */}
      {lifeProdCards.length > 0 && (
        <section id="global-life-prod" aria-labelledby="global-life-prod-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
            <div>
              <h2
                id="global-life-prod-heading"
                className="text-lg font-bold text-[#1E334A] sm:text-xl"
              >
                {homePack.sections.lifeProdTitle}
              </h2>
              <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
                {homePack.sections.lifeProdSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenUnifiedCategory('productivity')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309] hover:underline"
            >
              <span>{homePack.header.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {lifeProdCards.map(({tool, name, shortDesc}) => (
              <a
                key={tool.slug}
                href={toTrailingSlashPath(tool.path)}
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenCommonTool(tool);
                }}
                className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#CBD5E1] hover:shadow-xs"
              >
                <div>
                  <h3 className="break-words text-sm font-bold text-[#1E334A] group-hover:text-[#2B63B8]">
                    {name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                    {shortDesc}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8]">
                  <span>{homePack.sections.openTool}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* 6. Favorites & Recently Used */}
      <section
        id="global-saved"
        aria-label={`${homePack.sections.favoritesTitle} & ${homePack.sections.recentTitle}`}
        className="scroll-mt-24 grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#1E334A]">
              <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
              <span>{homePack.sections.favoritesTitle}</span>
            </h2>
          </div>
          {favoriteCards.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {favoriteCards.map(({tool, name}) => (
                <a
                  key={tool.slug}
                  href={toTrailingSlashPath(tool.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    handleOpenCommonTool(tool);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#1E334A] hover:border-[#CBD5E1] hover:bg-white"
                >
                  <span>{name}</span>
                  <ArrowRight className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
                </a>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-[#64748B]">
              {homePack.sections.favoritesEmpty}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#1E334A]">
              <Clock className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
              <span>{homePack.sections.recentTitle}</span>
            </h2>
            {recentTools.length > 0 && (
              <button
                type="button"
                onClick={handleClearRecent}
                className="text-xs font-medium text-[#64748B] hover:text-[#1E334A] hover:underline"
              >
                {homePack.sections.clearRecent}
              </button>
            )}
          </div>
          {recentTools.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {recentTools.map((tool) => (
                <a
                  key={tool.id}
                  href={tool.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(tool.path);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#1E334A] hover:border-[#CBD5E1] hover:bg-white"
                >
                  <span>{tool.name}</span>
                  <ArrowRight className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
                </a>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-[#64748B]">
              {homePack.sections.recentEmpty}
            </p>
          )}
        </div>
      </section>

      {/* 7. Planned / Verification-Pending Statutory Tax & Payroll Tools */}
      {plannedTools.length > 0 && (
        <section id="global-planned" aria-labelledby="global-planned-heading" className="scroll-mt-24">
          <div className="border-b border-[#E2E8F0] pb-3.5">
            <h2
              id="global-planned-heading"
              className="text-lg font-bold text-[#1E334A] sm:text-xl"
            >
              {dict.sections.plannedTools}
            </h2>
            <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
              {dict.sections.plannedNotice}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {plannedTools.map((tool) => (
              <div
                key={tool.id}
                aria-disabled="true"
                className="flex flex-col justify-between rounded-xl border border-dashed border-[#CBD5E1] bg-white/80 p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#64748B]">
                      {dict.categories[tool.categoryKey].label}
                    </span>
                    <span className="text-xs font-semibold text-[#64748B]">
                      {dict.sections.comingSoonBadge}
                    </span>
                  </div>
                  <h3 className="mt-2 break-words text-base font-bold text-[#334155]">
                    {tool.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                    {tool.shortDesc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#64748B]">
                  {dict.sections.comingSoonBadge}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. Shared Global Utilities (Compact strip + View All link) */}
      <GlobalSharedSections
        country={country}
        locale={activeLocale}
        onNavigate={onNavigate}
      />

      {/* 9. Official Regional Agencies */}
      <section
        aria-labelledby="global-agencies-heading"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
      >
        <h2 id="global-agencies-heading" className="text-sm font-bold text-[#1E334A]">
          {dict.sections.officialResources}
        </h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {countryCfg.officialAgencies.map((agency) => (
            <a
              key={agency.url}
              href={agency.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:border-[#CBD5E1] hover:text-[#1E334A]"
            >
              <span>{agency.label}</span>
              <ExternalLink className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
