import type {SuiteRichGuide} from '../config/suiteEnrichment';

interface SuiteRichGuideSectionProps {
  guide: SuiteRichGuide;
  accentColor: 'emerald' | 'violet' | 'teal';
}

const ACCENT_MAP = {
  emerald: {
    box: 'border-[#CBE9DC] bg-[#F4FBF8]',
    label: 'text-[#247A59]',
    bullet: 'marker:text-[#247A59]',
  },
  violet: {
    box: 'border-[#DDD6FE] bg-[#F8F5FF]',
    label: 'text-[#664FB2]',
    bullet: 'marker:text-[#664FB2]',
  },
  teal: {
    box: 'border-[#CCFBF1] bg-[#F0FDFA]',
    label: 'text-[#0F766E]',
    bullet: 'marker:text-[#0F766E]',
  },
};

export function SuiteRichGuideSection({
  guide,
  accentColor,
}: SuiteRichGuideSectionProps) {
  const accent = ACCENT_MAP[accentColor];

  return (
    <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 print:hidden">
      <div>
        <h2 className="text-sm font-bold text-[#1E334A] sm:text-base">
          {guide.purposeTitle}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
          {guide.purposeBody}
        </p>
      </div>

      <div className={`rounded-xl border p-4 ${accent.box}`}>
        <h3 className={`text-xs font-bold ${accent.label}`}>
          {guide.exampleTitle}
        </h3>
        <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">입력 예시</p>
            <p className="mt-0.5 break-words font-mono-num text-xs font-medium text-[#1E293B]">
              {guide.exampleInput}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#64748B]">결과 예시</p>
            <p className="mt-0.5 break-words font-mono-num text-xs font-semibold text-[#1E334A]">
              {guide.exampleOutput}
            </p>
          </div>
        </div>
        {guide.exampleNote && (
          <p className="mt-2 text-[11px] leading-relaxed text-[#64748B] sm:text-xs">
            {guide.exampleNote}
          </p>
        )}
      </div>

      <div>
        <h3 className="text-xs font-bold text-[#1E334A] sm:text-sm">
          {guide.tipsTitle}
        </h3>
        <ul
          className={`mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#475569] sm:text-sm ${accent.bullet}`}
        >
          {guide.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </div>

      {guide.caution && (
        <p className="rounded-lg border border-[#F3E2D5] bg-[#FFF8F3] px-3.5 py-2.5 text-xs leading-relaxed text-[#9F5528]">
          {guide.caution}
        </p>
      )}
    </section>
  );
}
