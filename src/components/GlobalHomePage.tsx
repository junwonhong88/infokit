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
import {GLOBAL_COUNTRIES} from '../config/globalCountries';
import {
  getGlobalToolsByCountry,
  type GlobalToolDefinition,
  type RegionalCountryCode,
} from '../config/globalToolsCatalog';
import {
  GLOBAL_TRANSLATIONS,
  type GlobalToolCategoryKey,
} from '../config/globalTranslations';
import {ClockWeatherWidget} from './ClockWeatherWidget';

interface GlobalHomePageProps {
  country: RegionalCountryCode;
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

function getRecentStorageKey(country: RegionalCountryCode): string {
  return `infokit_global_recent_${country}_v1`;
}

export function GlobalHomePage({country, onNavigate}: GlobalHomePageProps) {
  const countryCfg = GLOBAL_COUNTRIES[country];
  const dict = GLOBAL_TRANSLATIONS[country];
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

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? tools.filter(
        (t) =>
          t.name.toLowerCase().includes(trimmed) ||
          t.shortDesc.toLowerCase().includes(trimmed) ||
          t.keywords.some((kw) => kw.toLowerCase().includes(trimmed))
      )
    : [];

  const recentTools = recentIds
    .map((id) => tools.find((t) => t.id === id))
    .filter((t): t is GlobalToolDefinition => Boolean(t));

  const handleOpenTool = (tool: GlobalToolDefinition) => {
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
          <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
            <span aria-hidden="true">{countryCfg.flag}</span>
            <span>
              {countryCfg.nativeName} · {countryCfg.currency.code} ({countryCfg.currency.symbol})
            </span>
          </p>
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
            <label htmlFor={`global-search-${country}`} className="sr-only">
              {dict.hero.searchLabel}
            </label>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (matches[0]) handleOpenTool(matches[0]);
              }}
            >
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  id={`global-search-${country}`}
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
                {matches.length > 0 ? (
                  <ul className="divide-y divide-[#F1F5F9]">
                    {matches.map((tool) => {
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

        <ClockWeatherWidget countryCode={country} />
      </div>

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

      {/* Available Working Calculators */}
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

      {/* Planned / Verification-Pending Statutory Tax & Payroll Tools */}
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
      )}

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
