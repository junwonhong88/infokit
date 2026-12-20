import type {CalculationStep} from '../types/calculator';
import type {
  ActivityLevelId,
  BabyAgeInput,
  BabyAgeResult,
  BabyAnniversaryItem,
  BmrCalculatorInput,
  BmrCalculatorResult,
  BmrCalorieGoal,
  DogSizeCategory,
  PetAgeInput,
  PetAgeResult,
  RunningPaceInput,
  RunningPaceResult,
  SleepCalculatorInput,
  SleepCalculatorResult,
  SleepCycleOption,
} from '../types/stage1LifeHealth';
import {formatNumber} from './formatters';

/* ------------------------------------------------------------------ */
/* 1. 수면시간 계산기 */
/* ------------------------------------------------------------------ */

function formatKoreanClock(wrappedMinutes: number): string {
  const hour24 = Math.floor(wrappedMinutes / 60);
  const minute = wrappedMinutes % 60;
  const period = hour24 < 12 ? '오전' : '오후';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const hour24Str = String(hour24).padStart(2, '0');
  const minStr = String(minute).padStart(2, '0');
  return `${period} ${hour12}:${minStr} (${hour24Str}:${minStr})`;
}

function formatDayOffset(offset: number): string {
  if (offset === 0) return '당일';
  if (offset === -1) return '전날';
  if (offset === 1) return '다음 날';
  if (offset < 0) return `${Math.abs(offset)}일 전`;
  return `${offset}일 후`;
}

function formatDurationKorean(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (m === 0) return `${h}시간`;
  return `${h}시간 ${m}분`;
}

export function calculateSleepSchedule(input: SleepCalculatorInput): SleepCalculatorResult {
  const hour = Math.max(0, Math.min(23, Math.trunc(input.hour)));
  const minute = Math.max(0, Math.min(59, Math.trunc(input.minute)));
  const fallAsleepMinutes = Math.max(0, Math.min(120, Math.round(input.fallAsleepMinutes)));
  const cycleMinutes = Math.max(60, Math.min(120, Math.round(input.cycleMinutes)));

  const anchorMinutes = hour * 60 + minute;
  const anchorTimeLabel = formatKoreanClock(anchorMinutes);

  const cycleCounts = [6, 5, 4, 3];
  const options: SleepCycleOption[] = cycleCounts.map((cycles) => {
    const sleepMinutes = cycles * cycleMinutes;
    const totalOffsetMinutes = sleepMinutes + fallAsleepMinutes;
    const rawTargetMinutes =
      input.mode === 'wake-to-bed'
        ? anchorMinutes - totalOffsetMinutes
        : anchorMinutes + totalOffsetMinutes;

    const dayOffset = Math.floor(rawTargetMinutes / 1440);
    const wrapped = ((rawTargetMinutes % 1440) + 1440) % 1440;
    const dayOffsetLabel = formatDayOffset(dayOffset);
    const clockLabel = formatKoreanClock(wrapped);

    let badgeLabel = '참고';
    let isOptimal = false;
    if (cycles === 5) {
      badgeLabel = '성인 권장 표준 (7.5시간)';
      isOptimal = true;
    } else if (cycles === 6) {
      badgeLabel = '충분한 회복 (9시간)';
      isOptimal = true;
    } else if (cycles === 4) {
      badgeLabel = '짧은 수면 (6시간)';
    } else {
      badgeLabel = '최소 회복 (4.5시간)';
    }

    return {
      cycles,
      sleepHoursLabel: formatDurationKorean(sleepMinutes),
      totalMinutes: sleepMinutes,
      recommendedTimeLabel: `${dayOffsetLabel} ${clockLabel}`,
      dayOffsetLabel,
      badgeLabel,
      isOptimal,
    };
  });

  const primaryOption = options.find((o) => o.cycles === 5) ?? options[0];

  const steps: CalculationStep[] = [
    {
      label: input.mode === 'wake-to-bed' ? '1단계 · 목표 기상 시각 확인' : '1단계 · 취침 예정 시각 확인',
      formula: '선택한 시·분 및 입면 소요 시간 반영',
      resultText: `${anchorTimeLabel} (잠드는 데 ${fallAsleepMinutes}분)`,
    },
    {
      label: '2단계 · 1수면 사이클 길이 적용',
      formula: `수면 주기 ${cycleMinutes}분 × 사이클 횟수 (4~6사이클 권장)`,
      resultText: `5사이클 순수 수면 ${formatDurationKorean(5 * cycleMinutes)}`,
    },
    {
      label:
        input.mode === 'wake-to-bed'
          ? '3단계 · 자정 넘김 보정 후 권장 취침 시각'
          : '3단계 · 자정 넘김 보정 후 권장 기상 시각',
      formula:
        input.mode === 'wake-to-bed'
          ? `기상 시각 - (수면시간 + 입면 ${fallAsleepMinutes}분)`
          : `취침 시각 + 입면 ${fallAsleepMinutes}분 + 수면시간`,
      resultText: primaryOption.recommendedTimeLabel,
    },
  ];

  const notes = [
    '일반적인 성인의 평균 1수면 사이클(렘·비렘 수면 순환)은 약 90분으로 추정되며, 개인의 연령·피로도·수면 질환 여부에 따라 70~120분까지 차이가 날 수 있습니다.',
    '질병관리청 및 미국수면학회 등 보건 기관에서는 성인 기준 하루 7~9시간의 규칙적인 수면을 권장합니다.',
    '제시된 시각은 수면 주기 이론을 바탕으로 한 생활 참고용 시간이며, 수면 장애나 만성 피로가 지속되는 경우 전문의 상담이 필요합니다.',
  ];

  return {
    mode: input.mode,
    anchorTimeLabel,
    fallAsleepMinutes,
    cycleMinutes,
    primaryOption,
    options,
    steps,
    notes,
  };
}

