import {
  AU_POLICY,
  BR_POLICY_2026,
  CA_POLICY_2026,
  CN_POLICY_2026,
  DE_POLICY_2026,
  ES_POLICY_2026,
  FR_POLICY_2026,
  IN_POLICY_2026,
  JP_POLICY_2026,
  UK_POLICY_2026_27,
  US_POLICY_2026,
  type AuFinancialYear,
  type TaxBracket,
  type UkTaxRegion,
  type UsFilingStatus,
} from '../data/policy/globalPolicyData';

function sumProgressiveBrackets(taxableIncome: number, brackets: TaxBracket[]): {
  tax: number;
  marginalRate: number;
} {
  const safe = Math.max(0, Number.isFinite(taxableIncome) ? taxableIncome : 0);
  if (safe === 0) return {tax: 0, marginalRate: brackets[0]?.rate ?? 0};
  let tax = 0;
  let marginalRate = brackets[0]?.rate ?? 0;
  for (const b of brackets) {
    if (safe <= b.min) break;
    const slice = Math.min(safe, b.max) - b.min;
    if (slice > 0) {
      tax += slice * b.rate;
      marginalRate = b.rate;
    }
  }
  return {tax, marginalRate};
}

// ==================== UNITED STATES ====================
export function calculateUsFederalTax(input: {
  grossAnnualIncome: number;
  filingStatus: UsFilingStatus;
  preTax401k: number;
  otherPreTaxDeductions: number;
}) {
  const gross = Math.max(0, input.grossAnnualIncome);
  const k401 = Math.min(gross, Math.max(0, input.preTax401k));
  const other = Math.max(0, input.otherPreTaxDeductions);
  const agi = Math.max(0, gross - k401 - other);
  const stdDeduction = US_POLICY_2026.standardDeduction[input.filingStatus];
  const taxableIncome = Math.max(0, agi - stdDeduction);
  const {tax: federalTax, marginalRate} = sumProgressiveBrackets(
    taxableIncome,
    US_POLICY_2026.brackets[input.filingStatus]
  );
  const ssWages = Math.min(gross, US_POLICY_2026.fica.socialSecurityWageBase);
  const socialSecurityTax = ssWages * US_POLICY_2026.fica.socialSecurityRate;
  const medicareTax = gross * US_POLICY_2026.fica.medicareRate;
  const totalFica = socialSecurityTax + medicareTax;
  return {
    gross,
    agi,
    standardDeduction: stdDeduction,
    taxableIncome,
    federalTax,
    socialSecurityTax,
    medicareTax,
    totalFica,
    totalTax: federalTax + totalFica,
    marginalRatePercent: marginalRate * 100,
    effectiveFederalRatePercent: gross > 0 ? (federalTax / gross) * 100 : 0,
  };
}

export function calculateUsStateTax(input: {
  grossAnnualIncome: number;
  stateCode: string;
  preTaxDeductions: number;
}) {
  const rule =
    US_POLICY_2026.verifiedStates.find((s) => s.code === input.stateCode) ??
    US_POLICY_2026.verifiedStates[0];
  const taxable = Math.max(0, input.grossAnnualIncome - Math.max(0, input.preTaxDeductions));
  const stateTax = rule.type === 'none' ? 0 : taxable * rule.rate;
  return {
    state: rule,
    taxableAmount: taxable,
    stateTax,
    effectiveRatePercent: input.grossAnnualIncome > 0 ? (stateTax / input.grossAnnualIncome) * 100 : 0,
  };
}

