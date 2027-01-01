import {
  FREELANCER_WITHHOLDING_CONFIG,
  INCOME_TAX_ANNUAL_CONSTANTS,
  INCOME_TAX_BRACKETS,
  SOCIAL_INSURANCE_CONFIGS,
  VAT_TAX_CONFIG,
  type SocialInsurancePeriodConfig,
} from '../config/taxInsuranceRates';
import type {
  CalculationStep,
  ComprehensiveIncomeTaxInput,
  ComprehensiveIncomeTaxResult,
  FreelancerTaxInput,
  FreelancerTaxResult,
  InsuranceLineItem,
  SalaryAfterTaxInput,
  SalaryAfterTaxResult,
  SocialInsuranceInput,
  SocialInsuranceResult,
  TaxBracketBreakdownItem,
  VatInput,
  VatResult,
} from '../types/calculator';
import {formatNumber, formatWon} from './formatters';

/** 부동소수점 오차 보정 (예: 2,800,000 × 0.009 = 25199.999999999996 → 25200) */
function stabilizeFloat(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/** 10원 미만 절사 (원천징수·4대보험·세액 공통) */
export function floorToTenWon(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.floor(stabilizeFloat(value) / 10) * 10;
}

/** 1,000원 미만 절사 (국민연금 기준소득월액 산정용) */
export function floorToThousandWon(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.floor(stabilizeFloat(value) / 1000) * 1000;
}

/** 1. 근로소득공제 (소득세법 제47조) */
export function calculateEarnedIncomeDeduction(annualWageGross: number): number {
  if (!Number.isFinite(annualWageGross) || annualWageGross <= 0) return 0;
  if (annualWageGross <= 5_000_000) {
    return Math.round(annualWageGross * 0.7);
  }
  if (annualWageGross <= 15_000_000) {
    return Math.round(3_500_000 + (annualWageGross - 5_000_000) * 0.4);
  }
  if (annualWageGross <= 45_000_000) {
    return Math.round(7_500_000 + (annualWageGross - 15_000_000) * 0.15);
  }
  if (annualWageGross <= 100_000_000) {
    return Math.round(12_000_000 + (annualWageGross - 45_000_000) * 0.05);
  }
  return Math.min(20_000_000, Math.round(14_750_000 + (annualWageGross - 100_000_000) * 0.02));
}

/** 2. 종합소득 기본세율 산출세액 (소득세법 제55조) */
export function calculateBasicIncomeTax(taxBase: number): {
  calculatedTax: number;
  bracketLabel: string;
  marginalRatePercent: number;
  progressiveDeductionAmount: number;
  bracketBreakdown: TaxBracketBreakdownItem[];
} {
  if (!Number.isFinite(taxBase) || taxBase <= 0) {
    return {
      calculatedTax: 0,
      bracketLabel: '과세표준 0원 (세액 없음)',
      marginalRatePercent: 0,
      progressiveDeductionAmount: 0,
      bracketBreakdown: [],
    };
  }

  const matchedBracket =
    INCOME_TAX_BRACKETS.find((b) => taxBase <= b.maxInclusive) ??
    INCOME_TAX_BRACKETS[INCOME_TAX_BRACKETS.length - 1];

  const calculatedTax = Math.max(
    0,
    Math.round(taxBase * matchedBracket.rate - matchedBracket.progressiveDeduction)
  );

  const bracketBreakdown: TaxBracketBreakdownItem[] = [];
  for (const b of INCOME_TAX_BRACKETS) {
    if (taxBase <= b.minExclusive) break;
    const upper = Math.min(taxBase, b.maxInclusive);
    const slice = Math.max(0, upper - b.minExclusive);
    if (slice > 0) {
      bracketBreakdown.push({
        label: b.label,
        taxableSlice: slice,
        ratePercent: Math.round(b.rate * 100),
        taxAmount: Math.round(slice * b.rate),
      });
    }
  }

  return {
    calculatedTax,
    bracketLabel: matchedBracket.label,
    marginalRatePercent: Math.round(matchedBracket.rate * 100),
    progressiveDeductionAmount: matchedBracket.progressiveDeduction,
    bracketBreakdown,
  };
}

/** 3. 근로소득세액공제 (소득세법 제59조) */
export function calculateEarnedIncomeTaxCredit(
  calculatedTaxPortion: number,
  annualWageGross: number
): number {
  if (
    !Number.isFinite(calculatedTaxPortion) ||
    calculatedTaxPortion <= 0 ||
    !Number.isFinite(annualWageGross) ||
    annualWageGross <= 0
  ) {
    return 0;
  }

  const rawCredit =
    calculatedTaxPortion <= 1_300_000
      ? calculatedTaxPortion * 0.55
      : 715_000 + (calculatedTaxPortion - 1_300_000) * 0.3;

  let limit = 740_000;
  if (annualWageGross > 120_000_000) {
    limit = Math.max(200_000, 500_000 - (annualWageGross - 120_000_000) * 0.5);
  } else if (annualWageGross > 70_000_000) {
    limit = Math.max(500_000, 660_000 - (annualWageGross - 70_000_000) * 0.5);
  } else if (annualWageGross > 33_000_000) {
    limit = Math.max(660_000, 740_000 - (annualWageGross - 33_000_000) * 0.008);
  }

  return Math.round(Math.min(rawCredit, limit));
}

/** 4. 소득세법 시행령 [별표 2] 특별소득·세액공제 중 일부 추계액 */
function calculateSimplifiedTableSpecialDeduction(
  annualTaxableWage: number,
  dependentsCount: number
): number {
  if (annualTaxableWage <= 0) return 0;

  if (dependentsCount <= 1) {
    if (annualTaxableWage <= 30_000_000) {
      return 3_100_000 + annualTaxableWage * 0.04;
    }
    if (annualTaxableWage <= 45_000_000) {
      return 3_100_000 + annualTaxableWage * 0.04 - (annualTaxableWage - 30_000_000) * 0.05;
    }
    if (annualTaxableWage <= 70_000_000) {
      return 3_100_000 + annualTaxableWage * 0.015;
    }
    if (annualTaxableWage <= 120_000_000) {
      return 3_100_000 + annualTaxableWage * 0.005;
    }
    return 3_100_000;
  }

  if (dependentsCount === 2) {
    if (annualTaxableWage <= 30_000_000) {
      return 3_600_000 + annualTaxableWage * 0.04;
    }
    if (annualTaxableWage <= 45_000_000) {
      return 3_600_000 + annualTaxableWage * 0.04 - (annualTaxableWage - 30_000_000) * 0.05;
    }
    if (annualTaxableWage <= 70_000_000) {
      return 3_600_000 + annualTaxableWage * 0.02;
    }
    if (annualTaxableWage <= 120_000_000) {
      return 3_600_000 + annualTaxableWage * 0.01;
    }
    return 3_600_000;
  }

  const over4000Bonus = Math.max(0, annualTaxableWage - 40_000_000) * 0.04;
  if (annualTaxableWage <= 30_000_000) {
    return 5_000_000 + annualTaxableWage * 0.07;
  }
  if (annualTaxableWage <= 45_000_000) {
    return (
      5_000_000 +
      annualTaxableWage * 0.07 -
      (annualTaxableWage - 30_000_000) * 0.05
    );
  }
  if (annualTaxableWage <= 70_000_000) {
    return 5_000_000 + annualTaxableWage * 0.05 + over4000Bonus;
  }
  if (annualTaxableWage <= 120_000_000) {
    return 5_000_000 + annualTaxableWage * 0.03 + over4000Bonus;
  }
  return 5_000_000 + over4000Bonus;
}

/** 5. 4대보험 개별 산정 공통 엔진 */
export function computeFourInsurancesFromTaxable(
  taxableMonthlySalary: number,
  config: SocialInsurancePeriodConfig,
  companyScale: SocialInsuranceInput['companyScale'] = 'under_150'
): {
  pensionBase: number;
  pensionClampedNotice: string;
  pensionEmployee: number;
  pensionEmployer: number;
  healthBase: number;
  healthClampedNotice: string;
  healthEmployee: number;
  healthEmployer: number;
  ltcEmployee: number;
  ltcEmployer: number;
  employmentEmployee: number;
  employmentEmployer: number;
  employerExtraRate: number;
} {
  if (taxableMonthlySalary <= 0) {
    return {
      pensionBase: 0,
      pensionClampedNotice: '과세 급여 0원',
      pensionEmployee: 0,
      pensionEmployer: 0,
      healthBase: 0,
      healthClampedNotice: '과세 급여 0원',
      healthEmployee: 0,
      healthEmployer: 0,
      ltcEmployee: 0,
      ltcEmployer: 0,
      employmentEmployee: 0,
      employmentEmployer: 0,
      employerExtraRate: config.employmentInsurance.employerStabilityRates[companyScale].rate,
    };
  }

  // 국민연금: 기준소득월액 1,000원 미만 절사 후 상·하한 적용
  const flooredThousand = floorToThousandWon(taxableMonthlySalary);
  let pensionBase = flooredThousand;
  let pensionClampedNotice = `기준소득월액 ${formatWon(pensionBase)}`;
  if (pensionBase < config.nationalPension.minBase) {
    pensionBase = config.nationalPension.minBase;
    pensionClampedNotice = `하한액 적용 (${formatWon(pensionBase)})`;
  } else if (pensionBase > config.nationalPension.maxBase) {
    pensionBase = config.nationalPension.maxBase;
    pensionClampedNotice = `상한액 적용 (${formatWon(pensionBase)})`;
  }
  const pensionEmployee = floorToTenWon(pensionBase * config.nationalPension.employeeRate);
  const pensionEmployer = floorToTenWon(pensionBase * config.nationalPension.employerRate);

  // 건강보험: 보수월액 상·하한 범위 적용 후 근로자·사업주 각 10원 미만 절사
  let healthBase = taxableMonthlySalary;
  let healthClampedNotice = `보수월액 ${formatWon(healthBase)}`;
  let healthEmployee = floorToTenWon(healthBase * config.healthInsurance.employeeRate);
  let healthEmployer = floorToTenWon(healthBase * config.healthInsurance.employerRate);

  if (taxableMonthlySalary <= config.healthInsurance.minBase) {
    healthBase = config.healthInsurance.minBase;
    const minEach = floorToTenWon(config.healthInsurance.minTotalFee / 2);
    healthEmployee = minEach;
    healthEmployer = minEach;
    healthClampedNotice = `보험료 하한 적용 (월 ${formatWon(minEach * 2)})`;
  } else if (taxableMonthlySalary >= config.healthInsurance.maxBase) {
    healthBase = config.healthInsurance.maxBase;
    const maxEach = floorToTenWon(config.healthInsurance.maxTotalFee / 2);
    healthEmployee = maxEach;
    healthEmployer = maxEach;
    healthClampedNotice = `보험료 상한 적용 (월 ${formatWon(maxEach * 2)})`;
  }

  // 장기요양보험: 산출된 건강보험료 × 장기요양보험료율, 각 10원 미만 절사
  const ltcEmployee = floorToTenWon(healthEmployee * config.longTermCare.rateOfHealthFee);
  const ltcEmployer = floorToTenWon(healthEmployer * config.longTermCare.rateOfHealthFee);

  // 고용보험: 과세 급여 기준 실업급여 + 사업주 고용안정·직업능력개발 요율
  const employmentEmployee = floorToTenWon(
    taxableMonthlySalary * config.employmentInsurance.unemploymentEmployeeRate
  );
  const employerExtraRate = config.employmentInsurance.employerStabilityRates[companyScale].rate;
  const employmentEmployerRate =
    config.employmentInsurance.unemploymentEmployerRate + employerExtraRate;
  const employmentEmployer = floorToTenWon(taxableMonthlySalary * employmentEmployerRate);

  return {
    pensionBase,
    pensionClampedNotice,
    pensionEmployee,
    pensionEmployer,
    healthBase,
    healthClampedNotice,
    healthEmployee,
    healthEmployer,
    ltcEmployee,
    ltcEmployer,
    employmentEmployee,
    employmentEmployer,
    employerExtraRate,
  };
}

/** 6. 4대보험 + 근로소득세 통합 계산기 */
export function calculateSocialInsurance(input: SocialInsuranceInput): SocialInsuranceResult {
  const config = SOCIAL_INSURANCE_CONFIGS[input.yearPeriod];
  const hasComponentBreakdown =
    input.baseSalary !== undefined ||
    input.fixedAllowance !== undefined ||
    input.monthlyBonus !== undefined;
  const baseSalary = hasComponentBreakdown
    ? Math.max(0, Math.round(input.baseSalary ?? 0))
    : Math.max(0, Math.round(input.monthlySalary));
  const fixedAllowance = hasComponentBreakdown
    ? Math.max(0, Math.round(input.fixedAllowance ?? 0))
    : 0;
  const monthlyBonus = hasComponentBreakdown
    ? Math.max(0, Math.round(input.monthlyBonus ?? 0))
    : 0;
  const monthlySalary = hasComponentBreakdown
    ? baseSalary + fixedAllowance + monthlyBonus
    : Math.max(0, Math.round(input.monthlySalary));

  const rawNonTaxable = input.hasNonTaxable ? Math.max(0, Math.round(input.nonTaxableAmount)) : 0;
  const nonTaxableAmount = Math.min(monthlySalary, rawNonTaxable);
  const taxableMonthlySalary = Math.max(0, monthlySalary - nonTaxableAmount);

  const dependentsCount = Math.max(1, Math.min(11, Math.round(input.dependentsCount ?? 1)));
  const childrenUnder20Count = Math.max(
    0,
    Math.min(dependentsCount - 1, Math.round(input.childrenUnder20Count ?? 0))
  );
  const withholdingRatio = input.withholdingRatio ?? 100;

  const comp = computeFourInsurancesFromTaxable(taxableMonthlySalary, config, input.companyScale);
  const scaleSpec = config.employmentInsurance.employerStabilityRates[input.companyScale];

  const tax = calculateSimplifiedMonthlyIncomeTax({
    taxableMonthly: taxableMonthlySalary,
    dependentsCount,
    childrenUnder20Count,
    yearPeriod: input.yearPeriod,
    withholdingRatio,
  });

  const items: InsuranceLineItem[] = [
    {
      id: 'national-pension',
      name: '국민연금',
      rateLabel: `총 ${formatNumber(config.nationalPension.totalRate * 100, 2)}% (근로자 ${formatNumber(
        config.nationalPension.employeeRate * 100,
        2
      )}% · 사업주 ${formatNumber(config.nationalPension.employerRate * 100, 2)}%)`,
      employeeAmount: comp.pensionEmployee,
      employerAmount: comp.pensionEmployer,
      totalAmount: comp.pensionEmployee + comp.pensionEmployer,
      appliedBaseLabel: comp.pensionClampedNotice,
      note: `기준소득월액 하한 ${formatWon(config.nationalPension.minBase)} ~ 상한 ${formatWon(
        config.nationalPension.maxBase
      )}`,
    },
    {
      id: 'health',
      name: '건강보험',
      rateLabel: `총 ${formatNumber(config.healthInsurance.totalRate * 100, 2)}% (근로자 ${formatNumber(
        config.healthInsurance.employeeRate * 100,
        3
      )}% · 사업주 ${formatNumber(config.healthInsurance.employerRate * 100, 3)}%)`,
      employeeAmount: comp.healthEmployee,
      employerAmount: comp.healthEmployer,
      totalAmount: comp.healthEmployee + comp.healthEmployer,
      appliedBaseLabel: comp.healthClampedNotice,
      note: '근로자·사업주 각 10원 미만 절사 (상·하한 반영)',
    },
    {
      id: 'long-term-care',
      name: '장기요양보험',
      rateLabel: `건강보험료의 ${formatNumber(config.longTermCare.rateOfHealthFee * 100, 2)}%`,
      employeeAmount: comp.ltcEmployee,
      employerAmount: comp.ltcEmployer,
      totalAmount: comp.ltcEmployee + comp.ltcEmployer,
      appliedBaseLabel: `건강보험료 ${formatWon(comp.healthEmployee)} 기준`,
      note: '근로자·사업주 동일 비율 부담, 각 10원 미만 절사',
    },
    {
      id: 'employment',
      name: '고용보험',
      rateLabel: `근로자 ${formatNumber(
        config.employmentInsurance.unemploymentEmployeeRate * 100,
        1
      )}% · 사업주 ${formatNumber(
        (config.employmentInsurance.unemploymentEmployerRate + comp.employerExtraRate) * 100,
        2
      )}%`,
      employeeAmount: comp.employmentEmployee,
      employerAmount: comp.employmentEmployer,
      totalAmount: comp.employmentEmployee + comp.employmentEmployer,
      appliedBaseLabel: `보수월액 ${formatWon(taxableMonthlySalary)}`,
      note: scaleSpec.description,
    },
  ];

  const employeeTotal =
    comp.pensionEmployee + comp.healthEmployee + comp.ltcEmployee + comp.employmentEmployee;
  const employerTotal =
    comp.pensionEmployer + comp.healthEmployer + comp.ltcEmployer + comp.employmentEmployer;
  const combinedTotal = employeeTotal + employerTotal;
  const totalTax = tax.incomeTax + tax.localIncomeTax;
  const totalWorkerDeductions = employeeTotal + totalTax;
  const netSalaryBeforeTax = Math.max(0, monthlySalary - employeeTotal);
  const estimatedNetSalary = Math.max(0, monthlySalary - totalWorkerDeductions);

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 과세 급여(보수월액) 산정',
      formula: hasComponentBreakdown
        ? `(기본급 ${formatWon(baseSalary)} + 고정수당 ${formatWon(
            fixedAllowance
          )} + 상여금 ${formatWon(monthlyBonus)}) - 비과세 ${formatWon(nonTaxableAmount)}`
        : `${formatWon(monthlySalary)} - 비과세 ${formatWon(nonTaxableAmount)}`,
      resultText: formatWon(taxableMonthlySalary),
    },
    {
      label: '2단계 · 국민연금 (근로자 / 사업주)',
      formula: `${comp.pensionClampedNotice} × ${formatNumber(
        config.nationalPension.employeeRate * 100,
        2
      )}% (10원 미만 절사)`,
      resultText: `근로자 ${formatWon(comp.pensionEmployee)} / 사업주 ${formatWon(comp.pensionEmployer)}`,
    },
    {
      label: '3단계 · 건강보험 및 장기요양보험',
      formula: `건강보험(${formatNumber(
        config.healthInsurance.employeeRate * 100,
        3
      )}%) + 장기요양(건강보험료×${formatNumber(config.longTermCare.rateOfHealthFee * 100, 2)}%)`,
      resultText: `근로자 ${formatWon(comp.healthEmployee + comp.ltcEmployee)} / 사업주 ${formatWon(
        comp.healthEmployer + comp.ltcEmployer
      )}`,
    },
    {
      label: '4단계 · 고용보험 (기업 규모별 사업주 요율 포함)',
      formula: `근로자 ${formatNumber(config.employmentInsurance.unemploymentEmployeeRate * 100, 1)}% / 사업주 ${formatNumber(
        (config.employmentInsurance.unemploymentEmployerRate + comp.employerExtraRate) * 100,
        2
      )}% (${scaleSpec.label})`,
      resultText: `근로자 ${formatWon(comp.employmentEmployee)} / 사업주 ${formatWon(
        comp.employmentEmployer
      )}`,
    },
    {
      label: '5단계 · 근로소득세 및 지방소득세 (간이세액 산식)',
      formula: `과세급여 ${formatWon(
        taxableMonthlySalary
      )} · 공제가족 ${dependentsCount}명 · 8~20세 자녀 ${childrenUnder20Count}명 · 원천징수 ${withholdingRatio}%`,
      resultText: `소득세 ${formatWon(tax.incomeTax)} + 지방소득세 ${formatWon(
        tax.localIncomeTax
      )} = ${formatWon(totalTax)}`,
    },
    {
      label: '6단계 · 6대 공제 합계 및 예상 실수령액',
      formula: `${formatWon(monthlySalary)} - (4대보험 ${formatWon(employeeTotal)} + 세금 ${formatWon(
        totalTax
      )})`,
      resultText: formatWon(estimatedNetSalary),
    },
  ];

  const notes = [
    `${config.label} 기준(${config.effectiveRangeLabel}) 4대보험 요율과 근로소득 간이세액표 법정 산식(소득세법 시행령 별표 2 구조 및 8~20세 자녀세액공제)을 반영했습니다.`,
    '산재보험은 사업주 전액 부담(근로자 공제 0원)이며 업종별·사업장별 요율 차이가 크므로 임의 추정하지 않고 별도 확인 안내로 분리했습니다.',
    '간이세액표는 과세급여 구간 중간값 기준 산식 추계이므로 국세청 홈택스 간이세액표 PDF 조견표(완화 보정치 포함) 및 연말정산 결과와 소액 차이가 발생할 수 있습니다.',
    '국민연금 기준소득월액은 1,000원 미만 절사 후 상·하한이 적용되며, 모든 보험료·원천징수 세액은 10원 미만 절사 기준입니다.',
  ];

  if (rawNonTaxable > monthlySalary) {
    notes.push('입력하신 비과세 급여가 월 급여 총액보다 커서 과세 급여 하한 0원 기준으로 계산했습니다.');
  }

  return {
    monthlySalary,
    baseSalary,
    fixedAllowance,
    monthlyBonus,
    hasNonTaxable: input.hasNonTaxable,
    nonTaxableAmount,
    taxableMonthlySalary,
    yearPeriod: input.yearPeriod,
    periodLabel: config.label,
    userRole: input.userRole,
    companyScale: input.companyScale,
    companyScaleLabel: scaleSpec.label,
    dependentsCount,
    childrenUnder20Count,
    withholdingRatio,
    items,
    employeeTotal,
    employerTotal,
    combinedTotal,
    baseIncomeTax: tax.baseIncomeTax,
    childTaxCreditMonthly: tax.childTaxCreditMonthly,
    incomeTax: tax.incomeTax,
    localIncomeTax: tax.localIncomeTax,
    totalTax,
    totalWorkerDeductions,
    netSalaryBeforeTax,
    estimatedNetSalary,
    industrialAccidentNotice: '업종별 상이 · 별도 확인 필요 (사업주 전액 부담)',
    steps,
    notes,
  };
}

