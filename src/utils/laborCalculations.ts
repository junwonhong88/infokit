import type {
  AnnualLeaveInput,
  AnnualLeaveResult,
  CalculationStep,
  DismissalAllowanceInput,
  DismissalAllowanceResult,
  DismissalExceptionOption,
  EvaluatedOrdinaryWageItem,
  MinimumWageInput,
  MinimumWageResult,
  MinimumWageYear,
  OrdinaryWageInput,
  OrdinaryWageItemInput,
  OrdinaryWageItemStatus,
  OrdinaryWageResult,
  PayCycleOption,
  WageConditionOption,
} from '../types/calculator';
import {formatNumber, formatWon} from './formatters';
import {
  calculateServiceDuration,
  parseIsoDateParts,
  type DateParts,
} from './severanceCalculations';

const MS_PER_DAY = 86_400_000;
const WEEKS_PER_MONTH = 365 / 7 / 12;

export interface MinimumWageYearSpec {
  year: MinimumWageYear;
  label: string;
  hourlyWage: number;
  daily8Wage: number;
  monthly209Wage: number;
  yoyChangeLabel: string;
  effectivePeriod: string;
  noticeShort: string;
  noticeRef: string;
}

export const MINIMUM_WAGE_BY_YEAR: Record<MinimumWageYear, MinimumWageYearSpec> = {
  '2027': {
    year: '2027',
    label: '2027년',
    hourlyWage: 10700,
    daily8Wage: 85600,
    monthly209Wage: 2236300,
    yoyChangeLabel: '+3.7% (+380원)',
    effectivePeriod: '2027-01-01 ~ 2027-12-31',
    noticeShort: '고용노동부 고시 제2026-60호(2026-08-05)',
    noticeRef:
      '2027년 적용 최저임금 (시간급 10,700원 · 일급 85,600원 · 월 209시간 2,236,300원 · 고용노동부 고시 제2026-60호(2026-08-05))',
  },
  '2026': {
    year: '2026',
    label: '2026년',
    hourlyWage: 10320,
    daily8Wage: 82560,
    monthly209Wage: 2156880,
    yoyChangeLabel: '+2.9% (+290원)',
    effectivePeriod: '2026-01-01 ~ 2026-12-31',
    noticeShort: '전년 대비 비교 기준',
    noticeRef: '2026년 적용 최저임금 (전년 대비 비교 기준 · 시간급 10,320원 · 월 209시간 2,156,880원)',
  },
  '2025': {
    year: '2025',
    label: '2025년',
    hourlyWage: 10030,
    daily8Wage: 80240,
    monthly209Wage: 2096270,
    yoyChangeLabel: '+1.7% (+170원)',
    effectivePeriod: '2025-01-01 ~ 2025-12-31',
    noticeShort: '이전 연도 고시 기준',
    noticeRef: '2025년 적용 최저임금 (시간급 10,030원 · 월 209시간 2,096,270원)',
  },
  '2024': {
    year: '2024',
    label: '2024년',
    hourlyWage: 9860,
    daily8Wage: 78880,
    monthly209Wage: 2060740,
    yoyChangeLabel: '+2.5% (+240원)',
    effectivePeriod: '2024-01-01 ~ 2024-12-31',
    noticeShort: '이전 연도 고시 기준',
    noticeRef: '2024년 적용 최저임금 (시간급 9,860원 · 월 209시간 2,060,740원)',
  },
};

function toUtcMs(parts: DateParts): number {
  return Date.UTC(parts.year, parts.month - 1, parts.day);
}

function addMonthsClamped(parts: DateParts, monthsToAdd: number): DateParts {
  const totalMonths = parts.year * 12 + (parts.month - 1) + monthsToAdd;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1;
  const maxDay = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
  return {
    year: targetYear,
    month: targetMonth,
    day: Math.min(parts.day, maxDay),
  };
}

/**
 * 5. 연차수당 계산기 (근로기준법 제60조·제61조)
 */
