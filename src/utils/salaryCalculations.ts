import type {
  HourlyInput,
  HourlyResult,
  OvertimeInput,
  OvertimeResult,
  WeeklyAllowanceInput,
  WeeklyAllowanceResult,
} from '../types/calculator';
import {formatNumber, formatWon} from './formatters';

const WEEKS_PER_MONTH = 365 / 7 / 12; // 약 4.3452주

/**
 * 주 근무시간 기준 권장 월 환산 근로시간(주휴시간 포함) 계산
 * 주 15시간 이상: (주 소정근로시간 + 주휴시간) × (365 / 7 / 12) 반올림
 * 주 15시간 미만: 주 소정근로시간 × (365 / 7 / 12) 반올림
 */
export function getSuggestedMonthlyHours(weeklyHours: number): number {
  if (!Number.isFinite(weeklyHours) || weeklyHours <= 0) return 209;
  const weeklyHolidayHours =
    weeklyHours >= 40 ? 8 : weeklyHours >= 15 ? (weeklyHours / 40) * 8 : 0;
  return Math.round((weeklyHours + weeklyHolidayHours) * WEEKS_PER_MONTH);
}

/**
 * 1. 월급 시급 환산 계산기
 */
export function calculateHourlyFromMonthly(input: HourlyInput): HourlyResult {
  const {monthlySalary, weeklyHours, dailyHours, monthlyConversionHours} = input;

  const exactHourlyWage = monthlySalary / monthlyConversionHours;
  const hourlyWage = Math.round(exactHourlyWage);
  const dailyPay = Math.round(exactHourlyWage * dailyHours);
  const weeklyPay = Math.round(exactHourlyWage * weeklyHours);
  const suggestedMonthlyHours = getSuggestedMonthlyHours(weeklyHours);

  const steps = [
    {
      label: '1단계 · 입력된 월급과 월 환산 근로시간 확인',
      formula: `월급 ${formatWon(monthlySalary)} ÷ 월 환산 근로시간 ${formatNumber(monthlyConversionHours, 2)}시간`,
      resultText: `시간당 약 ${formatNumber(exactHourlyWage, 2)}원`,
    },
    {
      label: '2단계 · 시간당 환산 금액(시급) 원 단위 반올림',
      formula: `소수점 첫째 자리에서 반올림 적용`,
      resultText: formatWon(hourlyWage),
    },
    {
      label: '3단계 · 하루 및 주간 근무시간 환산 급여',
      formula: `하루(${formatNumber(dailyHours, 2)}시간) · 주(${formatNumber(weeklyHours, 2)}시간) 기준 환산`,
      resultText: `하루 ${formatWon(dailyPay)} / 주간 ${formatWon(weeklyPay)}`,
    },
  ];

  const notes: string[] = [
    '주 40시간 근무(1일 8시간, 주 5일) 기준의 통상 월 환산 근로시간은 주휴시간(주 8시간)을 포함해 약 209시간입니다.',
    '세전 월급을 입력하면 세전 시급이 계산되며, 식대 등 비과세 수당이 통상임금에 포함되는지는 회사의 급여 규정에 따라 달라질 수 있습니다.',
  ];

  if (Math.abs(suggestedMonthlyHours - monthlyConversionHours) >= 2) {
    notes.unshift(
      `참고: 입력하신 주 ${formatNumber(weeklyHours, 2)}시간 근무 기준의 권장 월 환산 근로시간(주휴 포함)은 약 ${formatNumber(suggestedMonthlyHours)}시간입니다. 필요 시 월 환산 근로시간을 직접 수정해 비교해 보세요.`
    );
  }

  return {
    monthlySalary,
    weeklyHours,
    dailyHours,
    monthlyConversionHours,
    exactHourlyWage,
    hourlyWage,
    dailyPay,
    weeklyPay,
    suggestedMonthlyHours,
    steps,
    notes,
  };
}

/**
 * 2. 주휴수당 계산기
 */
