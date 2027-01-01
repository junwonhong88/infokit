import React, {useState} from 'react';
import {Calculator, Info, RotateCcw} from 'lucide-react';
import {
  SOCIAL_INSURANCE_CONFIGS,
  SOCIAL_INSURANCE_PERIOD_ORDER,
} from '../config/taxInsuranceRates';
import type {
  EmploymentScaleOption,
  InsuranceUserRole,
  InsuranceYearPeriod,
  SocialInsuranceResult,
  WithholdingRatioOption,
} from '../types/calculator';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateSocialInsurance} from '../utils/taxInsuranceCalculations';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

interface SocialInsuranceErrors {
  baseSalary?: string;
  fixedAllowance?: string;
  monthlyBonus?: string;
  nonTaxableAmount?: string;
  dependentsCount?: string;
  childrenUnder20Count?: string;
  form?: string;
}

const SCALE_OPTIONS: EmploymentScaleOption[] = [
  'under_150',
  '150_priority',
  '150_to_1000',
  'over_1000',
];

const WITHHOLDING_RATIO_OPTIONS: WithholdingRatioOption[] = [80, 100, 120];

export function SocialInsuranceCalculator() {
  const [baseSalaryStr, setBaseSalaryStr] = useState<string>('');
  const [fixedAllowanceStr, setFixedAllowanceStr] = useState<string>('0');
  const [monthlyBonusStr, setMonthlyBonusStr] = useState<string>('0');
  const [userRole, setUserRole] = useState<InsuranceUserRole>('employee');
  const [yearPeriod, setYearPeriod] = useState<InsuranceYearPeriod>('2027_H1');
  const [hasNonTaxable, setHasNonTaxable] = useState<boolean>(true);
  const [nonTaxableAmountStr, setNonTaxableAmountStr] = useState<string>('200,000');
  const [companyScale, setCompanyScale] = useState<EmploymentScaleOption>('under_150');
  const [dependentsStr, setDependentsStr] = useState<string>('1');
  const [childrenStr, setChildrenStr] = useState<string>('0');
  const [withholdingRatio, setWithholdingRatio] = useState<WithholdingRatioOption>(100);

  const [errors, setErrors] = useState<SocialInsuranceErrors>({});
  const [result, setResult] = useState<SocialInsuranceResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);

  const selectedConfig = SOCIAL_INSURANCE_CONFIGS[yearPeriod];

  const parsedBase = baseSalaryStr.trim() === '' ? 0 : parseNumberInput(baseSalaryStr);
  const parsedFixed =
    fixedAllowanceStr.trim() === '' ? 0 : parseNumberInput(fixedAllowanceStr);
  const parsedBonus = monthlyBonusStr.trim() === '' ? 0 : parseNumberInput(monthlyBonusStr);
  const liveGrossTotal =
    (Number.isFinite(parsedBase) ? Math.max(0, parsedBase) : 0) +
    (Number.isFinite(parsedFixed) ? Math.max(0, parsedFixed) : 0) +
    (Number.isFinite(parsedBonus) ? Math.max(0, parsedBonus) : 0);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const baseSalary = baseSalaryStr.trim() === '' ? 0 : parseNumberInput(baseSalaryStr);
    const fixedAllowance =
      fixedAllowanceStr.trim() === '' ? 0 : parseNumberInput(fixedAllowanceStr);
    const monthlyBonus =
      monthlyBonusStr.trim() === '' ? 0 : parseNumberInput(monthlyBonusStr);
    const nonTaxableAmount =
      !hasNonTaxable || nonTaxableAmountStr.trim() === ''
        ? 0
        : parseNumberInput(nonTaxableAmountStr);
    const dependentsCount = parseNumberInput(dependentsStr);
    const childrenUnder20Count =
      childrenStr.trim() === '' ? 0 : parseNumberInput(childrenStr);

    const nextErrors: SocialInsuranceErrors = {};
    if (!Number.isFinite(baseSalary) || baseSalary < 0) {
      nextErrors.baseSalary = '월 기본급은 0원 이상 숫자로 입력해 주세요.';
    }
    if (!Number.isFinite(fixedAllowance) || fixedAllowance < 0) {
      nextErrors.fixedAllowance = '고정수당은 0원 이상 숫자로 입력해 주세요.';
    }
    if (!Number.isFinite(monthlyBonus) || monthlyBonus < 0) {
      nextErrors.monthlyBonus = '월 환산 상여금은 0원 이상 숫자로 입력해 주세요.';
    }
    const monthlySalary =
      (Number.isFinite(baseSalary) ? baseSalary : 0) +
      (Number.isFinite(fixedAllowance) ? fixedAllowance : 0) +
      (Number.isFinite(monthlyBonus) ? monthlyBonus : 0);

    if (monthlySalary <= 0) {
      nextErrors.baseSalary =
        nextErrors.baseSalary ?? '기본급·고정수당·상여금 합계 월 급여를 1원 이상 입력해 주세요.';
    }
    if (hasNonTaxable && (!Number.isFinite(nonTaxableAmount) || nonTaxableAmount < 0)) {
      nextErrors.nonTaxableAmount = '비과세 급여는 0원 이상 숫자로 입력해 주세요.';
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
        '8~20세 자녀 수는 본인 제외 가족 수(부양가족 수 - 1) 이하로 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateSocialInsurance({
      monthlySalary,
      baseSalary,
      fixedAllowance,
      monthlyBonus,
      userRole,
      yearPeriod,
      hasNonTaxable,
      nonTaxableAmount,
      companyScale,
      dependentsCount,
      childrenUnder20Count,
      withholdingRatio,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setBaseSalaryStr('');
    setFixedAllowanceStr('0');
    setMonthlyBonusStr('0');
    setUserRole('employee');
    setYearPeriod('2027_H1');
    setHasNonTaxable(true);
    setNonTaxableAmountStr('200,000');
    setCompanyScale('under_150');
    setDependentsStr('1');
    setChildrenStr('0');
    setWithholdingRatio(100);
    setErrors({});
    setResult(null);
    setIsStale(false);
  };

  const resultConfig = result ? SOCIAL_INSURANCE_CONFIGS[result.yearPeriod] : null;

  return (
    <div>
      <form
        onSubmit={handleCalculate}
        noValidate
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">
            4대보험 · 근로소득세 실수령액 계산기
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            기본급·고정수당·상여금, 비과세 금액, 부양가족·자녀 수와 원천징수 비율을 입력해 4대보험과 근로소득세·지방소득세 공제 내역 및 예상 실수령액을 계산합니다.
          </p>
        </div>

        {/* 적용 연도·반기 선택 */}
        <div className="mt-6">
          <span className="block text-sm font-semibold text-[#273444]">
            적용 연도 및 국민연금 상·하한 기준 기간
          </span>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {SOCIAL_INSURANCE_PERIOD_ORDER.map((periodId) => {
              const cfg = SOCIAL_INSURANCE_CONFIGS[periodId];
              const isSelected = yearPeriod === periodId;
              return (
                <button
                  key={periodId}
                  type="button"
                  onClick={() => {
                    setYearPeriod(periodId);
                    markDirty();
                  }}
                  className={`flex flex-col items-start rounded-xl border px-3.5 py-3 text-left transition-colors ${
                    isSelected
                      ? 'border-[#31966B] bg-[#ECF7F2] ring-1 ring-[#31966B]'
                      : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F4F6F8]'
                  }`}
                >
                  <span className="text-xs font-bold text-[#273444]">{cfg.label}</span>
                  <span className="mt-1 text-xs leading-snug text-[#718096]">
                    연금 {(cfg.nationalPension.totalRate * 100).toFixed(1)}% · 건보{' '}
                    {(cfg.healthInsurance.totalRate * 100).toFixed(2)}%
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 flex items-start gap-1.5 text-xs text-[#718096]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#31966B]" aria-hidden="true" />
            <span>{selectedConfig.referenceNote}</span>
          </p>
        </div>

        {/* 급여 구성 입력 (월 기본급 + 고정수당 + 상여금) */}
        <div className="mt-6 rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8]/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#273444]">월 급여 구성 (세전 기준)</h3>
              <p className="mt-0.5 text-xs text-[#718096]">
                비과세 수당(식대 등)을 포함한 세전 금액을 항목별로 입력하면 자동 합산됩니다.
              </p>
            </div>
            <div className="rounded-xl border border-[#CFEAD9] bg-[#ECF7F2] px-3.5 py-2 text-right">
              <p className="text-xs font-semibold text-[#31966B]">합산 세전 월 급여</p>
              <p className="font-mono-num text-base font-bold text-[#1D4B43]">
                {formatWon(liveGrossTotal)}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
            <NumberInputField
              id="insurance-base-salary"
              label="월 기본급"
              value={baseSalaryStr}
              onChange={(val) => {
                setBaseSalaryStr(val);
                setErrors((prev) => ({...prev, baseSalary: undefined, form: undefined}));
                markDirty();
              }}
              unit="원"
              placeholder="예: 3,000,000"
              error={errors.baseSalary}
              presets={[
                {label: '250만원', value: '2,500,000'},
                {label: '300만원', value: '3,000,000'},
                {label: '400만원', value: '4,000,000'},
                {label: '500만원', value: '5,000,000'},
              ]}
            />

            <NumberInputField
              id="insurance-fixed-allowance"
              label="고정수당 (식대·직책수당 등)"
              value={fixedAllowanceStr}
              onChange={(val) => {
                setFixedAllowanceStr(val);
                setErrors((prev) => ({...prev, fixedAllowance: undefined, form: undefined}));
                markDirty();
              }}
              unit="원"
              placeholder="예: 200,000"
              error={errors.fixedAllowance}
              helperText="비과세 식대 등을 기본급 외 별도 지급 시 입력"
              presets={[
                {label: '0원', value: '0'},
                {label: '20만원', value: '200,000'},
                {label: '40만원', value: '400,000'},
              ]}
            />

            <NumberInputField
              id="insurance-monthly-bonus"
              label="상여금 (월 환산액)"
              value={monthlyBonusStr}
              onChange={(val) => {
                setMonthlyBonusStr(val);
                setErrors((prev) => ({...prev, monthlyBonus: undefined, form: undefined}));
                markDirty();
              }}
              unit="원"
              placeholder="예: 0"
              error={errors.monthlyBonus}
              helperText="정기 상여금을 월 단위로 나눈 금액 (없으면 0원)"
              presets={[
                {label: '0원', value: '0'},
                {label: '30만원', value: '300,000'},
                {label: '50만원', value: '500,000'},
              ]}
            />
          </div>
        </div>

        {/* 근로자 / 사업주 구분 & 비과세 급여 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <span className="block text-sm font-semibold text-[#273444]">
              조회 기준 (근로자 / 사업주 구분)
            </span>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setUserRole('employee');
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  userRole === 'employee'
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                근로자 기준 (실수령액)
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserRole('employer');
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  userRole === 'employer'
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                사업주 기준 (회사 부담)
              </button>
            </div>
            <p className="mt-2 text-xs text-[#718096]">
              어느 기준을 선택해도 근로자 공제 내역(4대보험+소득세)과 사업주 4대보험 부담액을 모두 확인할 수 있습니다.
            </p>
          </div>

          <div className="rounded-2xl border border-[#CFEAD9] bg-[#ECF7F2]/55 p-5">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div>
                <span className="block text-sm font-bold text-[#273444]">
                  비과세 급여 포함 여부
                </span>
                <span className="mt-0.5 block text-xs text-[#718096]">
                  식대(월 20만 원 이내)·자가운전보조금 등은 4대보험 및 소득세 과세 대상에서 제외됩니다.
                </span>
              </div>
              <input
                type="checkbox"
                checked={hasNonTaxable}
                onChange={(e) => {
                  setHasNonTaxable(e.target.checked);
                  setErrors((prev) => ({...prev, nonTaxableAmount: undefined, form: undefined}));
                  markDirty();
                }}
                className="h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#31966B]"
              />
            </label>

            {hasNonTaxable && (
              <div className="mt-4">
                <NumberInputField
                  id="insurance-non-taxable"
                  label="월 비과세 급여액"
                  value={nonTaxableAmountStr}
                  onChange={(val) => {
                    setNonTaxableAmountStr(val);
                    setErrors((prev) => ({...prev, nonTaxableAmount: undefined, form: undefined}));
                    markDirty();
                  }}
                  unit="원"
                  placeholder="예: 200,000"
                  error={errors.nonTaxableAmount}
                  presets={[
                    {label: '0원', value: '0'},
                    {label: '식대 20만원', value: '200,000'},
                    {label: '식대+차량 40만원', value: '400,000'},
                  ]}
                />
              </div>
            )}
          </div>
        </div>

        {/* 근로소득세 계산 옵션 (부양가족 · 8~20세 자녀 · 원천징수 비율) + 사업장 규모 */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#D2DCE6] bg-[#EFF3F7]/65 p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#273444]">
                근로소득세 · 지방소득세 기준 (간이세액표 산식)
              </h3>
              <p className="mt-0.5 text-xs text-[#718096]">
                부양가족 수(본인 포함)와 8~20세 자녀 수, 원천징수 비율을 반영합니다.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberInputField
                id="insurance-dependents"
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
                allowDecimal={false}
                error={errors.dependentsCount}
                helperText="본인만 공제 시 1명 입력"
                presets={[
                  {label: '1명(본인)', value: '1'},
                  {label: '2명', value: '2'},
                  {label: '3명', value: '3'},
                  {label: '4명', value: '4'},
                ]}
              />

              <NumberInputField
                id="insurance-children"
                label="8~20세 자녀 수 (중복 방지)"
                value={childrenStr}
                onChange={(val) => {
                  setChildrenStr(val);
                  setErrors((prev) => ({...prev, childrenUnder20Count: undefined, form: undefined}));
                  markDirty();
                }}
                unit="명"
                placeholder="0"
                allowDecimal={false}
                error={errors.childrenUnder20Count}
                helperText="부양가족에 포함된 8~20세 자녀만 입력"
                presets={[
                  {label: '0명', value: '0'},
                  {label: '1명', value: '1'},
                  {label: '2명', value: '2'},
                ]}
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#273444]">
                근로소득세 원천징수 비율 선택
              </span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {WITHHOLDING_RATIO_OPTIONS.map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => {
                      setWithholdingRatio(ratio);
                      markDirty();
                    }}
                    className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                      withholdingRatio === ratio
                        ? 'border-[#263B53] bg-[#263B53] text-white'
                        : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                    }`}
                  >
                    {ratio}%{ratio === 100 ? ' (기본)' : ''}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8] p-5 flex flex-col justify-between">
            <div>
              <label htmlFor="insurance-company-scale" className="block text-sm font-bold text-[#273444]">
                사업장 규모 (사업주 고용보험 요율 기준)
              </label>
              <p className="mt-0.5 text-xs text-[#718096]">
                근로자 고용보험({(selectedConfig.employmentInsurance.unemploymentEmployeeRate * 100).toFixed(1)}%)은 동일하며, 사업주 고용안정·직업능력개발 요율만 기업 규모에 따라 다릅니다.
              </p>
              <select
                id="insurance-company-scale"
                value={companyScale}
                onChange={(e) => {
                  setCompanyScale(e.target.value as EmploymentScaleOption);
                  markDirty();
                }}
                className="mt-3 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-2 focus:ring-[#263B53]/20"
              >
                {SCALE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {selectedConfig.employmentInsurance.employerStabilityRates[opt].label} —{' '}
                    {selectedConfig.employmentInsurance.employerStabilityRates[opt].description}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-4 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs text-[#718096]">
              ※ 산재보험은 사업주 100% 부담이며 업종별 요율 차이가 크므로 근로자 실수령액에서 제외하고 별도 확인 안내로 표시합니다.
            </p>
          </div>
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

      {result && resultConfig && (
        <CalculationResultSection
          title={`${result.periodLabel} 4대보험 · 근로소득세 계산 결과`}
          primaryLabel={
            result.userRole === 'employer'
              ? '사업주 4대보험 부담액 합계 (산재보험 제외)'
              : '예상 실수령액 (4대보험 + 소득세·지방소득세 공제 후)'
          }
          primaryValue={
            result.userRole === 'employer'
              ? `월 ${formatWon(result.employerTotal)}`
              : `월 ${formatWon(result.estimatedNetSalary)}`
          }
          primarySubText={
            result.userRole === 'employer'
              ? `근로자 4대보험 ${formatWon(result.employeeTotal)} (세금 포함 총 공제 ${formatWon(
                  result.totalWorkerDeductions
                )}) · 근로자 실수령액 ${formatWon(result.estimatedNetSalary)}`
              : `세전 월 급여 ${formatWon(result.monthlySalary)}에서 6대 공제 합계 ${formatWon(
                  result.totalWorkerDeductions
                )} 공제 (4대보험 ${formatWon(result.employeeTotal)} + 세금 ${formatWon(
                  result.totalTax
                )})`
          }
          isStale={isStale}
          notice={{
            tone: 'info',
            title: '산재보험 요율 안내 · 사업주 전액 부담 (근로자 공제 없음)',
            description:
              '산재보험료는 근로자 급여에서 공제되지 않고 사업주가 전액 부담하며, 업종별 위험도와 개별실적요율에 따라 요율이 크게 달라집니다. 정확한 요율은 근로복지공단 산재보험료율표에서 확인해 주세요.',
          }}
          metrics={[
            {
              label: '근로자 4대보험 합계',
              value: formatWon(result.employeeTotal),
              subText: `과세급여 ${formatWon(result.taxableMonthlySalary)} 기준`,
            },
            {
              label: '근로소득세 + 지방소득세',
              value: formatWon(result.totalTax),
              subText: `소득세 ${formatWon(result.incomeTax)} · 지방세 ${formatWon(
                result.localIncomeTax
              )} (${result.withholdingRatio}%)`,
            },
            {
              label:
                result.userRole === 'employer' ? '근로자 총 공제액 합계' : '사업주 4대보험 부담액',
              value:
                result.userRole === 'employer'
                  ? formatWon(result.totalWorkerDeductions)
                  : formatWon(result.employerTotal),
              subText:
                result.userRole === 'employer'
                  ? `실수령액 ${formatWon(result.estimatedNetSalary)}`
                  : `${result.companyScaleLabel} · 산재보험 제외`,
            },
          ]}
          middleSlot={
            <div className="mt-6 space-y-5">
              {/* 근로자 6대 공제 항목 상세 요약 */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#273444]">
                    근로자 6대 공제 항목 및 실수령액 명세
                  </h4>
                  <span className="text-xs text-[#718096]">
                    부양가족 {result.dependentsCount}명 · 8~20세 자녀 {result.childrenUnder20Count}명 · 원천징수 {result.withholdingRatio}%
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {result.items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/60 px-3.5 py-3"
                    >
                      <dt className="text-xs font-semibold text-[#718096]">{item.name}</dt>
                      <dd className="mt-1 font-mono-num text-base font-bold text-[#273444]">
                        {formatWon(item.employeeAmount)}
                      </dd>
                    </div>
                  ))}
                  <div className="rounded-xl border border-[#D2DCE6] bg-[#EFF3F7]/70 px-3.5 py-3">
                    <dt className="text-xs font-semibold text-[#4A647A]">근로소득세</dt>
                    <dd className="mt-1 font-mono-num text-base font-bold text-[#263B53]">
                      {formatWon(result.incomeTax)}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-[#D2DCE6] bg-[#EFF3F7]/70 px-3.5 py-3">
                    <dt className="text-xs font-semibold text-[#4A647A]">지방소득세 (10%)</dt>
                    <dd className="mt-1 font-mono-num text-base font-bold text-[#263B53]">
                      {formatWon(result.localIncomeTax)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#E2E8F0] pt-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-[#F4F6F8] px-4 py-3">
                    <p className="text-xs text-[#718096]">세전 월 급여 총액</p>
                    <p className="mt-0.5 font-mono-num text-base font-bold text-[#273444]">
                      {formatWon(result.monthlySalary)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F4F6F8] px-4 py-3">
                    <p className="text-xs text-[#718096]">총 공제액 (4대보험 + 세금)</p>
                    <p className="mt-0.5 font-mono-num text-base font-bold text-[#263B53]">
                      -{formatWon(result.totalWorkerDeductions)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#CFEAD9] bg-[#ECF7F2] px-4 py-3">
                    <p className="text-xs font-semibold text-[#31966B]">예상 실수령액</p>
                    <p className="mt-0.5 font-mono-num text-lg font-bold text-[#1D4B43]">
                      {formatWon(result.estimatedNetSalary)}
                    </p>
                  </div>
                </div>
              </div>

              {/* 노사 부담 비교표 */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#273444]">
                    4대보험 · 원천세 항목별 근로자 / 사업주 상세 비교
                  </h4>
                  <span className="text-xs text-[#718096]">
                    각 항목 10원 미만 절사 적용 ({result.periodLabel})
                  </span>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-xs font-semibold text-[#718096]">
                        <th className="rounded-l-lg px-3 py-2.5">공제·부담 항목</th>
                        <th className="px-3 py-2.5">적용 요율 · 산출 기준</th>
                        <th className="px-3 py-2.5 text-right">근로자 공제</th>
                        <th className="px-3 py-2.5 text-right">사업주 부담</th>
                        <th className="rounded-r-lg px-3 py-2.5 text-right">합계</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]/80">
                      {result.items.map((item) => (
                        <tr key={item.id}>
                          <td className="px-3 py-3 align-top font-semibold text-[#273444]">
                            {item.name}
                          </td>
                          <td className="px-3 py-3 align-top text-xs text-[#718096]">
                            <p className="font-medium text-[#273444]">{item.rateLabel}</p>
                            <p className="mt-0.5">{item.appliedBaseLabel}</p>
                          </td>
                          <td className="px-3 py-3 text-right align-top font-mono-num font-semibold text-[#273444] whitespace-nowrap">
                            {formatWon(item.employeeAmount)}
                          </td>
                          <td className="px-3 py-3 text-right align-top font-mono-num font-semibold text-[#273444] whitespace-nowrap">
                            {formatWon(item.employerAmount)}
                          </td>
                          <td className="px-3 py-3 text-right align-top font-mono-num font-bold text-[#263B53] whitespace-nowrap">
                            {formatWon(item.totalAmount)}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-[#EFF3F7]/45">
                        <td className="px-3 py-3 align-top font-semibold text-[#273444]">근로소득세</td>
                        <td className="px-3 py-3 align-top text-xs text-[#718096]">
                          <p className="font-medium text-[#273444]">
                            간이세액 산식 · 원천징수 {result.withholdingRatio}%
                          </p>
                          <p className="mt-0.5">
                            기준세액 {formatWon(result.baseIncomeTax)}
                            {result.childTaxCreditMonthly > 0
                              ? ` · 자녀공제 -${formatWon(result.childTaxCreditMonthly)}`
                              : ''}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-right align-top font-mono-num font-semibold text-[#273444] whitespace-nowrap">
                          {formatWon(result.incomeTax)}
                        </td>
                        <td className="px-3 py-3 text-right align-top font-mono-num text-[#718096] whitespace-nowrap">
                          0원
                        </td>
                        <td className="px-3 py-3 text-right align-top font-mono-num font-bold text-[#263B53] whitespace-nowrap">
                          {formatWon(result.incomeTax)}
                        </td>
                      </tr>
                      <tr className="bg-[#EFF3F7]/45">
                        <td className="px-3 py-3 align-top font-semibold text-[#273444]">지방소득세</td>
                        <td className="px-3 py-3 align-top text-xs text-[#718096]">
                          근로소득세의 10% (10원 미만 절사)
                        </td>
                        <td className="px-3 py-3 text-right align-top font-mono-num font-semibold text-[#273444] whitespace-nowrap">
                          {formatWon(result.localIncomeTax)}
                        </td>
                        <td className="px-3 py-3 text-right align-top font-mono-num text-[#718096] whitespace-nowrap">
                          0원
                        </td>
                        <td className="px-3 py-3 text-right align-top font-mono-num font-bold text-[#263B53] whitespace-nowrap">
                          {formatWon(result.localIncomeTax)}
                        </td>
                      </tr>
                      <tr className="bg-[#F4F6F8]/60">
                        <td className="px-3 py-3 font-semibold text-[#273444]">산재보험</td>
                        <td colSpan={4} className="px-3 py-3 text-xs font-medium text-[#718096]">
                          {result.industrialAccidentNotice} — 근로자 0원 · 사업주 업종별 요율 별도 확인
                        </td>
                      </tr>
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-[#CBD5E1] bg-[#F4F6F8]/80 font-semibold">
                        <td colSpan={2} className="px-3 py-2.5 text-[#273444]">
                          4대보험 소계 (산재 제외)
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono-num text-[#263B53] whitespace-nowrap">
                          {formatWon(result.employeeTotal)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono-num text-[#263B53] whitespace-nowrap">
                          {formatWon(result.employerTotal)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono-num text-[#263B53] whitespace-nowrap">
                          {formatWon(result.combinedTotal)}
                        </td>
                      </tr>
                      <tr className="border-t-2 border-[#CBD5E1] bg-[#ECF7F2]/60 font-bold">
                        <td colSpan={2} className="px-3 py-3 text-[#273444]">
                          총 공제 · 부담 합계 (4대보험 + 근로소득세·지방소득세)
                        </td>
                        <td className="px-3 py-3 text-right font-mono-num text-[#263B53] whitespace-nowrap">
                          {formatWon(result.totalWorkerDeductions)}
                        </td>
                        <td className="px-3 py-3 text-right font-mono-num text-[#263B53] whitespace-nowrap">
                          {formatWon(result.employerTotal)}
                        </td>
                        <td className="px-3 py-3 text-right font-mono-num text-[#31966B] whitespace-nowrap">
                          {formatWon(result.totalWorkerDeductions + result.employerTotal)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          basisInfo={`${resultConfig.referenceNote} · 간이세액표 법정 산식`}
          inputSummary={[
            {label: '적용 기간', value: result.periodLabel},
            {label: '조회 기준', value: result.userRole === 'employer' ? '사업주 기준' : '근로자 기준'},
            {
              label: '월 급여 합계',
              value: `${formatWon(result.monthlySalary)} (기본 ${formatNumber(
                result.baseSalary
              )} / 수당 ${formatNumber(result.fixedAllowance)} / 상여 ${formatNumber(
                result.monthlyBonus
              )})`,
            },
            {label: '비과세 급여', value: formatWon(result.nonTaxableAmount)},
            {label: '과세 급여(보수월액)', value: formatWon(result.taxableMonthlySalary)},
            {
              label: '공제가족 · 자녀',
              value: `부양가족 ${result.dependentsCount}명 · 8~20세 자녀 ${result.childrenUnder20Count}명 (${result.withholdingRatio}%)`,
            },
            {label: '사업장 규모', value: result.companyScaleLabel},
          ]}
        />
      )}
    </div>
  );
}
