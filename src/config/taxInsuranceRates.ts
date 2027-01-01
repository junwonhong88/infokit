import type {
  EmploymentScaleOption,
  InsuranceYearPeriod,
} from '../types/calculator';

export interface SocialInsurancePeriodConfig {
  id: InsuranceYearPeriod;
  year: 2025 | 2026 | 2027;
  label: string;
  effectiveRangeLabel: string;
  referenceNote: string;
  nationalPension: {
    totalRate: number;
    employeeRate: number;
    employerRate: number;
    minBase: number;
    maxBase: number;
  };
  healthInsurance: {
    totalRate: number;
    employeeRate: number;
    employerRate: number;
    minTotalFee: number;
    maxTotalFee: number;
    minBase: number;
    maxBase: number;
  };
  longTermCare: {
    rateOfHealthFee: number;
  };
  employmentInsurance: {
    unemploymentEmployeeRate: number;
    unemploymentEmployerRate: number;
    employerStabilityRates: Record<
      EmploymentScaleOption,
      {label: string; description: string; rate: number}
    >;
  };
  /** 근로소득 간이세액표 자녀 세액공제 (8세 이상 20세 이하 자녀 월 차감액) */
  childTaxCreditMonthly: {
    oneChild: number;
    twoChildren: number;
    additionalPerChild: number;
    basisLabel: string;
  };
}

export const SOCIAL_INSURANCE_PERIOD_ORDER: InsuranceYearPeriod[] = [
  '2027_H1',
  '2026_H2',
  '2026_H1',
  '2025_H2',
  '2025_H1',
];

const EMPLOYER_STABILITY_RATES: Record<
  EmploymentScaleOption,
  {label: string; description: string; rate: number}
> = {
  under_150: {
    label: '150인 미만 기업',
    description: '고용안정·직업능력개발 사업주 추가 0.25%',
    rate: 0.0025,
  },
  '150_priority': {
    label: '150인 이상 우선지원대상기업',
    description: '고용안정·직업능력개발 사업주 추가 0.45%',
    rate: 0.0045,
  },
  '150_to_1000': {
    label: '150인 이상 ~ 1,000인 미만',
    description: '고용안정·직업능력개발 사업주 추가 0.65%',
    rate: 0.0065,
  },
  over_1000: {
    label: '1,000인 이상 · 국가/지자체',
    description: '고용안정·직업능력개발 사업주 추가 0.85%',
    rate: 0.0085,
  },
};

export const SOCIAL_INSURANCE_CONFIGS: Record<
  InsuranceYearPeriod,
  SocialInsurancePeriodConfig
