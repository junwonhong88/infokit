/**
 * Year-versioned statutory policy data for infokit global calculators.
 * Strictly separated from calculation engines so annual rate updates only require editing this file.
 * All figures reflect verified official government publications checked on 2026-12-20.
 */

export interface TaxBracket {
  min: number;
  max: number; // Number.POSITIVE_INFINITY for top bracket
  rate: number; // decimal, e.g. 0.20 for 20%
}

export interface PolicyMetadata {
  taxYear: string;
  effectivePeriod: string;
  lastVerifiedDate: string;
  officialSources: Array<{label: string; url: string}>;
  assumptionsNote: string;
}

export const POLICY_LAST_VERIFIED = '2026-12-20';

// ==================== UNITED STATES (2026) ====================
export type UsFilingStatus = 'single' | 'married_joint' | 'head_of_household';

export interface UsStateTaxRule {
  code: string;
  name: string;
  type: 'none' | 'flat';
  rate: number;
  note: string;
}

export const US_POLICY_2026 = {
  meta: {
    taxYear: '2026',
    effectivePeriod: 'Jan 1, 2026 – Dec 31, 2026',
    lastVerifiedDate: POLICY_LAST_VERIFIED,
    officialSources: [
      {label: 'IRS Tax Brackets & Standard Deduction', url: 'https://www.irs.gov/'},
      {label: 'SSA Contribution & Benefit Base', url: 'https://www.ssa.gov/'},
    ],
    assumptionsNote:
      'Uses 2026 IRS federal brackets, standard deduction, 401(k) elective deferral cap ($24,500; +$8,000 catch-up age 50+), and 2026 FICA caps. Excludes itemized deductions, tax credits, AMT, and Additional Medicare Tax (0.9% over $200k single).',
  } satisfies PolicyMetadata,
  standardDeduction: {
    single: 16_100,
    married_joint: 32_200,
    head_of_household: 24_150,
  } satisfies Record<UsFilingStatus, number>,
  brackets: {
    single: [
      {min: 0, max: 12_400, rate: 0.10},
      {min: 12_400, max: 50_400, rate: 0.12},
      {min: 50_400, max: 105_700, rate: 0.22},
      {min: 105_700, max: 201_775, rate: 0.24},
      {min: 201_775, max: 256_225, rate: 0.32},
      {min: 256_225, max: 640_600, rate: 0.35},
      {min: 640_600, max: Number.POSITIVE_INFINITY, rate: 0.37},
    ],
    married_joint: [
      {min: 0, max: 24_800, rate: 0.10},
      {min: 24_800, max: 100_800, rate: 0.12},
      {min: 100_800, max: 211_400, rate: 0.22},
      {min: 211_400, max: 403_550, rate: 0.24},
      {min: 403_550, max: 512_450, rate: 0.32},
      {min: 512_450, max: 768_700, rate: 0.35},
      {min: 768_700, max: Number.POSITIVE_INFINITY, rate: 0.37},
    ],
    head_of_household: [
      {min: 0, max: 17_700, rate: 0.10},
      {min: 17_700, max: 67_450, rate: 0.12},
      {min: 67_450, max: 105_700, rate: 0.22},
      {min: 105_700, max: 201_750, rate: 0.24},
      {min: 201_750, max: 256_200, rate: 0.32},
      {min: 256_200, max: 640_600, rate: 0.35},
      {min: 640_600, max: Number.POSITIVE_INFINITY, rate: 0.37},
    ],
  } satisfies Record<UsFilingStatus, TaxBracket[]>,
  fica: {
    socialSecurityRate: 0.062,
    socialSecurityWageBase: 184_500,
    medicareRate: 0.0145,
  },
  retirement401k: {
    electiveDeferralLimit: 24_500,
    catchUpAge50Plus: 8_000,
  },
  /** Only verified no-income-tax and flat-rate states are offered for direct calculation. */
  verifiedStates: [
    {code: 'TX', name: 'Texas', type: 'none', rate: 0, note: 'No state individual income tax'},
    {code: 'FL', name: 'Florida', type: 'none', rate: 0, note: 'No state individual income tax'},
    {code: 'WA', name: 'Washington', type: 'none', rate: 0, note: 'No wage income tax (7% capital gains excise tax applies separately)'},
    {code: 'NV', name: 'Nevada', type: 'none', rate: 0, note: 'No state individual income tax'},
    {code: 'TN', name: 'Tennessee', type: 'none', rate: 0, note: 'No state individual income tax'},
    {code: 'AK', name: 'Alaska', type: 'none', rate: 0, note: 'No state individual income tax'},
    {code: 'WY', name: 'Wyoming', type: 'none', rate: 0, note: 'No state individual income tax'},
    {code: 'SD', name: 'South Dakota', type: 'none', rate: 0, note: 'No state individual income tax'},
    {code: 'NH', name: 'New Hampshire', type: 'none', rate: 0, note: 'No state wage income tax'},
    {code: 'PA', name: 'Pennsylvania', type: 'flat', rate: 0.0307, note: 'Flat 3.07% state rate (local earned income taxes excluded)'},
    {code: 'NC', name: 'North Carolina', type: 'flat', rate: 0.0399, note: 'Flat 3.99% rate for 2026 (state standard deduction excluded here)'},
    {code: 'CO', name: 'Colorado', type: 'flat', rate: 0.044, note: 'Flat 4.40% rate on federal taxable income'},
    {code: 'IL', name: 'Illinois', type: 'flat', rate: 0.0495, note: 'Flat 4.95% rate (personal exemption allowance excluded here)'},
  ] satisfies UsStateTaxRule[],
};

