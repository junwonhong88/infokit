import React, {useState} from 'react';
import {AlertCircle, Calculator, Info, RotateCcw} from 'lucide-react';
import type {
  JudgmentAnswer,
  OrdinaryWageItemInput,
  OrdinaryWageResult,
  PayCycleOption,
  WageConditionOption,
} from '../types/calculator';
import {
  formatIntegerInputWithCommas,
  formatNumber,
  formatWon,
  parseNumberInput,
} from '../utils/formatters';
import {calculateOrdinaryWage} from '../utils/laborCalculations';
import {NumberInputField} from './NumberInputField';
import {CalculationResultSection} from './CalculationResultSection';

interface OrdinaryItemFormRow {
  id: string;
  name: string;
  amountStr: string;
  cycle: PayCycleOption;
  condition: WageConditionOption;
  isRegularAndUniform: JudgmentAnswer;
  isForScheduledWork: JudgmentAnswer;
  hint: string;
}

const DEFAULT_ITEMS: OrdinaryItemFormRow[] = [
  {
    id: 'base-pay',
    name: '기본급',
    amountStr: '',
    cycle: 'monthly',
    condition: 'unconditional',
    isRegularAndUniform: 'yes',
    isForScheduledWork: 'yes',
    hint: '근로계약상 매월 지급되는 기본 임금',
  },
  {
    id: 'job-allowance',
    name: '직무수당',
    amountStr: '',
    cycle: 'monthly',
    condition: 'unconditional',
    isRegularAndUniform: 'yes',
    isForScheduledWork: 'yes',
    hint: '특정 직무·자격 수행에 따라 일률·정기 지급되는 수당',
  },
  {
    id: 'position-allowance',
    name: '직책수당',
    amountStr: '',
    cycle: 'monthly',
    condition: 'unconditional',
    isRegularAndUniform: 'yes',
    isForScheduledWork: 'yes',
    hint: '팀장·파트장 등 직책 보유자에게 정기 지급되는 수당',
  },
  {
    id: 'regular-bonus',
    name: '정기상여금',
    amountStr: '',
    cycle: 'monthly',
    condition: 'employed_at_payday',
    isRegularAndUniform: 'yes',
    isForScheduledWork: 'yes',
    hint: '1개월 초과 주기(격월·분기·연간)는 주기를 선택하면 월 환산됩니다.',
  },
  {
    id: 'meal-allowance',
    name: '식대',
    amountStr: '',
    cycle: 'monthly',
    condition: 'actual_expense_or_non_work',
    isRegularAndUniform: 'yes',
    isForScheduledWork: 'yes',
    hint: '전 직원에게 매월 일률·정기 현금 지급 시 "무조건 정기 지급"을 선택하세요.',
  },
  {
    id: 'other-allowance',
    name: '기타 수당',
    amountStr: '',
    cycle: 'monthly',
    condition: 'actual_expense_or_non_work',
    isRegularAndUniform: 'unsure',
    isForScheduledWork: 'unsure',
    hint: '교통비·가족수당·성과급 등 성격에 맞게 조건을 선택하세요.',
  },
];

const CYCLE_OPTIONS: {value: PayCycleOption; label: string}[] = [
  {value: 'monthly', label: '매월 지급'},
  {value: 'bi_monthly', label: '격월 (2개월마다)'},
  {value: 'quarterly', label: '분기 (3개월마다)'},
  {value: 'semi_annual', label: '반기 (6개월마다)'},
  {value: 'annual', label: '연간 정기 (연 1회)'},
  {value: 'irregular', label: '일시적·부정기'},
];

const CONDITION_OPTIONS: {value: WageConditionOption; label: string}[] = [
  {value: 'unconditional', label: '무조건 정기 지급 (소정근로 대가)'},
  {value: 'employed_at_payday', label: '지급일 재직조건 부가 (2024 대법원 포함)'},
  {value: 'min_workdays', label: '일정 근무일수 조건 부가 (확인 필요)'},
  {value: 'performance_guaranteed', label: '성과급 (최소 보장 지급분)'},
  {value: 'performance_variable', label: '성과급 (실적·평가 연동 변동분)'},
  {value: 'actual_expense_or_non_work', label: '실비변상·복리성·확인 필요'},
];