export function calculateUsPaycheck(input: {
  annualSalary: number;
  payPeriodsPerYear: number;
  filingStatus: UsFilingStatus;
  stateCode: string;
  preTax401kPercent: number;
  otherPreTaxAnnual: number;
}) {
  const gross = Math.max(0, input.annualSalary);
  const periods = Math.max(1, input.payPeriodsPerYear);
  const raw401k = (gross * Math.max(0, Math.min(100, input.preTax401kPercent))) / 100;
  const k401 = Math.min(raw401k, US_POLICY_2026.retirement401k.electiveDeferralLimit);
  const fed = calculateUsFederalTax({
    grossAnnualIncome: gross,
    filingStatus: input.filingStatus,
    preTax401k: k401,
    otherPreTaxDeductions: input.otherPreTaxAnnual,
  });
  const state = calculateUsStateTax({
    grossAnnualIncome: gross,
    stateCode: input.stateCode,
    preTaxDeductions: k401 + input.otherPreTaxAnnual,
  });
  const annualNet = Math.max(0, gross - k401 - input.otherPreTaxAnnual - fed.totalTax - state.stateTax);
  return {
    annualGross: gross,
    annual401k: k401,
    annualFederalTax: fed.federalTax,
    annualFica: fed.totalFica,
    annualStateTax: state.stateTax,
    annualNet,
    perPaycheckGross: gross / periods,
    perPaycheck401k: k401 / periods,
    perPaycheckFederal: fed.federalTax / periods,
    perPaycheckFica: fed.totalFica / periods,
    perPaycheckState: state.stateTax / periods,
    perPaycheckNet: annualNet / periods,
    stateRule: state.state,
  };
}

export function calculateUs401k(input: {
  currentBalance: number;
  annualSalary: number;
  employeePercent: number;
  employerMatchPercent: number;
  annualReturnPercent: number;
  yearsToGrow: number;
  age50OrOlder: boolean;
}) {
  const salary = Math.max(0, input.annualSalary);
  const maxEmployee =
    US_POLICY_2026.retirement401k.electiveDeferralLimit +
    (input.age50OrOlder ? US_POLICY_2026.retirement401k.catchUpAge50Plus : 0);
  const desiredEmployee = (salary * Math.max(0, Math.min(100, input.employeePercent))) / 100;
  const employeeAnnual = Math.min(desiredEmployee, maxEmployee);
  const employerAnnual = (salary * Math.max(0, Math.min(100, input.employerMatchPercent))) / 100;
  const totalAnnual = employeeAnnual + employerAnnual;
  const r = Math.max(0, input.annualReturnPercent) / 100;
  const years = Math.max(0, Math.min(60, Math.round(input.yearsToGrow)));

  let balance = Math.max(0, input.currentBalance);
  for (let i = 0; i < years; i++) {
    balance = (balance + totalAnnual) * (1 + r);
  }
  const totalContributed = Math.max(0, input.currentBalance) + totalAnnual * years;
  return {
    annualCap: maxEmployee,
    employeeAnnual,
    employerAnnual,
    totalAnnual,
    projectedBalance: balance,
    totalContributed,
    projectedGrowth: Math.max(0, balance - totalContributed),
    capped: desiredEmployee > maxEmployee,
  };
}

// ==================== UNITED KINGDOM ====================
export function getUkPersonalAllowance(annualIncome: number): number {
  const safe = Math.max(0, annualIncome);
  if (safe <= UK_POLICY_2026_27.personalAllowanceTaperStart) {
    return UK_POLICY_2026_27.personalAllowance;
  }
  const reduction = (safe - UK_POLICY_2026_27.personalAllowanceTaperStart) / 2;
  return Math.max(0, UK_POLICY_2026_27.personalAllowance - reduction);
}

export function calculateUkIncomeTax(input: {
  annualGrossIncome: number;
  region: UkTaxRegion;
  pensionAnnual?: number;
}) {
  const gross = Math.max(0, input.annualGrossIncome);
  const pension = Math.min(gross, Math.max(0, input.pensionAnnual ?? 0));
  const adjustedNet = Math.max(0, gross - pension);
  const personalAllowance = getUkPersonalAllowance(adjustedNet);
  const taxableIncome = Math.max(0, adjustedNet - personalAllowance);
  const {tax: incomeTax, marginalRate} = sumProgressiveBrackets(
    taxableIncome,
    UK_POLICY_2026_27.taxableBands[input.region]
  );
  return {
    gross,
    adjustedNet,
    personalAllowance,
    taxableIncome,
    incomeTax,
    marginalRatePercent: marginalRate * 100,
    effectiveRatePercent: gross > 0 ? (incomeTax / gross) * 100 : 0,
  };
}

