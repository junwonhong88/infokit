export type CalculatorId = 'hourly' | 'weekly-allowance' | 'overtime';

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
