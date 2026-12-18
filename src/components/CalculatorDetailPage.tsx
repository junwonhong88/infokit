import {ExternalLink, Star} from 'lucide-react';
import {
  CALCULATOR_DEFINITIONS,
  getCalculatorById,
} from '../config/calculatorMeta';
import type {CalculatorId} from '../types/calculator';
import {HourlyCalculator} from './HourlyCalculator';
import {WeeklyAllowanceCalculator} from './WeeklyAllowanceCalculator';
import {OvertimeCalculator} from './OvertimeCalculator';
import {SeveranceCalculator} from './SeveranceCalculator';
import {AnnualLeaveCalculator} from './AnnualLeaveCalculator';
import {MinimumWageCalculator} from './MinimumWageCalculator';
import {OrdinaryWageCalculator} from './OrdinaryWageCalculator';
import {DismissalAllowanceCalculator} from './DismissalAllowanceCalculator';

interface CalculatorDetailPageProps {
  calculatorId: CalculatorId;
  prefilledHourlyWage: number | null;
  onTransferHourlyWage: (
    hourlyWage: number,
    target: 'weekly-allowance' | 'overtime'
  ) => void;
  onNavigate: (path: string) => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

export function CalculatorDetailPage({
  calculatorId,
  prefilledHourlyWage,
  onTransferHourlyWage,
  onNavigate,
  isFavorite = false,
  onToggleFavorite,
}: CalculatorDetailPageProps) {
  const calc = getCalculatorById(calculatorId);
  const {guide} = calc;
  const relatedCalculators = CALCULATOR_DEFINITIONS.filter(
    (item) => item.id !== calc.id
  );

  return (
    <article className="space-y-10 print:space-y-0">
      {/* 1. 브레드크럼, 계산기 제목(H1), 소개, 기준일 및 업데이트 날짜 */}
      <header className="border-b border-slate-200 pb-6 print:hidden">
        <nav aria-label="현재 위치" className="flex items-center gap-2 text-xs text-slate-500">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="hover:text-slate-900 hover:underline"
          >
            홈
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/category/salary-labor"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/category/salary-labor');
            }}
            className="hover:text-slate-900 hover:underline"
          >
            {calc.categoryLabel}
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-slate-700">{calc.tabTitle}</span>
        </nav>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {calc.tabTitle}
          </h1>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-pressed={isFavorite}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap shrink-0 ${
                isFavorite
                  ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Star
                className={`h-4 w-4 shrink-0 ${
                  isFavorite ? 'fill-amber-400 text-amber-500' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span>{isFavorite ? '즐겨찾기됨' : '즐겨찾기 등록'}</span>
            </button>
          )}
        </div>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
          {calc.intro}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span>적용 기준: {calc.referenceDate}</span>
          <span aria-hidden="true">·</span>
          <span>최종 업데이트: {calc.lastUpdated}</span>
          <span aria-hidden="true">·</span>
          <span>법령·고시 개정에 따라 달라질 수 있으며 계산 결과는 참고용입니다</span>
        </div>
      </header>

      {/* 2. 실제 작동하는 계산 입력 영역 & 계산 결과 영역 */}
      <section aria-label={`${calc.tabTitle} 입력 및 결과`}>
        {calc.id === 'hourly' && (
          <HourlyCalculator onTransferHourlyWage={onTransferHourlyWage} />
        )}
        {calc.id === 'weekly-allowance' && (
          <WeeklyAllowanceCalculator prefilledHourlyWage={prefilledHourlyWage} />
        )}
        {calc.id === 'overtime' && (
          <OvertimeCalculator prefilledHourlyWage={prefilledHourlyWage} />
        )}
        {calc.id === 'severance' && <SeveranceCalculator />}
        {calc.id === 'annual-leave' && <AnnualLeaveCalculator />}
        {calc.id === 'minimum-wage' && <MinimumWageCalculator />}
        {calc.id === 'ordinary-wage' && <OrdinaryWageCalculator />}
        {calc.id === 'dismissal-allowance' && <DismissalAllowanceCalculator />}
      </section>

      {/* 3. 계산 방법과 적용 공식 */}
      <section
        aria-labelledby="detail-formula-heading"
        className="border-t border-slate-200 pt-10 print:hidden"
      >
        <h2 id="detail-formula-heading" className="text-xl font-bold text-slate-900 sm:text-2xl">
          {guide.formulaTitle}
        </h2>
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-5 py-4">
          <p className="text-xs font-semibold text-slate-500">핵심 계산식</p>
          <p className="mt-1 font-mono-num text-sm font-bold text-slate-900 sm:text-base">
            {guide.formulaSummary}
          </p>
        </div>
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700 sm:text-base">
          {guide.formulaDetails.map((detail, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-800" aria-hidden="true" />
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. 이용 방법 */}
      <section aria-labelledby="detail-howto-heading" className="border-t border-slate-200 pt-10 print:hidden">
        <h2 id="detail-howto-heading" className="text-xl font-bold text-slate-900">
          이용 방법
        </h2>
        <ol className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {guide.howToUse.map((step, idx) => (
            <li
              key={idx}
              className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700"
            >
              {step}
            </li>
          ))}
        </ol>
      </section>

      {/* 5. 구체적인 계산 사례 */}
      <section aria-labelledby="detail-examples-heading" className="border-t border-slate-200 pt-10 print:hidden">
        <h2 id="detail-examples-heading" className="text-xl font-bold text-slate-900">
          구체적인 계산 사례
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
          {guide.examples.map((ex) => (
            <div
              key={ex.title}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <h3 className="text-base font-bold text-slate-900">{ex.title}</h3>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs font-semibold text-slate-500">입력 조건</dt>
                  <dd className="mt-0.5 text-slate-800">{ex.inputSummary}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">계산 과정</dt>
                  <dd className="mt-0.5 font-mono-num text-slate-800">{ex.processSummary}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">계산 결과</dt>
                  <dd className="mt-0.5 font-mono-num font-bold text-blue-900">
                    {ex.expectedOutput}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">결과 해설</dt>
                  <dd className="mt-0.5 leading-relaxed text-slate-600">{ex.interpretation}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* 6. 주의사항 및 적용 예외 */}
      <section aria-labelledby="detail-cautions-heading" className="border-t border-slate-200 pt-10 print:hidden">
        <h2 id="detail-cautions-heading" className="text-xl font-bold text-slate-900">
          주의사항 및 적용 예외
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
          {guide.criteria.map((item, idx) => (
            <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-blue-800">0{idx + 1}</p>
              <h3 className="mt-1.5 text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.detail}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="text-sm font-bold text-slate-900">계산 시 꼭 확인할 예외 사항</h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700">
            {guide.cautions.map((caution, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-500" aria-hidden="true" />
                <span>{caution}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. 자주 묻는 질문 */}
      <section aria-labelledby="detail-faq-heading" className="border-t border-slate-200 pt-10 print:hidden">
        <h2 id="detail-faq-heading" className="text-xl font-bold text-slate-900">
          자주 묻는 질문
        </h2>
        <dl className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-6">
          {guide.faqs.map((faq) => (
            <div key={faq.question} className="py-4">
              <dt className="text-base font-semibold text-slate-900">{faq.question}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-slate-600">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 8. 공식 참고 자료와 출처 */}
      <section aria-labelledby="detail-references-heading" className="border-t border-slate-200 pt-10 print:hidden">
        <h2 id="detail-references-heading" className="text-xl font-bold text-slate-900">
          공식 참고 자료 및 출처
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          본 계산기의 공식과 설명은 아래 법령 및 공식 기관 안내 기준을 참고하여 작성되었습니다.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {guide.references.map((ref) => (
            <div key={ref.title} className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs font-semibold text-blue-800">{ref.institution}</p>
              <h3 className="mt-1 text-sm font-bold text-slate-900">{ref.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{ref.description}</p>
              {ref.url && (
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-900 hover:underline"
                >
                  <span>공식 기관 사이트 바로가기</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 9. 관련 페이지 내부 링크 */}
      <section aria-labelledby="detail-related-heading" className="border-t border-slate-200 pt-10 print:hidden">
        <h2 id="detail-related-heading" className="text-lg font-bold text-slate-900">
          함께 확인하면 좋은 계산기 및 안내
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {relatedCalculators.map((item) => (
            <a
              key={item.id}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
              }}
              className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-slate-50"
            >
              <p className="text-xs text-slate-500">{item.categoryLabel}</p>
              <p className="mt-1 text-sm font-bold text-slate-900">{item.tabTitle}</p>
              <p className="mt-1 text-xs text-slate-600">{item.shortDesc}</p>
            </a>
          ))}
          <a
            href="/disclaimer"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/disclaimer');
            }}
            className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-slate-50"
          >
            <p className="text-xs text-slate-500">안내 문서</p>
            <p className="mt-1 text-sm font-bold text-slate-900">계산 기준 및 면책 안내</p>
            <p className="mt-1 text-xs text-slate-600">
              법정 기준 적용 범위와 참고용 안내 사항을 확인하세요.
            </p>
          </a>
        </div>
      </section>
    </article>
  );
}