export function calculateWeeklyAllowance(
  input: WeeklyAllowanceInput
): WeeklyAllowanceResult {
  const {hourlyWage, weeklyScheduledHours, weeklyWorkDays, dailyScheduledHours} = input;

  const isEligible = weeklyScheduledHours >= 15;
  const weeklyHolidayHours = !isEligible
    ? 0
    : weeklyScheduledHours >= 40
      ? 8
      : Number(((weeklyScheduledHours / 40) * 8).toFixed(2));

  const weeklyAllowance = isEligible ? Math.round(hourlyWage * weeklyHolidayHours) : 0;
  const monthlyEstimatedAllowance = Math.round(weeklyAllowance * 4.345);
  const weeklyRegularPay = Math.round(hourlyWage * weeklyScheduledHours);
  const weeklyTotalWithAllowance = weeklyRegularPay + weeklyAllowance;

  const steps = isEligible
    ? [
        {
          label: '1단계 · 법정 요건(주 15시간 이상) 확인',
          formula: `주 소정근로시간 ${formatNumber(weeklyScheduledHours, 2)}시간 ≥ 15시간`,
          resultText: '요건 충족',
        },
        {
          label: '2단계 · 1주 유급 주휴시간 산정',
          formula:
            weeklyScheduledHours >= 40
              ? '주 40시간 이상 근무 시 법정 상한 8시간 적용'
              : `(${formatNumber(weeklyScheduledHours, 2)}시간 ÷ 40시간) × 8시간`,
          resultText: `${formatNumber(weeklyHolidayHours, 2)}시간`,
        },
        {
          label: '3단계 · 예상 주휴수당 계산',
          formula: `시급 ${formatWon(hourlyWage)} × 주휴시간 ${formatNumber(weeklyHolidayHours, 2)}시간`,
          resultText: formatWon(weeklyAllowance),
        },
        {
          label: '4단계 · 주간 총 예상 급여(근로급여 + 주휴수당)',
          formula: `${formatWon(weeklyRegularPay)} + ${formatWon(weeklyAllowance)}`,
          resultText: formatWon(weeklyTotalWithAllowance),
        },
      ]
    : [
        {
          label: '1단계 · 법정 요건(주 15시간 이상) 확인',
          formula: `주 소정근로시간 ${formatNumber(weeklyScheduledHours, 2)}시간 < 15시간`,
          resultText: '법정 지급 대상 아님',
        },
        {
          label: '2단계 · 예상 주휴수당 계산',
          formula: '1주 소정근로시간이 15시간 미만인 경우 주휴수당이 발생하지 않음',
          resultText: '0원',
        },
      ];

  const notes: string[] = [
    '근로기준법상 주휴수당은 1주 소정근로시간이 15시간 이상이고, 정해진 소정근로일을 개근한 경우에 발생합니다.',
    '단시간 근로자(주 15시간 이상~40시간 미만)는 40시간 대비 근무시간 비율에 따라 주휴시간이 비례 계산됩니다.',
    '실제 지급 여부는 결근 여부, 4주 평균 근로시간, 월급제 포함 여부, 근로계약 형태 등에 따라 달라질 수 있습니다.',
  ];

  const multipliedWeeklyHours = Number((weeklyWorkDays * dailyScheduledHours).toFixed(2));
  if (Math.abs(multipliedWeeklyHours - weeklyScheduledHours) >= 0.1) {
    notes.unshift(
      `참고: 입력하신 주 근무일수(${formatNumber(weeklyWorkDays)}일) × 하루 소정근로시간(${formatNumber(dailyScheduledHours, 2)}시간)은 ${formatNumber(multipliedWeeklyHours, 2)}시간입니다. 이번 계산은 주 소정근로시간(${formatNumber(weeklyScheduledHours, 2)}시간) 기준으로 처리되었습니다.`
    );
  }

  return {
    hourlyWage,
    weeklyScheduledHours,
    weeklyWorkDays,
    dailyScheduledHours,
    isEligible,
    weeklyHolidayHours,
    weeklyAllowance,
    monthlyEstimatedAllowance,
    weeklyRegularPay,
    weeklyTotalWithAllowance,
    steps,
    notes,
  };
}

/**
 * 3. 연장근로수당 계산기
 */
