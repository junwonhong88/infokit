export type CalculatorId =
  | 'hourly'
  | 'weekly-allowance'
  | 'overtime'
  | 'severance'
  | 'annual-leave'
  | 'minimum-wage'
  | 'ordinary-wage'
  | 'dismissal-allowance'
  | 'social-insurance'
  | 'freelancer-tax'
  | 'salary-after-tax'
  | 'vat'
  | 'income-tax'
  | 'loan-interest'
  | 'loan-comparison'
  | 'deposit-interest'
  | 'dsr-calculator'
  | 'card-installment'
  | 'mortgage-calculator'
  | 'jeonse-loan'
  | 'jeonse-vs-rent'
  | 'real-estate-fee'
  | 'acquisition-tax'
  | 'area-converter'
  | 'car-loan'
  | 'car-acquisition-tax'
  | 'car-tax'
  | 'car-maintenance'
  | 'car-purchase-comparison'
  | 'percent-calculator'
  | 'discount-calculator'
  | 'date-calculator'
  | 'business-days'
  | 'unit-converter'
  | 'electricity-bill'
  | 'fuel-cost'
  | 'character-counter'
  | 'qr-generator'
  | 'password-generator'
  | 'text-diff'
  | 'json-formatter'
  | 'url-encoder'
  | 'sleep-calculator'
  | 'bmr-calculator'
  | 'running-pace-calculator'
  | 'baby-age-calculator'
  | 'pet-age-calculator'
  | 'salary-increase-calculator'
  | 'stock-average-calculator'
  | 'dividend-calculator'
  | 'car-maintenance-calculator'
  | 'car-installment-calculator'
  | 'pdf-merge'
  | 'pdf-split'
  | 'image-to-pdf'
  | 'document-generator'
  | 'csv-excel-converter'
  | 'image-compressor'
  | 'split-bill-calculator'
  | 'random-picker'
  | 'unit-price-calculator';

export * from './expandedCalculators';
export * from './lifeUtilityCalculators';
export * from './stage1LifeHealth';
export * from './stage2FinanceAuto';
export * from './stage3DocWork';
export * from './newTools2026';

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
export type MinimumWageYear = '2027' | '2026' | '2025' | '2024';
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

/* 9. 4대보험 계산기 */
export type InsuranceYearPeriod = '2027_H1' | '2026_H2' | '2026_H1' | '2025_H2' | '2025_H1';
export type InsuranceUserRole = 'employee' | 'employer';
export type EmploymentScaleOption =
  | 'under_150'
  | '150_priority'
  | '150_to_1000'
  | 'over_1000';

export interface SocialInsuranceInput {
  monthlySalary: number;
  baseSalary?: number;
  fixedAllowance?: number;
  monthlyBonus?: number;
  userRole: InsuranceUserRole;
  yearPeriod: InsuranceYearPeriod;
  hasNonTaxable: boolean;
  nonTaxableAmount: number;
  companyScale: EmploymentScaleOption;
  dependentsCount?: number;
  childrenUnder20Count?: number;
  withholdingRatio?: WithholdingRatioOption;
}

export interface InsuranceLineItem {
  id: 'national-pension' | 'health' | 'long-term-care' | 'employment';
  name: string;
  rateLabel: string;
  employeeAmount: number;
  employerAmount: number;
  totalAmount: number;
  appliedBaseLabel: string;
  note?: string;
}

export interface SocialInsuranceResult {
  monthlySalary: number;
  baseSalary: number;
  fixedAllowance: number;
  monthlyBonus: number;
  hasNonTaxable: boolean;
  nonTaxableAmount: number;
  taxableMonthlySalary: number;
  yearPeriod: InsuranceYearPeriod;
  periodLabel: string;
  userRole: InsuranceUserRole;
  companyScale: EmploymentScaleOption;
  companyScaleLabel: string;
  dependentsCount: number;
  childrenUnder20Count: number;
  withholdingRatio: WithholdingRatioOption;
  items: InsuranceLineItem[];
  employeeTotal: number;
  employerTotal: number;
  combinedTotal: number;
  baseIncomeTax: number;
  childTaxCreditMonthly: number;
  incomeTax: number;
  localIncomeTax: number;
  totalTax: number;
  totalWorkerDeductions: number;
  netSalaryBeforeTax: number;
  estimatedNetSalary: number;
  industrialAccidentNotice: string;
  steps: CalculationStep[];
  notes: string[];
}

/* 10. 프리랜서 3.3% 계산기 */
export interface FreelancerTaxInput {
  paymentAmount: number;
  applyWithholding: boolean;
  truncateBelow10Won: boolean;
}

