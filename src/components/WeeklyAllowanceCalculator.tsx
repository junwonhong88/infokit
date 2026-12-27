import React, {useEffect, useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {WeeklyAllowanceResult} from '../types/calculator';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateWeeklyAllowance} from '../utils/salaryCalculations';
import {NumberInputField} from './NumberInputField';
import {CalculationResultSection} from './CalculationResultSection';
import {ScenarioComparisonCard} from './ScenarioComparisonCard';

interface WeeklyAllowanceCalculatorProps {
  prefilledHourlyWage?: number | null;
}

interface WeeklyErrors {
  hourlyWage?: string;
  weeklyScheduledHours?: string;
  weeklyWorkDays?: string;
  dailyScheduledHours?: string;
  form?: string;
}

export function WeeklyAllowanceCalculator({
  prefilledHourlyWage,
}: WeeklyAllowanceCalculatorProps) {
  const [hourlyWageStr, setHourlyWageStr] = useState<string>('');
  const [weeklyScheduledHoursStr, setWeeklyScheduledHoursStr] = useState<string>('40');
  const [weeklyWorkDaysStr, setWeeklyWorkDaysStr] = useState<string>('5');
  const [dailyScheduledHoursStr, setDailyScheduledHoursStr] = useState<string>('8');

  const [errors, setErrors] = useState<WeeklyErrors>({});
  const [result, setResult] = useState<WeeklyAllowanceResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [compareMode, setCompareMode] = useState<'plus5' | 'threshold15'>('threshold15');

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

  const handleSyncWeeklyHoursFromDays = () => {
    const days = parseNumberInput(weeklyWorkDaysStr);
    const daily = parseNumberInput(dailyScheduledHoursStr);
    if (Number.isFinite(days) && days > 0 && Number.isFinite(daily) && daily > 0) {
      const total = Number((days * daily).toFixed(2));
      setWeeklyScheduledHoursStr(formatNumber(total, 2));
      setErrors((prev) => ({
        ...prev,
        weeklyScheduledHours: undefined,
        form: undefined,
      }));
      markDirty();
    }
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const hourlyWage = parseNumberInput(hourlyWageStr);
    const weeklyScheduledHours = parseNumberInput(weeklyScheduledHoursStr);
    const weeklyWorkDays = parseNumberInput(weeklyWorkDaysStr);
    const dailyScheduledHours = parseNumberInput(dailyScheduledHoursStr);

    const nextErrors: WeeklyErrors = {};

    if (!Number.isFinite(hourlyWage) || hourlyWage <= 0) {
      nextErrors.hourlyWage = '시급을 1원 이상 숫자로 입력해 주세요.';
    }
    if (
      !Number.isFinite(weeklyScheduledHours) ||
      weeklyScheduledHours <= 0 ||
      weeklyScheduledHours > 168
    ) {
      nextErrors.weeklyScheduledHours =
        '주 소정근로시간은 0 초과 ~ 168시간 이하로 입력해 주세요.';
    }
    if (!Number.isFinite(weeklyWorkDays) || weeklyWorkDays < 1 || weeklyWorkDays > 7) {
      nextErrors.weeklyWorkDays = '주 근무일수는 1일 ~ 7일 사이로 입력해 주세요.';
    }
    if (
      !Number.isFinite(dailyScheduledHours) ||
      dailyScheduledHours <= 0 ||
      dailyScheduledHours > 24
    ) {
      nextErrors.dailyScheduledHours =
        '하루 소정근로시간은 0 초과 ~ 24시간 이하로 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateWeeklyAllowance({
      hourlyWage,
      weeklyScheduledHours,
      weeklyWorkDays,
      dailyScheduledHours,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setHourlyWageStr('');
    setWeeklyScheduledHoursStr('40');
    setWeeklyWorkDaysStr('5');
    setDailyScheduledHoursStr('8');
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
          <h2 className="text-xl font-bold text-[#273444]">주휴수당 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            시급과 주 소정근로시간, 근무일수를 입력하면 주 15시간 이상 법정 요건을 반영한 예상 주휴수당을 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="weekly-hourly-wage"
            label="시급"
            value={hourlyWageStr}
            onChange={(val) => {
              setHourlyWageStr(val);
              setErrors((prev) => ({...prev, hourlyWage: undefined, form: undefined}));
              markDirty();
            }}
            unit="원"
            placeholder="예: 10,030"
            error={errors.hourlyWage}
            helperText="계약된 시급(통상시급)을 입력하세요."
            presets={[
              {label: '10,030원(최저)', value: '10,030'},
              {label: '12,000원', value: '12,000'},
              {label: '15,000원', value: '15,000'},
            ]}
          />

          <NumberInputField
            id="weekly-scheduled-hours"
            label="주 소정근로시간"
            value={weeklyScheduledHoursStr}
            onChange={(val) => {
              setWeeklyScheduledHoursStr(val);
              setErrors((prev) => ({
                ...prev,
                weeklyScheduledHours: undefined,
                form: undefined,
              }));
              markDirty();
            }}
            unit="시간"
            allowDecimal
            placeholder="예: 40"
            error={errors.weeklyScheduledHours}
            helperText="법정 주휴수당은 1주 소정근로시간 15시간 이상부터 발생합니다."
            rightAction={
              <button
                type="button"
                onClick={handleSyncWeeklyHoursFromDays}
                className="text-xs font-semibold text-[#263B53] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap"
              >
                근무일수 × 하루시간 반영
              </button>
            }
            presets={[
              {label: '주 40시간', value: '40'},
              {label: '주 20시간', value: '20'},
              {label: '주 14시간', value: '14'},
            ]}
          />

          <NumberInputField
            id="weekly-work-days"
            label="주 근무일수"
            value={weeklyWorkDaysStr}
            onChange={(val) => {
              setWeeklyWorkDaysStr(val);
              setErrors((prev) => ({...prev, weeklyWorkDays: undefined, form: undefined}));
              markDirty();
            }}
            unit="일"
            allowDecimal
            placeholder="예: 5"
            error={errors.weeklyWorkDays}
            helperText="일주일 동안 출근하기로 약정한 날 수(1~7일)를 입력하세요."
            presets={[
              {label: '주 5일', value: '5'},
              {label: '주 4일', value: '4'},
              {label: '주 3일', value: '3'},
            ]}
          />

          <NumberInputField
            id="weekly-daily-hours"
            label="하루 소정근로시간"
            value={dailyScheduledHoursStr}
            onChange={(val) => {
              setDailyScheduledHoursStr(val);
              setErrors((prev) => ({
                ...prev,
                dailyScheduledHours: undefined,
                form: undefined,
              }));
              markDirty();
            }}
            unit="시간"
            allowDecimal
            placeholder="예: 8"
            error={errors.dailyScheduledHours}
            helperText="하루 기준 약정 근무시간(휴게시간 제외)을 입력하세요."
            presets={[
              {label: '8시간', value: '8'},
              {label: '6시간', value: '6'},
              {label: '5시간', value: '5'},
            ]}
          />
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
            <RotateCcw className="h-4 w-4 shrink-0 text-[#718096]" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title="주휴수당 계산 결과"
          primaryLabel={`1주 예상 주휴수당 (시급 ${formatWon(result.hourlyWage)} 기준)`}
          primaryValue={formatWon(result.weeklyAllowance)}
          primarySubText={
            result.isEligible
              ? `주휴시간 ${formatNumber(result.weeklyHolidayHours, 2)}시간 인정 · 월 환산 시 약 ${formatWon(result.monthlyEstimatedAllowance)} (4.345주 기준)`
              : '주 15시간 미만 근무로 법정 주휴수당 발생 대상에 해당하지 않습니다.'
          }
          isStale={isStale}
          notice={
            result.isEligible
              ? {
                  tone: 'success',
                  title: '법정 요건 충족 (주 15시간 이상 근무)',
                  description:
                    '1주 소정근로시간이 15시간 이상이며, 소정근로일을 모두 개근한 경우 주휴수당이 발생합니다. 다만 실제 지급 여부는 근로 형태(월급제 포함 여부 등)와 개근 요건에 따라 달라질 수 있습니다.',
                }
              : {
                  tone: 'warning',
                  title: '법정 주휴수당 미적용 (주 15시간 미만)',
                  description:
                    '근로기준법상 주휴수당은 1주 소정근로시간이 15시간 이상인 경우에 발생합니다. 다만 4주 평균 근로시간이 15시간 이상이거나 회사 내 별도 약정이 있는 경우 지급 여부가 달라질 수 있습니다.',
                }
          }
          metrics={[
            {
              label: '인정 유급 주휴시간',
              value: `${formatNumber(result.weeklyHolidayHours, 2)}시간`,
              subText:
                result.weeklyScheduledHours >= 40
                  ? '주 40시간 이상 최대 8시간'
                  : result.isEligible
                    ? '40시간 비례 산정'
                    : '주 15시간 미만',
            },
            {
              label: '1주 기본 근로급여',
              value: formatWon(result.weeklyRegularPay),
              subText: `${formatNumber(result.weeklyScheduledHours, 2)}시간 기준`,
            },
            {
              label: '1주 총 예상 급여',
              value: formatWon(result.weeklyTotalWithAllowance),
              subText: '기본 근로급여 + 주휴수당',
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="근로기준법 제55조 · 시행령 제30조 기준"
          inputSummary={[
            {label: '시급', value: formatWon(result.hourlyWage)},
            {label: '주 소정근로시간', value: `${formatNumber(result.weeklyScheduledHours, 2)}시간`},
            {label: '주 근무일수', value: `${formatNumber(result.weeklyWorkDays)}일`},
            {label: '하루 소정근로시간', value: `${formatNumber(result.dailyScheduledHours, 2)}시간`},
          ]}
        />
      )}

      {result && (() => {
        const altHours =
          compareMode === 'threshold15'
            ? result.weeklyScheduledHours >= 15
              ? 14
              : 15
            : Math.min(52, Math.round((result.weeklyScheduledHours + 5) * 100) / 100);
        const alt = calculateWeeklyAllowance({
          hourlyWage: result.hourlyWage,
          weeklyScheduledHours: altHours,
          weeklyWorkDays: result.weeklyWorkDays,
          dailyScheduledHours:
            result.weeklyWorkDays > 0
              ? Number((altHours / result.weeklyWorkDays).toFixed(2))
              : result.dailyScheduledHours,
        });
        const allowDiff = alt.weeklyAllowance - result.weeklyAllowance;
        const totalDiff = alt.weeklyTotalWithAllowance - result.weeklyTotalWithAllowance;
        const monthDiff = alt.monthlyEstimatedAllowance - result.monthlyEstimatedAllowance;
        return (
          <ScenarioComparisonCard
            title="근무시간별 주휴수당 · 주급 비교"
            subtitle="동일 시급에서 주 15시간 경계 또는 근무시간을 5시간 늘렸을 때 주휴수당과 주급 차이를 비교합니다."
            presets={[
              {
                id: 'threshold15',
                label: result.weeklyScheduledHours >= 15 ? '주 14시간 비교' : '주 15시간 비교',
              },
              {id: 'plus5', label: '주 +5시간 근무'},
            ]}
            activePresetId={compareMode}
            onSelectPreset={(id) => setCompareMode(id as 'plus5' | 'threshold15')}
            baseLabel={`현재 입력 (주 ${formatNumber(result.weeklyScheduledHours, 2)}시간)`}
            basePrimary={`주휴 ${formatWon(result.weeklyAllowance)}`}
            baseSub={`주 총 예상 ${formatWon(result.weeklyTotalWithAllowance)}`}
            altLabel={`비교 조건 (주 ${formatNumber(altHours, 2)}시간)`}
            altPrimary={`주휴 ${formatWon(alt.weeklyAllowance)}`}
            altSub={`주 총 예상 ${formatWon(alt.weeklyTotalWithAllowance)}`}
            deltaSummary={`비교 조건 시 1주 주휴수당은 ${allowDiff >= 0 ? '+' : ''}${formatWon(allowDiff)}, 1주 총 예상 급여는 ${totalDiff >= 0 ? '+' : ''}${formatWon(totalDiff)} 차이납니다.`}
            rows={[
              {
                label: '인정 주휴시간',
                baseValue: `${formatNumber(result.weeklyHolidayHours, 2)}시간`,
                altValue: `${formatNumber(alt.weeklyHolidayHours, 2)}시간`,
                deltaText: `${alt.weeklyHolidayHours - result.weeklyHolidayHours >= 0 ? '+' : ''}${formatNumber(alt.weeklyHolidayHours - result.weeklyHolidayHours, 2)}시간`,
                tone: 'neutral',
              },
              {
                label: '1주 주휴수당',
                baseValue: formatWon(result.weeklyAllowance),
                altValue: formatWon(alt.weeklyAllowance),
                deltaText: `${allowDiff >= 0 ? '+' : ''}${formatWon(allowDiff)}`,
                tone: allowDiff > 0 ? 'positive' : allowDiff < 0 ? 'negative' : 'neutral',
              },
              {
                label: '월 환산 주휴수당 (4.345주)',
                baseValue: formatWon(result.monthlyEstimatedAllowance),
                altValue: formatWon(alt.monthlyEstimatedAllowance),
                deltaText: `${monthDiff >= 0 ? '+' : ''}${formatWon(monthDiff)}`,
                tone: monthDiff > 0 ? 'positive' : monthDiff < 0 ? 'negative' : 'neutral',
              },
              {
                label: '1주 총 예상 급여',
                baseValue: formatWon(result.weeklyTotalWithAllowance),
                altValue: formatWon(alt.weeklyTotalWithAllowance),
                deltaText: `${totalDiff >= 0 ? '+' : ''}${formatWon(totalDiff)}`,
                tone: totalDiff > 0 ? 'positive' : totalDiff < 0 ? 'negative' : 'neutral',
              },
            ]}
            explanations={[
              '주휴수당은 주 15시간 미만에서는 0원이지만, 주 15시간 이상 개근 시 “(주 소정근로시간 ÷ 40) × 8시간”만큼 비례 발생합니다.',
              '주 40시간 이상은 주휴시간 상한이 8시간이므로, 주 40시간을 초과하더라도 주휴수당은 더 늘어나지 않습니다.',
            ]}
          />
        );
      })()}
    </div>
  );
}
