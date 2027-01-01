import type {CalculatorId} from '../types/calculator';

export type CategoryId =
  | 'all'
  | 'salary-labor'
  | 'tax-insurance'
  | 'finance-loan'
  | 'real-estate'
  | 'automotive'
  | 'life-calc'
  | 'text-dev'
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
      '인포킷(infokit)의 한국어 전용 계산기 61종(급여·노동 8종, 세금·보험 5종, 금융·대출 8종, 부동산 6종, 자동차 7종, 생활·계산 22종, 텍스트·개발 5종)과 엑셀·문서·생산성·글로벌 유틸리티 도구를 한눈에 확인하세요.',
    seoTitle: '전체 도구 목록 – 한국어 계산기 61종 및 엑셀·문서·생산성·글로벌 도구 | 인포킷',
    seoDescription:
      '인포킷(infokit)의 한국어 전용 계산기 61종(급여·세금·금융·부동산·자동차·생활·텍스트·개발)과 엑셀·문서·파일·사진 스튜디오·생산성·글로벌 유틸리티 핵심 도구 216종(고유 213종)을 회원가입 없이 이용해 보세요.',
  },
  {
    id: 'salary-labor',
    path: '/category/salary-labor',
    label: '급여·노동',
    description:
      '월급 시급 환산, 주휴수당, 연장근로수당, 퇴직금, 연차수당, 2027년 최저임금, 통상임금, 해고예고수당 계산기를 바로 이용할 수 있습니다.',
    seoTitle: '급여·노동 계산기 모음 – 월급·시급·주휴수당·연차수당·퇴직금 | 인포킷',
    seoDescription:
      '인포킷의 월급·시급, 주휴수당, 연장근로수당, 퇴직금, 연차수당, 2027년 최저임금, 통상임금, 해고예고수당 계산기를 무료로 이용해 보세요.',
  },
  {
    id: 'tax-insurance',
    path: '/category/tax-insurance',
    label: '세금·보험',
    description:
      '4대보험 계산기, 프리랜서 3.3% 원천징수, 세전·세후 급여 실수령액, 부가가치세, 종합소득세 예상 계산기를 최신 공식 기준에 따라 바로 이용할 수 있습니다.',
    seoTitle: '세금·보험 계산기 모음 – 4대보험·프리랜서 3.3%·세전 세후·부가세·종합소득세 | 인포킷',
    seoDescription:
      '인포킷(infokit)에서 2027년·2026년·2025년 4대보험 계산기, 프리랜서 3.3% 계산기, 세전·세후 급여 실수령액 역산, 부가가치세, 종합소득세 예상 계산기를 무료로 이용해 보세요.',
  },
  {
    id: 'finance-loan',
    path: '/category/finance-loan',
    label: '금융·대출',
    description:
      '대출이자, 원리금 상환방식 비교, 예적금 이자, 2026년 스트레스 DSR, 신용카드 할부, 연봉 인상률 비교, 주식 물타기, 배당금 계산기를 바로 이용할 수 있습니다.',
    seoTitle: '금융·대출 계산기 모음 – 대출·예적금·DSR·연봉인상·주식평단·배당금 | 인포킷',
    seoDescription:
      '대출이자, 상환 비교, 예적금, 2026년 스트레스 DSR, 카드할부, 연봉 인상률, 주식 물타기, 배당금·배당수익률 계산기를 무료로 이용하세요.',
  },
  {
    id: 'real-estate',
    path: '/category/real-estate',
    label: '부동산',
    description:
      '주택담보대출(LTV·한도), 전세자금대출, 전세 vs 월세 기회비용 비교, 부동산 중개보수(복비), 부동산 취득세, 평수·제곱미터 변환기를 제공합니다.',
    seoTitle: '부동산 계산기 모음 – 주담대·전세대출·전월세비교·중개보수·취득세·평수 | 인포킷',
    seoDescription:
      '주택담보대출 LTV 계산기, 전세자금대출, 전세 vs 월세 비교, 부동산 중개보수, 2026년 부동산 취득세, 평수·제곱미터 변환기를 무료로 이용하세요.',
  },
  {
    id: 'automotive',
    path: '/category/automotive',
    label: '자동차',
    description:
      '자동차 할부·선수금 비교, 2026년 자동차 취득세, 자동차세 연납, 자동차 유지비 상세, 현금·할부·리스·장기렌트 구매 비교를 제공합니다.',
    seoTitle: '자동차 계산기 모음 – 오토할부·선수금·취득세·자동차세·유지비·구매비교 | 인포킷',
    seoDescription:
      '자동차 할부·선수금 시나리오 비교, 2026년 자동차 취득세 감면, 자동차세 연납 할인, 차량 유지비 상세, 구매방식 비교를 이용하세요.',
  },
  {
    id: 'life-calc',
    path: '/category/life-calc',
    label: '생활·계산',
    description:
      '퍼센트·할인율·디데이·영업일·전기요금·글자 수, 이미지 압축·더치페이·랜덤 추첨·단위당 가격 비교와 수면·기초대사량·러닝 페이스·아기 개월 수·반려동물 나이, PDF·문서 작성·엑셀 CSV 변환 도구를 제공합니다.',
    seoTitle: '생활·건강·문서 도구 모음 – 계산기·이미지 압축·더치페이·PDF·CSV | 인포킷',
    seoDescription:
      '생활 계산기, 이미지 압축기, 더치페이 계산기, 랜덤 추첨기, 단위당 가격 비교기, 건강·반려동물 계산기, 브라우저 전용 PDF·문서·CSV 엑셀 변환기를 무료로 이용하세요.',
  },
  {
    id: 'text-dev',
    path: '/category/text-dev',
    label: '텍스트·개발',
    description:
      'QR코드 생성기, 암호화 난수 기반 비밀번호 생성기, 텍스트 비교기(Diff), JSON 포맷터 및 검사기, URL 인코더·디코더를 바로 이용할 수 있습니다.',
    seoTitle: '텍스트·개발 도구 모음 – QR코드·비밀번호·Diff·JSON 포맷터·URL 인코더 | 인포킷',
    seoDescription:
      '인포킷(infokit)에서 QR코드 생성, 안전한 비밀번호 생성, 텍스트 비교(Diff), JSON 포맷터·검사기, URL 인코더·디코더를 무료로 이용하세요.',
  },
];

