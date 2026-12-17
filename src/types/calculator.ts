export type CalculatorId = 'hourly' | 'weekly-allowance' | 'overtime' | 'severance';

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

