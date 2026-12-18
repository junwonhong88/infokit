import type {
  DepositTaxType,
  DsrInstitutionType,
  DsrRateType,
  DsrRegionType,
} from '../types/expandedCalculators';

export const DEPOSIT_TAX_CONFIGS: Record<
  DepositTaxType,
  {
    label: string;
    incomeTaxRate: number;
    localOrSpecialRate: number;
    totalTaxRatePercent: number;
    description: string;
  }
> = {
  normal_154: {
    label: '일반과세 (15.4%)',
    incomeTaxRate: 0.14,
    localOrSpecialRate: 0.014,
    totalTaxRatePercent: 15.4,
    description: '시중은행·저축은행 일반 예·적금 표준 (소득세 14% + 지방소득세 1.4%)',
  },
  mutual_2026_14: {
    label: '세금우대·저율과세 1.4% (2026 소득기준 충족)',
    incomeTaxRate: 0,
    localOrSpecialRate: 0.014,
    totalTaxRatePercent: 1.4,
    description:
      '농협·수협·신협·새마을금고 조합원 예탁금 3,000만 원 한도 · 총급여 7,000만 원(종소 6,000만 원) 이하 시 농특세 1.4%만 과세 (~2028년)',
  },
  mutual_2026_50: {
    label: '상호금융 분리과세 5.0% (2026 소득기준 초과)',
    incomeTaxRate: 0.05,
    localOrSpecialRate: 0,
    totalTaxRatePercent: 5.0,
    description:
      '2026년 조세특례제한법 개정 반영: 상호금융 조합원 예탁금 중 총급여 7,000만 원 초과 시 저율 분리과세 5% 적용 (2027년 9%)',
  },
  tax_free_0: {
    label: '비과세 (0%)',
    incomeTaxRate: 0,
    localOrSpecialRate: 0,
    totalTaxRatePercent: 0,
    description: '비과세종합저축(만 65세 이상 등 5,000만 원 한도) 또는 비과세 특례 대상',
  },
};

export const DSR_INSTITUTION_LIMITS: Record<
  DsrInstitutionType,
  {label: string; limitPercent: number}
> = {
  bank: {
    label: '은행권 (DSR 40% 이내)',
    limitPercent: 40,
  },
  non_bank: {
    label: '제2금융권·비은행권 (DSR 50% 이내)',
    limitPercent: 50,
  },
};

/** 2025년 7월 시행 3단계 스트레스 DSR 및 2025.10.15 부동산 대책 기준 */
export const STRESS_DSR_CONFIG = {
  baseRatesByRegion: {
    metropolitan_regulated: {
      label: '수도권·규제지역 (10.15 대책 주담대 하한 3.0% / 일반 1.50%)',
      mortgageFloorRatePercent: 3.0,
      creditAddonRatePercent: 1.5,
    },
    non_metropolitan: {
      label: '비수도권·지방 (주담대 0.75% 한시 완화)',
      mortgageFloorRatePercent: 0.75,
      creditAddonRatePercent: 0.75,
    },
  } satisfies Record<
    DsrRegionType,
    {
      label: string;
      mortgageFloorRatePercent: number;
      creditAddonRatePercent: number;
    }
  >,
  rateTypeMultipliers: {
    variable: {label: '변동금리 (100% 반영)', multiplier: 1.0},
    mixed_5y: {label: '5년 혼합형 (고정비중 반영 80%)', multiplier: 0.8},
    periodic_5y: {label: '5년 주기형 (고정비중 반영 40%)', multiplier: 0.4},
    fixed: {label: '순수 고정금리 (0% 반영)', multiplier: 0},
  } satisfies Record<DsrRateType, {label: string; multiplier: number}>,
  creditLoanStressThresholdWon: 100_000_000,
  creditLoanStandardTermYears: 5,
  referenceLabel: '2025년 7월 3단계 스트레스 DSR 및 10.15 대책 기준',
};
