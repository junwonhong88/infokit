import {useEffect, useMemo, useState} from 'react';
import {ArrowRight, ChevronRight, Star} from 'lucide-react';
import {
  PRODUCTIVITY_SUITE_TOOLS,
  type ProductivityToolSlug,
} from '../../config/productivityMeta';
import {
  getCurrencyForLocale,
  getProductivityStrings,
} from '../../config/productivityI18n';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {loadSavedLocalePreference} from '../../utils/geoDetection';
import {
  formatCurrencyInt,
  getProductivitySummary,
  loadProdFavorites,
  toggleProdFavorite,
  type ProductivitySummarySnapshot,
} from '../../utils/productivityStore';
import {
  PLATFORM_TOOLS_REGISTRY,
  getLocalizedPlatformTool,
} from '../../config/platformRegistry';
import {ProductivityDataPanel} from './ProductivityDataPanel';
import {ProductivityIcon} from './ProductivitySuitePage';
import {toTrailingSlashPath} from '../../config/routes';

interface ProductivityHubPageProps {
  onNavigate: (path: string) => void;
}

const CROSS_LISTED_WORK_TOOL_IDS = [
  'docs:checklist',
  'docs:meeting-minutes',
  'docs:work-log',
  'docs:templates',
  'excel:templates',
  'excel:practice',
];

export function ProductivityHubPage({onNavigate}: ProductivityHubPageProps) {
  const [locale, setLocale] = useState<GlobalLocaleCode>('ko-KR');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [summary, setSummary] = useState<ProductivitySummarySnapshot>(() =>
    getProductivitySummary()
  );

  useEffect(() => {
    const saved = loadSavedLocalePreference();
    if (saved) setLocale(saved);
    setFavorites(loadProdFavorites());
    setSummary(getProductivitySummary());
  }, []);

  const ui = getProductivityStrings(locale);
  const currency = useMemo(() => getCurrencyForLocale(locale), [locale]);

  const existingWorkTools = useMemo(() => {
    return CROSS_LISTED_WORK_TOOL_IDS.map((id) =>
      PLATFORM_TOOLS_REGISTRY.find((entry) => entry.id === id)
    )
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
      .map((entry) => ({
        entry,
        localized: getLocalizedPlatformTool(entry, locale),
      }));
  }, [locale]);

  const getSummaryLine = (slug: ProductivityToolSlug): {primary: string; secondary?: string} => {
    if (slug === 'todo') {
      if (summary.todoTotal === 0) return {primary: ui.hubSummaries.emptyState};
      return {
        primary: ui.hubSummaries.todoSummary
          .replace('{done}', String(summary.todoDone))
          .replace('{total}', String(summary.todoTotal)),
        secondary:
          summary.todoDueSoonOrOverdue > 0
            ? ui.hubSummaries.todoDueAlert.replace(
                '{count}',
                String(summary.todoDueSoonOrOverdue)
              )
            : undefined,
      };
    }
    if (slug === 'calendar') {
      if (summary.calendarTotalCount === 0) {
        return {primary: ui.hubSummaries.emptyState};
      }
      return {
        primary: ui.hubSummaries.calendarToday.replace(
          '{count}',
          String(summary.calendarTodayCount)
        ),
      };
    }
    if (slug === 'ledger') {
      if (summary.ledgerEntryCount === 0) {
        return {primary: ui.hubSummaries.emptyState};
      }
      const balInt = summary.ledgerMonthIncomeInt - summary.ledgerMonthExpenseInt;
      const formatted = formatCurrencyInt(
        balInt,
        currency.intlLocale,
        currency.code,
        currency.decimals
      );
      return {
        primary: ui.hubSummaries.ledgerMonthBalance.replace('{balance}', formatted),
      };
    }
    if (slug === 'habits') {
      if (summary.habitsActiveCount === 0 && summary.goalsInProgressCount === 0) {
        return {primary: ui.hubSummaries.emptyState};
      }
      return {
        primary: ui.hubSummaries.habitsToday
          .replace('{done}', String(summary.habitsCheckedToday))
          .replace('{total}', String(summary.habitsActiveCount)),
        secondary:
          summary.goalsInProgressCount > 0
            ? ui.hubSummaries.goalsActive.replace(
                '{count}',
                String(summary.goalsInProgressCount)
              )
            : undefined,
      };
    }
    // focus
    if (summary.focusTodaySessions === 0) {
      return {primary: ui.hubSummaries.emptyState};
    }
    return {
      primary: ui.hubSummaries.focusToday
        .replace('{minutes}', String(summary.focusTodayMinutes))
        .replace('{count}', String(summary.focusTodaySessions)),
    };
  };

  return (
    <div className="space-y-7">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]"
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="hover:text-[#1E334A] hover:underline"
        >
          Infokit
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#1E334A]">{ui.hubTitle}</span>
      </nav>

      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold text-[#0F766E]">{ui.suiteLabel}</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E334A] sm:text-3xl">
          {ui.hubTitle}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
          {ui.hubSubtitle}
        </p>
      </section>

      {/* 5 New Interactive Tools with live localStorage summaries */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PRODUCTIVITY_SUITE_TOOLS.map((tool) => {
          const copy = ui.tools[tool.slug];
          const isFav = favorites.includes(tool.slug);
          const stat = getSummaryLine(tool.slug);
          return (
            <article
              key={tool.slug}
              className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#0F766E]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0FDFA] text-[#0F766E]">
                    <ProductivityIcon icon={tool.icon} className="h-5 w-5" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setFavorites(toggleProdFavorite(tool.slug))}
                    aria-label={isFav ? ui.favoriteRemove : ui.favoriteAdd}
                    aria-pressed={isFav}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F8FAFC]"
                  >
                    <Star
                      className={`h-4 w-4 ${isFav ? 'fill-[#F59E0B] text-[#F59E0B]' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <h2 className="mt-3 text-base font-bold text-[#1E334A]">
                  {copy.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                  {copy.shortDesc}
                </p>
              </div>

              <div className="mt-4 border-t border-[#F1F5F9] pt-3">
                <p className="text-xs font-medium tabular-nums text-[#334155]">
                  {stat.primary}
                </p>
                {stat.secondary && (
                  <p className="mt-0.5 text-[11px] font-semibold text-[#B45309]">
                    {stat.secondary}
                  </p>
                )}

                <a
                  href={toTrailingSlashPath(tool.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(tool.path);
                  }}
                  className="mt-3 inline-flex min-h-[42px] w-full items-center justify-between rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-[#1E334A] transition-colors hover:border-[#0F766E] hover:bg-[#F0FDFA] hover:text-[#0F766E]"
                >
                  <span>{ui.openTool}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          );
        })}
      </section>

      {/* Common Backup / Restore / Clear panel */}
      <ProductivityDataPanel
        ui={ui}
        onDataChanged={() => {
          setSummary(getProductivitySummary());
          setFavorites(loadProdFavorites());
        }}
      />

      {/* Cross-listed existing work tools */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <h2 className="text-base font-bold text-[#1E334A]">
          {ui.existingWorkToolsTitle}
        </h2>
        <p className="mt-1 text-xs text-[#64748B]">
          {ui.existingWorkToolsDesc}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {existingWorkTools.map(({entry, localized}) => (
            <a
              key={entry.id}
              href={toTrailingSlashPath(entry.url)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(entry.url);
              }}
              className="group flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-colors hover:border-[#0F766E] hover:bg-[#F0FDFA]"
            >
              <div>
                <h3 className="text-sm font-bold text-[#1E334A] group-hover:text-[#0F766E]">
                  {localized.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  {localized.description}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E]">
                <span>{ui.openTool}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
