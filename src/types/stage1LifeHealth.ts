import type {CalculationStep} from './calculator';

/* 1. 수면시간 계산기 */
export type SleepCalcMode = 'wake-to-bed' | 'bed-to-wake';

export interface SleepCalculatorInput {
  mode: SleepCalcMode;
  hour: number; // 0..23
  minute: number; // 0..59
  fallAsleepMinutes: number; // 기본 15분
  cycleMinutes: number; // 기본 90분
}

export interface SleepCycleOption {
  cycles: number;
  sleepHoursLabel: string;
  totalMinutes: number;
  recommendedTimeLabel: string; // 예: 전날 오후 11:15
  dayOffsetLabel: string; // 전날 / 당일 / 다음 날
  badgeLabel: string; // 예: 권장 표준
  isOptimal: boolean;
}

export interface SleepCalculatorResult {
  mode: SleepCalcMode;
  anchorTimeLabel: string;
  fallAsleepMinutes: number;
  cycleMinutes: number;
  primaryOption: SleepCycleOption;
  options: SleepCycleOption[];
  steps: CalculationStep[];
  notes: string[];
}

/* 2. 기초대사량·하루 권장 칼로리 계산기 */
export type BmrSex = 'male' | 'female';
export type ActivityLevelId =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very-active';

export interface BmrCalculatorInput {
  sex: BmrSex;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevelId;
}

export interface BmrCalorieGoal {
  id: 'mild-loss' | 'standard-loss' | 'maintain' | 'mild-gain';
  label: string;
  calories: number;
  deltaLabel: string;
  description: string;
  belowBmrWarning: boolean;
}

export interface BmrCalculatorResult {
  sex: BmrSex;
  age: number;
  heightCm: number;
  weightKg: number;
  bmi: number;
  bmiCategoryLabel: string;
  activityLevel: ActivityLevelId;
  activityLabel: string;
  activityFactor: number;
  bmr: number;
  tdee: number;
  goals: BmrCalorieGoal[];
  steps: CalculationStep[];
  notes: string[];
}

/* 3. 러닝 페이스 계산기 */
export type RunningPaceMode = 'pace-from-time' | 'target-time';

export interface RunningPaceInput {
  mode: RunningPaceMode;
  distanceKm: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export interface RunningDistancePrediction {
  label: string;
  distanceKm: number;
  formattedTime: string;
}

export interface RunningPaceResult {
  mode: RunningPaceMode;
  distanceKm: number;
  totalSeconds: number;
  formattedTotalTime: string;
  paceSecondsPerKm: number;
  formattedPace: string; // e.g. "5'00\" /km"
  paceMinutesPart: number;
  paceSecondsPart: number;
  speedKmh: number;
  lap400mLabel: string;
  predictions: RunningDistancePrediction[];
  steps: CalculationStep[];
  notes: string[];
}

/* 4. 아기 개월 수·백일·돌 계산기 */
export interface BabyAgeInput {
  birthDate: string; // YYYY-MM-DD
  referenceDate: string; // YYYY-MM-DD
}

export interface BabyAnniversaryItem {
  label: string;
  date: string;
  dayOfWeek: string;
  ddayLabel: string;
  isPassed: boolean;
  leapNote?: string;
}

export interface BabyAgeResult {
  birthDate: string;
  referenceDate: string;
  birthDayOfWeek: string;
  elapsedDaysExclusive: number;
  koreanDaysIncludingBirth: number;
  weeksLabel: string;
  fullYears: number;
  fullMonthsTotal: number;
  fullMonthsPart: number;
  remainingDaysPart: number;
  monthlyAgeLabel: string;
  hasLeapBirthDay: boolean;
  anniversaries: BabyAnniversaryItem[];
  steps: CalculationStep[];
  notes: string[];
}

/* 5. 강아지·고양이 나이 계산기 */
export type PetSpecies = 'dog' | 'cat';
export type DogSizeCategory = 'small' | 'medium' | 'large';

export interface PetAgeInput {
  species: PetSpecies;
  years: number;
  months: number;
  dogSize: DogSizeCategory;
}

export interface PetAgeResult {
  species: PetSpecies;
  speciesLabel: string;
  dogSize: DogSizeCategory;
  dogSizeLabel: string;
  petYears: number;
  petMonths: number;
  totalPetYears: number;
  humanAgeExact: number;
  humanAgeRounded: number;
  lifeStageLabel: string;
  lifeStageDescription: string;
  comparisonRows: Array<{
    petYears: number;
    smallDogOrCatAge: number;
    mediumDogAge?: number;
    largeDogAge?: number;
  }>;
  steps: CalculationStep[];
  notes: string[];
}
