export interface TaxBreakdownResult {
  netAmount: number;
  taxAmount: number;
  grossAmount: number;
  ratePercent: number;
  mode: 'add' | 'remove';
}

/**
 * Universal VAT / Sales Tax / Consumption Tax calculation.
 * Supports adding tax to a net price or extracting tax from a gross price.
 */
export function calculateTaxInclusiveExclusive(
  amount: number,
  ratePercent: number,
  mode: 'add' | 'remove',
  roundingMode: 'round' | 'floor' = 'round',
  decimals = 2
): TaxBreakdownResult {
  const safeAmount = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const safeRate = Math.max(0, Number.isFinite(ratePercent) ? ratePercent : 0);
  const factor = Math.pow(10, decimals);

  const applyRound = (val: number): number => {
    if (roundingMode === 'floor') {
      return Math.floor(val * factor + 1e-9) / factor;
    }
    return Math.round((val + Number.EPSILON) * factor) / factor;
  };

  if (mode === 'add') {
    const netAmount = applyRound(safeAmount);
    const taxAmount = applyRound((safeAmount * safeRate) / 100);
    const grossAmount = applyRound(netAmount + taxAmount);
    return {netAmount, taxAmount, grossAmount, ratePercent: safeRate, mode};
  }

  const grossAmount = applyRound(safeAmount);
  const rawNet = safeAmount / (1 + safeRate / 100);
  const netAmount = applyRound(rawNet);
  const taxAmount = applyRound(grossAmount - netAmount);
  return {netAmount, taxAmount, grossAmount, ratePercent: safeRate, mode};
}

export interface UsMortgageResult {
  loanAmount: number;
  monthlyPrincipalAndInterest: number;
  monthlyPropertyTax: number;
  monthlyInsurance: number;
  monthlyHoa: number;
  totalMonthlyPayment: number;
  totalInterestPaid: number;
  totalLoanCost: number;
  downPaymentPercent: number;
}

export function calculateUsMortgage(input: {
  homePrice: number;
  downPayment: number;
  annualInterestRatePercent: number;
  loanTermYears: number;
  annualPropertyTax: number;
  annualHomeInsurance: number;
  monthlyHoa: number;
}): UsMortgageResult {
  const homePrice = Math.max(0, input.homePrice);
  const downPayment = Math.min(homePrice, Math.max(0, input.downPayment));
  const loanAmount = Math.max(0, homePrice - downPayment);
  const years = Math.max(1, Math.min(50, input.loanTermYears));
  const n = Math.round(years * 12);
  const monthlyRate = Math.max(0, input.annualInterestRatePercent) / 100 / 12;

  let monthlyPrincipalAndInterest = 0;
  if (loanAmount > 0) {
    if (monthlyRate === 0) {
      monthlyPrincipalAndInterest = loanAmount / n;
    } else {
      const pow = Math.pow(1 + monthlyRate, n);
      monthlyPrincipalAndInterest = (loanAmount * (monthlyRate * pow)) / (pow - 1);
    }
  }

  const totalLoanCost = monthlyPrincipalAndInterest * n;
  const totalInterestPaid = Math.max(0, totalLoanCost - loanAmount);
  const monthlyPropertyTax = Math.max(0, input.annualPropertyTax) / 12;
  const monthlyInsurance = Math.max(0, input.annualHomeInsurance) / 12;
  const monthlyHoa = Math.max(0, input.monthlyHoa);

  return {
    loanAmount,
    monthlyPrincipalAndInterest,
    monthlyPropertyTax,
    monthlyInsurance,
    monthlyHoa,
    totalMonthlyPayment:
      monthlyPrincipalAndInterest + monthlyPropertyTax + monthlyInsurance + monthlyHoa,
    totalInterestPaid,
    totalLoanCost,
    downPaymentPercent: homePrice > 0 ? (downPayment / homePrice) * 100 : 0,
  };
}

