import type {
  CarAnnualPrepayMonth,
  CarVehicleCategory,
} from '../types/expandedCalculators';

export const CAR_ACQUISITION_TAX_RATES: Record<
  CarVehicleCategory,
  {label: string; ratePercent: number; description: string}
> = {
  non_biz_passenger: {
    label: '비영업용 승용차 (7%)',
    ratePercent: 7,
    description: '일반 자가용 세단·SUV·하이브리드 등 (공급가액 기준 7%)',
  },
  compact_passenger: {
    label: '비영업용 경차 (4%)',
    ratePercent: 4,
    description: '배기량 1,000cc 이하 경형 승용차 (기본 세율 4% · 감면 별도 적용)',
  },
  non_biz_van_truck: {
    label: '비영업용 승합·화물 (5%)',
    ratePercent: 5,
    description: '11인승 이상 승합차 및 화물자동차 (5%)',
  },
  business_vehicle: {
    label: '영업용 자동차 (4%)',
    ratePercent: 4,
    description: '택시·렌터카·운송업 등 영업용 등록 차량 (4%)',
  },
};

export const CAR_ACQUISITION_REDUCTION_CAPS = {
  compactCapWon: 750_000, // 경차 최대 75만 원
  evHydrogenCapWon: 1_400_000, // 전기·수소차 최대 140만 원 (~2026.12.31)
  multiChild2CapWon: 700_000, // 2자녀 일반 승용(6인승 이하) 50% 최대 70만 원
  multiChild3CapWon: 1_400_000, // 3자녀 일반 승용(6인승 이하) 최대 140만 원
  multiChild3VanMinTaxOverCapRate: 0.85, // 3자녀 7인승+ 산출세액 200만 원 초과 시 85% 감면
  multiChild3VanThresholdWon: 2_000_000,
};

/** 2026년 자동차세 연납 할인 공제율 (공제대상 기간 세액의 5%) */
export const CAR_TAX_PREPAY_CONFIG: Record<
  CarAnnualPrepayMonth,
  {label: string; remainingMonthsFactor: number; discountRateOfAnnualPercent: number}
> = {
  none: {label: '정기분 납부 (6월·12월)', remainingMonthsFactor: 0, discountRateOfAnnualPercent: 0},
  jan: {
    label: '1월 연납 (2~12월분 5% 공제 · 연세액 약 4.58%)',
    remainingMonthsFactor: 11 / 12,
    discountRateOfAnnualPercent: 4.58,
  },
  mar: {
    label: '3월 연납 (4~12월분 5% 공제 · 연세액 약 3.75%)',
    remainingMonthsFactor: 9 / 12,
    discountRateOfAnnualPercent: 3.75,
  },
  jun: {
    label: '6월 연납 (하반기 7~12월분 5% 공제 · 연세액 약 2.5%)',
    remainingMonthsFactor: 6 / 12,
    discountRateOfAnnualPercent: 2.5,
  },
  sep: {
    label: '9월 연납 (10~12월분 5% 공제 · 연세액 약 1.25%)',
    remainingMonthsFactor: 3 / 12,
    discountRateOfAnnualPercent: 1.25,
  },
};