// ==================== UNITED KINGDOM (2026/27) ====================
export type UkTaxRegion = 'england_wales_ni' | 'scotland';

export const UK_POLICY_2026_27 = {
  meta: {
    taxYear: '2026/27',
    effectivePeriod: '6 Apr 2026 – 5 Apr 2027',
    lastVerifiedDate: POLICY_LAST_VERIFIED,
    officialSources: [
      {label: 'GOV.UK Income Tax Rates', url: 'https://www.gov.uk/income-tax-rates'},
      {label: 'mygov.scot Scottish Income Tax', url: 'https://www.mygov.scot/scottish-income-tax'},
      {label: 'GOV.UK National Insurance', url: 'https://www.gov.uk/national-insurance-rates-letters'},
      {label: 'GOV.UK Stamp Duty Land Tax', url: 'https://www.gov.uk/stamp-duty-land-tax'},
    ],
    assumptionsNote:
      'Reflects 2026/27 Personal Allowance (£12,570 tapered by £1 per £2 above £100,000), separate rUK and Scottish Income Tax bands, Class 1 Employee NI (8% / 2%), and England/NI SDLT residential bands. Student loans and Scotland LBTT / Wales LTT are excluded.',
  } satisfies PolicyMetadata,
  personalAllowance: 12_570,
  personalAllowanceTaperStart: 100_000,
  /** Taxable income bands AFTER subtracting Personal Allowance */
  taxableBands: {
    england_wales_ni: [
      {min: 0, max: 37_700, rate: 0.20}, // £12,571 – £50,270 total when full PA
      {min: 37_700, max: 112_570, rate: 0.40}, // £50,271 – £125,140
      {min: 112_570, max: Number.POSITIVE_INFINITY, rate: 0.45},
    ],
    scotland: [
      {min: 0, max: 3_967, rate: 0.19}, // £12,571 – £16,537
      {min: 3_967, max: 16_956, rate: 0.20}, // £16,538 – £29,526
      {min: 16_956, max: 31_092, rate: 0.21}, // £29,527 – £43,662
      {min: 31_092, max: 62_430, rate: 0.42}, // £43,663 – £75,000
      {min: 62_430, max: 112_570, rate: 0.45}, // £75,001 – £125,140
      {min: 112_570, max: Number.POSITIVE_INFINITY, rate: 0.48},
    ],
  } satisfies Record<UkTaxRegion, TaxBracket[]>,
  nationalInsurance: {
    class1Employee: {
      primaryThreshold: 12_570,
      upperEarningsLimit: 50_270,
      mainRate: 0.08,
      upperRate: 0.02,
    },
    class4SelfEmployed: {
      lowerProfitsLimit: 12_570,
      upperProfitsLimit: 50_270,
      mainRate: 0.06,
      upperRate: 0.02,
    },
    employerSecondaryThreshold: 5_000,
    employerRate: 0.15,
  },
  sdltEnglandNi: {
    standardBands: [
      {min: 0, max: 125_000, rate: 0},
      {min: 125_000, max: 250_000, rate: 0.02},
      {min: 250_000, max: 925_000, rate: 0.05},
      {min: 925_000, max: 1_500_000, rate: 0.10},
      {min: 1_500_000, max: Number.POSITIVE_INFINITY, rate: 0.12},
    ] satisfies TaxBracket[],
    firstTimeBuyerMaxPrice: 500_000,
    firstTimeBuyerZeroLimit: 300_000,
    firstTimeBuyerRate: 0.05,
    additionalPropertySurcharge: 0.05,
    nonResidentSurcharge: 0.02,
  },
};