export function calculateUkNationalInsurance(input: {
  annualEarnings: number;
  type: 'employee' | 'self-employed';
}) {
  const earn = Math.max(0, input.annualEarnings);
  const cfg =
    input.type === 'employee'
      ? {
          low: UK_POLICY_2026_27.nationalInsurance.class1Employee.primaryThreshold,
          high: UK_POLICY_2026_27.nationalInsurance.class1Employee.upperEarningsLimit,
          main: UK_POLICY_2026_27.nationalInsurance.class1Employee.mainRate,
          upper: UK_POLICY_2026_27.nationalInsurance.class1Employee.upperRate,
        }
      : {
          low: UK_POLICY_2026_27.nationalInsurance.class4SelfEmployed.lowerProfitsLimit,
          high: UK_POLICY_2026_27.nationalInsurance.class4SelfEmployed.upperProfitsLimit,
          main: UK_POLICY_2026_27.nationalInsurance.class4SelfEmployed.mainRate,
          upper: UK_POLICY_2026_27.nationalInsurance.class4SelfEmployed.upperRate,
        };
  const mainSlice = Math.max(0, Math.min(earn, cfg.high) - cfg.low);
  const upperSlice = Math.max(0, earn - cfg.high);
  const mainNi = mainSlice * cfg.main;
  const upperNi = upperSlice * cfg.upper;
  const totalNi = mainNi + upperNi;
  return {
    annualEarnings: earn,
    mainNi,
    upperNi,
    totalNi,
    effectiveRatePercent: earn > 0 ? (totalNi / earn) * 100 : 0,
  };
}

export function calculateUkTakeHome(input: {
  annualGrossSalary: number;
  region: UkTaxRegion;
  pensionPercent: number;
}) {
  const gross = Math.max(0, input.annualGrossSalary);
  const pensionAnnual = (gross * Math.max(0, Math.min(100, input.pensionPercent))) / 100;
  const tax = calculateUkIncomeTax({annualGrossIncome: gross, region: input.region, pensionAnnual});
  const ni = calculateUkNationalInsurance({annualEarnings: gross, type: 'employee'});
  const annualNet = Math.max(0, gross - pensionAnnual - tax.incomeTax - ni.totalNi);
  return {
    annualGross: gross,
    annualPension: pensionAnnual,
    annualIncomeTax: tax.incomeTax,
    personalAllowance: tax.personalAllowance,
    annualNi: ni.totalNi,
    annualNet,
    monthlyNet: annualNet / 12,
    weeklyNet: annualNet / 52,
    effectiveDeductionPercent: gross > 0 ? ((gross - annualNet) / gross) * 100 : 0,
  };
}

export function calculateUkSdlt(input: {
  propertyPrice: number;
  buyerType: 'standard' | 'first-time' | 'additional';
  nonUkResident: boolean;
}) {
  const price = Math.max(0, input.propertyPrice);
  const cfg = UK_POLICY_2026_27.sdltEnglandNi;
  let baseSdlt = 0;

  if (input.buyerType === 'first-time' && price <= cfg.firstTimeBuyerMaxPrice) {
    baseSdlt = Math.max(0, price - cfg.firstTimeBuyerZeroLimit) * cfg.firstTimeBuyerRate;
  } else {
    baseSdlt = sumProgressiveBrackets(price, cfg.standardBands).tax;
  }

  const additionalSurcharge =
    input.buyerType === 'additional' ? price * cfg.additionalPropertySurcharge : 0;
  const nonResidentSurcharge = input.nonUkResident ? price * cfg.nonResidentSurcharge : 0;
  const totalSdlt = baseSdlt + additionalSurcharge + nonResidentSurcharge;
  return {
    propertyPrice: price,
    baseSdlt,
    additionalSurcharge,
    nonResidentSurcharge,
    totalSdlt,
    effectiveRatePercent: price > 0 ? (totalSdlt / price) * 100 : 0,
  };
}