export function calculateOvertimePay(input: OvertimeInput): OvertimeResult {
  const {hourlyWage, overtimeHours, companySize} = input;

  const basePay = Math.round(hourlyWage * overtimeHours);
  const addedPay = Math.round(hourlyWage * overtimeHours * 0.5);
  const premiumPay = Math.round(hourlyWage * overtimeHours * 1.5);

  if (companySize === '5_or_more') {
    return {
      hourlyWage,
      overtimeHours,
      companySize,
      basePay,
      addedPay,
      premiumPay,
      appliedPay: premiumPay,
      multiplierLabel: '1.5배 (통상시급 + 50% 가산)',
      statusSummary: '상시근로자 5인 이상 사업장 기준 · 법정 가산수당 적용',
      needsConfirmation: false,
      steps: [
        {
          label: '1단계 · 기본 연장근로 대가 계산 (1.0배)',
          formula: `시급 ${formatWon(hourlyWage)} × 연장근로 ${formatNumber(overtimeHours, 2)}시간`,
          resultText: formatWon(basePay),
        },
        {
          label: '2단계 · 법정 가산수당 계산 (0.5배 추가)',
          formula: `${formatWon(basePay)} × 50% (근로기준법 제56조)`,
          resultText: formatWon(addedPay),
        },
        {
          label: '3단계 · 총 예상 연장근로수당 (1.5배)',
          formula: `${formatWon(basePay)} + ${formatWon(addedPay)}`,
          resultText: formatWon(premiumPay),
        },
      ],
      notes: [
        '상시근로자 5인 이상 사업장은 법정근로시간(1일 8시간·1주 40시간)을 초과한 연장근로에 대해 통상임금의 50%를 가산하여 지급해야 합니다.',
        '야간근로(22:00~06:00) 또는 휴일근로가 중복되는 경우 추가 가산수당이 발생할 수 있습니다.',
      ],
    };
  }

  if (companySize === 'under_5') {
    return {
      hourlyWage,
      overtimeHours,
      companySize,
      basePay,
      addedPay,
      premiumPay,
      appliedPay: basePay,
      multiplierLabel: '1.0배 (법정 가산수당 미적용)',
      statusSummary: '상시근로자 5인 미만 사업장 기준 · 기본 시급(1.0배) 적용',
      needsConfirmation: false,
      steps: [
        {
          label: '1단계 · 사업장 규모에 따른 가산 적용 여부 확인',
          formula: '상시근로자 5인 미만 사업장은 근로기준법 제56조(연장근로 가산수당) 적용 제외',
          resultText: '가산 0% (1.0배)',
        },
        {
          label: '2단계 · 예상 연장근로수당 계산',
          formula: `시급 ${formatWon(hourlyWage)} × 연장근로 ${formatNumber(overtimeHours, 2)}시간 × 1.0`,
          resultText: formatWon(basePay),
        },
      ],
      notes: [
        '상시근로자 5인 미만 사업장은 법정 가산수당(50%) 의무는 없으나, 실제 근로한 연장시간에 대한 기본 임금(1.0배)은 지급되어야 합니다.',
        '근로계약서나 취업규칙에 가산수당 지급 약정이 별도로 있다면 회사 규정이 우선 적용될 수 있습니다.',
      ],
    };
  }

  return {
    hourlyWage,
    overtimeHours,
    companySize,
    basePay,
    addedPay,
    premiumPay,
    appliedPay: null,
    multiplierLabel: '1.0배 ~ 1.5배 (사업장 규모 확인 필요)',
    statusSummary: '가산수당 적용 여부가 불확실하므로 사업장 상시근로자 수 확인이 필요합니다',
    needsConfirmation: true,
    steps: [
      {
        label: '1단계 · 기본 연장근로 금액 산출 (5인 미만 기준 1.0배)',
        formula: `시급 ${formatWon(hourlyWage)} × ${formatNumber(overtimeHours, 2)}시간 × 1.0`,
        resultText: formatWon(basePay),
      },
      {
        label: '2단계 · 가산 적용 시 추가 금액 산출 (5인 이상 기준 +0.5배)',
        formula: `시급 ${formatWon(hourlyWage)} × ${formatNumber(overtimeHours, 2)}시간 × 0.5`,
        resultText: `+${formatWon(addedPay)}`,
      },
      {
        label: '3단계 · 예상 수당 범위 확인',
        formula: '5인 미만(1.0배) ~ 5인 이상(1.5배) 비교',
        resultText: `${formatWon(basePay)} ~ ${formatWon(premiumPay)}`,
      },
    ],
    notes: [
      '가산수당 적용 여부가 불확실하므로, 사내 인사·노무 담당자 또는 근로계약서를 통해 상시근로자 수(5인 이상 여부) 확인이 필요합니다.',
      '상시근로자 수는 정규직뿐 아니라 기간제, 단시간(아르바이트) 근로자 등을 포함해 법정 산정 기준에 따라 판단합니다.',
      '포괄임금제 계약인 경우 월급에 일정 시간의 연장근로수당이 이미 포함되어 있을 수 있으니 계약서를 함께 확인해 주세요.',
    ],
  };
}
