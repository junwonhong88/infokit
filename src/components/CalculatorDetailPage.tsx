import {ArrowRight, ExternalLink, Star} from 'lucide-react';
import {
  CALCULATOR_DEFINITIONS,
  getCalculatorById,
} from '../config/calculatorMeta';
import type {CalculatorId} from '../types/calculator';
import {CATEGORY_COLOR_THEME, ToolIconBadge} from './CategoryIcon';
import {HourlyCalculator} from './HourlyCalculator';
import {WeeklyAllowanceCalculator} from './WeeklyAllowanceCalculator';
import {OvertimeCalculator} from './OvertimeCalculator';
import {SeveranceCalculator} from './SeveranceCalculator';
import {AnnualLeaveCalculator} from './AnnualLeaveCalculator';
import {MinimumWageCalculator} from './MinimumWageCalculator';
import {OrdinaryWageCalculator} from './OrdinaryWageCalculator';
import {DismissalAllowanceCalculator} from './DismissalAllowanceCalculator';
import {SocialInsuranceCalculator} from './SocialInsuranceCalculator';
import {FreelancerTaxCalculator} from './FreelancerTaxCalculator';
import {SalaryAfterTaxCalculator} from './SalaryAfterTaxCalculator';
import {VatCalculator} from './VatCalculator';
import {ComprehensiveIncomeTaxCalculator} from './ComprehensiveIncomeTaxCalculator';
import {LoanInterestCalculator} from './LoanInterestCalculator';
import {LoanComparisonCalculator} from './LoanComparisonCalculator';
import {DepositInterestCalculator} from './DepositInterestCalculator';
import {DsrCalculator} from './DsrCalculator';
import {CardInstallmentCalculator} from './CardInstallmentCalculator';
import {MortgageCalculator} from './MortgageCalculator';
import {JeonseLoanCalculator} from './JeonseLoanCalculator';
import {JeonseVsRentCalculator} from './JeonseVsRentCalculator';
import {RealEstateFeeCalculator} from './RealEstateFeeCalculator';
import {AcquisitionTaxCalculator} from './AcquisitionTaxCalculator';
import {AreaConverterCalculator} from './AreaConverterCalculator';
import {CarLoanCalculator} from './CarLoanCalculator';
import {CarAcquisitionTaxCalculator} from './CarAcquisitionTaxCalculator';
import {CarTaxCalculator} from './CarTaxCalculator';
import {CarMaintenanceCalculator} from './CarMaintenanceCalculator';
import {CarPurchaseComparisonCalculator} from './CarPurchaseComparisonCalculator';
import {PercentCalculator} from './PercentCalculator';
import {DiscountCalculator} from './DiscountCalculator';
import {DateCalculator} from './DateCalculator';
import {BusinessDaysCalculator} from './BusinessDaysCalculator';
import {UnitConverterCalculator} from './UnitConverterCalculator';
import {ElectricityBillCalculator} from './ElectricityBillCalculator';
import {FuelCostCalculator} from './FuelCostCalculator';
import {CharacterCounterCalculator} from './CharacterCounterCalculator';
import {QrGeneratorCalculator} from './QrGeneratorCalculator';
import {PasswordGeneratorCalculator} from './PasswordGeneratorCalculator';
import {TextDiffCalculator} from './TextDiffCalculator';
import {JsonFormatterCalculator} from './JsonFormatterCalculator';
import {UrlEncoderCalculator} from './UrlEncoderCalculator';
import {SleepCalculator} from './SleepCalculator';
import {BmrCalculator} from './BmrCalculator';
import {RunningPaceCalculator} from './RunningPaceCalculator';
import {BabyAgeCalculator} from './BabyAgeCalculator';
import {PetAgeCalculator} from './PetAgeCalculator';
import {SalaryIncreaseCalculator} from './SalaryIncreaseCalculator';
import {StockAverageCalculator} from './StockAverageCalculator';
import {DividendCalculator} from './DividendCalculator';
import {CarMaintenanceExtendedCalculator} from './CarMaintenanceExtendedCalculator';
import {CarInstallmentExtendedCalculator} from './CarInstallmentExtendedCalculator';
import {PdfMergeTool} from './PdfMergeTool';
import {PdfSplitTool} from './PdfSplitTool';
import {ImageToPdfTool} from './ImageToPdfTool';
import {DocumentGeneratorTool} from './DocumentGeneratorTool';
import {CsvExcelConverterTool} from './CsvExcelConverterTool';
import {ImageCompressorTool} from './ImageCompressorTool';
import {SplitBillCalculator} from './SplitBillCalculator';
import {RandomPickerTool} from './RandomPickerTool';
import {UnitPriceCalculator} from './UnitPriceCalculator';
import {sanitizeExternalUrl} from '../utils/security';
import {toTrailingSlashPath} from '../config/routes';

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
  const categoryPath = `/category/${calc.categoryId}`;
  const relatedCalculators = CALCULATOR_DEFINITIONS.filter(
    (item) => item.id !== calc.id
  )
    .sort((a, b) => {
      const aSame = a.categoryId === calc.categoryId ? 0 : 1;
      const bSame = b.categoryId === calc.categoryId ? 0 : 1;
      return aSame - bSame;
    })
    .slice(0, 7);

  return (
    <article className="space-y-8 sm:space-y-10 print:space-y-0">
      {/* 1. 브레드크럼, 계산기 제목(H1), 소개, 기준일 및 업데이트 날짜 */}
      <header className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <nav aria-label="현재 위치" className="flex items-center gap-2 text-xs text-[#718096]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="hover:text-[#263B53] hover:underline"
          >
            홈
          </a>
          <span aria-hidden="true">/</span>
          <a
            href={toTrailingSlashPath(categoryPath)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(categoryPath);
            }}
            className="hover:text-[#263B53] hover:underline"
          >
            {calc.categoryLabel}
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#273444]">{calc.tabTitle}</span>
        </nav>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <ToolIconBadge
              calculatorId={calc.id}
              categoryId={calc.categoryId}
              size="lg"
            />
            <h1 className="text-2xl font-bold tracking-tight text-[#273444] sm:text-4xl">
              {calc.tabTitle}
            </h1>
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-pressed={isFavorite}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap shrink-0 ${
                isFavorite
                  ? 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100'
                  : 'border-[#E2E8F0] bg-[#F4F6F8] text-[#273444] hover:border-[#CBD5E1] hover:bg-[#E8EFF5]'
              }`}
            >
              <Star
                className={`h-4 w-4 shrink-0 ${
                  isFavorite ? 'fill-amber-400 text-amber-500' : 'text-[#718096]'
                }`}
                aria-hidden="true"
              />
              <span>{isFavorite ? '즐겨찾기됨' : '즐겨찾기 등록'}</span>
            </button>
          )}
        </div>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#718096] sm:text-lg">
          {calc.intro}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E2E8F0]/80 pt-3.5 text-xs text-[#718096]">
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
        {calc.id === 'social-insurance' && <SocialInsuranceCalculator />}
        {calc.id === 'freelancer-tax' && <FreelancerTaxCalculator />}
        {calc.id === 'salary-after-tax' && <SalaryAfterTaxCalculator />}
        {calc.id === 'vat' && <VatCalculator />}
        {calc.id === 'income-tax' && <ComprehensiveIncomeTaxCalculator />}
        {calc.id === 'loan-interest' && <LoanInterestCalculator />}
        {calc.id === 'loan-comparison' && <LoanComparisonCalculator />}
        {calc.id === 'deposit-interest' && <DepositInterestCalculator />}
        {calc.id === 'dsr-calculator' && <DsrCalculator />}
        {calc.id === 'card-installment' && <CardInstallmentCalculator />}
        {calc.id === 'mortgage-calculator' && <MortgageCalculator />}
        {calc.id === 'jeonse-loan' && <JeonseLoanCalculator />}
        {calc.id === 'jeonse-vs-rent' && <JeonseVsRentCalculator />}
        {calc.id === 'real-estate-fee' && <RealEstateFeeCalculator />}
        {calc.id === 'acquisition-tax' && <AcquisitionTaxCalculator />}
        {calc.id === 'area-converter' && <AreaConverterCalculator />}
        {calc.id === 'car-loan' && <CarLoanCalculator />}
        {calc.id === 'car-acquisition-tax' && <CarAcquisitionTaxCalculator />}
        {calc.id === 'car-tax' && <CarTaxCalculator />}
        {calc.id === 'car-maintenance' && <CarMaintenanceCalculator />}
        {calc.id === 'car-purchase-comparison' && <CarPurchaseComparisonCalculator />}
        {calc.id === 'percent-calculator' && <PercentCalculator />}
        {calc.id === 'discount-calculator' && <DiscountCalculator />}
        {calc.id === 'date-calculator' && <DateCalculator />}
        {calc.id === 'business-days' && <BusinessDaysCalculator />}
        {calc.id === 'unit-converter' && <UnitConverterCalculator />}
        {calc.id === 'electricity-bill' && <ElectricityBillCalculator />}
        {calc.id === 'fuel-cost' && <FuelCostCalculator />}
        {calc.id === 'character-counter' && <CharacterCounterCalculator />}
        {calc.id === 'qr-generator' && <QrGeneratorCalculator />}
        {calc.id === 'password-generator' && <PasswordGeneratorCalculator />}
        {calc.id === 'text-diff' && <TextDiffCalculator />}
        {calc.id === 'json-formatter' && <JsonFormatterCalculator />}
        {calc.id === 'url-encoder' && <UrlEncoderCalculator />}
        {calc.id === 'sleep-calculator' && <SleepCalculator />}
        {calc.id === 'bmr-calculator' && <BmrCalculator />}
        {calc.id === 'running-pace-calculator' && <RunningPaceCalculator />}
        {calc.id === 'baby-age-calculator' && <BabyAgeCalculator />}
        {calc.id === 'pet-age-calculator' && <PetAgeCalculator />}
        {calc.id === 'salary-increase-calculator' && <SalaryIncreaseCalculator />}
        {calc.id === 'stock-average-calculator' && <StockAverageCalculator />}
        {calc.id === 'dividend-calculator' && <DividendCalculator />}
        {calc.id === 'car-maintenance-calculator' && <CarMaintenanceExtendedCalculator />}
        {calc.id === 'car-installment-calculator' && <CarInstallmentExtendedCalculator />}
        {calc.id === 'pdf-merge' && <PdfMergeTool />}
        {calc.id === 'pdf-split' && <PdfSplitTool />}
        {calc.id === 'image-to-pdf' && <ImageToPdfTool />}
        {calc.id === 'document-generator' && <DocumentGeneratorTool />}
        {calc.id === 'csv-excel-converter' && <CsvExcelConverterTool />}
        {calc.id === 'image-compressor' && <ImageCompressorTool />}
        {calc.id === 'split-bill-calculator' && <SplitBillCalculator />}
        {calc.id === 'random-picker' && <RandomPickerTool />}
        {calc.id === 'unit-price-calculator' && <UnitPriceCalculator />}
      </section>

      {calc.id === 'salary-after-tax' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(38,59,83,0.04)] sm:px-6 print:hidden">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#1E334A]">
              연봉별 월 실수령액을 표로 한눈에 보고 싶으신가요?
            </p>
            <p className="mt-0.5 text-xs text-[#64748B]">
              2,400만 원~1억 2,000만 원 (100만 원 단위 · 본인 1명 · 비과세 식대 20만 원 · 퇴직금 별도)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/salary-table/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/salary-table');
              }}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#2B63B8] transition-colors hover:border-[#3975C6] hover:bg-[#EEF4FC] sm:text-sm"
            >
              <span>연봉별 실수령액 표 보기</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
            <a
              href="/monthly-salary-table/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/monthly-salary-table');
              }}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#2B63B8] transition-colors hover:border-[#3975C6] hover:bg-[#EEF4FC] sm:text-sm"
            >
              <span>월급별 실수령액 표 보기</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* 3. 사용 목적·상황 및 입력 항목 안내 */}
      <section
        aria-labelledby="detail-context-heading"
        className="grid grid-cols-1 gap-5 lg:grid-cols-2 print:hidden"
      >
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(38,59,83,0.04)] sm:p-7">
          <h2 id="detail-context-heading" className="text-lg font-bold text-[#273444] sm:text-xl">
            언제 사용하면 좋은가요?
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#273444]">
            {guide.useCases.map((useCase, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" aria-hidden="true" />
                <span>{useCase}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(38,59,83,0.04)] sm:p-7">
          <h2 className="text-lg font-bold text-[#273444] sm:text-xl">
            입력 항목 안내
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            {guide.inputGuide.map((item) => (
              <div key={item.field} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
                <dt className="font-semibold text-[#263B53]">{item.field}</dt>
                <dd className="mt-1 leading-relaxed text-[#718096]">{item.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 4. 계산 방법과 적용 공식 */}
      <section
        aria-labelledby="detail-formula-heading"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <h2 id="detail-formula-heading" className="text-xl font-bold text-[#273444] sm:text-2xl">
          {guide.formulaTitle}
        </h2>
        <div className="mt-4 rounded-xl border border-[#CBD5E1]/70 bg-[#E8EFF5]/55 px-5 py-4">
          <p className="text-xs font-semibold text-[#638F8A]">핵심 계산식</p>
          <p className="mt-1 font-mono-num text-sm font-bold text-[#263B53] sm:text-base">
            {guide.formulaSummary}
          </p>
        </div>
        <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-[#273444] sm:text-base">
          {guide.formulaDetails.map((detail, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#638F8A]" aria-hidden="true" />
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. 이용 방법 및 결과값 해석 방법 */}
      <section
        aria-labelledby="detail-howto-heading"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <h2 id="detail-howto-heading" className="text-xl font-bold text-[#273444]">
          이용 방법
        </h2>
        <ol className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {guide.howToUse.map((step, idx) => (
            <li
              key={idx}
              className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-4 text-sm leading-relaxed text-[#273444]"
            >
              {step}
            </li>
          ))}
        </ol>

        <div className="mt-6 border-t border-[#E2E8F0] pt-5">
          <h3 className="text-base font-bold text-[#273444]">결과값 해석 방법</h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#273444]">
            {guide.resultGuide.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#638F8A]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. 구체적인 계산 사례 */}
      <section aria-labelledby="detail-examples-heading" className="space-y-4 print:hidden">
        <h2 id="detail-examples-heading" className="text-xl font-bold text-[#273444]">
          구체적인 계산 사례
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {guide.examples.map((ex) => (
            <div
              key={ex.title}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(38,59,83,0.04)]"
            >
              <h3 className="text-base font-bold text-[#273444]">{ex.title}</h3>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs font-semibold text-[#718096]">입력 조건</dt>
                  <dd className="mt-0.5 text-[#273444]">{ex.inputSummary}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#718096]">계산 과정</dt>
                  <dd className="mt-0.5 font-mono-num text-[#273444]">{ex.processSummary}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#718096]">계산 결과</dt>
                  <dd className="mt-0.5 font-mono-num font-bold text-[#263B53]">
                    {ex.expectedOutput}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#718096]">결과 해설</dt>
                  <dd className="mt-0.5 leading-relaxed text-[#718096]">{ex.interpretation}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* 7. 주의사항 및 적용 예외 */}
      <section aria-labelledby="detail-cautions-heading" className="space-y-4 print:hidden">
        <h2 id="detail-cautions-heading" className="text-xl font-bold text-[#273444]">
          주의사항 및 적용 예외
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {guide.criteria.map((item, idx) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(38,59,83,0.04)]"
            >
              <p className="text-xs font-semibold text-[#638F8A]">0{idx + 1}</p>
              <h3 className="mt-1.5 text-sm font-bold text-[#273444]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#718096]">{item.detail}</p>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <h3 className="text-sm font-bold text-[#273444]">계산 시 꼭 확인할 예외 사항</h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#273444]">
            {guide.cautions.map((caution, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#638F8A]" aria-hidden="true" />
                <span>{caution}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8. 자주 묻는 질문 */}
      <section aria-labelledby="detail-faq-heading" className="space-y-4 print:hidden">
        <h2 id="detail-faq-heading" className="text-xl font-bold text-[#273444]">
          자주 묻는 질문
        </h2>
        <dl className="divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white px-6 shadow-[0_1px_3px_rgba(38,59,83,0.04)]">
          {guide.faqs.map((faq) => (
            <div key={faq.question} className="py-5">
              <dt className="text-base font-semibold text-[#273444]">{faq.question}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-[#718096]">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 9. 공식 참고 자료와 출처 */}
      <section
        aria-labelledby="detail-references-heading"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <h2 id="detail-references-heading" className="text-xl font-bold text-[#273444]">
          공식 참고 자료 및 출처
        </h2>
        <p className="mt-2 text-sm text-[#718096]">
          본 계산기의 공식과 설명은 아래 법령 및 공식 기관 안내 기준을 참고하여 작성되었습니다.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {guide.references.map((ref) => {
            const safeUrl = sanitizeExternalUrl(ref.url);
            return (
              <div key={ref.title} className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-5">
                <p className="text-xs font-semibold text-[#638F8A]">{ref.institution}</p>
                <h3 className="mt-1 text-sm font-bold text-[#273444]">{ref.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#718096]">{ref.description}</p>
                {safeUrl && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#263B53] hover:underline"
                  >
                    <span>공식 기관 사이트 바로가기</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. 관련 페이지 내부 링크 */}
      <section aria-labelledby="detail-related-heading" className="space-y-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="detail-related-heading" className="text-lg font-bold text-[#273444]">
            함께 확인하면 좋은 계산기 및 안내
          </h2>
          <a
            href={toTrailingSlashPath(categoryPath)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(categoryPath);
            }}
            className="text-xs font-semibold text-[#263B53] hover:underline"
          >
            {calc.categoryLabel} 카테고리 전체 보기 &rarr;
          </a>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {relatedCalculators.map((item) => {
            const itemTheme = CATEGORY_COLOR_THEME[item.categoryId];
            return (
              <a
                key={item.id}
                href={toTrailingSlashPath(item.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.path);
                }}
                className="group rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(38,59,83,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_20px_-8px_rgba(38,59,83,0.10)]"
              >
                <div className="flex items-center gap-2.5">
                  <ToolIconBadge
                    calculatorId={item.id}
                    categoryId={item.categoryId}
                    size="sm"
                    className="group-hover:scale-105"
                  />
                  <p className={`text-xs font-semibold ${itemTheme.textClass}`}>
                    {item.categoryLabel}
                  </p>
                </div>
                <p className="mt-3 text-sm font-bold text-[#273444] group-hover:text-[#263B53]">
                  {item.tabTitle}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#718096]">{item.shortDesc}</p>
              </a>
            );
          })}
          <a
            href="/disclaimer/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/disclaimer');
            }}
            className="group rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(38,59,83,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_20px_-8px_rgba(38,59,83,0.10)]"
          >
            <div className="flex items-center gap-2.5">
              <ToolIconBadge
                toolId="tool-contract-checklist"
                categoryId="info-docs"
                size="sm"
                className="group-hover:scale-105"
              />
              <p className={`text-xs font-semibold ${CATEGORY_COLOR_THEME['info-docs'].textClass}`}>
                안내 문서
              </p>
            </div>
            <p className="mt-3 text-sm font-bold text-[#273444] group-hover:text-[#263B53]">
              계산 기준 및 면책 안내
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#718096]">
              법정 기준 적용 범위와 참고용 안내 사항을 확인하세요.
            </p>
          </a>
        </div>
      </section>
    </article>
  );
}
