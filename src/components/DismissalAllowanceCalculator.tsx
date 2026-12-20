import React, {useState} from 'react';
import {AlertCircle, Calculator, RotateCcw} from 'lucide-react';
import type {
  DismissalAllowanceResult,
  DismissalExceptionOption,
  DismissalTerminationType,
} from '../types/calculator';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateDismissalAllowance} from '../utils/laborCalculations';
import {parseIsoDateParts} from '../utils/severanceCalculations';
import {isValidIsoDate} from '../utils/security';
import {NumberInputField} from './NumberInputField';
import {CalculationResultSection} from './CalculationResultSection';

interface DismissalErrors {
  startDate?: string;
  noticeDate?: string;
  dismissalDate?: string;
  wageAmount?: string;
  dailyHours?: string;
  form?: string;
}

const EXCEPTION_OPTIONS: {
  id: DismissalExceptionOption;
  label: string;
  description: string;
}[] = [
  {
    id: 'none',
    label: '적용 제외 사유 없음',
    description: '일반 해고로서 계속근로 3개월 이상·예외 사유 해당 없음',
  },
  {
    id: 'under_3_months',
    label: '계속근로기간 3개월 미만',
    description: '근로기준법 제26조 제1호 법정 해고예고 적용 제외',
  },
  {
    id: 'force_majeure',
    label: '천재·사변 등 부득이한 사유',
    description: '사업 계속이 불가능한 부득이한 사유 (입증 필요)',
  },
  {
    id: 'worker_fault',
    label: '근로자 중대 귀책사유',
    description: '고의로 사업에 막대한 지장·재산상 손해 초래 (법령 규정 사유)',
  },
  {
    id: 'unsure',
    label: '예외 해당 여부 확인 필요',
    description: '적용 제외 해당 여부를 단정하기 어려워 참고 금액만 확인',
  },
];