// ==================== GERMANY ====================
export function calculateDeSocialSecurity(input: {
  monthlyGross: number;
  healthAdditionalRatePercent: number;
  childlessAge23Plus: boolean;
}) {
  const gross = Math.max(0, input.monthlyGross);
  const rvBase = Math.min(gross, DE_POLICY_2026.bbgMonthly.pensionUnemployment);
  const kvBase = Math.min(gross, DE_POLICY_2026.bbgMonthly.healthCare);
  const addRateEmp = Math.max(0, input.healthAdditionalRatePercent) / 100 / 2;

  const pensionEmp = rvBase * DE_POLICY_2026.rates.pensionEmployee;
  const unemploymentEmp = rvBase * DE_POLICY_2026.rates.unemploymentEmployee;
  const healthEmp = kvBase * (DE_POLICY_2026.rates.healthGeneralEmployee + addRateEmp);
  const careEmp =
    kvBase *
    (DE_POLICY_2026.rates.careEmployeeOneChild +
      (input.childlessAge23Plus ? DE_POLICY_2026.rates.careChildlessSurchargeEmployee : 0));

  const totalEmployee = pensionEmp + unemploymentEmp + healthEmp + careEmp;
  const totalEmployer =
    pensionEmp +
    unemploymentEmp +
    healthEmp +
    kvBase * DE_POLICY_2026.rates.careEmployeeOneChild;

  return {
    monthlyGross: gross,
    pensionEmp,
    unemploymentEmp,
    healthEmp,
    careEmp,
    totalEmployee,
    totalEmployer,
    employeeSharePercent: gross > 0 ? (totalEmployee / gross) * 100 : 0,
  };
}

/** Approximate 2026 German income tax using verified Grundfreibetrag and top thresholds. */
export function calculateDeIncomeTaxApprox(input: {
  annualTaxableIncome: number;
  splittingJoint: boolean;
}) {
  const z = input.splittingJoint ? Math.max(0, input.annualTaxableIncome) / 2 : Math.max(0, input.annualTaxableIncome);
  const gfb = DE_POLICY_2026.grundfreibetragSingle;
  let taxPerPerson = 0;
  if (z <= gfb) {
    taxPerPerson = 0;
  } else if (z <= 17_799) {
    const ratio = (z - gfb) / (17_799 - gfb);
    const avgRate = 0.14 + ratio * ((0.24 - 0.14) / 2);
    taxPerPerson = (z - gfb) * avgRate;
  } else if (z <= DE_POLICY_2026.topRate42ThresholdSingle) {
    const base = (17_799 - gfb) * 0.19;
    const ratio = (z - 17_799) / (DE_POLICY_2026.topRate42ThresholdSingle - 17_799);
    const avgRate = 0.24 + ratio * ((0.42 - 0.24) / 2);
    taxPerPerson = base + (z - 17_799) * avgRate;
  } else if (z <= DE_POLICY_2026.richTax45ThresholdSingle) {
    const base =
      (17_799 - gfb) * 0.19 +
      (DE_POLICY_2026.topRate42ThresholdSingle - 17_799) * 0.33;
    taxPerPerson = base + (z - DE_POLICY_2026.topRate42ThresholdSingle) * 0.42;
  } else {
    const base =
      (17_799 - gfb) * 0.19 +
      (DE_POLICY_2026.topRate42ThresholdSingle - 17_799) * 0.33 +
      (DE_POLICY_2026.richTax45ThresholdSingle - DE_POLICY_2026.topRate42ThresholdSingle) * 0.42;
    taxPerPerson = base + (z - DE_POLICY_2026.richTax45ThresholdSingle) * 0.45;
  }
  const annualTax = input.splittingJoint ? taxPerPerson * 2 : taxPerPerson;
  return {
    annualTaxableIncome: Math.max(0, input.annualTaxableIncome),
    annualTax,
    effectiveRatePercent:
      input.annualTaxableIncome > 0 ? (annualTax / input.annualTaxableIncome) * 100 : 0,
  };
}

