import {useEffect, useRef, useState} from 'react';
import {
  ArrowRight,
  Calculator,
  Clock,
  ExternalLink,
  Home,
  Percent,
  Search,
  ShieldCheck,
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
import {
  COMMON_TOOLS_CATALOG,
  type CommonToolDefinition,
} from '../config/commonToolsCatalog';
import {
  getUiDictionary,
  type GlobalToolCategoryKey,
} from '../config/globalTranslations';
import {saveCountryPreference} from '../utils/geoDetection';
import {ClockWeatherWidget} from './ClockWeatherWidget';

const COMMON_SECTION_COPY: Record<
  GlobalLocaleCode,
  {title: string; subtitle: string; viewAll: string; badge: string}
> = {
  'ko-KR': {title: '글로벌 공통 계산기·유틸리티', subtitle: '환율·단위·날짜·텍스트·PDF·이미지·개발·QR 등 108종 브라우저 도구', viewAll: '전체 108종 보기', badge: '공통'},
  'en-US': {title: 'Global Calculators & Utilities', subtitle: '108 universal tools for currency, math, dates, text, PDF, images, dev, QR, and time.', viewAll: 'View all 108 tools', badge: 'Universal'},
  'en-GB': {title: 'Global Calculators & Utilities', subtitle: '108 universal tools for currency, maths, dates, text, PDF, images, dev, QR, and time.', viewAll: 'View all 108 tools', badge: 'Universal'},
  'en-CA': {title: 'Global Calculators & Utilities', subtitle: '108 universal tools for currency, maths, dates, text, PDF, images, dev, QR, and time.', viewAll: 'View all 108 tools', badge: 'Universal'},
  'en-AU': {title: 'Global Calculators & Utilities', subtitle: '108 universal tools for currency, maths, dates, text, PDF, images, dev, QR, and time.', viewAll: 'View all 108 tools', badge: 'Universal'},
  'en-IN': {title: 'Global Calculators & Utilities', subtitle: '108 universal tools for currency, maths, dates, text, PDF, images, dev, QR, and time.', viewAll: 'View all 108 tools', badge: 'Universal'},
  'fr-FR': {title: 'Calculateurs & Utilitaires universels', subtitle: '108 outils communs : devises, maths, texte, PDF, images, dev, QR et temps.', viewAll: 'Voir les 108 outils', badge: 'Universel'},
  'fr-CA': {title: 'Calculateurs & Utilitaires universels', subtitle: '108 outils communs : devises, maths, texte, PDF, images, dev, QR et temps.', viewAll: 'Voir les 108 outils', badge: 'Universel'},
  'de-DE': {title: 'Globale Rechner & Werkzeuge', subtitle: '108 universelle Tools für Währung, Mathematik, Text, PDF, Bilder, Dev, QR & Zeit.', viewAll: 'Alle 108 öffnen', badge: 'Universal'},
  'ja-JP': {title: 'グローバル共通計算機・ユーティリティ', subtitle: '為替・単位・日付・テキスト・PDF・画像・開発・QRなど全108種類のツール。', viewAll: '全108種を見る', badge: '共通'},
  'zh-CN': {title: '全球通用计算器与工具', subtitle: '108款通用工具：汇率、单位、日期、文本、PDF、图片、开发、二维码与时间。', viewAll: '查看全部108款', badge: '通用'},
  'pt-BR': {title: 'Calculadoras e Utilitários Globais', subtitle: '108 ferramentas universais de câmbio, datas, texto, PDF, imagem, dev e QR.', viewAll: 'Ver todas as 108', badge: 'Global'},
  'es-ES': {title: 'Calculadoras y Utilidades Globales', subtitle: '108 herramientas universales de divisas, fechas, texto, PDF, imagen, dev y QR.', viewAll: 'Ver las 108', badge: 'Global'},
};

const FEATURED_COMMON_SLUGS = [
  'currency-converter',
  'pdf-merge',
  'image-compressor',
  'json-formatter',
  'qr-code-generator',
  'word-counter',
];

interface GlobalHomePageProps {
  country: RegionalCountryCode;
  locale?: GlobalLocaleCode;
  onNavigate: (path: string) => void;
}

const CATEGORY_ORDER: GlobalToolCategoryKey[] = [
  'tax-salary',
  'vat-sales',
  'mortgage-loan',
  'everyday',
];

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
  const tools = getGlobalToolsByCountry(country);
  const availableTools = tools.filter((t) => t.status === 'available');
  const plannedTools = tools.filter((t) => t.status === 'coming_soon');

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery('');
    setSearchFocused(false);
    try {
      const raw = window.localStorage.getItem(getRecentStorageKey(country));
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setRecentIds(parsed.filter((id): id is string => typeof id === 'string').slice(0, 5));
          return;
        }
      }
    } catch {
      // ignore storage issues
    }
    setRecentIds([]);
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

  const commonCopy = COMMON_SECTION_COPY[activeLocale] ?? COMMON_SECTION_COPY['en-US'];
  const featuredCommonTools = FEATURED_COMMON_SLUGS.map((slug) =>
    COMMON_TOOLS_CATALOG.find((t) => t.slug === slug)
  ).filter((t): t is CommonToolDefinition => Boolean(t));

  const trimmed = query.trim().toLowerCase();
  const toolMatches = trimmed
    ? tools.filter(
        (t) =>
          t.name.toLowerCase().includes(trimmed) ||
          t.shortDesc.toLowerCase().includes(trimmed) ||
          t.keywords.some((kw) => kw.toLowerCase().includes(trimmed))
      )
    : [];

  const commonMatches = trimmed
    ? COMMON_TOOLS_CATALOG.filter(
        (t) =>
          t.name.toLowerCase().includes(trimmed) ||
          t.shortDesc.toLowerCase().includes(trimmed) ||
          t.keywords.some((kw) => kw.toLowerCase().includes(trimmed))
      ).slice(0, 6)
    : [];

  const categoryMatches = trimmed
    ? CATEGORY_ORDER.filter((key) => {
        const cat = dict.categories[key];
        return (
          cat.label.toLowerCase().includes(trimmed) ||
          cat.description.toLowerCase().includes(trimmed)
        );
      })
    : [];

  const recentTools = recentIds
    .map((id) => tools.find((t) => t.id === id))
    .filter((t): t is GlobalToolDefinition => Boolean(t));

  const handleOpenTool = (tool: GlobalToolDefinition) => {
    setQuery('');
    setSearchFocused(false);
    onNavigate(tool.path);
  };

  const handleOpenCommonTool = (tool: CommonToolDefinition) => {
    setQuery('');
    setSearchFocused(false);
    onNavigate(tool.path);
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
              {countryCfg.nativeName} · {countryCfg.currency.code} ({countryCfg.currency.symbol}) · {countryCfg.dateFormatExample}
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
                if (toolMatches[0]) handleOpenTool(toolMatches[0]);
                else if (commonMatches[0]) handleOpenCommonTool(commonMatches[0]);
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
                {toolMatches.length > 0 || commonMatches.length > 0 || categoryMatches.length > 0 ? (
                  <ul className="divide-y divide-[#F1F5F9]">
                    {toolMatches.map((tool) => {
                      const style = CATEGORY_STYLE[tool.categoryKey];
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
                                  {tool.status === 'available'
                                    ? dict.sections.availableBadge
                                    : dict.sections.comingSoonBadge}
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
                    {commonMatches.map((tool) => (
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
                                {tool.name}
                              </span>
                              <span className="text-xs font-semibold text-[#2B63B8]">
                                {commonCopy.badge}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-xs text-[#64748B]">
                              {tool.shortDesc}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                    {categoryMatches.map((catKey) => {
                      const cat = dict.categories[catKey];
                      return (
                        <li key={catKey}>
                          <a
                            href="#global-categories"
                            onClick={(e) => {
                              e.preventDefault();
                              setSearchFocused(false);
                              const el = document.getElementById('global-categories');
                              el?.scrollIntoView({behavior: 'smooth', block: 'start'});
                            }}
                            className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F8FAFC]"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-[#1E334A]">
                                  {cat.label}
                                </span>
                                <span className="text-xs font-semibold text-[#64748B]">
                                  {dict.sections.comingSoonBadge}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-xs text-[#64748B]">
                                {cat.description}
                              </p>
                            </div>
                            <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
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

      {/* Category Grid (Unified across all 11 regional editions) */}
      <section id="global-categories" aria-labelledby="global-categories-heading" className="scroll-mt-24">
        <div className="border-b border-[#E2E8F0] pb-3.5">
          <h2
            id="global-categories-heading"
            className="text-lg font-bold text-[#1E334A] sm:text-xl"
          >
            {dict.sections.categories}
          </h2>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_ORDER.map((catKey) => {
            const cat = dict.categories[catKey];
            const style = CATEGORY_STYLE[catKey];
            const Icon = style.Icon;
            const liveInCat = availableTools.filter((t) => t.categoryKey === catKey).length;
            return (
              <div
                key={catKey}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${style.border} ${style.bg} ${style.text}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        liveInCat > 0 ? 'text-[#247A59]' : 'text-[#64748B]'
                      }`}
                    >
                      {liveInCat > 0
                        ? `${liveInCat} · ${dict.sections.availableBadge}`
                        : dict.sections.comingSoonBadge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#1E334A]">
                    {cat.label}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                    {cat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recently used (if any) */}
      {recentTools.length > 0 && (
        <section aria-labelledby="global-recent-heading">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#E2E8F0] pb-3">
            <h2
              id="global-recent-heading"
              className="flex items-center gap-2 text-base font-bold text-[#1E334A] sm:text-lg"
            >
              <Clock className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
              <span>{dict.sections.recentTools}</span>
            </h2>
            <button
              type="button"
              onClick={handleClearRecent}
              className="text-xs font-medium text-[#64748B] hover:text-[#1E334A] hover:underline"
            >
              {dict.sections.clearRecent}
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {recentTools.map((tool) => (
              <a
                key={tool.id}
                href={tool.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(tool.path);
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-semibold text-[#1E334A] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
              >
                <span>{tool.name}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Available Working Calculators (US/UK/DE/JP) */}
      {availableTools.length > 0 && (
        <section id="global-calculators" aria-labelledby="global-available-heading" className="scroll-mt-24">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#E2E8F0] pb-3.5">
            <h2
              id="global-available-heading"
              className="text-lg font-bold text-[#1E334A] sm:text-xl"
            >
              {dict.sections.availableTools}
            </h2>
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
                      <span className="text-[11px] font-semibold text-[#247A59]">
                        {dict.sections.availableBadge}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#1E334A] group-hover:text-[#2B63B8] sm:text-lg">
                      {tool.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                      {tool.shortDesc}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3">
                    <span className="text-xs text-[#64748B]">{tool.referenceYear}</span>
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${style.text}`}>
                      <span>{dict.sections.openCalculator}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* Planned / Verification-Pending Statutory Tax & Payroll Tools */}
      {plannedTools.length > 0 ? (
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
              <a
                key={tool.id}
                href={tool.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(tool.path);
                }}
                className="flex flex-col justify-between rounded-xl border border-dashed border-[#CBD5E1] bg-white/80 p-5 transition-colors hover:border-[#94A3B8] hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#64748B]">
                      {dict.categories[tool.categoryKey].label}
                    </span>
                    <span className="text-[11px] font-semibold text-[#64748B]">
                      {dict.sections.comingSoonBadge}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-[#334155]">
                    {tool.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                    {tool.shortDesc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#475569]">
                  <span>{dict.sections.viewDetails}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>
      ) : (
        <section
          id="global-calculators"
          aria-labelledby="global-phase2-heading"
          className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-6 sm:p-8 scroll-mt-24"
        >
          <p className="text-xs font-semibold text-[#64748B]">
            {dict.sections.comingSoonBadge}
          </p>
          <h2 id="global-phase2-heading" className="mt-2 text-lg font-bold text-[#1E334A]">
            {dict.sections.plannedTools}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
            {dict.sections.plannedNotice}
          </p>
        </section>
      )}

      {/* Global Common Calculators (35 universal tools at canonical /global/{slug}/) */}
      <section aria-labelledby="global-common-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
          <div>
            <h2
              id="global-common-heading"
              className="text-lg font-bold text-[#1E334A] sm:text-xl"
            >
              {commonCopy.title}
            </h2>
            <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
              {commonCopy.subtitle}
            </p>
          </div>
          <a
            href="/global/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/global/');
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8] hover:underline whitespace-nowrap shrink-0 sm:text-sm"
          >
            <span>{commonCopy.viewAll}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCommonTools.map((tool) => (
            <a
              key={tool.id}
              href={tool.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(tool.path);
              }}
              className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_24px_-10px_rgba(30,51,74,0.10)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#2B63B8]">
                    {commonCopy.badge}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-[#1E334A] group-hover:text-[#2B63B8]">
                  {tool.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                  {tool.shortDesc}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8]">
                <span>{dict.sections.openCalculator}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Official Regional Agencies */}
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
