import type {CalculationStep} from './calculator';

/* 6. 연봉 인상률·연봉 비교 계산기 */
export type SalaryIncreaseInputMode = 'by-new-salary' | 'by-rate';

export interface SalaryIncreaseInput {
  mode: SalaryIncreaseInputMode;
  previousAnnualSalary: number;
  newAnnualSalary: number;
  raiseRatePercent: number;
  includeNetEstimate: boolean;
  nonTaxableMonthly: number;
}

export interface SalaryIncreaseResult {
  previousAnnualSalary: number;
  newAnnualSalary: number;
  previousMonthlyGross: number;
  newMonthlyGross: number;
  annualGrossDelta: number;
  monthlyGrossDelta: number;
  raiseRatePercent: number;
  includeNetEstimate: boolean;
  previousMonthlyNetEstimate: number | null;
  newMonthlyNetEstimate: number | null;
  monthlyNetDeltaEstimate: number | null;
  annualNetDeltaEstimate: number | null;
  netRaiseRatePercentEstimate: number | null;
  nonTaxableMonthly: number;
  steps: CalculationStep[];
  notes: string[];
}

/* 7. 주식 물타기·평균 매입단가 계산기 */
export type StockAddMode = 'by-shares' | 'by-budget';
export type StockCurrency = 'KRW' | 'USD';

export interface StockAverageInput {
  currency: StockCurrency;
  existingShares: number;
  existingAvgPrice: number;
  addMode: StockAddMode;
  additionalPrice: number;
  additionalShares: number;
  additionalBudget: number;
  currentPrice: number | null;
  buyFeePercent: number;
  sellFeeTaxPercent: number;
}

export interface StockAverageResult {
  currency: StockCurrency;
  existingShares: number;
  existingAvgPrice: number;
  existingPrincipal: number;
  additionalPrice: number;
  additionalShares: number;
  additionalPrincipal: number;
  additionalBuyFee: number;
  totalShares: number;
  totalPrincipalWithoutFee: number;
  newAvgPriceWithoutFee: number;
  newAvgPriceWithFee: number;
  breakEvenSellPrice: number;
  avgPriceDropAmount: number;
  avgPriceDropPercent: number;
  currentPrice: number | null;
  currentValuation: number | null;
  unrealizedPnl: number | null;
  unrealizedReturnPercent: number | null;
  previousLossPercentAtCurrent: number | null;
  steps: CalculationStep[];
  notes: string[];
}

/* 8. 배당금·배당수익률 계산기 */
export type DividendTaxPreset = 'standard_154' | 'us_150' | 'tax_free_0' | 'custom';
export type DividendFrequency = '1' | '2' | '4' | '12';

export interface DividendCalculatorInput {
  currency: 'KRW' | 'USD';
  shareCount: number;
  dividendPerShareAnnual: number;
  sharePrice: number | null;
  payoutFrequency: DividendFrequency;
  taxPreset: DividendTaxPreset;
  customTaxRatePercent: number;
}

export interface DividendCalculatorResult {
  currency: 'KRW' | 'USD';
  shareCount: number;
  dividendPerShareAnnual: number;
  sharePrice: number | null;
  payoutFrequencyCount: number;
  payoutFrequencyLabel: string;
  appliedTaxRatePercent: number;
  appliedTaxLabel: string;
  annualGrossDividend: number;
  annualTaxAmount: number;
  annualAfterTaxDividend: number;
  perPayoutAfterTax: number;
  monthlyAverageAfterTax: number;
  quarterlyAverageAfterTax: number;
  grossYieldPercent: number | null;
  afterTaxYieldPercent: number | null;
  steps: CalculationStep[];
  notes: string[];
}

/* 9. 자동차 유지비 계산기 (월/연 토글·미입력 구분) */
export type MaintenanceDistanceMode = 'monthly' | 'annual';

export interface CarMaintenanceExtendedInput {
  distanceMode: MaintenanceDistanceMode;
  distanceKm: number; // 월간 또는 연간 주행거리
  efficiencyKmPerUnit: number; // km/L 또는 km/kWh
  fuelPricePerUnit: number; // 원/L 또는 원/kWh
  annualInsuranceWon: number | null; // null이면 미입력, 0이면 0원
  annualCarTaxWon: number | null;
  annualRepairMaintenanceWon: number | null;
  monthlyParkingTollOtherWon: number | null;
}

export interface MaintenanceCostBreakdownItem {
  id: string;
  label: string;
  status: 'calculated' | 'zero' | 'unentered';
  monthlyAmount: number | null;
  annualAmount: number | null;
  sharePercent: number | null;
}

export interface CarMaintenanceExtendedResult {
  distanceMode: MaintenanceDistanceMode;
  monthlyDistanceKm: number;
  annualDistanceKm: number;
  monthlyTotalWon: number;
  annualTotalWon: number;
  costPerKmWon: number;
  unenteredLabels: string[];
  breakdown: MaintenanceCostBreakdownItem[];
  steps: CalculationStep[];
  notes: string[];
}

/* 10. 자동차 할부·선수금 비교 계산기 */
export type CarInstallmentRepaymentType = 'equal-principal-interest' | 'equal-principal';

export interface CarInstallmentScenarioRow {
  downPaymentPercent: number;
  downPaymentWon: number;
  loanPrincipalWon: number;
  monthlyPaymentFirstWon: number;
  totalInterestWon: number;
  totalVehiclePurchaseCostWon: number; // 차량가 + 총 이자 (+ 부대비용 포함 시 합산)
  isUserSelection: boolean;
}

export interface CarInstallmentExtendedInput {
  vehiclePriceWon: number;
  downPaymentWon: number;
  termMonths: number;
  annualRatePercent: number; // 0 허용
  repaymentType: CarInstallmentRepaymentType;
  includeInitialFeesInPurchaseCost: boolean;
  acquisitionTaxAndFeesWon: number;
}

export interface CarInstallmentExtendedResult {
  vehiclePriceWon: number;
  downPaymentWon: number;
  downPaymentPercent: number;
  loanPrincipalWon: number;
  termMonths: number;
  annualRatePercent: number;
  repaymentType: CarInstallmentRepaymentType;
  firstMonthPaymentWon: number;
  lastMonthPaymentWon: number;
  totalInterestWon: number;
  totalLoanRepaymentWon: number; // 원금 + 이자
  includeInitialFeesInPurchaseCost: boolean;
  acquisitionTaxAndFeesWon: number;
  initialCashOutflowWon: number; // 선수금 + (체크 시 취등록세 등)
  totalVehiclePurchaseCostWon: number;
  scenarios: CarInstallmentScenarioRow[];
  steps: CalculationStep[];
  notes: string[];
}