/* ------------------------------------------------------------------ */
/* 2. 기초대사량·하루 권장 칼로리 계산기 */
/* ------------------------------------------------------------------ */

const ACTIVITY_CONFIG: Record<ActivityLevelId, {label: string; factor: number; detail: string}> = {
  sedentary: {
    label: '거의 움직이지 않음 (좌식 생활)',
    factor: 1.2,
    detail: '사무직·재택근무 위주이며 별도 운동을 거의 하지 않는 수준',
  },
  light: {
    label: '가벼운 활동 (주 1~3회 운동)',
    factor: 1.375,
    detail: '가벼운 산책·요가 또는 주 1~3회 가벼운 운동',
  },
  moderate: {
    label: '보통 활동 (주 3~5회 운동)',
    factor: 1.55,
    detail: '주 3~5회 중간 강도의 유산소·근력 운동 병행',
  },
  active: {
    label: '활발한 활동 (주 6~7회 운동)',
    factor: 1.725,
    detail: '거의 매일 규칙적인 고강도 운동이나 활동량이 많은 직군',
  },
  'very-active': {
    label: '매우 활발함 (하루 2회·고강도 노동)',
    factor: 1.9,
    detail: '운동선수 수준의 훈련량 또는 신체 활동이 매우 많은 현장 업무',
  },
};

export function getActivityLevelOptions() {
  return (Object.keys(ACTIVITY_CONFIG) as ActivityLevelId[]).map((id) => ({
    id,
    ...ACTIVITY_CONFIG[id],
  }));
}

function getBmiCategoryLabel(bmi: number): string {
  if (bmi < 18.5) return '저체중 참고 구간';
  if (bmi < 23) return '정상 범위 참고 구간 (대한비만학회 기준)';
  if (bmi < 25) return '과체중(비만 전단계) 참고 구간';
  return '비만 참고 구간 (체지방률·근육량에 따라 상이)';
}

