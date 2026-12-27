import {useEffect, useState} from 'react';
import {
  ArrowRight,
  Calendar,
  CheckSquare,
  ChevronRight,
  ShieldCheck,
  Star,
  Target,
  Timer,
  Wallet,
} from 'lucide-react';
import {
  PRODUCTIVITY_SUITE_TOOLS,
  getProductivityToolMetaBySlug,
  type ProductivityIconKey,
  type ProductivityToolSlug,
} from '../../config/productivityMeta';
import {getProductivityStrings} from '../../config/productivityI18n';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {loadSavedLocalePreference} from '../../utils/geoDetection';
import {toTrailingSlashPath} from '../../config/routes';
import {
  loadProdFavorites,
  recordProdRecentVisit,
  toggleProdFavorite,
} from '../../utils/productivityStore';
import {ProductivityTodoTool} from './ProductivityTodoTool';
import {ProductivityCalendarTool} from './ProductivityCalendarTool';
import {ProductivityLedgerTool} from './ProductivityLedgerTool';
import {ProductivityHabitsTool} from './ProductivityHabitsTool';
import {ProductivityFocusTool} from './ProductivityFocusTool';
import {PRODUCTIVITY_SUITE_ENRICHMENT} from '../../config/suiteEnrichment';
import {SuiteRichGuideSection} from '../SuiteRichGuideSection';

interface ProductivitySuitePageProps {
  slug: ProductivityToolSlug;
  onNavigate: (path: string) => void;
}

export function ProductivityIcon({
  icon,
  className = 'h-4 w-4',
}: {
  icon: ProductivityIconKey;
  className?: string;
}) {
  if (icon === 'check-square') return <CheckSquare className={className} aria-hidden="true" />;
  if (icon === 'calendar') return <Calendar className={className} aria-hidden="true" />;
  if (icon === 'wallet') return <Wallet className={className} aria-hidden="true" />;
  if (icon === 'target') return <Target className={className} aria-hidden="true" />;
  return <Timer className={className} aria-hidden="true" />;
}

export function ProductivitySuitePage({
  slug,
  onNavigate,
}: ProductivitySuitePageProps) {
  const [locale, setLocale] = useState<GlobalLocaleCode>('ko-KR');
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const saved = loadSavedLocalePreference();
    if (saved) setLocale(saved);
  }, []);

  useEffect(() => {
    setFavorites(loadProdFavorites());
    recordProdRecentVisit(slug);
  }, [slug]);

  const meta = getProductivityToolMetaBySlug(slug);
  const ui = getProductivityStrings(locale);
  const copy = ui.tools[slug];
  const isFav = favorites.includes(slug);

  useEffect(() => {
    if (!meta || typeof document === 'undefined') return;
    document.title = copy.seoTitle;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', copy.seoDescription);
  }, [meta, copy.seoTitle, copy.seoDescription]);

  if (!meta) return null;

  const handleToggleFav = () => {
    setFavorites(toggleProdFavorite(slug));
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B] print:hidden"
      >
        <a
          href="/platform/productivity/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/platform/productivity');
          }}
          className="hover:text-[#1E334A] hover:underline"
        >
          {ui.backToHub}
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#1E334A]">{copy.name}</span>
      </nav>

      {/* Tool Header */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-7 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#0F766E]">
              {ui.suiteLabel}
            </p>
            <h1 className="mt-1 flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-[#1E334A] sm:text-3xl">
              <ProductivityIcon
                icon={meta.icon}
                className="h-6 w-6 shrink-0 text-[#0F766E]"
              />
              <span>{copy.name}</span>
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
              {copy.shortDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleFav}
            aria-pressed={isFav}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors ${
              isFav
                ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#B45309]'
                : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC]'
            }`}
          >
            <Star
              className={`h-4 w-4 ${isFav ? 'fill-[#F59E0B] text-[#F59E0B]' : ''}`}
              aria-hidden="true"
            />
            <span>{isFav ? ui.favoriteRemove : ui.favoriteAdd}</span>
          </button>
        </div>

        <p className="mt-4 inline-flex items-start gap-1.5 text-xs leading-relaxed text-[#0F766E]">
          <ShieldCheck
            className="mt-0.5 h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
          />
          <span>{ui.localOnlyDesc}</span>
        </p>

        {/* Suite switcher tabs */}
        <nav
          aria-label={ui.suiteLabel}
          className="mt-5 flex flex-wrap gap-1.5 border-t border-[#F1F5F9] pt-4"
        >
          {PRODUCTIVITY_SUITE_TOOLS.map((t) => {
            const active = t.slug === slug;
            return (
              <a
                key={t.slug}
                href={toTrailingSlashPath(t.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(t.path);
                }}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#0F766E] bg-[#0F766E] text-white'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#0F766E] hover:text-[#0F766E]'
                }`}
              >
                <ProductivityIcon icon={t.icon} className="h-3.5 w-3.5" />
                <span>{ui.tools[t.slug].name}</span>
              </a>
            );
          })}
        </nav>
      </section>

      {/* Active Interactive Tool */}
      {slug === 'todo' && <ProductivityTodoTool ui={ui} />}
      {slug === 'calendar' && <ProductivityCalendarTool ui={ui} />}
      {slug === 'ledger' && (
        <ProductivityLedgerTool ui={ui} locale={locale} />
      )}
      {slug === 'habits' && <ProductivityHabitsTool ui={ui} />}
      {slug === 'focus' && <ProductivityFocusTool ui={ui} />}

      <SuiteRichGuideSection guide={PRODUCTIVITY_SUITE_ENRICHMENT[slug]} accentColor="teal" />

      {/* How-to & FAQ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 print:hidden">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">
            {ui.howToTitle}
          </h2>
          <ol className="mt-3 space-y-2 text-xs leading-relaxed text-[#475569]">
            {copy.howToSteps.map((step, i) => (
              <li key={step}>
                <span className="font-bold text-[#0F766E]">{i + 1}.</span>{' '}
                {step}
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">{ui.faqTitle}</h2>
          <div className="mt-3 space-y-3 text-xs leading-relaxed">
            {copy.faqs.map((f) => (
              <div key={f.q}>
                <p className="font-bold text-[#1E334A]">Q. {f.q}</p>
                <p className="mt-0.5 text-[#475569]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Related tools */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 print:hidden">
        <h2 className="text-sm font-bold text-[#1E334A]">{ui.relatedTitle}</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {meta.related.map((relSlug) => {
            const relMeta = getProductivityToolMetaBySlug(relSlug);
            if (!relMeta) return null;
            return (
              <a
                key={relSlug}
                href={toTrailingSlashPath(relMeta.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(relMeta.path);
                }}
                className="group flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-3 text-xs font-semibold text-[#1E334A] transition-colors hover:border-[#0F766E] hover:bg-[#F0FDFA]"
              >
                <span className="flex items-center gap-2">
                  <ProductivityIcon
                    icon={relMeta.icon}
                    className="h-4 w-4 text-[#0F766E]"
                  />
                  <span>{ui.tools[relSlug].name}</span>
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0F766E]"
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
