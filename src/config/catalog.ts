import type {CalculatorId} from '../types/calculator';

export type CategoryId =
  | 'all'
  | 'salary-labor'
  | 'tax-insurance'
  | 'finance-loan'
  | 'life-calc'
  | 'info-docs';

export interface CategoryDefinition {
  id: CategoryId;
  path: string;
  label: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export type ToolStatus = 'available' | 'coming_soon';

export interface ToolItem {
  id: string;
  categoryId: Exclude<CategoryId, 'all'>;
  name: string;
  description: string;
  status: ToolStatus;
  calculatorId?: CalculatorId;
  path?: string;
  isPopular?: boolean;
  isRecent?: boolean;
  addedDateLabel: string;
  keywords: string[];
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'all',
    path: '/tools',
    label: '전체 도구',
    description:
      '인포킷(infokit)에서 운영 중인 급여·노동 계산기 8종, 세금·보험 계산기 5종과 순차 오픈 예정인 금융·대출, 생활·계산, 정보·서류 도구를 한눈에 확인하세요.',
    seoTitle: '전체 도구 목록 – 급여·세금·금융·생활 계산기 | 인포킷',
    seoDescription:
      '인포킷(infokit)의 월급·시급·주휴수당·퇴직금·연차수당·4대보험·프리랜서 3.3%·세전 세후 급여·부가가치세·종합소득세 계산기를 무료로 이용해 보세요.',
  },
  {
    id: 'salary-labor',
    path: '/category/salary-labor',
    label: '급여·노동',
    description:
      '월급 시급 환산, 주휴수당, 연장근로수당, 퇴직금, 연차수당, 최저임금, 통상임금, 해고예고수당 등 바로 이용 가능한 급여·노무 계산 도구입니다.',
    seoTitle: '급여·노동 계산기 모음 – 월급·시급·주휴수당·연차수당·퇴직금 | 인포킷',
    seoDescription:
      '인포킷의 월급 계산기, 시급 계산기, 주휴수당 계산기, 연장근로수당, 퇴직금 계산기, 연차수당 계산기, 2026년 최저임금, 통상임금, 해고예고수당 계산기를 무료로 이용해 보세요.',
  },
  {
    id: 'tax-insurance',
    path: '/category/tax-insurance',
    label: '세금·보험',
    description:
      '4대보험 계산기, 프리랜서 3.3% 원천징수, 세전·세후 급여 실수령액, 부가가치세, 종합소득세 예상 계산기를 최신 공식 기준에 따라 바로 이용할 수 있습니다.',
    seoTitle: '세금·보험 계산기 모음 – 4대보험·프리랜서 3.3%·세전 세후·부가세·종합소득세 | 인포킷',
    seoDescription:
      '인포킷(infokit)에서 2026년·2025년 4대보험 계산기, 프리랜서 3.3% 계산기, 세전·세후 급여 실수령액 역산, 부가가치세, 종합소득세 예상 계산기를 무료로 이용해 보세요.',
  },
  {
    id: 'finance-loan',
    path: '/category/finance-loan',
    label: '금융·대출',
    description:
      '대출이자 계산기와 예금 이자 계산기, 원리금 상환 계획 등 가계 금융 계산 도구를 순차 오픈 예정으로 준비 중인 카테고리입니다.',
    seoTitle: '금융·대출 계산기 – 대출이자·예금 이자·원리금 상환 오픈 예정 | 인포킷',
    seoDescription:
      '인포킷(infokit)의 대출이자 계산기, 예금 이자 계산기, 원리금 상환 계산기 등 일상 금융 계획을 돕는 도구를 순차적으로 준비하고 있습니다.',
  },
  {
    id: 'life-calc',
    path: '/category/life-calc',
    label: '생활·계산',
    description:
      '날짜 계산기, 생활비 계산기, 자동차 유지비, 기름값 등 실생활에 밀접한 계산 도구를 순차 오픈 예정으로 준비 중인 카테고리입니다.',
    seoTitle: '생활·계산 도구 – 날짜·생활비·자동차 유지비 오픈 예정 | 인포킷',
    seoDescription:
      '인포킷(infokit)에서 날짜 계산기, 생활비 계산기, 자동차 유지비, 기름값 계산기 등 생활 편의 도구를 순차적으로 추가할 예정입니다.',
  },
  {
    id: 'info-docs',
    path: '/category/info-docs',
    label: '정보·서류',
    description:
      '근로계약서와 급여명세서 등 직장 생활에서 자주 확인해야 하는 문서 체크리스트와 계산 기준 정보를 준비·정리하는 카테고리입니다.',
    seoTitle: '정보·서류 안내 – 근로계약서·급여명세서·계산 기준 | 인포킷',
    seoDescription:
      '인포킷(infokit)에서 근로계약서 필수 확인 항목과 급여명세서 읽는 법, 계산 기준 및 면책 안내를 확인하실 수 있습니다.',
  },
];