/** 7. 프리랜서 3.3% 계산기 */
export function calculateFreelancerTax(input: FreelancerTaxInput): FreelancerTaxResult {
  const paymentAmount = Math.max(0, Math.round(input.paymentAmount));

  if (!input.applyWithholding || paymentAmount <= 0) {
    return {
      paymentAmount,
      applyWithholding: input.applyWithholding,
      truncateBelow10Won: input.truncateBelow10Won,
      incomeTax: 0,
      localIncomeTax: 0,
      totalWithholdingTax: 0,
      netPaymentAmount: paymentAmount,
      effectiveWithholdingRatePercent: 0,
      below1000Notice: false,
      steps: [
        {
          label: '1단계 · 지급 총액 확인',
          formula: input.applyWithholding ? '지급 총액 0원' : '원천징수 미적용 선택',
          resultText: formatWon(paymentAmount),
        },
        {
          label: '2단계 · 원천징수 세액 및 실수령액',
          formula: `${formatWon(paymentAmount)} - 공제 0원`,
          resultText: formatWon(paymentAmount),
        },
      ],
      notes: [
        '원천징수 미적용 또는 지급액 0원으로 설정되어 공제액 0원으로 계산되었습니다.',
        '사업소득 원천징수(3.3%)는 지급 시점에 임시로 징수하는 예납 성격이며, 다음 해 5월 종합소득세 확정신고 시 최종 세액이 정산됩니다.',
      ],
    };
  }

  const rawIncomeTax = paymentAmount * FREELANCER_WITHHOLDING_CONFIG.incomeTaxRate;
  const incomeTax = input.truncateBelow10Won
    ? floorToTenWon(rawIncomeTax)
    : Math.floor(stabilizeFloat(rawIncomeTax));
  const rawLocalTax = incomeTax * FREELANCER_WITHHOLDING_CONFIG.localTaxMultiplierOfIncomeTax;
  const localIncomeTax = input.truncateBelow10Won
    ? floorToTenWon(rawLocalTax)
    : Math.floor(stabilizeFloat(rawLocalTax));

  const totalWithholdingTax = incomeTax + localIncomeTax;
  const netPaymentAmount = Math.max(0, paymentAmount - totalWithholdingTax);
  const effectiveWithholdingRatePercent =
    paymentAmount > 0 ? Number(((totalWithholdingTax / paymentAmount) * 100).toFixed(2)) : 0;

  const below1000Notice = incomeTax > 0 && incomeTax < 1_000;

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 사업소득세 원천징수 (3%)',
      formula: `${formatWon(paymentAmount)} × 3%${
        input.truncateBelow10Won ? ' (10원 미만 절사)' : ' (1원 미만 버림)'
      }`,
      resultText: formatWon(incomeTax),
    },
    {
      label: '2단계 · 지방소득세 원천징수 (소득세의 10% = 0.3%)',
      formula: `${formatWon(incomeTax)} × 10%${
        input.truncateBelow10Won ? ' (10원 미만 절사)' : ' (1원 미만 버림)'
      }`,
      resultText: formatWon(localIncomeTax),
    },
    {
      label: '3단계 · 총 원천징수액 합계 (3.3%)',
      formula: `${formatWon(incomeTax)} + ${formatWon(localIncomeTax)}`,
      resultText: formatWon(totalWithholdingTax),
    },
    {
      label: '4단계 · 실제 수령액',
      formula: `${formatWon(paymentAmount)} - ${formatWon(totalWithholdingTax)}`,
      resultText: formatWon(netPaymentAmount),
    },
  ];

  const notes = [
    '3.3% 원천징수(소득세 3% + 지방소득세 0.3%)는 인적용역 사업소득(프리랜서)에 대한 일반적인 원천징수 방식입니다.',
    '실제 최종 세금은 연간 수입·필요경비·부양가족 공제 등에 따라 다음 해 5월 종합소득세 확정신고 시 결정되며, 이미 낸 3.3%보다 적으면 환급받고 많으면 추가 납부합니다.',
    '소득세법 제127조 및 제86조에 따라 사업소득(3.3%)에는 소액부징수(소득세 1,000원 미만 면제) 특례가 적용되지 않으므로 소액 지급 시에도 원천징수 대상입니다.',
    input.truncateBelow10Won
      ? '국고금 관리법 및 원천세 신고 실무 기준에 따라 각 세목의 10원 미만 금액을 절사해 계산했습니다.'
      : '10원 미만 절사 없이 원 단위 버림 기준으로 계산했습니다(실제 세무 신고 시에는 10원 미만 절사 적용).',
  ];

  return {
    paymentAmount,
    applyWithholding: input.applyWithholding,
    truncateBelow10Won: input.truncateBelow10Won,
    incomeTax,
    localIncomeTax,
    totalWithholdingTax,
    netPaymentAmount,
    effectiveWithholdingRatePercent,
    below1000Notice,
    steps,
    notes,
  };
}