// ==================== JAPAN (2026 / 令和8年) ====================
export function calculateJpSalaryDeduction2026(annualGrossYen: number): number {
  const g = Math.max(0, annualGrossYen);
  if (g <= 2_200_000) return Math.min(g, 740_000);
  if (g <= 3_600_000) return g * 0.30 + 80_000;
  if (g <= 6_600_000) return g * 0.20 + 440_000;
  if (g <= 8_500_000) return g * 0.10 + 1_100_000;
  return 1_950_000;
}

export function calculateJpBasicDeduction2026(totalIncomeYen: number): number {
  if (totalIncomeYen <= 23_500_000) return 1_040_000;
  if (totalIncomeYen <= 24_000_000) return 690_000;
  if (totalIncomeYen <= 25_000_000) return 340_000;
  return 0;
}

export function calculateJpIncomeTax2026(input: {
  annualGrossSalaryYen: number;
  socialInsuranceAndOtherDeductionsYen: number;
}) {
  const gross = Math.max(0, input.annualGrossSalaryYen);
  const salaryDeduction = calculateJpSalaryDeduction2026(gross);
  const salaryIncome = Math.max(0, gross - salaryDeduction);
  const basicDeduction = calculateJpBasicDeduction2026(salaryIncome);
  const otherDed = Math.max(0, input.socialInsuranceAndOtherDeductionsYen);
  const taxableRaw = Math.max(0, salaryIncome - basicDeduction - otherDed);
  const taxableRounded = Math.floor(taxableRaw / 1000) * 1000;
  const {tax: baseIncomeTax, marginalRate} = sumProgressiveBrackets(
    taxableRounded,
    JP_POLICY_2026.incomeTaxBrackets
  );
  const reconstructionSurtax = Math.floor(baseIncomeTax * JP_POLICY_2026.reconstructionSurtaxRate);
  const totalTax = Math.floor(baseIncomeTax) + reconstructionSurtax;
  return {
    gross,
    salaryDeduction: Math.round(salaryDeduction),
    salaryIncome: Math.round(salaryIncome),
    basicDeduction,
    taxableIncome: taxableRounded,
    baseIncomeTax: Math.floor(baseIncomeTax),
    reconstructionSurtax,
    totalIncomeTax: totalTax,
    marginalRatePercent: marginalRate * 100,
    effectiveRatePercent: gross > 0 ? (totalTax / gross) * 100 : 0,
  };
}

export function calculateJpResidentTax2026(input: {
  previousYearGrossSalaryYen: number;
  socialInsuranceAndOtherDeductionsYen: number;
}) {
  const gross = Math.max(0, input.previousYearGrossSalaryYen);
  const salaryDeduction = calculateJpSalaryDeduction2026(gross);
  const salaryIncome = Math.max(0, gross - salaryDeduction);
  const taxable = Math.max(
    0,
    Math.floor(
      (salaryIncome -
        JP_POLICY_2026.residentTax.basicDeduction -
        Math.max(0, input.socialInsuranceAndOtherDeductionsYen)) /
        1000
    ) * 1000
  );
  const incomeLevy = Math.floor(taxable * JP_POLICY_2026.residentTax.flatRate);
  const perCapita = salaryIncome > 450_000 ? JP_POLICY_2026.residentTax.perCapitaEstimate : 0;
  return {
    salaryIncome: Math.round(salaryIncome),
    taxableIncome: taxable,
    incomeLevy,
    perCapita,
    annualResidentTax: incomeLevy + perCapita,
    monthlyEstimate: Math.round((incomeLevy + perCapita) / 12),
  };
}

// ==================== CHINA (2026) ====================
export function calculateCnIndividualIncomeTax(input: {
  annualGrossIncome: number;
  annualSocialInsuranceHousingFund: number;
  annualSpecialAdditionalDeductions: number;
}) {
  const gross = Math.max(0, input.annualGrossIncome);
  const si = Math.max(0, input.annualSocialInsuranceHousingFund);
  const extra = Math.max(0, input.annualSpecialAdditionalDeductions);
  const taxable = Math.max(0, gross - CN_POLICY_2026.annualStandardDeduction - si - extra);
  const {tax, marginalRate} = sumProgressiveBrackets(taxable, CN_POLICY_2026.brackets);
  const annualNet = Math.max(0, gross - si - tax);
  return {
    gross,
    taxableIncome: taxable,
    annualTax: tax,
    monthlyAvgTax: tax / 12,
    annualNet,
    monthlyAvgNet: annualNet / 12,
    marginalRatePercent: marginalRate * 100,
    effectiveRatePercent: gross > 0 ? (tax / gross) * 100 : 0,
  };
}