export function calculateBmrAndTdee(input: BmrCalculatorInput): BmrCalculatorResult {
  const {sex, age, heightCm, weightKg, activityLevel} = input;
  if (
    !Number.isFinite(age) ||
    !Number.isFinite(heightCm) ||
    !Number.isFinite(weightKg) ||
    age <= 0 ||
    heightCm <= 0 ||
    weightKg <= 0
  ) {
    throw new Error('나이, 키, 몸무게는 모두 0보다 큰 숫자로 입력해야 합니다.');
  }

  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmrExact = sex === 'male' ? base + 5 : base - 161;
  if (bmrExact <= 0) {
    throw new Error('입력 조건상 유효한 기초대사량이 산출되지 않습니다. 키·체중·나이를 다시 확인해 주세요.');
  }

  const bmr = Math.round(bmrExact);
  const act = ACTIVITY_CONFIG[activityLevel];
  const tdee = Math.round(bmrExact * act.factor);

  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));
  const bmiCategoryLabel = getBmiCategoryLabel(bmi);

  const mildLossCal = Math.max(0, tdee - 300);
  const standardLossCal = Math.max(0, tdee - 500);

  const goals: BmrCalorieGoal[] = [
    {
      id: 'mild-loss',
      label: '완만한 감량 참고 (-300 kcal)',
      calories: mildLossCal,
      deltaLabel: '유지 열량 -300 kcal',
      description: '근손실과 피로감을 줄이면서 천천히 체중을 조절할 때 참고하는 범위입니다.',
      belowBmrWarning: mildLossCal < bmr,
    },
    {
      id: 'standard-loss',
      label: '일반 감량 참고 (-500 kcal)',
      calories: standardLossCal,
      deltaLabel: '유지 열량 -500 kcal',
      description: '이론상 주당 약 0.45kg 감량 폭에 해당하는 보편적 적자 참고치입니다.',
      belowBmrWarning: standardLossCal < bmr,
    },
    {
      id: 'maintain',
      label: '체중 유지 (TDEE)',
      calories: tdee,
      deltaLabel: '1일 총 에너지 소비량',
      description: '현재 체중과 활동 수준을 유지할 때 필요한 하루 총 소비 열량 추정치입니다.',
      belowBmrWarning: false,
    },
    {
      id: 'mild-gain',
      label: '완만한 증량 참고 (+300 kcal)',
      calories: tdee + 300,
      deltaLabel: '유지 열량 +300 kcal',
      description: '근력 운동과 병행해 체중·근육량을 점진적으로 늘릴 때 참고하는 열량입니다.',
      belowBmrWarning: false,
    },
  ];

  const formulaConst = sex === 'male' ? '+ 5' : '- 161';
  const steps: CalculationStep[] = [
    {
      label: '1단계 · Mifflin-St Jeor 기초대사량(BMR) 계산',
      formula: `10 × ${formatNumber(weightKg, 1)}kg + 6.25 × ${formatNumber(heightCm, 1)}cm - 5 × ${formatNumber(age)}세 ${formulaConst}`,
      resultText: `${formatNumber(bmr)} kcal/일`,
    },
    {
      label: '2단계 · 활동계수 적용 하루 총 소비 열량(TDEE)',
      formula: `BMR ${formatNumber(bmr)} kcal × 활동계수 ${act.factor}`,
      resultText: `${formatNumber(tdee)} kcal/일`,
    },
    {
      label: '3단계 · 목적별 하루 참고 열량 범위 비교',
      formula: `감량(-300~500) / 유지(TDEE) / 증량(+300)`,
      resultText: `${formatNumber(standardLossCal)} ~ ${formatNumber(tdee + 300)} kcal`,
    },
  ];

  const notes = [
    'Mifflin-St Jeor 공식은 성인의 키·체중·나이·성별을 바탕으로 안정 시 기초대사량을 추정하는 대표적인 통계 공식이며, 근육량 비율에 따라 실제 대사량과 차이가 날 수 있습니다.',
    '감량 목적이라 하더라도 기초대사량(BMR) 미만으로 극단적 저열량 식단을 장기간 유지하면 대사 저하·영양 불균형 위험이 커질 수 있으므로 주의가 필요합니다.',
    '본 계산 결과는 일반적인 건강 참고용 추정치이며 의학적 진단이나 맞춤형 영양 처방이 아닙니다. 만성질환자, 임산부, 성장기 청소년은 의료·영양 전문가와 상의하시기 바랍니다.',
  ];

  return {
    sex,
    age,
    heightCm,
    weightKg,
    bmi,
    bmiCategoryLabel,
    activityLevel,
    activityLabel: act.label,
    activityFactor: act.factor,
    bmr,
    tdee,
    goals,
    steps,
    notes,
  };
}

