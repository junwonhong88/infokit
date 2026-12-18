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
} from '../types/calculator';
import {formatWon, parseNumberInput} from '../utils/formatters';
import {calculateSocialInsurance} from '../utils/taxInsuranceCalculations';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

interface SocialInsuranceErrors {
  monthlySalary?: string;
  nonTaxableAmount?: string;
  form?: string;
}

const SCALE_OPTIONS: EmploymentScaleOption[] = [
  'under_150',
  '150_priority',
  '150_to_1000',
  'over_1000',
];

export function SocialInsuranceCalculator() {
  const [monthlySalaryStr, setMonthlySalaryStr] = useState<string>('');
  const [userRole, setUserRole] = useState<InsuranceUserRole>('employee');
  const [yearPeriod, setYearPeriod] = useState<InsuranceYearPeriod>('2026_H2');
  const [hasNonTaxable, setHasNonTaxable] = useState<boolean>(true);
  const [nonTaxableAmountStr, setNonTaxableAmountStr] = useState<string>('200,000');
  const [companyScale, setCompanyScale] = useState<EmploymentScaleOption>('under_150');

  const [errors, setErrors] = useState<SocialInsuranceErrors>({});
  const [result, setResult] = useState<SocialInsuranceResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);

  const selectedConfig = SOCIAL_INSURANCE_CONFIGS[yearPeriod];

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const monthlySalary = parseNumberInput(monthlySalaryStr);
    const nonTaxableAmount =
      !hasNonTaxable || nonTaxableAmountStr.trim() === ''
        ? 0
        : parseNumberInput(nonTaxableAmountStr);

    const nextErrors: SocialInsuranceErrors = {};
    if (!Number.isFinite(monthlySalary) || monthlySalary <= 0) {
      nextErrors.monthlySalary = '월 급여(세전)를 1원 이상 숫자로 입력해 주세요.';
    }
    if (hasNonTaxable && (!Number.isFinite(nonTaxableAmount) || nonTaxableAmount < 0)) {
      nextErrors.nonTaxableAmount = '비과세 급여는 0원 이상 숫자로 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateSocialInsurance({
      monthlySalary,
      userRole,
      yearPeriod,
      hasNonTaxable,
      nonTaxableAmount,
      companyScale,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setMonthlySalaryStr('');
    setUserRole('employee');
    setYearPeriod('2026_H2');
    setHasNonTaxable(true);
    setNonTaxableAmountStr('200,000');
    setCompanyScale('under_150');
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
          <h2 className="text-xl font-bold text-[#273444]">4대보험 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            월 급여와 적용 연도·반기, 근로자/사업주 구분, 비과세 금액을 입력해 국민연금·건강보험·장기요양·고용보험 부담액을 계산합니다.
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
                  <span className="mt-1 text-[11px] leading-snug text-[#718096]">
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

        {/* 근로자 / 사업주 구분 & 월 급여 */}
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
                근로자 기준 (급여 공제)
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
              근로자와 사업주 모두 선택해도 두 부담액 합계 내역을 함께 비교할 수 있습니다.
            </p>
          </div>

          <NumberInputField
            id="insurance-monthly-salary"
            label="월 급여 (세전 총액)"
            value={monthlySalaryStr}
            onChange={(val) => {
              setMonthlySalaryStr(val);
              setErrors((prev) => ({...prev, monthlySalary: undefined, form: undefined}));
              markDirty();
            }}
            unit="원"
            placeholder="예: 3,500,000"
            error={errors.monthlySalary}
            helperText="비과세 수당(식대 등)을 포함한 세전 월 급여 총액을 입력하세요."
            presets={[
              {label: '250만원', value: '2,500,000'},
              {label: '300만원', value: '3,000,000'},
              {label: '400만원', value: '4,000,000'},
              {label: '500만원', value: '5,000,000'},
            ]}
          />
        </div>

        {/* 비과세 급여 여부 및 금액 + 사업주 고용보험 규모 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#CFEAD9] bg-[#ECF7F2]/55 p-5">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div>
                <span className="block text-sm font-bold text-[#273444]">
                  비과세 급여 포함 여부
                </span>
                <span className="mt-0.5 block text-xs text-[#718096]">
                  식대(월 20만 원 이내)·자가운전보조금 등은 4대보험 보수월액에서 제외됩니다.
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

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8] p-5">
            <label htmlFor="insurance-company-scale" className="block text-sm font-bold text-[#273444]">
              사업장 규모 (사업주 고용보험 요율 기준)
            </label>
            <p className="mt-0.5 text-xs text-[#718096]">
              근로자 고용보험(0.9%)은 동일하며, 사업주 고용안정·직업능력개발 요율만 기업 규모에 따라 다릅니다.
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
            <p className="mt-2.5 text-xs text-[#718096]">
              ※ 산재보험은 업종별 요율이 상이하므로 본 계산에서는 임의 추정하지 않고 별도 안내로 표시합니다.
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
          title={`${result.periodLabel} 4대보험 계산 결과`}
          primaryLabel={
            result.userRole === 'employer'
              ? '사업주 4대보험 부담액 합계 (산재보험 제외)'
              : '4대보험 공제 후 예상 급여 (근로자 · 세금 공제 전)'
          }
          primaryValue={
            result.userRole === 'employer'
              ? `월 ${formatWon(result.employerTotal)}`
              : `월 ${formatWon(result.estimatedNetSalary)}`
          }
          primarySubText={
            result.userRole === 'employer'
              ? `근로자 공제액 ${formatWon(result.employeeTotal)} · 노사 총 납부액 ${formatWon(
                  result.combinedTotal
                )} (${result.companyScaleLabel})`
              : `월 급여 ${formatWon(result.monthlySalary)}에서 근로자 4대보험 ${formatWon(
                  result.employeeTotal
                )} 공제 (사업주 부담액 ${formatWon(result.employerTotal)} 별도)`
          }
          isStale={isStale}
          notice={{
            tone: 'info',
            title: '산재보험 요율 안내 · 업종별 상이 (별도 확인 필요)',
            description:
              '산재보험료는 근로자 부담 없이 사업주가 전액 부담하며, 건설업·제조업·사무직 등 업종별 위험도와 개별실적요율에 따라 요율이 크게 달라집니다. 정확한 산재보험료는 근로복지공단 업종별 요율표에서 확인해 주세요.',
          }}
          metrics={[
            {
              label: '근로자 부담액 합계',
              value: formatWon(result.employeeTotal),
              subText: `과세 보수월액 ${formatWon(result.taxableMonthlySalary)} 기준`,
            },
            {
              label: '사업주 부담액 합계',
              value: formatWon(result.employerTotal),
              subText: `${result.companyScaleLabel} · 산재보험 제외`,
            },
            {
              label: '공제 후 예상 급여 (세전소득세 제외)',
              value: formatWon(result.estimatedNetSalary),
              subText: `노사 총 납부 4대보험 ${formatWon(result.combinedTotal)}`,
            },
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-sm font-bold text-[#273444]">보험별 상세 공제 · 부담 내역</h4>
                <span className="text-xs text-[#718096]">
                  각 항목 10원 미만 절사 적용 ({result.periodLabel})
                </span>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-xs font-semibold text-[#718096]">
                      <th className="rounded-l-lg px-3 py-2.5">보험 항목</th>
                      <th className="px-3 py-2.5">적용 요율 · 기준</th>
                      <th className="px-3 py-2.5 text-right">근로자 부담</th>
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
                    <tr className="bg-[#F4F6F8]/60">
                      <td className="px-3 py-3 font-semibold text-[#273444]">산재보험</td>
                      <td colSpan={4} className="px-3 py-3 text-xs font-medium text-[#718096]">
                        {result.industrialAccidentNotice} — 근로자 0원 · 사업주 업종별 요율 별도 확인
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-[#CBD5E1] bg-[#ECF7F2]/60 font-bold">
                      <td colSpan={2} className="px-3 py-3 text-[#273444]">
                        4대보험 합계 (산재 제외)
                      </td>
                      <td className="px-3 py-3 text-right font-mono-num text-[#263B53] whitespace-nowrap">
                        {formatWon(result.employeeTotal)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono-num text-[#263B53] whitespace-nowrap">
                        {formatWon(result.employerTotal)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono-num text-[#31966B] whitespace-nowrap">
                        {formatWon(result.combinedTotal)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          basisInfo={resultConfig.referenceNote}
          inputSummary={[
            {label: '적용 기간', value: result.periodLabel},
            {label: '조회 기준', value: result.userRole === 'employer' ? '사업주 기준' : '근로자 기준'},
            {label: '월 급여 (세전)', value: formatWon(result.monthlySalary)},
            {label: '비과세 급여', value: formatWon(result.nonTaxableAmount)},
            {label: '보수월액 (과세)', value: formatWon(result.taxableMonthlySalary)},
            {label: '기업 규모', value: result.companyScaleLabel},
          ]}
        />
      )}
    </div>
  );
}