// ==================== FRANCE (2026) ====================
export function calculateFrIncomeTax2026(input: {
  annualTaxableIncome: number;
  parts: number;
}) {
  const income = Math.max(0, input.annualTaxableIncome);
  const parts = Math.max(1, input.parts);
  const perPart = income / parts;
  const {tax: taxPerPart, marginalRate} = sumProgressiveBrackets(
    perPart,
    FR_POLICY_2026.bracketsPerPart
  );
  const totalTax = taxPerPart * parts;
  return {
    annualTaxableIncome: income,
    parts,
    quotientFamilialIncome: perPart,
    totalTax,
    monthlyTax: totalTax / 12,
    marginalRatePercent: marginalRate * 100,
    effectiveRatePercent: income > 0 ? (totalTax / income) * 100 : 0,
  };
}

// ==================== CANADA (2026) ====================
export function calculateCaFederalTax2026(input: {
  annualTaxableIncome: number;
  rrspContribution: number;
}) {
  const gross = Math.max(0, input.annualTaxableIncome);
  const rrsp = Math.min(gross, Math.max(0, input.rrspContribution));
  const taxable = Math.max(0, gross - rrsp);
  const {tax: rawTax, marginalRate} = sumProgressiveBrackets(taxable, CA_POLICY_2026.brackets);

  let bpa = CA_POLICY_2026.bpa.max;
  if (taxable >= CA_POLICY_2026.bpa.phaseOutEnd) {
    bpa = CA_POLICY_2026.bpa.min;
  } else if (taxable > CA_POLICY_2026.bpa.phaseOutStart) {
    const ratio =
      (taxable - CA_POLICY_2026.bpa.phaseOutStart) /
      (CA_POLICY_2026.bpa.phaseOutEnd - CA_POLICY_2026.bpa.phaseOutStart);
    bpa = CA_POLICY_2026.bpa.max - ratio * (CA_POLICY_2026.bpa.max - CA_POLICY_2026.bpa.min);
  }
  const bpaCredit = bpa * CA_POLICY_2026.bpa.creditRate;
  const federalTax = Math.max(0, rawTax - bpaCredit);
  return {
    taxableIncome: taxable,
    bpa,
    bpaCredit,
    federalTax,
    marginalRatePercent: marginalRate * 100,
    effectiveRatePercent: gross > 0 ? (federalTax / gross) * 100 : 0,
  };
}

export function calculateCaRrsp2026(input: {
  priorYearEarnedIncome: number;
  unusedCarryForwardRoom: number;
  plannedContribution: number;
  marginalTaxRatePercent: number;
}) {
  const newRoom = Math.min(
    Math.max(0, input.priorYearEarnedIncome) * CA_POLICY_2026.rrsp.rate,
    CA_POLICY_2026.rrsp.maxDollarLimit
  );
  const totalAvailableRoom = newRoom + Math.max(0, input.unusedCarryForwardRoom);
  const deductible = Math.min(Math.max(0, input.plannedContribution), totalAvailableRoom);
  const estimatedTaxSavings = (deductible * Math.max(0, input.marginalTaxRatePercent)) / 100;
  return {
    newRoom,
    totalAvailableRoom,
    deductible,
    excessContribution: Math.max(0, input.plannedContribution - totalAvailableRoom),
    estimatedTaxSavings,
  };
}