/* ------------------------------------------------------------------ */
/* 3. 러닝 페이스 계산기 */
/* ------------------------------------------------------------------ */

export function formatSecondsToHms(totalSecondsRaw: number): string {
  const totalSeconds = Math.max(0, Math.round(totalSecondsRaw));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${h}시간 ${String(m).padStart(2, '0')}분 ${String(s).padStart(2, '0')}초`;
  }
  return `${m}분 ${String(s).padStart(2, '0')}초`;
}

export function calculateRunningPace(input: RunningPaceInput): RunningPaceResult {
  const {mode, distanceKm, hours, minutes, seconds} = input;
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
    throw new Error('달린 거리(km)는 0보다 큰 숫자로 입력해 주세요.');
  }
  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    !Number.isFinite(seconds) ||
    hours < 0 ||
    minutes < 0 ||
    seconds < 0
  ) {
    throw new Error('시·분·초는 0 이상의 숫자로 입력해 주세요.');
  }

  const totalSeconds = Math.round(hours * 3600 + minutes * 60 + seconds);
  if (totalSeconds <= 0) {
    throw new Error('총 소요(목표) 시간은 1초 이상이어야 합니다.');
  }

  const paceExactSeconds = totalSeconds / distanceKm;
  // 반올림 후 분·초 분리하여 "4분 60초" 방지
  const roundedPaceSeconds = Math.max(1, Math.round(paceExactSeconds));
  const paceMinutesPart = Math.floor(roundedPaceSeconds / 60);
  const paceSecondsPart = roundedPaceSeconds % 60;
  const formattedPace = `${paceMinutesPart}'${String(paceSecondsPart).padStart(2, '0')}" /km`;

  const speedKmh = Number((distanceKm / (totalSeconds / 3600)).toFixed(2));
  const lap400Seconds = Math.round(paceExactSeconds * 0.4);
  const lap400mLabel =
    lap400Seconds >= 60
      ? `${Math.floor(lap400Seconds / 60)}분 ${String(lap400Seconds % 60).padStart(2, '0')}초`
      : `${lap400Seconds}초`;

  const standardTargets: Array<{label: string; km: number}> = [
    {label: '5km (5K)', km: 5},
    {label: '10km (10K)', km: 10},
    {label: '하프 마라톤 (21.0975km)', km: 21.0975},
    {label: '풀 마라톤 (42.195km)', km: 42.195},
  ];

  const predictions = standardTargets.map((item) => ({
    label: item.label,
    distanceKm: item.km,
    formattedTime: formatSecondsToHms(paceExactSeconds * item.km),
  }));

  const formattedTotalTime = formatSecondsToHms(totalSeconds);

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 총 시간을 초 단위로 환산',
      formula: `${Math.trunc(hours)}시간 ${Math.trunc(minutes)}분 ${Math.trunc(seconds)}초`,
      resultText: `${formatNumber(totalSeconds)}초 (${formattedTotalTime})`,
    },
    {
      label:
        mode === 'pace-from-time'
          ? '2단계 · 1km당 평균 페이스 계산'
          : '2단계 · 목표 달성 필요 페이스 계산',
      formula: `${formatNumber(totalSeconds)}초 ÷ ${formatNumber(distanceKm, 4)}km`,
      resultText: formattedPace,
    },
    {
      label: '3단계 · 평균 시속(km/h) 및 트랙 400m 랩타임',
      formula: `3,600초 ÷ 1km 페이스(${formatNumber(paceExactSeconds, 2)}초)`,
      resultText: `${formatNumber(speedKmh, 2)} km/h (400m 약 ${lap400mLabel})`,
    },
  ];

  const notes = [
    '예상 완주 시간표는 입력한 페이스를 전 구간에 일정하게 유지한다는 수학적 비례 가정이며, 실제 마라톤·장거리에서는 후반 체력 저하(스플릿 변화)와 코스 고저차·기온의 영향을 받습니다.',
    '분·초 입력 시 60초를 초과해 입력해도 전체 초 단위로 정확히 합산·정규화하여 계산합니다.',
  ];

  return {
    mode,
    distanceKm,
    totalSeconds,
    formattedTotalTime,
    paceSecondsPerKm: Number(paceExactSeconds.toFixed(2)),
    formattedPace,
    paceMinutesPart,
    paceSecondsPart,
    speedKmh,
    lap400mLabel,
    predictions,
    steps,
    notes,
  };
}