export const LEGACY_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'info-docs',
    path: '/category/info-docs',
    label: '정보·서류',
    description:
      '생활정보 가이드와 자주 묻는 질문(FAQ) 허브를 통해 분야별 핵심 기준과 공식 자료를 확인하실 수 있습니다.',
    seoTitle: '정보·서류 안내 | 인포킷',
    seoDescription: '인포킷(infokit) 정보·서류 안내 페이지입니다.',
  },
];

export const ALL_CATEGORIES: CategoryDefinition[] = [...CATEGORIES, ...LEGACY_CATEGORIES];

export const TOOLS_CATALOG: ToolItem[] = [
  // 1. 급여·노동 (8종 운영 + 2종 준비 중)
  {
    id: 'tool-hourly',
    categoryId: 'salary-labor',
    name: '월급 시급 환산 계산기',
    description:
      '세전 월급과 주 근무시간, 월 환산 근로시간(기본 209시간)을 입력해 시급과 일급·주급을 계산합니다.',
    status: 'available',
    calculatorId: 'hourly',
    path: '/hourly-wage',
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
    addedDateLabel: '운영 중',
    keywords: [
      '퇴직금',
      '퇴직금 계산기',
      '평균임금',
      '통상임금',
      '계속근로기간',
      '근속연수',
      '퇴사',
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
    addedDateLabel: '운영 중',
    keywords: ['연차', '연차수당', '미사용연차', '휴가', '가산연차', '사용촉진'],
  },
  {
    id: 'tool-minimum-wage',
    categoryId: 'salary-labor',
    name: '최저임금 계산기',
    description:
      '2027년 최저임금(시급 10,700원 · 일급 85,600원 · 월 209시간 2,236,300원) 등 연도별 기준과 산입 임금 범위를 반영해 최저임금 충족 여부를 비교합니다.',
    status: 'available',
    calculatorId: 'minimum-wage',
    path: '/minimum-wage',
    addedDateLabel: '운영 중',
    keywords: ['최저임금', '최저시급', '2027년 최저임금', '10700원', '2236300원', '209시간', '산입범위', '주휴수당'],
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

  // 2. 세금·보험 (5종)
  {
    id: 'tool-4insurances',
    categoryId: 'tax-insurance',
    name: '4대보험 계산기',
    description:
      '2027년·2026년·2025년 요율과 국민연금 상·하한액, 비과세 급여를 반영해 국민연금·건강보험·장기요양·고용보험의 근로자·사업주 부담액을 계산합니다.',
    status: 'available',
    calculatorId: 'social-insurance',
    path: '/social-insurance',
    isPopular: true,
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
    isPopular: true,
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
    addedDateLabel: '운영 중',
    keywords: ['부가가치세', '부가세', 'VAT', '공급가액', '합계금액', '세금계산서', '10%'],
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
    addedDateLabel: '운영 중',
    keywords: ['종합소득세', '소득세', '지방소득세', '사업소득', '근로소득', '기타소득', '과세표준'],
  },

  // 3. 금융·대출 (5종 신규 운영)
  {
    id: 'tool-loan-interest',
    categoryId: 'finance-loan',
    name: '대출이자 계산기',
    description:
      '원리금균등·원금균등·만기일시상환과 거치기간을 반영해 매월 납입액, 총 이자, 회차별 상환 스케줄을 계산합니다.',
    status: 'available',
    calculatorId: 'loan-interest',
    path: '/loan-interest',
    isPopular: true,
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['대출이자', '대출', '원리금균등', '원금균등', '만기일시', '거치기간', '상환표'],
  },
  {
    id: 'tool-loan-comparison',
    categoryId: 'finance-loan',
    name: '원리금 상환 비교 계산기',
    description:
      '동일한 원금·금리 조건에서 원리금균등·원금균등·만기일시상환 3가지 방식의 월 납입액과 총 이자 차이를 한눈에 비교합니다.',
    status: 'available',
    calculatorId: 'loan-comparison',
    path: '/loan-comparison',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['원리금 상환', '상환방식 비교', '원리금균등', '원금균등', '만기일시', '이자 절감'],
  },
  {
    id: 'tool-deposit-interest',
    categoryId: 'finance-loan',
    name: '예적금 이자 계산기',
    description:
      '정기예금·정기적금의 단리·월복리 세전 이자와 일반과세(15.4%)·상호금융 저율과세(1.4%·5%)·비과세 적용 세후 수령액을 계산합니다.',
    status: 'available',
    calculatorId: 'deposit-interest',
    path: '/deposit-interest',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['예금 이자', '적금 이자', '예적금', '월복리', '단리', '15.4%', '상호금융 세금우대'],
  },
  {
    id: 'tool-dsr-calculator',
    categoryId: 'finance-loan',
    name: 'DSR (총부채원리금상환비율) 계산기',
    description:
      '연 소득과 보유 대출, 신규 대출 조건에 2026년 3단계 스트레스 DSR 금리를 반영해 1·2금융권 한도(40%·50%)를 점검합니다.',
    status: 'available',
    calculatorId: 'dsr-calculator',
    path: '/dsr-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['DSR', '스트레스 DSR', '대출한도', '원리금상환비율', '1금융권 40%', '2금융권 50%'],
  },
  {
    id: 'tool-card-installment',
    categoryId: 'finance-loan',
    name: '신용카드 할부이자 계산기',
    description:
      '유이자·무이자·부분무이자 조건과 할부 수수료율에 따른 매달 청구 원금·수수료와 총 수수료를 회차별로 계산합니다.',
    status: 'available',
    calculatorId: 'card-installment',
    path: '/card-installment',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['카드 할부', '할부이자', '부분무이자', '할부 수수료', '신용카드'],
  },
  {
    id: 'tool-salary-increase-calculator',
    categoryId: 'finance-loan',
    name: '연봉 인상률·연봉 비교 계산기',
    description:
      '이전 연봉과 새 연봉(또는 인상률)을 비교해 연·월 세전 차액과 2027년 추정 월 실수령액 변화를 계산합니다.',
    status: 'available',
    calculatorId: 'salary-increase-calculator',
    path: '/salary-increase-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['연봉 인상률', '연봉 비교', '이직 연봉', '월 실수령 차이', '연봉 협상'],
  },
  {
    id: 'tool-stock-average-calculator',
    categoryId: 'finance-loan',
    name: '주식 물타기·평균 매입단가 계산기',
    description:
      '기존 보유 주식과 추가 매수(수량 또는 투자 예산)를 합산해 새 평단가, 손익분기 매도가, 평가손익 변화를 계산합니다.',
    status: 'available',
    calculatorId: 'stock-average-calculator',
    path: '/stock-average-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['주식 물타기', '평단가 계산기', '평균 매입단가', '손익분기', '미국 주식 물타기'],
  },
  {
    id: 'tool-dividend-calculator',
    categoryId: 'finance-loan',
    name: '배당금·배당수익률 계산기',
    description:
      '보유 수량과 주당 배당금, 배당 세율 가정(15.4%·15%·비과세)을 반영해 세후 연간·월평균 배당금과 배당수익률을 계산합니다.',
    status: 'available',
    calculatorId: 'dividend-calculator',
    path: '/dividend-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['배당금 계산기', '배당수익률', '월배당', '분기배당', '배당소득세 15.4%'],
  },

  // 4. 부동산 (6종 신규 운영)
  {
    id: 'tool-mortgage',
    categoryId: 'real-estate',
    name: '주택담보대출 계산기',
    description:
      '주택가격·지역·보유주택 수 기반 LTV 상한과 주담대 한도, 월 상환액, 총 이자 및 인지세 참고 비용을 계산합니다.',
    status: 'available',
    calculatorId: 'mortgage-calculator',
    path: '/mortgage-calculator',
    isPopular: true,
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['주택담보대출', '주담대', 'LTV', '아파트 대출', '생애최초', '규제지역 한도'],
  },
  {
    id: 'tool-jeonse-loan',
    categoryId: 'real-estate',
    name: '전세자금대출 계산기',
    description:
      '전세보증금과 보유 현금, 보증기관별 전세대출 금리·기간을 입력해 월 이자, 만기 총 이자, 추가 필요 자금을 계산합니다.',
    status: 'available',
    calculatorId: 'jeonse-loan',
    path: '/jeonse-loan',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['전세자금대출', '전세대출', '전세 이자', 'HUG', '버팀목', '전세보증금'],
  },
  {
    id: 'tool-jeonse-vs-rent',
    categoryId: 'real-estate',
    name: '전세 vs 월세 비교 계산기',
    description:
      '대출 이자와 자기자본 기회비용(예금 금리), 관리비 차이를 함께 반영해 전세와 월세·반전세 중 실제 유리한 조건을 비교합니다.',
    status: 'available',
    calculatorId: 'jeonse-vs-rent',
    path: '/jeonse-vs-rent',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['전세 월세 비교', '전월세 전환율', '반전세', '기회비용', '손익분기 금리'],
  },
  {
    id: 'tool-real-estate-fee',
    categoryId: 'real-estate',
    name: '부동산 중개보수 (복비) 계산기',
    description:
      '주택·오피스텔·상가 매매·전세·월세(5천만 미만 70배 특례 포함) 법정 상한 요율과 협의 요율·부가가치세를 계산합니다.',
    status: 'available',
    calculatorId: 'real-estate-fee',
    path: '/real-estate-fee',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['중개보수', '복비', '부동산 수수료', '오피스텔 중개보수', '월세 복비'],
  },
  {
    id: 'tool-acquisition-tax',
    categoryId: 'real-estate',
    name: '부동산 취득세 계산기',
    description:
      '주택(1~3% 비례세율·생애최초 감면·다주택 중과), 오피스텔·상가(4.6%) 취득세와 지방교육세·농특세를 계산합니다.',
    status: 'available',
    calculatorId: 'acquisition-tax',
    path: '/acquisition-tax',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['부동산 취득세', '아파트 취득세', '생애최초 감면', '다주택 중과', '지방교육세', '농특세'],
  },
  {
    id: 'tool-area-converter',
    categoryId: 'real-estate',
    name: '평수·제곱미터 (㎡↔평) 변환기',
    description:
      '제곱미터(㎡), 평, 제곱피트(ft²)를 정확한 법정 계수(1평=400/121㎡)로 변환하고 국민평형 비교표를 제공합니다.',
    status: 'available',
    calculatorId: 'area-converter',
    path: '/area-converter',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['평수 계산기', '제곱미터 평', '84㎡', '59㎡', '면적 변환', 'sq.ft'],
  },

  // 5. 자동차 (5종 신규 운영)
  {
    id: 'tool-car-loan',
    categoryId: 'automotive',
    name: '자동차 할부 계산기',
    description:
      '차량가격과 선수금, 할부 금리·개월 수를 입력해 월 할부금, 총 이자, 취등록세 포함 초기 현금 지출을 계산합니다.',
    status: 'available',
    calculatorId: 'car-loan',
    path: '/car-loan',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['자동차 할부', '오토할부', '신차 할부', '월 납입금', '선수금'],
  },
  {
    id: 'tool-car-acquisition-tax',
    categoryId: 'automotive',
    name: '자동차 취득세 계산기',
    description:
      '신차·중고차 세율(7%·4%·5%)과 경차(75만)·전기차(140만)·다자녀(2자녀 최대 70만·3자녀) 단일 감면 혜택을 계산합니다.',
    status: 'available',
    calculatorId: 'car-acquisition-tax',
    path: '/car-acquisition-tax',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['자동차 취득세', '취등록세', '전기차 감면', '다자녀 취득세', '경차 감면'],
  },
  {
    id: 'tool-car-tax',
    categoryId: 'automotive',
    name: '자동차세 계산기',
    description:
      '차종·배기량·등록연도별 차령 경감(최대 50%)과 지방교육세(30%), 2026년 연납 할인(5% 공제) 세액을 계산합니다.',
    status: 'available',
    calculatorId: 'car-tax',
    path: '/car-tax',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['자동차세', '연납 할인', '배기량 세금', '전기차 자동차세', '차령 경감'],
  },
  {
    id: 'tool-car-cost',
    categoryId: 'automotive',
    name: '자동차 유지비 계산기',
    description:
      '월 주행거리, 연비·유가(전기 충전 포함), 보험료, 자동차세, 주차·정비비를 합산해 월·연간 총 유지비와 1km당 비용을 계산합니다.',
    status: 'available',
    calculatorId: 'car-maintenance',
    path: '/car-maintenance',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['자동차 유지비', '차량유지비', '기름값', '전기차 충전비', '연비'],
  },
  {
    id: 'tool-car-purchase-comparison',
    categoryId: 'automotive',
    name: '신차·중고차 구매방식 비교',
    description:
      '동일 보유 기간 동안 현금 일시불, 할부, 리스, 장기렌트의 총 지출과 예상 매각가 차감 순비용을 투명하게 비교합니다.',
    status: 'available',
    calculatorId: 'car-purchase-comparison',
    path: '/car-purchase-comparison',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['현금 할부 리스 장기렌트', '차량 구매 비교', '장기렌트 비교', '리스 비교'],
  },
  {
    id: 'tool-car-maintenance-calculator',
    categoryId: 'automotive',
    name: '자동차 유지비 상세 계산기',
    description:
      '월·연간 주행거리 토글과 연료·보험·자동차세·정비·주차비 미입력/0원 구분으로 실차 유지비와 km당 원가를 계산합니다.',
    status: 'available',
    calculatorId: 'car-maintenance-calculator',
    path: '/car-maintenance-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['자동차 유지비 상세', '월간 연간 주행거리', 'km당 원가', '차량 고정비 변동비'],
  },
  {
    id: 'tool-car-installment-calculator',
    categoryId: 'automotive',
    name: '자동차 할부·선수금 비교 계산기',
    description:
      '차량가와 선수율별(0%~40%) 월 할부금·총 이자 시나리오를 비교하고 0% 무이자 할부와 부대비용 포함 여부를 계산합니다.',
    status: 'available',
    calculatorId: 'car-installment-calculator',
    path: '/car-installment-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['자동차 할부 비교', '선수금 비율', '무이자 할부', '신차 할부 시뮬레이션'],
  },

  // 6. 생활·계산 (8종 신규 운영)
  {
    id: 'tool-percent-calculator',
    categoryId: 'life-calc',
    name: '퍼센트·증감률 계산기',
    description:
      '전체 대비 비율(%), 기준값의 N%, 전후 변화 증감률(%), 퍼센트 인상·인하 결과를 한 번에 계산합니다.',
    status: 'available',
    calculatorId: 'percent-calculator',
    path: '/percent-calculator',
    isPopular: true,
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['퍼센트 계산기', '비율 계산', '증감률', '상승률', '하락률', '%'],
  },
  {
    id: 'tool-discount-calculator',
    categoryId: 'life-calc',
    name: '할인율·최종가격 계산기',
    description:
      '기본 할인에 추가 중복 쿠폰(%)을 순차 적용한 최종 결제 금액과 실제 판매가 대비 할인율 역산을 계산합니다.',
    status: 'available',
    calculatorId: 'discount-calculator',
    path: '/discount-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['할인율 계산기', '할인가', '중복 쿠폰', '세일 가격', '할인율 역산'],
  },
  {
    id: 'tool-date-calculator',
    categoryId: 'life-calc',
    name: '날짜 차이·디데이 계산기',
    description:
      '두 날짜 간 경과 일수와 D-Day, 초일 포함 옵션, N일 전후 날짜 및 100일·1년 기념일을 계산합니다.',
    status: 'available',
    calculatorId: 'date-calculator',
    path: '/date-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['날짜 계산기', '디데이 계산기', 'D-Day', '100일 계산', '일수 차이'],
  },
  {
    id: 'tool-business-days',
    categoryId: 'life-calc',
    name: '근무일·영업일 계산기',
    description:
      '주말과 2025~2026년 법정공휴일·대체공휴일·근로자의 날 옵션을 반영해 실제 영업일 수와 N영업일 후 날짜를 계산합니다.',
    status: 'available',
    calculatorId: 'business-days',
    path: '/business-days',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['영업일 계산기', '근무일 계산', '워킹데이', '법정공휴일', '대체공휴일', '납기일'],
  },
  {
    id: 'tool-unit-converter',
    categoryId: 'life-calc',
    name: '생활 단위 변환기',
    description:
      '길이·무게(근·파운드)·온도·데이터 용량(1,024/1,000)·속도·부피를 국제 표준 계수로 변환하고 비교표를 제공합니다.',
    status: 'available',
    calculatorId: 'unit-converter',
    path: '/unit-converter',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['단위 변환기', '인치 센치', '파운드 킬로그램', '화씨 섭씨', '기가바이트 메가바이트'],
  },
  {
    id: 'tool-electricity-bill',
    categoryId: 'life-calc',
    name: '전기요금 예상 계산기',
    description:
      '주택용 저압·고압 누진 구간, 하계 완화 기준, 복지할인, 부가세 10%와 전력기금 2.7%를 반영해 월 전기요금을 계산합니다.',
    status: 'available',
    calculatorId: 'electricity-bill',
    path: '/electricity-bill',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['전기요금 계산기', '전기세 계산', '누진세', '주택용 저압 고압', '전력기금 2.7%'],
  },
  {
    id: 'tool-fuel-cost',
    categoryId: 'life-calc',
    name: '연비·주유비 계산기',
    description:
      '이동 거리와 연비·전비(전기차)로 왕복 주유비와 1/N 분담금을 계산하거나 실제 주행거리 대비 실연비를 측정합니다.',
    status: 'available',
    calculatorId: 'fuel-cost',
    path: '/fuel-cost',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['연비 계산기', '주유비 계산기', '기름값 계산', '전기차 충전비', '실연비'],
  },
  {
    id: 'tool-character-counter',
    categoryId: 'life-calc',
    name: '글자 수·단어 수 계산기',
    description:
      '공백 포함·제외 글자 수, 단어·문단 수, UTF-8 및 한글 2바이트(EUC-KR) 용량, 200자 원고지 매수를 실시간으로 측정합니다.',
    status: 'available',
    calculatorId: 'character-counter',
    path: '/character-counter',
    isRecent: true,
    addedDateLabel: '운영 중',
    keywords: ['글자수 세기', '글자 수 계산기', '바이트 계산', '단어 수', '원고지', '자기소개서'],
  },
  {
    id: 'tool-sleep-calculator',
    categoryId: 'life-calc',
    name: '수면시간 계산기',
    description:
      '목표 기상·취침 시각과 90분 수면 사이클·입면 시간을 반영해 자정 넘김까지 보정된 권장 수면 시각을 계산합니다.',
    status: 'available',
    calculatorId: 'sleep-calculator',
    path: '/sleep-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['수면시간 계산기', '수면 사이클', '기상 시간', '취침 시간', '90분 주기', '수면 계산'],
  },
  {
    id: 'tool-bmr-calculator',
    categoryId: 'life-calc',
    name: '기초대사량·하루 권장 칼로리 계산기',
    description:
      '성별·나이·키·체중과 활동 수준에 Mifflin-St Jeor 공식을 적용해 기초대사량(BMR)과 유지·감량·증량 칼로리(TDEE)를 계산합니다.',
    status: 'available',
    calculatorId: 'bmr-calculator',
    path: '/bmr-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['기초대사량', 'BMR', 'TDEE', '하루 권장 칼로리', '유지 칼로리', '다이어트 칼로리'],
  },
  {
    id: 'tool-running-pace-calculator',
    categoryId: 'life-calc',
    name: '러닝 페이스 계산기',
    description:
      '달린 거리와 시·분·초(또는 목표 시간)를 입력해 1km 평균 페이스, 시속(km/h), 400m 랩타임과 마라톤 예상 완주 기록을 계산합니다.',
    status: 'available',
    calculatorId: 'running-pace-calculator',
    path: '/running-pace-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['러닝 페이스', '마라톤 페이스', '1km 페이스', '시속 변환', 'Sub-4', '달리기 기록'],
  },
  {
    id: 'tool-baby-age-calculator',
    categoryId: 'life-calc',
    name: '아기 개월 수·백일·돌 계산기',
    description:
      '출생일 기준 생후 일수(초일 포함), 만 개월 수와 50일·백일(100일)·200일·첫돌·두돌·세돌 날짜를 윤년까지 정확하게 계산합니다.',
    status: 'available',
    calculatorId: 'baby-age-calculator',
    path: '/baby-age-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['아기 개월수', '백일 계산기', '첫돌 날짜', '생후 일수', '만 월령', '100일 기념일'],
  },
  {
    id: 'tool-pet-age-calculator',
    categoryId: 'life-calc',
    name: '강아지·고양이 나이 계산기',
    description:
      '반려견 체구(소형·중형·대형)와 고양이의 비선형 성장·노화 곡선을 반영해 사람 나이 환산과 생애 주기를 계산합니다.',
    status: 'available',
    calculatorId: 'pet-age-calculator',
    path: '/pet-age-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['강아지 나이', '고양이 나이', '반려견 나이 환산', '반려묘 나이', '소형견 대형견 나이'],
  },
  {
    id: 'tool-pdf-merge',
    categoryId: 'life-calc',
    name: 'PDF 합치기',
    description:
      '여러 개의 PDF 파일을 원하는 순서로 정렬해 서버 전송 없이 브라우저에서 하나의 PDF로 합칩니다.',
    status: 'available',
    calculatorId: 'pdf-merge',
    path: '/pdf-merge',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['PDF 합치기', 'PDF 병합', 'PDF 합본', '무료 PDF 합치기'],
  },
  {
    id: 'tool-pdf-split',
    categoryId: 'life-calc',
    name: 'PDF 분할하기',
    description:
      'PDF에서 필요한 페이지 범위(예: 1-3, 5, 7-9)만 추출하거나 모든 페이지를 1장씩 분리해 저장합니다.',
    status: 'available',
    calculatorId: 'pdf-split',
    path: '/pdf-split',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['PDF 분할', 'PDF 나누기', 'PDF 페이지 추출', 'PDF 자르기'],
  },
  {
    id: 'tool-image-to-pdf',
    categoryId: 'life-calc',
    name: '이미지 PDF 변환기',
    description:
      'JPG·PNG 이미지 여러 장을 순서대로 정렬하고 A4·원본 비율과 여백을 선택해 PDF로 변환합니다.',
    status: 'available',
    calculatorId: 'image-to-pdf',
    path: '/image-to-pdf',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['이미지 PDF 변환', 'JPG PDF 변환', 'PNG PDF 변환', '사진 PDF 합치기'],
  },
  {
    id: 'tool-document-generator',
    categoryId: 'life-calc',
    name: '문서 작성기 (사직서·재직증명서·근로계약서)',
    description:
      '사직서·재직증명서·표준 근로계약서 참고 양식을 항목별로 작성해 A4 미리보기로 확인하고 바로 인쇄·PDF 저장합니다.',
    status: 'available',
    calculatorId: 'document-generator',
    path: '/document-generator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['문서 작성기', '사직서 양식', '재직증명서 양식', '근로계약서 양식', 'PDF 인쇄'],
  },
  {
    id: 'tool-csv-excel-converter',
    categoryId: 'life-calc',
    name: '엑셀·CSV 데이터 변환기',
    description:
      'CSV 파일을 엑셀(.xlsx)로 바꾸거나 엑셀 시트를 한글 깨짐 없는 UTF-8 BOM CSV로 변환해 내려받습니다.',
    status: 'available',
    calculatorId: 'csv-excel-converter',
    path: '/csv-excel-converter',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['엑셀 CSV 변환', 'CSV XLSX 변환', 'UTF-8 BOM', '한글 깨짐 방지', '엑셀 변환기'],
  },
  {
    id: 'tool-image-compressor',
    categoryId: 'life-calc',
    name: '이미지 압축기',
    description:
      'JPG·PNG·WebP 이미지 용량과 해상도를 서버 업로드 없이 브라우저 안에서 즉시 줄이고 비교·저장합니다.',
    status: 'available',
    calculatorId: 'image-compressor',
    path: '/tools/image-compressor',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['이미지 압축기', '사진 용량 줄이기', 'JPG 압축', 'PNG 압축', 'WebP 변환', '이미지 리사이즈'],
  },
  {
    id: 'tool-split-bill-calculator',
    categoryId: 'life-calc',
    name: '더치페이 계산기',
    description:
      '총 금액과 인원수, 개인별 추가 메뉴, 정산 단위(1원~1,000원) 및 총무 자투리 처리까지 정확하게 계산합니다.',
    status: 'available',
    calculatorId: 'split-bill-calculator',
    path: '/tools/split-bill-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['더치페이 계산기', 'N빵 계산기', '회식 정산', '모임 정산', '총무 정산'],
  },
  {
    id: 'tool-random-picker',
    categoryId: 'life-calc',
    name: '랜덤 추첨기',
    description:
      '암호화 난수(CSPRNG)와 Fisher-Yates 셔플로 이름·항목을 편향 없이 중복 허용/제외 추첨합니다.',
    status: 'available',
    calculatorId: 'random-picker',
    path: '/tools/random-picker',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['랜덤 추첨기', '이름 뽑기', '당첨자 추첨', '제비뽑기', '순서 정하기'],
  },
  {
    id: 'tool-unit-price-calculator',
    categoryId: 'life-calc',
    name: '단위당 가격 비교기',
    description:
      'g·kg, ml·L, 묶음 개수가 다른 상품의 100g·100ml·1개당 단가를 비교해 진짜 최저가를 찾습니다.',
    status: 'available',
    calculatorId: 'unit-price-calculator',
    path: '/tools/unit-price-calculator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['단위당 가격 비교', '100g 가격', '100ml 단가', '가성비 계산기', '마트 가격 비교'],
  },

  // 7. 텍스트·개발 (5종 신규 운영)
  {
    id: 'tool-qr-generator',
    categoryId: 'text-dev',
    name: 'QR코드 생성기',
    description:
      'URL, 텍스트, 전화번호(tel), 이메일, 명함 연락처를 브라우저에서 즉시 QR코드 이미지로 만들고 PNG·SVG로 저장합니다.',
    status: 'available',
    calculatorId: 'qr-generator',
    path: '/qr-generator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['QR코드', 'QR 생성기', '큐알코드', '링크 QR', '전화번호 QR', '명함 QR', 'PNG 저장'],
  },
  {
    id: 'tool-password-generator',
    categoryId: 'text-dev',
    name: '비밀번호 생성기',
    description:
      '브라우저 암호화 난수(CSPRNG)로 대소문자·숫자·특수문자 조합의 강력한 랜덤 비밀번호를 생성합니다.',
    status: 'available',
    calculatorId: 'password-generator',
    path: '/password-generator',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['비밀번호 생성기', '랜덤 패스워드', '보안 비밀번호', '엔트로피', 'CSPRNG'],
  },
  {
    id: 'tool-text-diff',
    categoryId: 'text-dev',
    name: '텍스트 비교기 (Diff)',
    description:
      '원본과 비교 텍스트를 붙여넣어 추가(+), 삭제(-), 동일 줄을 한눈에 비교하고 변경 내역을 정리합니다.',
    status: 'available',
    calculatorId: 'text-diff',
    path: '/text-diff',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['텍스트 비교', 'Diff', '문서 비교', '코드 비교', '차이점 찾기'],
  },
  {
    id: 'tool-json-formatter',
    categoryId: 'text-dev',
    name: 'JSON 포맷터 및 검사기',
    description:
      'JSON 문자열을 2칸·4칸·Tab 들여쓰기로 정렬하거나 한 줄로 압축하고 문법 오류 위치를 검사합니다.',
    status: 'available',
    calculatorId: 'json-formatter',
    path: '/json-formatter',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['JSON 포맷터', 'JSON 검사기', 'JSON 정렬', 'JSON 압축', 'Pretty Print'],
  },
  {
    id: 'tool-url-encoder',
    categoryId: 'text-dev',
    name: 'URL 인코더·디코더',
    description:
      '한글과 특수문자가 포함된 웹 주소·쿼리 파라미터를 UTF-8 퍼센트 인코딩(%XX)하거나 원문으로 복원합니다.',
    status: 'available',
    calculatorId: 'url-encoder',
    path: '/url-encoder',
    isRecent: true,
    addedDateLabel: '신규',
    keywords: ['URL 인코더', 'URL 디코더', '퍼센트 인코딩', 'encodeURIComponent', '한글 주소 변환'],
  },
];

export function getCategoryById(id: CategoryId): CategoryDefinition {
  return ALL_CATEGORIES.find((cat) => cat.id === id) ?? CATEGORIES[0];
}

export function getToolsByCategory(categoryId: CategoryId): ToolItem[] {
  if (categoryId === 'all') return TOOLS_CATALOG;
  return TOOLS_CATALOG.filter((tool) => tool.categoryId === categoryId);
}

export function getCategoryLabel(categoryId: Exclude<CategoryId, 'all'>): string {
  return getCategoryById(categoryId).label;
}