export interface FreelancerTaxResult {
  paymentAmount: number;
  applyWithholding: boolean;
  truncateBelow10Won: boolean;
  incomeTax: number;
  localIncomeTax: number;
  totalWithholdingTax: number;
  netPaymentAmount: number;
  effectiveWithholdingRatePercent: number;
  below1000Notice: boolean;
  steps: CalculationStep[];
  notes: string[];
}

/* 11. 세전·세후 급여 계산기 */
export type SalaryPeriodType = 'monthly' | 'annual';
export type SalaryDirectionMode = 'pre_to_post' | 'post_to_pre';
export type WithholdingRatioOption = 80 | 100 | 120;
export type AnnualDivisorMode = '12' | '13';

export interface SalaryAfterTaxInput {
  direction: SalaryDirectionMode;
  payType: SalaryPeriodType;
  amount: number;
  dependentsCount: number;
  childrenUnder20Count: number;
  nonTaxableMonthly: number;
  yearPeriod: InsuranceYearPeriod;
  withholdingRatio: WithholdingRatioOption;
  annualDivisorMode: AnnualDivisorMode;
}

export interface SalaryAfterTaxResult {
  direction: SalaryDirectionMode;
  payType: SalaryPeriodType;
  yearPeriod: InsuranceYearPeriod;
  periodLabel: string;
  annualDivisorMode: AnnualDivisorMode;
  dependentsCount: number;
  childrenUnder20Count: number;
  withholdingRatio: WithholdingRatioOption;
  monthlyGross: number;
  annualGross: number;
  nonTaxableMonthly: number;
  taxableMonthly: number;
  nationalPension: number;
  healthInsurance: number;
  longTermCare: number;
  employmentInsurance: number;
  totalInsurance: number;
  baseIncomeTax: number;
  incomeTax: number;
  localIncomeTax: number;
  totalTax: number;
  totalDeductions: number;
  monthlyNet: number;
  annualNet: number;
  effectiveDeductionRatePercent: number;
  childTaxCreditMonthly: number;
  targetGoalAmount?: number;
  targetDiffMonthly?: number;
  steps: CalculationStep[];
  notes: string[];
}

/* 12. 부가가치세 계산기 */
export type VatCalcMode = 'supply_to_total' | 'total_to_supply';
export type VatRoundingMode = 'round' | 'floor';

export interface VatInput {
  mode: VatCalcMode;
  amount: number;
  vatRatePercent: number;
  roundingMode: VatRoundingMode;
}

export interface VatResult {
  mode: VatCalcMode;
  inputAmount: number;
  vatRatePercent: number;
  roundingMode: VatRoundingMode;
  supplyAmount: number;
  vatAmount: number;
  totalAmount: number;
  steps: CalculationStep[];
  notes: string[];
}

/* 13. 종합소득세 예상 계산기 */
export type IncomeTaxYear = '2025' | '2026';

export interface ComprehensiveIncomeTaxInput {
  taxYear: IncomeTaxYear;
  businessRevenue: number;
  businessExpenses: number;
  wageGross: number;
  otherRevenue: number;
  otherExpenses: number;
  personalDeductionCount: number;
  additionalIncomeDeductions: number;
  childrenUnder20Count: number;
  additionalTaxCredits: number;
  prepaidTax: number;
}

export interface TaxBracketBreakdownItem {
  label: string;
  taxableSlice: number;
  ratePercent: number;
  taxAmount: number;
}

export interface ComprehensiveIncomeTaxResult {
  taxYear: IncomeTaxYear;
  businessRevenue: number;
  businessExpenses: number;
  businessNetIncome: number;
  wageGross: number;
  wageDeduction: number;
  wageNetIncome: number;
  otherRevenue: number;
  otherExpenses: number;
  otherNetIncome: number;
  comprehensiveIncomeAmount: number;
  personalDeductionCount: number;
  personalDeductionAmount: number;
  additionalIncomeDeductions: number;
  totalIncomeDeductions: number;
  taxBase: number;
  bracketLabel: string;
  marginalRatePercent: number;
  progressiveDeductionAmount: number;
  calculatedTax: number;
  bracketBreakdown: TaxBracketBreakdownItem[];
  earnedIncomeTaxCredit: number;
  childTaxCredit: number;
  standardTaxCredit: number;
  additionalTaxCredits: number;
  totalTaxCredits: number;
  determinedIncomeTax: number;
  localIncomeTax: number;
  totalDeterminedTax: number;
  prepaidTax: number;
  estimatedBalanceDue: number;
  steps: CalculationStep[];
  notes: string[];
}