function computeSimplifiedMonthlyBaseBeforeChildren(
  monthlySalaryForTable: number,
  dependentsCount: number,
  config: SocialInsurancePeriodConfig
): number {
  if (!Number.isFinite(monthlySalaryForTable) || monthlySalaryForTable <= 0) return 0;

  const annualTaxable = monthlySalaryForTable * 12;
  const earnedDeduction = calculateEarnedIncomeDeduction(annualTaxable);
  const earnedIncome = Math.max(0, annualTaxable - earnedDeduction);
  const basicDeduction =
    dependentsCount * INCOME_TAX_ANNUAL_CONSTANTS.basicPersonalDeductionPerPerson;

  const flooredMonthForPension = floorToThousandWon(monthlySalaryForTable);
  const clampedPensionMonthly = Math.min(
    config.nationalPension.maxBase,
    Math.max(config.nationalPension.minBase, flooredMonthForPension)
  );
  const annualPensionDeduction =
    clampedPensionMonthly * config.nationalPension.employeeRate * 12;

  const specialDeduction = calculateSimplifiedTableSpecialDeduction(
    annualTaxable,
    dependentsCount
  );

  const taxBase = Math.max(
    0,
    earnedIncome - basicDeduction - annualPensionDeduction - specialDeduction
  );
  const {calculatedTax} = calculateBasicIncomeTax(taxBase);
  const earnedTaxCredit = calculateEarnedIncomeTaxCredit(calculatedTax, annualTaxable);
  const annualDeterminedTax = Math.max(0, calculatedTax - earnedTaxCredit);

  return floorToTenWon(annualDeterminedTax / 12);
}