/* ------------------------------------------------------------------ */
/* 4. 아기 개월 수·백일·돌 계산기 */
/* ------------------------------------------------------------------ */

const WEEKDAYS_KO = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const MS_PER_DAY = 86_400_000;

function parseIsoUtc(dateStr: string): {y: number; m: number; d: number; ms: number} {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    throw new Error('날짜 형식이 올바르지 않습니다 (YYYY-MM-DD).');
  }
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const ms = Date.UTC(y, m - 1, d);
  const dt = new Date(ms);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    throw new Error('달력에 존재하지 않는 날짜입니다.');
  }
  return {y, m, d, ms};
}

function formatUtcMs(ms: number): string {
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getWeekdayLabel(ms: number): string {
  return WEEKDAYS_KO[new Date(ms).getUTCDay()];
}

function getDaysInMonth(year: number, month1Based: number): number {
  return new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
}

function clampedDateMs(year: number, month1Based: number, targetDay: number): number {
  const clampedDay = Math.min(targetDay, getDaysInMonth(year, month1Based));
  return Date.UTC(year, month1Based - 1, clampedDay);
}

function computeFullMonthsAndDays(
  birth: {y: number; m: number; d: number; ms: number},
  ref: {y: number; m: number; d: number; ms: number}
): {totalMonths: number; remainingDays: number} {
  let totalMonths = (ref.y - birth.y) * 12 + (ref.m - birth.m);
  const anchorDayInRefMonth = Math.min(birth.d, getDaysInMonth(ref.y, ref.m));

  if (ref.d < anchorDayInRefMonth) {
    totalMonths -= 1;
  }
  totalMonths = Math.max(0, totalMonths);

  const absMonths = birth.y * 12 + (birth.m - 1) + totalMonths;
  const anchorY = Math.floor(absMonths / 12);
  const anchorM = (absMonths % 12) + 1;
  const anchorMs = clampedDateMs(anchorY, anchorM, birth.d);
  const remainingDays = Math.max(0, Math.round((ref.ms - anchorMs) / MS_PER_DAY));

  return {totalMonths, remainingDays};
}

function formatBabyDday(targetMs: number, refMs: number): {label: string; isPassed: boolean} {
  const diff = Math.round((targetMs - refMs) / MS_PER_DAY);
  if (diff === 0) return {label: '기준일 당일 (D-Day)', isPassed: false};
  if (diff > 0) return {label: `${formatNumber(diff)}일 남음 (D-${diff})`, isPassed: false};
  return {label: `${formatNumber(Math.abs(diff))}일 지남`, isPassed: true};
}

export function calculateBabyAge(input: BabyAgeInput): BabyAgeResult {
  const birth = parseIsoUtc(input.birthDate);
  const ref = parseIsoUtc(input.referenceDate);

  if (ref.ms < birth.ms) {
    throw new Error('기준일은 아기 출생일과 같거나 출생일 이후 날짜여야 합니다.');
  }

  const elapsedDaysExclusive = Math.round((ref.ms - birth.ms) / MS_PER_DAY);
  const koreanDaysIncludingBirth = elapsedDaysExclusive + 1;
  const weeks = Math.floor(koreanDaysIncludingBirth / 7);
  const weekRem = koreanDaysIncludingBirth % 7;
  const weeksLabel = `${weeks}주 ${weekRem}일째`;

  const {totalMonths, remainingDays} = computeFullMonthsAndDays(birth, ref);
  const fullYears = Math.floor(totalMonths / 12);
  const fullMonthsPart = totalMonths % 12;

  const monthlyAgeLabel =
    fullYears >= 1
      ? `만 ${totalMonths}개월 ${remainingDays}일 (만 ${fullYears}세 ${fullMonthsPart}개월)`
      : `만 ${totalMonths}개월 ${remainingDays}일`;

  const hasLeapBirthDay = birth.m === 2 && birth.d === 29;

  const dayMilestones = [
    {label: '출생 50일', offsetFromBirth: 49},
    {label: '백일 (100일)', offsetFromBirth: 99},
    {label: '출생 200일', offsetFromBirth: 199},
    {label: '출생 300일', offsetFromBirth: 299},
  ];

  const anniversaries: BabyAnniversaryItem[] = dayMilestones.map((item) => {
    const ms = birth.ms + item.offsetFromBirth * MS_PER_DAY;
    const dday = formatBabyDday(ms, ref.ms);
    return {
      label: item.label,
      date: formatUtcMs(ms),
      dayOfWeek: getWeekdayLabel(ms),
      ddayLabel: dday.label,
      isPassed: dday.isPassed,
    };
  });

  const birthdayMilestones = [
    {label: '첫돌 (1세 생일)', addYears: 1},
    {label: '두돌 (2세 생일)', addYears: 2},
    {label: '세돌 (3세 생일)', addYears: 3},
  ];

  for (const bm of birthdayMilestones) {
    const targetYear = birth.y + bm.addYears;
    const ms = clampedDateMs(targetYear, birth.m, birth.d);
    const resolvedDate = formatUtcMs(ms);
    const dday = formatBabyDday(ms, ref.ms);
    const isNonLeapAdjusted = hasLeapBirthDay && getDaysInMonth(targetYear, 2) === 28;

    anniversaries.push({
      label: bm.label,
      date: resolvedDate,
      dayOfWeek: getWeekdayLabel(ms),
      ddayLabel: dday.label,
      isPassed: dday.isPassed,
      leapNote: isNonLeapAdjusted
        ? `윤일(2/29) 출생으로 ${targetYear}년 평년 말일(2/28) 표기 (관행·법령 해석상 3/1 기념도 병용)`
        : undefined,
    });
  }

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 출생 당일 포함 생후 일수 산정 (초일 산입)',
      formula: `${input.referenceDate} - ${input.birthDate} (${elapsedDaysExclusive}일 차이) + 출생 당일 1일`,
      resultText: `생후 ${formatNumber(koreanDaysIncludingBirth)}일째 (${weeksLabel})`,
    },
    {
      label: '2단계 · 달력 월 기준 만 개월 수 계산',
      formula: `매월 출생일(${birth.d}일, 말일 초과 시 해당 월 말일 보정) 기준 만 개월 산정`,
      resultText: monthlyAgeLabel,
    },
    {
      label: '3단계 · 백일(100일)·첫돌 날짜 계산',
      formula: '백일 = 출생일 + 99일(초일 포함 100일) · 돌 = 출생 1년 뒤 생일',
      resultText: `백일 ${anniversaries[1].date} / 첫돌 ${anniversaries[4].date}`,
    },
  ];

  const notes = [
    '한국 가정의 50일·백일(100일) 기념일은 태어난 날을 "생후 1일"로 세는 초일 포함 관행에 따라 출생일 + (N - 1)일로 계산했습니다.',
    '예방접종·영유아 건강검진 월령은 보통 출생일 기준으로 매달 같은 일자(만 개월 수)에 도달하는 날을 기준으로 판단하며, 월말(29·30·31일) 출생 아기는 해당 월의 말일과 2월 윤년 여부가 자동 반영됩니다.',
  ];

  return {
    birthDate: input.birthDate,
    referenceDate: input.referenceDate,
    birthDayOfWeek: getWeekdayLabel(birth.ms),
    elapsedDaysExclusive,
    koreanDaysIncludingBirth,
    weeksLabel,
    fullYears,
    fullMonthsTotal: totalMonths,
    fullMonthsPart,
    remainingDaysPart: remainingDays,
    monthlyAgeLabel,
    hasLeapBirthDay,
    anniversaries,
    steps,
    notes,
  };
}