// ==================== GERMANY (2026) ====================
export const DE_POLICY_2026 = {
  meta: {
    taxYear: '2026',
    effectivePeriod: '01.01.2026 – 31.12.2026',
    lastVerifiedDate: POLICY_LAST_VERIFIED,
    officialSources: [
      {label: 'Bundesministerium der Finanzen (BMF)', url: 'https://www.bmf-steuerrechner.de/'},
      {label: 'Deutsche Rentenversicherung', url: 'https://www.deutsche-rentenversicherung.de/'},
    ],
    assumptionsNote:
      'Verwendet die amtlichen 2026er Beitragsbemessungsgrenzen (RV/AV 8.450 €/Monat, KV/PV 5.812,50 €/Monat), den Grundfreibetrag 12.348 € / 24.696 € sowie den durchschnittlichen Zusatzbeitrag 2,9 %. Die Einkommensteuer nutzt eine vereinfachte Progressionsannäherung (ohne exakten amtlichen PAP-Rundungsalgorithmus, Kirchensteuer und SolZ).',
  } satisfies PolicyMetadata,
  grundfreibetragSingle: 12_348,
  grundfreibetragJoint: 24_696,
  topRate42ThresholdSingle: 69_878,
  richTax45ThresholdSingle: 277_826,
  bbgMonthly: {
    pensionUnemployment: 8_450,
    healthCare: 5_812.5,
  },
  rates: {
    pensionTotal: 0.186,
    pensionEmployee: 0.093,
    unemploymentTotal: 0.026,
    unemploymentEmployee: 0.013,
    healthGeneralTotal: 0.146,
    healthGeneralEmployee: 0.073,
    healthDefaultAdditionalTotal: 0.029, // average 2026 Zusatzbeitrag
    careBaseTotal: 0.036,
    careEmployeeOneChild: 0.018,
    careChildlessSurchargeEmployee: 0.006, // >= 23 years without children
  },
};