function getSimplifiedTableBracketSalary(taxableMonthly: number): number {
  if (taxableMonthly < 1_060_000) return 0;
  if (taxableMonthly < 1_500_000) {
    return Math.floor(taxableMonthly / 5_000) * 5_000 + 2_500;
  }
  if (taxableMonthly < 3_000_000) {
    return Math.floor(taxableMonthly / 10_000) * 10_000 + 5_000;
  }
  if (taxableMonthly < 10_000_000) {
    return Math.floor(taxableMonthly / 20_000) * 20_000 + 10_000;
  }
  return 10_000_000;
}

/** 8. 근로소득 간이세액표 산출 엔진 (월 과세급여 기반 · 시행령 별표 2 구간 중간값 및 1,000만 원 초과 산식 반영) */
export function calculateSimplifiedMonthlyIncomeTax(params: {
  taxableMonthly: number;
  dependentsCount: number;
  childrenUnder20Count: number;
  yearPeriod: SalaryAfterTaxInput['yearPeriod'];
  withholdingRatio: SalaryAfterTaxInput['withholdingRatio'];
}): {
  baseIncomeTax: number;
  childTaxCreditMonthly: number;
  incomeTax: number;
  localIncomeTax: number;
} {
  const {taxableMonthly, dependentsCount, childrenUnder20Count, yearPeriod, withholdingRatio} = params;
  const config = SOCIAL_INSURANCE_CONFIGS[yearPeriod];

  if (!Number.isFinite(taxableMonthly) || taxableMonthly < 1_060_000) {
    return {
      baseIncomeTax: 0,
      childTaxCreditMonthly: 0,
      incomeTax: 0,
      localIncomeTax: 0,
    };
  }

  const normalizedDependents = Math.max(1, Math.min(11, Math.round(dependentsCount)));
  const normalizedChildren = Math.max(0, Math.min(normalizedDependents - 1, Math.round(childrenUnder20Count)));

  let baseMonthlyTax = 0;
  if (taxableMonthly <= 10_000_000) {
    const bracketMidSalary = getSimplifiedTableBracketSalary(taxableMonthly);
    baseMonthlyTax = computeSimplifiedMonthlyBaseBeforeChildren(
      bracketMidSalary,
      normalizedDependents,
      config
    );
  } else {
    const baseAt10M = computeSimplifiedMonthlyBaseBeforeChildren(
      10_000_000,
      normalizedDependents,
      config
    );
    let rawHighTax = baseAt10M;
    if (taxableMonthly <= 14_000_000) {
      rawHighTax = baseAt10M + (taxableMonthly - 10_000_000) * 0.98 * 0.35;
    } else if (taxableMonthly <= 28_000_000) {
      rawHighTax = baseAt10M + 1_372_000 + (taxableMonthly - 14_000_000) * 0.98 * 0.38;
    } else if (taxableMonthly <= 30_000_000) {
      rawHighTax = baseAt10M + 6_585_600 + (taxableMonthly - 28_000_000) * 0.98 * 0.4;
    } else if (taxableMonthly <= 45_000_000) {
      rawHighTax = baseAt10M + 7_369_600 + (taxableMonthly - 30_000_000) * 0.98 * 0.4;
    } else if (taxableMonthly <= 87_000_000) {
      rawHighTax = baseAt10M + 13_249_600 + (taxableMonthly - 45_000_000) * 0.98 * 0.42;
    } else {
      rawHighTax = baseAt10M + 30_536_800 + (taxableMonthly - 87_000_000) * 0.98 * 0.45;
    }
    baseMonthlyTax = floorToTenWon(rawHighTax);
  }

  // 8세 이상 20세 이하 자녀 세액공제 차감
  let childCredit = 0;
  if (normalizedChildren === 1) {
    childCredit = config.childTaxCreditMonthly.oneChild;
  } else if (normalizedChildren === 2) {
    childCredit = config.childTaxCreditMonthly.twoChildren;
  } else if (normalizedChildren >= 3) {
    childCredit =
      config.childTaxCreditMonthly.twoChildren +
      (normalizedChildren - 2) * config.childTaxCreditMonthly.additionalPerChild;
  }

  const afterChildMonthlyTax = Math.max(0, baseMonthlyTax - childCredit);
  const appliedRatioTax = floorToTenWon(afterChildMonthlyTax * (withholdingRatio / 100));
  const localIncomeTax = floorToTenWon(appliedRatioTax * 0.1);

  return {
    baseIncomeTax: baseMonthlyTax,
    childTaxCreditMonthly: Math.min(baseMonthlyTax, childCredit),
    incomeTax: appliedRatioTax,
    localIncomeTax,
  };
}

