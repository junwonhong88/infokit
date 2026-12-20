import {
  KEPCO_RESIDENTIAL_TARIFF_2026,
  KOREAN_STATUTORY_HOLIDAYS,
  LABOR_DAY_DATES,
  UNIT_CATEGORY_META,
} from '../config/lifeUtilityRates';
import type {CalculationStep} from '../types/calculator';
import type {
  BusinessDaysInput,
  BusinessDaysResult,
  CharacterCounterResult,
  DateCalcInput,
  DateCalcResult,
  DiscountCalcInput,
  DiscountCalcResult,
  ElectricityBillInput,
  ElectricityBillResult,
  FuelCostInput,
  FuelCostResult,
  PercentCalcInput,
  PercentCalcResult,
  UnitCategory,
  UnitConverterInput,
  UnitConverterResult,
} from '../types/lifeUtilityCalculators';
import {formatNumber, formatWon} from './formatters';

const WEEKDAYS_KO = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

function parseUtcDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatUtcDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysUtc(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/** 1. 퍼센트·증감률 계산기 */
export function calculatePercent(input: PercentCalcInput): PercentCalcResult {
  const {mode, valueA, valueB, adjustDirection = 'increase'} = input;
  const steps: CalculationStep[] = [];
  let primaryLabel = '';
  let primaryValue = '';
  let primarySubText = '';
  let numericOutput = 0;
  let differenceAmount: number | undefined;

  if (mode === 'percent_of') {
    numericOutput = valueA * (valueB / 100);
    primaryLabel = `${formatNumber(valueA, 2)}의 ${formatNumber(valueB, 2)}%`;
    primaryValue = formatNumber(numericOutput, 2);
    primarySubText = `기준값 ${formatNumber(valueA, 2)}에 비율 ${formatNumber(valueB, 2)}%를 적용한 값입니다.`;
    steps.push({
      label: '퍼센트 값 계산',
      formula: `${formatNumber(valueA, 2)} × (${formatNumber(valueB, 2)} ÷ 100)`,
      resultText: primaryValue,
    });
  } else if (mode === 'what_percent') {
    numericOutput = valueB !== 0 ? (valueA / valueB) * 100 : 0;
    primaryLabel = '비율 (%)';
    primaryValue = `${formatNumber(numericOutput, 2)}%`;
    primarySubText = `${formatNumber(valueA, 2)}는 전체 ${formatNumber(valueB, 2)}의 ${formatNumber(numericOutput, 2)}%입니다.`;
    steps.push({
      label: '전체 대비 비중 계산',
      formula: `(${formatNumber(valueA, 2)} ÷ ${formatNumber(valueB, 2)}) × 100`,
      resultText: primaryValue,
    });
  } else if (mode === 'change_rate') {
    differenceAmount = valueB - valueA;
    numericOutput = valueA !== 0 ? (differenceAmount / valueA) * 100 : 0;
    const sign = numericOutput > 0 ? '+' : '';
    primaryLabel = '변화 증감률 (%)';
    primaryValue = `${sign}${formatNumber(numericOutput, 2)}%`;
    primarySubText = `${formatNumber(valueA, 2)} → ${formatNumber(valueB, 2)} (${
      differenceAmount >= 0 ? `+${formatNumber(differenceAmount, 2)}` : formatNumber(differenceAmount, 2)
    })`;
    steps.push(
      {
        label: '1단계 · 절대 변화량',
        formula: `${formatNumber(valueB, 2)} - ${formatNumber(valueA, 2)}`,
        resultText: formatNumber(differenceAmount, 2),
      },
      {
        label: '2단계 · 증감률(%)',
        formula: `(${formatNumber(differenceAmount, 2)} ÷ ${formatNumber(valueA, 2)}) × 100`,
        resultText: primaryValue,
      }
    );
  } else {
    const factor = adjustDirection === 'increase' ? 1 + valueB / 100 : 1 - valueB / 100;
    numericOutput = valueA * factor;
    differenceAmount = numericOutput - valueA;
    primaryLabel = adjustDirection === 'increase' ? `${formatNumber(valueB, 2)}% 증가 후 값` : `${formatNumber(valueB, 2)}% 감소 후 값`;
    primaryValue = formatNumber(numericOutput, 2);
    primarySubText = `증감 차이: ${
      differenceAmount >= 0 ? `+${formatNumber(differenceAmount, 2)}` : formatNumber(differenceAmount, 2)
    }`;
    steps.push({
      label: '증감 적용 결과',
      formula: `${formatNumber(valueA, 2)} × (1 ${adjustDirection === 'increase' ? '+' : '-'} ${formatNumber(valueB, 2)}%)`,
      resultText: primaryValue,
    });
  }

  return {
    mode,
    primaryLabel,
    primaryValue,
    primarySubText,
    numericOutput,
    differenceAmount,
    steps,
    notes: [
      '소수점 결과가 긴 경우 가독성을 위해 소수 둘째 자리까지 반올림해 표시했습니다.',
      '할인 금액과 추가 쿠폰 적용이 필요한 경우에는 할인율·최종가격 계산기를 함께 활용하세요.',
    ],
  };
}

/** 2. 할인율·최종가격 계산기 */
export function calculateDiscount(input: DiscountCalcInput): DiscountCalcResult {
  const originalPrice = Math.max(0, input.originalPrice);
  const steps: CalculationStep[] = [];

  if (input.mode === 'rate_to_price') {
    const firstRate = Math.max(0, Math.min(100, input.discountPercent));
    const extraRate = Math.max(0, Math.min(100, input.extraCouponPercent));

    const firstDiscountAmount = Math.round(originalPrice * (firstRate / 100));
    const afterFirst = originalPrice - firstDiscountAmount;
    const extraDiscountAmount = Math.round(afterFirst * (extraRate / 100));
    const finalPrice = Math.max(0, afterFirst - extraDiscountAmount);
    const totalSavedAmount = originalPrice - finalPrice;
    const effectiveDiscountPercent =
      originalPrice > 0 ? Number(((totalSavedAmount / originalPrice) * 100).toFixed(2)) : 0;

    steps.push({
      label: '1단계 · 기본 할인 적용',
      formula: `${formatWon(originalPrice)} × (1 - ${formatNumber(firstRate, 2)}%)`,
      resultText: `${formatWon(afterFirst)} (-${formatWon(firstDiscountAmount)})`,
    });
    if (extraRate > 0) {
      steps.push({
        label: '2단계 · 추가 중복 쿠폰 할인 적용',
        formula: `${formatWon(afterFirst)} × (1 - ${formatNumber(extraRate, 2)}%)`,
        resultText: `${formatWon(finalPrice)} (-${formatWon(extraDiscountAmount)})`,
      });
    }
    steps.push({
      label: extraRate > 0 ? '3단계 · 체감 총 할인율' : '2단계 · 총 절약 금액',
      formula: `총 할인 ${formatWon(totalSavedAmount)} ÷ 정가 ${formatWon(originalPrice)}`,
      resultText: `${formatNumber(effectiveDiscountPercent, 2)}% 할인`,
    });

    return {
      mode: input.mode,
      originalPrice,
      finalPrice,
      totalSavedAmount,
      effectiveDiscountPercent,
      firstDiscountAmount,
      extraDiscountAmount,
      steps,
      notes: [
        '중복 쿠폰 할인은 1차 할인가에 추가 할인율을 곱하는 실제 쇼핑몰 표준 방식(순차 적용)으로 계산했습니다.',
        '판매처의 원·10원 단위 절사 기준에 따라 실제 결제 금액과 1~9원 차이가 날 수 있습니다.',
      ],
    };
  }

  const salePrice = Math.max(0, input.salePrice);
  const totalSavedAmount = originalPrice - salePrice;
  const effectiveDiscountPercent =
    originalPrice > 0 ? Number(((totalSavedAmount / originalPrice) * 100).toFixed(2)) : 0;

  steps.push(
    {
      label: '1단계 · 할인 금액',
      formula: `${formatWon(originalPrice)} - ${formatWon(salePrice)}`,
      resultText: formatWon(totalSavedAmount),
    },
    {
      label: '2단계 · 실제 할인율(%)',
      formula: `(${formatWon(totalSavedAmount)} ÷ ${formatWon(originalPrice)}) × 100`,
      resultText: `${formatNumber(effectiveDiscountPercent, 2)}%`,
    }
  );

  return {
    mode: input.mode,
    originalPrice,
    finalPrice: salePrice,
    totalSavedAmount,
    effectiveDiscountPercent,
    firstDiscountAmount: totalSavedAmount,
    extraDiscountAmount: 0,
    steps,
    notes: [
      '정가 대비 실제 판매가가 높다면 음수(-) 할인율로 표시되어 가격 인상폭을 확인할 수 있습니다.',
    ],
  };
}

/** 3. 날짜 차이·디데이 계산기 */
export function calculateDateDiffOrAdd(input: DateCalcInput): DateCalcResult {
  const base = parseUtcDate(input.baseDate);
  const msPerDay = 86_400_000;

  if (input.mode === 'diff_days') {
    const target = parseUtcDate(input.targetDate);
    const rawDiff = Math.round((target.getTime() - base.getTime()) / msPerDay);
    const absDiff = Math.abs(rawDiff);
    const totalDays = input.includeStartDay ? absDiff + 1 : absDiff;
    const weeks = Math.floor(totalDays / 7);
    const remDays = totalDays % 7;
    const approxMonths = Number((totalDays / 30.4375).toFixed(1));

    let ddayBadgeLabel = 'D-Day (당일)';
    if (rawDiff > 0) {
      ddayBadgeLabel = `D-${rawDiff}`;
    } else if (rawDiff < 0) {
      ddayBadgeLabel = `D+${Math.abs(rawDiff)}`;
    }

    const anniversaries = [100, 200, 300, 365, 500, 1000].map((n) => {
      const offset = input.includeStartDay ? n - 1 : n;
      const d = addDaysUtc(base, offset);
      return {
        label: n === 365 ? '1년 (365일)' : `${n}일`,
        date: formatUtcDate(d),
        dayOfWeek: WEEKDAYS_KO[d.getUTCDay()],
      };
    });

    return {
      mode: 'diff_days',
      baseDate: input.baseDate,
      resolvedDate: input.targetDate,
      dayOfWeekLabel: WEEKDAYS_KO[target.getUTCDay()],
      totalDays,
      weeksAndDaysLabel: `${weeks}주 ${remDays}일`,
      approxMonthsLabel: `약 ${approxMonths}개월`,
      ddayBadgeLabel,
      anniversaries,
      steps: [
        {
          label: '1단계 · 순수 일수 차이',
          formula: `${input.targetDate} - ${input.baseDate}`,
          resultText: `${absDiff}일 (${ddayBadgeLabel})`,
        },
        {
          label: '2단계 · 초일 포함 여부 반영',
          formula: input.includeStartDay ? `${absDiff}일 + 1일 (초일 포함)` : `${absDiff}일 (초일 미포함)`,
          resultText: `총 ${totalDays}일 (${weeks}주 ${remDays}일)`,
        },
      ],
      notes: [
        '기념일(100일·1주년 등)이나 복무·계약 기간을 첫날부터 "1일"로 셀 때는 초일 포함 옵션을 선택하세요.',
        'D-Day 표기는 목표일이 기준일보다 미래이면 D-N, 과거이면 D+N으로 표시합니다.',
      ],
    };
  }

  const signedOffset =
    input.offsetDirection === 'before'
      ? -Math.abs(Math.round(input.offsetDays))
      : Math.abs(Math.round(input.offsetDays));
  const adjustedOffset =
    input.includeStartDay && signedOffset !== 0
      ? signedOffset > 0
        ? signedOffset - 1
        : signedOffset + 1
      : signedOffset;
  const resolved = addDaysUtc(base, adjustedOffset);
  const resolvedStr = formatUtcDate(resolved);
  const dow = WEEKDAYS_KO[resolved.getUTCDay()];

  const anniversaries = [100, 200, 300, 365, 500, 1000].map((n) => {
    const off = input.includeStartDay ? n - 1 : n;
    const d = addDaysUtc(base, off);
    return {
      label: n === 365 ? '1년 (365일)' : `${n}일`,
      date: formatUtcDate(d),
      dayOfWeek: WEEKDAYS_KO[d.getUTCDay()],
    };
  });

  return {
    mode: 'add_days',
    baseDate: input.baseDate,
    resolvedDate: resolvedStr,
    dayOfWeekLabel: dow,
    totalDays: Math.abs(Math.round(input.offsetDays)),
    weeksAndDaysLabel: `${Math.floor(Math.abs(input.offsetDays) / 7)}주 ${Math.abs(input.offsetDays) % 7}일`,
    approxMonthsLabel: `약 ${(Math.abs(input.offsetDays) / 30.4375).toFixed(1)}개월`,
    ddayBadgeLabel: input.offsetDirection === 'before' ? `${input.offsetDays}일 전` : `${input.offsetDays}일 후`,
    anniversaries,
    steps: [
      {
        label: '기준일 날짜 가감 계산',
        formula: `${input.baseDate} ${input.offsetDirection === 'before' ? '-' : '+'} ${Math.abs(adjustedOffset)}일`,
        resultText: `${resolvedStr} (${dow})`,
      },
    ],
    notes: [
      '주말과 법정공휴일을 제외한 실제 근무일·영업일을 구하려면 근무일·영업일 계산기를 이용해 주세요.',
    ],
  };
}

/** 4. 근무일·영업일 계산기 */
export function calculateBusinessDays(input: BusinessDaysInput): BusinessDaysResult {
  const customSet = new Set(input.customHolidayDates);
  const matchedHolidays: Array<{date: string; name: string}> = [];
  const matchedSet = new Set<string>();
  let unsupportedYearsWarning = false;

  const inspectDay = (d: Date) => {
    const dateStr = formatUtcDate(d);
    const year = d.getUTCFullYear();
    if (year < 2025 || year > 2026) {
      unsupportedYearsWarning = true;
    }
    const dayOfWeek = d.getUTCDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    let holidayName: string | undefined;
    if (input.excludeStatutoryHolidays && KOREAN_STATUTORY_HOLIDAYS[dateStr]) {
      holidayName = KOREAN_STATUTORY_HOLIDAYS[dateStr];
    } else if (input.includeLaborDay && LABOR_DAY_DATES[dateStr]) {
      holidayName = LABOR_DAY_DATES[dateStr];
    } else if (customSet.has(dateStr)) {
      holidayName = '사용자 지정 휴무일';
    }

    const weekendExcluded = input.excludeWeekends && isWeekend;
    const holidayExcluded = Boolean(holidayName) && !weekendExcluded;

    if (holidayName && !matchedSet.has(dateStr)) {
      matchedSet.add(dateStr);
      matchedHolidays.push({date: dateStr, name: holidayName});
    }

    return {
      isBusinessDay: !weekendExcluded && !holidayExcluded,
      weekendExcluded,
      holidayExcluded,
    };
  };

  if (input.mode === 'count_between') {
    const rawStart = parseUtcDate(input.startDate);
    const rawEnd = parseUtcDate(input.endDate);
    const start = rawStart <= rawEnd ? rawStart : rawEnd;
    const end = rawStart <= rawEnd ? rawEnd : rawStart;

    let cursor = input.includeStartDate ? start : addDaysUtc(start, 1);
    let totalCalendarDays = 0;
    let businessDaysCount = 0;
    let weekendDaysExcluded = 0;
    let holidayDaysExcluded = 0;

    while (cursor <= end) {
      totalCalendarDays++;
      const status = inspectDay(cursor);
      if (status.isBusinessDay) {
        businessDaysCount++;
      } else if (status.weekendExcluded) {
        weekendDaysExcluded++;
      } else if (status.holidayExcluded) {
        holidayDaysExcluded++;
      }
      cursor = addDaysUtc(cursor, 1);
    }

    return {
      mode: 'count_between',
      startDate: formatUtcDate(start),
      resolvedEndDate: formatUtcDate(end),
      totalCalendarDays,
      businessDaysCount,
      weekendDaysExcluded,
      holidayDaysExcluded,
      matchedHolidays,
      unsupportedYearsWarning,
      steps: [
        {
          label: '1단계 · 전체 달력 일수',
          formula: `${formatUtcDate(start)} ~ ${formatUtcDate(end)} (${input.includeStartDate ? '시작일 포함' : '시작일 제외'})`,
          resultText: `총 ${totalCalendarDays}일`,
        },
        {
          label: '2단계 · 주말 및 공휴일 차감',
          formula: `주말 ${weekendDaysExcluded}일 + 평일 공휴·휴무 ${holidayDaysExcluded}일 제외`,
          resultText: `실제 영업일 ${businessDaysCount}일`,
        },
      ],
      notes: [
        '대한민국 2025년·2026년 관공서 법정공휴일(임시·대체공휴일 포함)이 내장되어 있으며, 근로자의 날(5/1) 포함 여부는 선택할 수 있습니다.',
        unsupportedYearsWarning
          ? '2025~2026년 외의 연도는 주말은 자동 제외되나 해당 연도의 공휴일 목록은 추가 휴무일 입력란에 직접 넣어 반영해 주세요.'
          : '토요일과 겹친 공휴일은 주말 제외 항목에 이미 포함되어 중복 차감되지 않습니다.',
      ],
    };
  }

  // N 영업일 후 날짜 계산
  const start = parseUtcDate(input.startDate);
  const targetCount = Math.max(1, Math.min(2000, Math.round(input.businessDaysToAdd)));
  let cursor = start;
  let totalCalendarDays = 0;
  let businessDaysCount = 0;
  let weekendDaysExcluded = 0;
  let holidayDaysExcluded = 0;

  while (businessDaysCount < targetCount && totalCalendarDays < 5000) {
    cursor = addDaysUtc(cursor, 1);
    totalCalendarDays++;
    const status = inspectDay(cursor);
    if (status.isBusinessDay) {
      businessDaysCount++;
    } else if (status.weekendExcluded) {
      weekendDaysExcluded++;
    } else if (status.holidayExcluded) {
      holidayDaysExcluded++;
    }
  }

  const resolvedEndDate = formatUtcDate(cursor);
  return {
    mode: 'add_business_days',
    startDate: input.startDate,
    resolvedEndDate,
    totalCalendarDays,
    businessDaysCount,
    weekendDaysExcluded,
    holidayDaysExcluded,
    matchedHolidays,
    unsupportedYearsWarning,
    steps: [
      {
        label: '1단계 · 영업일 카운트 조건',
        formula: `${input.startDate} 다음 날부터 ${targetCount}영업일 경과 계산`,
        resultText: `총 경과 달력일 ${totalCalendarDays}일`,
      },
      {
        label: '2단계 · 목표 영업일 도달 날짜',
        formula: `주말 ${weekendDaysExcluded}일 + 평일 공휴일 ${holidayDaysExcluded}일 건너뜀`,
        resultText: `${resolvedEndDate} (${WEEKDAYS_KO[cursor.getUTCDay()]})`,
      },
    ],
    notes: [
      '은행·관공서 민원 기한이나 납기일 산정 시에는 계약상 "초일 불산입" 원칙에 따라 기준일 다음 영업일부터 1영업일로 계산합니다.',
      unsupportedYearsWarning
        ? '2025~2026년 범위 외 날짜가 포함되어 있어, 해당 연도 공휴일은 추가 휴무일 입력란을 통해 직접 보완하실 수 있습니다.'
        : '2025~2026년 법정공휴일·대체공휴일이 자동 반영되었습니다.',
    ],
  };
}

/** 5. 단위 변환기 */
function convertValueWithinCategory(
  category: UnitCategory,
  fromUnit: string,
  toUnit: string,
  value: number,
  binaryDataBasis = true
): number {
  if (fromUnit === toUnit) return value;

  if (category === 'temperature') {
    let celsius = value;
    if (fromUnit === 'F') celsius = ((value - 32) * 5) / 9;
    else if (fromUnit === 'K') celsius = value - 273.15;

    if (toUnit === 'C') return celsius;
    if (toUnit === 'F') return (celsius * 9) / 5 + 32;
    return celsius + 273.15;
  }

  if (category === 'data') {
    const order = ['B', 'KB', 'MB', 'GB', 'TB'];
    const baseStep = binaryDataBasis ? 1024 : 1000;
    const fromIdx = order.indexOf(fromUnit);
    const toIdx = order.indexOf(toUnit);
    if (fromIdx === -1 || toIdx === -1) return value;
    return value * Math.pow(baseStep, fromIdx - toIdx);
  }

  const units = UNIT_CATEGORY_META[category].units;
  const fromDef = units.find((u) => u.id === fromUnit);
  const toDef = units.find((u) => u.id === toUnit);
  if (!fromDef?.toBaseFactor || !toDef?.toBaseFactor) return value;
  return (value * fromDef.toBaseFactor) / toDef.toBaseFactor;
}

function formatConvertedNumber(val: number): string {
  if (!Number.isFinite(val)) return '0';
  if (Math.abs(val) >= 1_000_000 || (Math.abs(val) > 0 && Math.abs(val) < 0.0001)) {
    return val.toLocaleString('ko-KR', {maximumSignificantDigits: 8});
  }
  return Number(val.toFixed(6)).toLocaleString('ko-KR', {maximumFractionDigits: 6});
}

export function calculateUnitConversion(input: UnitConverterInput): UnitConverterResult {
  const {category, fromUnit, toUnit, value, binaryDataBasis = true} = input;
  const meta = UNIT_CATEGORY_META[category];
  const convertedValue = convertValueWithinCategory(
    category,
    fromUnit,
    toUnit,
    value,
    binaryDataBasis
  );
  const toDef = meta.units.find((u) => u.id === toUnit) ?? meta.units[0];
  const fromDef = meta.units.find((u) => u.id === fromUnit) ?? meta.units[0];
  const formattedOutput = `${formatConvertedNumber(convertedValue)} ${toDef.symbol}`;

  const comparisonRows = meta.units.map((u) => {
    const converted = convertValueWithinCategory(
      category,
      fromUnit,
      u.id,
      value,
      binaryDataBasis
    );
    return {
      unit: u.id,
      label: u.label,
      valueText: `${formatConvertedNumber(converted)} ${u.symbol}`,
    };
  });

  return {
    category,
    fromUnit,
    toUnit,
    inputValue: value,
    convertedValue,
    formattedOutput,
    comparisonRows,
    steps: [
      {
        label: `${meta.label} 표준 환산`,
        formula: `${formatConvertedNumber(value)} ${fromDef.symbol} → ${toDef.symbol}`,
        resultText: formattedOutput,
      },
    ],
    notes: [
      category === 'data'
        ? binaryDataBasis
          ? '운영체제(1,024배수: 1KB = 1,024B) 기준으로 계산했습니다. 저장장치 제조사 표기(1,000배수)로도 전환해 비교할 수 있습니다.'
          : '저장장치 제조사(1,000배수: 1KB = 1,000B) 기준으로 계산했습니다.'
        : '국제 표준 환산 계수(SI 및 영미권 표준 정의)를 적용해 소수 여섯째 자리 수준까지 정확히 환산합니다.',
      '부동산 전용면적 제곱미터(㎡) ↔ 평 변환은 부동산 카테고리의 평수·제곱미터 변환기를 이용하시면 국민평형표와 함께 확인하실 수 있습니다.',
    ],
  };
}

/** 6. 전기요금 예상 계산기 (2026년 한국전력공사 주택용 전력 누진제) */
export function calculateElectricityBill(input: ElectricityBillInput): ElectricityBillResult {
  const usageKwh = Math.max(0, Math.round(input.usageKwh));
  const tariff = KEPCO_RESIDENTIAL_TARIFF_2026;
  const group =
    input.contractType === 'high_voltage' ? tariff.highVoltage : tariff.lowVoltage;
  const thresholds =
    input.season === 'summer' ? tariff.summerThresholds : tariff.normalThresholds;
  const [t1Max, t2Max] = thresholds;

  let appliedTier: 1 | 2 | 3 = 1;
  if (usageKwh > t2Max) appliedTier = 3;
  else if (usageKwh > t1Max) appliedTier = 2;

  const baseCharge = usageKwh === 0 ? Math.round(group.baseCharges[0] * 0.5) : group.baseCharges[appliedTier - 1];

  const tier1Kwh = Math.min(usageKwh, t1Max);
  const tier2Kwh = Math.max(0, Math.min(usageKwh, t2Max) - t1Max);
  const normalTier3Cap =
    input.season === 'summer' || input.season === 'winter'
      ? tariff.superuserThresholdKwh
      : Number.POSITIVE_INFINITY;
  const tier3RegularKwh = Math.max(0, Math.min(usageKwh, normalTier3Cap) - t2Max);
  const superuserAppliedKwh = Math.max(0, usageKwh - normalTier3Cap);

  const tierBreakdown: ElectricityBillResult['tierBreakdown'] = [];
  if (tier1Kwh > 0 || usageKwh === 0) {
    tierBreakdown.push({
      tierLabel: `1단계 (0~${t1Max}kWh)`,
      kwhUsed: tier1Kwh,
      unitRate: group.unitRates[0],
      amount: Math.floor(tier1Kwh * group.unitRates[0]),
    });
  }
  if (tier2Kwh > 0) {
    tierBreakdown.push({
      tierLabel: `2단계 (${t1Max + 1}~${t2Max}kWh)`,
      kwhUsed: tier2Kwh,
      unitRate: group.unitRates[1],
      amount: Math.floor(tier2Kwh * group.unitRates[1]),
    });
  }
  if (tier3RegularKwh > 0) {
    tierBreakdown.push({
      tierLabel: `3단계 (${t2Max + 1}kWh~)`,
      kwhUsed: tier3RegularKwh,
      unitRate: group.unitRates[2],
      amount: Math.floor(tier3RegularKwh * group.unitRates[2]),
    });
  }
  if (superuserAppliedKwh > 0) {
    tierBreakdown.push({
      tierLabel: `슈퍼유저 (1,000kWh 초과분 · ${input.season === 'summer' ? '하계' : '동계'})`,
      kwhUsed: superuserAppliedKwh,
      unitRate: group.superuserRate,
      amount: Math.floor(superuserAppliedKwh * group.superuserRate),
    });
  }

  const energyCharge = Math.floor(
    tierBreakdown.reduce((sum, item) => sum + item.kwhUsed * item.unitRate, 0)
  );
  const climateCharge = Math.floor(usageKwh * tariff.climateRatePerKwh);
  const fuelAdjustmentCharge = Math.floor(usageKwh * tariff.fuelAdjustmentPerKwh);

  const grossElectricity =
    baseCharge + energyCharge + climateCharge + fuelAdjustmentCharge;

  let welfareDiscountAmount = 0;
  let welfareLabel = '없음';
  if (input.welfareType === 'large_family_30') {
    welfareLabel = '대가족·다자녀·출산가구 30% 할인 (월 16,000원 한도)';
    welfareDiscountAmount = Math.min(16000, Math.floor(grossElectricity * 0.3));
  } else if (input.welfareType === 'basic_living_16000') {
    welfareLabel = '기초생활수급자 정액 할인 (최대 16,000원 / 하계 20,000원)';
    const cap = input.season === 'summer' ? 20000 : 16000;
    welfareDiscountAmount = Math.min(cap, grossElectricity);
  } else if (input.welfareType === 'disabled_16000') {
    welfareLabel = '장애인·국가유공자 등 할인 (최대 16,000원 / 하계 20,000원)';
    const cap = input.season === 'summer' ? 20000 : 16000;
    welfareDiscountAmount = Math.min(cap, grossElectricity);
  }

  const electricitySubtotal = Math.max(0, grossElectricity - welfareDiscountAmount);
  const vatAmount = Math.round(electricitySubtotal * tariff.vatRate);
  // 전력산업기반기금 2.7% (10원 미만 절사)
  const powerFundAmount =
    Math.floor((electricitySubtotal * tariff.powerFundRate) / 10) * 10;
  // 청구 금액 합계 (10원 미만 절사)
  const finalBillAmount =
    Math.floor((electricitySubtotal + vatAmount + powerFundAmount) / 10) * 10;

  const seasonLabel =
    input.season === 'summer'
      ? '하계 (7월~8월 · 누진 완화)'
      : input.season === 'winter'
        ? '동계 (12월~2월 · 슈퍼유저 적용)'
        : '춘추계 (3~6월, 9~11월)';

  return {
    contractTypeLabel: group.label,
    seasonLabel,
    usageKwh,
    appliedTier,
    baseCharge,
    energyCharge,
    climateCharge,
    fuelAdjustmentCharge,
    welfareDiscountAmount,
    electricitySubtotal,
    vatAmount,
    powerFundAmount,
    finalBillAmount,
    superuserAppliedKwh,
    tierBreakdown,
    steps: [
      {
        label: '1단계 · 기본요금 + 누진 전력량요금',
        formula: `기본 ${formatWon(baseCharge)} + 전력량 ${formatWon(energyCharge)} (${appliedTier}단계)`,
        resultText: formatWon(baseCharge + energyCharge),
      },
      {
        label: '2단계 · 기후환경·연료비조정 반영 및 할인 차감',
        formula: `기후 ${formatWon(climateCharge)} + 연료비 ${formatWon(fuelAdjustmentCharge)}${
          welfareDiscountAmount > 0 ? ` - 복지할인 ${formatWon(welfareDiscountAmount)}` : ''
        }`,
        resultText: `전기요금 계 ${formatWon(electricitySubtotal)}`,
      },
      {
        label: '3단계 · 부가가치세(10%) + 전력기금(2.7%)',
        formula: `${formatWon(electricitySubtotal)} + 부가세 ${formatWon(vatAmount)} + 기금 ${formatWon(powerFundAmount)}`,
        resultText: formatWon(finalBillAmount),
      },
    ],
    notes: [
      `${tariff.referenceDate} 기준으로 산출한 예상 청구 금액입니다.`,
      `적용 복지할인: ${welfareLabel}. 실제 고지서에서는 검침일 기준 계절 일할 분할, 공동전기료(아파트), TV수신료 별도 청구 여부에 따라 차이가 발생합니다.`,
    ],
  };
}

/** 7. 연비·주유비 계산기 */
export function calculateFuelCost(input: FuelCostInput): FuelCostResult {
  const unitSymbol = input.isElectric ? 'kWh' : 'L';
  const distanceMultiplier = input.mode === 'trip_cost' && input.isRoundTrip ? 2 : 1;
  const totalDistanceKm = Math.max(0, input.distanceKm) * distanceMultiplier;

  if (input.mode === 'trip_cost') {
    const efficiency = Math.max(0.1, input.efficiencyKmPerUnit);
    const requiredFuelUnits = totalDistanceKm / efficiency;
    const totalFuelCost = Math.round(requiredFuelUnits * Math.max(0, input.fuelPricePerUnit));
    const passengers = Math.max(1, Math.round(input.passengers));
    const costPerPerson = Math.round(totalFuelCost / passengers);
    const costPerKm = totalDistanceKm > 0 ? Math.round(totalFuelCost / totalDistanceKm) : 0;

    return {
      mode: 'trip_cost',
      totalDistanceKm,
      calculatedEfficiency: efficiency,
      requiredFuelUnits,
      totalFuelCost,
      costPerPerson,
      costPerKm,
      unitSymbol,
      steps: [
        {
          label: '1단계 · 총 주행거리 및 필요 연료(전력)량',
          formula: `${formatNumber(totalDistanceKm, 1)}km ÷ ${formatNumber(efficiency, 2)}km/${unitSymbol}`,
          resultText: `${formatNumber(requiredFuelUnits, 2)} ${unitSymbol}`,
        },
        {
          label: '2단계 · 예상 총 주유·충전비',
          formula: `${formatNumber(requiredFuelUnits, 2)}${unitSymbol} × ${formatWon(input.fuelPricePerUnit)}/${unitSymbol}`,
          resultText: `${formatWon(totalFuelCost)}${
            passengers > 1 ? ` (1인당 ${formatWon(costPerPerson)})` : ''
          }`,
        },
      ],
      notes: [
        '도심 정체, 고속도로 주행 비율, 에어컨·히터 가동, 적재 무게에 따라 실제 연비는 공인연비와 다를 수 있습니다.',
        '자동차세·보험료·정비비까지 포함한 월 총 유지비는 자동차 카테고리의 자동차 유지비 계산기를 이용해 주세요.',
      ],
    };
  }

  // 실연비 측정 모드 (주행거리 ÷ 주유량)
  const usedUnits = Math.max(0.01, input.usedFuelUnits);
  const calculatedEfficiency = totalDistanceKm / usedUnits;
  const totalFuelCost = Math.round(usedUnits * Math.max(0, input.fuelPricePerUnit));
  const passengers = Math.max(1, Math.round(input.passengers));
  const costPerPerson = Math.round(totalFuelCost / passengers);
  const costPerKm = totalDistanceKm > 0 ? Math.round(totalFuelCost / totalDistanceKm) : 0;

  return {
    mode: 'fuel_efficiency',
    totalDistanceKm,
    calculatedEfficiency,
    requiredFuelUnits: usedUnits,
    totalFuelCost,
    costPerPerson,
    costPerKm,
    unitSymbol,
    steps: [
      {
        label: '1단계 · 실제 평균 연비(전비) 산출',
        formula: `${formatNumber(totalDistanceKm, 1)}km ÷ ${formatNumber(usedUnits, 2)}${unitSymbol}`,
        resultText: `${formatNumber(calculatedEfficiency, 2)} km/${unitSymbol}`,
      },
      {
        label: '2단계 · 1km당 주행 연료비',
        formula: `${formatWon(totalFuelCost)} ÷ ${formatNumber(totalDistanceKm, 1)}km`,
        resultText: `1km당 ${formatWon(costPerKm)}`,
      },
    ],
    notes: [
      '가장 정확한 실연비 측정(풀투풀 방식)을 위해서는 연료를 가득 채운 후 주행거리계를 초기화하고, 다음 주유 시 다시 가득 채웠을 때 들어간 양으로 나누는 것이 좋습니다.',
    ],
  };
}

/** 8. 글자 수·단어 수 계산기 */
export function calculateCharacterCount(text: string): CharacterCounterResult {
  const withSpaces = Array.from(text).length;
  const withoutSpaces = Array.from(text.replace(/\s/g, '')).length;
  const trimmed = text.trim();
  const wordsCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const linesCount = text.length === 0 ? 0 : text.split(/\r\n|\r|\n/).length;
  const paragraphsCount = trimmed
    ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
    : 0;

  let utf8Bytes = 0;
  let eucKrApproxBytes = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp <= 0x7f) {
      utf8Bytes += 1;
      eucKrApproxBytes += 1;
    } else if (cp <= 0x7ff) {
      utf8Bytes += 2;
      eucKrApproxBytes += 2;
    } else if (cp <= 0xffff) {
      utf8Bytes += 3;
      eucKrApproxBytes += 2;
    } else {
      utf8Bytes += 4;
      eucKrApproxBytes += 4;
    }
  }

  const manuscriptPages200 = Number((withSpaces / 200).toFixed(1));
  const estimatedReadSeconds = Math.ceil((withoutSpaces / 450) * 60);

  return {
    withSpaces,
    withoutSpaces,
    wordsCount,
    linesCount,
    paragraphsCount,
    utf8Bytes,
    eucKrApproxBytes,
    manuscriptPages200,
    estimatedReadSeconds,
  };
}
