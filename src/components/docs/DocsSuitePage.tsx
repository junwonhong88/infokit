import {useEffect, useState} from 'react';
import {AlertCircle, ArrowRight, ChevronRight, ShieldCheck} from 'lucide-react';
import {
  getDocsSuiteStrings,
  getDocsToolMetaBySlug,
  type DocsToolSlug,
} from '../../config/docsSuiteMeta';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {loadSavedLocalePreference} from '../../utils/geoDetection';
import {toTrailingSlashPath} from '../../config/routes';
import {BusinessDocTool} from './DocsBusinessTools';
import {
  ChecklistTool,
  ContractsTool,
  DocsTemplatesTool,
  MeetingMinutesTool,
  WorkLogTool,
} from './DocsOfficeTools';
import {DOCS_SUITE_ENRICHMENT} from '../../config/suiteEnrichment';
import {SuiteRichGuideSection} from '../SuiteRichGuideSection';

interface DocsSuitePageProps {
  slug: DocsToolSlug;
  onNavigate: (path: string) => void;
}

export function DocsSuitePage({slug, onNavigate}: DocsSuitePageProps) {
  const [locale, setLocale] = useState<GlobalLocaleCode>('ko-KR');

  useEffect(() => {
    const saved = loadSavedLocalePreference();
    if (saved) setLocale(saved);
  }, []);

  const meta = getDocsToolMetaBySlug(slug);
  if (!meta) return null;

  const ui = getDocsSuiteStrings(locale);
  const title = ui.toolNames[slug];
  const desc = ui.toolDescs[slug];

  return (
    <div className="space-y-7">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B] print:hidden"
      >
        <a
          href="/platform/docs/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/platform/docs');
          }}
          className="hover:text-[#1E334A] hover:underline"
        >
          {ui.backToDocs}
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#1E334A]">{title}</span>
      </nav>

      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 print:hidden">
        <p className="text-xs font-semibold text-[#664FB2]">{ui.suiteLabel}</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E334A] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
          {desc}
        </p>

        <div className="mt-4 flex flex-col gap-2 text-xs">
          <p className="inline-flex items-start gap-1.5 text-[#1E5C43]">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{ui.localNotice}</span>
          </p>
          {meta.isNonStatutoryNotice && (
            <p className="inline-flex items-start gap-1.5 text-[#9F5528]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{ui.nonStatutoryNotice}</span>
            </p>
          )}
          {meta.isLegalNotice && (
            <p className="inline-flex items-start gap-1.5 text-[#9F5528]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{ui.legalNotice}</span>
            </p>
          )}
        </div>
      </section>

      {(slug === 'quotation' ||
        slug === 'invoice' ||
        slug === 'receipt' ||
        slug === 'transaction-statement') && (
        <BusinessDocTool slug={slug} locale={locale} onNavigate={onNavigate} />
      )}
      {slug === 'contracts' && <ContractsTool locale={locale} />}
      {slug === 'meeting-minutes' && <MeetingMinutesTool locale={locale} />}
      {slug === 'work-log' && <WorkLogTool locale={locale} />}
      {slug === 'checklist' && <ChecklistTool locale={locale} />}
      {slug === 'templates' && (
        <DocsTemplatesTool locale={locale} onNavigate={onNavigate} />
      )}

      <SuiteRichGuideSection guide={DOCS_SUITE_ENRICHMENT[slug]} accentColor="violet" />

      {/* How-to & FAQ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 print:hidden">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">{ui.howToTitle}</h2>
          <ol className="mt-3 space-y-2 text-xs leading-relaxed text-[#475569]">
            {meta.howToKo.map((step, i) => (
              <li key={step}>
                <span className="font-bold text-[#664FB2]">{i + 1}.</span> {step}
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">{ui.faqTitle}</h2>
          <div className="mt-3 space-y-3 text-xs leading-relaxed">
            {meta.faqsKo.map((f) => (
              <div key={f.q}>
                <p className="font-bold text-[#1E334A]">Q. {f.q}</p>
                <p className="mt-0.5 text-[#475569]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Related Document Tools */}
      <section className="border-t border-[#E2E8F0] pt-6 print:hidden">
        <h2 className="text-sm font-bold text-[#1E334A]">{ui.relatedTitle}</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {meta.related.map((rSlug) => {
            const rel = getDocsToolMetaBySlug(rSlug);
            if (!rel) return null;
            return (
              <a
                key={rSlug}
                href={toTrailingSlashPath(rel.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(rel.path);
                }}
                className="group flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#664FB2]"
              >
                <span className="text-sm font-bold text-[#1E334A] group-hover:text-[#664FB2]">
                  {ui.toolNames[rSlug]}
                </span>
                <ArrowRight className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