> = {
  '2027_H1': {
    id: '2027_H1',
    year: 2027,
    label: '2027년 상반기 (1월~6월)',
    effectiveRangeLabel: '2027.01.01 ~ 2027.06.30 (국민연금 상·하한 2026.07 조정값 유지)',
    referenceNote:
      '보건복지부·국민건강보험공단·국민연금공단·고용노동부 2027년 고시 기준 (국민연금 10.0%, 건강보험 7.19% 동결, 장기요양 13.90%, 실업급여 2.0% · 고용보험법 시행령 대통령령 제37052호)',
    nationalPension: {
      totalRate: 0.1,
      employeeRate: 0.05,
      employerRate: 0.05,
      minBase: 410_000,
      maxBase: 6_590_000,
    },
    healthInsurance: {
      totalRate: 0.0719,
      employeeRate: 0.03595,
      employerRate: 0.03595,
      minTotalFee: 20_160,
      maxTotalFee: 9_183_480,
      minBase: 280_667,
      maxBase: 127_725_731,
    },
    longTermCare: {
      rateOfHealthFee: 0.139,
    },
    employmentInsurance: {
      unemploymentEmployeeRate: 0.01,
      unemploymentEmployerRate: 0.01,
      employerStabilityRates: EMPLOYER_STABILITY_RATES,
    },
    childTaxCreditMonthly: {
      oneChild: 20_830,
      twoChildren: 45_830,
      additionalPerChild: 33_330,
      basisLabel: '2026년 3월 개정 근로소득 간이세액표 자녀공제 기준',
    },
  },
  '2026_H2': {
    id: '2026_H2',
    year: 2026,
    label: '2026년 하반기 (7월~12월)',
    effectiveRangeLabel: '2026.07.01 ~ 2026.12.31 (국민연금 상·하한 2026.07 조정 반영)',
    referenceNote:
      '보건복지부·국민건강보험공단·국민연금공단·고용노동부 2026년 고시 기준 (국민연금 9.5%, 건강보험 7.19%, 장기요양 13.14%)',
    nationalPension: {
      totalRate: 0.095,
      employeeRate: 0.0475,
      employerRate: 0.0475,
      minBase: 410_000,
      maxBase: 6_590_000,
    },
    healthInsurance: {
      totalRate: 0.0719,
      employeeRate: 0.03595,
      employerRate: 0.03595,
      minTotalFee: 20_160,
      maxTotalFee: 9_183_480,
      minBase: 280_667,
      maxBase: 127_725_731,
    },
    longTermCare: {
      rateOfHealthFee: 0.1314,
    },
    employmentInsurance: {
      unemploymentEmployeeRate: 0.009,
      unemploymentEmployerRate: 0.009,
      employerStabilityRates: EMPLOYER_STABILITY_RATES,
    },
    childTaxCreditMonthly: {
      oneChild: 20_830,
      twoChildren: 45_830,
      additionalPerChild: 33_330,
      basisLabel: '2026년 3월 개정 근로소득 간이세액표 자녀공제 기준',
    },
  },
  '2026_H1': {
    id: '2026_H1',
    year: 2026,
    label: '2026년 상반기 (1월~6월)',
    effectiveRangeLabel: '2026.01.01 ~ 2026.06.30 (국민연금 상·하한 40만~637만 원 구간)',
    referenceNote:
      '보건복지부·국민건강보험공단·국민연금공단 2026년 상반기 고시 기준 (국민연금 9.5%, 건강보험 7.19%, 장기요양 13.14%)',
    nationalPension: {
      totalRate: 0.095,
      employeeRate: 0.0475,
      employerRate: 0.0475,
      minBase: 400_000,
      maxBase: 6_370_000,
    },
    healthInsurance: {
      totalRate: 0.0719,
      employeeRate: 0.03595,
      employerRate: 0.03595,
      minTotalFee: 20_160,
      maxTotalFee: 9_183_480,
      minBase: 280_667,
      maxBase: 127_725_731,
    },
    longTermCare: {
      rateOfHealthFee: 0.1314,
    },
    employmentInsurance: {
      unemploymentEmployeeRate: 0.009,
      unemploymentEmployerRate: 0.009,
      employerStabilityRates: EMPLOYER_STABILITY_RATES,
    },
    childTaxCreditMonthly: {
      oneChild: 20_830,
      twoChildren: 45_830,
      additionalPerChild: 33_330,
      basisLabel: '2026년 3월 개정 근로소득 간이세액표 자녀공제 기준 (1~2월은 개정 전 기준 적용 가능)',
    },
  },
  '2025_H2': {
    id: '2025_H2',
    year: 2025,
    label: '2025년 하반기 (7월~12월)',
    effectiveRangeLabel: '2025.07.01 ~ 2025.12.31 (국민연금 상·하한 40만~637만 원 구간)',
    referenceNote:
      '보건복지부·국민건강보험공단·고용노동부 2025년 고시 기준 (국민연금 9.0%, 건강보험 7.09%, 장기요양 12.95%)',
    nationalPension: {
      totalRate: 0.09,
      employeeRate: 0.045,
      employerRate: 0.045,
      minBase: 400_000,
      maxBase: 6_370_000,
    },
    healthInsurance: {
      totalRate: 0.0709,
      employeeRate: 0.03545,
      employerRate: 0.03545,
      minTotalFee: 19_780,
      maxTotalFee: 9_008_340,
      minBase: 279_266,
      maxBase: 127_056_982,
    },
    longTermCare: {
      rateOfHealthFee: 0.1295,
    },
    employmentInsurance: {
      unemploymentEmployeeRate: 0.009,
      unemploymentEmployerRate: 0.009,
      employerStabilityRates: EMPLOYER_STABILITY_RATES,
    },
    childTaxCreditMonthly: {
      oneChild: 12_500,
      twoChildren: 29_160,
      additionalPerChild: 25_000,
      basisLabel: '2025년 근로소득 간이세액표 자녀공제 기준',
    },
  },
  '2025_H1': {
    id: '2025_H1',
    year: 2025,
    label: '2025년 상반기 (1월~6월)',
    effectiveRangeLabel: '2025.01.01 ~ 2025.06.30 (국민연금 상·하한 39만~617만 원 구간)',
    referenceNote:
      '보건복지부·국민건강보험공단·고용노동부 2025년 상반기 고시 기준 (국민연금 9.0%, 건강보험 7.09%, 장기요양 12.95%)',
    nationalPension: {
      totalRate: 0.09,
      employeeRate: 0.045,
      employerRate: 0.045,
      minBase: 390_000,
      maxBase: 6_170_000,
    },
    healthInsurance: {
      totalRate: 0.0709,
      employeeRate: 0.03545,
      employerRate: 0.03545,
      minTotalFee: 19_780,
      maxTotalFee: 9_008_340,
      minBase: 279_266,
      maxBase: 127_056_982,
    },
    longTermCare: {
      rateOfHealthFee: 0.1295,
    },
    employmentInsurance: {
      unemploymentEmployeeRate: 0.009,
      unemploymentEmployerRate: 0.009,
      employerStabilityRates: EMPLOYER_STABILITY_RATES,
    },
    childTaxCreditMonthly: {
      oneChild: 12_500,
      twoChildren: 29_160,
      additionalPerChild: 25_000,
      basisLabel: '2025년 근로소득 간이세액표 자녀공제 기준',
    },
  },
};

