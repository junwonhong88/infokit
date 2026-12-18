import type {CalculationStep} from './calculator';

/* =========================
 * 1. 금융·대출 분야 5종
 * ========================= */
export type LoanRepaymentMethod =
  | 'equal-principal-interest'
  | 'equal-principal'
  | 'bullet';

export interface AmortizationScheduleRow {
  month: number;
  principalPayment: number;
  interestPayment: number;
  totalPayment: number;
  remainingBalance: number;
  cumulativeInterest: number;
  isGracePeriod: boolean;
}

export interface LoanInterestInput {
  principal: number;
  annualRatePercent: number;
  termMonths: number;
  graceMonths: number;
  repaymentMethod: LoanRepaymentMethod;
}

export interface LoanInterestResult {
  principal: number;
  annualRatePercent: number;
  termMonths: number;
  graceMonths: number;
  repaymentMethod: LoanRepaymentMethod;
  repaymentMethodLabel: string;
  firstMonthPayment: number;
  lastRepaymentMonthPayment: number;
  averageMonthlyPayment: number;
  totalInterest: number;
  totalRepayment: number;
  interestToPrincipalPercent: number;
  schedule: AmortizationScheduleRow[];
  steps: CalculationStep[];
  notes: string[];
}

export interface LoanComparisonInput {
  principal: number;
  annualRatePercent: number;
  termMonths: number;
  graceMonths: number;
}

export interface LoanComparisonMethodSummary {
  method: 'equal-principal-interest' | 'equal-principal';
  label: string;
  firstMonthPayment: number;
  afterGraceFirstPayment: number;
  lastMonthPayment: number;
  averageMonthlyPayment: number;
  totalInterest: number;
  totalRepayment: number;
  schedule: AmortizationScheduleRow[];
}

export interface LoanComparisonResult {
  principal: number;
  annualRatePercent: number;
  termMonths: number;
  graceMonths: number;
  equalPayment: LoanComparisonMethodSummary;
  equalPrincipal: LoanComparisonMethodSummary;
  interestSavingsWithEqualPrincipal: number;
  firstMonthDifference: number;
  monthlyComparisonRows: Array<{
    month: number;
    epiPayment: number;
    epiInterest: number;
    epPayment: number;
    epInterest: number;
  }>;
  steps: CalculationStep[];
  notes: string[];
}

export type DepositProductType = 'deposit' | 'installment';
export type InterestCompoundingType = 'simple' | 'compound';
export type DepositTaxType =
  | 'normal_154'
  | 'mutual_2026_14'
  | 'mutual_2026_50'
  | 'tax_free_0';

export interface DepositInterestInput {
  productType: DepositProductType;
  amount: number; // 예치금(예금) 또는 월 납입액(적금)
  termMonths: number;
  annualRatePercent: number;
  compoundingType: InterestCompoundingType;
  taxType: DepositTaxType;
}

export interface DepositInterestResult {
  productType: DepositProductType;
  amount: number;
  termMonths: number;
  annualRatePercent: number;
  compoundingType: InterestCompoundingType;
  taxType: DepositTaxType;
  taxRatePercent: number;
  taxLabel: string;
  totalPrincipal: number;
  preTaxInterest: number;
  incomeTax: number;
  localOrSpecialTax: number;
  totalTax: number;
  afterTaxInterest: number;
  maturityAmount: number;
  effectiveAfterTaxYieldPercent: number;
  steps: CalculationStep[];
  notes: string[];
}

export type DsrLoanCategory = 'mortgage' | 'credit' | 'other';
export type DsrRateType = 'variable' | 'mixed_5y' | 'periodic_5y' | 'fixed';
export type DsrRegionType = 'metropolitan_regulated' | 'non_metropolitan';
export type DsrInstitutionType = 'bank' | 'non_bank';

export interface DsrExistingLoanItem {
  id: string;
  name: string;
  category: DsrLoanCategory;
  balance: number;
  annualRatePercent: number;
  remainingMonths: number;
  repaymentMethod: LoanRepaymentMethod;
  rateType: DsrRateType;
}

export interface DsrInput {
  annualIncome: number;
  institutionType: DsrInstitutionType;
  regionType: DsrRegionType;
  existingLoans: DsrExistingLoanItem[];
  newLoanCategory: DsrLoanCategory;
  newLoanAmount: number;
  newLoanRatePercent: number;
  newLoanTermMonths: number;
  newLoanRepaymentMethod: LoanRepaymentMethod;
  newLoanRateType: DsrRateType;
}

