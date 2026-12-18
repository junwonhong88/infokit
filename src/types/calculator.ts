export type CalculatorId =
  | 'hourly'
  | 'weekly-allowance'
  | 'overtime'
  | 'severance'
  | 'annual-leave'
  | 'minimum-wage'
  | 'ordinary-wage'
  | 'dismissal-allowance';

export type CompanySizeOption = '5_or_more' | 'under_5' | 'unknown';

export interface CalculationStep {
  label: string;
  formula: string;
  resultText: string;
}

export interface HourlyInput {
  monthlySalary: number;
  weeklyHours: number;
  dailyHours: number;
  monthlyConversionHours: number;
}

export interface HourlyResult {
  monthlySalary: number;
  weeklyHours: number;
  dailyHours: number;
  monthlyConversionHours: number;
  exactHourlyWage: number;
  hourlyWage: number;
  dailyPay: number;
  weeklyPay: number;
  suggestedMonthlyHours: number;
  steps: CalculationStep[];
  notes: string[];
}

export interface WeeklyAllowanceInput {
  hourlyWage: number;
  weeklyScheduledHours: number;
  weeklyWorkDays: number;
  dailyScheduledHours: number;
}

export interface WeeklyAllowanceResult {
  hourlyWage: number;
  weeklyScheduledHours: number;
  weeklyWorkDays: number;
  dailyScheduledHours: number;
  isEligible: boolean;
  weeklyHolidayHours: number;
  weeklyAllowance: number;
  monthlyEstimatedAllowance: number;
  weeklyRegularPay: number;
  weeklyTotalWithAllowance: number;
  steps: CalculationStep[];
  notes: string[];
}

export interface OvertimeInput {
  hourlyWage: number;
  overtimeHours: number;
  companySize: CompanySizeOption;
}

export interface OvertimeResult {
  hourlyWage: number;
  overtimeHours: number;
  companySize: CompanySizeOption;
  basePay: number;
  addedPay: number;
  premiumPay: number;
  appliedPay: number | null;
  multiplierLabel: string;
  statusSummary: string;
  needsConfirmation: boolean;
  steps: CalculationStep[];
  notes: string[];
}

export interface SeveranceInput {
  startDate: string;
  endDate: string;
  recentThreeMonthsSalary: number;
  bonusAndLeaveAllowance: number;
  dailyHours: number;
  customDailyOrdinaryWage: number | null;
}

export interface SeveranceServiceDuration {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  formattedLabel: string;
}

export interface SeveranceResult {
  startDate: string;
  endDate: string;
  serviceDuration: SeveranceServiceDuration;
  isEligible: boolean;
  threeMonthsStartDate: string;
  threeMonthsEndDisplayDate: string;
  threeMonthsDays: number;
  recentThreeMonthsSalary: number;
  bonusAndLeaveAllowance: number;
  threeMonthsTotalWage: number;
  dailyHours: number;
  exactDailyAverageWage: number;
  dailyAverageWage: number;
  exactDailyOrdinaryWage: number;
  dailyOrdinaryWage: number;
  ordinaryWageSource: 'custom' | 'estimated';
  referenceMonthlyHours: number;
  appliedBasis: 'average' | 'ordinary';
  exactAppliedDailyWage: number;
  appliedDailyWage: number;
  estimatedSeverancePay: number;
  referenceSeverancePay: number;
  steps: CalculationStep[];
  notes: string[];
}

/* 5. 연차수당 계산기 */
export interface AnnualLeaveInput {
  startDate: string;
  referenceDate: string;
  isRetired: boolean;
  retireDate: string;
  companySize: CompanySizeOption;
  attendanceRate: number | null;
  customGrantedDays: number | null;
  usedDays: number;
  wageInputMode: 'daily' | 'hourly';
  wageAmount: number;
  dailyHours: number;
}

export interface AnnualLeaveResult {
  startDate: string;
  effectiveEndDate: string;
  isRetired: boolean;
  companySize: CompanySizeOption;
  serviceDuration: SeveranceServiceDuration;
  completedMonths: number;
  attendanceRate: number | null;
  attendanceMet80: boolean;
  accrualBasisLabel: string;
  statutoryAccruedDays: number;
  grantedDays: number;
  grantedDaysSource: 'auto' | 'custom';
  usedDays: number;
  unusedDays: number;
  exactDailyWage: number;
  dailyWage: number;
  estimatedAllowance: number;
  isStatutoryEligible: boolean;
  needsConfirmation: boolean;
  steps: CalculationStep[];
  notes: string[];
}

/* 6. 최저임금 계산기 */
export type MinimumWageYear = '2026' | '2025' | '2024';
export type WorkPatternOption = '5_days' | '6_days' | 'custom';
export type MinimumWagePayType = 'hourly' | 'monthly';