export function calculateAnnualLeaveAllowance(
  input: AnnualLeaveInput
): AnnualLeaveResult {
  const startParts = parseIsoDateParts(input.startDate);
  const effectiveEndStr = input.isRetired ? input.retireDate : input.referenceDate;
  const endParts = parseIsoDateParts(effectiveEndStr);

  if (!startParts || !endParts) {
    throw new Error('유효한 입사일과 계산 기준일(또는 퇴직일)을 입력해 주세요.');
  }

  const startMs = toUtcMs(startParts);
  const endMs = toUtcMs(endParts);

  if (endMs <= startMs) {
    throw new Error('계산 기준일(또는 퇴직일)은 입사일보다 이후 날짜여야 합니다.');
  }

  const serviceDuration = calculateServiceDuration(startParts, endParts);
  const completedMonths = serviceDuration.years * 12 + serviceDuration.months;
  const attendanceMet80 =
    input.attendanceRate === null || input.attendanceRate >= 80;

  let statutoryAccruedDays = 0;
  let accrualBasisLabel = '';

  if (input.companySize === 'under_5') {
    statutoryAccruedDays = 0;
    accrualBasisLabel = '상시근로자 5인 미만 사업장 (근로기준법 제60조 적용 제외)';
  } else if (serviceDuration.years < 1) {
    statutoryAccruedDays = Math.min(11, Math.max(0, completedMonths));
    accrualBasisLabel = `계속근로기간 1년 미만 (1개월 개근 시 1일, 최대 11일 기준 · 만 ${completedMonths}개월)`;
  } else if (!attendanceMet80) {
    statutoryAccruedDays = 0;
    accrualBasisLabel = `1년간 출근율 80% 미만 (${formatNumber(input.attendanceRate ?? 0, 1)}%) · 1개월 개근당 1일 산정 필요`;
  } else {
    const extraDays = Math.floor(Math.max(0, serviceDuration.years - 1) / 2);
    statutoryAccruedDays = Math.min(25, 15 + extraDays);
    accrualBasisLabel =
      serviceDuration.years >= 3
        ? `3년 이상 근속 가산 적용 (기본 15일 + 가산 ${extraDays}일, 최대 25일 한도)`
        : '계속근로 1년 이상 · 출근율 80% 이상 (기본 15일)';
  }

  const hasCustomGranted =
    input.customGrantedDays !== null &&
    Number.isFinite(input.customGrantedDays) &&
    input.customGrantedDays >= 0;

  const grantedDaysSource = hasCustomGranted ? 'custom' : 'auto';
  const grantedDays = hasCustomGranted
    ? Number((input.customGrantedDays as number).toFixed(2))
    : statutoryAccruedDays;

  const usedDays = Math.max(0, Number(input.usedDays.toFixed(2)));
  const unusedDays = Math.max(0, Number((grantedDays - usedDays).toFixed(2)));

  const exactDailyWage =
    input.wageInputMode === 'daily'
      ? input.wageAmount
      : input.wageAmount * input.dailyHours;
  const dailyWage = Math.round(exactDailyWage);

  const isStatutoryEligible = input.companySize !== 'under_5' || hasCustomGranted;
  const needsConfirmation =
    input.companySize === 'unknown' ||
    (serviceDuration.years >= 1 && !attendanceMet80 && !hasCustomGranted);

  const estimatedAllowance = isStatutoryEligible
    ? Math.round(exactDailyWage * unusedDays)
    : 0;

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 계속근로기간 산정',
      formula: `${input.startDate} ~ ${effectiveEndStr}${input.isRetired ? ' (퇴직일 기준)' : ' (계산 기준일)'}`,
      resultText: `${serviceDuration.formattedLabel} (총 ${formatNumber(serviceDuration.totalDays)}일)`,
    },
    {
      label: '2단계 · 발생 연차 일수 산정',
      formula:
        grantedDaysSource === 'custom'
          ? `사용자 직접 입력 발생 연차 적용 (법정 참고치 ${formatNumber(statutoryAccruedDays, 2)}일)`
          : accrualBasisLabel,
      resultText: `${formatNumber(grantedDays, 2)}일`,
    },
    {
      label: '3단계 · 미사용 연차 일수 계산',
      formula: `발생 연차 ${formatNumber(grantedDays, 2)}일 - 사용 연차 ${formatNumber(usedDays, 2)}일`,
      resultText: `${formatNumber(unusedDays, 2)}일`,
    },
    {
      label: '4단계 · 1일 통상임금 확인',
      formula:
        input.wageInputMode === 'daily'
          ? '직접 입력된 1일 통상임금 적용'
          : `시간급 ${formatWon(input.wageAmount)} × 1일 소정근로시간 ${formatNumber(input.dailyHours, 2)}시간`,
      resultText: formatWon(dailyWage),
    },
    {
      label: '5단계 · 예상 미사용 연차수당 계산',
      formula: isStatutoryEligible
        ? `1일 통상임금 ${formatNumber(exactDailyWage, 2)}원 × 미사용 ${formatNumber(unusedDays, 2)}일`
        : '5인 미만 사업장으로 법정 연차수당 미발생 (직접 입력 시 참고 계산 가능)',
      resultText: formatWon(estimatedAllowance),
    },
  ];

  const notes: string[] = [
    '근로기준법 제60조 연차유급휴가는 상시근로자 5인 이상 사업장이면서 4주 평균 1주 소정근로시간이 15시간 이상인 근로자에게 적용됩니다.',
    '회사가 근로기준법 제61조에 따른 적법한 연차유급휴가 사용촉진 절차를 진행한 경우, 미사용 연차에 대한 수당 지급 의무가 면제될 수 있습니다.',
    '계속근로 1년 미만 기간에 발생한 월차(최대 11일)와 1년 완료 시점의 15일은 회계연도 기준·입사일 기준, 퇴직 정산 여부에 따라 달라질 수 있으므로 실제 사용 시 취업규칙과 부여 일수를 직접 입력해 비교해 보세요.',
    '법령 개정 및 행정해석 변경에 따라 기준이 달라질 수 있으며, 본 결과는 세전 참고 금액입니다.',
  ];

  if (input.isRetired) {
    notes.unshift(
      '퇴직으로 인해 사용할 수 없게 된 미사용 연차는 회사의 연차 사용촉진 대상 기간이 지났더라도 원칙적으로 수당으로 정산받을 수 있습니다.'
    );
  }

  return {
    startDate: input.startDate,
    effectiveEndDate: effectiveEndStr,
    isRetired: input.isRetired,
    companySize: input.companySize,
    serviceDuration,
    completedMonths,
    attendanceRate: input.attendanceRate,
    attendanceMet80,
    accrualBasisLabel,
    statutoryAccruedDays,
    grantedDays,
    grantedDaysSource,
    usedDays,
    unusedDays,
    exactDailyWage,
    dailyWage,
    estimatedAllowance,
    isStatutoryEligible,
    needsConfirmation,
    steps,
    notes,
  };
}