function evaluateMonthlyPreToPost(
  monthlyGross: number,
  input: Omit<SalaryAfterTaxInput, 'amount' | 'direction' | 'payType'>
): {
  monthlyGross: number;
  nonTaxableMonthly: number;
  taxableMonthly: number;
  nationalPension: number;
  healthInsurance: number;
  longTermCare: number;
  employmentInsurance: number;
  totalInsurance: number;
  baseIncomeTax: number;
  childTaxCreditMonthly: number;
  incomeTax: number;
  localIncomeTax: number;
  totalTax: number;
  totalDeductions: number;
  monthlyNet: number;
} {
  const config = SOCIAL_INSURANCE_CONFIGS[input.yearPeriod];
  const roundedGross = Math.max(0, Math.round(monthlyGross));
  const nonTaxableMonthly = Math.min(roundedGross, Math.max(0, Math.round(input.nonTaxableMonthly)));
  const taxableMonthly = Math.max(0, roundedGross - nonTaxableMonthly);

  const insurance = computeFourInsurancesFromTaxable(taxableMonthly, config, 'under_150');
  const totalInsurance =
    insurance.pensionEmployee +
    insurance.healthEmployee +
    insurance.ltcEmployee +
    insurance.employmentEmployee;

  const tax = calculateSimplifiedMonthlyIncomeTax({
    taxableMonthly,
    dependentsCount: input.dependentsCount,
    childrenUnder20Count: input.childrenUnder20Count,
    yearPeriod: input.yearPeriod,
    withholdingRatio: input.withholdingRatio,
  });

  const totalTax = tax.incomeTax + tax.localIncomeTax;
  const totalDeductions = totalInsurance + totalTax;
  const monthlyNet = Math.max(0, roundedGross - totalDeductions);

  return {
    monthlyGross: roundedGross,
    nonTaxableMonthly,
    taxableMonthly,
    nationalPension: insurance.pensionEmployee,
    healthInsurance: insurance.healthEmployee,
    longTermCare: insurance.ltcEmployee,
    employmentInsurance: insurance.employmentEmployee,
    totalInsurance,
    baseIncomeTax: tax.baseIncomeTax,
    childTaxCreditMonthly: tax.childTaxCreditMonthly,
    incomeTax: tax.incomeTax,
    localIncomeTax: tax.localIncomeTax,
    totalTax,
    totalDeductions,
    monthlyNet,
  };
}

