import {useEffect, useMemo, useState} from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Briefcase,
  Calculator,
  CheckSquare,
  ChevronRight,
  Clock,
  Code2,
  Coins,
  Database,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Percent,
  QrCode,
  Search,
  Shuffle,
  Sparkles,
  Star,
  Table,
  Type,
  X,
} from 'lucide-react';
import type {GlobalCountryCode, GlobalLocaleCode} from '../config/globalCountries';
import {getCountryHomePath} from '../config/globalCountries';
import {
  LIVE_PLATFORM_CATEGORY_IDS,
  getLivePlatformTools,
  getLocalizedPlatformTool,
  getPlatformCategoryById,
  getPlatformCategoryCopy,
  getPlatformUiCopy,
  type LivePlatformCategoryId,
  type PlatformIconKey,
  type PlatformToolEntry,
} from '../config/platformRegistry';
import {
  loadSavedCountryPreference,
  loadSavedLocalePreference,
} from '../utils/geoDetection';
import {toTrailingSlashPath} from '../config/routes';

const ICON_MAP: Record<PlatformIconKey, typeof Calculator> = {
  calculator: Calculator,
  sheet: FileSpreadsheet,
  'file-text': FileText,
  layers: Layers,
  'check-square': CheckSquare,
  briefcase: Briefcase,
  sparkles: Sparkles,
  'layout-template': LayoutTemplate,
  'file-spreadsheet': FileSpreadsheet,
  database: Database,
  table: Table,
  'file-pdf': FileText,
  image: ImageIcon,
  'qr-code': QrCode,
  type: Type,
  code: Code2,
  clock: Clock,
  shuffle: Shuffle,
  'arrow-left-right': ArrowLeftRight,
  percent: Percent,
  coins: Coins,
};

interface PlatformCategoryPageProps {
  categoryId: LivePlatformCategoryId;
  onNavigate: (path: string) => void;
}