export interface UsTipResult {
  billBeforeTip: number;
  tipAmount: number;
  totalBill: number;
  perPersonTotal: number;
  perPersonTip: number;
  peopleCount: number;
  tipPercent: number;
}

export function calculateUsTip(input: {
  billAmount: number;
  taxAmount: number;
  tipPercent: number;
  tipOnPreTaxOnly: boolean;
  peopleCount: number;
}): UsTipResult {
  const billAmount = Math.max(0, input.billAmount);
  const taxAmount = Math.max(0, input.taxAmount);
  const tipPercent = Math.max(0, Math.min(100, input.tipPercent));
  const peopleCount = Math.max(1, Math.min(100, Math.round(input.peopleCount)));

  const tipBase = input.tipOnPreTaxOnly ? Math.max(0, billAmount - taxAmount) : billAmount;
  const tipAmount = (tipBase * tipPercent) / 100;
  const totalBill = billAmount + tipAmount;

  return {
    billBeforeTip: billAmount,
    tipAmount,
    totalBill,
    perPersonTotal: totalBill / peopleCount,
    perPersonTip: tipAmount / peopleCount,
    peopleCount,
    tipPercent,
  };
}

export interface UkMortgageResult {
  loanAmount: number;
  monthlyPayment: number;
  totalInterest: number;
  totalRepayment: number;
  ltvPercent: number;
  repaymentType: 'repayment' | 'interest-only';
}

export function calculateUkMortgage(input: {
  propertyPrice: number;
  deposit: number;
  annualInterestRatePercent: number;
  termYears: number;
  repaymentType: 'repayment' | 'interest-only';
}): UkMortgageResult {
  const propertyPrice = Math.max(0, input.propertyPrice);
  const deposit = Math.min(propertyPrice, Math.max(0, input.deposit));
  const loanAmount = Math.max(0, propertyPrice - deposit);
  const termYears = Math.max(1, Math.min(45, input.termYears));
  const n = Math.round(termYears * 12);
  const r = Math.max(0, input.annualInterestRatePercent) / 100 / 12;

  let monthlyPayment = 0;
  let totalRepayment = 0;
  let totalInterest = 0;

  if (loanAmount > 0) {
    if (input.repaymentType === 'interest-only') {
      monthlyPayment = loanAmount * r;
      totalInterest = monthlyPayment * n;
      totalRepayment = totalInterest + loanAmount;
    } else if (r === 0) {
      monthlyPayment = loanAmount / n;
      totalRepayment = loanAmount;
      totalInterest = 0;
    } else {
      const pow = Math.pow(1 + r, n);
      monthlyPayment = (loanAmount * (r * pow)) / (pow - 1);
      totalRepayment = monthlyPayment * n;
      totalInterest = Math.max(0, totalRepayment - loanAmount);
    }
  }

  return {
    loanAmount,
    monthlyPayment,
    totalInterest,
    totalRepayment,
    ltvPercent: propertyPrice > 0 ? (loanAmount / propertyPrice) * 100 : 0,
    repaymentType: input.repaymentType,
  };
}

export interface DeSalaryComparisonResult {
  currentAnnualGross: number;
  offerAnnualGross: number;
  annualDiff: number;
  monthlyDiff: number;
  percentChange: number;
  currentMonthlyGross: number;
  offerMonthlyGross: number;
  currentHourlyGross: number;
  offerHourlyGross: number;
}

/**
 * Gross-to-gross salary comparison (Brutto) without assuming unverified Steuerklasse deductions.
 */
