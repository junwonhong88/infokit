import React, {useState} from 'react';
import {ArrowLeftRight, Calculator, Info, RotateCcw} from 'lucide-react';
import {
  SOCIAL_INSURANCE_CONFIGS,
  SOCIAL_INSURANCE_PERIOD_ORDER,
} from '../config/taxInsuranceRates';
import type {
  AnnualDivisorMode,
  InsuranceYearPeriod,
  SalaryAfterTaxResult,
  SalaryDirectionMode,
  SalaryPeriodType,
  WithholdingRatioOption,
} from '../types/calculator';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateSalaryAfterTax} from '../utils/taxInsuranceCalculations';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';
import {ScenarioComparisonCard} from './ScenarioComparisonCard';

interface SalaryAfterTaxErrors {
  amount?: string;
  nonTaxableMonthly?: string;
  dependentsCount?: string;
  childrenUnder20Count?: string;
  form?: string;
}

export function SalaryAfterTaxCalculator() {
  const [direction, setDirection] = useState<SalaryDirectionMode>('pre_to_post');
  const [payType, setPayType] = useState<SalaryPeriodType>('annual');
  const [amountStr, setAmountStr] = useState<string>('');
  const [annualDivisorMode, setAnnualDivisorMode] = useState<AnnualDivisorMode>('12');
  const [dependentsStr, setDependentsStr] = useState<string>('1');
  const [childrenStr, setChildrenStr] = useState<string>('0');
  const [nonTaxableStr, setNonTaxableStr] = useState<string>('200,000');
  const [yearPeriod, setYearPeriod] = useState<InsuranceYearPeriod>('2027_H1');
  const [withholdingRatio, setWithholdingRatio] = useState<WithholdingRatioOption>(100);

  const [errors, setErrors] = useState<SalaryAfterTaxErrors>({});
  const [result, setResult] = useState<SalaryAfterTaxResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [compareTier, setCompareTier] = useState<'low' | 'mid' | 'high'>('mid');

  const selectedConfig = SOCIAL_INSURANCE_CONFIGS[yearPeriod];

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const amount = parseNumberInput(amountStr);
    const nonTaxableMonthly =
      nonTaxableStr.trim() === '' ? 0 : parseNumberInput(nonTaxableStr);
    const dependentsCount = parseNumberInput(dependentsStr);
    const childrenUnder20Count =
      childrenStr.trim() === '' ? 0 : parseNumberInput(childrenStr);

    const nextErrors: SalaryAfterTaxErrors = {};

    if (!Number.isFinite(amount) || amount <= 0) {
      nextErrors.amount =
        direction === 'pre_to_post'
          ? payType === 'annual'
            ? '세전 연봉을 1원 이상 숫자로 입력해 주세요.'
            : '세전 월급을 1원 이상 숫자로 입력해 주세요.'
          : payType === 'annual'
            ? '목표 세후 연 수령액을 1원 이상 숫자로 입력해 주세요.'
            : '목표 세후 월 실수령액을 1원 이상 숫자로 입력해 주세요.';
    }
    if (!Number.isFinite(nonTaxableMonthly) || nonTaxableMonthly < 0) {
      nextErrors.nonTaxableMonthly = '비과세 급여는 0원 이상 숫자로 입력해 주세요.';
    }
    if (
      !Number.isFinite(dependentsCount) ||
      !Number.isInteger(dependentsCount) ||
      dependentsCount < 1 ||
      dependentsCount > 11
    ) {
      nextErrors.dependentsCount = '본인 포함 부양가족 수는 1~11명 정수로 입력해 주세요.';
    }
    if (
      !Number.isFinite(childrenUnder20Count) ||
      !Number.isInteger(childrenUnder20Count) ||
      childrenUnder20Count < 0
    ) {
      nextErrors.childrenUnder20Count = '8~20세 자녀 수는 0 이상 정수로 입력해 주세요.';
    } else if (
      Number.isFinite(dependentsCount) &&
      childrenUnder20Count > Math.max(0, dependentsCount - 1)
    ) {
      nextErrors.childrenUnder20Count =
        '자녀 수는 본인 제외 공제대상 가족 수(부양가족 수 - 1) 이하로 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateSalaryAfterTax({
      direction,
      payType,
      amount,
      dependentsCount,
      childrenUnder20Count,
      nonTaxableMonthly,
      yearPeriod,
      withholdingRatio,
      annualDivisorMode,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setDirection('pre_to_post');
    setPayType('annual');
    setAmountStr('');
    setAnnualDivisorMode('12');
    setDependentsStr('1');
    setChildrenStr('0');
    setNonTaxableStr('200,000');
    setYearPeriod('2027_H1');
    setWithholdingRatio(100);
    setErrors({});
    setResult(null);
    setIsStale(false);
  };

  const amountLabel =
    direction === 'pre_to_post'
      ? payType === 'annual'
        ? '연봉 (세전)'
        : '월급 (세전)'
      : payType === 'annual'
        ? '목표 세후 연 수령액'
        : '목표 세후 월 실수령액';

  const amountPresets =
    direction === 'pre_to_post'
      ? payType === 'annual'
        ? [
            {label: '3,600만원', value: '36,000,000'},
            {label: '4,800만원', value: '48,000,000'},
            {label: '6,000만원', value: '60,000,000'},
            {label: '8,000만원', value: '80,000,000'},
          ]
        : [
            {label: '250만원', value: '2,500,000'},
            {label: '300만원', value: '3,000,000'},
            {label: '400만원', value: '4,000,000'},
            {label: '500만원', value: '5,000,000'},
          ]
      : payType === 'annual'
        ? [
            {label: '연 3,600만원', value: '36,000,000'},
            {label: '연 4,800만원', value: '48,000,000'},
            {label: '연 6,000만원', value: '60,000,000'},
          ]
        : [
            {label: '월 250만원', value: '2,500,000'},
            {label: '월 300만원', value: '3,000,000'},
            {label: '월 400만원', value: '4,000,000'},
          ];

  return (
    <div>
      <form
        onSubmit={handleCalculate}
        noValidate
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">세전·세후 급여 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            세전 급여의 실수령액 계산뿐 아니라, 원하는 세후 실수령액을 받기 위한 세전 연봉·월급 역산도 함께 지원합니다.
          </p>
        </div>

        {/* 계산 방향 (세전→세후 / 세후→세전 역산) + 급여 유형 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <span className="block text-sm font-semibold text-[#273444]">계산 방향 선택</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setDirection('pre_to_post');
                  setAmountStr('');
                  setErrors((prev) => ({...prev, amount: undefined, form: undefined}));
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  direction === 'pre_to_post'
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                세전 → 세후 계산
              </button>
              <button
                type="button"
                onClick={() => {
                  setDirection('post_to_pre');
                  setAmountStr('');
                  setErrors((prev) => ({...prev, amount: undefined, form: undefined}));
                  markDirty();
                }}
                className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  direction === 'post_to_pre'
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                <ArrowLeftRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>세후 → 세전 역산</span>
              </button>
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#273444]">급여 유형</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPayType('annual');
                  setAmountStr('');
                  setErrors((prev) => ({...prev, amount: undefined, form: undefined}));
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  payType === 'annual'
                    ? 'border-[#31966B] bg-[#ECF7F2] text-[#1D4B43] ring-1 ring-[#31966B]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                연봉 기준
              </button>
              <button
                type="button"
                onClick={() => {
                  setPayType('monthly');
                  setAmountStr('');
                  setErrors((prev) => ({...prev, amount: undefined, form: undefined}));
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  payType === 'monthly'
                    ? 'border-[#31966B] bg-[#ECF7F2] text-[#1D4B43] ring-1 ring-[#31966B]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                월급 기준
              </button>
            </div>
          </div>
        </div>

        {/* 급여 금액 & 비과세 급여 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="salary-aftertax-amount"
            label={amountLabel}
            value={amountStr}
            onChange={(val) => {
              setAmountStr(val);
              setErrors((prev) => ({...prev, amount: undefined, form: undefined}));
              markDirty();
            }}
            unit="원"
            placeholder={payType === 'annual' ? '예: 48,000,000' : '예: 3,500,000'}
            error={errors.amount}
            helperText={
              direction === 'pre_to_post'
                ? '비과세 급여(식대 등)를 포함한 총 계약 급여를 입력하세요.'
                : '원하는 실제 월/연 수령액을 입력하면 필요한 세전 급여를 역산합니다.'
            }
            presets={amountPresets}
          />

          <NumberInputField
            id="salary-aftertax-nontaxable"
            label="월 비과세 급여 (식대 등)"
            value={nonTaxableStr}
            onChange={(val) => {
              setNonTaxableStr(val);
              setErrors((prev) => ({...prev, nonTaxableMonthly: undefined, form: undefined}));
              markDirty();
            }}
            unit="원"
            placeholder="예: 200,000"
            error={errors.nonTaxableMonthly}
            helperText="현금 식대는 월 20만 원까지 비과세이며, 4대보험과 소득세 계산에서 제외됩니다."
            presets={[
              {label: '0원', value: '0'},
              {label: '식대 20만원', value: '200,000'},
              {label: '40만원', value: '400,000'},
            ]}
          />
        </div>

        {/* 부양가족 수 · 20세 이하 자녀 수 · 퇴직금 포함여부(연봉일 때) */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <NumberInputField
            id="salary-dependents"
            label="부양가족 수 (본인 포함)"
            value={dependentsStr}
            onChange={(val) => {
              setDependentsStr(val);
              setErrors((prev) => ({
                ...prev,
                dependentsCount: undefined,
                childrenUnder20Count: undefined,
                form: undefined,
              }));
              markDirty();
            }}
            unit="명"
            placeholder="1"
            error={errors.dependentsCount}
            helperText="본인 1명을 포함한 기본공제 대상 가족 수(1~11명)를 입력하세요."
            presets={[
              {label: '1명 (본인)', value: '1'},
              {label: '2명', value: '2'},
              {label: '3명', value: '3'},
              {label: '4명', value: '4'},
            ]}
          />

          <NumberInputField
            id="salary-children"
            label="20세 이하 자녀 수 (8~20세)"
            value={childrenStr}
            onChange={(val) => {
              setChildrenStr(val);
              setErrors((prev) => ({...prev, childrenUnder20Count: undefined, form: undefined}));
              markDirty();
            }}
            unit="명"
            placeholder="0"
            error={errors.childrenUnder20Count}
            helperText="8세 이상 20세 이하 자녀가 있으면 월 자녀세액공제가 추가 차감됩니다."
            presets={[
              {label: '0명', value: '0'},
              {label: '1명', value: '1'},
              {label: '2명', value: '2'},
            ]}
          />

          <div>
            <span className="block text-sm font-semibold text-[#273444]">
              원천징수 세율 선택 (간이세액표)
            </span>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {([80, 100, 120] as WithholdingRatioOption[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => {
                    setWithholdingRatio(ratio);
                    markDirty();
                  }}
                  className={`min-h-[46px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                    withholdingRatio === ratio
                      ? 'border-[#263B53] bg-[#E8EFF5] text-[#263B53] ring-1 ring-[#263B53]'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  {ratio}%
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#718096]">
              근로자는 간이세액의 80%·100%·120% 중 선택 가능(기본 100%).
            </p>
          </div>
        </div>

        {/* 적용 연도 + 연봉 퇴직금 기준 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="salary-year-period" className="block text-sm font-semibold text-[#273444]">
              적용 연도 및 기간
            </label>
            <select
              id="salary-year-period"
              value={yearPeriod}
              onChange={(e) => {
                setYearPeriod(e.target.value as InsuranceYearPeriod);
                markDirty();
              }}
              className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-2 focus:ring-[#263B53]/20"
            >
              {SOCIAL_INSURANCE_PERIOD_ORDER.map((id) => (
                <option key={id} value={id}>
                  {SOCIAL_INSURANCE_CONFIGS[id].label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#718096]">
              <Info className="h-3.5 w-3.5 shrink-0 text-[#31966B]" aria-hidden="true" />
              <span>{selectedConfig.childTaxCreditMonthly.basisLabel}</span>
            </p>
          </div>

          {payType === 'annual' && (
            <div>
              <span className="block text-sm font-semibold text-[#273444]">
                연봉 환산 방식 (퇴직금 구분)
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setAnnualDivisorMode('12');
                    markDirty();
                  }}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    annualDivisorMode === '12'
                      ? 'border-[#263B53] bg-[#E8EFF5] text-[#263B53] ring-1 ring-[#263B53]'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  퇴직금 별도 (÷12개월)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAnnualDivisorMode('13');
                    markDirty();
                  }}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    annualDivisorMode === '13'
                      ? 'border-[#263B53] bg-[#E8EFF5] text-[#263B53] ring-1 ring-[#263B53]'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  퇴직금 포함 (÷13개월)
                </button>
              </div>
              <p className="mt-1.5 text-xs text-[#718096]">
                일반적인 근로계약은 퇴직금 별도(1/12) 기준입니다.
              </p>
            </div>
          )}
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
          title={`${result.periodLabel} ${
            result.direction === 'pre_to_post' ? '세전 → 세후 실수령액' : '세후 목표 → 세전 급여 역산'
          } 결과`}
          primaryLabel={
            result.direction === 'pre_to_post'
              ? '월 예상 실수령액 (세후)'
              : result.payType === 'annual'
                ? '필요 세전 연봉 (역산 결과)'
                : '필요 세전 월급 (역산 결과)'
          }
          primaryValue={
            result.direction === 'pre_to_post'
              ? formatWon(result.monthlyNet)
              : result.payType === 'annual'
                ? formatWon(result.annualGross)
                : formatWon(result.monthlyGross)
          }
          primarySubText={
            result.direction === 'pre_to_post'
              ? `월 세전 ${formatWon(result.monthlyGross)} · 공제 합계 ${formatWon(
                  result.totalDeductions
                )} (공제율 약 ${formatNumber(
                  result.effectiveDeductionRatePercent,
                  2
                )}%) · 연 예상 실수령 ${formatWon(result.annualNet)}`
              : `목표 세후 월 ${formatWon(result.monthlyNet)} (연 ${formatWon(
                  result.annualNet
                )}) 기준 · 필요 세전 월급 ${formatWon(result.monthlyGross)} (연봉 ${formatWon(
                  result.annualGross
                )})`
          }
          isStale={isStale}
          notice={{
            tone: 'info',
            title: '근로소득 간이세액표 및 4대보험 요율 동시 반영',
            description: `${result.periodLabel} 4대보험 요율(국민연금 상·하한 포함)과 소득세법 시행령 [별표 2] 근로소득 간이세액표 산식을 기준으로 산출했습니다. 실제 급여명세서와는 간이세액표 급여 구간 중간값 차이로 수백 원 내외 차이가 발생할 수 있습니다.`,
          }}
          metrics={[
            {
              label: result.direction === 'pre_to_post' ? '연 예상 실수령액' : '월 세전 / 월 세후',
              value:
                result.direction === 'pre_to_post'
                  ? formatWon(result.annualNet)
                  : `${formatWon(result.monthlyGross)} → ${formatWon(result.monthlyNet)}`,
              subText: `세전 연봉 환산 ${formatWon(result.annualGross)}`,
            },
            {
              label: '월 총 공제액 (4대보험+세금)',
              value: formatWon(result.totalDeductions),
              subText: `실효 공제율 ${formatNumber(result.effectiveDeductionRatePercent, 2)}%`,
            },
            {
              label: '4대보험 / 세금 구성',
              value: `${formatWon(result.totalInsurance)} / ${formatWon(result.totalTax)}`,
              subText: `과세 급여 월 ${formatWon(result.taxableMonthly)} 기준`,
            },
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-sm font-bold text-[#273444]">월 공제 항목별 상세 명세</h4>
                <span className="text-xs text-[#718096]">
                  부양가족 {result.dependentsCount}명 · 8~20세 자녀 {result.childrenUnder20Count}명 ·
                  원천징수 {result.withholdingRatio}%
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/60 p-4">
                  <p className="text-xs font-bold text-[#263B53]">4대보험 공제 (근로자 부담)</p>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-[#718096]">국민연금</dt>
                      <dd className="font-mono-num font-semibold text-[#273444]">
                        {formatWon(result.nationalPension)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#718096]">건강보험</dt>
                      <dd className="font-mono-num font-semibold text-[#273444]">
                        {formatWon(result.healthInsurance)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#718096]">장기요양보험</dt>
                      <dd className="font-mono-num font-semibold text-[#273444]">
                        {formatWon(result.longTermCare)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#718096]">고용보험</dt>
                      <dd className="font-mono-num font-semibold text-[#273444]">
                        {formatWon(result.employmentInsurance)}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-[#CBD5E1] pt-2 font-bold">
                      <dt className="text-[#273444]">4대보험 합계</dt>
                      <dd className="font-mono-num text-[#263B53]">
                        {formatWon(result.totalInsurance)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/60 p-4">
                  <p className="text-xs font-bold text-[#31966B]">세금 공제 (간이세액표 기준)</p>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-[#718096]">근로소득세</dt>
                      <dd className="font-mono-num font-semibold text-[#273444]">
                        {formatWon(result.incomeTax)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#718096]">지방소득세 (소득세의 10%)</dt>
                      <dd className="font-mono-num font-semibold text-[#273444]">
                        {formatWon(result.localIncomeTax)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#718096]">자녀세액공제 반영액</dt>
                      <dd className="font-mono-num text-xs font-semibold text-[#31966B]">
                        {result.childTaxCreditMonthly > 0
                          ? `-${formatWon(result.childTaxCreditMonthly)}`
                          : '해당 없음'}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#718096]">비과세 급여 (공제 제외)</dt>
                      <dd className="font-mono-num text-xs font-medium text-[#718096]">
                        {formatWon(result.nonTaxableMonthly)}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-[#CBD5E1] pt-2 font-bold">
                      <dt className="text-[#273444]">세금 합계</dt>
                      <dd className="font-mono-num text-[#31966B]">{formatWon(result.totalTax)}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          basisInfo={`${SOCIAL_INSURANCE_CONFIGS[result.yearPeriod].referenceNote} · 소득세법 시행령 별표 2`}
          inputSummary={[
            {
              label: '계산 방향',
              value: result.direction === 'pre_to_post' ? '세전 → 세후' : '세후 → 세전 역산',
            },
            {label: '적용 기간', value: result.periodLabel},
            {label: '월 세전 급여', value: formatWon(result.monthlyGross)},
            {label: '비과세 급여', value: formatWon(result.nonTaxableMonthly)},
            {
              label: '부양가족 / 자녀',
              value: `${result.dependentsCount}명 / ${result.childrenUnder20Count}명`,
            },
            {label: '월 실수령액', value: formatWon(result.monthlyNet)},
          ]}
        />
      )}

      {result && (() => {
        const isAnnual = result.payType === 'annual';
        const isPreToPost = result.direction === 'pre_to_post';
        const tierDeltas = isAnnual
          ? {low: 3_000_000, mid: 5_000_000, high: 10_000_000}
          : {low: 300_000, mid: 500_000, high: 1_000_000};
        const deltaAmount = tierDeltas[compareTier];
        const baseInputAmount = isPreToPost
          ? isAnnual
            ? result.annualGross
            : result.monthlyGross
          : isAnnual
            ? result.annualNet
            : result.monthlyNet;
        const altInputAmount = baseInputAmount + deltaAmount;
        const altResult = calculateSalaryAfterTax({
          direction: result.direction,
          payType: result.payType,
          amount: altInputAmount,
          dependentsCount: result.dependentsCount,
          childrenUnder20Count: result.childrenUnder20Count,
          nonTaxableMonthly: result.nonTaxableMonthly,
          yearPeriod: result.yearPeriod,
          withholdingRatio: result.withholdingRatio,
          annualDivisorMode: result.annualDivisorMode,
        });

        const diffGrossMonthly = altResult.monthlyGross - result.monthlyGross;
        const diffInsMonthly = altResult.totalInsurance - result.totalInsurance;
        const diffTaxMonthly = altResult.totalTax - result.totalTax;
        const diffDeductionsMonthly = altResult.totalDeductions - result.totalDeductions;
        const diffNetMonthly = altResult.monthlyNet - result.monthlyNet;
        const diffNetAnnual = altResult.annualNet - result.annualNet;
        const netKeepRate =
          diffGrossMonthly > 0 ? Math.round((diffNetMonthly / diffGrossMonthly) * 1000) / 10 : 0;

        const fmtDelta = (val: number) => `${val >= 0 ? '+' : ''}${formatWon(val)}`;
        const presets = isAnnual
          ? [
              {id: 'low', label: isPreToPost ? '연봉 +300만원' : '세후 연 +300만원'},
              {id: 'mid', label: isPreToPost ? '연봉 +500만원' : '세후 연 +500만원'},
              {id: 'high', label: isPreToPost ? '연봉 +1,000만원' : '세후 연 +1,000만원'},
            ]
          : [
              {id: 'low', label: isPreToPost ? '월급 +30만원' : '세후 월 +30만원'},
              {id: 'mid', label: isPreToPost ? '월급 +50만원' : '세후 월 +50만원'},
              {id: 'high', label: isPreToPost ? '월급 +100만원' : '세후 월 +100만원'},
            ];

        return (
          <ScenarioComparisonCard
            title="급여 인상·협상 조건별 실수령액 비교"
            subtitle="동일한 부양가족·비과세·적용 연도 조건에서 급여가 올랐을 때 4대보험·세금과 실제 수령액 변화를 비교합니다."
            presets={presets}
            activePresetId={compareTier}
            onSelectPreset={(id) => setCompareTier(id as 'low' | 'mid' | 'high')}
            baseLabel="현재 조건"
            basePrimary={formatWon(result.monthlyNet)}
            baseSub={`월 세전 ${formatWon(result.monthlyGross)} · 연 실수령 ${formatWon(result.annualNet)}`}
            altLabel={`비교 조건 (+${formatWon(deltaAmount)})`}
            altPrimary={formatWon(altResult.monthlyNet)}
            altSub={`월 세전 ${formatWon(altResult.monthlyGross)} · 연 실수령 ${formatWon(altResult.annualNet)}`}
            deltaSummary={`월 세전 ${fmtDelta(diffGrossMonthly)} 변동 시 → 월 실수령액 ${fmtDelta(diffNetMonthly)} (연 ${fmtDelta(diffNetAnnual)}) · 증가분 중 약 ${netKeepRate}% 실수령`}
            rows={[
              {
                label: '월 세전 급여',
                baseValue: formatWon(result.monthlyGross),
                altValue: formatWon(altResult.monthlyGross),
                deltaText: fmtDelta(diffGrossMonthly),
                tone: 'neutral',
              },
              {
                label: '4대보험 합계 (월)',
                baseValue: formatWon(result.totalInsurance),
                altValue: formatWon(altResult.totalInsurance),
                deltaText: fmtDelta(diffInsMonthly),
                tone: diffInsMonthly > 0 ? 'negative' : 'neutral',
              },
              {
                label: '소득세·지방소득세 (월)',
                baseValue: formatWon(result.totalTax),
                altValue: formatWon(altResult.totalTax),
                deltaText: fmtDelta(diffTaxMonthly),
                tone: diffTaxMonthly > 0 ? 'negative' : 'neutral',
              },
              {
                label: '총 공제액 (월)',
                baseValue: formatWon(result.totalDeductions),
                altValue: formatWon(altResult.totalDeductions),
                deltaText: fmtDelta(diffDeductionsMonthly),
                tone: diffDeductionsMonthly > 0 ? 'negative' : 'neutral',
              },
              {
                label: '월 예상 실수령액',
                baseValue: formatWon(result.monthlyNet),
                altValue: formatWon(altResult.monthlyNet),
                deltaText: fmtDelta(diffNetMonthly),
                tone: diffNetMonthly >= 0 ? 'positive' : 'negative',
              },
            ]}
            explanations={[
              `세전 급여가 월 ${formatWon(diffGrossMonthly)} 늘어나도 4대보험(${fmtDelta(diffInsMonthly)})과 근로소득세·지방소득세(${fmtDelta(diffTaxMonthly)})가 함께 증가하므로 실제 통장 입금액은 ${fmtDelta(diffNetMonthly)} 늘어납니다.`,
              '과세 급여가 높아질수록 간이세액표 구간이 올라가면서 세금 비중이 점진적으로 커집니다(누진 구조). 다만 국민연금은 기준소득월액 상한액을 초과하면 더 늘어나지 않습니다.',
              isPreToPost
                ? '이직·연봉 협상 시에는 명목 연봉 증가액뿐 아니라 월 실수령액 차이와 비과세 수당 포함 여부를 함께 비교하는 것이 정확합니다.'
                : '세후 목표액을 맞추려면 늘어나는 공제분까지 감안해야 하므로, 목표 실수령 증가액보다 더 큰 폭의 세전 급여 인상이 필요합니다.',
            ]}
          />
        );
      })()}
    </div>
  );
}