/* ------------------------------------------------------------------ */
/* 5. 강아지·고양이 나이 계산기 */
/* ------------------------------------------------------------------ */

type AgeAnchor = [petYears: number, humanYears: number];

const CAT_ANCHORS: AgeAnchor[] = [
  [0, 0],
  [0.25, 4],
  [0.5, 10],
  [1, 15],
  [2, 24],
  [3, 28],
  [4, 32],
  [5, 36],
  [6, 40],
  [7, 44],
  [8, 48],
  [9, 52],
  [10, 56],
  [12, 64],
  [15, 76],
  [20, 96],
];

const DOG_ANCHORS: Record<DogSizeCategory, AgeAnchor[]> = {
  small: [
    [0, 0],
    [0.25, 4],
    [0.5, 9],
    [1, 15],
    [2, 24],
    [3, 28],
    [4, 32],
    [5, 36],
    [6, 40],
    [7, 44],
    [8, 48],
    [9, 52],
    [10, 56],
    [12, 64],
    [15, 76],
    [20, 96],
  ],
  medium: [
    [0, 0],
    [0.25, 4],
    [0.5, 9],
    [1, 15],
    [2, 24],
    [3, 28],
    [4, 32],
    [5, 36],
    [6, 42],
    [7, 47],
    [8, 51],
    [9, 56],
    [10, 60],
    [12, 69],
    [15, 83],
    [20, 107],
  ],
  large: [
    [0, 0],
    [0.25, 5],
    [0.5, 10],
    [1, 15],
    [2, 24],
    [3, 28],
    [4, 32],
    [5, 36],
    [6, 45],
    [7, 50],
    [8, 55],
    [9, 61],
    [10, 66],
    [12, 77],
    [15, 93],
    [20, 120],
  ],
};