/**
 * 6. 최저임금 계산기 (최저임금법 제5조·제6조 및 2027년 기준 10,700원 반영)
 */
export function getMonthlyHoursForMinimumWage(
  weeklyHours: number,
  weeklyHolidayHours: number,
  includeWeeklyHoliday: boolean
): number {
  const effectiveHoliday = includeWeeklyHoliday ? weeklyHolidayHours : 0;
  return Math.max(1, Math.round((weeklyHours + effectiveHoliday) * WEEKS_PER_MONTH));
}

export function calculateMinimumWageCheck(
  input: MinimumWageInput
): MinimumWageResult {
  const spec = MINIMUM_WAGE_BY_YEAR[input.year];
  const monthlyPaidHours = getMonthlyHoursForMinimumWage(
    input.weeklyHours,
    input.weeklyHolidayHours,
    input.includeWeeklyHoliday
  );
  const monthlyWorkOnlyHours = Math.max(
    1,
    Math.round(input.weeklyHours * WEEKS_PER_MONTH)
  );

  const regularBonus = Math.max(0, input.regularBonus);
  const welfareAllowance = Math.max(0, input.welfareAllowance);
  const excludedOvertimePay = Math.max(0, input.excludedOvertimePay);
  const excludedOtherPay = Math.max(0, input.excludedOtherPay);

  const excludedMonthlyPay = excludedOvertimePay + excludedOtherPay;

  let includedMonthlyPay = 0;
  let exactActualHourlyWage = 0;

  if (input.payType === 'hourly') {
    const baseMonthlyPay = input.basePayAmount * monthlyPaidHours;
    includedMonthlyPay = baseMonthlyPay + regularBonus + welfareAllowance;
    exactActualHourlyWage =
      regularBonus > 0 || welfareAllowance > 0
        ? includedMonthlyPay / monthlyPaidHours
        : input.includeWeeklyHoliday || input.weeklyHolidayHours === 0
          ? input.basePayAmount
          : (input.basePayAmount * monthlyWorkOnlyHours) /
            Math.max(1, Math.round((input.weeklyHours + input.weeklyHolidayHours) * WEEKS_PER_MONTH));
  } else {
    includedMonthlyPay = input.basePayAmount + regularBonus + welfareAllowance;
    exactActualHourlyWage = includedMonthlyPay / monthlyPaidHours;
  }

  const actualHourlyWage = Math.round(exactActualHourlyWage);
  const actualMonthlyEquivalent = Math.round(includedMonthlyPay);

  const requiredHourlyForComparison = spec.hourlyWage;
  const requiredMonthlyWage = Math.round(spec.hourlyWage * monthlyPaidHours);

  const isCompliant = exactActualHourlyWage + 0.0001 >= requiredHourlyForComparison;
  const hourlyDifference = Math.round(exactActualHourlyWage - requiredHourlyForComparison);
  const monthlyDifference = Math.round(includedMonthlyPay - requiredMonthlyWage);
  const hourlyShortfall = isCompliant
    ? 0
    : Math.max(0, Math.ceil(requiredHourlyForComparison - exactActualHourlyWage));
  const monthlyShortfall = isCompliant
    ? 0
    : Math.max(0, Math.round(requiredMonthlyWage - includedMonthlyPay));

  const steps: CalculationStep[] = [
    {
      label: `1단계 · ${spec.label} 법정 최저임금 기준 확인`,
      formula: `${spec.noticeRef}`,
      resultText: `시급 ${formatWon(spec.hourlyWage)}`,
    },
    {
      label: '2단계 · 월 환산 기준시간 산정',
      formula: input.includeWeeklyHoliday
        ? `(주 소정 ${formatNumber(input.weeklyHours, 2)}h + 주휴 ${formatNumber(input.weeklyHolidayHours, 2)}h) × (365 ÷ 7 ÷ 12)`
        : `주 소정 ${formatNumber(input.weeklyHours, 2)}h × (365 ÷ 7 ÷ 12) · 주휴 미포함 기준`,
      resultText: `${formatNumber(monthlyPaidHours)}시간`,
    },
    {
      label: '3단계 · 최저임금 산입 임금 합산 (제외 항목 차감)',
      formula: `산입 기본급·수당 합계 ${formatWon(includedMonthlyPay)} (제외 항목 ${formatWon(excludedMonthlyPay)} 불포함)`,
      resultText: `월 ${formatWon(actualMonthlyEquivalent)}`,
    },
    {
      label: '4단계 · 환산 시간급 계산 및 법정 최저시급 비교',
      formula:
        input.payType === 'hourly' && regularBonus === 0 && welfareAllowance === 0
          ? `입력 시급 vs 법정 시급 ${formatWon(spec.hourlyWage)}`
          : `산입 월 임금 ${formatWon(includedMonthlyPay)} ÷ ${formatNumber(monthlyPaidHours)}시간 = ${formatNumber(exactActualHourlyWage, 1)}원`,
      resultText: `환산 시급 ${formatWon(actualHourlyWage)}`,
    },
    {
      label: '5단계 · 최저임금 충족 여부 판정',
      formula: isCompliant
        ? `환산 시급(${formatWon(actualHourlyWage)}) ≥ 법정 최저시급(${formatWon(spec.hourlyWage)})`
        : `법정 기준(${formatWon(spec.hourlyWage)} · 월 ${formatWon(requiredMonthlyWage)}) 대비 부족`,
      resultText: isCompliant
        ? `충족 (+${formatWon(Math.abs(hourlyDifference))}/시)`
        : `미달 예상 (-${formatWon(hourlyShortfall)}/시)`,
    },
  ];

  const notes: string[] = [
    '2024년 1월 1일부터 매월 1회 이상 정기적으로 지급되는 상여금과 현금성 복리후생비(식대·교통비·숙박비 등)는 전액 최저임금 산입범위에 포함됩니다.',
    '소정근로시간 외 근로에 대한 연장·야간·휴일근로 가산수당, 연차미사용수당, 일시적·돌발적 지급 금품 및 실비변상적 금품은 최저임금 산입범위에서 제외됩니다.',
    '주 15시간 이상 근무 시 법정 유급주휴시간이 발생하므로, 월급에 주휴수당이 포함되어 있다면 주휴시간을 합산한 월 기준시간(주 40시간 기준 209시간)으로 나누어 비교해야 정확합니다.',
    '주 6일·주 48시간 등 주 40시간을 초과하는 근로 형태는 40시간 초과분에 대해 상시 5인 이상 사업장 기준 연장근로 가산수당이 별도로 발생할 수 있습니다.',
  ];

  return {
    year: input.year,
    statutoryHourlyWage: spec.hourlyWage,
    statutoryMonthly209Wage: spec.monthly209Wage,
    workPattern: input.workPattern,
    payType: input.payType,
    includeWeeklyHoliday: input.includeWeeklyHoliday,
    monthlyPaidHours,
    monthlyWorkOnlyHours,
    includedMonthlyPay,
    excludedMonthlyPay,
    exactActualHourlyWage,
    actualHourlyWage,
    actualMonthlyEquivalent,
    requiredMonthlyWage,
    isCompliant,
    hourlyDifference,
    monthlyDifference,
    hourlyShortfall,
    monthlyShortfall,
    steps,
    notes,
  };
}