export interface DsrResult {
  annualIncome: number;
  institutionType: DsrInstitutionType;
  dsrLimitPercent: number;
  regionType: DsrRegionType;
  existingAnnualService: number;
  newLoanBaseAnnualService: number;
  newLoanStressAnnualService: number;
  totalBaseAnnualService: number;
  totalStressAnnualService: number;
  baseDsrPercent: number;
  stressDsrPercent: number;
  appliedStressAddonPercent: number;
  appliedStressRatePercent: number;
  isWithinBaseLimit: boolean;
  isWithinStressLimit: boolean;
  estimatedMaxNewLoanAtStressLimit: number;
  remainingAnnualCapacity: number;
  steps: CalculationStep[];
  notes: string[];
}

export interface CardInstallmentInput {
  paymentAmount: number;
  installmentMonths: number;
  annualFeeRatePercent: number;
  isInterestFree: boolean;
}

export interface CardInstallmentRow {
  month: number;
  principalPayment: number;
  feePayment: number;
  totalPayment: number;
  remainingBalance: number;
}

export interface CardInstallmentResult {
  paymentAmount: number;
  installmentMonths: number;
  annualFeeRatePercent: number;
  isInterestFree: boolean;
  monthlyPrincipalBase: number;
  firstMonthTotal: number;
  averageMonthlyTotal: number;
  totalFee: number;
  totalPayable: number;
  interestBearingTotalFeeForComparison: number;
  schedule: CardInstallmentRow[];
  steps: CalculationStep[];
  notes: string[];
}

/* =========================
 * 2. 부동산 분야 6종
 * ========================= */
export type HousingRegionRegulation = 'regulated' | 'non_regulated';
export type HousingCountStatus = 'none' | 'one_dispose' | 'one_keep' | 'multi';

export interface MortgageInput {
  propertyPrice: number;
  ownCash: number;
  desiredLoanAmount: number;
  annualIncome: number;
  existingAnnualDebtService: number;
  annualRatePercent: number;
  termYears: number;
  repaymentMethod: 'equal-principal-interest' | 'equal-principal';
  regionType: HousingRegionRegulation;
  housingCount: HousingCountStatus;
  isFirstTimeBuyer: boolean;
}

export interface MortgageResult {
  propertyPrice: number;
  ownCash: number;
  desiredLoanAmount: number;
  ltvMaxPercent: number;
  ltvCapWon: number | null;
  ltvMaxLoanAmount: number;
  dsrLimitPercent: number;
  stressAddonPercent: number;
  dsrMaxAnnualServiceForNewLoan: number;
  dsrMaxLoanAmount: number | null;
  recommendedMaxLoanAmount: number;
  appliedLoanForRepayment: number;
  firstMonthPayment: number;
  lastMonthPayment: number;
  totalInterest: number;
  totalRepayment: number;
  totalRequiredCashWithPurchase: number;
  cashShortfallOrSurplus: number;
  estimatedAcquisitionTaxRef: number;
  steps: CalculationStep[];
  notes: string[];
}

export interface JeonseLoanInput {
  jeonseDeposit: number;
  loanAmount: number;
  ownCapital: number;
  annualRatePercent: number;
  termMonths: number;
  repaymentMethod: 'bullet' | 'equal-principal-interest' | 'equal-principal';
}

export interface JeonseLoanResult {
  jeonseDeposit: number;
  loanAmount: number;
  ownCapital: number;
  loanRatioPercent: number;
  annualInterest: number;
  firstMonthInterest: number;
  firstMonthTotalPayment: number;
  totalInterest: number;
  totalRepayment: number;
  depositShortfallOrSurplus: number;
  rangeComparisons: Array<{
    loanAmount: number;
    monthlyInterest: number;
    annualInterest: number;
    totalInterest: number;
  }>;
  steps: CalculationStep[];
  notes: string[];
}

export interface JeonseVsRentInput {
  jeonseDeposit: number;
  jeonseLoanAmount: number;
  jeonseLoanRatePercent: number;
  monthlyRentDeposit: number;
  monthlyRentAmount: number;
  monthlyRentLoanAmount: number;
  monthlyRentLoanRatePercent: number;
  opportunityCostRatePercent: number;
  residenceMonths: number;
  monthlyManagementFeeDiff: number;
}