// ==================== JAPAN (2026 / 令和8年) ====================
export const JP_POLICY_2026 = {
  meta: {
    taxYear: '2026（令和8年）',
    effectivePeriod: '2026年1月1日〜2026年12月31日',
    lastVerifiedDate: POLICY_LAST_VERIFIED,
    officialSources: [
      {label: '国税庁 給与所得控除・所得税', url: 'https://www.nta.go.jp/'},
    ],
    assumptionsNote:
      '令和8年税制改正（給与所得控除最低74万円、所得税基礎控除最大104万円・所得制限あり）および復興特別所得税2.1%を反映。住民税は標準税率10%（基礎控除43万円・均等割5,000円目安）で試算し、社会保険料・扶養控除・ふるさと納税等は入力額を差し引いて計算します。',
  } satisfies PolicyMetadata,
  incomeTaxBrackets: [
    {min: 0, max: 1_950_000, rate: 0.05},
    {min: 1_950_000, max: 3_300_000, rate: 0.10},
    {min: 3_300_000, max: 6_950_000, rate: 0.20},
    {min: 6_950_000, max: 9_000_000, rate: 0.23},
    {min: 9_000_000, max: 18_000_000, rate: 0.33},
    {min: 18_000_000, max: 40_000_000, rate: 0.40},
    {min: 40_000_000, max: Number.POSITIVE_INFINITY, rate: 0.45},
  ] satisfies TaxBracket[],
  reconstructionSurtaxRate: 0.021,
  residentTax: {
    flatRate: 0.10,
    basicDeduction: 430_000,
    perCapitaEstimate: 5_000,
  },
};

// ==================== CHINA (2026) ====================
export const CN_POLICY_2026 = {
  meta: {
    taxYear: '2026',
    effectivePeriod: '2026-01-01 至 2026-12-31',
    lastVerifiedDate: POLICY_LAST_VERIFIED,
    officialSources: [
      {label: '国家税务总局（个税与增值税）', url: 'https://www.chinatax.gov.cn/'},
    ],
    assumptionsNote:
      '按居民个人综合所得年税率表（减除费用60,000元/年即5,000元/月）及用户输入的专项扣除（五险一金个人部分）与专项附加扣除测算；增值税支持现行13%、9%、6%三档税率。五险一金具体基数上下限因城市而异，暂不自动预设城市数据。',
  } satisfies PolicyMetadata,
  annualStandardDeduction: 60_000,
  brackets: [
    {min: 0, max: 36_000, rate: 0.03},
    {min: 36_000, max: 144_000, rate: 0.10},
    {min: 144_000, max: 300_000, rate: 0.20},
    {min: 300_000, max: 420_000, rate: 0.25},
    {min: 420_000, max: 660_000, rate: 0.30},
    {min: 660_000, max: 960_000, rate: 0.35},
    {min: 960_000, max: Number.POSITIVE_INFINITY, rate: 0.45},
  ] satisfies TaxBracket[],
  vatRates: [13, 9, 6, 3, 1],
};

// ==================== FRANCE (2026 / revenus 2025) ====================
export const FR_POLICY_2026 = {
  meta: {
    taxYear: '2026 (revenus 2025)',
    effectivePeriod: 'Barème 2026 sur les revenus 2025',
    lastVerifiedDate: POLICY_LAST_VERIFIED,
    officialSources: [
      {label: 'impots.gouv.fr', url: 'https://www.impots.gouv.fr/'},
      {label: 'Service-Public.fr', url: 'https://www.service-public.fr/'},
    ],
    assumptionsNote:
      'Applique le barème progressif par part de quotient familial (0 % / 11 % / 30 % / 41 % / 45 %). Hors plafonnement du quotient familial, décote et réductions/crédits d’impôt spécifiques.',
  } satisfies PolicyMetadata,
  bracketsPerPart: [
    {min: 0, max: 11_600, rate: 0},
    {min: 11_600, max: 29_579, rate: 0.11},
    {min: 29_579, max: 84_577, rate: 0.30},
    {min: 84_577, max: 181_917, rate: 0.41},
    {min: 181_917, max: Number.POSITIVE_INFINITY, rate: 0.45},
  ] satisfies TaxBracket[],
  tvaRates: [20, 10, 5.5, 2.1],
};

// ==================== CANADA (2026) ====================
export interface CaSalesTaxProvince {
  code: string;
  name: string;
  label: string;
  totalRatePercent: number;
  detail: string;
}