/**
 * 7. 통상임금 계산기 (2024.12.19. 대법원 전원합의체 2020다247190 판결 기준 반영)
 */
const CYCLE_META: Record<PayCycleOption, {label: string; divisor: number | null}> = {
  monthly: {label: '매월 지급', divisor: 1},
  bi_monthly: {label: '격월 지급 (2개월)', divisor: 2},
  quarterly: {label: '분기 지급 (3개월)', divisor: 3},
  semi_annual: {label: '반기 지급 (6개월)', divisor: 6},
  annual: {label: '연간 정기 지급 (12개월)', divisor: 12},
  irregular: {label: '일시적·부정기 지급', divisor: null},
};

const CONDITION_LABELS: Record<WageConditionOption, string> = {
  unconditional: '무조건 정기 지급 (소정근로 제공)',
  employed_at_payday: '지급일 재직조건 부가',
  min_workdays: '일정 근무일수 조건 부가',
  performance_guaranteed: '성과급 (최소 보장 지급분)',
  performance_variable: '성과급 (실적·평가 연동 변동분)',
  actual_expense_or_non_work: '실비변상·초과근로수당·복리성 확인 필요',
};

function evaluateOrdinaryWageItem(item: OrdinaryWageItemInput): EvaluatedOrdinaryWageItem {
  const cycleInfo = CYCLE_META[item.cycle];
  const conditionLabel = CONDITION_LABELS[item.condition];
  const monthlyAmount =
    item.amount <= 0
      ? 0
      : cycleInfo.divisor !== null
        ? item.amount / cycleInfo.divisor
        : item.amount;

  if (item.amount <= 0) {
    return {
      id: item.id,
      name: item.name,
      rawAmount: 0,
      monthlyAmount: 0,
      cycleLabel: cycleInfo.label,
      conditionLabel,
      status: 'excluded',
      reason: '금액이 0원이므로 합산하지 않습니다.',
    };
  }

  if (
    item.cycle === 'irregular' ||
    item.isRegularAndUniform === 'no' ||
    item.isForScheduledWork === 'no'
  ) {
    return {
      id: item.id,
      name: item.name,
      rawAmount: item.amount,
      monthlyAmount: 0,
      cycleLabel: cycleInfo.label,
      conditionLabel,
      status: 'excluded',
      reason:
        item.isForScheduledWork === 'no'
          ? '소정근로의 대가가 아닌 항목(연장수당·실비변상 등)으로 판단되어 제외됩니다.'
          : '정기성 또는 일률성이 결여되어 통상임금에서 제외됩니다.',
    };
  }

  if (item.condition === 'performance_variable') {
    return {
      id: item.id,
      name: item.name,
      rawAmount: item.amount,
      monthlyAmount,
      cycleLabel: cycleInfo.label,
      conditionLabel,
      status: 'needs_review',
      reason:
        '근무실적에 연동해 지급액이 달라지는 변동 성과급은 원칙적으로 통상임금에서 제외되나, 최소 보장분이 혼재되어 있다면 보장액만 분리 검토해야 합니다.',
    };
  }

  if (item.condition === 'actual_expense_or_non_work') {
    return {
      id: item.id,
      name: item.name,
      rawAmount: item.amount,
      monthlyAmount,
      cycleLabel: cycleInfo.label,
      conditionLabel,
      status: 'needs_review',
      reason:
        '식대·보조금 등은 명칭과 무관하게 전 직원 정기·일률 지급이면 통상임금에 해당할 수 있으나, 실비변상·현물·복리후생 성격에 따라 달라지므로 취업규칙 확인이 필요합니다.',
    };
  }

  if (
    item.isRegularAndUniform === 'unsure' ||
    item.isForScheduledWork === 'unsure'
  ) {
    return {
      id: item.id,
      name: item.name,
      rawAmount: item.amount,
      monthlyAmount,
      cycleLabel: cycleInfo.label,
      conditionLabel,
      status: 'needs_review',
      reason:
        '소정근로 대가성 또는 정기성·일률성 여부가 불확실해 법적 검토(확인 필요) 항목으로 분류했습니다.',
    };
  }

  if (item.condition === 'employed_at_payday') {
    return {
      id: item.id,
      name: item.name,
      rawAmount: item.amount,
      monthlyAmount,
      cycleLabel: cycleInfo.label,
      conditionLabel,
      status: 'included',
      reason:
        '2024.12.19. 대법원 전원합의체 판결에 따라 재직조건이 부가되었다는 이유만으로 통상임금에서 제외되지 않으며, 소정근로 대가성·정기성·일률성 충족 시 통상임금에 포함됩니다.',
    };
  }

  if (item.condition === 'min_workdays') {
    return {
      id: item.id,
      name: item.name,
      rawAmount: item.amount,
      monthlyAmount,
      cycleLabel: cycleInfo.label,
      conditionLabel,
      status: 'needs_review',
      reason:
        '소정근로일수 이내의 기준일수 충족 조건은 2024.12.19. 전원합의체 판결에 따라 통상임금에 포함되나, 소정근로일수를 초과하는 추가 출근 요건이라면 제외될 수 있어 확인이 필요합니다.',
    };
  }

  if (item.condition === 'performance_guaranteed') {
    return {
      id: item.id,
      name: item.name,
      rawAmount: item.amount,
      monthlyAmount,
      cycleLabel: cycleInfo.label,
      conditionLabel,
      status: 'included',
      reason:
        '근무실적과 무관하게 일정액 이상 최소한 보장되어 정기적·일률적으로 지급되는 부분은 소정근로의 대가로 보아 통상임금에 포함될 수 있습니다.',
    };
  }

  let status: OrdinaryWageItemStatus = 'included';
  return {
    id: item.id,
    name: item.name,
    rawAmount: item.amount,
    monthlyAmount,
    cycleLabel: cycleInfo.label,
    conditionLabel,
    status,
    reason:
      '소정근로의 대가로 정기적·일률적으로 지급되므로 통상임금에 포함됩니다 (1개월 초과 주기는 월 환산액 반영).',
  };
}