/** 9. 세전·세후 급여 계산기 (양방향: 세전→세후 및 세후 목표→세전 역산) */
export function calculateSalaryAfterTax(input: SalaryAfterTaxInput): SalaryAfterTaxResult {
  const config = SOCIAL_INSURANCE_CONFIGS[input.yearPeriod];
  const divisor = input.payType === 'annual' ? (input.annualDivisorMode === '13' ? 13 : 12) : 1;
  const cleanAmount = Math.max(0, Math.round(input.amount));

  let resolvedMonthlyGross = 0;
  let targetGoalMonthly: number | undefined;
  let targetDiffMonthly: number | undefined;

  if (input.direction === 'pre_to_post') {
    resolvedMonthlyGross = input.payType === 'annual' ? Math.round(cleanAmount / divisor) : cleanAmount;
  } else {
    // 세후 목표 금액 → 세전 월급 이분 탐색 역산
    targetGoalMonthly = input.payType === 'annual' ? Math.round(cleanAmount / divisor) : cleanAmount;
    if (targetGoalMonthly <= 0) {
      resolvedMonthlyGross = 0;
    } else {
      let low = targetGoalMonthly;
      let high = Math.max(targetGoalMonthly * 2.2, targetGoalMonthly + 5_000_000);
      while (
        evaluateMonthlyPreToPost(high, input).monthlyNet < targetGoalMonthly &&
        high < 10_000_000_000
      ) {
        high *= 2;
      }

      for (let i = 0; i < 52; i++) {
        const mid = Math.floor((low + high) / 2);
        const evalMid = evaluateMonthlyPreToPost(mid, input).monthlyNet;
        if (evalMid < targetGoalMonthly) {
          low = mid + 1;
        } else {
          high = mid;
        }
      }

      // 10원 단위 내 가장 가까운 세전 금액 탐색
      let bestGross = low;
      let bestAbsDiff = Math.abs(evaluateMonthlyPreToPost(low, input).monthlyNet - targetGoalMonthly);
      for (let candidate = Math.max(0, low - 500); candidate <= low + 500; candidate += 10) {
        const diff = Math.abs(
          evaluateMonthlyPreToPost(candidate, input).monthlyNet - targetGoalMonthly
        );
        if (diff < bestAbsDiff) {
          bestAbsDiff = diff;
          bestGross = candidate;
        }
      }
      resolvedMonthlyGross = bestGross;
    }
  }

  const evalRes = evaluateMonthlyPreToPost(resolvedMonthlyGross, input);
  if (targetGoalMonthly !== undefined) {
    targetDiffMonthly = evalRes.monthlyNet - targetGoalMonthly;
  }

  const annualMultiplier = input.payType === 'annual' ? divisor : 12;
  const annualGross =
    input.direction === 'pre_to_post' && input.payType === 'annual'
      ? cleanAmount
      : evalRes.monthlyGross * annualMultiplier;
  const annualNet = evalRes.monthlyNet * annualMultiplier;
  const effectiveDeductionRatePercent =
    evalRes.monthlyGross > 0
      ? Number(((evalRes.totalDeductions / evalRes.monthlyGross) * 100).toFixed(2))
      : 0;

  const steps: CalculationStep[] = [
    {
      label:
        input.direction === 'pre_to_post'
          ? '1단계 · 월 세전 급여 및 과세급여 산정'
          : '1단계 · 목표 실수령액 기반 세전 월급 역산',
      formula:
        input.direction === 'pre_to_post'
          ? `${
              input.payType === 'annual'
                ? `연봉 ${formatWon(cleanAmount)} ÷ ${divisor}개월`
                : `월급 ${formatWon(cleanAmount)}`
            } - 비과세 ${formatWon(evalRes.nonTaxableMonthly)}`
          : `목표 세후 월 ${formatWon(targetGoalMonthly ?? 0)} 역산 → 과세급여 ${formatWon(
              evalRes.taxableMonthly
            )}`,
      resultText: `월 세전 ${formatWon(evalRes.monthlyGross)} (과세 ${formatWon(evalRes.taxableMonthly)})`,
    },
    {
      label: '2단계 · 4대보험 근로자 부담액',
      formula: `국민연금 ${formatWon(evalRes.nationalPension)} + 건강 ${formatWon(
        evalRes.healthInsurance
      )} + 장기요양 ${formatWon(evalRes.longTermCare)} + 고용 ${formatWon(
        evalRes.employmentInsurance
      )}`,
      resultText: formatWon(evalRes.totalInsurance),
    },
    {
      label: '3단계 · 근로소득세(간이세액표 산식) 및 지방소득세',
      formula: `공제가족 ${input.dependentsCount}명 · 8~20세 자녀 ${input.childrenUnder20Count}명 · 원천징수 ${input.withholdingRatio}%`,
      resultText: `소득세 ${formatWon(evalRes.incomeTax)} + 지방소득세 ${formatWon(
        evalRes.localIncomeTax
      )} = ${formatWon(evalRes.totalTax)}`,
    },
    {
      label: '4단계 · 총 공제액 및 월 예상 실수령액',
      formula: `세전 ${formatWon(evalRes.monthlyGross)} - (4대보험 ${formatWon(
        evalRes.totalInsurance
      )} + 세금 ${formatWon(evalRes.totalTax)})`,
      resultText: formatWon(evalRes.monthlyNet),
    },
  ];

  const notes = [
    `${config.label} 4대보험 요율과 소득세법 시행령 [별표 2] 근로소득 간이세액표 산출 방식을 반영했습니다.`,
    config.childTaxCreditMonthly.basisLabel + '으로 자녀세액공제를 적용했습니다.',
    input.payType === 'annual' && input.annualDivisorMode === '13'
      ? '연봉에 퇴직금이 포함된 1/13 기준으로 월 급여를 산정했습니다(일반적인 퇴직금 별도 연봉은 1/12 선택).'
      : '월 예상 실수령액에는 상여금·성과급·학자금 지원이나 연말정산 실제 공제 항목에 따라 차이가 발생할 수 있습니다.',
    '월 급여 1,000만 원 이하 구간은 소득세법 시행령 [별표 2] 구간(5천 원·1만 원·2만 원) 중간값 기준이며, 1,000만 원 초과는 법정 초과 누진 산식을 적용했습니다.',
  ];

  if (input.nonTaxableMonthly > evalRes.monthlyGross) {
    notes.push('비과세 급여가 월 세전 급여를 초과해 전액 비과세(과세급여 0원)로 계산했습니다.');
  }

  return {
    direction: input.direction,
    payType: input.payType,
    yearPeriod: input.yearPeriod,
    periodLabel: config.label,
    annualDivisorMode: input.annualDivisorMode,
    dependentsCount: input.dependentsCount,
    childrenUnder20Count: input.childrenUnder20Count,
    withholdingRatio: input.withholdingRatio,
    monthlyGross: evalRes.monthlyGross,
    annualGross,
    nonTaxableMonthly: evalRes.nonTaxableMonthly,
    taxableMonthly: evalRes.taxableMonthly,
    nationalPension: evalRes.nationalPension,
    healthInsurance: evalRes.healthInsurance,
    longTermCare: evalRes.longTermCare,
    employmentInsurance: evalRes.employmentInsurance,
    totalInsurance: evalRes.totalInsurance,
    baseIncomeTax: evalRes.baseIncomeTax,
    incomeTax: evalRes.incomeTax,
    localIncomeTax: evalRes.localIncomeTax,
    totalTax: evalRes.totalTax,
    totalDeductions: evalRes.totalDeductions,
    monthlyNet: evalRes.monthlyNet,
    annualNet,
    effectiveDeductionRatePercent,
    childTaxCreditMonthly: evalRes.childTaxCreditMonthly,
    targetGoalAmount: input.direction === 'post_to_pre' ? cleanAmount : undefined,
    targetDiffMonthly,
    steps,
    notes,
  };
}

