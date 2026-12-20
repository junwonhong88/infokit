import type {UnitCategory} from '../types/lifeUtilityCalculators';

/**
 * 2025~2026년 대한민국 법정공휴일 및 대체공휴일 목록 (영업일 계산기 기준)
 * 출처: 관공서의 공휴일에 관한 규정 (인사혁신처·행정안전부 공고)
 */
export const KOREAN_STATUTORY_HOLIDAYS: Record<string, string> = {
  // 2025년
  '2025-01-01': '신정',
  '2025-01-27': '설날 임시공휴일',
  '2025-01-28': '설날 연휴',
  '2025-01-29': '설날',
  '2025-01-30': '설날 연휴',
  '2025-03-01': '삼일절',
  '2025-03-03': '삼일절 대체공휴일',
  '2025-05-05': '어린이날·부처님오신날',
  '2025-05-06': '부처님오신날 대체공휴일',
  '2025-06-03': '제21대 대통령선거일',
  '2025-06-06': '현충일',
  '2025-08-15': '광복절',
  '2025-10-03': '개천절',
  '2025-10-05': '추석 연휴',
  '2025-10-06': '추석',
  '2025-10-07': '추석 연휴',
  '2025-10-08': '추석 대체공휴일',
  '2025-10-09': '한글날',
  '2025-12-25': '성탄절',

  // 2026년
  '2026-01-01': '신정',
  '2026-02-16': '설날 연휴',
  '2026-02-17': '설날',
  '2026-02-18': '설날 연휴',
  '2026-03-01': '삼일절',
  '2026-03-02': '삼일절 대체공휴일',
  '2026-05-05': '어린이날',
  '2026-05-24': '부처님오신날',
  '2026-05-25': '부처님오신날 대체공휴일',
  '2026-06-03': '제9회 전국동시지방선거일',
  '2026-06-06': '현충일',
  '2026-07-17': '제헌절',
  '2026-08-15': '광복절',
  '2026-08-17': '광복절 대체공휴일',
  '2026-09-24': '추석 연휴',
  '2026-09-25': '추석',
  '2026-09-26': '추석 연휴',
  '2026-10-03': '개천절',
  '2026-10-05': '개천절 대체공휴일',
  '2026-10-09': '한글날',
  '2026-12-25': '성탄절',
};

export const LABOR_DAY_DATES: Record<string, string> = {
  '2025-05-01': '근로자의 날 (법정 유급휴일)',
  '2026-05-01': '근로자의 날 (법정 유급휴일)',
};

/**
 * 2026년 한국전력공사(KEPCO) 주택용 전력 요금 기준
 * - 2025년 7월 시행 전력산업기반기금 2.7% 인하 반영
 * - 기후환경요금 9.0원/kWh, 연료비조정액 +5.0원/kWh 기준
 */
export const KEPCO_RESIDENTIAL_TARIFF_2026 = {
  referenceDate: '2026년 한국전력공사 주택용 전력 요금표 (전력산업기반기금 2.7%)',
  climateRatePerKwh: 9.0,
  fuelAdjustmentPerKwh: 5.0,
  vatRate: 0.1,
  powerFundRate: 0.027,
  lowVoltage: {
    label: '주택용 저압 (일반 주택·빌라·단독주택)',
    baseCharges: [910, 1600, 7300] as const,
    unitRates: [120.0, 214.6, 307.3] as const,
    superuserRate: 736.2,
  },
  highVoltage: {
    label: '주택용 고압 (아파트 관리비 고지 등)',
    baseCharges: [730, 1260, 6060] as const,
    unitRates: [105.0, 174.0, 242.3] as const,
    superuserRate: 601.3,
  },
  normalThresholds: [200, 400] as const,
  summerThresholds: [300, 450] as const,
  superuserThresholdKwh: 1000,
};

export interface UnitDefinition {
  id: string;
  label: string;
  symbol: string;
  toBaseFactor?: number;
}

