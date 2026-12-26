import {useEffect, useState} from 'react';
import {
  ArrowRight,
  Briefcase,
  Calculator,
  Car,
  Clock,
  Code2,
  FileText,
  Globe,
  Home,
  Image as ImageIcon,
  Landmark,
  LayoutGrid,
  Receipt,
  Search,
  Star,
  X,
} from 'lucide-react';
import {
  COMMON_TOOLS_CATALOG,
  UNIFIED_CATEGORY_ORDER,
} from '../config/commonToolsCatalog';
import {GLOBAL_LOCALES, type GlobalLocaleCode} from '../config/globalCountries';
import {
  getUtilityUi,
  UTILITY_UI_DICT,
  type UnifiedGlobalCategoryId,
} from '../config/utilityI18n';
import {
  getLocalizedSharedTool,
  HUB_CATEGORY_REQUEST_KEY,
} from '../config/sharedToolsI18n';
import {loadSavedLocalePreference, LOCALE_PREF_STORAGE_KEY} from '../utils/geoDetection';

const FAV_STORAGE_KEY = 'infokit_global_favs_v1';
const RECENT_STORAGE_KEY = 'infokit_global_recent_common_v1';

const CATEGORY_ICONS: Record<UnifiedGlobalCategoryId, typeof LayoutGrid> = {
  all: LayoutGrid,
  'salary-employment': Briefcase,
  'tax-insurance': Receipt,
  'finance-loans': Landmark,
  'real-estate': Home,
  automotive: Car,
  'daily-life': Calculator,
  'text-docs': FileText,
  developer: Code2,
  'image-files': ImageIcon,
  'time-utilities': Clock,
};

