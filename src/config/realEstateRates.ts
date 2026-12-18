export const REAL_ESTATE_LTV_RULES = {
  regulated: {
    none: 40,
    one_dispose: 40,
    one_keep: 0,
    multi: 0,
    firstTime: 70,
    firstTimeCapWon: 600_000_000,
  },
  non_regulated: {
    none: 70,
    one_dispose: 70,
    one_keep: 60,
    multi: 60,
    firstTime: 80,
    firstTimeCapWon: 600_000_000,
  },
  /** 규제지역 주택가격 구간별 대출 상한 (2025.10.15 대책 참고 기준) */
  regulatedPriceCaps: [
    {maxPrice: 1_500_000_000, capWon: 600_000_000, label: '15억 원 이하 최대 6억 원'},
    {maxPrice: 2_500_000_000, capWon: 400_000_000, label: '15억~25억 원 최대 4억 원'},
    {maxPrice: Infinity, capWon: 200_000_000, label: '25억 원 초과 최대 2억 원'},
  ],
};

export interface BrokerageBracket {
  maxAmountExclusive: number;
  maxRatePercent: number;
  capLimitAmount: number | null;
  label: string;
}

export const HOUSING_SALE_BROKERAGE_BRACKETS: BrokerageBracket[] = [
  {maxAmountExclusive: 50_000_000, maxRatePercent: 0.6, capLimitAmount: 250_000, label: '5천만 원 미만'},
  {maxAmountExclusive: 200_000_000, maxRatePercent: 0.5, capLimitAmount: 800_000, label: '5천만~2억 원 미만'},
  {maxAmountExclusive: 900_000_000, maxRatePercent: 0.4, capLimitAmount: null, label: '2억~9억 원 미만'},
  {maxAmountExclusive: 1_200_000_000, maxRatePercent: 0.5, capLimitAmount: null, label: '9억~12억 원 미만'},
  {maxAmountExclusive: 1_500_000_000, maxRatePercent: 0.6, capLimitAmount: null, label: '12억~15억 원 미만'},
  {maxAmountExclusive: Infinity, maxRatePercent: 0.7, capLimitAmount: null, label: '15억 원 이상'},
];

export const HOUSING_RENT_BROKERAGE_BRACKETS: BrokerageBracket[] = [
  {maxAmountExclusive: 50_000_000, maxRatePercent: 0.5, capLimitAmount: 200_000, label: '5천만 원 미만'},
  {maxAmountExclusive: 100_000_000, maxRatePercent: 0.4, capLimitAmount: 300_000, label: '5천만~1억 원 미만'},
  {maxAmountExclusive: 600_000_000, maxRatePercent: 0.3, capLimitAmount: null, label: '1억~6억 원 미만'},
  {maxAmountExclusive: 1_200_000_000, maxRatePercent: 0.4, capLimitAmount: null, label: '6억~12억 원 미만'},
  {maxAmountExclusive: 1_500_000_000, maxRatePercent: 0.5, capLimitAmount: null, label: '12억~15억 원 미만'},
  {maxAmountExclusive: Infinity, maxRatePercent: 0.6, capLimitAmount: null, label: '15억 원 이상'},
];

export const ACQUISITION_TAX_CONFIG = {
  /** 1주택 일반 취득세율 (6억 이하 1%, 6~9억 1~3% 누진, 9억 초과 3%) */
  nonHousingRates: {
    officetel: {acqRate: 4.0, eduRate: 0.4, ruralRate: 0.2, label: '오피스텔 유상거래 (4.6%)'},
    commercial: {acqRate: 4.0, eduRate: 0.4, ruralRate: 0.2, label: '상가·업무시설 (4.6%)'},
    land: {acqRate: 4.0, eduRate: 0.4, ruralRate: 0.2, label: '토지 일반(비농지) (4.6%)'},
  },
  firstTimeMaxPriceWon: 1_200_000_000,
  firstTimeGeneralCapWon: 2_000_000,
  firstTimeYoungOrDepopCapWon: 3_000_000,
};

export const AREA_CONVERSION_CONSTANTS = {
  /** 대한민국 법정 계량 단위: 1평 = 400 / 121 ㎡ ≈ 3.305785124 ㎡ */
  SQM_PER_PYEONG: 400 / 121,
  /** 국제 표준 피트: 1 ft² = 0.09290304 ㎡ */
  SQM_PER_SQFT: 0.09290304,
};