function interpolatePetAge(anchors: AgeAnchor[], petYears: number): number {
  if (petYears <= 0) return 0;
  for (let i = 1; i < anchors.length; i++) {
    const [x0, y0] = anchors[i - 1];
    const [x1, y1] = anchors[i];
    if (petYears <= x1) {
      const ratio = (petYears - x0) / (x1 - x0);
      return y0 + ratio * (y1 - y0);
    }
  }
  const [xPrev, yPrev] = anchors[anchors.length - 2];
  const [xLast, yLast] = anchors[anchors.length - 1];
  const tailSlope = (yLast - yPrev) / (xLast - xPrev);
  return yLast + (petYears - xLast) * tailSlope;
}

const DOG_SIZE_LABELS: Record<DogSizeCategory, string> = {
  small: '소형견 (약 10kg 미만)',
  medium: '중형견 (약 10~25kg)',
  large: '대형견 (약 25kg 이상)',
};

function getPetLifeStage(
  species: 'dog' | 'cat',
  dogSize: DogSizeCategory,
  totalYears: number,
  humanAge: number
): {label: string; desc: string} {
  if (totalYears < 1) {
    return {
      label: species === 'dog' ? '자견기 (성장·사회화기)' : '자묘기 (성장·사회화기)',
      desc: '생후 첫 1년간 급격히 성장해 사람 기준 청소년기(약 15세) 수준에 도달하는 시기입니다.',
    };
  }
  if (totalYears < 2) {
    return {
      label: '청년기',
      desc: '신체 성장이 마무리되고 활동량과 호기심이 가장 왕성한 성체 초기(약 15~24세 수준)입니다.',
    };
  }
  if (humanAge < 45) {
    return {
      label: '성년기',
      desc: '건강 상태가 안정적인 성견·성묘 시기로, 적정 체중과 치아·정기검진 관리가 중요합니다.',
    };
  }
  if ((species === 'dog' && dogSize === 'large' && totalYears >= 6) || humanAge >= 55) {
    return {
      label: '노령기 (시니어)',
      desc: '노화가 본격 진행되는 시기로 관절·심장·신장 등 반기·연간 정기 건강검진 권장 구간입니다.',
    };
  }
  return {
    label: '중장년기',
    desc: '중년에서 노년기로 넘어가는 전환 시기로 대사량 변화에 맞춰 식이량 조절이 권장됩니다.',
  };
}