/** 10. 부가가치세 계산기 */
export function calculateVat(input: VatInput): VatResult {
  const cleanAmount = Math.max(0, Math.round(input.amount));
  const vatRatePercent = Number.isFinite(input.vatRatePercent)
    ? Math.max(0, Math.min(100, input.vatRatePercent))
    : VAT_TAX_CONFIG.standardRatePercent;
  const rate = vatRatePercent / 100;

  let supplyAmount = 0;
  let vatAmount = 0;
  let totalAmount = 0;

  if (input.mode === 'supply_to_total') {
    supplyAmount = cleanAmount;
    const rawVat = supplyAmount * rate;
    vatAmount =
      input.roundingMode === 'floor'
        ? Math.floor(stabilizeFloat(rawVat))
        : Math.round(rawVat);
    totalAmount = supplyAmount + vatAmount;
  } else {
    totalAmount = cleanAmount;
    const rawSupply = rate > 0 ? totalAmount / (1 + rate) : totalAmount;
    supplyAmount =
      input.roundingMode === 'floor'
        ? Math.floor(stabilizeFloat(rawSupply))
        : Math.round(rawSupply);
    vatAmount = Math.max(0, totalAmount - supplyAmount);
  }

  const roundingText = input.roundingMode === 'floor' ? '원 단위 버림(절사)' : '원 단위 반올림';

  const steps: CalculationStep[] =
    input.mode === 'supply_to_total'
      ? [
          {
            label: '1단계 · 공급가액(부가세 별도 금액) 확인',
            formula: '입력한 공급가액 기준',
            resultText: formatWon(supplyAmount),
          },
          {
            label: `2단계 · 부가가치세 산출 (${vatRatePercent}%)`,
            formula: `${formatWon(supplyAmount)} × ${vatRatePercent}% (${roundingText})`,
            resultText: formatWon(vatAmount),
          },
          {
            label: '3단계 · 부가세 포함 합계금액',
            formula: `${formatWon(supplyAmount)} + ${formatWon(vatAmount)}`,
            resultText: formatWon(totalAmount),
          },
        ]
      : [
          {
            label: '1단계 · 부가세 포함 합계금액 확인',
            formula: '입력한 합계금액 기준',
            resultText: formatWon(totalAmount),
          },
          {
            label: `2단계 · 공급가액 역산 (÷ ${1 + rate})`,
            formula: `${formatWon(totalAmount)} ÷ ${formatNumber(1 + rate, 2)} (${roundingText})`,
            resultText: formatWon(supplyAmount),
          },
          {
            label: '3단계 · 부가가치세 산출',
            formula: `${formatWon(totalAmount)} - ${formatWon(supplyAmount)}`,
            resultText: formatWon(vatAmount),
          },
        ];

  const notes = [
    VAT_TAX_CONFIG.referenceNote,
    '면세사업자(부가세 면제 재화·용역)는 부가가치세가 0원이며, 간이과세자는 업종별 부가가치율(15%~40%)을 적용해 별도 산출되므로 일반 10% 기준과 다릅니다.',
    '세금계산서·카드결제 영수증 발행 시 1원 미만 단수 처리(반올림/절사) 방식에 따라 공급가액과 부가세가 1원 차이날 수 있습니다.',
    '부가가치세 확정신고 시 과세표준은 1원 미만, 납부(환급)세액은 10원 미만 절사하여 신고·납부합니다.',
  ];

  return {
    mode: input.mode,
    inputAmount: cleanAmount,
    vatRatePercent,
    roundingMode: input.roundingMode,
    supplyAmount,
    vatAmount,
    totalAmount,
    steps,
    notes,
  };
}

