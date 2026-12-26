import {
  CALCULATOR_DEFINITIONS,
  type CalculatorDefinition,
} from '../config/calculatorMeta';
import {toTrailingSlashPath} from '../config/routes';

interface GuideSectionProps {
  calculator: CalculatorDefinition;
  onNavigate: (path: string) => void;
}

export function GuideSection({calculator, onNavigate}: GuideSectionProps) {
  const {guide} = calculator;

  return (
    <div id="calculation-guide" className="mt-14 border-t border-slate-200 pt-12">
      {/* 현재 선택된 계산기의 상세 계산 방법 요약 */}
      <section aria-labelledby="guide-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wide text-blue-800">
              {calculator.tabTitle} 안내 · 기준일 {calculator.lastUpdated}
            </p>
            <h2 id="guide-heading" className="mt-2 text-2xl font-bold text-slate-900">
              {guide.formulaTitle}
            </h2>
          </div>
          <a
            href={toTrailingSlashPath(calculator.path)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(calculator.path);
            }}
            className="text-sm font-semibold text-blue-900 hover:underline whitespace-nowrap shrink-0"
          >
            {calculator.tabTitle} 상세 페이지 보기
          </a>
        </div>

        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-5 py-4">
          <p className="text-xs font-semibold text-slate-500">기본 계산식</p>
          <p className="mt-1 font-mono-num text-sm font-bold text-slate-900 sm:text-base">
            {guide.formulaSummary}
          </p>
        </div>

        {/* 기준 및 요건 */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {guide.criteria.map((item, index) => (
            <article
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <p className="text-xs font-semibold text-blue-800">0{index + 1}</p>
              <h3 className="mt-2 text-base font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.detail}
              </p>
            </article>
          ))}
        </div>

        {/* 계산 예시 및 자주 묻는 질문 */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">대표 계산 예시</h3>
            <div className="mt-4 divide-y divide-slate-100">
              {guide.examples.map((ex) => (
                <div key={ex.title} className="py-3.5 first:pt-0 last:pb-0">
                  <p className="text-sm font-semibold text-slate-900">{ex.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{ex.inputSummary}</p>
                  <p className="mt-1.5 font-mono-num text-sm font-bold text-blue-900">
                    {ex.expectedOutput}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">자주 확인하는 질문</h3>
            <dl className="mt-4 divide-y divide-slate-100">
              {guide.faqs.map((faq) => (
                <div key={faq.question} className="py-3.5 first:pt-0 last:pb-0">
                  <dt className="text-sm font-semibold text-slate-900">
                    {faq.question}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 검색엔진과 사용자가 모든 계산기 설명·계산식을 읽을 수 있는 정적 요약 + 내부 링크 */}
      <section
        aria-labelledby="all-calculators-summary-heading"
        className="mt-12 border-t border-slate-200 pt-10"
      >
        <div className="max-w-3xl">
          <h2
            id="all-calculators-summary-heading"
            className="text-xl font-bold text-slate-900"
          >
            infokit 전체 급여 계산기 안내 및 계산 방법
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            infokit은 시급 환산, 주휴수당, 연장근로수당 계산 기능을 전용 상세 페이지와 함께 제공합니다. 각 계산기의 계산 기준과 상세 가이드를 확인해 보세요.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {CALCULATOR_DEFINITIONS.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-6"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {item.tabTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.seoDescription}
                </p>
                <div className="mt-4 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
                  <p className="text-xs font-semibold text-slate-500">계산 공식</p>
                  <p className="mt-1 font-mono-num text-xs font-semibold leading-relaxed text-slate-900">
                    {item.guide.formulaSummary}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-2">
                <a
                  href={toTrailingSlashPath(item.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.path);
                  }}
                  className="text-xs font-semibold text-blue-800 underline-offset-4 hover:underline"
                >
                  {item.tabTitle} 상세 페이지로 이동
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