export function calculateOrdinaryWage(input: OrdinaryWageInput): OrdinaryWageResult {
  const evaluatedItems = input.items.map(evaluateOrdinaryWageItem);

  const includedMonthlyWage = evaluatedItems
    .filter((i) => i.status === 'included')
    .reduce((acc, i) => acc + i.monthlyAmount, 0);

  const reviewMonthlyWage = evaluatedItems
    .filter((i) => i.status === 'needs_review')
    .reduce((acc, i) => acc + i.monthlyAmount, 0);

  const excludedMonthlyWage = evaluatedItems
    .filter((i) => i.status === 'excluded')
    .reduce((acc, i) => acc + i.monthlyAmount, 0);

  const exactHourlyOrdinaryWage = includedMonthlyWage / input.monthlyHours;
  const hourlyOrdinaryWage = Math.round(exactHourlyOrdinaryWage);
  const dailyOrdinaryWage = Math.round(exactHourlyOrdinaryWage * input.dailyHours);

  const potentialMaxMonthlyWage = includedMonthlyWage + reviewMonthlyWage;
  const potentialMaxHourlyWage = Math.round(potentialMaxMonthlyWage / input.monthlyHours);
  const potentialMaxDailyWage = Math.round(
    (potentialMaxMonthlyWage / input.monthlyHours) * input.dailyHours
  );

  const hasNeedsReviewItems = evaluatedItems.some((i) => i.status === 'needs_review');

  const includedNames = evaluatedItems
    .filter((i) => i.status === 'included' && i.monthlyAmount > 0)
    .map((i) => i.name);

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 항목별 2024.12.19 대법원 기준 검토',
      formula: '소정근로 대가 + 정기성 + 일률성 충족 여부 검토 (재직조건·소정일수 내 출근조건 포함)',
      resultText:
        includedNames.length > 0
          ? `포함 ${includedNames.length}개 (${includedNames.join(', ')})`
          : '포함 항목 없음',
    },
    {
      label: '2단계 · 월 환산 통상임금 합산',
      formula: hasNeedsReviewItems
        ? `확정 포함 합계 ${formatWon(includedMonthlyWage)} (확인 필요 ${formatWon(reviewMonthlyWage)} 별도)`
        : '포함 항목의 1개월 환산 금액 합산',
      resultText: formatWon(includedMonthlyWage),
    },
    {
      label: '3단계 · 시간급 통상임금 계산',
      formula: `월 통상임금 ${formatWon(includedMonthlyWage)} ÷ 월 소정근로시간 ${formatNumber(input.monthlyHours, 2)}시간`,
      resultText: `${formatWon(hourlyOrdinaryWage)} (정확값 ${formatNumber(exactHourlyOrdinaryWage, 2)}원)`,
    },
    {
      label: '4단계 · 1일 통상임금 계산',
      formula: `시간급 ${formatNumber(exactHourlyOrdinaryWage, 2)}원 × 1일 근무시간 ${formatNumber(input.dailyHours, 2)}시간`,
      resultText: formatWon(dailyOrdinaryWage),
    },
  ];

  const notes: string[] = [
    '2024년 12월 19일 대법원 전원합의체(2020다247190) 판결에 따라 종전 "고정성" 요건이 폐기되어, 재직조건이나 소정근로일수 이내의 근무일수 조건이 붙더라도 소정근로 대가성·정기성·일률성을 갖추면 통상임금에 해당합니다.',
    '명칭(식대, 상여금, 직무수당 등)만으로 통상임금 여부를 판단하지 않으며, 실제 지급 목적과 취업규칙·근로계약서상 지급 조건에 따라 달라집니다.',
    '성과급은 근무실적에 연동되는 변동분과 무관하게 최소한으로 보장·지급되는 부분만 통상임금 산입 대상으로 검토해야 합니다.',
    '"확인 필요"로 분류된 항목은 개별 사업장의 구체적 사실관계에 따라 판단이 달라지므로 확정적인 법률 판단으로 해석하지 마시고 노무 전문가 또는 고용노동부(1350) 안내를 함께 확인해 주세요.',
  ];

  return {
    evaluatedItems,
    includedMonthlyWage: Math.round(includedMonthlyWage),
    reviewMonthlyWage: Math.round(reviewMonthlyWage),
    excludedMonthlyWage: Math.round(excludedMonthlyWage),
    monthlyHours: input.monthlyHours,
    dailyHours: input.dailyHours,
    weeklyWorkDays: input.weeklyWorkDays,
    exactHourlyOrdinaryWage,
    hourlyOrdinaryWage,
    dailyOrdinaryWage,
    potentialMaxMonthlyWage: Math.round(potentialMaxMonthlyWage),
    potentialMaxHourlyWage,
    potentialMaxDailyWage,
    hasNeedsReviewItems,
    steps,
    notes,
  };
}