/** 11. 종합소득세 예상 계산기 */
export function calculateComprehensiveIncomeTax(
  input: ComprehensiveIncomeTaxInput
): ComprehensiveIncomeTaxResult {
  const businessRevenue = Math.max(0, Math.round(input.businessRevenue));
  const businessExpenses = Math.max(0, Math.round(input.businessExpenses));
  const businessNetIncome = Math.max(0, businessRevenue - businessExpenses);

  const wageGross = Math.max(0, Math.round(input.wageGross));
  const wageDeduction = calculateEarnedIncomeDeduction(wageGross);
  const wageNetIncome = Math.max(0, wageGross - wageDeduction);

  const otherRevenue = Math.max(0, Math.round(input.otherRevenue));
  const otherExpenses = Math.max(0, Math.round(input.otherExpenses));
  const otherNetIncome = Math.max(0, otherRevenue - otherExpenses);

  const comprehensiveIncomeAmount = businessNetIncome + wageNetIncome + otherNetIncome;

  const personalDeductionCount = Math.max(1, Math.min(20, Math.round(input.personalDeductionCount)));
  const personalDeductionAmount =
    personalDeductionCount * INCOME_TAX_ANNUAL_CONSTANTS.basicPersonalDeductionPerPerson;
  const additionalIncomeDeductions = Math.max(0, Math.round(input.additionalIncomeDeductions));
  const totalIncomeDeductions = personalDeductionAmount + additionalIncomeDeductions;

  const taxBase = Math.max(0, comprehensiveIncomeAmount - totalIncomeDeductions);

  const {
    calculatedTax,
    bracketLabel,
    marginalRatePercent,
    progressiveDeductionAmount,
    bracketBreakdown,
  } = calculateBasicIncomeTax(taxBase);

  // 근로소득세액공제 (근로소득금액이 종합소득금액에서 차지하는 비율에 해당하는 산출세액 기준)
  const wageShareRatio =
    comprehensiveIncomeAmount > 0 && wageNetIncome > 0
      ? wageNetIncome / comprehensiveIncomeAmount
      : 0;
  const wageCalculatedTaxPortion = Math.round(calculatedTax * wageShareRatio);
  const earnedIncomeTaxCredit =
    wageGross > 0 ? calculateEarnedIncomeTaxCredit(wageCalculatedTaxPortion, wageGross) : 0;

  // 자녀세액공제 (8세 이상 20세 이하 기본공제 대상 자녀)
  const childrenCount = Math.max(0, Math.min(personalDeductionCount - 1, Math.round(input.childrenUnder20Count)));
  let childTaxCredit = 0;
  if (childrenCount === 1) {
    childTaxCredit = INCOME_TAX_ANNUAL_CONSTANTS.annualChildTaxCredit.oneChild;
  } else if (childrenCount === 2) {
    childTaxCredit = INCOME_TAX_ANNUAL_CONSTANTS.annualChildTaxCredit.twoChildren;
  } else if (childrenCount >= 3) {
    childTaxCredit =
      INCOME_TAX_ANNUAL_CONSTANTS.annualChildTaxCredit.twoChildren +
      (childrenCount - 2) * INCOME_TAX_ANNUAL_CONSTANTS.annualChildTaxCredit.additionalPerChild;
  }

  // 표준세액공제 (소득이 있을 때만 적용, 산출세액 범위 내 참고 반영)
  const standardTaxCredit =
    comprehensiveIncomeAmount > 0
      ? wageGross > 0
        ? INCOME_TAX_ANNUAL_CONSTANTS.standardTaxCreditWithWage
        : INCOME_TAX_ANNUAL_CONSTANTS.standardTaxCreditBusinessOnly
      : 0;

  const additionalTaxCredits = Math.max(0, Math.round(input.additionalTaxCredits));
  const rawTotalTaxCredits =
    earnedIncomeTaxCredit + childTaxCredit + standardTaxCredit + additionalTaxCredits;
  const totalTaxCredits = Math.min(calculatedTax, rawTotalTaxCredits);

  const determinedIncomeTax = floorToTenWon(Math.max(0, calculatedTax - totalTaxCredits));
  const localIncomeTax = floorToTenWon(determinedIncomeTax * 0.1);
  const totalDeterminedTax = determinedIncomeTax + localIncomeTax;

  const prepaidTax = Math.max(0, Math.round(input.prepaidTax));
  const estimatedBalanceDue = totalDeterminedTax - prepaidTax;

  const steps: CalculationStep[] = [
    {
      label: '1단계 · 종합소득금액 합산',
      formula: `사업소득금액 ${formatWon(businessNetIncome)} + 근로소득금액 ${formatWon(
        wageNetIncome
      )} + 기타소득금액 ${formatWon(otherNetIncome)}`,
      resultText: formatWon(comprehensiveIncomeAmount),
    },
    {
      label: '2단계 · 소득공제 차감 후 과세표준',
      formula: `${formatWon(comprehensiveIncomeAmount)} - (인적공제 ${formatWon(
        personalDeductionAmount
      )} + 추가공제 ${formatWon(additionalIncomeDeductions)})`,
      resultText: formatWon(taxBase),
    },
    {
      label: '3단계 · 기본세율(6%~45%) 적용 산출세액',
      formula: `${formatWon(taxBase)} × ${marginalRatePercent}% - 누진공제 ${formatWon(
        progressiveDeductionAmount
      )}`,
      resultText: formatWon(calculatedTax),
    },
    {
      label: '4단계 · 세액공제 반영 결정세액 (소득세 + 지방소득세)',
      formula: `산출세액 ${formatWon(calculatedTax)} - 세액공제 ${formatWon(
        totalTaxCredits
      )} (+ 지방소득세 10%)`,
      resultText: `소득세 ${formatWon(determinedIncomeTax)} / 총 ${formatWon(totalDeterminedTax)}`,
    },
  ];

  if (prepaidTax > 0) {
    steps.push({
      label: '5단계 · 기납부세액 반영 예상 납부(환급)액',
      formula: `총 결정세액 ${formatWon(totalDeterminedTax)} - 기납부세액 ${formatWon(prepaidTax)}`,
      resultText:
        estimatedBalanceDue >= 0
          ? `추가 납부 예상 ${formatWon(estimatedBalanceDue)}`
          : `환급 예상 ${formatWon(Math.abs(estimatedBalanceDue))}`,
    });
  }

  const notes = [
    `${input.taxYear}년 귀속 종합소득세 8단계 기본세율(6%~45%, 소득세법 제55조)과 기본공제 1인당 150만 원, 표준세액공제(${
      wageGross > 0 ? '13만 원' : '7만 원'
    })를 반영했습니다.`,
    '실제 종합소득세 신고 시에는 기장(간편장부·복식부기) 여부, 단순경비율·기준경비율, 이월결손금, 가산세, 성실신고·중소기업 감면, 국민연금·건강보험 실제 납입액 및 특별세액공제에 따라 실제 신고 세액이 달라질 수 있습니다.',
    '지방소득세는 종합소득세 결정세액의 10%로 별도 지자체(위택스) 신고·납부 대상입니다.',
    '기타소득금액이 연 300만 원 이하인 경우에는 종합소득 합산과세와 분리과세(원천징수 종결) 중 유리한 방식을 선택할 수 있습니다.',
  ];

  if (businessExpenses > businessRevenue) {
    notes.push('사업소득 필요경비가 총수입금액을 초과하여 사업소득금액은 0원으로 반영했습니다(결손금 통산 여부는 장부 기장 시 별도 검토 필요).');
  }
  if (otherExpenses > otherRevenue) {
    notes.push('기타소득 필요경비가 총수입금액을 초과하여 기타소득금액은 0원으로 반영했습니다.');
  }

  return {
    taxYear: input.taxYear,
    businessRevenue,
    businessExpenses,
    businessNetIncome,
    wageGross,
    wageDeduction,
    wageNetIncome,
    otherRevenue,
    otherExpenses,
    otherNetIncome,
    comprehensiveIncomeAmount,
    personalDeductionCount,
    personalDeductionAmount,
    additionalIncomeDeductions,
    totalIncomeDeductions,
    taxBase,
    bracketLabel,
    marginalRatePercent,
    progressiveDeductionAmount,
    calculatedTax,
    bracketBreakdown,
    earnedIncomeTaxCredit,
    childTaxCredit,
    standardTaxCredit,
    additionalTaxCredits,
    totalTaxCredits,
    determinedIncomeTax,
    localIncomeTax,
    totalDeterminedTax,
    prepaidTax,
    estimatedBalanceDue,
    steps,
    notes,
  };
}