// ==================== AUSTRALIA ====================
export function calculateAuTaxAndTakeHome(input: {
  annualGrossSalary: number;
  financialYear: AuFinancialYear;
  includeMedicareLevy: boolean;
}) {
  const gross = Math.max(0, input.annualGrossSalary);
  const {tax: incomeTax, marginalRate} = sumProgressiveBrackets(
    gross,
    AU_POLICY.residentBrackets[input.financialYear]
  );
  const medicareLevy = input.includeMedicareLevy ? gross * AU_POLICY.medicareLevyRate : 0;
  const superContribution =
    Math.min(gross, AU_POLICY.superAnnualCap2026_27) * AU_POLICY.superGuaranteeRate;
  const annualNet = Math.max(0, gross - incomeTax - medicareLevy);
  return {
    annualGross: gross,
    incomeTax,
    medicareLevy,
    totalTax: incomeTax + medicareLevy,
    superContribution,
    annualNet,
    monthlyNet: annualNet / 12,
    fortnightlyNet: annualNet / 26,
    marginalRatePercent: marginalRate * 100,
    effectiveRatePercent: gross > 0 ? ((incomeTax + medicareLevy) / gross) * 100 : 0,
  };
}

// ==================== INDIA (FY 2025-26 / 2026-27 New Regime) ====================
export function calculateInIncomeTaxNewRegime(input: {
  annualGrossIncome: number;
  isSalaried: boolean;
}) {
  const gross = Math.max(0, input.annualGrossIncome);
  const standardDeduction = input.isSalaried
    ? Math.min(gross, IN_POLICY_2026.standardDeductionSalaried)
    : 0;
  const taxable = Math.max(0, gross - standardDeduction);
  const {tax: slabTax, marginalRate} = sumProgressiveBrackets(
    taxable,
    IN_POLICY_2026.newRegimeSlabs
  );
  const rebate87a =
    taxable <= IN_POLICY_2026.section87aMaxTaxable
      ? Math.min(slabTax, IN_POLICY_2026.section87aMaxRebate)
      : 0;
  const taxAfterRebate = Math.max(0, slabTax - rebate87a);
  const cess = taxAfterRebate * IN_POLICY_2026.cessRate;
  const totalTax = taxAfterRebate + cess;
  const annualNet = Math.max(0, gross - totalTax);
  return {
    gross,
    standardDeduction,
    taxableIncome: taxable,
    slabTax,
    rebate87a,
    cess,
    totalTax,
    annualNet,
    monthlyNet: annualNet / 12,
    marginalRatePercent: marginalRate * 100,
    effectiveRatePercent: gross > 0 ? (totalTax / gross) * 100 : 0,
  };
}

export function calculateInEpf(input: {
  monthlyBasicPlusDa: number;
  restrictEmployerEpsToCeiling: boolean;
}) {
  const base = Math.max(0, input.monthlyBasicPlusDa);
  const employee = base * IN_POLICY_2026.epf.employeeRate;
  const epsBase = input.restrictEmployerEpsToCeiling
    ? Math.min(base, IN_POLICY_2026.epf.statutoryWageCeiling)
    : base;
  const employerEps = epsBase * IN_POLICY_2026.epf.employerEpsRate;
  const employerTotal12 = base * IN_POLICY_2026.epf.employeeRate;
  const employerEpf = Math.max(0, employerTotal12 - employerEps);
  return {
    employeeMonthly: employee,
    employerEpfMonthly: employerEpf,
    employerEpsMonthly: employerEps,
    totalMonthly: employee + employerTotal12,
    totalAnnual: (employee + employerTotal12) * 12,
  };
}

// ==================== BRAZIL (2026) ====================
export function calculateBrInss2026(monthlyGross: number) {
  const base = Math.min(Math.max(0, monthlyGross), BR_POLICY_2026.inss.ceiling);
  const {tax} = sumProgressiveBrackets(base, BR_POLICY_2026.inss.brackets);
  const discount = Math.min(tax, BR_POLICY_2026.inss.maxEmployeeDiscount);
  return {
    contributionBase: base,
    inssDiscount: discount,
    effectiveRatePercent: monthlyGross > 0 ? (discount / monthlyGross) * 100 : 0,
  };
}