export function GlobalCommonHubPage({onNavigate}: {onNavigate: (path: string) => void}) {
  // Default 'en-US' during SSR prerendering so static /global/ HTML contains zero Korean leaks.
  const [locale, setLocale] = useState<GlobalLocaleCode>('en-US');
  const [activeCategory, setActiveCategory] = useState<UnifiedGlobalCategoryId>('all');
  const [query, setQuery] = useState('');
  const [favSlugs, setFavSlugs] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  useEffect(() => {
    const saved = loadSavedLocalePreference();
    if (saved) setLocale(saved);

    try {
      const requestedCat = window.sessionStorage.getItem(HUB_CATEGORY_REQUEST_KEY);
      if (requestedCat && UNIFIED_CATEGORY_ORDER.includes(requestedCat as UnifiedGlobalCategoryId)) {
        setActiveCategory(requestedCat as UnifiedGlobalCategoryId);
        window.sessionStorage.removeItem(HUB_CATEGORY_REQUEST_KEY);
      }

      const f = window.localStorage.getItem(FAV_STORAGE_KEY);
      if (f) {
        const parsed = JSON.parse(f);
        if (Array.isArray(parsed)) setFavSlugs(parsed.filter((x): x is string => typeof x === 'string'));
      }
      const r = window.localStorage.getItem(RECENT_STORAGE_KEY);
      if (r) {
        const parsed = JSON.parse(r);
        if (Array.isArray(parsed)) setRecentSlugs(parsed.filter((x): x is string => typeof x === 'string'));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const ui = getUtilityUi(locale);

  const handleLocaleChange = (nextLocale: GlobalLocaleCode) => {
    setLocale(nextLocale);
    try {
      window.localStorage.setItem(LOCALE_PREF_STORAGE_KEY, nextLocale);
    } catch {
      // ignore
    }
  };

  const toggleFavorite = (slug: string) => {
    setFavSlugs((prev) => {
      const updated = prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev];
      try {
        window.localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const clearRecent = () => {
    setRecentSlugs([]);
    try {
      window.localStorage.removeItem(RECENT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const trimmed = query.trim().toLowerCase();
  const isRegionalOnly =
    activeCategory === 'salary-employment' ||
    activeCategory === 'tax-insurance' ||
    activeCategory === 'real-estate' ||
    activeCategory === 'automotive';

  const filtered = COMMON_TOOLS_CATALOG.filter((t) => {
    if (activeCategory !== 'all' && t.unifiedCategory !== activeCategory) return false;
    if (!trimmed) return true;
    const loc = getLocalizedSharedTool(t, locale);
    return (
      loc.name.toLowerCase().includes(trimmed) ||
      loc.shortDesc.toLowerCase().includes(trimmed) ||
      t.name.toLowerCase().includes(trimmed) ||
      t.shortDesc.toLowerCase().includes(trimmed) ||
      t.keywords.some((k) => k.toLowerCase().includes(trimmed))
    );
  });

  const favTools = favSlugs
    .map((s) => COMMON_TOOLS_CATALOG.find((t) => t.slug === s))
    .filter((t): t is (typeof COMMON_TOOLS_CATALOG)[number] => Boolean(t));
  const recentTools = recentSlugs
    .map((s) => COMMON_TOOLS_CATALOG.find((t) => t.slug === s))
    .filter((t): t is (typeof COMMON_TOOLS_CATALOG)[number] => Boolean(t));

  return (
    <div className="space-y-8">
      <section className="mx-auto max-w-3xl pt-2 text-center sm:pt-4">
        <div className="mb-3 flex flex-wrap items-center justify-center gap-3">
          <p className="text-xs font-semibold text-[#2B63B8]">{ui.hubEyebrow}</p>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-medium text-[#334155]">
            <Globe className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
            <span className="sr-only">{ui.languageLabel}</span>
            <select
              value={locale}
              onChange={(e) => handleLocaleChange(e.target.value as GlobalLocaleCode)}
              className="bg-transparent text-xs font-semibold text-[#1E334A] focus:outline-none"
            >
              {(Object.keys(UTILITY_UI_DICT) as GlobalLocaleCode[]).map((code) => (
                <option key={code} value={code}>
                  {GLOBAL_LOCALES[code].nativeLabel} ({code})
                </option>
              ))}
            </select>
          </label>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-[#1E334A] sm:text-4xl">
          {ui.hubTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
          {ui.hubSubtitle}
        </p>

        <div className="relative mt-6 text-left">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ui.searchPlaceholder}
            className="w-full rounded-xl border border-[#CBD5E1] bg-white py-3.5 pl-12 pr-11 text-base text-[#1E293B] focus:border-[#2B63B8] focus:outline-none focus:ring-4 focus:ring-[#2B63B8]/12"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={ui.clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* Unified 11-Category Filter Bar */}
      <nav aria-label="Tool categories" className="flex flex-wrap justify-center gap-2">
        {UNIFIED_CATEGORY_ORDER.map((catId) => {
          const Icon = CATEGORY_ICONS[catId];
          const count =
            catId === 'all'
              ? COMMON_TOOLS_CATALOG.length
              : COMMON_TOOLS_CATALOG.filter((t) => t.unifiedCategory === catId).length;
          const active = activeCategory === catId;
          return (
            <button
              key={catId}
              type="button"
              onClick={() => setActiveCategory(catId)}
              aria-pressed={active}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#2B63B8] bg-[#2B63B8] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#334155] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ui.categories[catId]}</span>
              {count > 0 && <span className={`tabular-nums text-[10px] ${active ? 'text-white/80' : 'text-[#64748B]'}`}>{count}</span>}
            </button>
          );
        })}
      </nav>

      {/* Favorites & Recently Used */}
      {!trimmed && activeCategory === 'all' && favTools.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#1E334A]">
            <Star className="h-4 w-4 fill-[#2B63B8] text-[#2B63B8]" />
            <span>{ui.favoritesTitle}</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {favTools.map((t) => (
              <a
                key={t.slug}
                href={t.path}
                onClick={(e) => { e.preventDefault(); onNavigate(t.path); }}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#D5E4F7] bg-[#F8FBFF] px-3 text-xs font-semibold text-[#1E334A] hover:border-[#2B63B8]"
              >
                <span>{t.name}</span>
                <ArrowRight className="h-3 w-3 text-[#2B63B8]" />
              </a>
            ))}
          </div>
        </section>
      )}

      {!trimmed && activeCategory === 'all' && recentTools.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#1E334A]">
              <Clock className="h-4 w-4 text-[#64748B]" />
              <span>{ui.recentTitle}</span>
            </h2>
            <button type="button" onClick={clearRecent} className="text-xs font-medium text-[#64748B] hover:text-[#1E334A] hover:underline">
              {ui.clearRecent}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentTools.map((t) => (
              <a
                key={t.slug}
                href={t.path}
                onClick={(e) => { e.preventDefault(); onNavigate(t.path); }}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#1E334A] hover:border-[#CBD5E1]"
              >
                <span>{t.name}</span>
                <ArrowRight className="h-3 w-3 text-[#64748B]" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Regional Policy Banner for country-specific categories */}
      {isRegionalOnly && (
        <section className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-6 text-center">
          <p className="text-sm font-bold text-[#1E334A]">{ui.categories[activeCategory]}</p>
          <p className="mt-2 text-xs text-[#475569] sm:text-sm">{ui.regionalCalculatorsBanner}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {['/us/', '/uk/', '/de/', '/jp/', '/', '/fr/', '/ca/', '/au/', '/in/', '/br/', '/es/', '/cn/'].map((p) => (
              <a
                key={p}
                href={p}
                onClick={(e) => { e.preventDefault(); onNavigate(p); }}
                className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold uppercase text-[#1E334A] hover:border-[#2B63B8] hover:text-[#2B63B8]"
              >
                {p === '/' ? 'kr' : p.replace(/\//g, '')}
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Tool Cards */}
      {!isRegionalOnly && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-[#E2E8F0] pb-2.5">
            <h2 className="text-base font-bold text-[#1E334A] sm:text-lg">
              {ui.categories[activeCategory]}
            </h2>
            <span className="text-xs font-semibold text-[#64748B] tabular-nums">
              {filtered.length} tools
            </span>
          </div>

          {filtered.length === 0 ? (
            <p className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
              {ui.noMatches}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((tool) => {
                const isFav = favSlugs.includes(tool.slug);
                const loc = getLocalizedSharedTool(tool, locale);
                return (
                  <div
                    key={tool.id}
                    className="group relative flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_24px_-10px_rgba(30,51,74,0.10)]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFavorite(tool.slug)}
                      aria-label={isFav ? ui.removeFavorite : ui.addFavorite}
                      className="absolute right-3.5 top-3.5 rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#2B63B8]"
                    >
                      <Star className={`h-4 w-4 ${isFav ? 'fill-[#2B63B8] text-[#2B63B8]' : ''}`} />
                    </button>
                    <a
                      href={tool.path}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(tool.path);
                      }}
                      className="flex h-full flex-col justify-between pr-6"
                    >
                      <div>
                        <span className="text-[11px] font-semibold text-[#2B63B8]">
                          {ui.categories[tool.unifiedCategory]}
                        </span>
                        <h3 className="mt-1.5 text-base font-bold text-[#1E334A] group-hover:text-[#2B63B8]">
                          {loc.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                          {loc.shortDesc}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8]">
                        {ui.openTool} <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