export const TOOLS_CATALOG: ToolItem[] = [
  {
    id: 'tool-hourly',
    categoryId: 'salary-labor',
    name: '월급 시급 환산 계산기',
    description:
      '세전 월급과 주 근무시간, 월 환산 근로시간(기본 209시간)을 입력해 시급과 일급·주급을 계산합니다.',
    status: 'available',
    calculatorId: 'hourly',
    path: '/hourly-wage',
    isPopular: true,
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['월급', '시급', '209시간', '일급', '주급', '통상시급', '급여'],
  },
  {
    id: 'tool-weekly-allowance',
    categoryId: 'salary-labor',
    name: '주휴수당 계산기',
    description:
      '시급과 주 소정근로시간, 근무일수를 입력해 주 15시간 이상 요건에 따른 주휴수당을 계산합니다.',
    status: 'available',
    calculatorId: 'weekly-allowance',
    path: '/weekly-allowance',
    isPopular: true,
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['주휴수당', '주 15시간', '시급', '알바', '단시간', '주휴시간'],
  },
  {
    id: 'tool-overtime',
    categoryId: 'salary-labor',
    name: '연장근로수당 계산기',
    description:
      '시급과 연장근로시간, 사업장 상시근로자 수(5인 이상·미만)를 선택해 예상 수당을 계산합니다.',
    status: 'available',
    calculatorId: 'overtime',
    path: '/overtime-pay',
    isPopular: true,
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['연장근로', '야근수당', '초과근무', '5인 이상', '가산수당', '1.5배'],
  },
  {
    id: 'tool-severance',
    categoryId: 'salary-labor',
    name: '퇴직금 계산기',
    description:
      '입사일·퇴사일과 최근 3개월 급여·상여금을 입력해 계속근로기간과 평균임금·통상임금 비교 기준 퇴직금을 계산합니다.',
    status: 'available',
    calculatorId: 'severance',
    path: '/severance-pay',
    isPopular: true,
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: [
      '퇴직금',
      '퇴직금 계산기',
      '평균임금',
      '통상임금',
      '계속근로기간',
      '근속연수',
      '근속기간',
      '퇴사',
      '상여금',
      '연차수당',
    ],
  },
  {
    id: 'tool-annual-leave',
    categoryId: 'salary-labor',
    name: '연차수당 계산기',
    description:
      '입사일·기준일, 상시근로자 수, 출근율, 3년 이상 가산 연차와 1일 통상임금을 반영해 미사용 연차수당을 계산합니다.',
    status: 'available',
    calculatorId: 'annual-leave',
    path: '/annual-leave',
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['연차', '연차수당', '미사용연차', '휴가', '가산연차', '사용촉진'],
  },
  {
    id: 'tool-minimum-wage',
    categoryId: 'salary-labor',
    name: '최저임금 계산기',
    description:
      '2026년 최저임금(시급 10,320원 · 월 209시간 2,156,880원) 등 연도별 기준과 산입 임금 범위를 반영해 최저임금 충족 여부를 비교합니다.',
    status: 'available',
    calculatorId: 'minimum-wage',
    path: '/minimum-wage',
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['최저임금', '최저시급', '2026년 최저임금', '10320원', '209시간', '산입범위', '주휴수당'],
  },
  {
    id: 'tool-ordinary-wage',
    categoryId: 'salary-labor',
    name: '통상임금 계산기',
    description:
      '2024년 12월 19일 대법원 전원합의체 판결 기준을 반영해 임금 항목별 통상임금 해당 여부와 월·시급·일급 통상임금을 계산합니다.',
    status: 'available',
    calculatorId: 'ordinary-wage',
    path: '/ordinary-wage',
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['통상임금', '통상시급', '1일 통상임금', '정기상여금', '재직조건', '대법원 전원합의체'],
  },
  {
    id: 'tool-dismissal-allowance',
    categoryId: 'salary-labor',
    name: '해고예고수당 계산기',
    description:
      '입사일·해고 통보일·해고일과 계속근로 3개월 미만·예외 사유를 검토해 근로기준법 제26조 기준 30일분 해고예고수당을 계산합니다.',
    status: 'available',
    calculatorId: 'dismissal-allowance',
    path: '/dismissal-allowance',
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['해고예고수당', '해고예고', '30일분 통상임금', '권고사직', '부당해고', '근로기준법 제26조'],
  },
  {
    id: 'tool-unemployment',
    categoryId: 'salary-labor',
    name: '실업급여 계산기',
    description:
      '고용보험 가입 기간과 연령, 퇴직 전 평균임금을 기준으로 예상 구직급여를 확인하는 도구입니다.',
    status: 'coming_soon',
    isRecent: true,
    addedDateLabel: '준비 중',
    keywords: ['실업급여', '구직급여', '고용보험', '퇴사'],
  },
  {
    id: 'tool-unpaid-wage',
    categoryId: 'salary-labor',
    name: '임금체불 계산기',
    description:
      '미지급 급여·수당과 지연 일수를 바탕으로 체불 원금 및 지연이자 참고 금액을 확인하는 도구입니다.',
    status: 'coming_soon',
    addedDateLabel: '준비 중',
    keywords: ['임금체불', '체불임금', '지연이자', '미지급'],
  },
  {
    id: 'tool-4insurances',
    categoryId: 'tax-insurance',
    name: '4대보험 계산기',
    description:
      '2026년·2025년 요율과 국민연금 상·하한액, 비과세 급여를 반영해 국민연금·건강보험·장기요양·고용보험의 근로자·사업주 부담액을 계산합니다.',
    status: 'available',
    calculatorId: 'social-insurance',
    path: '/social-insurance',
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['4대보험', '국민연금', '건강보험', '장기요양보험', '고용보험', '비과세', '실수령액', '사업주 부담'],
  },
  {
    id: 'tool-freelancer-tax',
    categoryId: 'tax-insurance',
    name: '프리랜서 3.3% 계산기',
    description:
      '지급 금액과 원천징수 적용 여부를 선택해 사업소득세 3%·지방소득세 0.3%(총 3.3%) 공제액과 실제 수령액을 계산합니다.',
    status: 'available',
    calculatorId: 'freelancer-tax',
    path: '/freelancer-tax',
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['프리랜서', '3.3%', '원천징수', '사업소득세', '지방소득세', '실수령액', '인적용역'],
  },
  {
    id: 'tool-salary-after-tax',
    categoryId: 'tax-insurance',
    name: '세전·세후 급여 계산기',
    description:
      '월급·연봉, 부양가족·자녀 수, 비과세 급여, 간이세액표를 반영해 세전→세후 실수령액과 세후 목표→세전 급여 역산을 모두 계산합니다.',
    status: 'available',
    calculatorId: 'salary-after-tax',
    path: '/salary-after-tax',
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['세전 세후', '실수령액', '연봉 실수령액', '월급 실수령액', '간이세액표', '부양가족', '역산', '근로소득세'],
  },
  {
    id: 'tool-vat',
    categoryId: 'tax-insurance',
    name: '부가가치세 계산기',
    description:
      '공급가액 기준 부가세·합계 계산과 합계금액 기준 공급가액·부가세 역산, 부가세 포함·별도 전환을 일반과세자 10% 기준으로 계산합니다.',
    status: 'available',
    calculatorId: 'vat',
    path: '/vat-calculator',
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['부가가치세', '부가세', 'VAT', '공급가액', '합계금액', '세금계산서', '10%', '부가세 별도', '부가세 포함'],
  },
  {
    id: 'tool-income-tax',
    categoryId: 'tax-insurance',
    name: '종합소득세 예상 계산기',
    description:
      '사업소득·근로소득·기타소득과 필요경비, 인적·추가 공제를 입력해 과세표준과 누진세율(6%~45%) 기준 예상 결정세액을 계산합니다.',
    status: 'available',
    calculatorId: 'income-tax',
    path: '/income-tax',
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['종합소득세', '소득세', '지방소득세', '사업소득', '근로소득', '기타소득', '필요경비', '과세표준'],
  },
  {
    id: 'tool-loan-interest',
    categoryId: 'finance-loan',
    name: '대출이자 계산기',
    description:
      '대출 원금과 연 이자율, 대출 기간을 입력해 월별 이자와 총 이자 부담을 계산하는 도구입니다.',
    status: 'coming_soon',
    isRecent: true,
    addedDateLabel: '준비 중',
    keywords: ['대출이자', '대출', '금리', '이자율', '금융'],
  },
  {
    id: 'tool-amortization',
    categoryId: 'finance-loan',
    name: '원리금 상환 계산기',
    description:
      '원리금균등·원금균등·만기일시상환 방식별 월 상환 스케줄과 총 상환액을 비교합니다.',
    status: 'coming_soon',
    addedDateLabel: '준비 중',
    keywords: ['원리금 상환', '원리금균등', '원금균등', '상환스케줄'],
  },
  {
    id: 'tool-car-cost',
    categoryId: 'life-calc',
    name: '자동차 유지비 계산기',
    description:
      '주행거리, 연비, 보험료, 자동차세 등 연간·월간 차량 유지 비용을 합산해 확인하는 도구입니다.',
    status: 'coming_soon',
    addedDateLabel: '준비 중',
    keywords: ['자동차 유지비', '차량유지비', '자동차세', '보험료'],
  },
  {
    id: 'tool-fuel-cost',
    categoryId: 'life-calc',
    name: '기름값 계산기',
    description:
      '이동 거리와 차량 연비, 유가(휘발유·경유)를 입력해 예상 주유 비용을 계산하는 도구입니다.',
    status: 'coming_soon',
    addedDateLabel: '준비 중',
    keywords: ['기름값', '주유비', '연비', '유류비'],
  },
  {
    id: 'tool-date-period',
    categoryId: 'life-calc',
    name: '날짜·기간 계산기',
    description:
      '시작일과 종료일 사이의 일수, 근속 기간, 특정 기준일로부터의 D-day를 계산합니다.',
    status: 'coming_soon',
    addedDateLabel: '준비 중',
    keywords: ['날짜', '기간', '디데이', '근속일수'],
  },
  {
    id: 'tool-contract-checklist',
    categoryId: 'info-docs',
    name: '근로계약서 필수 확인 안내',
    description:
      '임금 구성 항목, 소정근로시간, 휴일·연차 등 계약 전 확인해야 할 핵심 항목을 정리합니다.',
    status: 'coming_soon',
    addedDateLabel: '준비 중',
    keywords: ['근로계약서', '서류', '체크리스트', '노동법'],
  },
  {
    id: 'tool-payslip-guide',
    categoryId: 'info-docs',
    name: '급여명세서 항목 읽는 법',
    description:
      '기본급, 식대, 각종 수당과 공제 내역 등 매달 받는 급여명세서 용어를 알기 쉽게 안내합니다.',
    status: 'coming_soon',
    addedDateLabel: '준비 중',
    keywords: ['급여명세서', '월급명세서', '공제', '수당'],
  },
];

export function getCategoryById(id: CategoryId): CategoryDefinition {
  return CATEGORIES.find((cat) => cat.id === id) ?? CATEGORIES[0];
}

export function getToolsByCategory(categoryId: CategoryId): ToolItem[] {
  if (categoryId === 'all') return TOOLS_CATALOG;
  return TOOLS_CATALOG.filter((tool) => tool.categoryId === categoryId);
}

export function getCategoryLabel(categoryId: Exclude<CategoryId, 'all'>): string {
  return getCategoryById(categoryId).label;
}