export interface MinimumWageInput {
  year: MinimumWageYear;
  workPattern: WorkPatternOption;
  payType: MinimumWagePayType;
  basePayAmount: number;
  dailyHours: number;
  weeklyHours: number;
  weeklyHolidayHours: number;
  includeWeeklyHoliday: boolean;
  regularBonus: number;
  welfareAllowance: number;
  excludedOvertimePay: number;
  excludedOtherPay: number;
}

export interface MinimumWageResult {
  year: MinimumWageYear;
  statutoryHourlyWage: number;
  statutoryMonthly209Wage: number;
  workPattern: WorkPatternOption;
  payType: MinimumWagePayType;
  includeWeeklyHoliday: boolean;
  monthlyPaidHours: number;
  monthlyWorkOnlyHours: number;
  includedMonthlyPay: number;
  excludedMonthlyPay: number;
  exactActualHourlyWage: number;
  actualHourlyWage: number;
  actualMonthlyEquivalent: number;
  requiredMonthlyWage: number;
  isCompliant: boolean;
  hourlyDifference: number;
  monthlyDifference: number;
  hourlyShortfall: number;
  monthlyShortfall: number;
  steps: CalculationStep[];
  notes: string[];
}

/* 7. 통상임금 계산기 */
export type PayCycleOption =
  | 'monthly'
  | 'bi_monthly'
  | 'quarterly'
  | 'semi_annual'
  | 'annual'
  | 'irregular';

export type WageConditionOption =
  | 'unconditional'
  | 'employed_at_payday'
  | 'min_workdays'
  | 'performance_guaranteed'
  | 'performance_variable'
  | 'actual_expense_or_non_work';

export type JudgmentAnswer = 'yes' | 'no' | 'unsure';

export interface OrdinaryWageItemInput {
  id: string;
  name: string;
  amount: number;
  cycle: PayCycleOption;
  condition: WageConditionOption;
  isRegularAndUniform: JudgmentAnswer;
  isForScheduledWork: JudgmentAnswer;
}

export type OrdinaryWageItemStatus = 'included' | 'excluded' | 'needs_review';

export interface EvaluatedOrdinaryWageItem {
  id: string;
  name: string;
  rawAmount: number;
  monthlyAmount: number;
  cycleLabel: string;
  conditionLabel: string;
  status: OrdinaryWageItemStatus;
  reason: string;
}

export interface OrdinaryWageInput {
  items: OrdinaryWageItemInput[];
  monthlyHours: number;
  dailyHours: number;
  weeklyWorkDays: number;
}

export interface OrdinaryWageResult {
  evaluatedItems: EvaluatedOrdinaryWageItem[];
  includedMonthlyWage: number;
  reviewMonthlyWage: number;
  excludedMonthlyWage: number;
  monthlyHours: number;
  dailyHours: number;
  weeklyWorkDays: number;
  exactHourlyOrdinaryWage: number;
  hourlyOrdinaryWage: number;
  dailyOrdinaryWage: number;
  potentialMaxMonthlyWage: number;
  potentialMaxHourlyWage: number;
  potentialMaxDailyWage: number;
  hasNeedsReviewItems: boolean;
  steps: CalculationStep[];
  notes: string[];
}

/* 8. 해고예고수당 계산기 */
export type DismissalTerminationType = 'dismissal' | 'voluntary';
export type DismissalExceptionOption =
  | 'none'
  | 'under_3_months'
  | 'force_majeure'
  | 'worker_fault'
  | 'unsure';

export interface DismissalAllowanceInput {
  startDate: string;
  noticeDate: string;
  dismissalDate: string;
  terminationType: DismissalTerminationType;
  wageInputMode: 'daily' | 'hourly';
  wageAmount: number;
  dailyHours: number;
  exceptionReason: DismissalExceptionOption;
}

export interface DismissalAllowanceResult {
  startDate: string;
  noticeDate: string;
  dismissalDate: string;
  terminationType: DismissalTerminationType;
  serviceDuration: SeveranceServiceDuration;
  isUnderThreeMonths: boolean;
  noticeDays: number;
  isNotice30DaysMet: boolean;
  exceptionReason: DismissalExceptionOption;
  exactDailyWage: number;
  dailyWage: number;
  reference30DaysAllowance: number;
  estimatedAllowance: number | null;
  statusCategory:
    | 'payable'
    | 'notice_met'
    | 'voluntary_quit'
    | 'exception_review'
    | 'under_3_months';
  statusTitle: string;
  statusSummary: string;
  steps: CalculationStep[];
  notes: string[];
}