export const FREELANCER_WITHHOLDING_CONFIG = {
  incomeTaxRate: 0.03,
  localIncomeTaxRateOfPayment: 0.003,
  localTaxMultiplierOfIncomeTax: 0.1,
  totalRate: 0.033,
  referenceNote:
    '소득세법 제127조·제129조(사업소득 원천징수세율 3%) 및 지방세법 제103조의13(지방소득세 0.3%)',
};

export const VAT_TAX_CONFIG = {
  standardRatePercent: 10,
  referenceNote:
    '부가가치세법 제30조(일반과세자 표준세율 10%) 기준 · 면세사업자·간이과세자는 별도 기준 적용',
};

export interface IncomeTaxBracketSpec {
  id: string;
  label: string;
  minExclusive: number;
  maxInclusive: number;
  rate: number;
  progressiveDeduction: number;
}

/** 2024~2026년 귀속 종합소득세 기본세율 과세표준 구간 (소득세법 제55조) */
export const INCOME_TAX_BRACKETS: IncomeTaxBracketSpec[] = [
  {
    id: 'bracket-1',
    label: '1,400만 원 이하',
    minExclusive: 0,
    maxInclusive: 14_000_000,
    rate: 0.06,
    progressiveDeduction: 0,
  },
  {
    id: 'bracket-2',
    label: '1,400만 원 초과 ~ 5,000만 원 이하',
    minExclusive: 14_000_000,
    maxInclusive: 50_000_000,
    rate: 0.15,
    progressiveDeduction: 1_260_000,
  },
  {
    id: 'bracket-3',
    label: '5,000만 원 초과 ~ 8,800만 원 이하',
    minExclusive: 50_000_000,
    maxInclusive: 88_000_000,
    rate: 0.24,
    progressiveDeduction: 5_760_000,
  },
  {
    id: 'bracket-4',
    label: '8,800만 원 초과 ~ 1억 5,000만 원 이하',
    minExclusive: 88_000_000,
    maxInclusive: 150_000_000,
    rate: 0.35,
    progressiveDeduction: 15_440_000,
  },
  {
    id: 'bracket-5',
    label: '1억 5,000만 원 초과 ~ 3억 원 이하',
    minExclusive: 150_000_000,
    maxInclusive: 300_000_000,
    rate: 0.38,
    progressiveDeduction: 19_940_000,
  },
  {
    id: 'bracket-6',
    label: '3억 원 초과 ~ 5억 원 이하',
    minExclusive: 300_000_000,
    maxInclusive: 500_000_000,
    rate: 0.4,
    progressiveDeduction: 25_940_000,
  },
  {
    id: 'bracket-7',
    label: '5억 원 초과 ~ 10억 원 이하',
    minExclusive: 500_000_000,
    maxInclusive: 1_000_000_000,
    rate: 0.42,
    progressiveDeduction: 35_940_000,
  },
  {
    id: 'bracket-8',
    label: '10억 원 초과',
    minExclusive: 1_000_000_000,
    maxInclusive: Number.POSITIVE_INFINITY,
    rate: 0.45,
    progressiveDeduction: 65_940_000,
  },
];

export const INCOME_TAX_ANNUAL_CONSTANTS = {
  basicPersonalDeductionPerPerson: 1_500_000,
  standardTaxCreditWithWage: 130_000,
  standardTaxCreditBusinessOnly: 70_000,
  /** 2025·2026 귀속 8~20세 자녀세액공제 (연간) */
  annualChildTaxCredit: {
    oneChild: 250_000,
    twoChildren: 550_000,
    additionalPerChild: 400_000,
  },
  /** 인적용역 등 법정 기타소득 의제필요경비율 60% */
  defaultOtherIncomeExpenseRate: 0.6,
};