export interface JeonseVsRentResult {
  jeonseMonthlyLoanInterest: number;
  jeonseOwnCash: number;
  jeonseMonthlyOpportunityCost: number;
  jeonseMonthlyTotalCost: number;
  rentMonthlyRent: number;
  rentMonthlyLoanInterest: number;
  rentOwnCash: number;
  rentMonthlyOpportunityCost: number;
  rentMonthlyTotalCost: number;
  cheaperOption: 'jeonse' | 'rent' | 'equal';
  monthlyCostDifference: number;
  totalPeriodCostDifference: number;
  jeonsePeriodTotalCost: number;
  rentPeriodTotalCost: number;
  impliedConversionRatePercent: number;
  rateSensitivityRows: Array<{
    ratePercent: number;
    jeonseMonthly: number;
    rentMonthly: number;
    winnerLabel: string;
  }>;
  steps: CalculationStep[];
  notes: string[];
}

export type RealEstateTransactionType = 'sale' | 'jeonse' | 'monthly';
export type RealEstatePropertyType = 'housing' | 'officetel_residential' | 'commercial_land';

export interface RealEstateFeeInput {
  propertyType: RealEstatePropertyType;
  transactionType: RealEstateTransactionType;
  transactionAmount: number; // 매매가 또는 보증금
  monthlyRent: number;
  agreedRatePercent: number | null;
  includeVat: boolean;
  vatRatePercent: number;
}

export interface RealEstateFeeResult {
  propertyType: RealEstatePropertyType;
  transactionType: RealEstateTransactionType;
  conversionUsed100vs70: 'none' | 'x100' | 'x70';
  calculatedBaseAmount: number;
  maxRatePercent: number;
  capLimitAmount: number | null;
  statutoryMaxFee: number;
  appliedRatePercent: number;
  baseBrokerageFee: number;
  vatAmount: number;
  totalFeeWithVat: number;
  steps: CalculationStep[];
  notes: string[];
}

export type AcquisitionPropertyType = 'housing' | 'officetel' | 'commercial' | 'land';
export type AcquisitionBuyerType = 'individual' | 'corporate';
export type AcquisitionHousingCount = '1' | '2' | '3' | '4_or_more';
export type AcquisitionAreaTier = 'under_85' | 'over_85';

export interface AcquisitionTaxInput {
  propertyType: AcquisitionPropertyType;
  buyerType: AcquisitionBuyerType;
  housingCount: AcquisitionHousingCount;
  isRegulatedArea: boolean;
  isFirstTimeBuyer: boolean;
  isYoungFirstTimeOrDepopulation: boolean;
  areaTier: AcquisitionAreaTier;
  purchasePrice: number;
  hasSpecialExemptionPossibility: boolean;
}

export interface AcquisitionTaxResult {
  purchasePrice: number;
  acquisitionRatePercent: number;
  localEducationRatePercent: number;
  ruralSpecialRatePercent: number;
  rawAcquisitionTax: number;
  firstTimeReductionAmount: number;
  acquisitionTax: number;
  localEducationTax: number;
  ruralSpecialTax: number;
  totalTax: number;
  effectiveTotalRatePercent: number;
  needsLocalConfirmation: boolean;
  confirmationNotice?: string;
  steps: CalculationStep[];
  notes: string[];
}

export type AreaUnit = 'sqm' | 'pyeong' | 'sqft';

export interface AreaConverterInput {
  sourceUnit: AreaUnit;
  value: number;
}

export interface AreaConverterResult {
  sourceUnit: AreaUnit;
  inputValue: number;
  sqm: number;
  pyeong: number;
  sqft: number;
  quickComparisonRows: Array<{
    pyeong: number;
    sqm: number;
    sqft: number;
  }>;
  steps: CalculationStep[];
  notes: string[];
}

/* =========================
 * 3. 자동차 분야 5종
 * ========================= */
export interface CarLoanInput {
  vehiclePrice: number;
  downPayment: number;
  annualRatePercent: number;
  termMonths: number;
  repaymentMethod: 'equal-principal-interest' | 'equal-principal';
  includeAcquisitionTaxRef: boolean;
  acquisitionTaxAmount: number;
}

export interface CarLoanResult {
  vehiclePrice: number;
  downPayment: number;
  loanPrincipal: number;
  annualRatePercent: number;
  termMonths: number;
  repaymentMethod: 'equal-principal-interest' | 'equal-principal';
  firstMonthPayment: number;
  lastMonthPayment: number;
  totalInterest: number;
  totalInstallmentCost: number;
  totalInitialCashNeeded: number;
  schedule: AmortizationScheduleRow[];
  steps: CalculationStep[];
  notes: string[];
}

