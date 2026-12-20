import type {CalculationStep} from './calculator';

/* 1. 퍼센트·증감률 계산기 */
export type PercentCalcMode =
  | 'percent_of'
  | 'what_percent'
  | 'change_rate'
  | 'adjust_by_percent';

export interface PercentCalcInput {
  mode: PercentCalcMode;
  valueA: number;
  valueB: number;
  adjustDirection?: 'increase' | 'decrease';
}

export interface PercentCalcResult {
  mode: PercentCalcMode;
  primaryLabel: string;
  primaryValue: string;
  primarySubText: string;
  numericOutput: number;
  differenceAmount?: number;
  steps: CalculationStep[];
  notes: string[];
}

/* 2. 할인율·최종가격 계산기 */
export type DiscountCalcMode = 'rate_to_price' | 'price_to_rate';

export interface DiscountCalcInput {
  mode: DiscountCalcMode;
  originalPrice: number;
  discountPercent: number;
  extraCouponPercent: number;
  salePrice: number;
}

export interface DiscountCalcResult {
  mode: DiscountCalcMode;
  originalPrice: number;
  finalPrice: number;
  totalSavedAmount: number;
  effectiveDiscountPercent: number;
  firstDiscountAmount: number;
  extraDiscountAmount: number;
  steps: CalculationStep[];
  notes: string[];
}

/* 3. 날짜 차이·디데이 계산기 */
export type DateCalcMode = 'diff_days' | 'add_days';

export interface DateCalcInput {
  mode: DateCalcMode;
  baseDate: string;
  targetDate: string;
  includeStartDay: boolean;
  offsetDays: number;
  offsetDirection: 'after' | 'before';
}

export interface DateCalcResult {
  mode: DateCalcMode;
  baseDate: string;
  resolvedDate: string;
  dayOfWeekLabel: string;
  totalDays: number;
  weeksAndDaysLabel: string;
  approxMonthsLabel: string;
  ddayBadgeLabel: string;
  anniversaries: Array<{label: string; date: string; dayOfWeek: string}>;
  steps: CalculationStep[];
  notes: string[];
}

/* 4. 근무일·영업일 계산기 */
export type BusinessDaysMode = 'count_between' | 'add_business_days';

export interface BusinessDaysInput {
  mode: BusinessDaysMode;
  startDate: string;
  endDate: string;
  businessDaysToAdd: number;
  excludeWeekends: boolean;
  excludeStatutoryHolidays: boolean;
  includeLaborDay: boolean;
  includeStartDate: boolean;
  customHolidayDates: string[];
}

export interface BusinessDaysResult {
  mode: BusinessDaysMode;
  startDate: string;
  resolvedEndDate: string;
  totalCalendarDays: number;
  businessDaysCount: number;
  weekendDaysExcluded: number;
  holidayDaysExcluded: number;
  matchedHolidays: Array<{date: string; name: string}>;
  unsupportedYearsWarning: boolean;
  steps: CalculationStep[];
  notes: string[];
}

/* 5. 단위 변환기 */
export type UnitCategory = 'length' | 'weight' | 'temperature' | 'data' | 'speed' | 'volume';

export interface UnitConverterInput {
  category: UnitCategory;
  fromUnit: string;
  toUnit: string;
  value: number;
  binaryDataBasis?: boolean;
}

export interface UnitConverterResult {
  category: UnitCategory;
  fromUnit: string;
  toUnit: string;
  inputValue: number;
  convertedValue: number;
  formattedOutput: string;
  comparisonRows: Array<{unit: string; label: string; valueText: string}>;
  steps: CalculationStep[];
  notes: string[];
}

/* 6. 전기요금 예상 계산기 */
export type ElectricityContractType = 'low_voltage' | 'high_voltage';
export type ElectricitySeasonType = 'other' | 'summer' | 'winter';
export type ElectricityWelfareType = 'none' | 'large_family_30' | 'basic_living_16000' | 'disabled_16000';

export interface ElectricityBillInput {
  contractType: ElectricityContractType;
  season: ElectricitySeasonType;
  usageKwh: number;
  welfareType: ElectricityWelfareType;
}

export interface ElectricityBillResult {
  contractTypeLabel: string;
  seasonLabel: string;
  usageKwh: number;
  appliedTier: 1 | 2 | 3;
  baseCharge: number;
  energyCharge: number;
  climateCharge: number;
  fuelAdjustmentCharge: number;
  welfareDiscountAmount: number;
  electricitySubtotal: number;
  vatAmount: number;
  powerFundAmount: number;
  finalBillAmount: number;
  superuserAppliedKwh: number;
  tierBreakdown: Array<{tierLabel: string; kwhUsed: number; unitRate: number; amount: number}>;
  steps: CalculationStep[];
  notes: string[];
}

/* 7. 연비·주유비 계산기 */
export type FuelCostCalcMode = 'trip_cost' | 'fuel_efficiency';

export interface FuelCostInput {
  mode: FuelCostCalcMode;
  distanceKm: number;
  efficiencyKmPerUnit: number;
  fuelPricePerUnit: number;
  usedFuelUnits: number;
  isRoundTrip: boolean;
  passengers: number;
  isElectric: boolean;
}

export interface FuelCostResult {
  mode: FuelCostCalcMode;
  totalDistanceKm: number;
  calculatedEfficiency: number;
  requiredFuelUnits: number;
  totalFuelCost: number;
  costPerPerson: number;
  costPerKm: number;
  unitSymbol: string;
  steps: CalculationStep[];
  notes: string[];
}

/* 8. 글자 수·단어 수 계산기 */
export interface CharacterCounterResult {
  withSpaces: number;
  withoutSpaces: number;
  wordsCount: number;
  linesCount: number;
  paragraphsCount: number;
  utf8Bytes: number;
  eucKrApproxBytes: number;
  manuscriptPages200: number;
  estimatedReadSeconds: number;
}