export const UNIT_CATEGORY_META: Record<
  UnitCategory,
  {label: string; units: UnitDefinition[]}
> = {
  length: {
    label: '길이',
    units: [
      {id: 'mm', label: '밀리미터 (mm)', symbol: 'mm', toBaseFactor: 0.001},
      {id: 'cm', label: '센티미터 (cm)', symbol: 'cm', toBaseFactor: 0.01},
      {id: 'm', label: '미터 (m)', symbol: 'm', toBaseFactor: 1},
      {id: 'km', label: '킬로미터 (km)', symbol: 'km', toBaseFactor: 1000},
      {id: 'inch', label: '인치 (inch)', symbol: 'in', toBaseFactor: 0.0254},
      {id: 'ft', label: '피트 (ft)', symbol: 'ft', toBaseFactor: 0.3048},
      {id: 'yd', label: '야드 (yd)', symbol: 'yd', toBaseFactor: 0.9144},
      {id: 'mile', label: '마일 (mile)', symbol: 'mi', toBaseFactor: 1609.344},
    ],
  },
  weight: {
    label: '무게·질량',
    units: [
      {id: 'mg', label: '밀리그램 (mg)', symbol: 'mg', toBaseFactor: 0.001},
      {id: 'g', label: '그램 (g)', symbol: 'g', toBaseFactor: 1},
      {id: 'kg', label: '킬로그램 (kg)', symbol: 'kg', toBaseFactor: 1000},
      {id: 'ton', label: '톤 (t)', symbol: 't', toBaseFactor: 1_000_000},
      {id: 'oz', label: '온스 (oz)', symbol: 'oz', toBaseFactor: 28.349523125},
      {id: 'lb', label: '파운드 (lb)', symbol: 'lb', toBaseFactor: 453.59237},
      {id: 'geun', label: '근 (고기 600g)', symbol: '근', toBaseFactor: 600},
    ],
  },
  temperature: {
    label: '온도',
    units: [
      {id: 'C', label: '섭씨 (℃)', symbol: '℃'},
      {id: 'F', label: '화씨 (℉)', symbol: '℉'},
      {id: 'K', label: '켈빈 (K)', symbol: 'K'},
    ],
  },
  data: {
    label: '데이터 용량',
    units: [
      {id: 'B', label: '바이트 (B)', symbol: 'B'},
      {id: 'KB', label: '킬로바이트 (KB)', symbol: 'KB'},
      {id: 'MB', label: '메가바이트 (MB)', symbol: 'MB'},
      {id: 'GB', label: '기가바이트 (GB)', symbol: 'GB'},
      {id: 'TB', label: '테라바이트 (TB)', symbol: 'TB'},
    ],
  },
  speed: {
    label: '속도',
    units: [
      {id: 'mps', label: '초속 (m/s)', symbol: 'm/s', toBaseFactor: 1},
      {id: 'kmh', label: '시속 (km/h)', symbol: 'km/h', toBaseFactor: 1 / 3.6},
      {id: 'mph', label: '마일/시 (mph)', symbol: 'mph', toBaseFactor: 0.44704},
      {id: 'knot', label: '노트 (knot)', symbol: 'kn', toBaseFactor: 0.514444},
    ],
  },
  volume: {
    label: '부피·용량',
    units: [
      {id: 'mL', label: '밀리리터 (mL / cc)', symbol: 'mL', toBaseFactor: 0.001},
      {id: 'L', label: '리터 (L)', symbol: 'L', toBaseFactor: 1},
      {id: 'm3', label: '세제곱미터 (㎥)', symbol: '㎥', toBaseFactor: 1000},
      {id: 'gal', label: '미국 갤런 (gal)', symbol: 'gal', toBaseFactor: 3.785411784},
      {id: 'floz', label: '액량 온스 (fl oz)', symbol: 'fl oz', toBaseFactor: 0.02957352956},
    ],
  },
};