export function calculatePetAge(input: PetAgeInput): PetAgeResult {
  const years = Math.max(0, Math.trunc(input.years));
  const months = Math.max(0, Math.trunc(input.months));
  if (!Number.isFinite(years) || !Number.isFinite(months) || years + months / 12 <= 0) {
    throw new Error('반려동물 나이는 1개월 이상(년 또는 개월 > 0)으로 입력해 주세요.');
  }

  const totalPetYears = Number((years + months / 12).toFixed(2));
  const anchors = input.species === 'cat' ? CAT_ANCHORS : DOG_ANCHORS[input.dogSize];
  const humanAgeExact = Number(interpolatePetAge(anchors, totalPetYears).toFixed(1));
  const humanAgeRounded = Math.round(humanAgeExact);

  const speciesLabel = input.species === 'dog' ? '강아지' : '고양이';
  const dogSizeLabel = input.species === 'dog' ? DOG_SIZE_LABELS[input.dogSize] : '고양이 공통 기준';
  const stage = getPetLifeStage(input.species, input.dogSize, totalPetYears, humanAgeExact);

  const sampleYears = [1, 2, 4, 6, 8, 10, 12, 15];
  const comparisonRows = sampleYears.map((y) => {
    if (input.species === 'cat') {
      return {
        petYears: y,
        smallDogOrCatAge: Math.round(interpolatePetAge(CAT_ANCHORS, y)),
      };
    }
    return {
      petYears: y,
      smallDogOrCatAge: Math.round(interpolatePetAge(DOG_ANCHORS.small, y)),
      mediumDogAge: Math.round(interpolatePetAge(DOG_ANCHORS.medium, y)),
      largeDogAge: Math.round(interpolatePetAge(DOG_ANCHORS.large, y)),
    };
  });

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 초기 2년 비선형 성장 구간 반영',
      formula: '생후 1년 ≈ 15세, 생후 2년 ≈ 24세 (단순 ×7 공식 미사용)',
      resultText: `${totalPetYears < 2 ? `초기 보간 약 ${humanAgeExact}세` : '2년 기준 24세 출발'}`,
    },
    {
      label: '2단계 · 2년 이후 종·체구별 노화 속도 보간',
      formula:
        input.species === 'cat'
          ? '고양이 2년 이후 매년 약 +4세'
          : `${dogSizeLabel} 기준 구간별 노화 속도 차등 적용`,
      resultText: `사람 나이 환산 약 ${humanAgeRounded}세 (${humanAgeExact}세)`,
    },
    {
      label: '3단계 · 생애 주기 단계 판정',
      formula: `${speciesLabel} ${years}년 ${months}개월 기준 생애 주기`,
      resultText: stage.label,
    },
  ];

  const notes = [
    '강아지와 고양이는 생후 첫 1~2년 동안 성장이 매우 빠르게 진행되므로 단순 ×7 계산 대신 AVMA·AAHA(미국수의사회·동물병원협회) 수의학 참고 구간을 적용해 비선형으로 환산했습니다.',
    '개별 품종, 유전적 요인, 중성화 여부, 실내외 생활 환경, 영양 및 건강 관리 상태에 따라 실제 노화 속도는 크게 달라질 수 있습니다.',
    '본 결과는 생애 주기를 이해하기 위한 일반적인 참고 추정치이며, 특정 개체의 남은 수명이나 질병 발생을 예측하지 않습니다.',
  ];

  return {
    species: input.species,
    speciesLabel,
    dogSize: input.dogSize,
    dogSizeLabel,
    petYears: years,
    petMonths: months,
    totalPetYears,
    humanAgeExact,
    humanAgeRounded,
    lifeStageLabel: stage.label,
    lifeStageDescription: stage.desc,
    comparisonRows,
    steps,
    notes,
  };
}
