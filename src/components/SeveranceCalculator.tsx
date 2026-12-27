import React, {useState} from 'react';
import {AlertCircle, Calculator, RotateCcw} from 'lucide-react';
import type {SeveranceResult} from '../types/calculator';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {
  calculateSeverancePay,
  parseIsoDateParts,
} from '../utils/severanceCalculations';
import {isValidIsoDate} from '../utils/security';
import {NumberInputField} from './NumberInputField';
import {CalculationResultSection} from './CalculationResultSection';
import {ScenarioComparisonCard} from './ScenarioComparisonCard';

interface SeveranceErrors {
  startDate?: string;
  endDate?: string;
  recentThreeMonthsSalary?: string;
  bonusAndLeaveAllowance?: string;
  dailyHours?: string;
  customDailyOrdinaryWage?: string;
  form?: string;
}

function getTodayIsoString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function SeveranceCalculator() {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [recentThreeMonthsSalaryStr, setRecentThreeMonthsSalaryStr] =
    useState<string>('');
  const [bonusAndLeaveAllowanceStr, setBonusAndLeaveAllowanceStr] =
    useState<string>('');
  const [dailyHoursStr, setDailyHoursStr] = useState<string>('8');
  const [customDailyOrdinaryWageStr, setCustomDailyOrdinaryWageStr] =
    useState<string>('');

  const [errors, setErrors] = useState<SeveranceErrors>({});
  const [result, setResult] = useState<SeveranceResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [compareMonths, setCompareMonths] = useState<'6' | '12'>('12');

  const addMonthsIso = (iso: string, monthsToAdd: number): string => {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1 + monthsToAdd, d));
    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(dt.getUTCDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
  };

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const parsedStart = parseIsoDateParts(startDate);
    const parsedEnd = parseIsoDateParts(endDate);
    const recentThreeMonthsSalary = parseNumberInput(recentThreeMonthsSalaryStr);
    const trimmedBonus = bonusAndLeaveAllowanceStr.trim();
    const bonusAndLeaveAllowance =
      trimmedBonus === '' ? 0 : parseNumberInput(trimmedBonus);
    const dailyHours = parseNumberInput(dailyHoursStr);
    const trimmedCustomOrdinary = customDailyOrdinaryWageStr.trim();
    const customDailyOrdinaryWage =
      trimmedCustomOrdinary === '' ? null : parseNumberInput(trimmedCustomOrdinary);

    const nextErrors: SeveranceErrors = {};

    if (!parsedStart || !isValidIsoDate(startDate)) {
      nextErrors.startDate = '입사일을 1900~2100년 범위의 올바른 날짜로 선택해 주세요.';
    }
    if (!parsedEnd || !isValidIsoDate(endDate)) {
      nextErrors.endDate = '퇴사일을 1900~2100년 범위의 올바른 날짜로 선택해 주세요.';
    }
    if (parsedStart && parsedEnd) {
      const startMs = Date.UTC(
        parsedStart.year,
        parsedStart.month - 1,
        parsedStart.day
      );
      const endMs = Date.UTC(parsedEnd.year, parsedEnd.month - 1, parsedEnd.day);
      if (endMs <= startMs) {
        nextErrors.endDate = '퇴사일은 입사일보다 이후 날짜여야 합니다.';
      }
    }

    if (!Number.isFinite(recentThreeMonthsSalary) || recentThreeMonthsSalary <= 0) {
      nextErrors.recentThreeMonthsSalary =
        '최근 3개월 급여 총액을 1원 이상 숫자로 입력해 주세요.';
    }

    if (
      trimmedBonus !== '' &&
      (!Number.isFinite(bonusAndLeaveAllowance) || bonusAndLeaveAllowance < 0)
    ) {
      nextErrors.bonusAndLeaveAllowance =
        '상여금 및 연차수당은 0원 이상 숫자로 입력해 주세요.';
    }

    if (!Number.isFinite(dailyHours) || dailyHours <= 0 || dailyHours > 24) {
      nextErrors.dailyHours = '1일 근로시간은 0 초과 ~ 24시간 이하로 입력해 주세요.';
    }

    if (
      customDailyOrdinaryWage !== null &&
      (!Number.isFinite(customDailyOrdinaryWage) || customDailyOrdinaryWage <= 0)
    ) {
      nextErrors.customDailyOrdinaryWage =
        '1일 통상임금을 입력할 경우 1원 이상 숫자로 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateSeverancePay({
      startDate,
      endDate,
      recentThreeMonthsSalary,
      bonusAndLeaveAllowance,
      dailyHours,
      customDailyOrdinaryWage,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setStartDate('');
    setEndDate('');
    setRecentThreeMonthsSalaryStr('');
    setBonusAndLeaveAllowanceStr('');
    setDailyHoursStr('8');
    setCustomDailyOrdinaryWageStr('');
    setErrors({});
    setResult(null);
    setIsStale(false);
  };

  const handleSetTodayAsEndDate = () => {
    setEndDate(getTodayIsoString());
    setErrors((prev) => ({...prev, endDate: undefined, form: undefined}));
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
          <h2 className="text-xl font-bold text-[#273444]">퇴직금 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            입사일·퇴사일과 최근 3개월 임금 내역을 입력하면 계속근로기간과 1일 평균임금·통상임금 비교를 반영한 예상 퇴직금을 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* 입사일 */}
          <div className="space-y-2">
            <label
              htmlFor="severance-start-date"
              className="block text-sm font-semibold text-[#273444]"
            >
              입사일
            </label>
            <input
              id="severance-start-date"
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
              aria-describedby={
                errors.startDate
                  ? 'severance-start-date-error'
                  : 'severance-start-date-helper'
              }
              className={`h-12 w-full rounded-xl border bg-white px-4 text-base font-medium text-[#273444] tabular-nums transition-all focus:outline-none focus:ring-4 ${
                errors.startDate
                  ? 'border-red-500 focus:border-red-600 focus:ring-red-100'
                  : 'border-[#CBD5E1] focus:border-[#263B53] focus:ring-[#E8EFF5]'
              }`}
            />
            {errors.startDate ? (
              <p
                id="severance-start-date-error"
                className="flex items-center gap-1.5 text-sm font-medium text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errors.startDate}</span>
              </p>
            ) : (
              <p
                id="severance-start-date-helper"
                className="text-xs leading-relaxed text-[#718096]"
              >
                근로계약상 입사한 날(최초 출근일)을 선택하세요.
              </p>
            )}
          </div>

          {/* 퇴사일 */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="severance-end-date"
                className="block text-sm font-semibold text-[#273444]"
              >
                퇴사일
              </label>
              <button
                type="button"
                onClick={handleSetTodayAsEndDate}
                className="text-xs font-semibold text-[#263B53] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap"
              >
                오늘 날짜 입력
              </button>
            </div>
            <input
              id="severance-end-date"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setErrors((prev) => ({...prev, endDate: undefined, form: undefined}));
                markDirty();
              }}
              aria-invalid={Boolean(errors.endDate)}
              aria-describedby={
                errors.endDate
                  ? 'severance-end-date-error'
                  : 'severance-end-date-helper'
              }
              className={`h-12 w-full rounded-xl border bg-white px-4 text-base font-medium text-[#273444] tabular-nums transition-all focus:outline-none focus:ring-4 ${
                errors.endDate
                  ? 'border-red-500 focus:border-red-600 focus:ring-red-100'
                  : 'border-[#CBD5E1] focus:border-[#263B53] focus:ring-[#E8EFF5]'
              }`}
            />
            {errors.endDate ? (
              <p
                id="severance-end-date-error"
                className="flex items-center gap-1.5 text-sm font-medium text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errors.endDate}</span>
              </p>
            ) : (
              <p
                id="severance-end-date-helper"
                className="text-xs leading-relaxed text-[#718096]"
              >
                고용노동부 기준에 따라 마지막 근무일의 다음 날(퇴직 기준일)을 입력하면 가장 정확합니다.
              </p>
            )}
          </div>

          {/* 최근 3개월 급여 총액 */}
          <NumberInputField
            id="severance-three-month-salary"
            label="최근 3개월 급여 총액 (세전)"
            value={recentThreeMonthsSalaryStr}
            onChange={(val) => {
              setRecentThreeMonthsSalaryStr(val);
              setErrors((prev) => ({
                ...prev,
                recentThreeMonthsSalary: undefined,
                form: undefined,
              }));
              markDirty();
            }}
            unit="원"
            placeholder="예: 9,000,000"
            error={errors.recentThreeMonthsSalary}
            helperText="퇴직 전 3개월 동안 지급받은 세전 월 급여(기본급 및 고정·변동 수당) 합계를 입력하세요."
            presets={[
              {label: '900만원', value: '9,000,000'},
              {label: '1,050만원', value: '10,500,000'},
              {label: '1,200만원', value: '12,000,000'},
            ]}
          />

          {/* 최근 3개월 상여금 및 연차수당 (선택 입력) */}
          <NumberInputField
            id="severance-bonus-leave"
            label="최근 3개월 상여금 및 연차수당 (선택 입력)"
            value={bonusAndLeaveAllowanceStr}
            onChange={(val) => {
              setBonusAndLeaveAllowanceStr(val);
              setErrors((prev) => ({
                ...prev,
                bonusAndLeaveAllowance: undefined,
                form: undefined,
              }));
              markDirty();
            }}
            unit="원"
            placeholder="미입력 시 0원"
            error={errors.bonusAndLeaveAllowance}
            helperText="평균임금에 산입할 3개월 해당분(통상 연간 상여금·연차미사용수당 총액 × 3/12)을 입력하세요."
            presets={[
              {label: '0원', value: '0'},
              {label: '100만원', value: '1,000,000'},
              {label: '180만원', value: '1,800,000'},
            ]}
          />

          {/* 1일 근로시간 (참고용) */}
          <NumberInputField
            id="severance-daily-hours"
            label="1일 근로시간 (참고용)"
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
            helperText="1일 소정근로시간입니다. 1일 통상임금을 직접 입력하지 않은 경우 비교 기준 추정에 사용됩니다."
            presets={[
              {label: '8시간', value: '8'},
              {label: '7시간', value: '7'},
              {label: '4시간', value: '4'},
            ]}
          />

          {/* 1일 통상임금 (선택 입력) */}
          <NumberInputField
            id="severance-ordinary-wage"
            label="1일 통상임금 (선택 입력)"
            value={customDailyOrdinaryWageStr}
            onChange={(val) => {
              setCustomDailyOrdinaryWageStr(val);
              setErrors((prev) => ({
                ...prev,
                customDailyOrdinaryWage: undefined,
                form: undefined,
              }));
              markDirty();
            }}
            unit="원"
            placeholder="미입력 시 자동 추정 비교"
            error={errors.customDailyOrdinaryWage}
            helperText="근로계약서상 1일 통상임금을 알고 계시면 입력하세요. 미입력 시 1일 근로시간(주 5일) 기준으로 추정 비교합니다."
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
          title="퇴직금 계산 결과"
          primaryLabel={
            result.isEligible
              ? `예상 퇴직금 (세전 기준 · ${
                  result.appliedBasis === 'ordinary' ? '1일 통상임금 적용' : '1일 평균임금 적용'
                })`
              : '예상 퇴직금 (계속근로기간 1년 미만 · 법정 미발생)'
          }
          primaryValue={formatWon(result.estimatedSeverancePay)}
          primarySubText={
            result.isEligible
              ? `근속기간 ${result.serviceDuration.formattedLabel} (총 ${formatNumber(result.serviceDuration.totalDays)}일) · 적용 기준임금 ${formatWon(result.appliedDailyWage)}/일`
              : `근속기간 ${result.serviceDuration.formattedLabel} (총 ${formatNumber(result.serviceDuration.totalDays)}일)로 법정 요건(365일 이상)에 미달합니다. (일할 참고 계산 시 약 ${formatWon(result.referenceSeverancePay)})`
          }
          isStale={isStale}
          notice={
            !result.isEligible
              ? {
                  tone: 'warning',
                  title: '법정 퇴직금 지급 요건 미충족 (계속근로기간 1년 미만)',
                  description: `근로자퇴직급여 보장법에 따라 계속근로기간이 1년(365일) 이상이고 4주 평균 주 15시간 이상 근무한 근로자에게 퇴직금이 발생합니다. 현재 입력된 기간(${formatNumber(result.serviceDuration.totalDays)}일)은 1년 미만이므로 법정 퇴직금은 0원입니다.`,
                }
              : result.appliedBasis === 'ordinary'
                ? {
                    tone: 'info',
                    title: '1일 통상임금이 1일 평균임금보다 높아 통상임금 기준 적용',
                    description:
                      result.ordinaryWageSource === 'custom'
                        ? `산출된 1일 평균임금(${formatWon(result.dailyAverageWage)})보다 입력하신 1일 통상임금(${formatWon(result.dailyOrdinaryWage)})이 더 크므로, 근로기준법 제2조 제2항에 따라 1일 통상임금을 적용해 계산했습니다.`
                        : `산출된 1일 평균임금(${formatWon(result.dailyAverageWage)})보다 1일 근로시간(${formatNumber(result.dailyHours, 2)}시간·주 5일 기준)으로 추정한 1일 통상임금(${formatWon(result.dailyOrdinaryWage)})이 더 높아 통상임금을 우선 적용했습니다. 급여 총액에 연장수당·비통상 수당이 포함된 경우 실제 1일 통상임금을 직접 입력해 확인해 주세요.`,
                  }
                : {
                    tone: 'success',
                    title: '계속근로기간 1년 이상 충족 · 1일 평균임금 기준 적용',
                    description:
                      result.ordinaryWageSource === 'custom'
                        ? `1일 평균임금(${formatWon(result.dailyAverageWage)})이 1일 통상임금(${formatWon(result.dailyOrdinaryWage)}) 이상이므로 1일 평균임금을 적용했습니다. 실제 지급은 4주 평균 주 15시간 이상 근로 요건 충족 여부를 함께 확인해야 합니다.`
                        : `1일 평균임금(${formatWon(result.dailyAverageWage)})이 참고 추정 1일 통상임금(${formatWon(result.dailyOrdinaryWage)}) 이상이므로 1일 평균임금을 적용했습니다. 정확한 비교를 위해 계약서상 1일 통상임금과 주 15시간 이상 요건을 함께 확인해 주세요.`,
                  }
          }
          metrics={[
            {
              label: '근속기간 (계속근로기간)',
              value: result.serviceDuration.formattedLabel,
              subText: `총 ${formatNumber(result.serviceDuration.totalDays)}일 (${
                result.isEligible ? '1년 이상 요건 충족' : '1년 미만'
              })`,
            },
            {
              label: '1일 평균임금',
              value: formatWon(result.dailyAverageWage),
              subText: `정확값 ${formatNumber(result.exactDailyAverageWage, 2)}원 (${result.threeMonthsDays}일 기준)`,
            },
            {
              label: `1일 통상임금 (${
                result.ordinaryWageSource === 'custom' ? '직접 입력' : '참고 추정'
              })`,
              value: formatWon(result.dailyOrdinaryWage),
              subText:
                result.appliedBasis === 'ordinary'
                  ? '평균임금보다 높아 우선 적용'
                  : '평균임금 이하 · 비교 완료',
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="근로자퇴직급여 보장법 제8조 · 근로기준법 제2조 기준"
          inputSummary={[
            {label: '근로 기간', value: `${result.startDate} ~ ${result.endDate}`},
            {label: '최근 3개월 급여 총액', value: formatWon(result.recentThreeMonthsSalary)},
            {label: '3개월 상여·연차수당', value: formatWon(result.bonusAndLeaveAllowance)},
            {label: '1일 근로시간 (참고)', value: `${formatNumber(result.dailyHours, 2)}시간`},
            {
              label: '1일 통상임금 기준',
              value:
                result.ordinaryWageSource === 'custom'
                  ? `${formatWon(result.dailyOrdinaryWage)} (직접 입력)`
                  : `${formatWon(result.dailyOrdinaryWage)} (자동 추정)`,
            },
          ]}
        />
      )}

      {result && (() => {
        const addedMonths = compareMonths === '6' ? 6 : 12;
        const altEndDate = addMonthsIso(result.endDate, addedMonths);
        const alt = calculateSeverancePay({
          startDate: result.startDate,
          endDate: altEndDate,
          recentThreeMonthsSalary: result.recentThreeMonthsSalary,
          bonusAndLeaveAllowance: result.bonusAndLeaveAllowance,
          dailyHours: result.dailyHours,
          customDailyOrdinaryWage:
            result.ordinaryWageSource === 'custom' ? result.dailyOrdinaryWage : null,
        });
        const sevDiff = alt.estimatedSeverancePay - result.estimatedSeverancePay;
        const dayDiff = alt.serviceDuration.totalDays - result.serviceDuration.totalDays;
        return (
          <ScenarioComparisonCard
            title="퇴직 시점별 예상 퇴직금 비교"
            subtitle="동일한 임금 조건으로 퇴사일을 늦췄을 때 근속일수와 예상 퇴직금이 얼마나 달라지는지 비교합니다."
            presets={[
              {id: '6', label: '+6개월 뒤 퇴사'},
              {id: '12', label: '+1년 뒤 퇴사'},
            ]}
            activePresetId={compareMonths}
            onSelectPreset={(id) => setCompareMonths(id as '6' | '12')}
            baseLabel={`현재 입력 (${result.endDate})`}
            basePrimary={formatWon(result.estimatedSeverancePay)}
            baseSub={`근속 ${result.serviceDuration.formattedLabel} (${formatNumber(result.serviceDuration.totalDays)}일)`}
            altLabel={`+${addedMonths}개월 (${altEndDate})`}
            altPrimary={formatWon(alt.estimatedSeverancePay)}
            altSub={`근속 ${alt.serviceDuration.formattedLabel} (${formatNumber(alt.serviceDuration.totalDays)}일)`}
            deltaSummary={`퇴사일을 ${addedMonths}개월 늦추면 근속일수가 +${formatNumber(dayDiff)}일 늘어나 예상 퇴직금이 ${sevDiff >= 0 ? '+' : ''}${formatWon(sevDiff)} 변동됩니다.`}
            rows={[
              {
                label: '예상 퇴직금',
                baseValue: formatWon(result.estimatedSeverancePay),
                altValue: formatWon(alt.estimatedSeverancePay),
                deltaText: `${sevDiff >= 0 ? '+' : ''}${formatWon(sevDiff)}`,
                tone: sevDiff > 0 ? 'positive' : 'neutral',
              },
              {
                label: '계속근로일수',
                baseValue: `${formatNumber(result.serviceDuration.totalDays)}일`,
                altValue: `${formatNumber(alt.serviceDuration.totalDays)}일`,
                deltaText: `+${formatNumber(dayDiff)}일`,
                tone: 'neutral',
              },
              {
                label: '적용 1일 임금',
                baseValue: formatWon(result.appliedDailyWage),
                altValue: formatWon(alt.appliedDailyWage),
                deltaText: `${alt.appliedDailyWage - result.appliedDailyWage >= 0 ? '+' : ''}${formatWon(alt.appliedDailyWage - result.appliedDailyWage)}`,
                tone: 'neutral',
              },
            ]}
            explanations={[
              '퇴직금은 “적용 1일 임금 × 30일 × (계속근로일수 ÷ 365)” 구조로 비례 증가합니다.',
              '퇴사 직전 3개월의 실제 일수(28~31일 조합) 차이에 따라 1일 평균임금이 소폭 달라질 수 있습니다.',
              !result.isEligible && alt.isEligible
                ? '현재 퇴사일은 1년 미만으로 지급 대상이 아니지만, 비교 시점은 1년 이상을 충족해 퇴직금이 발생합니다.'
                : '동일 급여가 유지된다는 가정이며, 실제로는 임금 인상·상여금 지급 시점이 반영될 수 있습니다.',
            ]}
          />
        );
      })()}
    </div>
  );
}
