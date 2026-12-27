import React, {useEffect, useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {CompanySizeOption, OvertimeResult} from '../types/calculator';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateOvertimePay} from '../utils/salaryCalculations';
import {NumberInputField} from './NumberInputField';
import {CalculationResultSection} from './CalculationResultSection';
import {ScenarioComparisonCard} from './ScenarioComparisonCard';

interface OvertimeCalculatorProps {
  prefilledHourlyWage?: number | null;
}

interface OvertimeErrors {
  hourlyWage?: string;
  overtimeHours?: string;
  form?: string;
}

const COMPANY_SIZE_OPTIONS: {
  id: CompanySizeOption;
  label: string;
  description: string;
}[] = [
  {
    id: '5_or_more',
    label: '5인 이상 사업장',
    description: '법정 가산수당 50% 적용 (시급의 1.5배)',
  },
  {
    id: 'under_5',
    label: '5인 미만 사업장',
    description: '법정 가산수당 미적용 (기본 시급 1.0배)',
  },
  {
    id: 'unknown',
    label: '잘 모르겠음 (확인 필요)',
    description: '1.0배 ~ 1.5배 예상 범위와 확인 사항 안내',
  },
];

export function OvertimeCalculator({prefilledHourlyWage}: OvertimeCalculatorProps) {
  const [hourlyWageStr, setHourlyWageStr] = useState<string>('');
  const [overtimeHoursStr, setOvertimeHoursStr] = useState<string>('');
  const [companySize, setCompanySize] = useState<CompanySizeOption>('5_or_more');

  const [errors, setErrors] = useState<OvertimeErrors>({});
  const [result, setResult] = useState<OvertimeResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [extraHours, setExtraHours] = useState<'4' | '8'>('4');

  useEffect(() => {
    if (prefilledHourlyWage && prefilledHourlyWage > 0) {
      setHourlyWageStr(formatNumber(prefilledHourlyWage));
      setErrors((prev) => ({...prev, hourlyWage: undefined, form: undefined}));
      if (result) setIsStale(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefilledHourlyWage]);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const hourlyWage = parseNumberInput(hourlyWageStr);
    const overtimeHours = parseNumberInput(overtimeHoursStr);

    const nextErrors: OvertimeErrors = {};

    if (!Number.isFinite(hourlyWage) || hourlyWage <= 0) {
      nextErrors.hourlyWage = '시급을 1원 이상 숫자로 입력해 주세요.';
    }
    if (!Number.isFinite(overtimeHours) || overtimeHours <= 0 || overtimeHours > 300) {
      nextErrors.overtimeHours = '연장근로시간은 0 초과 ~ 300시간 이하로 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateOvertimePay({
      hourlyWage,
      overtimeHours,
      companySize,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setHourlyWageStr('');
    setOvertimeHoursStr('');
    setCompanySize('5_or_more');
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
          <h2 className="text-xl font-bold text-[#273444]">연장근로수당 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            시급과 연장근로시간, 사업장 상시근로자 수를 선택하면 법정 가산수당 적용 여부에 따른 예상 금액을 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="overtime-hourly-wage"
            label="시급 (통상시급)"
            value={hourlyWageStr}
            onChange={(val) => {
              setHourlyWageStr(val);
              setErrors((prev) => ({...prev, hourlyWage: undefined, form: undefined}));
              markDirty();
            }}
            unit="원"
            placeholder="예: 12,000"
            error={errors.hourlyWage}
            helperText="연장근로수당 계산의 기준이 되는 시간당 통상임금을 입력하세요."
            presets={[
              {label: '10,030원', value: '10,030'},
              {label: '12,000원', value: '12,000'},
              {label: '15,000원', value: '15,000'},
            ]}
          />

          <NumberInputField
            id="overtime-hours"
            label="연장근로시간"
            value={overtimeHoursStr}
            onChange={(val) => {
              setOvertimeHoursStr(val);
              setErrors((prev) => ({...prev, overtimeHours: undefined, form: undefined}));
              markDirty();
            }}
            unit="시간"
            allowDecimal
            placeholder="예: 10"
            error={errors.overtimeHours}
            helperText="소정근로시간 또는 법정근로시간을 초과해 근무한 시간을 입력하세요."
            presets={[
              {label: '4시간', value: '4'},
              {label: '10시간', value: '10'},
              {label: '20시간', value: '20'},
            ]}
          />
        </div>

        {/* 사업장 상시근로자 수 선택 */}
        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-[#273444]">
            사업장 상시근로자 수
          </legend>
          <p className="mt-1 text-xs text-[#718096]">
            5인 이상 여부에 따라 연장근로 가산수당(50%) 법적 적용이 달라집니다.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {COMPANY_SIZE_OPTIONS.map((option) => {
              const isSelected = companySize === option.id;
              return (
                <label
                  key={option.id}
                  className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition-colors ${
                    isSelected
                      ? 'border-[#263B53] bg-[#E8EFF5]/70 ring-1 ring-[#263B53]'
                      : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F4F6F8]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="company-size"
                      value={option.id}
                      checked={isSelected}
                      onChange={() => {
                        setCompanySize(option.id);
                        markDirty();
                      }}
                      className="h-4 w-4 border-[#CBD5E1] text-[#263B53] focus:ring-[#263B53]"
                    />
                    <span className="text-sm font-bold text-[#273444]">
                      {option.label}
                    </span>
                  </div>
                  <p className="mt-2 pl-6 text-xs leading-relaxed text-[#718096]">
                    {option.description}
                  </p>
                </label>
              );
            })}
          </div>
        </fieldset>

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
            <RotateCcw className="h-4 w-4 shrink-0 text-[#718096]" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title="연장근로수당 계산 결과"
          primaryLabel={`예상 연장근로수당 (${result.multiplierLabel})`}
          primaryValue={
            result.appliedPay !== null
              ? formatWon(result.appliedPay)
              : `${formatWon(result.basePay)} ~ ${formatWon(result.premiumPay)}`
          }
          primarySubText={result.statusSummary}
          isStale={isStale}
          notice={
            result.needsConfirmation
              ? {
                  tone: 'warning',
                  title: '가산수당 적용 여부 확인이 필요합니다',
                  description:
                    '상시근로자 수가 5인 이상인지 불확실하여 5인 미만 기준(1.0배)과 5인 이상 기준(1.5배)을 함께 안내합니다. 정확한 수당 확인을 위해 사업장 상시근로자 수와 근로계약서를 확인해 주세요.',
                }
              : result.companySize === '5_or_more'
                ? {
                    tone: 'success',
                    title: '5인 이상 사업장 · 법정 가산수당(50%) 적용',
                    description:
                      '통상시급 1.0배에 연장근로 가산 0.5배를 더한 총 1.5배 기준으로 계산되었습니다.',
                  }
                : {
                    tone: 'info',
                    title: '5인 미만 사업장 · 법정 가산수당 미적용',
                    description:
                      '근로기준법 제56조에 따라 5인 미만 사업장은 50% 가산 의무가 적용되지 않으므로 기본 시급(1.0배) 기준으로 계산되었습니다. 별도 가산 약정이 있는 경우 확인이 필요합니다.',
                  }
          }
          metrics={[
            {
              label: '기본 연장근로 임금 (1.0배)',
              value: formatWon(result.basePay),
              subText: `${formatWon(result.hourlyWage)} × ${formatNumber(result.overtimeHours, 2)}시간`,
            },
            {
              label: '가산수당 (0.5배 추가분)',
              value:
                result.companySize === 'under_5'
                  ? '0원 (미적용)'
                  : formatWon(result.addedPay),
              subText:
                result.companySize === 'unknown'
                  ? '5인 이상 사업장 해당 시'
                  : result.companySize === '5_or_more'
                    ? '50% 법정 가산분'
                    : '5인 미만 법정 제외',
            },
            {
              label: '5인 이상 기준 총액 (1.5배)',
              value: formatWon(result.premiumPay),
              subText: '기본 임금 + 50% 가산',
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="근로기준법 제56조 · 제11조 기준"
          inputSummary={[
            {label: '시급 (통상시급)', value: formatWon(result.hourlyWage)},
            {label: '연장근로시간', value: `${formatNumber(result.overtimeHours, 2)}시간`},
            {
              label: '사업장 상시근로자 수',
              value:
                result.companySize === '5_or_more'
                  ? '5인 이상'
                  : result.companySize === 'under_5'
                    ? '5인 미만'
                    : '확인 필요',
            },
          ]}
        />
      )}

      {result && (() => {
        const deltaH = extraHours === '4' ? 4 : 8;
        const alt = calculateOvertimePay({
          hourlyWage: result.hourlyWage,
          overtimeHours: result.overtimeHours + deltaH,
          companySize: result.companySize,
        });
        const baseVal = result.appliedPay ?? result.premiumPay;
        const altVal = alt.appliedPay ?? alt.premiumPay;
        const diff = altVal - baseVal;
        const addedDiff = alt.addedPay - result.addedPay;
        return (
          <ScenarioComparisonCard
            title="연장근로시간별 예상 수당 비교"
            subtitle="동일 통상시급과 사업장 규모 기준에서 연장근로가 더 발생했을 때 수당 차이를 비교합니다."
            presets={[
              {id: '4', label: '+4시간 연장'},
              {id: '8', label: '+8시간 연장'},
            ]}
            activePresetId={extraHours}
            onSelectPreset={(id) => setExtraHours(id as '4' | '8')}
            baseLabel={`현재 입력 (${formatNumber(result.overtimeHours, 2)}시간)`}
            basePrimary={formatWon(baseVal)}
            baseSub={result.multiplierLabel}
            altLabel={`비교 조건 (${formatNumber(alt.overtimeHours, 2)}시간)`}
            altPrimary={formatWon(altVal)}
            altSub={alt.multiplierLabel}
            deltaSummary={`연장근로가 +${deltaH}시간 늘어나면 예상 수당은 +${formatWon(diff)} 증가합니다.${
              result.companySize === 'unknown' ? ' (5인 이상 1.5배 기준 비교)' : ''
            }`}
            rows={[
              {
                label: '기본 임금 (1.0배)',
                baseValue: formatWon(result.basePay),
                altValue: formatWon(alt.basePay),
                deltaText: `+${formatWon(alt.basePay - result.basePay)}`,
                tone: 'neutral',
              },
              {
                label: '법정 가산수당 (0.5배)',
                baseValue: result.companySize === 'under_5' ? '0원' : formatWon(result.addedPay),
                altValue: result.companySize === 'under_5' ? '0원' : formatWon(alt.addedPay),
                deltaText: result.companySize === 'under_5' ? '0원' : `+${formatWon(addedDiff)}`,
                tone: result.companySize === 'under_5' ? 'neutral' : 'positive',
              },
              {
                label: '비교 기준 수당 합계',
                baseValue: formatWon(baseVal),
                altValue: formatWon(altVal),
                deltaText: `+${formatWon(diff)}`,
                tone: 'positive',
              },
            ]}
            explanations={[
              result.companySize === 'under_5'
                ? '5인 미만 사업장은 법정 50% 가산 의무가 없어 추가 시간 × 1.0배만큼만 증가합니다.'
                : '5인 이상 사업장은 추가 연장근로 1시간마다 통상시급의 1.5배(기본 1.0 + 가산 0.5)가 더해집니다.',
              '주 52시간 한도(법정 40시간 + 연장 최대 12시간)와 실제 근로시간 기록을 함께 관리하는 것이 안전합니다.',
            ]}
          />
        );
      })()}
    </div>
  );
}
