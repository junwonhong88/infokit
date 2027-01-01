import {useEffect, useState} from 'react';
import {ArrowRight, ChevronRight, ShieldCheck} from 'lucide-react';
import {
  getExcelSuiteStrings,
  getExcelToolMetaBySlug,
  type ExcelToolSlug,
} from '../../config/excelSuiteMeta';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {loadSavedLocalePreference} from '../../utils/geoDetection';
import {toTrailingSlashPath} from '../../config/routes';
import {
  ExcelFormulaGeneratorTool,
  ExcelFunctionsTool,
  ExcelPracticeLabTool,
} from './ExcelFunctionsTools';
import {
  ExcelCsvEditorTool,
  ExcelDataAnalyzerTool,
  ExcelTemplatesTool,
} from './ExcelDataTools';
import {EXCEL_SUITE_ENRICHMENT} from '../../config/suiteEnrichment';
import {SuiteRichGuideSection} from '../SuiteRichGuideSection';

interface ExcelSuitePageProps {
  slug: ExcelToolSlug;
  onNavigate: (path: string) => void;
}

export function ExcelSuitePage({slug, onNavigate}: ExcelSuitePageProps) {
  const [locale, setLocale] = useState<GlobalLocaleCode>('ko-KR');

  useEffect(() => {
    const saved = loadSavedLocalePreference();
    if (saved) setLocale(saved);
  }, []);

  const meta = getExcelToolMetaBySlug(slug);
  if (!meta) return null;

  const ui = getExcelSuiteStrings(locale);
  const title = ui.toolNames[slug];
  const desc = ui.toolDescs[slug];

  return (
    <div className="space-y-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B] print:hidden">
        <a
          href="/platform/excel/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/platform/excel');
          }}
          className="hover:text-[#1E334A] hover:underline"
        >
          {ui.backToExcel}
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#1E334A]">{title}</span>
      </nav>

      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <p className="text-xs font-bold text-[#247A59]">{ui.suiteLabel}</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E334A] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
          {desc}
          {slug === 'functions' && locale === 'ko-KR' && (
            <> 아래 <strong>엑셀 함수 정리표</strong>에서 필수 함수별 한 줄 설명을 빠르게 훑어보고, 각 행의 링크를 눌러 문법과 실무 예제로 바로 이동하세요.</>
          )}
        </p>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#CBE9DC] bg-[#EAF6F1] px-3 py-1 text-xs font-semibold text-[#1E5C43]">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{ui.localNotice}</span>
        </div>
      </section>

      {slug === 'functions' && <ExcelFunctionsTool locale={locale} onNavigate={onNavigate} />}
      {slug === 'formula-generator' && <ExcelFormulaGeneratorTool locale={locale} />}
      {slug === 'practice' && <ExcelPracticeLabTool locale={locale} />}
      {slug === 'editor' && <ExcelCsvEditorTool locale={locale} onNavigate={onNavigate} />}
      {slug === 'analyzer' && <ExcelDataAnalyzerTool locale={locale} />}
      {slug === 'templates' && <ExcelTemplatesTool locale={locale} onNavigate={onNavigate} />}

      <SuiteRichGuideSection guide={EXCEL_SUITE_ENRICHMENT[slug]} accentColor="emerald" />

      {/* How-to & FAQ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 print:hidden">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">{ui.howToTitle}</h2>
          <ol className="mt-3 space-y-2 text-xs leading-relaxed text-[#475569]">
            {meta.howToKo.map((step, i) => (
              <li key={step}>
                <span className="font-bold text-[#247A59]">{i + 1}.</span> {step}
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

      {/* Related Tools */}
      <section className="border-t border-[#E2E8F0] pt-6 print:hidden">
        <h2 className="text-sm font-bold text-[#1E334A]">{ui.relatedTitle}</h2>
        {slug === 'functions' && locale === 'ko-KR' && (
          <p className="mt-1.5 text-xs text-[#64748B]">
            엑셀 함수 정리표와 함께 아래 수식 생성기·실습실·편집기를 활용하면 조건별 수식을 바로 만들고 테스트할 수 있습니다.
          </p>
        )}
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {meta.related.map((rSlug) => {
            const rel = getExcelToolMetaBySlug(rSlug);
            if (!rel) return null;
            return (
              <a
                key={rSlug}
                href={toTrailingSlashPath(rel.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(rel.path);
                }}
                className="group flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 hover:border-[#247A59]"
              >
                <span className="text-sm font-bold text-[#1E334A] group-hover:text-[#247A59]">
                  {ui.toolNames[rSlug]}
                </span>
                <ArrowRight className="h-4 w-4 text-[#64748B]" />
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