export const CA_POLICY_2026 = {
  meta: {
    taxYear: '2026',
    effectivePeriod: 'Jan 1, 2026 – Dec 31, 2026',
    lastVerifiedDate: POLICY_LAST_VERIFIED,
    officialSources: [
      {label: 'Canada Revenue Agency (CRA)', url: 'https://www.canada.ca/en/revenue-agency.html'},
      {label: 'GST/HST Provincial Rates (Canada.ca)', url: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate.html'},
    ],
    assumptionsNote:
      'Uses 2026 CRA federal income tax brackets (lowest rate 14%), income-tested Basic Personal Amount ($16,452 to $14,829), RRSP cap ($33,810; 18% of prior-year earned income), and official GST/HST/PST/QST rates across all 13 provinces/territories. Provincial income tax brackets are excluded and marked coming soon.',
  } satisfies PolicyMetadata,
  brackets: [
    {min: 0, max: 58_523, rate: 0.14},
    {min: 58_523, max: 117_045, rate: 0.205},
    {min: 117_045, max: 181_440, rate: 0.26},
    {min: 181_440, max: 258_482, rate: 0.29},
    {min: 258_482, max: Number.POSITIVE_INFINITY, rate: 0.33},
  ] satisfies TaxBracket[],
  bpa: {
    max: 16_452,
    min: 14_829,
    phaseOutStart: 181_440,
    phaseOutEnd: 258_482,
    creditRate: 0.14,
  },
  rrsp: {
    rate: 0.18,
    maxDollarLimit: 33_810,
  },
  provincesSalesTax: [
    {code: 'ON', name: 'Ontario', label: 'HST 13%', totalRatePercent: 13, detail: 'Harmonized Sales Tax'},
    {code: 'QC', name: 'Québec', label: 'GST 5% + QST 9.975%', totalRatePercent: 14.975, detail: 'Federal GST + Québec Sales Tax'},
    {code: 'BC', name: 'British Columbia', label: 'GST 5% + PST 7%', totalRatePercent: 12, detail: 'Federal GST + Provincial Sales Tax'},
    {code: 'AB', name: 'Alberta', label: 'GST 5%', totalRatePercent: 5, detail: 'No provincial sales tax'},
    {code: 'MB', name: 'Manitoba', label: 'GST 5% + PST 7%', totalRatePercent: 12, detail: 'Federal GST + RST/PST'},
    {code: 'SK', name: 'Saskatchewan', label: 'GST 5% + PST 6%', totalRatePercent: 11, detail: 'Federal GST + Provincial Sales Tax'},
    {code: 'NS', name: 'Nova Scotia', label: 'HST 14%', totalRatePercent: 14, detail: 'Harmonized Sales Tax (adjusted rate)'},
    {code: 'NB', name: 'New Brunswick', label: 'HST 15%', totalRatePercent: 15, detail: 'Harmonized Sales Tax'},
    {code: 'NL', name: 'Newfoundland & Labrador', label: 'HST 15%', totalRatePercent: 15, detail: 'Harmonized Sales Tax'},
    {code: 'PE', name: 'Prince Edward Island', label: 'HST 15%', totalRatePercent: 15, detail: 'Harmonized Sales Tax'},
    {code: 'YT', name: 'Yukon', label: 'GST 5%', totalRatePercent: 5, detail: 'Federal GST only'},
    {code: 'NT', name: 'Northwest Territories', label: 'GST 5%', totalRatePercent: 5, detail: 'Federal GST only'},
    {code: 'NU', name: 'Nunavut', label: 'GST 5%', totalRatePercent: 5, detail: 'Federal GST only'},
  ] satisfies CaSalesTaxProvince[],
};

// ==================== AUSTRALIA (2025-26 & 2026-27) ====================
export type AuFinancialYear = '2026-27' | '2025-26';

export const AU_POLICY = {
  meta: {
    taxYear: '2025–26 / 2026–27',
    effectivePeriod: '1 Jul 2025 – 30 Jun 2027',
    lastVerifiedDate: POLICY_LAST_VERIFIED,
    officialSources: [
      {label: 'ATO Individual Income Tax Rates', url: 'https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents'},
      {label: 'ATO Superannuation Guarantee', url: 'https://www.ato.gov.au/'},
      {label: 'Services Australia Medicare Levy', url: 'https://www.servicesaustralia.gov.au/'},
    ],
    assumptionsNote:
      'Includes legislated 2026–27 cut reducing the second resident bracket from 16% to 15%, 2% standard Medicare levy (excludes low-income phase-in and MLS surcharge), 12.0% Superannuation Guarantee (cap $270,830 for 2026–27), and 10% GST. Excludes LITO/SAPTO and HELP/HECS repayments.',
  } satisfies PolicyMetadata,
  residentBrackets: {
    '2025-26': [
      {min: 0, max: 18_200, rate: 0},
      {min: 18_200, max: 45_000, rate: 0.16},
      {min: 45_000, max: 135_000, rate: 0.30},
      {min: 135_000, max: 190_000, rate: 0.37},
      {min: 190_000, max: Number.POSITIVE_INFINITY, rate: 0.45},
    ],
    '2026-27': [
      {min: 0, max: 18_200, rate: 0},
      {min: 18_200, max: 45_000, rate: 0.15},
      {min: 45_000, max: 135_000, rate: 0.30},
      {min: 135_000, max: 190_000, rate: 0.37},
      {min: 190_000, max: Number.POSITIVE_INFINITY, rate: 0.45},
    ],
  } satisfies Record<AuFinancialYear, TaxBracket[]>,
  medicareLevyRate: 0.02,
  superGuaranteeRate: 0.12,
  superAnnualCap2026_27: 270_830,
  gstRatePercent: 10,
};

// ==================== INDIA (FY 2025-26 & 2026-27 New Regime) ====================
export const IN_POLICY_2026 = {
  meta: {
    taxYear: 'FY 2025–26 / 2026–27 (New Regime)',
    effectivePeriod: '1 Apr 2025 – 31 Mar 2027',
    lastVerifiedDate: POLICY_LAST_VERIFIED,
    officialSources: [
      {label: 'Income Tax Department of India', url: 'https://www.incometax.gov.in/'},
      {label: 'GST Council Portal', url: 'https://www.gst.gov.in/'},
    ],
    assumptionsNote:
      'Uses default New Tax Regime slabs, ₹75,000 standard deduction for salaried employees, Section 87A rebate (up to ₹60,000 when taxable income ≤ ₹12,00,000), and 4% Health & Education Cess. Old Regime with custom 80C/80D/HRA deductions and surcharge above ₹50L are excluded.',
  } satisfies PolicyMetadata,
  standardDeductionSalaried: 75_000,
  section87aMaxTaxable: 1_200_000,
  section87aMaxRebate: 60_000,
  cessRate: 0.04,
  newRegimeSlabs: [
    {min: 0, max: 400_000, rate: 0},
    {min: 400_000, max: 800_000, rate: 0.05},
    {min: 800_000, max: 1_200_000, rate: 0.10},
    {min: 1_200_000, max: 1_600_000, rate: 0.15},
    {min: 1_600_000, max: 2_000_000, rate: 0.20},
    {min: 2_000_000, max: 2_400_000, rate: 0.25},
    {min: 2_400_000, max: Number.POSITIVE_INFINITY, rate: 0.30},
  ] satisfies TaxBracket[],
  gstSlabs: [0, 5, 12, 18, 28],
  epf: {
    employeeRate: 0.12,
    employerEpfRate: 0.0367,
    employerEpsRate: 0.0833,
    statutoryWageCeiling: 15_000,
  },
};

// ==================== BRAZIL (2026) ====================
export const BR_POLICY_2026 = {
  meta: {
    taxYear: '2026',
    effectivePeriod: '01/01/2026 – 31/12/2026',
    lastVerifiedDate: POLICY_LAST_VERIFIED,
    officialSources: [
      {label: 'Receita Federal do Brasil', url: 'https://www.gov.br/receitafederal/'},
      {label: 'INSS / Governo do Brasil', url: 'https://www.gov.br/inss/'},
    ],
    assumptionsNote:
      'Utiliza a tabela progressiva do INSS 2026 (Portaria Interministerial MPS/MF nº 13: piso R$ 1.621,00, teto R$ 8.475,55, desconto máx. R$ 988,09), tabela mensal do IRRF 2026 (dedução R$ 189,59/dependente) com a nova faixa de isenção até R$ 5.000 e redução gradual até R$ 7.350, e alíquota padrão do FGTS (8% CLT / 2% aprendiz).',
  } satisfies PolicyMetadata,
  inss: {
    minimumWage: 1_621.0,
    ceiling: 8_475.55,
    maxEmployeeDiscount: 988.09,
    brackets: [
      {min: 0, max: 1_621.0, rate: 0.075},
      {min: 1_621.0, max: 2_902.84, rate: 0.09},
      {min: 2_902.84, max: 4_354.27, rate: 0.12},
      {min: 4_354.27, max: 8_475.55, rate: 0.14},
    ] satisfies TaxBracket[],
  },
  irrf: {
    dependentDeduction: 189.59,
    zeroTaxGrossThreshold: 5_000.0,
    linearReductionEndGross: 7_350.0,
    brackets: [
      {min: 0, max: 2_428.8, rate: 0, deduction: 0},
      {min: 2_428.8, max: 2_826.65, rate: 0.075, deduction: 182.16},
      {min: 2_826.65, max: 3_751.05, rate: 0.15, deduction: 394.16},
      {min: 3_751.05, max: 4_664.68, rate: 0.225, deduction: 675.49},
      {min: 4_664.68, max: Number.POSITIVE_INFINITY, rate: 0.275, deduction: 908.73},
    ],
  },
  fgts: {
    cltRate: 0.08,
    apprenticeRate: 0.02,
  },
};

// ==================== SPAIN (2026) ====================
export const ES_POLICY_2026 = {
  meta: {
    taxYear: '2026',
    effectivePeriod: '01/01/2026 – 31/12/2026',
    lastVerifiedDate: POLICY_LAST_VERIFIED,
    officialSources: [
      {label: 'Agencia Tributaria (AEAT)', url: 'https://sede.agenciatributaria.gob.es/'},
      {label: 'Seguridad Social', url: 'https://www.seg-social.es/'},
    ],
    assumptionsNote:
      'Aplica la escala general de referencia del IRPF 2026 (estatal + autonómica orientativa 19 %–47 %) y mínimo del contribuyente general de 5.550 €, más cotizaciones del trabajador en Régimen General (4,70 % CC, 1,55 % indefinido / 1,60 % temporal desempleo, 0,10 % FP y 0,15 % MEI 2026). Las comunidades autónomas pueden variar ligeramente el tramo autonómico.',
  } satisfies PolicyMetadata,
  irpfReferenceBrackets: [
    {min: 0, max: 12_450, rate: 0.19},
    {min: 12_450, max: 20_200, rate: 0.24},
    {min: 20_200, max: 35_200, rate: 0.30},
    {min: 35_200, max: 60_000, rate: 0.37},
    {min: 60_000, max: 300_000, rate: 0.45},
    {min: 300_000, max: Number.POSITIVE_INFINITY, rate: 0.47},
  ] satisfies TaxBracket[],
  minimoContribuyente: 5_550,
  seguridadSocialWorker: {
    contingenciasComunes: 0.047,
    desempleoIndefinido: 0.0155,
    desempleoTemporal: 0.016,
    formacionProfesional: 0.001,
    mei2026Worker: 0.0015,
  },
  ivaRates: [21, 10, 4],
};
