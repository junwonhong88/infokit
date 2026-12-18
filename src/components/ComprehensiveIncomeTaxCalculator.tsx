import React, {useState} from 'react';
import {Calculator, Info, RotateCcw} from 'lucide-react';
import {INCOME_TAX_ANNUAL_CONSTANTS} from '../config/taxInsuranceRates';
import type {ComprehensiveIncomeTaxResult, IncomeTaxYear} from '../types/calculator';
import {formatWon, parseNumberInput} from '../utils/formatters';
import {calculateComprehensiveIncomeTax} from '../utils/taxInsuranceCalculations';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

interface IncomeTaxErrors {
  businessRevenue?: string;
  businessExpenses?: string;
  wageGross?: string;
  otherRevenue?: string;
  otherExpenses?: string;
  personalDeductionCount?: string;
  additionalIncomeDeductions?: string;
  childrenUnder20Count?: string;
  additionalTaxCredits?: string;
  prepaidTax?: string;
  form?: string;
}

export function ComprehensiveIncomeTaxCalculator() {
  const [taxYear, setTaxYear] = useState<IncomeTaxYear>('2025');
  const [businessRevenueStr, setBusinessRevenueStr] = useState<string>('');
  const [businessExpensesStr, setBusinessExpensesStr] = useState<string>('');
  const [wageGrossStr, setWageGrossStr] = useState<string>('');
  const [otherRevenueStr, setOtherRevenueStr] = useState<string>('');
  const [otherExpensesStr, setOtherExpensesStr] = useState<string>('');
  const [personalCountStr, setPersonalCountStr] = useState<string>('1');
  const [additionalIncomeDedStr, setAdditionalIncomeDedStr] = useState<string>('');
  const [childrenStr, setChildrenStr] = useState<string>('0');
  const [additionalTaxCreditStr, setAdditionalTaxCreditStr] = useState<string>('');
  const [prepaidTaxStr, setPrepaidTaxStr] = useState<string>('');

  const [errors, setErrors] = useState<IncomeTaxErrors>({});
  const [result, setResult] = useState<ComprehensiveIncomeTaxResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleApply60PercentOtherExpense = () => {
    const otherRev = parseNumberInput(otherRevenueStr);
    if (!Number.isFinite(otherRev) || otherRev <= 0) return;
    const sixtyPercent = Math.round(
      otherRev * INCOME_TAX_ANNUAL_CONSTANTS.defaultOtherIncomeExpenseRate
    );
    setOtherExpensesStr(sixtyPercent.toLocaleString('ko-KR'));
    setErrors((prev) => ({...prev, otherExpenses: undefined, form: undefined}));
    markDirty();
  };

  const parseOptionalMoney = (raw: string): number => {
    if (raw.trim() === '') return 0;
    return parseNumberInput(raw);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const businessRevenue = parseOptionalMoney(businessRevenueStr);
    const businessExpenses = parseOptionalMoney(businessExpensesStr);
    const wageGross = parseOptionalMoney(wageGrossStr);
    const otherRevenue = parseOptionalMoney(otherRevenueStr);
    const otherExpenses = parseOptionalMoney(otherExpensesStr);
    const personalDeductionCount = parseNumberInput(personalCountStr);
    const additionalIncomeDeductions = parseOptionalMoney(additionalIncomeDedStr);
    const childrenUnder20Count =
      childrenStr.trim() === '' ? 0 : parseNumberInput(childrenStr);
    const additionalTaxCredits = parseOptionalMoney(additionalTaxCreditStr);
    const prepaidTax = parseOptionalMoney(prepaidTaxStr);

    const nextErrors: IncomeTaxErrors = {};

    if (!Number.isFinite(businessRevenue) || businessRevenue < 0) {
      nextErrors.businessRevenue = '사업소득 총수입금액은 0원 이상 입력해 주세요.';
    }
    if (!Number.isFinite(businessExpenses) || businessExpenses < 0) {
      nextErrors.businessExpenses = '사업소득 필요경비는 0원 이상 입력해 주세요.';
    }
    if (!Number.isFinite(wageGross) || wageGross < 0) {
      nextErrors.wageGross = '근로소득 총급여액은 0원 이상 입력해 주세요.';
    }
    if (!Number.isFinite(otherRevenue) || otherRevenue < 0) {
      nextErrors.otherRevenue = '기타소득 총수입금액은 0원 이상 입력해 주세요.';
    }
    if (!Number.isFinite(otherExpenses) || otherExpenses < 0) {
      nextErrors.otherExpenses = '기타소득 필요경비는 0원 이상 입력해 주세요.';
    }
    if (
      !Number.isFinite(personalDeductionCount) ||
      !Number.isInteger(personalDeductionCount) ||
      personalDeductionCount < 1 ||
      personalDeductionCount > 20
    ) {
      nextErrors.personalDeductionCount = '기본공제 인원은 본인 포함 1~20명 정수로 입력해 주세요.';
    }
    if (!Number.isFinite(additionalIncomeDeductions) || additionalIncomeDeductions < 0) {
      nextErrors.additionalIncomeDeductions = '추가 소득공제는 0원 이상 입력해 주세요.';
    }
    if (
      !Number.isFinite(childrenUnder20Count) ||
      !Number.isInteger(childrenUnder20Count) ||
      childrenUnder20Count < 0
    ) {
      nextErrors.childrenUnder20Count = '8~20세 자녀 수는 0 이상 정수로 입력해 주세요.';
    } else if (
      Number.isFinite(personalDeductionCount) &&
      childrenUnder20Count > Math.max(0, personalDeductionCount - 1)
    ) {
      nextErrors.childrenUnder20Count =
        '자녀 수는 본인 제외 기본공제 인원(총 기본공제 인원 - 1) 이하로 입력해 주세요.';
    }
    if (!Number.isFinite(additionalTaxCredits) || additionalTaxCredits < 0) {
      nextErrors.additionalTaxCredits = '추가 세액공제는 0원 이상 입력해 주세요.';
    }
    if (!Number.isFinite(prepaidTax) || prepaidTax < 0) {
      nextErrors.prepaidTax = '기납부세액은 0원 이상 입력해 주세요.';
    }

    if (
      Object.keys(nextErrors).length === 0 &&
      businessRevenue === 0 &&
      wageGross === 0 &&
      otherRevenue === 0
    ) {
      nextErrors.form = '사업소득·근로소득·기타소득 중 최소 한 가지 이상의 수입 금액을 입력해 주세요.';
    } else if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateComprehensiveIncomeTax({
      taxYear,
      businessRevenue,
      businessExpenses,
      wageGross,
      otherRevenue,
      otherExpenses,
      personalDeductionCount,
      additionalIncomeDeductions,
      childrenUnder20Count,
      additionalTaxCredits,
      prepaidTax,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setTaxYear('2025');
    setBusinessRevenueStr('');
    setBusinessExpensesStr('');
    setWageGrossStr('');
    setOtherRevenueStr('');
    setOtherExpensesStr('');
    setPersonalCountStr('1');
    setAdditionalIncomeDedStr('');
    setChildrenStr('0');
    setAdditionalTaxCreditStr('');
    setPrepaidTaxStr('');
    setErrors({});
    setResult(null);
    setIsStale(false);
  };

  return (
    <div>
      <form
        onSubmit={handleCalculate}
        noValidate
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <div className="border-b border-[#E2E8F0] pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#273444]">종합소득세 예상 계산기</h2>
              <p className="mt-1 text-sm text-[#718096]">
                연간 사업소득·근로소득·기타소득과 필요경비, 기본·인적공제 및 추가 공제 항목을 입력해 예상 종합소득세를 계산합니다.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {(['2025', '2026'] as IncomeTaxYear[]).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setTaxYear(yr);
                    markDirty();
                  }}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                    taxYear === yr
                      ? 'border-[#31966B] bg-[#ECF7F2] text-[#1D4B43] ring-1 ring-[#31966B]'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  {yr}년 귀속
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 1. 소득 입력 영역 */}
        <div className="mt-6 space-y-5">
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-5">
            <h3 className="text-sm font-bold text-[#273444]">1. 사업소득 (프리랜서 · 개인사업자)</h3>
            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
              <NumberInputField
                id="cit-business-rev"
                label="사업소득 총수입금액 (연 매출)"
                value={businessRevenueStr}
                onChange={(val) => {
                  setBusinessRevenueStr(val);
                  setErrors((prev) => ({...prev, businessRevenue: undefined, form: undefined}));
                  markDirty();
                }}
                unit="원"
                placeholder="미입력 시 0원"
                error={errors.businessRevenue}
                presets={[
                  {label: '3,000만원', value: '30,000,000'},
                  {label: '5,000만원', value: '50,000,000'},
                  {label: '8,000만원', value: '80,000,000'},
                ]}
              />

              <NumberInputField
                id="cit-business-exp"
                label="사업소득 필요경비 (장부·경비율 추계)"
                value={businessExpensesStr}
                onChange={(val) => {
                  setBusinessExpensesStr(val);
                  setErrors((prev) => ({...prev, businessExpenses: undefined, form: undefined}));
                  markDirty();
                }}
                unit="원"
                placeholder="미입력 시 0원"
                error={errors.businessExpenses}
                helperText="매입·임차료·단순경비율 등 사업 관련 필요경비를 입력하세요."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-5">
              <h3 className="text-sm font-bold text-[#273444]">2. 근로소득 (선택 · 합산 과세)</h3>
              <div className="mt-4">
                <NumberInputField
                  id="cit-wage-gross"
                  label="연간 총급여액 (비과세 제외)"
                  value={wageGrossStr}
                  onChange={(val) => {
                    setWageGrossStr(val);
                    setErrors((prev) => ({...prev, wageGross: undefined, form: undefined}));
                    markDirty();
                  }}
                  unit="원"
                  placeholder="미입력 시 0원"
                  error={errors.wageGross}
                  helperText="법정 근로소득공제 및 근로소득세액공제가 자동 계산되어 합산됩니다."
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#273444]">3. 기타소득 (선택)</h3>
                <button
                  type="button"
                  onClick={handleApply60PercentOtherExpense}
                  className="rounded-lg border border-[#CFEAD9] bg-[#ECF7F2] px-2.5 py-1 text-[11px] font-semibold text-[#1D4B43] hover:bg-[#DCF1E7]"
                >
                  필요경비 60% 자동 입력
                </button>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <NumberInputField
                  id="cit-other-rev"
                  label="기타소득 총수입"
                  value={otherRevenueStr}
                  onChange={(val) => {
                    setOtherRevenueStr(val);
                    setErrors((prev) => ({...prev, otherRevenue: undefined, form: undefined}));
                    markDirty();
                  }}
                  unit="원"
                  placeholder="0원"
                  error={errors.otherRevenue}
                />
                <NumberInputField
                  id="cit-other-exp"
                  label="기타소득 필요경비"
                  value={otherExpensesStr}
                  onChange={(val) => {
                    setOtherExpensesStr(val);
                    setErrors((prev) => ({...prev, otherExpenses: undefined, form: undefined}));
                    markDirty();
                  }}
                  unit="원"
                  placeholder="0원"
                  error={errors.otherExpenses}
                />
              </div>
              <p className="mt-2 text-xs text-[#718096]">
                강연·원고료 등 인적용역 기타소득은 60% 의제필요경비가 인정되며, 기타소득금액 300만 원 이하는 분리과세 선택 가능.
              </p>
            </div>
          </div>
        </div>

        {/* 2. 인적공제 및 추가 공제 입력 */}
        <div className="mt-6 rounded-2xl border border-[#CFEAD9] bg-[#ECF7F2]/50 p-5">
          <h3 className="text-sm font-bold text-[#273444]">4. 인적공제 및 추가 공제 항목</h3>
          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
            <NumberInputField
              id="cit-personal-count"
              label="기본공제 인원 (본인 포함)"
              value={personalCountStr}
              onChange={(val) => {
                setPersonalCountStr(val);
                setErrors((prev) => ({
                  ...prev,
                  personalDeductionCount: undefined,
                  childrenUnder20Count: undefined,
                  form: undefined,
                }));
                markDirty();
              }}
              unit="명"
              placeholder="1"
              error={errors.personalDeductionCount}
              helperText="1명당 연 150만 원 인적공제(기본공제) 적용"
            />

            <NumberInputField
              id="cit-additional-income-ded"
              label="추가 소득공제 (연금·건보·노란우산)"
              value={additionalIncomeDedStr}
              onChange={(val) => {
                setAdditionalIncomeDedStr(val);
                setErrors((prev) => ({
                  ...prev,
                  additionalIncomeDeductions: undefined,
                  form: undefined,
                }));
                markDirty();
              }}
              unit="원"
              placeholder="미입력 시 0원"
              error={errors.additionalIncomeDeductions}
              helperText="국민연금·건강보험료 납입액, 노란우산공제 등 합계"
            />

            <NumberInputField
              id="cit-children-count"
              label="8~20세 기본공제 자녀 수"
              value={childrenStr}
              onChange={(val) => {
                setChildrenStr(val);
                setErrors((prev) => ({...prev, childrenUnder20Count: undefined, form: undefined}));
                markDirty();
              }}
              unit="명"
              placeholder="0"
              error={errors.childrenUnder20Count}
              helperText="1명 25만·2명 55만·3명+ 1인당 40만 원 자녀세액공제"
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <NumberInputField
              id="cit-additional-tax-credit"
              label="추가 세액공제 (연금계좌·기부금 등 · 선택)"
              value={additionalTaxCreditStr}
              onChange={(val) => {
                setAdditionalTaxCreditStr(val);
                setErrors((prev) => ({...prev, additionalTaxCredits: undefined, form: undefined}));
                markDirty();
              }}
              unit="원"
              placeholder="미입력 시 0원"
              error={errors.additionalTaxCredits}
              helperText="표준세액공제(근로소득 유무별 13만/7만 원)는 자동 반영됩니다."
            />

            <NumberInputField
              id="cit-prepaid-tax"
              label="기납부세액 (3.3% 원천징수 · 중간예납 등 · 선택)"
              value={prepaidTaxStr}
              onChange={(val) => {
                setPrepaidTaxStr(val);
                setErrors((prev) => ({...prev, prepaidTax: undefined, form: undefined}));
                markDirty();
              }}
              unit="원"
              placeholder="미입력 시 0원"
              error={errors.prepaidTax}
              helperText="이미 납부한 원천징수 세액(지방소득세 포함)을 입력하면 추가 납부/환급 예상액을 함께 계산합니다."
            />
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] p-4 text-xs leading-relaxed text-[#718096]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#31966B]" aria-hidden="true" />
          <p>
            <strong>예상 계산 안내:</strong> 본 계산기는 종합소득세 8단계 기본세율과 기본 공제 구조를 바탕으로 산출하는{' '}
            <strong className="text-[#273444]">사전 모의 계산용</strong>입니다. 실제 5월 종합소득세 신고 시에는 기장 방식, 업종별 경비율, 세액감면, 가산세, 특별세액공제 등에 따라{' '}
            <strong className="text-[#273444]">실제 납부 세액과 다를 수 있습니다.</strong>
          </p>
        </div>

        {errors.form && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            {errors.form}
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#263B53] px-6 py-3.5 text-base font-bold text-white shadow-[0_2px_8px_rgba(38,59,83,0.16)] transition-colors hover:bg-[#1D2E42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/50 focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <Calculator className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>계산하기</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title={`${result.taxYear}년 귀속 종합소득세 예상 계산 결과`}
          primaryLabel={
            result.prepaidTax > 0
              ? result.estimatedBalanceDue >= 0
                ? '예상 추가 납부세액 (지방소득세 포함)'
                : '예상 환급세액 (지방소득세 포함)'
              : '예상 총 결정세액 (소득세 + 지방소득세 10%)'
          }
          primaryValue={
            result.prepaidTax > 0
              ? result.estimatedBalanceDue >= 0
                ? formatWon(result.estimatedBalanceDue)
                : `환급 ${formatWon(Math.abs(result.estimatedBalanceDue))}`
              : formatWon(result.totalDeterminedTax)
          }
          primarySubText={`예상 종합소득세 ${formatWon(
            result.determinedIncomeTax
          )} + 지방소득세(10%) ${formatWon(result.localIncomeTax)} = 총 결정세액 ${formatWon(
            result.totalDeterminedTax
          )}${
            result.prepaidTax > 0 ? ` · 기납부세액 ${formatWon(result.prepaidTax)} 차감` : ''
          }`}
          isStale={isStale}
          notice={{
            tone: 'warning',
            title: '실제 종합소득세 신고 세액과 다를 수 있는 참고용 예상치입니다',
            description:
              '실제 신고 시 단순경비율·기준경비율 적용, 중소기업특별세액감면·성실신고확인비용 세액공제, 의료비·교육비·기부금·연금계좌 세액공제 및 가산세 여부에 따라 최종 결정세액이 달라집니다.',
          }}
          metrics={[
            {
              label: '종합소득금액 / 과세표준',
              value: `${formatWon(result.comprehensiveIncomeAmount)} → ${formatWon(result.taxBase)}`,
              subText: `소득공제 합계 ${formatWon(result.totalIncomeDeductions)} 차감`,
            },
            {
              label: `산출세액 (최고세율 ${result.marginalRatePercent}%)`,
              value: formatWon(result.calculatedTax),
              subText: result.bracketLabel,
            },
            {
              label: '세액공제 / 결정세액',
              value: `-${formatWon(result.totalTaxCredits)} / ${formatWon(result.determinedIncomeTax)}`,
              subText: `지방소득세 ${formatWon(result.localIncomeTax)} 별도`,
            },
          ]}
          middleSlot={
            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <h4 className="text-sm font-bold text-[#273444]">세목별 · 공제별 예상 산출 내역</h4>
                <dl className="mt-3.5 grid grid-cols-1 gap-x-8 gap-y-2.5 text-sm md:grid-cols-2">
                  <div className="flex justify-between border-b border-[#E2E8F0]/80 pb-2">
                    <dt className="text-[#718096]">사업소득금액 (수입 - 경비)</dt>
                    <dd className="font-mono-num font-semibold text-[#273444]">
                      {formatWon(result.businessNetIncome)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-b border-[#E2E8F0]/80 pb-2">
                    <dt className="text-[#718096]">근로소득금액 (근로소득공제 후)</dt>
                    <dd className="font-mono-num font-semibold text-[#273444]">
                      {formatWon(result.wageNetIncome)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-b border-[#E2E8F0]/80 pb-2">
                    <dt className="text-[#718096]">기타소득금액 (수입 - 경비)</dt>
                    <dd className="font-mono-num font-semibold text-[#273444]">
                      {formatWon(result.otherNetIncome)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-b border-[#E2E8F0]/80 pb-2">
                    <dt className="font-semibold text-[#273444]">종합소득금액 합계</dt>
                    <dd className="font-mono-num font-bold text-[#263B53]">
                      {formatWon(result.comprehensiveIncomeAmount)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-b border-[#E2E8F0]/80 pb-2">
                    <dt className="text-[#718096]">
                      인적공제 ({result.personalDeductionCount}명 × 150만)
                    </dt>
                    <dd className="font-mono-num font-semibold text-[#273444]">
                      -{formatWon(result.personalDeductionAmount)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-b border-[#E2E8F0]/80 pb-2">
                    <dt className="text-[#718096]">추가 소득공제</dt>
                    <dd className="font-mono-num font-semibold text-[#273444]">
                      -{formatWon(result.additionalIncomeDeductions)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-b border-[#E2E8F0]/80 pb-2">
                    <dt className="text-[#718096]">근로 · 자녀 · 표준 · 추가 세액공제</dt>
                    <dd className="font-mono-num font-semibold text-[#31966B]">
                      -{formatWon(result.totalTaxCredits)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-b border-[#E2E8F0]/80 pb-2">
                    <dt className="font-bold text-[#273444]">예상 결정세액 (소득세 + 지방세)</dt>
                    <dd className="font-mono-num font-bold text-[#263B53]">
                      {formatWon(result.determinedIncomeTax)} + {formatWon(result.localIncomeTax)}
                    </dd>
                  </div>
                </dl>
              </div>

              {result.bracketBreakdown.length > 0 && (
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                  <h4 className="text-sm font-bold text-[#273444]">
                    과세표준 구간별 누진세율 적용 내역
                  </h4>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[440px] border-collapse text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-xs font-semibold text-[#718096]">
                          <th className="rounded-l-lg px-3 py-2">과세표준 구간</th>
                          <th className="px-3 py-2 text-right">구간 과세금액</th>
                          <th className="px-3 py-2 text-right">세율</th>
                          <th className="rounded-r-lg px-3 py-2 text-right">구간 산출세액</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]/80">
                        {result.bracketBreakdown.map((row) => (
                          <tr key={row.label}>
                            <td className="px-3 py-2.5 text-[#273444]">{row.label}</td>
                            <td className="px-3 py-2.5 text-right font-mono-num text-[#273444] whitespace-nowrap">
                              {formatWon(row.taxableSlice)}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-[#31966B] whitespace-nowrap">
                              {row.ratePercent}%
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono-num font-bold text-[#263B53] whitespace-nowrap">
                              {formatWon(row.taxAmount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          basisInfo="소득세법 제55조(종합소득 기본세율 6%~45%) · 기본공제·자녀세액공제·근로소득공제 기준"
          inputSummary={[
            {label: '귀속 연도', value: `${result.taxYear}년`},
            {label: '사업소득금액', value: formatWon(result.businessNetIncome)},
            {label: '근로소득금액', value: formatWon(result.wageNetIncome)},
            {label: '기타소득금액', value: formatWon(result.otherNetIncome)},
            {label: '과세표준', value: formatWon(result.taxBase)},
            {label: '총 예상 결정세액', value: formatWon(result.totalDeterminedTax)},
          ]}
        />
      )}
    </div>
  );
}