const JUDGMENT_OPTIONS: {value: JudgmentAnswer; label: string}[] = [
  {value: 'yes', label: '예'},
  {value: 'unsure', label: '확인 필요'},
  {value: 'no', label: '아니오'},
];

interface OrdinaryErrors {
  monthlyHours?: string;
  dailyHours?: string;
  weeklyWorkDays?: string;
  items?: string;
  form?: string;
}

export function OrdinaryWageCalculator() {
  const [items, setItems] = useState<OrdinaryItemFormRow[]>(() =>
    DEFAULT_ITEMS.map((item) => ({...item}))
  );
  const [monthlyHoursStr, setMonthlyHoursStr] = useState<string>('209');
  const [dailyHoursStr, setDailyHoursStr] = useState<string>('8');
  const [weeklyWorkDaysStr, setWeeklyWorkDaysStr] = useState<string>('5');

  const [errors, setErrors] = useState<OrdinaryErrors>({});
  const [result, setResult] = useState<OrdinaryWageResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const updateItem = (id: string, patch: Partial<OrdinaryItemFormRow>) => {
    setItems((prev) => prev.map((row) => (row.id === id ? {...row, ...patch} : row)));
    setErrors((prev) => ({...prev, items: undefined, form: undefined}));
    markDirty();
  };

  const handleApplySuggestedMonthlyHours = () => {
    const daily = parseNumberInput(dailyHoursStr);
    const days = parseNumberInput(weeklyWorkDaysStr);
    if (!Number.isFinite(daily) || daily <= 0 || !Number.isFinite(days) || days <= 0) {
      return;
    }
    const weeklyHours = daily * days;
    const weeklyHoliday = weeklyHours >= 15 ? Math.min(8, weeklyHours / 5) : 0;
    const suggested = Math.max(1, Math.round((weeklyHours + weeklyHoliday) * (365 / 7 / 12)));
    setMonthlyHoursStr(formatNumber(suggested));
    setErrors((prev) => ({...prev, monthlyHours: undefined, form: undefined}));
    markDirty();
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const monthlyHours = parseNumberInput(monthlyHoursStr);
    const dailyHours = parseNumberInput(dailyHoursStr);
    const weeklyWorkDays = parseNumberInput(weeklyWorkDaysStr);

    const parsedItems: OrdinaryWageItemInput[] = items.map((row) => {
      const amt = row.amountStr.trim() === '' ? 0 : parseNumberInput(row.amountStr);
      return {
        id: row.id,
        name: row.name.trim() || '기타 수당',
        amount: Number.isFinite(amt) ? amt : -1,
      cycle: row.cycle,
        condition: row.condition,
        isRegularAndUniform: row.isRegularAndUniform,
        isForScheduledWork: row.isForScheduledWork,
      };
    });

    const nextErrors: OrdinaryErrors = {};

    if (!Number.isFinite(monthlyHours) || monthlyHours <= 0 || monthlyHours > 744) {
      nextErrors.monthlyHours = '월 소정근로시간은 0 초과 ~ 744시간 이하로 입력해 주세요.';
    }
    if (!Number.isFinite(dailyHours) || dailyHours <= 0 || dailyHours > 24) {
      nextErrors.dailyHours = '1일 근무시간은 0 초과 ~ 24시간 이하로 입력해 주세요.';
    }
    if (!Number.isFinite(weeklyWorkDays) || weeklyWorkDays <= 0 || weeklyWorkDays > 7) {
      nextErrors.weeklyWorkDays = '주 소정근로일수는 0 초과 ~ 7일 이하로 입력해 주세요.';
    }

    const hasNegative = parsedItems.some((item) => item.amount < 0);
    const hasPositive = parsedItems.some((item) => item.amount > 0);
    if (hasNegative) {
      nextErrors.items = '모든 임금 항목의 금액은 0원 이상 숫자로 입력해 주세요.';
    } else if (!hasPositive) {
      nextErrors.items = '최소 한 개 이상의 급여 항목(기본급 또는 수당) 금액을 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateOrdinaryWage({
      items: parsedItems,
      monthlyHours,
      dailyHours,
      weeklyWorkDays,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setItems(DEFAULT_ITEMS.map((item) => ({...item})));
    setMonthlyHoursStr('209');
    setDailyHoursStr('8');
    setWeeklyWorkDaysStr('5');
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
          <h2 className="text-xl font-bold text-[#273444]">통상임금 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            2024년 12월 19일 대법원 전원합의체(2020다247190) 판결 기준을 반영해 항목별 포함·제외·확인 필요 여부를 구분하고 시간급·일급·월 통상임금을 계산합니다.
          </p>
        </div>

        {/* 2024.12.19 판례 핵심 요약 배너 */}
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#CBD5E1]/80 bg-[#E8EFF5]/60 p-4 text-xs leading-relaxed text-[#273444]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
          <p>
            <strong>명칭이 아닌 실제 지급 조건으로 판단합니다.</strong> 재직조건이나 소정근로일수 이내의 근무일수 조건이 붙더라도 소정근로 대가성·정기성·일률성을 갖추면 통상임금에 포함될 수 있습니다. 판단이 모호한 항목은 확정 대신 &lsquo;확인 필요&rsquo;로 분류합니다.
          </p>
        </div>

        {/* 항목별 입력 목록 */}
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#273444]">임금·수당 항목별 상세 입력</h3>
            <span className="text-xs text-[#718096]">
              1개월 초과 주기(분기·연간 등)는 1회 지급 총액을 입력하면 월 환산됩니다.
            </span>
          </div>

          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/80 p-4 sm:p-5"
            >
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
                {/* 항목명 & 금액 */}
                <div className="lg:col-span-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`ordinary-amount-${item.id}`}
                      className="text-sm font-bold text-[#273444]"
                    >
                      {item.id === 'other-allowance' ? '항목명 / 금액' : item.name}
                    </label>
                    {item.id === 'other-allowance' && (
                      <input
                        type="text"
                        aria-label="기타 수당 이름"
                        value={item.name}
                        onChange={(e) => updateItem(item.id, {name: e.target.value})}
                        className="w-28 rounded-lg border border-[#CBD5E1] bg-white px-2 py-0.5 text-xs font-medium text-[#273444] focus:border-[#263B53] focus:outline-none"
                      />
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id={`ordinary-amount-${item.id}`}
                      type="text"
                      inputMode="numeric"
                      value={item.amountStr}
                      onChange={(e) =>
                        updateItem(item.id, {
                          amountStr: formatIntegerInputWithCommas(e.target.value),
                        })
                      }
                      placeholder={item.id === 'base-pay' ? '예: 2,500,000' : '미입력 시 0원'}
                      className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2.5 pl-3 pr-10 text-right text-sm font-semibold text-[#273444] tabular-nums transition-colors focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-[#718096]">
                      원
                    </span>
                  </div>
                  <p className="text-[11px] leading-snug text-[#718096]">{item.hint}</p>
                </div>

                {/* 지급 주기 */}
                <div className="lg:col-span-2 space-y-1.5">
                  <label
                    htmlFor={`ordinary-cycle-${item.id}`}
                    className="block text-xs font-semibold text-[#273444]"
                  >
                    지급 주기
                  </label>
                  <select
                    id={`ordinary-cycle-${item.id}`}
                    value={item.cycle}
                    onChange={(e) =>
                      updateItem(item.id, {cycle: e.target.value as PayCycleOption})
                    }
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 py-2.5 text-xs font-medium text-[#273444] transition-colors focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
                  >
                    {CYCLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 지급 조건 */}
                <div className="lg:col-span-3 space-y-1.5">
                  <label
                    htmlFor={`ordinary-cond-${item.id}`}
                    className="block text-xs font-semibold text-[#273444]"
                  >
                    지급 조건
                  </label>
                  <select
                    id={`ordinary-cond-${item.id}`}
                    value={item.condition}
                    onChange={(e) =>
                      updateItem(item.id, {condition: e.target.value as WageConditionOption})
                    }
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 py-2.5 text-xs font-medium text-[#273444] transition-colors focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
                  >
                    {CONDITION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 정기·일률성 / 소정근로 대가성 */}
                <div className="lg:col-span-3 grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor={`ordinary-reg-${item.id}`}
                      className="block text-xs font-semibold text-[#273444]"
                    >
                      정기·일률성
                    </label>
                    <select
                      id={`ordinary-reg-${item.id}`}
                      value={item.isRegularAndUniform}
                      onChange={(e) =>
                        updateItem(item.id, {
                          isRegularAndUniform: e.target.value as JudgmentAnswer,
                        })
                      }
                      className="w-full rounded-xl border border-[#CBD5E1] bg-white px-2 py-2.5 text-xs font-medium text-[#273444] transition-colors focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
                    >
                      {JUDGMENT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor={`ordinary-sched-${item.id}`}
                      className="block text-xs font-semibold text-[#273444]"
                    >
                      소정근로 대가
                    </label>
                    <select
                      id={`ordinary-sched-${item.id}`}
                      value={item.isForScheduledWork}
                      onChange={(e) =>
                        updateItem(item.id, {
                          isForScheduledWork: e.target.value as JudgmentAnswer,
                        })
                      }
                      className="w-full rounded-xl border border-[#CBD5E1] bg-white px-2 py-2.5 text-xs font-medium text-[#273444] transition-colors focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
                    >
                      {JUDGMENT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {errors.items && (
            <p className="flex items-center gap-1.5 text-sm font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errors.items}</span>
            </p>
          )}
        </div>

        {/* 근로시간 입력 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <NumberInputField
            id="ordinary-monthly-hours"
            label="월 소정근로시간 (주휴 포함)"
            value={monthlyHoursStr}
            onChange={(val) => {
              setMonthlyHoursStr(val);
              setErrors((prev) => ({...prev, monthlyHours: undefined, form: undefined}));
              markDirty();
            }}
            unit="시간"
            allowDecimal
            placeholder="209"
            error={errors.monthlyHours}
            helperText="주 40시간·주 5일 기준 209시간입니다."
            rightAction={
              <button
                type="button"
                onClick={handleApplySuggestedMonthlyHours}
                className="text-xs font-semibold text-[#263B53] underline-offset-2 hover:underline whitespace-nowrap"
              >
                일·주 기준 자동 계산
              </button>
            }
          />

          <NumberInputField
            id="ordinary-daily-hours"
            label="1일 소정근로시간"
            value={dailyHoursStr}
            onChange={(val) => {
              setDailyHoursStr(val);
              setErrors((prev) => ({...prev, dailyHours: undefined, form: undefined}));
              markDirty();
            }}
            unit="시간"
            allowDecimal
            placeholder="8"
            error={errors.dailyHours}
            helperText="1일 통상임금(시간급 × 1일 근로시간) 계산에 사용됩니다."
          />

          <NumberInputField
            id="ordinary-weekly-days"
            label="주 소정근로일수"
            value={weeklyWorkDaysStr}
            onChange={(val) => {
              setWeeklyWorkDaysStr(val);
              setErrors((prev) => ({...prev, weeklyWorkDays: undefined, form: undefined}));
              markDirty();
            }}
            unit="일"
            allowDecimal
            placeholder="5"
            error={errors.weeklyWorkDays}
            helperText="통상 주 5일 (단시간·격일제 등은 실제 소정근로일 입력)"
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
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title="통상임금 계산 결과"
          primaryLabel={`시간급 통상임금 (월 소정근로 ${formatNumber(result.monthlyHours, 2)}시간 기준)`}
          primaryValue={formatWon(result.hourlyOrdinaryWage)}
          primarySubText={
            result.hasNeedsReviewItems
              ? `확정 포함 기준 월 ${formatWon(result.includedMonthlyWage)} · 확인 필요 항목(${formatWon(result.reviewMonthlyWage)}) 포함 시 최대 시급 ${formatWon(result.potentialMaxHourlyWage)}`
              : `정확 계산값 ${formatNumber(result.exactHourlyOrdinaryWage, 2)}원/시간 · 월 통상임금 ${formatWon(result.includedMonthlyWage)}`
          }
          isStale={isStale}
          notice={
            result.hasNeedsReviewItems
              ? {
                  tone: 'warning',
                  title: '통상임금 해당 여부 "확인 필요" 항목이 포함되어 있습니다',
                  description: `입력하신 항목 중 월 ${formatWon(result.reviewMonthlyWage)} 규모가 법적 검토 필요 항목으로 분류되었습니다. 해당 금액까지 통상임금에 포함될 경우 시간급은 ${formatWon(result.potentialMaxHourlyWage)}(1일 ${formatWon(result.potentialMaxDailyWage)})로 높아질 수 있습니다.`,
                }
              : {
                  tone: 'info',
                  title: '2024년 12월 19일 대법원 전원합의체(2020다247190) 기준 반영',
                  description:
                    '재직조건·근무일수 조건 부가 여부와 관계없이 소정근로 대가성·정기성·일률성 기준으로 산정했습니다. 실제 지급 규칙 및 취업규칙의 구체적 문구에 따라 달라질 수 있습니다.',
                }
          }
          metrics={[
            {
              label: '월 통상임금 (포함 합계)',
              value: formatWon(result.includedMonthlyWage),
              subText: result.hasNeedsReviewItems
                ? `확인 필요 포함 시 ${formatWon(result.potentialMaxMonthlyWage)}`
                : '월 환산 포함 항목 합계',
            },
            {
              label: `1일 통상임금 (${formatNumber(result.dailyHours, 2)}시간)`,
              value: formatWon(result.dailyOrdinaryWage),
              subText: result.hasNeedsReviewItems
                ? `확인 필요 포함 시 ${formatWon(result.potentialMaxDailyWage)}`
                : '연차·해고예고수당 기준 참고',
            },
            {
              label: '제외 / 확인 필요 금액',
              value: `${formatWon(result.excludedMonthlyWage)} / ${formatWon(result.reviewMonthlyWage)}`,
              subText: '월 환산 기준 (제외 / 검토 필요)',
            },
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h4 className="text-sm font-bold text-[#273444]">항목별 통상임금 판정 내역</h4>
              <div className="mt-3 divide-y divide-[#E2E8F0]">
                {result.evaluatedItems
                  .filter((item) => item.rawAmount > 0)
                  .map((item) => (
                    <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#273444]">{item.name}</span>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-xs font-bold ${
                              item.status === 'included'
                                ? 'border-[#C3E2DA] bg-[#EFF5F4] text-[#1D4B43]'
                                : item.status === 'needs_review'
                                  ? 'border-[#EBD3AE] bg-[#FDF8EF] text-[#9A5B13]'
                                  : 'border-[#E2E8F0] bg-[#F4F6F8] text-[#718096]'
                            }`}
                          >
                            {item.status === 'included'
                              ? '포함'
                              : item.status === 'needs_review'
                                ? '확인 필요'
                                : '제외'}
                          </span>
                          <span className="text-xs text-[#718096]">
                            {item.cycleLabel} · {item.conditionLabel}
                          </span>
                        </div>
                        <p className="font-mono-num text-sm font-bold text-[#273444]">
                          월 환산 {formatWon(Math.round(item.monthlyAmount))}
                        </p>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#718096]">{item.reason}</p>
                    </div>
                  ))}
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          basisInfo="대법원 2024.12.19. 선고 2020다247190 전원합의체 판결 · 근로기준법 시행령 제6조"
          inputSummary={[
            {label: '월 소정근로시간', value: `${formatNumber(result.monthlyHours, 2)}시간`},
            {
              label: '1일 / 주 소정근로',
              value: `${formatNumber(result.dailyHours, 2)}시간 / 주 ${formatNumber(result.weeklyWorkDays, 1)}일`,
            },
            {label: '확정 포함 월급', value: formatWon(result.includedMonthlyWage)},
            {label: '확인 필요 월액', value: formatWon(result.reviewMonthlyWage)},
          ]}
        />
      )}
    </div>
  );
}