export function PlatformCategoryPage({
  categoryId,
  onNavigate,
}: PlatformCategoryPageProps) {
  // Default 'kr' / 'ko-KR' for SSR prerendering; adapt to saved country/locale on client.
  const [country, setCountry] = useState<GlobalCountryCode>('kr');
  const [locale, setLocale] = useState<GlobalLocaleCode>('ko-KR');
  const [activeSub, setActiveSub] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [krFavIds, setKrFavIds] = useState<string[]>([]);
  const [globalFavSlugs, setGlobalFavSlugs] = useState<string[]>([]);
  const [krRecentIds, setKrRecentIds] = useState<string[]>([]);
  const [globalRecentSlugs, setGlobalRecentSlugs] = useState<string[]>([]);

  useEffect(() => {
    setActiveSub('all');
    setQuery('');
    const savedCountry = loadSavedCountryPreference();
    const savedLocale = loadSavedLocalePreference();
    if (savedCountry) setCountry(savedCountry);
    if (savedLocale) setLocale(savedLocale);

    try {
      const kf = JSON.parse(window.localStorage.getItem('infokit_favorite_tools_v1') || '[]');
      if (Array.isArray(kf)) setKrFavIds(kf.filter((x): x is string => typeof x === 'string'));
      const gf = JSON.parse(window.localStorage.getItem('infokit_global_favs_v1') || '[]');
      if (Array.isArray(gf)) setGlobalFavSlugs(gf.filter((x): x is string => typeof x === 'string'));
      const kr = JSON.parse(window.localStorage.getItem('infokit_recent_tools_v1') || '[]');
      if (Array.isArray(kr)) {
        setKrRecentIds(
          kr
            .map((e) => (e && typeof e === 'object' && typeof e.toolId === 'string' ? e.toolId : null))
            .filter((x): x is string => Boolean(x))
        );
      }
      const gr = JSON.parse(window.localStorage.getItem('infokit_global_recent_common_v1') || '[]');
      if (Array.isArray(gr)) setGlobalRecentSlugs(gr.filter((x): x is string => typeof x === 'string'));
    } catch {
      // ignore storage issues
    }
  }, [categoryId]);

  const category = getPlatformCategoryById(categoryId);
  const copy = getPlatformCategoryCopy(categoryId, locale);
  const ui = getPlatformUiCopy(locale);

  const allLiveTools = useMemo(
    () => getLivePlatformTools({country, topCategory: categoryId}),
    [country, categoryId]
  );

  // Deduplicate KR/global entries that share the same exact purpose if non-KR only sees global
  const liveSubCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const tool of allLiveTools) {
      map.set(tool.subCategory, (map.get(tool.subCategory) ?? 0) + 1);
    }
    return map;
  }, [allLiveTools]);

  const visibleSubCategories = useMemo(
    () =>
      (category?.subCategories ?? []).filter(
        (sub) => (liveSubCounts.get(sub.id) ?? 0) > 0
      ),
    [category, liveSubCounts]
  );

  const plannedSubCategories = useMemo(
    () =>
      (category?.subCategories ?? []).filter(
        (sub) => sub.status !== 'available' && (liveSubCounts.get(sub.id) ?? 0) === 0
      ),
    [category, liveSubCounts]
  );

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allLiveTools.filter((tool) => {
      if (activeSub !== 'all' && tool.subCategory !== activeSub) return false;
      if (!q) return true;
      const loc = getLocalizedPlatformTool(tool, locale);
      return [loc.name, loc.description, tool.name, tool.description, ...tool.keywords]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [allLiveTools, activeSub, query, locale]);

  const favoriteTools = useMemo(() => {
    return allLiveTools.filter((t) =>
      t.source === 'kr'
        ? krFavIds.includes(t.originalId)
        : t.source === 'global'
          ? globalFavSlugs.includes(t.originalId)
          : false
    );
  }, [allLiveTools, krFavIds, globalFavSlugs]);

  const recentTools = useMemo(() => {
    const map = new Map<string, PlatformToolEntry>();
    for (const t of allLiveTools) {
      map.set(`${t.source}:${t.originalId}`, t);
    }
    const list: PlatformToolEntry[] = [];
    for (const id of krRecentIds) {
      const hit = map.get(`kr:${id}`);
      if (hit) list.push(hit);
    }
    for (const slug of globalRecentSlugs) {
      const hit = map.get(`global:${slug}`);
      if (hit) list.push(hit);
    }
    return list.slice(0, 6);
  }, [allLiveTools, krRecentIds, globalRecentSlugs]);

  if (!category) return null;

  const CategoryIcon = ICON_MAP[category.icon] ?? Layers;
  const homePath = country === 'kr' ? '/' : getCountryHomePath(country, locale);

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
        <a
          href={homePath}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(homePath);
          }}
          className="hover:text-[#1E334A] hover:underline"
        >
          {ui.backHome}
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#1E334A]">{copy.label}</span>
      </nav>

      {/* Header */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span
              className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${category.accentBorder} ${category.accentBg} ${category.accentText}`}
            >
              <CategoryIcon className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className={`text-xs font-semibold tabular-nums ${category.accentText}`}>
                {ui.liveToolsCount(allLiveTools.length)}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E334A] sm:text-3xl">
                {copy.label}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#475569]">
                {copy.description}
              </p>
            </div>
          </div>
          <p className="shrink-0 text-xs font-medium text-[#64748B]">
            {ui.localOnlyBadge}
          </p>
        </div>

        {/* Search & Subcategory Filter */}
        <div className="mt-6 space-y-4">
          <div className="relative max-w-xl">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              aria-label={ui.searchPlaceholder}
              maxLength={80}
              className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-10 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#2B63B8] focus:outline-none focus:ring-4 focus:ring-[#2B63B8]/12"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={ui.clearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveSub('all')}
              className={`inline-flex min-h-[36px] items-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeSub === 'all'
                  ? 'border-[#1E334A] bg-[#1E334A] text-white'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:text-[#1E334A]'
              }`}
            >
              {ui.allSubCategories} ({allLiveTools.length})
            </button>
            {visibleSubCategories.map((sub) => {
              const label = copy.subCategories?.[sub.id] ?? sub.label;
              const count = liveSubCounts.get(sub.id) ?? 0;
              const active = activeSub === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setActiveSub(sub.id)}
                  className={`inline-flex min-h-[36px] items-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#1E334A] bg-[#1E334A] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:text-[#1E334A]'
                  }`}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {categoryId === 'pdf-files' && locale === 'ko-KR' && (
        <section className="flex flex-col gap-4 rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold text-[#1D4ED8]">전문 작업실 · 브라우저 로컬 처리</p>
            <h2 className="mt-0.5 text-base font-extrabold text-[#1E334A]">
              PDF·문서 작업실 · 사진 작업실 · 통합 파일 정리 작업실
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              PDF 병합·분할·압축, 사진 정리·변환, 그리고 PDF·사진·TXT·CSV·XLSX를 한 번에 분류해 ZIP으로 묶는 통합 파일 정리까지 서버 업로드 없이 이용하세요.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href="/platform/file-studio/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/platform/file-studio');
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#3975C6] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#2C62AD]"
            >
              PDF·문서 작업실
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="/platform/photo-studio/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/platform/photo-studio');
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#115E59]"
            >
              사진 작업실
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="/platform/file-studio/organizer/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/platform/file-studio/organizer');
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4338CA] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#3730A3]"
            >
              통합 파일 정리
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      )}

      {/* Favorites / Recent quick strips */}
      {(favoriteTools.length > 0 || recentTools.length > 0) && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {favoriteTools.length > 0 && (
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <h2 className="flex items-center gap-1.5 text-xs font-bold text-[#1E334A]">
                <Star className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                <span>{ui.favoritesTitle}</span>
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {favoriteTools.slice(0, 6).map((t) => {
                  const loc = getLocalizedPlatformTool(t, locale);
                  return (
                    <a
                      key={t.id}
                      href={toTrailingSlashPath(t.url)}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(t.url);
                      }}
                      className="inline-flex min-h-[34px] items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#334155] hover:border-[#CBD5E1] hover:text-[#1E334A]"
                    >
                      {loc.name}
                    </a>
                  );
                })}
              </div>
            </section>
          )}
          {recentTools.length > 0 && (
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <h2 className="flex items-center gap-1.5 text-xs font-bold text-[#1E334A]">
                <Clock className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                <span>{ui.recentTitle}</span>
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {recentTools.map((t) => {
                  const loc = getLocalizedPlatformTool(t, locale);
                  return (
                    <a
                      key={t.id}
                      href={toTrailingSlashPath(t.url)}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(t.url);
                      }}
                      className="inline-flex min-h-[34px] items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#334155] hover:border-[#CBD5E1] hover:text-[#1E334A]"
                    >
                      {loc.name}
                    </a>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Live Tool Grid */}
      <section aria-label={copy.label}>
        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => {
              const loc = getLocalizedPlatformTool(tool, locale);
              const ToolIcon = ICON_MAP[tool.icon] ?? FileText;
              const subDef = category.subCategories.find((s) => s.id === tool.subCategory);
              const subLabel =
                copy.subCategories?.[tool.subCategory] ?? subDef?.label ?? '';

              return (
                <a
                  key={tool.id}
                  href={toTrailingSlashPath(tool.url)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(tool.url);
                  }}
                  className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_24px_-10px_rgba(30,51,74,0.10)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border ${category.accentBorder} ${category.accentBg} ${category.accentText}`}
                      >
                        <ToolIcon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      {subLabel && (
                        <span className={`text-[11px] font-semibold ${category.accentText}`}>
                          {subLabel}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-3.5 text-base font-bold text-[#1E334A] group-hover:text-[#2B63B8]">
                      {loc.name}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                      {loc.description}
                    </p>
                  </div>
                  <span className={`mt-4 inline-flex items-center gap-1 text-xs font-semibold ${category.accentText}`}>
                    <span>{ui.openTool}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </a>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-[#E2E8F0] bg-white px-6 py-10 text-center text-sm text-[#64748B]">
            {ui.noResults}
          </div>
        )}
      </section>

      {/* Transparent roadmap note for planned subcategories (non-clickable) */}
      {plannedSubCategories.length > 0 && locale === 'ko-KR' && (
        <section className="rounded-xl border border-dashed border-[#CBD5E1] bg-white/70 p-5">
          <h2 className="text-xs font-bold text-[#475569]">
            {ui.plannedRoadmapTitle}
          </h2>
          <p className="mt-1 text-xs text-[#64748B]">{ui.plannedRoadmapNote}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {plannedSubCategories.map((sub) => (
              <span
                key={sub.id}
                className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#64748B]"
              >
                {sub.label}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Cross-category navigation */}
      <section className="border-t border-[#E2E8F0] pt-6">
        <h2 className="text-sm font-bold text-[#1E334A]">
          {ui.otherCategoriesTitle}
        </h2>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {LIVE_PLATFORM_CATEGORY_IDS.filter((id) => id !== categoryId).map((id) => {
            const other = getPlatformCategoryById(id);
            if (!other) return null;
            const otherCopy = getPlatformCategoryCopy(id, locale);
            return (
              <a
                key={id}
                href={toTrailingSlashPath(other.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(other.path);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#334155] hover:border-[#CBD5E1] hover:text-[#1E334A]"
              >
                <span>{otherCopy.label}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
              </a>
            );
          })}
          {country === 'kr' && (
            <a
              href="/tools/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tools');
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#334155] hover:border-[#CBD5E1] hover:text-[#1E334A]"
            >
              <span>{ui.calculatorsLink}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
            </a>
          )}
          <a
            href="/global/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/global/');
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#334155] hover:border-[#CBD5E1] hover:text-[#1E334A]"
          >
            <span>{ui.globalHubLink}</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
