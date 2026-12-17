import type {
  CalculationStep,
  SeveranceInput,
  SeveranceResult,
  SeveranceServiceDuration,
} from '../types/calculator';
import {formatNumber, formatWon} from './formatters';

const MS_PER_DAY = 86_400_000;
const WEEKS_PER_MONTH = 365 / 7 / 12;

export interface DateParts {
  year: number;
  month: number;
  day: number;
}

/**
 * YYYY-MM-DD 형식의 날짜 문자열을 파싱하고 실제 달력상 유효한 날짜인지 검증합니다.
 */
export function parseIsoDateParts(dateStr: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return {year, month, day};
}

function toUtcMs(parts: DateParts): number {
  return Date.UTC(parts.year, parts.month - 1, parts.day);
}

function formatDateParts(parts: DateParts): string {
  const mm = String(parts.month).padStart(2, '0');
  const dd = String(parts.day).padStart(2, '0');
  return `${parts.year}-${mm}-${dd}`;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function subtractMonthsClamped(parts: DateParts, monthsToSubtract: number): DateParts {
  const totalMonths = parts.year * 12 + (parts.month - 1) - monthsToSubtract;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1;
  const maxDay = getDaysInMonth(targetYear, targetMonth);
  const targetDay = Math.min(parts.day, maxDay);

  return {
    year: targetYear,
    month: targetMonth,
    day: targetDay,
  };
}

function shiftDays(parts: DateParts, deltaDays: number): DateParts {
  const shifted = new Date(toUtcMs(parts) + deltaDays * MS_PER_DAY);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

/**
 * 입사일부터 퇴사일까지의 계속근로기간(년·개월·일 및 총 일수)을 계산합니다.
 */
export function calculateServiceDuration(
  start: DateParts,
  end: DateParts
): SeveranceServiceDuration {
  const startMs = toUtcMs(start);
  const endMs = toUtcMs(end);
  const totalDays = Math.round((endMs - startMs) / MS_PER_DAY);

  let years = end.year - start.year;
  let months = end.month - start.month;
  let days = end.day - start.day;

  if (days < 0) {
    months -= 1;
    const prevMonthYear = end.month === 1 ? end.year - 1 : end.year;
    const prevMonth = end.month === 1 ? 12 : end.month - 1;
    days += getDaysInMonth(prevMonthYear, prevMonth);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const formattedLabel = `${years}년 ${months}개월 ${days}일`;

  return {
    years,
    months,
    days,
    totalDays,
    formattedLabel,
  };
}

/**
 * 1일 근로시간(주 5일 기준)에 따른 참고 월 환산 근로시간(주휴시간 포함) 계산
 */
function getReferenceMonthlyConversionHours(dailyHours: number): number {
  const weeklyHours = dailyHours * 5;
  const weeklyHolidayHours =
    weeklyHours >= 40 ? 8 : weeklyHours >= 15 ? (weeklyHours / 40) * 8 : 0;
  return Math.max(1, Math.round((weeklyHours + weeklyHolidayHours) * WEEKS_PER_MONTH));
}

/**
 * 퇴직금 계산기 (근로자퇴직급여 보장법 제8조·근로기준법 제2조 기준)
 */
export function calculateSeverancePay(input: SeveranceInput): SeveranceResult {
  const startParts = parseIsoDateParts(input.startDate);
  const endParts = parseIsoDateParts(input.endDate);

  if (!startParts || !endParts) {
    throw new Error('유효한 입사일과 퇴사일을 입력해 주세요.');
  }

  const startMs = toUtcMs(startParts);
  const endMs = toUtcMs(endParts);

  if (endMs <= startMs) {
    throw new Error('퇴사일은 입사일보다 이후 날짜여야 합니다.');
  }

  const serviceDuration = calculateServiceDuration(startParts, endParts);
  const isEligible = serviceDuration.totalDays >= 365;

  // 퇴직 전 3개월 기간 산정 (퇴사일 전날까지 역산 3개월)
  const threeMonthsAgoParts = subtractMonthsClamped(endParts, 3);
  const threeMonthsAgoMs = toUtcMs(threeMonthsAgoParts);
  const calendarThreeMonthsDays = Math.round((endMs - threeMonthsAgoMs) / MS_PER_DAY);

  const effectiveStartParts =
    serviceDuration.totalDays < calendarThreeMonthsDays ? startParts : threeMonthsAgoParts;
  const threeMonthsDays = Math.min(serviceDuration.totalDays, calendarThreeMonthsDays);
  const lastWorkingDayParts = shiftDays(endParts, -1);

  const threeMonthsStartDate = formatDateParts(effectiveStartParts);
  const threeMonthsEndDisplayDate = formatDateParts(lastWorkingDayParts);

  const bonusAndLeaveAllowance = Math.max(0, input.bonusAndLeaveAllowance);
  const threeMonthsTotalWage = input.recentThreeMonthsSalary + bonusAndLeaveAllowance;

  // 1일 평균임금
  const exactDailyAverageWage = threeMonthsTotalWage / threeMonthsDays;
  const dailyAverageWage = Math.round(exactDailyAverageWage);

  // 1일 통상임금 산정 및 비교 (근로기준법 제2조 제2항)
  const referenceMonthlyHours = getReferenceMonthlyConversionHours(input.dailyHours);
  const hasCustomOrdinaryWage =
    input.customDailyOrdinaryWage !== null &&
    Number.isFinite(input.customDailyOrdinaryWage) &&
    input.customDailyOrdinaryWage > 0;

  const ordinaryWageSource = hasCustomOrdinaryWage ? 'custom' : 'estimated';
  const exactDailyOrdinaryWage = hasCustomOrdinaryWage
    ? (input.customDailyOrdinaryWage as number)
    : (input.recentThreeMonthsSalary / 3 / referenceMonthlyHours) * input.dailyHours;
  const dailyOrdinaryWage = Math.round(exactDailyOrdinaryWage);

  const appliedBasis =
    exactDailyAverageWage >= exactDailyOrdinaryWage ? 'average' : 'ordinary';
  const exactAppliedDailyWage = Math.max(exactDailyAverageWage, exactDailyOrdinaryWage);
  const appliedDailyWage = Math.round(exactAppliedDailyWage);

  // 법정 퇴직금 계산: 1일 기준임금 × 30일 × (계속근로일수 ÷ 365)
  const referenceSeverancePay = Math.round(
    exactAppliedDailyWage * 30 * (serviceDuration.totalDays / 365)
  );
  const estimatedSeverancePay = isEligible ? referenceSeverancePay : 0;

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 계속근로기간 산정',
      formula: `${input.startDate} ~ ${input.endDate} (입사일 ~ 퇴사일 전날 기준)`,
      resultText: `${serviceDuration.formattedLabel} (총 ${formatNumber(serviceDuration.totalDays)}일)`,
    },
    {
      label: '2단계 · 퇴직 전 3개월 임금 총액 및 산정 일수',
      formula: `${threeMonthsStartDate} ~ ${threeMonthsEndDisplayDate} (${threeMonthsDays}일) · 급여 ${formatWon(input.recentThreeMonthsSalary)} + 상여·연차 ${formatWon(bonusAndLeaveAllowance)}`,
      resultText: `${formatWon(threeMonthsTotalWage)} (${threeMonthsDays}일)`,
    },
    {
      label: '3단계 · 1일 평균임금 계산',
      formula: `${formatWon(threeMonthsTotalWage)} ÷ ${threeMonthsDays}일`,
      resultText: `${formatWon(dailyAverageWage)} (정확값 ${formatNumber(exactDailyAverageWage, 2)}원)`,
    },
    {
      label: '4단계 · 1일 통상임금과 비교 (근로기준법 제2조 제2항)',
      formula:
        ordinaryWageSource === 'custom'
          ? `1일 평균임금 ${formatWon(dailyAverageWage)} vs 직접 입력 1일 통상임금 ${formatWon(dailyOrdinaryWage)}`
          : `1일 평균임금 ${formatWon(dailyAverageWage)} vs 추정 1일 통상임금 ${formatWon(dailyOrdinaryWage)} (월 ${formatNumber(referenceMonthlyHours)}시간·1일 ${formatNumber(input.dailyHours, 2)}시간 기준)`,
      resultText:
        appliedBasis === 'ordinary'
          ? `1일 통상임금 우선 적용 (${formatWon(appliedDailyWage)})`
          : `1일 평균임금 적용 (${formatWon(appliedDailyWage)})`,
    },
    isEligible
      ? {
          label: '5단계 · 예상 법정 퇴직금 산정',
          formula: `적용 1일 임금 ${formatNumber(exactAppliedDailyWage, 2)}원 × 30일 × (${formatNumber(serviceDuration.totalDays)}일 ÷ 365일)`,
          resultText: formatWon(estimatedSeverancePay),
        }
      : {
          label: '5단계 · 법정 퇴직금 지급 요건 확인',
          formula: `계속근로일수 ${formatNumber(serviceDuration.totalDays)}일 < 365일 (계속근로기간 1년 미만)`,
          resultText: '0원 (법정 지급 대상 아님)',
        },
  ];

  const notes: string[] = [
    '근로자퇴직급여 보장법상 퇴직금은 계속근로기간 1년(365일) 이상이면서, 4주간을 평균하여 1주 소정근로시간이 15시간 이상인 근로자에게 발생합니다.',
    '계속근로일수는 고용노동부 퇴직금 산정 기준에 따라 입사일부터 퇴사일 전날(마지막 근무일)까지의 일수(퇴사일 - 입사일)로 계산했습니다. 만약 마지막 근무일을 퇴사일로 입력하셨다면 하루 뒤 날짜를 선택해 비교해 보세요.',
    '연간 기준으로 지급되는 상여금이나 연차미사용수당은 전체 연액이 아니라 퇴직 전 3개월에 해당하는 3/12 비율만 평균임금에 산입해야 합니다.',
    '계산된 퇴직금은 세전 예상 금액이며, 실제 지급 시에는 근속연수와 퇴직소득 금액에 따른 퇴직소득세 및 지방소득세가 원천징수됩니다.',
  ];

  if (ordinaryWageSource === 'estimated') {
    notes.unshift(
      `안내: 1일 통상임금을 별도로 입력하지 않아 최근 3개월 급여 평균(${formatWon(input.recentThreeMonthsSalary / 3)}/월)과 1일 근로시간(${formatNumber(input.dailyHours, 2)}시간, 주 5일 기준 월 ${formatNumber(referenceMonthlyHours)}시간)으로 추정한 값(${formatWon(dailyOrdinaryWage)})과 비교했습니다. 최근 3개월 급여에 연장·야간수당, 비과세 식대·교통비 등 비통상수당이 포함되었거나 주 5일 외 근무 형태라면 근로계약서상 1일 통상임금을 직접 입력해 확인해 주세요.`
    );
  }

  return {
    startDate: input.startDate,
    endDate: input.endDate,
    serviceDuration,
    isEligible,
    threeMonthsStartDate,
    threeMonthsEndDisplayDate,
    threeMonthsDays,
    recentThreeMonthsSalary: input.recentThreeMonthsSalary,
    bonusAndLeaveAllowance,
    threeMonthsTotalWage,
    dailyHours: input.dailyHours,
    exactDailyAverageWage,
    dailyAverageWage,
    exactDailyOrdinaryWage,
    dailyOrdinaryWage,
    ordinaryWageSource,
    referenceMonthlyHours,
    appliedBasis,
    exactAppliedDailyWage,
    appliedDailyWage,
    estimatedSeverancePay,
    referenceSeverancePay,
    steps,
    notes,
  };
}