/**
 * 8. 해고예고수당 계산기 (근로기준법 제26조)
 */
const EXCEPTION_LABELS: Record<DismissalExceptionOption, string> = {
  none: '적용 제외 사유 해당 없음',
  under_3_months: '계속근로기간 3개월 미만',
  force_majeure: '천재·사변 등 부득이한 사업 계속 불가 사유',
  worker_fault: '근로자 고의의 막대한 사업 지장·재산상 손해',
  unsure: '적용 제외 사유 해당 여부 확인 필요',
};

export function calculateDismissalAllowance(
  input: DismissalAllowanceInput
): DismissalAllowanceResult {
  const startParts = parseIsoDateParts(input.startDate);
  const noticeParts = parseIsoDateParts(input.noticeDate);
  const dismissalParts = parseIsoDateParts(input.dismissalDate);

  if (!startParts || !noticeParts || !dismissalParts) {
    throw new Error('유효한 입사일, 해고 통보일, 실제 해고일을 모두 입력해 주세요.');
  }

  const startMs = toUtcMs(startParts);
  const noticeMs = toUtcMs(noticeParts);
  const dismissalMs = toUtcMs(dismissalParts);

  if (dismissalMs <= startMs) {
    throw new Error('실제 해고일은 입사일보다 이후 날짜여야 합니다.');
  }
  if (noticeMs > dismissalMs) {
    throw new Error('해고 통보일은 실제 해고일과 같거나 그 이전 날짜여야 합니다.');
  }

  const serviceDuration = calculateServiceDuration(startParts, dismissalParts);
  const threeMonthsMarkMs = toUtcMs(addMonthsClamped(startParts, 3));
  const isUnderThreeMonths = dismissalMs < threeMonthsMarkMs;

  const noticeDays = Math.max(0, Math.round((dismissalMs - noticeMs) / MS_PER_DAY));
  const isNotice30DaysMet = noticeDays >= 30;

  const exactDailyWage =
    input.wageInputMode === 'daily'
      ? input.wageAmount
      : input.wageAmount * input.dailyHours;
  const dailyWage = Math.round(exactDailyWage);
  const reference30DaysAllowance = Math.round(exactDailyWage * 30);

  let statusCategory: DismissalAllowanceResult['statusCategory'] = 'payable';
  let statusTitle = '';
  let statusSummary = '';
  let estimatedAllowance: number | null = null;

  if (input.terminationType === 'voluntary') {
    statusCategory = 'voluntary_quit';
    estimatedAllowance = 0;
    statusTitle = '자진퇴사·합의 퇴직은 해고예고수당 적용 대상이 아닙니다';
    statusSummary =
      '근로기준법 제26조 해고예고수당은 사용자가 일방적으로 근로관계를 종료하는 "해고"에 적용됩니다. 자진퇴사나 진정한 합의에 의한 권고사직은 원칙적으로 대상에 해당하지 않습니다.';
  } else if (isUnderThreeMonths || input.exceptionReason === 'under_3_months') {
    statusCategory = 'under_3_months';
    estimatedAllowance = null;
    statusTitle = '계속근로기간 3개월 미만 · 해고예고 적용 제외 여부 확인 필요';
    statusSummary =
      '근로기준법 제26조 제1호에 따라 계속 근로한 기간이 3개월 미만인 근로자는 법정 해고예고 적용 제외 대상에 해당합니다. 다만 입사일·해고일 기준과 실제 수습·갱신 계약 여부에 따라 달라질 수 있어 수당을 자동 확정하지 않고 참고 금액(30일분)만 함께 표시합니다.';
  } else if (input.exceptionReason !== 'none') {
    statusCategory = 'exception_review';
    estimatedAllowance = null;
    statusTitle = `법정 적용 제외 사유(${EXCEPTION_LABELS[input.exceptionReason]}) 검토 필요`;
    statusSummary =
      '근로기준법 제26조 단서의 예외 사유는 사용자가 객관적 근거를 갖춰야 인정되며 다툼의 여지가 있을 수 있어, 수당 지급 여부를 자동 확정하지 않고 법정 30일분 기준 금액을 참고용으로 안내합니다.';
  } else if (isNotice30DaysMet) {
    statusCategory = 'notice_met';
    estimatedAllowance = 0;
    statusTitle = `30일 전 해고예고 요건 충족 (예고기간 ${noticeDays}일)`;
    statusSummary =
      '해고일로부터 적어도 30일 전에 예고가 이루어졌으므로 법정 해고예고수당 지급 대상에 해당하지 않습니다. 다만 예고와 별개로 해고의 정당한 사유 여부는 부당해고 구제 판단 대상이 될 수 있습니다.';
  } else {
    statusCategory = 'payable';
    estimatedAllowance = reference30DaysAllowance;
    statusTitle = `30일 미만 예고 (${noticeDays}일 전 통보) · 30일분 이상 해고예고수당 대상`;
    statusSummary =
      '근로기준법 제26조에 따라 30일 전에 예고하지 않은 해고는 미달 일수와 무관하게 비례 감액 없이 30일분 이상의 통상임금을 해고예고수당으로 지급해야 합니다.';
  }

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 계속근로기간 및 3개월 이상 여부 확인',
      formula: `${input.startDate} ~ ${input.dismissalDate}`,
      resultText: `${serviceDuration.formattedLabel} (${
        isUnderThreeMonths ? '3개월 미만' : '3개월 이상'
      })`,
    },
    {
      label: '2단계 · 해고예고 기간 계산',
      formula: `통보일 ${input.noticeDate} ~ 실제 해고일 ${input.dismissalDate}`,
      resultText: `${noticeDays}일 (${isNotice30DaysMet ? '30일 이상 충족' : '30일 미만'})`,
    },
    {
      label: '3단계 · 적용 제외 사유 및 퇴직 구분 확인',
      formula:
        input.terminationType === 'voluntary'
          ? '자진퇴사(합의 퇴직) 선택'
          : EXCEPTION_LABELS[input.exceptionReason],
      resultText: statusCategory === 'payable' ? '일반 해고 · 예외 없음' : '예외/확인 필요',
    },
    {
      label: '4단계 · 30일분 통상임금 산출 (근로기준법 제26조)',
      formula: `1일 통상임금 ${formatNumber(exactDailyWage, 2)}원 × 30일`,
      resultText: formatWon(reference30DaysAllowance),
    },
  ];

  const notes: string[] = [
    '근로기준법 제26조 해고예고수당은 30일 전에 예고하지 않고 해고한 경우 부족한 일수만 계산하는 것이 아니라 30일분 이상의 통상임금 전액을 지급하는 것이 원칙입니다.',
    '해고예고수당 지급 여부와 부당해고(근로기준법 제23조·제28조) 구제 문제는 별개입니다. 해고예고수당을 받았더라도 정당한 사유 없는 해고라면 노동위원회 부당해고 구제신청(상시 5인 이상)이 가능하며, 반대로 30일 전 예고했어도 정당한 사유가 없으면 부당해고가 될 수 있습니다.',
    '자진퇴사(사직서 제출)나 진정한 합의에 의한 권고사직은 해고가 아니므로 해고예고수당이 발생하지 않으나, 사실상 사직 강요가 있었던 경우에는 해고 여부에 대한 별도 판단이 필요합니다.',
    '계속근로기간 3개월 미만, 천재·사변 등 부득이한 사유, 근로자의 고의에 의한 막대한 사업 지장·재산상 손해 등 법정 예외 해당 여부는 사실관계 입증에 따라 달라질 수 있으므로 고용노동부(1350) 상담을 함께 확인하세요.',
  ];

  return {
    startDate: input.startDate,
    noticeDate: input.noticeDate,
    dismissalDate: input.dismissalDate,
    terminationType: input.terminationType,
    serviceDuration,
    isUnderThreeMonths,
    noticeDays,
    isNotice30DaysMet,
    exceptionReason: input.exceptionReason,
    exactDailyWage,
    dailyWage,
    reference30DaysAllowance,
    estimatedAllowance,
    statusCategory,
    statusTitle,
    statusSummary,
    steps,
    notes,
  };
}
