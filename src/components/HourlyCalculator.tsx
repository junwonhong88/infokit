import React, {useState} from 'react';
import {ArrowRight, Calculator, RotateCcw} from 'lucide-react';
import type {HourlyResult} from '../types/calculator';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {
  calculateHourlyFromMonthly,
  getSuggestedMonthlyHours,
} from '../utils/salaryCalculations';
import {NumberInputField} from './NumberInputField';
import {CalculationResultSection} from './CalculationResultSection';

interface HourlyCalculatorProps {
  onTransferHourlyWage: (hourlyWage: number, target: 'weekly-allowance' | 'overtime') => void;
}

interface HourlyErrors {
  monthlySalary?: string;
  weeklyHours?: string;
  dailyHours?: string;
  monthlyConversionHours?: string;
  form?: string;
}

export function HourlyCalculator({onTransferHourlyWage}: HourlyCalculatorProps) {
  const [monthlySalaryStr, setMonthlySalaryStr] = useState<string>('');
  const [weeklyHoursStr, setWeeklyHoursStr] = useState<string>('40');
  const [dailyHoursStr, setDailyHoursStr] = useState<string>('8');
  const [monthlyConversionHoursStr, setMonthlyConversionHoursStr] = useState<string>('209');

  const [errors, setErrors] = useState<HourlyErrors>({});
  const [result, setResult] = useState<HourlyResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const monthlySalary = parseNumberInput(monthlySalaryStr);
    const weeklyHours = parseNumberInput(weeklyHoursStr);
    const dailyHours = parseNumberInput(dailyHoursStr);
    const monthlyConversionHours = parseNumberInput(monthlyConversionHoursStr);

    const nextErrors: HourlyErrors = {};

    if (!Number.isFinite(monthlySalary) || monthlySalary <= 0) {
      nextErrors.monthlySalary = '월급을 1원 이상 숫자로 입력해 주세요.';
    }
    if (!Number.isFinite(weeklyHours) || weeklyHours <= 0 || weeklyHours > 168) {
      nextErrors.weeklyHours = '주 근무시간은 0 초과 ~ 168시간 이하로 입력해 주세요.';
    }
    if (!Number.isFinite(dailyHours) || dailyHours <= 0 || dailyHours > 24) {
      nextErrors.dailyHours = '하루 근무시간은 0 초과 ~ 24시간 이하로 입력해 주세요.';
    }
    if (
      !Number.isFinite(monthlyConversionHours) ||
      monthlyConversionHours <= 0 ||
      monthlyConversionHours > 744
    ) {
      nextErrors.monthlyConversionHours =
        '월 환산 근로시간은 0 초과 ~ 744시간 이하로 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateHourlyFromMonthly({
      monthlySalary,
      weeklyHours,
      dailyHours,
      monthlyConversionHours,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setMonthlySalaryStr('');
    setWeeklyHoursStr('40');
    setDailyHoursStr('8');
    setMonthlyConversionHoursStr('209');
    setErrors({});
    setResult(null);
    setIsStale(false);
  };

  const handleApplySuggestedMonthlyHours = () => {
    const weekly = parseNumberInput(weeklyHoursStr);
    const suggested = getSuggestedMonthlyHours(weekly);
    setMonthlyConversionHoursStr(formatNumber(suggested));
    setErrors((prev) => ({...prev, monthlyConversionHours: undefined, form: undefined}));
    markDirty();
  };

  return (
    <div>
      <form
        onSubmit={handleCalculate}
        noValidate
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">월급 시급 환산 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            월급과 근무시간, 월 환산 근로시간(기본 209시간)을 입력하면 시간당 환산 금액을 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="hourly-monthly-salary"
            label="월급 (세전 기준)"
            value={monthlySalaryStr}
            onChange={(val) => {
              setMonthlySalaryStr(val);
              setErrors((prev) => ({...prev, monthlySalary: undefined, form: undefined}));
              markDirty();
            }}
            unit="원"
            placeholder="예: 3,000,000"
            error={errors.monthlySalary}
            helperText="기본급과 고정 통상수당을 포함한 월 급여를 입력하세요."
            presets={[
              {label: '250만원', value: '2,500,000'},
              {label: '300만원', value: '3,000,000'},
              {label: '400만원', value: '4,000,000'},
            ]}
          />

          <NumberInputField
            id="hourly-monthly-conversion"
            label="월 환산 근로시간 (기본값 209시간)"
            value={monthlyConversionHoursStr}
            onChange={(val) => {
              setMonthlyConversionHoursStr(val);
              setErrors((prev) => ({
                ...prev,
                monthlyConversionHours: undefined,
                form: undefined,
              }));
              markDirty();
            }}
            unit="시간"
            allowDecimal
            placeholder="209"
            error={errors.monthlyConversionHours}
            helperText="주 40시간·주휴 8시간 기준 표준 209시간이 기본 입력되어 있으며, 직접 수정할 수 있습니다."
            rightAction={
              <button
                type="button"
                onClick={handleApplySuggestedMonthlyHours}
                className="text-xs font-semibold text-[#263B53] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap"
              >
                주 근무시간 기준 자동 산정
              </button>
            }
          />

          <NumberInputField
            id="hourly-weekly-hours"
            label="주 근무시간"
            value={weeklyHoursStr}
            onChange={(val) => {
              setWeeklyHoursStr(val);
              setErrors((prev) => ({...prev, weeklyHours: undefined, form: undefined}));
              markDirty();
            }}
            unit="시간"
            allowDecimal
            placeholder="예: 40"
            error={errors.weeklyHours}
            helperText="1주일 동안 일하는 소정근로시간을 입력하세요."
            presets={[
              {label: '주 40시간', value: '40'},
              {label: '주 35시간', value: '35'},
              {label: '주 20시간', value: '20'},
            ]}
          />

          <NumberInputField
            id="hourly-daily-hours"
            label="하루 근무시간"
            value={dailyHoursStr}
            onChange={(val) => {
              setDailyHoursStr(val);
              setErrors((prev) => ({...prev, dailyHours: undefined, form: undefined}));
              markDirty();
            }}
            unit="시간"
            allowDecimal
            placeholder="예: 8"
            error={errors.dailyHours}
            helperText="하루 소정근로시간을 입력하면 일급 환산 금액도 함께 계산됩니다."
            presets={[
              {label: '8시간', value: '8'},
              {label: '7시간', value: '7'},
              {label: '4시간', value: '4'},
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
          title="월급 시급 환산 결과"
          primaryLabel={`월급 ${formatWon(result.monthlySalary)} · 월 환산 ${formatNumber(result.monthlyConversionHours, 2)}시간 기준`}
          primaryValue={formatWon(result.hourlyWage)}
          primarySubText={`정확 계산값 ${formatNumber(result.exactHourlyWage, 2)}원 (원 단위 반올림 적용)`}
          isStale={isStale}
          metrics={[
            {
              label: `하루 환산 급여 (${formatNumber(result.dailyHours, 2)}시간)`,
              value: formatWon(result.dailyPay),
            },
            {
              label: `주간 환산 급여 (${formatNumber(result.weeklyHours, 2)}시간)`,
              value: formatWon(result.weeklyPay),
            },
            {
              label: '적용된 월 환산시간',
              value: `${formatNumber(result.monthlyConversionHours, 2)}시간`,
              subText: `주 ${formatNumber(result.weeklyHours, 2)}시간 권장 ${formatNumber(result.suggestedMonthlyHours)}시간`,
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="근로기준법 소정근로시간 · 월 209시간 통상 기준"
          inputSummary={[
            {label: '월급 (세전)', value: formatWon(result.monthlySalary)},
            {label: '월 환산 근로시간', value: `${formatNumber(result.monthlyConversionHours, 2)}시간`},
            {label: '주 근무시간', value: `${formatNumber(result.weeklyHours, 2)}시간`},
            {label: '하루 근무시간', value: `${formatNumber(result.dailyHours, 2)}시간`},
          ]}
          actionSlot={
            <>
              <button
                type="button"
                onClick={() => onTransferHourlyWage(result.hourlyWage, 'weekly-allowance')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#263B53] transition-colors hover:border-[#263B53]/40 hover:bg-[#F4F6F8] whitespace-nowrap"
              >
                <span>이 시급({formatWon(result.hourlyWage)})으로 주휴수당 계산하기</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onTransferHourlyWage(result.hourlyWage, 'overtime')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#263B53] transition-colors hover:border-[#263B53]/40 hover:bg-[#F4F6F8] whitespace-nowrap"
              >
                <span>이 시급으로 연장근로수당 계산하기</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          }
        />
      )}
    </div>
  );
}