export type CarConditionType = 'new' | 'used';
export type CarVehicleCategory =
  | 'non_biz_passenger'
  | 'compact_passenger'
  | 'non_biz_van_truck'
  | 'business_vehicle';
export type CarReductionType =
  | 'none'
  | 'compact'
  | 'ev_hydrogen'
  | 'multi_child_2'
  | 'multi_child_3_passenger'
  | 'multi_child_3_7plus';

export interface CarAcquisitionTaxInput {
  conditionType: CarConditionType;
  vehiclePrice: number;
  vehicleCategory: CarVehicleCategory;
  reductionType: CarReductionType;
}

export interface CarAcquisitionTaxResult {
  vehiclePrice: number;
  baseRatePercent: number;
  rawTax: number;
  reductionLabel: string;
  reductionAmount: number;
  finalAcquisitionTax: number;
  effectiveRatePercent: number;
  steps: CalculationStep[];
  notes: string[];
}

export type CarTaxVehicleType =
  | 'non_biz_passenger'
  | 'biz_passenger'
  | 'ev_non_biz'
  | 'ev_biz'
  | 'non_biz_van'
  | 'non_biz_truck_small';
export type CarAnnualPrepayMonth = 'none' | 'jan' | 'mar' | 'jun' | 'sep';

export interface CarTaxInput {
  vehicleType: CarTaxVehicleType;
  displacementCc: number;
  registrationYear: number;
  taxYear: number;
  prepayMonth: CarAnnualPrepayMonth;
}

export interface CarTaxResult {
  vehicleTypeLabel: string;
  vehicleAgeYears: number;
  ageReductionRatePercent: number;
  baseTaxAnnualBeforeAge: number;
  baseTaxAfterAge: number;
  localEducationTax: number;
  annualTaxTotal: number;
  firstHalfBill: number;
  secondHalfBill: number;
  prepayMonth: CarAnnualPrepayMonth;
  prepayEffectiveDiscountPercent: number;
  prepayDiscountAmount: number;
  prepayPayableAmount: number;
  steps: CalculationStep[];
  notes: string[];
}

export type FuelTypeOption = 'gasoline' | 'diesel' | 'lpg' | 'electric' | 'hybrid';

export interface CarMaintenanceInput {
  fuelType: FuelTypeOption;
  monthlyDistanceKm: number;
  fuelEfficiency: number; // km/L or km/kWh
  fuelPricePerUnit: number;
  annualInsurance: number;
  annualCarTax: number;
  monthlyMaintenance: number;
  monthlyParking: number;
  monthlyOther: number;
}

export interface CarMaintenanceResult {
  monthlyFuelCost: number;
  annualFuelCost: number;
  monthlyFixedAndOtherCost: number;
  annualFixedAndOtherCost: number;
  monthlyTotalCost: number;
  annualTotalCost: number;
  costPerKm: number;
  fuelSharePercent: number;
  fixedSharePercent: number;
  steps: CalculationStep[];
  notes: string[];
}

export interface CarPurchaseComparisonInput {
  vehiclePrice: number;
  conditionType: CarConditionType;
  holdingMonths: number;
  expectedResaleValue: number;
  // 현금 구매
  cashPurchaseTax: number;
  // 할부 구매
  installmentDownPayment: number;
  installmentRatePercent: number;
  installmentMonths: number;
  installmentPurchaseTax: number;
  // 리스
  leaseDepositOrPrepay: number;
  leaseMonthlyFee: number;
  leaseResidualBuyoutOrEnd: number;
  // 장기렌트
  rentDepositOrPrepay: number;
  rentMonthlyFee: number;
  // 공통/선택 보유비 (미입력 0원 시 임의 추정 금지)
  annualInsuranceOwned: number | null;
  annualTaxOwned: number | null;
  leaseIncludesInsurance: boolean;
  leaseIncludesTax: boolean;
}

export interface CarPurchaseOptionSummary {
  key: 'cash' | 'installment' | 'lease' | 'rent';
  label: string;
  monthlyOutflow: number;
  grossTotalSpend: number;
  resaleCredit: number;
  netHoldingCost: number;
  includedSummary: string;
  excludedItems: string[];
}

export interface CarPurchaseComparisonResult {
  holdingMonths: number;
  options: CarPurchaseOptionSummary[];
  lowestNetCostOptionKey: 'cash' | 'installment' | 'lease' | 'rent';
  excludedItemsNotice: string;
  steps: CalculationStep[];
  notes: string[];
}