export function calculateDeSalaryComparison(input: {
  currentGrossMonthly: number;
  currentPaymentsPerYear: number;
  offerGrossMonthly: number;
  offerPaymentsPerYear: number;
  weeklyHours: number;
}): DeSalaryComparisonResult {
  const curMonths = Math.max(1, Math.min(16, input.currentPaymentsPerYear));
  const offMonths = Math.max(1, Math.min(16, input.offerPaymentsPerYear));
  const weeklyHours = Math.max(1, Math.min(80, input.weeklyHours));
  const annualHours = weeklyHours * 52;

  const currentAnnualGross = Math.max(0, input.currentGrossMonthly) * curMonths;
  const offerAnnualGross = Math.max(0, input.offerGrossMonthly) * offMonths;
  const annualDiff = offerAnnualGross - currentAnnualGross;
  const currentMonthlyGross = currentAnnualGross / 12;
  const offerMonthlyGross = offerAnnualGross / 12;
  const monthlyDiff = offerMonthlyGross - currentMonthlyGross;
  const percentChange = currentAnnualGross > 0 ? (annualDiff / currentAnnualGross) * 100 : 0;

  return {
    currentAnnualGross,
    offerAnnualGross,
    annualDiff,
    monthlyDiff,
    percentChange,
    currentMonthlyGross,
    offerMonthlyGross,
    currentHourlyGross: annualHours > 0 ? currentAnnualGross / annualHours : 0,
    offerHourlyGross: annualHours > 0 ? offerAnnualGross / annualHours : 0,
  };
}

export interface JpMortgageResult {
  loanAmountYen: number;
  firstMonthPaymentYen: number;
  lastMonthPaymentYen: number;
  totalInterestYen: number;
  totalRepaymentYen: number;
  method: 'equal-payment' | 'equal-principal';
}

/**
 * Japanese mortgage repayment calculation (元利均等返済 / 元金均等返済) in JPY.
 */
export function calculateJpMortgage(input: {
  loanAmountYen: number;
  annualInterestRatePercent: number;
  termYears: number;
  method: 'equal-payment' | 'equal-principal';
}): JpMortgageResult {
  const loanAmountYen = Math.max(0, Math.round(input.loanAmountYen));
  const termYears = Math.max(1, Math.min(50, Math.round(input.termYears)));
  const n = termYears * 12;
  const r = Math.max(0, input.annualInterestRatePercent) / 100 / 12;

  if (loanAmountYen === 0 || n === 0) {
    return {
      loanAmountYen: 0,
      firstMonthPaymentYen: 0,
      lastMonthPaymentYen: 0,
      totalInterestYen: 0,
      totalRepaymentYen: 0,
      method: input.method,
    };
  }

  if (input.method === 'equal-principal') {
    const monthlyPrincipal = loanAmountYen / n;
    let remaining = loanAmountYen;
    let totalInterest = 0;
    let firstMonth = 0;
    let lastMonth = 0;

    for (let i = 1; i <= n; i++) {
      const interest = remaining * r;
      const payment = monthlyPrincipal + interest;
      if (i === 1) firstMonth = payment;
      if (i === n) lastMonth = payment;
      totalInterest += interest;
      remaining = Math.max(0, remaining - monthlyPrincipal);
    }

    const totalInterestYen = Math.round(totalInterest);
    return {
      loanAmountYen,
      firstMonthPaymentYen: Math.round(firstMonth),
      lastMonthPaymentYen: Math.round(lastMonth),
      totalInterestYen,
      totalRepaymentYen: loanAmountYen + totalInterestYen,
      method: 'equal-principal',
    };
  }

  // 元利均等返済 (equal-payment)
  let monthlyPayment = 0;
  if (r === 0) {
    monthlyPayment = loanAmountYen / n;
  } else {
    const pow = Math.pow(1 + r, n);
    monthlyPayment = (loanAmountYen * (r * pow)) / (pow - 1);
  }
  const roundedMonthly = Math.round(monthlyPayment);
  const totalRepaymentYen = roundedMonthly * n;
  const totalInterestYen = Math.max(0, totalRepaymentYen - loanAmountYen);

  return {
    loanAmountYen,
    firstMonthPaymentYen: roundedMonthly,
    lastMonthPaymentYen: roundedMonthly,
    totalInterestYen,
    totalRepaymentYen,
    method: 'equal-payment',
  };
}