export function calculateBrIrrfAndNet2026(input: {
  monthlyGross: number;
  dependents: number;
  otherDeductions: number;
}) {
  const gross = Math.max(0, input.monthlyGross);
  const inss = calculateBrInss2026(gross).inssDiscount;
  const depDeduction = Math.max(0, Math.round(input.dependents)) * BR_POLICY_2026.irrf.dependentDeduction;
  const taxableBase = Math.max(0, gross - inss - depDeduction - Math.max(0, input.otherDeductions));

  let standardIrrf = 0;
  let nominalRate = 0;
  for (const b of BR_POLICY_2026.irrf.brackets) {
    if (taxableBase > b.min && taxableBase <= b.max) {
      standardIrrf = Math.max(0, taxableBase * b.rate - b.deduction);
      nominalRate = b.rate;
      break;
    }
  }

  // Apply 2026 exemption rule (≤ R$ 5,000 zero tax; linear reduction R$ 5,000.01 – R$ 7,350)
  let irrf = standardIrrf;
  if (gross <= BR_POLICY_2026.irrf.zeroTaxGrossThreshold) {
    irrf = 0;
  } else if (gross <= BR_POLICY_2026.irrf.linearReductionEndGross) {
    const ratio =
      (BR_POLICY_2026.irrf.linearReductionEndGross - gross) /
      (BR_POLICY_2026.irrf.linearReductionEndGross - BR_POLICY_2026.irrf.zeroTaxGrossThreshold);
    irrf = standardIrrf * (1 - ratio);
  }

  const netSalary = Math.max(0, gross - inss - irrf - Math.max(0, input.otherDeductions));
  const fgtsEmployer = gross * BR_POLICY_2026.fgts.cltRate;
  return {
    gross,
    inss,
    dependentDeduction: depDeduction,
    taxableBase,
    standardIrrf,
    irrf,
    nominalIrrfRatePercent: nominalRate * 100,
    netSalary,
    fgtsEmployer,
  };
}

// ==================== SPAIN (2026) ====================
export function calculateEsNomina2026(input: {
  annualGrossSalary: number;
  contractType: 'indefinido' | 'temporal';
}) {
  const gross = Math.max(0, input.annualGrossSalary);
  const ssCfg = ES_POLICY_2026.seguridadSocialWorker;
  const unemploymentRate =
    input.contractType === 'indefinido' ? ssCfg.desempleoIndefinido : ssCfg.desempleoTemporal;
  const totalSsRate =
    ssCfg.contingenciasComunes +
    unemploymentRate +
    ssCfg.formacionProfesional +
    ssCfg.mei2026Worker;
  const annualSs = gross * totalSsRate;

  const netBeforeIrpf = Math.max(0, gross - annualSs);
  const irpfGross = sumProgressiveBrackets(netBeforeIrpf, ES_POLICY_2026.irpfReferenceBrackets).tax;
  const minimoTaxCredit = sumProgressiveBrackets(
    ES_POLICY_2026.minimoContribuyente,
    ES_POLICY_2026.irpfReferenceBrackets
  ).tax;
  const annualIrpf = Math.max(0, irpfGross - minimoTaxCredit);
  const annualNet = Math.max(0, gross - annualSs - annualIrpf);

  return {
    annualGross: gross,
    ssRatePercent: totalSsRate * 100,
    annualSs,
    annualIrpf,
    annualNet,
    monthlyNet12: annualNet / 12,
    monthlyNet14: annualNet / 14,
    effectiveIrpfPercent: gross > 0 ? (annualIrpf / gross) * 100 : 0,
  };
}

// ==================== SHARED FIXED LOAN / EMI ====================
export function calculateGenericLoanEmi(input: {
  principal: number;
  annualInterestRatePercent: number;
  termYears: number;
}) {
  const p = Math.max(0, input.principal);
  const years = Math.max(1, Math.min(50, input.termYears));
  const n = Math.round(years * 12);
  const r = Math.max(0, input.annualInterestRatePercent) / 100 / 12;
  let monthly = 0;
  if (p > 0) {
    if (r === 0) monthly = p / n;
    else {
      const pow = Math.pow(1 + r, n);
      monthly = (p * (r * pow)) / (pow - 1);
    }
  }
  const totalPayment = monthly * n;
  const totalInterest = Math.max(0, totalPayment - p);
  return {monthlyPayment: monthly, totalPayment, totalInterest, months: n};
}