export function DismissalAllowanceCalculator() {
  const [terminationType, setTerminationType] =
    useState<DismissalTerminationType>('dismissal');
  const [startDate, setStartDate] = useState<string>('');
  const [noticeDate, setNoticeDate] = useState<string>('');
  const [dismissalDate, setDismissalDate] = useState<string>('');
  const [wageInputMode, setWageInputMode] = useState<'daily' | 'hourly'>('daily');
  const [wageAmountStr, setWageAmountStr] = useState<string>('');
  const [dailyHoursStr, setDailyHoursStr] = useState<string>('8');
  const [exceptionReason, setExceptionReason] =
    useState<DismissalExceptionOption>('none');

  const [errors, setErrors] = useState<DismissalErrors>({});
  const [result, setResult] = useState<DismissalAllowanceResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const parsedStart = parseIsoDateParts(startDate);
    const parsedNotice = parseIsoDateParts(noticeDate);
    const parsedDismissal = parseIsoDateParts(dismissalDate);
    const wageAmount = parseNumberInput(wageAmountStr);
    const dailyHours = parseNumberInput(dailyHoursStr);

    const nextErrors: DismissalErrors = {};

    if (!parsedStart || !isValidIsoDate(startDate)) {
      nextErrors.startDate = '입사일을 1900~2100년 범위의 올바른 날짜로 선택해 주세요.';
    }
    if (!parsedNotice || !isValidIsoDate(noticeDate)) {
      nextErrors.noticeDate = '해고 통보일을 1900~2100년 범위의 올바른 날짜로 선택해 주세요.';
    }
    if (!parsedDismissal || !isValidIsoDate(dismissalDate)) {
      nextErrors.dismissalDate = '실제 해고일을 1900~2100년 범위의 올바른 날짜로 선택해 주세요.';
    }

    if (parsedStart && parsedDismissal) {
      const startMs = Date.UTC(parsedStart.year, parsedStart.month - 1, parsedStart.day);
      const dismissalMs = Date.UTC(
        parsedDismissal.year,
        parsedDismissal.month - 1,
        parsedDismissal.day
      );
      if (dismissalMs <= startMs) {
        nextErrors.dismissalDate = '실제 해고일은 입사일보다 이후 날짜여야 합니다.';
      }
    }

    if (parsedNotice && parsedDismissal) {
      const noticeMs = Date.UTC(parsedNotice.year, parsedNotice.month - 1, parsedNotice.day);
      const dismissalMs = Date.UTC(
        parsedDismissal.year,
        parsedDismissal.month - 1,
        parsedDismissal.day
      );
      if (noticeMs > dismissalMs) {
        nextErrors.noticeDate = '통보일은 실제 해고일과 같거나 이전 날짜여야 합니다.';
      }
    }

    if (!Number.isFinite(wageAmount) || wageAmount <= 0) {
      nextErrors.wageAmount =
        wageInputMode === 'daily'
          ? '1일 통상임금을 1원 이상 숫자로 입력해 주세요.'
          : '시간급 통상임금을 1원 이상 숫자로 입력해 주세요.';
    }

    if (!Number.isFinite(dailyHours) || dailyHours <= 0 || dailyHours > 24) {
      nextErrors.dailyHours = '1일 소정근로시간은 0 초과 ~ 24시간 이하로 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateDismissalAllowance({
      startDate,
      noticeDate,
      dismissalDate,
      terminationType,
      wageInputMode,
      wageAmount,
      dailyHours,
      exceptionReason,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setTerminationType('dismissal');
    setStartDate('');
    setNoticeDate('');
    setDismissalDate('');
    setWageInputMode('daily');
    setWageAmountStr('');
    setDailyHoursStr('8');
    setExceptionReason('none');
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
          <h2 className="text-xl font-bold text-[#273444]">해고예고수당 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            입사일, 해고 통보일, 실제 해고일과 통상임금을 입력하면 30일 전 예고 충족 여부와 근로기준법 제26조에 따른 30일분 해고예고수당 여부를 확인합니다.
          </p>
        </div>

        {/* 퇴직 구분 선택 (해고 vs 자진퇴사) */}
        <div className="mt-6">
          <span className="block text-sm font-semibold text-[#273444]">근로관계 종료 구분</span>
          <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setTerminationType('dismissal');
                markDirty();
              }}
              className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                terminationType === 'dismissal'
                  ? 'border-[#263B53] bg-[#E8EFF5]/70 ring-1 ring-[#263B53]'
                  : 'border-[#E2E8F0] bg-white hover:bg-[#F4F6F8]'
              }`}
            >
              <p className="text-sm font-bold text-[#273444]">사용자의 일방적 해고</p>
              <p className="mt-0.5 text-xs text-[#718096]">
                근로자 의사에 반한 해고 통보 (근로기준법 제26조 적용 대상)
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                setTerminationType('voluntary');
                markDirty();
              }}
              className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                terminationType === 'voluntary'
                  ? 'border-[#263B53] bg-[#E8EFF5]/70 ring-1 ring-[#263B53]'
                  : 'border-[#E2E8F0] bg-white hover:bg-[#F4F6F8]'
              }`}
            >
              <p className="text-sm font-bold text-[#273444]">자진퇴사 · 진정한 합의 퇴직</p>
              <p className="mt-0.5 text-xs text-[#718096]">
                사직서 제출·진정한 권고사직 합의 시 해고예고수당 미발생
              </p>
            </button>
          </div>
        </div>

        {/* 입사일, 해고 통보일, 실제 해고일 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="space-y-2">
            <label htmlFor="dismissal-start-date" className="block text-sm font-semibold text-[#273444]">
              입사일
            </label>
            <input
              id="dismissal-start-date"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setErrors((prev) => ({...prev, startDate: undefined, form: undefined}));
                markDirty();
              }}
              aria-invalid={Boolean(errors.startDate)}
              className={`h-12 w-full rounded-xl border bg-white px-4 text-base font-medium text-[#273444] tabular-nums transition-colors focus:outline-none focus:ring-4 ${
                errors.startDate
                  ? 'border-red-500 focus:border-red-600 focus:ring-red-100'
                  : 'border-[#CBD5E1] focus:border-[#263B53] focus:ring-[#E8EFF5]'
              }`}
            />
            {errors.startDate ? (
              <p className="flex items-center gap-1.5 text-sm font-medium text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errors.startDate}</span>
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-[#718096]">
                3개월 이상 계속근로 여부 확인에 사용됩니다.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="dismissal-notice-date" className="block text-sm font-semibold text-[#273444]">
              해고 통보일 (예고일)
            </label>
            <input
              id="dismissal-notice-date"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={noticeDate}
              onChange={(e) => {
                setNoticeDate(e.target.value);
                setErrors((prev) => ({...prev, noticeDate: undefined, form: undefined}));
                markDirty();
              }}
              aria-invalid={Boolean(errors.noticeDate)}
              className={`h-12 w-full rounded-xl border bg-white px-4 text-base font-medium text-[#273444] tabular-nums transition-colors focus:outline-none focus:ring-4 ${
                errors.noticeDate
                  ? 'border-red-500 focus:border-red-600 focus:ring-red-100'
                  : 'border-[#CBD5E1] focus:border-[#263B53] focus:ring-[#E8EFF5]'
              }`}
            />
            {errors.noticeDate ? (
              <p className="flex items-center gap-1.5 text-sm font-medium text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errors.noticeDate}</span>
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-[#718096]">
                당일 해고된 경우 실제 해고일과 같은 날짜를 선택하세요.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="dismissal-end-date" className="block text-sm font-semibold text-[#273444]">
              실제 해고일 (종료일)
            </label>
            <input
              id="dismissal-end-date"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={dismissalDate}
              onChange={(e) => {
                setDismissalDate(e.target.value);
                setErrors((prev) => ({...prev, dismissalDate: undefined, form: undefined}));
                markDirty();
              }}
              aria-invalid={Boolean(errors.dismissalDate)}
              className={`h-12 w-full rounded-xl border bg-white px-4 text-base font-medium text-[#273444] tabular-nums transition-colors focus:outline-none focus:ring-4 ${
                errors.dismissalDate
                  ? 'border-red-500 focus:border-red-600 focus:ring-red-100'
                  : 'border-[#CBD5E1] focus:border-[#263B53] focus:ring-[#E8EFF5]'
              }`}
            />
            {errors.dismissalDate ? (
              <p className="flex items-center gap-1.5 text-sm font-medium text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errors.dismissalDate}</span>
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-[#718096]">
                근로관계가 실제로 종료된 해고일을 선택하세요.
              </p>
            )}
          </div>
        </div>

        {/* 통상임금 입력 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#273444]">통상임금 입력 기준</span>
              <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setWageInputMode('daily');
                    setErrors((prev) => ({...prev, wageAmount: undefined, form: undefined}));
                    markDirty();
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    wageInputMode === 'daily'
                      ? 'bg-[#263B53] text-white shadow-xs'
                      : 'text-[#718096] hover:text-[#273444]'
                  }`}
                >
                  1일 통상임금
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWageInputMode('hourly');
                    setErrors((prev) => ({...prev, wageAmount: undefined, form: undefined}));
                    markDirty();
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    wageInputMode === 'hourly'
                      ? 'bg-[#263B53] text-white shadow-xs'
                      : 'text-[#718096] hover:text-[#273444]'
                  }`}
                >
                  시간급 통상임금
                </button>
              </div>
            </div>

            <NumberInputField
              id="dismissal-wage-amount"
              label={wageInputMode === 'daily' ? '1일 통상임금' : '시간급 통상임금'}
              value={wageAmountStr}
              onChange={(val) => {
                setWageAmountStr(val);
                setErrors((prev) => ({...prev, wageAmount: undefined, form: undefined}));
                markDirty();
              }}
              unit="원"
              placeholder={wageInputMode === 'daily' ? '예: 120,000' : '예: 15,000'}
              error={errors.wageAmount}
              helperText="해고예고수당은 1일 통상임금 × 30일 이상 기준으로 계산됩니다."
              presets={
                wageInputMode === 'daily'
                  ? [
                      {label: '10만원', value: '100,000'},
                      {label: '12만원', value: '120,000'},
                      {label: '15만원', value: '150,000'},
                    ]
                  : [
                      {label: '10,320원', value: '10,320'},
                      {label: '12,000원', value: '12,000'},
                      {label: '15,000원', value: '15,000'},
                    ]
              }
            />
          </div>

          <NumberInputField
            id="dismissal-daily-hours"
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
            helperText="시간급 통상임금 선택 시 1일 통상임금 환산에 적용됩니다. (통상 8시간)"
            presets={[
              {label: '8시간', value: '8'},
              {label: '7시간', value: '7'},
              {label: '4시간', value: '4'},
            ]}
          />
        </div>

        {/* 법정 적용 제외 사유 선택 */}
        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-[#273444]">
            근로기준법 제26조 단서 · 해고예고 적용 제외 사유 여부
          </legend>
          <p className="mt-1 text-xs text-[#718096]">
            예외 사유가 선택된 경우 법적 다툼 여지를 고려해 수당 지급을 자동 확정하지 않고 30일분 참고 금액과 함께 안내합니다.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {EXCEPTION_OPTIONS.map((option) => {
              const isSelected = exceptionReason === option.id;
              return (
                <label
                  key={option.id}
                  className={`flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 transition-colors ${
                    isSelected
                      ? 'border-[#263B53] bg-[#E8EFF5]/70 ring-1 ring-[#263B53]'
                      : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F4F6F8]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="dismissal-exception"
                      value={option.id}
                      checked={isSelected}
                      onChange={() => {
                        setExceptionReason(option.id);
                        markDirty();
                      }}
                      className="h-4 w-4 border-[#CBD5E1] text-[#263B53] accent-[#263B53] focus:ring-[#263B53]"
                    />
                    <span className="text-sm font-bold text-[#273444]">{option.label}</span>
                  </div>
                  <p className="mt-1.5 pl-6 text-xs leading-relaxed text-[#718096]">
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
            className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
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
          title="해고예고수당 확인 결과"
          primaryLabel={result.statusTitle}
          primaryValue={
            result.estimatedAllowance !== null
              ? formatWon(result.estimatedAllowance)
              : '예외 확인 필요 (미확정)'
          }
          primarySubText={
            result.estimatedAllowance === null
              ? `일반 해고예고수당 적용 시 30일분 참고 금액: ${formatWon(result.reference30DaysAllowance)} · 계속근로 ${result.serviceDuration.formattedLabel}`
              : result.statusCategory === 'payable'
                ? `비례 감액 없이 30일분 이상 전액 기준 (1일 통상임금 ${formatWon(result.dailyWage)} × 30일)`
                : `계속근로기간 ${result.serviceDuration.formattedLabel} · 예고기간 ${result.noticeDays}일`
          }
          isStale={isStale}
          notice={{
            tone:
              result.statusCategory === 'payable'
                ? 'success'
                : result.statusCategory === 'notice_met' ||
                    result.statusCategory === 'voluntary_quit'
                  ? 'info'
                  : 'warning',
            title: result.statusTitle,
            description: result.statusSummary,
          }}
          metrics={[
            {
              label: '해고예고 기간',
              value: `${result.noticeDays}일 전 통보`,
              subText: result.isNotice30DaysMet
                ? '법정 30일 이상 충족'
                : `30일 기준 대비 ${Math.max(0, 30 - result.noticeDays)}일 부족`,
            },
            {
              label: '계속근로기간',
              value: result.serviceDuration.formattedLabel,
              subText: result.isUnderThreeMonths ? '3개월 미만 (법정 예외 구간)' : '3개월 이상 충족',
            },
            {
              label: '30일분 통상임금 기준',
              value: formatWon(result.reference30DaysAllowance),
              subText: `1일 통상임금 ${formatWon(result.dailyWage)} × 30일`,
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="근로기준법 제26조 (해고의 예고) · 부당해고 구제(제23조·제28조)와 별개 적용"
          inputSummary={[
            {
              label: '종료 구분',
              value:
                result.terminationType === 'dismissal'
                  ? '사용자의 해고'
                  : '자진퇴사·합의 퇴직',
            },
            {label: '근무 기간', value: `${result.startDate} ~ ${result.dismissalDate}`},
            {label: '해고 통보일', value: `${result.noticeDate} (${result.noticeDays}일 전)`},
            {label: '1일 통상임금', value: formatWon(result.dailyWage)},
          ]}
        />
      )}
    </div>
  );
}
