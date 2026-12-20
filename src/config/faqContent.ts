import type {GuideCategoryId} from './guideContent';

export interface FaqItem {
  id: string;
  slug: string;
  category: GuideCategoryId;
  path: string;
  question: string;
  shortConclusion: string;
  detailedExplanation: string[];
  example: {
    title: string;
    condition: string;
    result: string;
  };
  conditionsAndExceptions: string[];
  relatedCalculatorPaths: string[];
  relatedGuidePath: string;
  sources: {institution: string; title: string; url: string}[];
  referenceDate: string;
  lastUpdated: string;
  seoTitle: string;
  seoDescription: string;
}

export interface FaqCategoryMeta {
  id: GuideCategoryId;
  path: string;
  label: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const FAQ_HUB_SEO = {
  path: '/faq',
  title: '자주 묻는 질문 (FAQ) 허브 – 급여·세금·대출·부동산·자동차·생활 | 인포킷',
  description:
    '주휴수당, 통상임금, 연차수당, 프리랜서 3.3%, 스트레스 DSR, 주택 취득세 감면, 자동차세 연납, 전기요금 누진제 등 자주 묻는 핵심 질문과 계산 예시를 확인하세요.',
  lastUpdated: '2026-12-19',
};

export const FAQ_CATEGORIES: FaqCategoryMeta[] = [
  {
    id: 'salary',
    path: '/faq/salary',
    label: '급여·노동 FAQ',
    description: '주휴수당, 통상임금·평균임금, 연차수당, 1년 미만 퇴직금, 해고예고수당에 대한 핵심 답변입니다.',
    seoTitle: '급여·노동 자주 묻는 질문 (주휴수당·통상임금·연차·퇴직금·해고예고) | 인포킷',
    seoDescription: '주휴수당 주 15시간 기준, 통상임금과 평균임금 차이, 연차수당 계산법, 1년 미만 퇴직금, 해고예고수당 발생 조건 FAQ를 확인하세요.',
  },
  {
    id: 'tax',
    path: '/faq/tax',
    label: '세금·보험 FAQ',
    description: '프리랜서 3.3% 환급·추납, 단시간 근로자 4대보험, 비과세 식대, 부가가치세 계산을 정리했습니다.',
    seoTitle: '세금·보험 자주 묻는 질문 (프리랜서 3.3%·4대보험·비과세 식대·부가세) | 인포킷',
    seoDescription: '프리랜서 3.3% 원천징수 정산, 알바 4대보험 가입 기준, 급여 비과세 식대 20만 원, 부가세 포함·별도 계산 FAQ를 확인하세요.',
  },
  {
    id: 'finance',
    path: '/faq/finance',
    label: '금융·대출 FAQ',
    description: '원리금균등·원금균등 비교, DSR 및 스트레스 DSR 개념, 예적금 단리·복리 차이를 설명합니다.',
    seoTitle: '금융·대출 자주 묻는 질문 (상환방식·DSR·스트레스 DSR·단리 복리) | 인포킷',
    seoDescription: '원리금균등과 원금균등 유불리, DSR 계산 원리, 스트레스 DSR 가산금리, 예적금 단리·월복리 차이 FAQ를 확인하세요.',
  },
  {
    id: 'real-estate',
    path: '/faq/real-estate',
    label: '부동산 FAQ',
    description: '전월세 비교 기준, 부동산 중개보수 부담, 주택 취득세율, 생애최초 감면, 전용 84㎡ 평수를 안내합니다.',
    seoTitle: '부동산 자주 묻는 질문 (전월세 비교·중개보수·취득세·생애최초·84㎡) | 인포킷',
    seoDescription: '전세 vs 월세 기회비용 비교, 중개보수 상한요율, 주택 취득세 1~3%, 생애최초 취득세 감면, 전용면적 84㎡ 평수 환산 FAQ를 확인하세요.',
  },
  {
    id: 'car',
    path: '/faq/car',
    label: '자동차 FAQ',
    description: '신차·중고차 취득세 차이, 자동차세 연납 할인, 할부·리스·장기렌트 비교, 월 유지비 항목을 정리했습니다.',
    seoTitle: '자동차 자주 묻는 질문 (자동차 취득세·연납 할인·할부 리스 렌트·유지비) | 인포킷',
    seoDescription: '신차·중고차 취득세 과세표준 차이, 자동차세 연납 5% 공제 신청 시기, 할부·리스·장기렌트 차이, 자동차 유지비 항목 FAQ를 확인하세요.',
  },
  {
    id: 'life',
    path: '/faq/life',
    label: '생활·계산 FAQ',
    description: '주택용 전기요금 누진제(저압·고압)와 영업일 공휴일·근로자의 날 적용 기준을 안내합니다.',
    seoTitle: '생활·계산 자주 묻는 질문 (전기요금 누진제·영업일 공휴일) | 인포킷',
    seoDescription: '주택용 저압·고압 전기요금 누진제 차이, 영업일 계산 시 대체공휴일과 근로자의 날 적용 기준 FAQ를 확인하세요.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  // 1. 급여·노동 (5)
  {
    id: 'faq-weekly-allowance-15h',
    slug: 'weekly-allowance-15-hours',
    category: 'salary',
    path: '/faq/salary/weekly-allowance-15-hours',
    question: '주휴수당은 주 몇 시간부터 받을 수 있나요?',
    shortConclusion:
      '4주 동안(4주 미만 근무 시 그 기간)을 평균하여 1주 소정근로시간이 15시간 이상이고, 해당 주의 소정근로일을 개근하면 주휴수당을 받을 수 있습니다.',
    detailedExplanation: [
      '근로기준법 제55조 및 제18조 제3항에 따라 1주 소정근로시간이 15시간 이상인 근로자(정규직·계약직·아르바이트 무관)가 그 주에 일하기로 정한 날을 모두 출근하면 유급 주휴일이 발생합니다.',
      '주 40시간 이상 근무하면 8시간분(시급 × 8시간)이 지급되며, 주 15시간 이상 40시간 미만 단시간 근로자는 (주 소정근로시간 ÷ 40) × 8시간 비율로 비례 계산합니다.',
      '지각이나 조퇴는 결근이 아니므로 주휴수당 지급 요건에 불이익이 없습니다.',
    ],
    example: {
      title: '시급 10,320원 · 주 20시간 근무 예시',
      condition: '주 4일 × 하루 5시간(주 20시간) 개근',
      result: '주휴시간 (20 ÷ 40) × 8 = 4시간 → 주휴수당 41,280원',
    },
    conditionsAndExceptions: [
      '1주 소정근로시간이 15시간 미만인 초단시간 근로자는 법정 주휴수당 대상에서 제외됩니다.',
      '소정근로일에 하루라도 결근하면 해당 주의 주휴수당은 발생하지 않을 수 있습니다.',
      '일반 월급제(월 209시간 기준)는 월급 안에 주휴수당이 이미 포함된 경우가 대부분입니다.',
    ],
    relatedCalculatorPaths: ['/weekly-allowance', '/hourly-wage', '/minimum-wage'],
    relatedGuidePath: '/guide/salary',
    sources: [
      {institution: '국가법령정보센터', title: '근로기준법 제55조·제18조 제3항', url: 'https://www.law.go.kr/'},
      {institution: '고용노동부', title: '단시간근로자 주휴수당 산정 기준', url: 'https://www.moel.go.kr/'},
    ],
    referenceDate: '근로기준법 제55조·시행령 제30조 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '주휴수당은 주 몇 시간부터 받을 수 있나요? | 인포킷 FAQ',
    seoDescription: '주 15시간 이상 소정근로시간 요건, 개근 기준, 단시간 비례 주휴수당 계산 공식과 예시를 확인하세요.',
  },
  {
    id: 'faq-ordinary-vs-average',
    slug: 'ordinary-wage-vs-average-wage',
    category: 'salary',
    path: '/faq/salary/ordinary-wage-vs-average-wage',
    question: '통상임금과 평균임금의 차이는 무엇인가요?',
    shortConclusion:
      '통상임금은 연장·야간·휴일수당과 연차수당·해고예고수당을 계산할 때 쓰는 사전적 기준 임금이고, 평균임금은 퇴직금이나 산재보상금을 계산할 때 쓰는 퇴직 전 3개월 사후 실제 지급 임금 평균입니다.',
    detailedExplanation: [
      '통상임금은 소정근로의 대가로 정기적·일률적으로 지급하기로 정한 임금(기본급, 직책수당, 2024년 대법원 전원합의체 판결로 인정된 조건부 정기상여금 등)을 말합니다.',
      '평균임금은 사유 발생일(퇴직일 등) 이전 3개월간 실제 지급받은 임금 총액(연장수당·성과급·상여금 3/12·연차수당 3/12 포함)을 그 기간의 총 달력 일수(89~92일)로 나눈 금액입니다.',
      '근로기준법 제2조 제2항에 따라 산출된 평균임금이 통상임금보다 적다면 더 높은 통상임금을 평균임금으로 삼아 근로자를 보호합니다.',
    ],
    example: {
      title: '고정 월급 300만 원 근로자 비교 예시',
      condition: '상여금·연장수당 없이 3개월간 매월 300만 원 수령 (92일 기간)',
      result: '1일 평균임금 97,826원 < 1일 통상임금 114,833원 → 퇴직금도 유리한 통상임금 적용',
    },
    conditionsAndExceptions: [
      '퇴직 전 휴업·출산전후휴가 등 특수 기간은 평균임금 산정 기간에서 제외하는 법정 예외가 있습니다.',
      '경영성과에 연동해 변동 지급되는 인센티브는 통상임금에서 제외되지만, 근로의 대가로 지급된 정기 상여·성과급 일부는 평균임금 산입 여부가 구분됩니다.',
    ],
    relatedCalculatorPaths: ['/ordinary-wage', '/severance-pay', '/overtime-pay'],
    relatedGuidePath: '/guide/salary',
    sources: [
      {institution: '국가법령정보센터', title: '근로기준법 제2조(평균임금)·시행령 제6조(통상임금)', url: 'https://www.law.go.kr/'},
      {institution: '대법원', title: '2024.12.19 선고 2023다302838 전원합의체 판결', url: 'https://www.scourt.go.kr/'},
    ],
    referenceDate: '근로기준법 및 2024.12.19 대법원 전원합의체 판결 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '통상임금과 평균임금의 차이는 무엇인가요? | 인포킷 FAQ',
    seoDescription: '통상임금과 평균임금의 용도(연장수당·퇴직금), 포함 항목, 평균임금이 통상임금보다 적을 때 보호 원칙을 알아봅니다.',
  },
  {
    id: 'faq-annual-leave-calc',
    slug: 'annual-leave-calculation',
    category: 'salary',
    path: '/faq/salary/annual-leave-calculation',
    question: '연차수당은 어떻게 계산하나요?',
    shortConclusion:
      '미사용 연차수당은 원칙적으로 휴가 청구권 소멸 직전 달의 [1일 통상임금(또는 시간급 통상임금 × 1일 소정근로시간) × 미사용 연차 일수]로 계산합니다.',
    detailedExplanation: [
      '계속근로기간 1년 미만이면 1개월 개근 시 1일(최대 11일)이 발생하며, 1년 이상 근무하고 1년간 80% 이상 출근하면 기본 15일이 부여됩니다.',
      '3년 이상 근속 시 최초 1년을 초과하는 매 2년마다 1일씩 가산되어 최대 25일까지 연차 일수가 늘어납니다.',
      '발생한 연차 중 기간 내에 사용하지 못했거나 퇴직으로 사용할 수 없게 된 일수에 1일 통상임금을 곱하면 예상 미사용 연차수당이 산출됩니다.',
    ],
    example: {
      title: '1일 통상임금 120,000원 · 미사용 연차 6일',
      condition: '상시 5인 이상 사업장, 만 3년 근속(발생 16일, 사용 10일)',
      result: '120,000원 × 6일 = 예상 연차수당 720,000원 (세전)',
    },
    conditionsAndExceptions: [
      '상시근로자 5인 미만 사업장 및 주 15시간 미만 근로자는 법정 연차 적용 제외 대상입니다.',
      '사용자가 근로기준법 제61조에 따른 연차 사용촉진 절차를 적법하게 모두 진행한 경우 수당 지급 의무가 면제될 수 있습니다(촉진 기간 중 퇴직 시 예외).',
    ],
    relatedCalculatorPaths: ['/annual-leave', '/ordinary-wage'],
    relatedGuidePath: '/guide/salary',
    sources: [
      {institution: '국가법령정보센터', title: '근로기준법 제60조(연차 유급휴가)·제61조(사용 촉진)', url: 'https://www.law.go.kr/'},
    ],
    referenceDate: '근로기준법 제60조·제61조 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '연차수당은 어떻게 계산하나요? | 인포킷 FAQ',
    seoDescription: '미사용 연차수당 공식(1일 통상임금 × 미사용 일수), 가산 연차 한도(25일), 사용촉진 예외 조건을 확인하세요.',
  },
  {
    id: 'faq-severance-1year',
    slug: 'severance-less-than-1-year',
    category: 'salary',
    path: '/faq/salary/severance-less-than-1-year',
    question: '1년 미만 근무 시 퇴직금을 받을 수 있나요?',
    shortConclusion:
      '근로자퇴직급여 보장법상 법정 퇴직금은 동일 사업장에서 계속근로기간이 1년(365일) 이상이고 4주 평균 1주 소정근로시간이 15시간 이상일 때 발생하므로, 1년 미만 퇴직 시에는 원칙적으로 발생하지 않습니다.',
    detailedExplanation: [
      '정규직, 계약직, 아르바이트 구분 없이 입사일부터 마지막 근무일 다음 날(퇴사 기준일)까지의 계속근로기간이 만 1년을 채워야 퇴직금 수급 요건이 충족됩니다.',
      '1년 미만 기간 동안에는 주 15시간 이상 근무했더라도 법정 퇴직금이나 월별 비례 퇴직금 지급 의무가 없습니다.',
      '다만, 수습기간이나 계약 갱신으로 공백 없이 이어진 기간은 모두 합산해 1년 이상 여부를 판단합니다.',
    ],
    example: {
      title: '근속기간 364일 vs 365일 비교',
      condition: '2025-01-02 입사 → 2025-12-31 마지막 근무(364일) vs 2026-01-01까지 근무(365일)',
      result: '364일 퇴사 시 법정 퇴직금 없음 / 365일(만 1년) 이상 시 약 1개월분 이상 퇴직금 발생',
    },
    conditionsAndExceptions: [
      '일부 기업 취업규칙이나 별도 근로계약서에서 1년 미만 근무자에게도 퇴직위로금·비례 퇴직금을 지급하기로 약정한 경우에는 예외적으로 받을 수 있습니다.',
      '중간에 주 15시간 이상과 미만을 오갔다면 실제 주 15시간 이상인 기간을 기준으로 계속근로 1년 충족 여부를 검토해야 합니다.',
    ],
    relatedCalculatorPaths: ['/severance-pay', '/annual-leave'],
    relatedGuidePath: '/guide/salary',
    sources: [
      {institution: '국가법령정보센터', title: '근로자퇴직급여 보장법 제4조·제8조', url: 'https://www.law.go.kr/'},
    ],
    referenceDate: '근로자퇴직급여 보장법 제4조 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '1년 미만 근무 시 퇴직금을 받을 수 있나요? | 인포킷 FAQ',
    seoDescription: '법정 퇴직금의 1년 이상 계속근로·주 15시간 이상 요건과 수습·계약갱신 기간 포함 기준을 안내합니다.',
  },
  {
    id: 'faq-dismissal-notice',
    slug: 'dismissal-notice-30-days',
    category: 'salary',
    path: '/faq/salary/dismissal-notice-30-days',
    question: '해고예고수당은 언제 발생하나요?',
    shortConclusion:
      '사용자가 근로자를 해고하면서 적어도 30일 전에 예고하지 않은 경우(예고 기간 부족 시 포함), 30일분 이상의 통상임금을 해고예고수당으로 지급해야 합니다.',
    detailedExplanation: [
      '근로기준법 제26조에 따라 해고예고는 상시근로자 5인 미만 사업장에도 동일하게 적용됩니다.',
      '해고 통보일부터 실제 해고일까지가 30일 미만이면 즉시 수당 지급 의무가 발생하며, 실무상 30일에서 일부 부족한 경우(예: 15일 전 통보)에도 원칙적으로 30일분 전액 또는 법 해석상 부족분 다툼 여지가 있어 30일분 기준을 안내합니다.',
      '수당 금액은 [1일 통상임금 × 30일]로 계산합니다.',
    ],
    example: {
      title: '1일 통상임금 100,000원 · 당일 즉시 해고 통보',
      condition: '계속근로 6개월 이상 근무, 정당 사유 외 즉시 해고',
      result: '100,000원 × 30일 = 해고예고수당 3,000,000원',
    },
    conditionsAndExceptions: [
      '계속근로기간이 3개월 미만인 근로자에게는 해고예고 의무가 적용되지 않습니다.',
      '천재·사변 등 부득이한 사유로 사업 계속이 불가능하거나, 근로자가 고의로 사업에 막대한 지장을 초래한 경우(법령상 귀책사유)는 예외입니다.',
      '쌍방 합의에 따른 권고사직이나 계약기간 만료, 자진 퇴사는 해고가 아니므로 해고예고수당 대상이 아닙니다.',
    ],
    relatedCalculatorPaths: ['/dismissal-allowance', '/ordinary-wage'],
    relatedGuidePath: '/guide/salary',
    sources: [
      {institution: '국가법령정보센터', title: '근로기준법 제26조(해고의 예고)', url: 'https://www.law.go.kr/'},
    ],
    referenceDate: '근로기준법 제26조 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '해고예고수당은 언제 발생하나요? | 인포킷 FAQ',
    seoDescription: '30일 전 해고예고 원칙, 계속근로 3개월 미만 예외, 권고사직과의 차이 및 30일분 통상임금 계산 예시를 확인하세요.',
  },

  // 2. 세금·보험 (4)
  {
    id: 'faq-freelancer-refund',
    slug: 'freelancer-3-3-tax-refund',
    category: 'tax',
    path: '/faq/tax/freelancer-3-3-tax-refund',
    question: '프리랜서 3.3% 원천징수 후 환급 또는 추가 납부는 어떻게 되나요?',
    shortConclusion:
      '대금을 받을 때 떼인 3.3%는 미리 낸 세금(기납부세액)이며, 다음 해 5월 종합소득세 확정신고에서 실제 결정세액이 3.3%보다 적으면 환급받고 더 많으면 차액을 추가 납부합니다.',
    detailedExplanation: [
      '인적용역 프리랜서 소득은 소득세 3%와 지방소득세 0.3%를 합쳐 총 3.3%를 원천징수합니다.',
      '다음 해 5월 종합소득세 신고 시 연간 총수입에서 필요경비(단순·기준경비율 또는 장부 기장 경비)와 기본공제·국민연금 등을 뺀 과세표준에 기본세율(6%~45%)을 적용해 최종 세액을 계산합니다.',
      '연간 프리랜서 소득만 소액으로 있거나 경비 인정 비율이 높으면 이미 낸 3.3% 중 상당 부분을 환급받는 경우가 많습니다.',
    ],
    example: {
      title: '연간 외주 수입 2,000만 원(원천징수 3.3% = 66만 원)',
      condition: '단순경비율 약 64.1% 가정, 기본공제 150만 원 적용',
      result: '과세표준 약 568만 원 → 결정세액(지방세 포함 약 37.5만 원) < 기납부 66만 원 → 약 28.5만 원 환급 가능',
    },
    conditionsAndExceptions: [
      '직장 근로소득과 프리랜서 사업소득이 함께 있는 N잡러는 두 소득이 합산되어 높은 누진세율 구간이 적용될 수 있으므로 추가 납부가 발생할 수 있습니다.',
      '간편장부 또는 복식부기 의무 기준을 넘기면 경비율 적용이 제한될 수 있습니다.',
    ],
    relatedCalculatorPaths: ['/freelancer-tax', '/income-tax'],
    relatedGuidePath: '/guide/tax',
    sources: [
      {institution: '국세청 홈택스', title: '인적용역 사업소득(3.3%) 종합소득세 신고 안내', url: 'https://www.nts.go.kr/'},
    ],
    referenceDate: '소득세법 제127조·제129조 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '프리랜서 3.3% 원천징수 후 환급·추가 납부 기준 | 인포킷 FAQ',
    seoDescription: '프리랜서 3.3% 원천징수 세금이 5월 종합소득세 신고를 통해 환급되거나 추가 납부되는 원리를 확인하세요.',
  },
  {
    id: 'faq-social-parttime',
    slug: 'social-insurance-part-time',
    category: 'tax',
    path: '/faq/tax/social-insurance-part-time',
    question: '4대보험은 아르바이트나 단시간 근로자도 가입하나요?',
    shortConclusion:
      '네. 1개월 이상 근무하면서 1주 소정근로시간이 15시간(월 60시간) 이상인 아르바이트·단시간 근로자는 국민연금·건강보험·고용보험·산재보험 4대보험 당연가입 대상입니다.',
    detailedExplanation: [
      '고용 형태(아르바이트·일용직·계약직·정규직)가 아니라 실제 근로기간과 소정근로시간을 기준으로 가입 여부를 판단합니다.',
      '단시간 근로자(월 60시간 미만)는 원칙적으로 국민연금·건강보험 가입 제외이지만, 3개월 이상 계속 근무하거나 생업 목적 근로 시 고용보험 가입 대상이 되며 산재보험은 근로시간과 무관하게 1시간만 일해도 사업주 부담으로 적용됩니다.',
    ],
    example: {
      title: '카페 아르바이트 주 20시간(월 약 87시간) 6개월 근무',
      condition: '월 급여 100만 원, 비과세 없음',
      result: '4대보험 모두 가입 대상(근로자 부담분 약 9~10% 공제, 나머지는 사업주 부담)',
    },
    conditionsAndExceptions: [
      '국민연금은 만 18세 이상 60세 미만 가입 원칙, 고용보험 실업급여는 만 65세 이후 신규 취업 시 적용 제외 등 연령 제한이 있습니다.',
      '3.3% 사업소득자로 위장 계약하더라도 실질이 종속적 근로자라면 4대보험 소급 가입 대상이 될 수 있습니다.',
    ],
    relatedCalculatorPaths: ['/social-insurance', '/salary-after-tax'],
    relatedGuidePath: '/guide/tax',
    sources: [
      {institution: '국민건강보험공단', title: '직장가입자(단시간 근로자) 자격 취득 기준', url: 'https://www.nhis.or.kr/'},
    ],
    referenceDate: '국민연금법·국민건강보험법·고용보험법 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '4대보험은 아르바이트·단시간 근로자도 가입하나요? | 인포킷 FAQ',
    seoDescription: '주 15시간(월 60시간) 이상 단시간·아르바이트 근로자의 4대보험 가입 기준과 60시간 미만 예외를 안내합니다.',
  },
  {
    id: 'faq-taxfree-meal',
    slug: 'tax-free-meal-allowance',
    category: 'tax',
    path: '/faq/tax/tax-free-meal-allowance',
    question: '세전·세후 급여에서 비과세 식대는 어떻게 적용되나요?',
    shortConclusion:
      '회사가 사내 식사를 별도로 제공하지 않고 매월 정액으로 지급하는 식사대는 월 20만 원까지 비과세되어 소득세와 4대보험 부과 대상에서 제외됩니다.',
    detailedExplanation: [
      '소득세법상 비과세 식대 한도는 2023년 이후 월 10만 원에서 월 20만 원으로 확대 적용되고 있습니다.',
      '비과세 급여가 급여명세서에 항목 분리되어 있으면 전체 세전 월급에서 비과세 금액을 뺀 "과세 대상 급여(보수월액)"를 기준으로 국민연금·건강보험·고용보험·근로소득세를 계산합니다.',
      '따라서 같은 세전 연봉이라도 비과세 식대가 포함된 경우가 실수령액이 더 높습니다.',
    ],
    example: {
      title: '월급 300만 원(전액 과세 vs 비과세 식대 20만 원 포함)',
      condition: '2026년 4대보험 및 1인 가구 간이세액 기준',
      result: '비과세 20만 원 반영 시 과세표준 280만 원으로 계산되어 월 실수령액이 약 2.5~3만 원 증가',
    },
    conditionsAndExceptions: [
      '회사 구내식당 등에서 현물 식사를 무료로 제공받는 경우에는 월 20만 원 비과세 식대 공제와 중복 적용되지 않습니다(예외 규정 외).',
      '퇴직금과 통상임금을 계산할 때는 비과세 식대도 소정근로 대가로 정기·일률 지급된다면 임금에 포함될 수 있습니다.',
    ],
    relatedCalculatorPaths: ['/salary-after-tax', '/social-insurance'],
    relatedGuidePath: '/guide/tax',
    sources: [
      {institution: '국가법령정보센터', title: '소득세법 제12조 제3호 거목(식사대 비과세)', url: 'https://www.law.go.kr/'},
    ],
    referenceDate: '소득세법상 식대 월 20만 원 비과세 한도 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '세전·세후 급여에서 비과세 식대 적용 방법 | 인포킷 FAQ',
    seoDescription: '월 20만 원 비과세 식대가 4대보험과 근로소득세 실수령액을 높이는 원리와 현물 식사 중복 제외 조건을 알아봅니다.',
  },
  {
    id: 'faq-vat-inclusive',
    slug: 'vat-inclusive-vs-exclusive',
    category: 'tax',
    path: '/faq/tax/vat-inclusive-vs-exclusive',
    question: '부가가치세 포함 금액과 별도 금액은 어떻게 계산하나요?',
    shortConclusion:
      '일반과세자 세율 10% 기준으로 부가세 별도 금액에 1.1을 곱하면 합계액이 되고, 부가세 포함 합계액을 1.1로 나누면 공급가액(원금)이 나옵니다.',
    detailedExplanation: [
      '부가가치세 별도(공급가액 기준) 거래에서는 [공급가액 × 10% = 부가세], [공급가액 × 1.1 = 총 합계금액]으로 계산합니다.',
      '반대로 소비자가 결제한 금액처럼 부가세가 이미 포함된 합계금액에서는 전체의 10%를 빼는 것이 아니라, [합계금액 ÷ 1.1 = 공급가액]을 먼저 구하고 [합계금액 - 공급가액 = 부가세]로 역산해야 정확합니다(즉 합계의 1/11).',
    ],
    example: {
      title: '공급가액 100만 원 vs 부가세 포함 100만 원',
      condition: '일반과세자 부가가치세율 10% 기준',
      result: '부가세 별도 100만 원 → 합계 110만 원 / 부가세 포함 100만 원 → 공급가액 909,091원 + 부가세 90,909원',
    },
    conditionsAndExceptions: [
      '원 미만 소수점이 발생하면 실무상 공급가액은 반올림(또는 절사)하고 부가세는 차액 또는 원 미만 절사 원칙을 세금계산서 발행 시 맞춥니다.',
      '간이과세자나 면세 품목(미가공 농축수산물·도서·의료 등)은 10% 일반 부가세 구조가 다릅니다.',
    ],
    relatedCalculatorPaths: ['/vat-calculator'],
    relatedGuidePath: '/guide/tax',
    sources: [
      {institution: '국세청', title: '부가가치세 과세표준 및 세금계산서 작성 안내', url: 'https://www.nts.go.kr/'},
    ],
    referenceDate: '부가가치세법 제30조(세율 10%) 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '부가가치세 포함 금액과 별도 금액 계산 방법 | 인포킷 FAQ',
    seoDescription: '부가세 별도(×1.1)와 부가세 포함 역산(÷1.1)의 차이와 세금계산서 원 단위 계산 예시를 확인하세요.',
  },

  // 3. 금융·대출 (4)
  {
    id: 'faq-loan-repayment',
    slug: 'equal-principal-vs-equal-payment',
    category: 'finance',
    path: '/faq/finance/equal-principal-vs-equal-payment',
    question: '원리금균등상환과 원금균등상환 중 어떤 것이 유리한가요?',
    shortConclusion:
      '만기까지 내는 총 이자 금액만 보면 원금균등상환이 더 적게 들어 유리하고, 매달 같은 금액을 내며 현금 흐름을 관리하기에는 원리금균등상환이 편리합니다.',
    detailedExplanation: [
      '원금균등상환은 매달 대출 원금을 같은 금액으로 나누어 갚기 때문에 잔액이 빠르게 줄어 첫 달 부담은 크지만 매월 납입액이 점차 줄어들고 총 이자가 가장 적습니다.',
      '원리금균등상환은 원금과 이자의 합계가 만기까지 똑같아 매월 지출 계획을 세우기 쉽지만, 초반에는 이자 비중이 높아 원금 상환 속도가 원금균등보다 느립니다.',
      '여유 자금이 충분해 초기에 더 갚을 수 있다면 원금균등이, 초기 월 상환 여력을 아끼거나 DSR 한도를 맞추려면 원리금균등이 선택되는 경우가 많습니다.',
    ],
    example: {
      title: '1억 원 · 연 4.5% · 10년(120개월) 상환 비교',
      condition: '거치기간 없음, 동일 금리 가정',
      result: '원금균등: 첫 달 120.8만 원→마지막 달 83.6만 원(총 이자 2,269만 원) / 원리금균등: 매월 103.6만 원(총 이자 2,437만 원)',
    },
    conditionsAndExceptions: [
      '중도상환수수료 면제 기간 이후 조기 상환을 계획한다면 총 이자 차이는 좁혀질 수 있습니다.',
      '대출 심사 시 1차 월 상환액 기준으로 심사하는 상품이라면 초기 상환액이 작은 원리금균등이 한도에 유리할 수 있습니다.',
    ],
    relatedCalculatorPaths: ['/loan-comparison', '/loan-interest', '/mortgage-calculator'],
    relatedGuidePath: '/guide/finance',
    sources: [
      {institution: '금융감독원', title: '대출 상환방식별 장단점 및 이자 비교 안내', url: 'https://fine.fss.or.kr/'},
    ],
    referenceDate: '은행 여신 표준 상환 산식 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '원리금균등상환 vs 원금균등상환 유불리 비교 | 인포킷 FAQ',
    seoDescription: '원리금균등상환과 원금균등상환의 총 이자, 월 납입액 변화, 대출 한도 영향 차이를 숫자로 비교해 드립니다.',
  },
  {
    id: 'faq-what-is-dsr',
    slug: 'what-is-dsr',
    category: 'finance',
    path: '/faq/finance/what-is-dsr',
    question: 'DSR은 무엇이고 대출 한도에 어떤 영향을 주나요?',
    shortConclusion:
      'DSR(총부채원리금상환비율)은 연 소득에서 모든 대출의 1년간 원금·이자 상환액이 차지하는 비율이며, 원칙적으로 1금융권(은행)은 40%, 2금융권은 50%를 넘을 수 없어 최대 대출 한도를 제한합니다.',
    detailedExplanation: [
      '담보가치만 보는 LTV나 주택담보대출 이자만 반영하던 DTI와 달리, DSR은 차주가 보유한 신용대출·마이너스통장·자동차 할부·학자금·카드론 등 거의 모든 대출의 원리금을 합산해 상환 능력을 심사합니다.',
      '이미 기존 신용대출이나 자동차 할부가 많다면 소득이 높아도 신규 주택담보대출 한도가 크게 줄어듭니다.',
      'DSR 비율을 낮추려면 기존 고금리·단기 대출을 먼저 상환하거나, 대출 만기를 길게 설정해 연간 원리금 부담액을 낮추는 방법이 활용됩니다.',
    ],
    example: {
      title: '연 소득 6,000만 원 차주의 1금융권(DSR 40%) 한도',
      condition: '기존 신용대출 연 원리금 600만 원 보유 시',
      result: '총 허용 연 상환액 2,400만 원 - 기존 600만 원 = 신규 대출 연간 원리금 여력 1,800만 원(월 150만 원)',
    },
    conditionsAndExceptions: [
      '전세자금대출(원금 제외 등 예외 기준 적용), 중도금·이주비 대출, 소액 생계비·서민금융상품 등은 DSR 산정 예외 대상이 될 수 있습니다.',
      '총 대출액이 일정 기준(예: 1억 원) 이하이거나 예외 요건에 해당하면 차주별 DSR 규제가 달리 적용될 수 있습니다.',
    ],
    relatedCalculatorPaths: ['/dsr-calculator', '/mortgage-calculator'],
    relatedGuidePath: '/guide/finance',
    sources: [
      {institution: '금융위원회', title: '차주 단위 DSR 규제 안내', url: 'https://www.fsc.go.kr/'},
    ],
    referenceDate: '금융위원회 가계부채 DSR 기준',
    lastUpdated: '2026-12-19',
    seoTitle: 'DSR은 무엇이고 대출 한도에 어떤 영향을 주나요? | 인포킷 FAQ',
    seoDescription: 'DSR(총부채원리금상환비율) 계산 공식, 1·2금융권 40%·50% 한도, 기존 신용대출·자동차 할부의 영향을 설명합니다.',
  },
  {
    id: 'faq-stress-dsr',
    slug: 'stress-dsr-meaning',
    category: 'finance',
    path: '/faq/finance/stress-dsr-meaning',
    question: '스트레스 DSR이란 무엇인가요?',
    shortConclusion:
      '스트레스 DSR은 대출 이용 기간 중 금리가 오를 위험을 반영해, 실제 대출 금리에 일정 수준의 "스트레스 가산금리"를 더한 높은 금리로 DSR 한도를 심사하여 대출 가능 금액을 줄이는 제도입니다.',
    detailedExplanation: [
      '실제 내가 은행에 내는 월 이자 금리가 올라가는 것은 아니며, 오직 대출 심사 시 한도 계산용 금리만 높게 적용합니다.',
      '고정금리나 혼합형·주기형 금리 상품은 변동금리보다 금리 상승 위험이 작기 때문에 스트레스 가산금리를 일부만(또는 비율 축소) 반영하여 상대적으로 한도가 덜 줄어듭니다.',
      '2025년 하반기부터 시행된 3단계 스트레스 DSR은 은행권·2금융권의 주담대와 신용대출(1억 초과) 등에 확대 적용되어 변동형 대출의 한도 축소 폭이 커졌습니다.',
    ],
    example: {
      title: '금리 4.0% + 스트레스 가산금리 1.5%p 반영 시',
      condition: '연 소득 6,000만 원, 30년 만기 원리금균등 주담대 가정',
      result: '심사 금리가 4.0% → 5.5%로 계산되어 최대 대출 가능 한도가 수천만 원가량 감소',
    },
    conditionsAndExceptions: [
      '비수도권 주담대 차등 가산금리나 정책모기지(디딤돌·보금자리론) 등은 시기·정책에 따라 별도 스트레스 금리가 적용될 수 있습니다.',
    ],
    relatedCalculatorPaths: ['/dsr-calculator', '/mortgage-calculator'],
    relatedGuidePath: '/guide/finance',
    sources: [
      {institution: '금융위원회', title: '3단계 스트레스 DSR 시행 방안', url: 'https://www.fsc.go.kr/'},
    ],
    referenceDate: '금융위원회 3단계 스트레스 DSR 시행 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '스트레스 DSR이란 무엇인가요? | 인포킷 FAQ',
    seoDescription: '스트레스 DSR 가산금리의 의미(실제 이자 vs 한도 심사 금리), 변동형·고정형 차이, 3단계 시행 영향을 확인하세요.',
  },
  {
    id: 'faq-compound-simple',
    slug: 'compound-vs-simple-interest',
    category: 'finance',
    path: '/faq/finance/compound-vs-simple-interest',
    question: '예금과 적금의 단리·복리 차이는 무엇인가요?',
    shortConclusion:
      '단리는 최초 원금에만 약정 이자를 붙이고, 월복리는 매월 발생한 이자를 원금에 합쳐 다음 달 이자를 계산하므로 같은 금리·기간이라면 월복리 상품의 세전 이자가 조금 더 많습니다.',
    detailedExplanation: [
      '정기예금(목돈 거치)은 초기에 전체 원금이 들어가므로 기간이 길수록 단리와 월복리 차이가 눈에 띄게 커집니다.',
      '반면 정기적금(매월 적립)은 첫 달 납입금만 만기까지 머물고 마지막 달 납입금은 1개월만 예치되므로, 1년 만기 기준 단리와 월복리의 실제 이자 차이는 아주 작습니다.',
      '또한 예·적금은 세전 이자가 아니라 일반과세 15.4% 또는 세금우대(1.4%)를 뺀 "세후 수령액"으로 비교해야 정확합니다.',
    ],
    example: {
      title: '정기예금 3,000만 원 · 연 3.5% · 24개월 예치',
      condition: '일반과세 15.4% 동일 조건',
      result: '단리 세전 이자 2,100,000원 vs 월복리 세전 이자 약 2,172,566원(약 7.2만 원 차이)',
    },
    conditionsAndExceptions: [
      '시중은행의 일반 적금 상품은 이름만 다를 뿐 실제로는 단리 방식이 대다수이므로 상품설명서의 "이자계산방법"을 확인해야 합니다.',
    ],
    relatedCalculatorPaths: ['/deposit-interest'],
    relatedGuidePath: '/guide/finance',
    sources: [
      {institution: '금융감독원', title: '금융소비자정보포털 파인 예적금 상품 비교', url: 'https://fine.fss.or.kr/'},
    ],
    referenceDate: '금융권 예·적금 이자 산정 표준 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '예금과 적금의 단리·복리 차이는 무엇인가요? | 인포킷 FAQ',
    seoDescription: '예금과 적금에서 단리·월복리가 이자 총액에 미치는 실제 차이 및 이자소득세 15.4% 비교 포인트를 설명합니다.',
  },

  // 4. 부동산 (5)
  {
    id: 'faq-jeonse-monthly',
    slug: 'jeonse-vs-monthly-rent',
    category: 'real-estate',
    path: '/faq/real-estate/jeonse-vs-monthly-rent',
    question: '전세와 월세는 어떤 기준으로 비교하나요?',
    shortConclusion:
      '단순히 월 나가는 현금(대출이자 vs 월세)만 비교하지 않고, 내 현금(자기자본)을 예금에 넣었을 때 얻을 수 있는 세후 기회비용 이자와 관리비 차이까지 모두 월 비용으로 환산해 비교해야 정확합니다.',
    detailedExplanation: [
      '전세 거주 비용은 [전세대출 월 이자 + 내 현금(보증금 중 자기자본) × 예금 금리 ÷ 12 + 전세 월 관리비]로 계산합니다.',
      '월세 거주 비용은 [월세 보증금 대출·기회비용 + 월세액 + 월세 월 관리비]로 합산합니다.',
      '보증금을 월세로 돌릴 때 적용되는 전월세 전환율보다 내 전세대출 금리(또는 예금 금리)가 낮다면 전세가 유리하고, 반대로 대출 금리가 전환율보다 훨씬 높다면 반전세·월세가 유리할 수 있습니다.',
    ],
    example: {
      title: '전세 3억 원 vs 보증금 5천만·월세 80만 원 비교',
      condition: '전세대출 2억 원(연 4.0%), 내 돈 1억 원(기회비용 연 3.0%), 월세 보증금 5천만 원(연 3.0%)',
      result: '전세 실질 월 비용 약 91.7만 원 vs 월세 실질 월 비용 약 92.5만 원 → 거의 동일(금리 상승 시 월세 유리)',
    },
    conditionsAndExceptions: [
      '청년·신혼부부 버팀목 전세대출처럼 연 1.8%~2.9%대 저금리 정책대출이 가능하다면 전세가 압도적으로 유리한 경우가 많습니다.',
      '월세 세액공제(연말정산) 대상 요건을 충족하는 무주택 세대주는 세액공제 환급분까지 감안하면 월세 실질 부담이 더 낮아집니다.',
    ],
    relatedCalculatorPaths: ['/jeonse-vs-rent', '/jeonse-loan'],
    relatedGuidePath: '/guide/real-estate',
    sources: [
      {institution: '주택도시기금', title: '버팀목 전세자금대출 금리 안내', url: 'https://nhuf.molit.go.kr/'},
    ],
    referenceDate: '임대차 기회비용 및 전월세 전환율 비교 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '전세와 월세는 어떤 기준으로 비교하나요? | 인포킷 FAQ',
    seoDescription: '전세대출 이자, 내 현금의 예금 기회비용, 월세 세액공제, 관리비를 함께 고려한 전세 vs 월세 비교 기준을 안내합니다.',
  },
  {
    id: 'faq-brokerage-fee',
    slug: 'real-estate-brokerage-fee',
    category: 'real-estate',
    path: '/faq/real-estate/real-estate-brokerage-fee',
    question: '부동산 중개보수는 누가 얼마나 부담하나요?',
    shortConclusion:
      '매도인·매수인(또는 임대인·임차인) 쌍방이 각각 거래금액 구간별 법정 상한 요율(주택 매매 0.4%~0.7%, 임대차 0.3%~0.6%, 오피스텔 매매 0.5%·임대 0.4%) 이내에서 협의한 금액을 부담합니다.',
    detailedExplanation: [
      '법정 요율은 무조건 내야 하는 고정 요율이 아니라 "법정 최대 상한(한도)"이므로, 중개계약 시 상한 범위 내에서 중개사와 협의하여 낮출 수 있습니다.',
      '월세 거래는 [보증금 + (월세 × 100)]으로 거래금액을 환산하되, 그 합계액이 5,000만 원 미만일 때는 [보증금 + (월세 × 70)] 특례 환산액을 적용합니다.',
      '일반과세 사업자인 부동산 중개업소에서는 산출된 중개보수에 부가가치세 10%가 별도로 추가됩니다(간이과세자는 별도 기준).',
    ],
    example: {
      title: '주택 전세보증금 3억 원 계약 예시',
      condition: '주택 임대차 1억 이상 ~ 6억 미만 구간 상한요율 0.3% 적용',
      result: '3억 원 × 0.3% = 중개보수 상한 900,000원 (일반과세자 부가세 10% 별도 시 총 990,000원)',
    },
    conditionsAndExceptions: [
      '주택이 아닌 주거용 오피스텔(전용 85㎡ 이하·일정 설비 기준)은 매매 0.5%, 임대차 0.4% 단일 상한이 적용되며, 상가·토지는 0.9% 이내 협의입니다.',
      '계약 중도 해지나 묵시적 갱신 후 퇴거 시 중개보수 부담 주체는 계약서 특약과 관행에 따라 달라질 수 있습니다.',
    ],
    relatedCalculatorPaths: ['/real-estate-fee'],
    relatedGuidePath: '/guide/real-estate',
    sources: [
      {institution: '국토교통부', title: '부동산 중개보수 요율표 안내', url: 'https://www.molit.go.kr/'},
    ],
    referenceDate: '공인중개사법 시행규칙 별표 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '부동산 중개보수는 누가 얼마나 부담하나요? | 인포킷 FAQ',
    seoDescription: '주택·오피스텔·상가 매매와 전월세 중개보수 상한 요율, 월세 70배 특례, 부가세 10% 부과 기준을 확인하세요.',
  },
  {
    id: 'faq-acquisition-tax-rate',
    slug: 'acquisition-tax-rate',
    category: 'real-estate',
    path: '/faq/real-estate/acquisition-tax-rate',
    question: '주택 취득세는 몇 %가 적용되나요?',
    shortConclusion:
      '무주택자·1주택자(일시적 2주택 포함)의 주택 매수 시 취득가액에 따라 6억 원 이하 1%, 6억 초과~9억 이하 1~3% 비례세율, 9억 원 초과 3%가 기본 적용되며 여기에 지방교육세와 농어촌특별세(85㎡ 초과 시)가 추가됩니다.',
    detailedExplanation: [
      '6억~9억 원 구간은 [취득가액 × (2 / 3억) - 3]% 공식으로 세율이 연속적으로 올라가도록 설계되어 있습니다(예: 7.5억 원이면 2%).',
      '여기에 취득세의 10%(1~3% 구간)에 해당하는 지방교육세(0.1%~0.3%)가 붙고, 전용면적 85㎡를 초과하는 주택은 농어촌특별세 0.2%가 추가로 부과됩니다.',
      '조정대상지역 내 2주택(8%)이나 3주택 이상·법인 취득(8%~12%)은 지방세법상 다주택 중과세율이 적용됩니다.',
    ],
    example: {
      title: '1주택자 7억 5,000만 원(전용 84㎡) 아파트 매수',
      condition: '6억~9억 구간 비례세율 = 2.0%, 85㎡ 이하(농특세 면제)',
      result: '취득세 1,500만 원(2.0%) + 지방교육세 150만 원(0.2%) = 총 1,650만 원',
    },
    conditionsAndExceptions: [
      '오피스텔과 상가·토지는 주택과 달리 취득가액과 무관하게 기본 취득세 4.0% + 지방교육세 0.4% + 농특세 0.2% = 총 4.6%가 부과됩니다.',
      '생애최초 주택 취득 요건을 충족하면 최대 200만 원까지 취득세 감면을 받을 수 있습니다.',
    ],
    relatedCalculatorPaths: ['/acquisition-tax', '/mortgage-calculator'],
    relatedGuidePath: '/guide/real-estate',
    sources: [
      {institution: '위택스 (행정안전부)', title: '지방세법 제11조 유상거래 주택 취득세율 안내', url: 'https://www.wetax.go.kr/'},
    ],
    referenceDate: '지방세법 제11조·제13조의2 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '주택 취득세는 몇 %가 적용되나요? | 인포킷 FAQ',
    seoDescription: '6억 이하 1%, 6~9억 구간 비례세율, 9억 초과 3%, 다주택 중과세율, 지방교육세·농특세 추가 구조를 확인하세요.',
  },
  {
    id: 'faq-first-time-exemption',
    slug: 'first-time-buyer-tax-exemption',
    category: 'real-estate',
    path: '/faq/real-estate/first-time-buyer-tax-exemption',
    question: '생애최초 주택 취득세 감면 조건은 무엇인가요?',
    shortConclusion:
      '본인과 배우자 모두 과거 주택을 소유한 사실이 없고 취득가액 12억 원 이하인 주택을 유상 취득하는 경우, 소득 요건 없이 취득세를 최대 200만 원(소형·지방 등 일부 특례 제외) 한도로 감면받을 수 있습니다.',
    detailedExplanation: [
      '감면 대상이 되려면 취득 당시 세대 기준 무주택(본인 및 배우자 모두 생애 주택 소유 이력 없음)이어야 하며, 매매 등 유상 승계 취득이어야 합니다.',
      '산출된 취득세가 200만 원 이하이면 전액 면제되고, 200만 원을 초과하면 200만 원을 공제한 금액만 납부합니다.',
      '취득일로부터 3개월 이내에 전입신고 및 상시 거주(3년 이상 실거주 등 추징 요건 준수)를 해야 감면받은 세액이 추징되지 않습니다.',
    ],
    example: {
      title: '생애최초 5억 원 아파트(전용 59㎡) 매수 시',
      condition: '기본 취득세 1%(500만 원) 대상, 생애최초 요건 충족',
      result: '취득세 500만 원 - 감면 200만 원 = 300만 원 (+ 지방교육세 비례 감액 적용)',
    },
    conditionsAndExceptions: [
      '임대사업 목적 취득이나 취득 후 3개월 이내 미전입·3년 이내 매각·증여·임대 시에는 감면 세액이 추징될 수 있습니다.',
      '출산·양육 가구나 소형·비수도권 미분양 등 추가 지방세특례제한법 감면 대상은 한도가 더 클 수 있으니 위택스 공고를 확인하세요.',
    ],
    relatedCalculatorPaths: ['/acquisition-tax', '/mortgage-calculator'],
    relatedGuidePath: '/guide/real-estate',
    sources: [
      {institution: '위택스 (행정안전부)', title: '지방세특례제한법 생애최초 주택 취득세 감면 안내', url: 'https://www.wetax.go.kr/'},
    ],
    referenceDate: '지방세특례제한법 제36조의3 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '생애최초 주택 취득세 감면 조건은 무엇인가요? | 인포킷 FAQ',
    seoDescription: '생애최초 취득세 최대 200만 원 감면의 가액 기준(12억 원 이하), 부부 무주택 요건, 3년 실거주 추징 조건을 정리했습니다.',
  },
  {
    id: 'faq-area-84-pyeong',
    slug: 'exclusive-area-vs-pyeong',
    category: 'real-estate',
    path: '/faq/real-estate/exclusive-area-vs-pyeong',
    question: '전용면적 84㎡는 몇 평인가요?',
    shortConclusion:
      '전용면적 84㎡(제곱미터) 자체를 평수로 환산하면 약 25.41평이며, 여기에 아파트 복도·계단 등 주거공용면적을 합산한 공급면적이 약 112㎡(약 33~34평)여서 흔히 "34평형"이라고 부릅니다.',
    detailedExplanation: [
      '대한민국 법정 계량 단위 기준 1평은 400 ÷ 121 ㎡(약 3.305785㎡)이므로, 제곱미터에 0.3025를 곱하면 정확한 평수를 구할 수 있습니다.',
      '전용면적은 현관문 안쪽의 실제 생활 공간(발코니 확장 면적 제외)만 측정한 수치이고, 공급면적은 전용면적에 엘리베이터·계단·복도 등 공용면적을 더한 수치입니다.',
      '따라서 전용 59㎡는 자체 평수로 약 17.85평(공급 기준 흔히 24~25평형), 전용 84㎡는 자체 평수로 약 25.41평(공급 기준 흔히 33~34평형)입니다.',
    ],
    example: {
      title: '전용 84.9㎡ 아파트 평수 환산',
      condition: '84.9㎡ × (121 ÷ 400) 계산',
      result: '전용 기준 25.68평 (공급면적 112㎡ 기준 약 33.9평형)',
    },
    conditionsAndExceptions: [
      '구축 아파트나 복도식·주상복합 아파트는 공용면적 비율이 달라 같은 전용 84㎡라도 공급 평형(31평~36평)이 다를 수 있습니다.',
      '발코니 서비스면적은 전용·공급면적 모두에 포함되지 않으므로 발코니 확장 여부에 따라 실사용 체감 넓이가 크게 달라집니다.',
    ],
    relatedCalculatorPaths: ['/area-converter', '/unit-converter'],
    relatedGuidePath: '/guide/real-estate',
    sources: [
      {institution: '국가기술표준원', title: '법정 계량단위(제곱미터) 및 평 환산 기준', url: 'https://www.kats.go.kr/'},
    ],
    referenceDate: '계량에 관한 법률 기준 (1평 = 400/121 ㎡)',
    lastUpdated: '2026-12-19',
    seoTitle: '전용면적 84㎡는 몇 평인가요? | 인포킷 FAQ',
    seoDescription: '전용면적 84㎡(약 25.4평)와 공급 34평형의 차이, 1평=3.3058㎡ 법정 환산식, 전용 59㎡ 평수를 확인하세요.',
  },

  // 5. 자동차 (4)
  {
    id: 'faq-car-acq-tax',
    slug: 'car-acquisition-tax-rate',
    category: 'car',
    path: '/faq/car/car-acquisition-tax-rate',
    question: '자동차 취득세는 신차와 중고차가 다른가요?',
    shortConclusion:
      '차종별 기본 세율(비영업용 승용차 7%, 경차 4%, 승합·화물 5%)은 신차와 중고차가 동일하지만, 과세표준(신차는 부가세 제외 공급가액, 중고차는 매매가 vs 시가표준액 중 높은 값)과 일부 감면 혜택 적용 여부에 차이가 있습니다.',
    detailedExplanation: [
      '신차는 출고 가격에서 부가가치세 10%를 제외한 공급가액(차량가 ÷ 1.1)을 과세표준으로 삼아 세율을 곱합니다.',
      '중고차는 실제 매매계약서 신고가액과 행정안전부·보험개발원 기준 차량 경과연수별 시가표준액(잔가율 적용)을 비교해 더 높은 금액에 7%(승용) 세율을 부과합니다.',
      '경차(75만 원 한도), 전기차(140만 원 한도), 다자녀 가구 감면 등은 요건 충족 시 취득세 감면이 가능하며, 여러 감면이 겹치면 가장 유리한 한 가지만 적용(중복 불가)됩니다.',
    ],
    example: {
      title: '3,300만 원 신차 vs 2,000만 원 중고 승용차',
      condition: '비영업용 일반 승용차 7% 세율 (감면 없음 가정)',
      result: '신차: 공급가 3,000만 × 7% = 210만 원 / 중고차: 2,000만 × 7% = 140만 원 (단, 시가표준액 이상 시)',
    },
    conditionsAndExceptions: [
      '영업용(택시·렌터카 등) 차량은 비영업용과 다른 4% 단일 취득세율이 적용됩니다.',
      '개인 간 중고차 직거래 시 시가표준액보다 터무니없이 낮은 가격으로 신고해도 시가표준액 기준으로 취득세가 부과됩니다.',
    ],
    relatedCalculatorPaths: ['/car-acquisition-tax', '/car-loan'],
    relatedGuidePath: '/guide/car',
    sources: [
      {institution: '위택스 (행정안전부)', title: '차량 취득세 세율 및 지방세 감면 기준', url: 'https://www.wetax.go.kr/'},
    ],
    referenceDate: '지방세법 제12조·지방세특례제한법 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '자동차 취득세는 신차와 중고차가 다른가요? | 인포킷 FAQ',
    seoDescription: '신차(공급가액)와 중고차(시가표준액 비교) 취득세 과세표준 차이 및 경차·전기차·다자녀 단일 감면 원칙을 안내합니다.',
  },
  {
    id: 'faq-car-tax-annual',
    slug: 'car-tax-annual-payment-discount',
    category: 'car',
    path: '/faq/car/car-tax-annual-payment-discount',
    question: '자동차세 연납 할인은 언제 신청하는 것이 좋나요?',
    shortConclusion:
      '매년 1월(1월 16일~31일)에 1년 치 자동차세를 한꺼번에 연납 신청·납부하면 1월분을 제외한 나머지 11개월분에 5% 공제율(연 세액 기준 약 4.58%)이 적용되어 할인 폭이 가장 큽니다.',
    detailedExplanation: [
      '자동차세는 원래 매년 6월과 12월 두 번에 나누어 고지되지만, 위택스나 지자체 세무과를 통해 연납을 신청하면 남은 기간 세액에서 일정 비율을 할인받습니다.',
      '1월 신청을 놓쳤더라도 3월(4~12월분 대상), 6월(7~12월분 대상), 9월(10~12월분 대상)에 추가 신청이 가능하지만, 늦게 신청할수록 남은 기간이 줄어 할인 금액도 비례해 작아집니다.',
      '전년도에 한 번 연납한 차량은 다음 해 1월에도 자동으로 할인된 연납 고지서가 발송되므로 다시 신청하지 않아도 편리하게 납부할 수 있습니다.',
    ],
    example: {
      title: '1,998cc 신차(연 세액 519,480원) 1월 연납 예시',
      condition: '2026년 연납 공제율 5% (2~12월분 11/12 기간 적용)',
      result: '할인액 약 23,800원 → 실납부 세액 약 495,670원',
    },
    conditionsAndExceptions: [
      '연납 고지서를 기한 내 납부하지 않더라도 가산금이 붙지 않고 원래 6월·12월 정기분 고지로 전환됩니다.',
      '연납 완료 후 연도 중에 차를 팔거나 폐차하면 소유하지 않은 남은 일수만큼 자동차세를 환급받을 수 있습니다.',
    ],
    relatedCalculatorPaths: ['/car-tax', '/car-maintenance'],
    relatedGuidePath: '/guide/car',
    sources: [
      {institution: '위택스 (행정안전부)', title: '자동차세 연납 신청 기간 및 공제율 안내', url: 'https://www.wetax.go.kr/'},
    ],
    referenceDate: '지방세법 제128조·자동차세 연납 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '자동차세 연납 할인은 언제 신청하는 것이 좋나요? | 인포킷 FAQ',
    seoDescription: '자동차세 1월·3월·6월·9월 연납 할인 시기와 공제 금액 계산 방법, 중도 매각 시 환급 절차를 알아봅니다.',
  },
  {
    id: 'faq-car-buy-compare',
    slug: 'installment-vs-lease-vs-rent',
    category: 'car',
    path: '/faq/car/installment-vs-lease-vs-rent',
    question: '할부, 리스, 장기렌트의 주요 차이는 무엇인가요?',
    shortConclusion:
      '할부는 차가 내 명의가 되어 오래 탈수록 유리하고 개인 보험 경력이 이어지며, 리스는 일반 번호판·금융부채 포함, 장기렌트는 "하·허·호" 번호판이지만 보험·세금이 월 납입금에 포함되고 대출 한도(DSR)에 직접 잡히지 않는 것이 특징입니다.',
    detailedExplanation: [
      '현금 일시불과 할부는 취득세·자동차세·자동차보험을 본인이 직접 부담하지만, 만기 후 차량을 매각할 때 잔존가치를 돌려받아 장기 보유 시 순비용이 가장 낮은 편입니다.',
      '리스(금융·운용리스)는 금융사가 차를 대신 사서 빌려주며 일반 번호판을 쓰지만 개인 보험을 별도 가입해야 하고 금융권 대출로 분류되어 DSR에 영향을 줄 수 있습니다.',
      '장기렌트는 렌트사 명의 보험과 세금이 포함되어 초보 운전자나 사고 이력이 많은 경우 보험료 부담을 줄일 수 있고, 사업자라면 세법상 한도 내에서 비용 처리가 가능합니다.',
    ],
    example: {
      title: '4,000만 원 차량 48개월 보유 순비용 비교 관점',
      condition: '4년 후 잔존가치 50%(2,000만 원) 가정 시',
      result: '총 납입액에서 취득세·보험·세금 및 만기 매각가 회수분을 모두 반영한 "순비용"으로 비교해야 유리한 방식을 판별 가능',
    },
    conditionsAndExceptions: [
      '리스·장기렌트는 계약 약정 주행거리(연 2만 km 등) 초과 시 추가 요금이 부과되며, 중도 해지 시 높은 위약금이 발생합니다.',
      '사업자의 업무용 승용차 비용 인정은 차종·운행일지 작성 여부에 따라 연간 한도(예: 감가상각 800만 원 등)가 적용됩니다.',
    ],
    relatedCalculatorPaths: ['/car-purchase-comparison', '/car-loan'],
    relatedGuidePath: '/guide/car',
    sources: [
      {institution: '금융감독원', title: '자동차 할부·리스 이용 시 금융소비자 유의사항', url: 'https://fine.fss.or.kr/'},
    ],
    referenceDate: '차량 구매 방식 총소유비용(TCO) 비교 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '할부, 리스, 장기렌트의 주요 차이는 무엇인가요? | 인포킷 FAQ',
    seoDescription: '자동차 할부, 리스, 장기렌트의 명의, 번호판, 보험·세금, DSR 대출 한도, 만기 잔존가치 차이를 비교해 드립니다.',
  },
  {
    id: 'faq-car-maintenance',
    slug: 'car-maintenance-cost-breakdown',
    category: 'car',
    path: '/faq/car/car-maintenance-cost-breakdown',
    question: '자동차 유지비에는 어떤 항목이 포함되나요?',
    shortConclusion:
      '자동차 유지비는 주행 여부와 무관하게 나가는 고정비(자동차세·자동차보험료·정기 주차비·할부금)와 주행 거리에 비례하는 변동비(주유·충전비·소모품 정비비·통행료·세차비)로 구성됩니다.',
    detailedExplanation: [
      '차량을 구매할 때는 매월 나가는 할부금이나 기름값만 떠올리기 쉽지만, 연 1회 내는 자동차보험료(보통 월 6~15만 원 수준)와 자동차세(월 2~5만 원 수준)를 12개월로 나누어 월 예산에 반드시 반영해야 현실적인 유지비를 파악할 수 있습니다.',
      '타이어·엔진오일·브레이크 패드·와이퍼 등 소모품 교체 비용과 자동차 검사비도 월평균 3~5만 원 이상 예비비로 잡는 것이 안전합니다.',
      '전기차는 유류비와 자동차세(연 13만 원 수준)가 저렴한 반면 보험료와 타이어 교체 비용이 내연기관 대비 다소 높을 수 있습니다.',
    ],
    example: {
      title: '준중형 승용차(1,600cc) 월 1,000km 주행 유지비',
      condition: '연비 13km/L, 휘발유 1,680원, 보험 연 90만, 세금 연 29만, 주차·정비 월 10만',
      result: '주유비 12.9만 + 보험·세금 월 9.9만 + 주차·정비 10만 = 월 약 32.8만 원 (할부 제외)',
    },
    conditionsAndExceptions: [
      '차량 감가상각비(차량 가격 하락분)까지 포함하면 실제 총소유비용(TCO)은 현금 지출액보다 더 높아집니다.',
    ],
    relatedCalculatorPaths: ['/car-maintenance', '/fuel-cost', '/car-tax'],
    relatedGuidePath: '/guide/car',
    sources: [
      {institution: '한국에너지공단', title: '차량 연료소비율 및 연간 연료비 산정 안내', url: 'https://bpms.kemco.or.kr/'},
    ],
    referenceDate: '차량 고정비·변동비 월 환산 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '자동차 유지비에는 어떤 항목이 포함되나요? | 인포킷 FAQ',
    seoDescription: '자동차 월간 유지비를 구성하는 고정비(세금·보험·주차)와 변동비(유류비·정비·통행료) 항목과 계산 예시를 확인하세요.',
  },

  // 6. 생활·계산 (2)
  {
    id: 'faq-electricity-tiers',
    slug: 'electricity-progressive-rate',
    category: 'life',
    path: '/faq/life/electricity-progressive-rate',
    question: '주택용 전기요금 누진제 구간과 저압·고압 차이는 무엇인가요?',
    shortConclusion:
      '아파트 등 공동주택은 주로 단가가 낮은 "주택용 고압", 단독·다세대주택은 "주택용 저압"이 적용되며, 하계(7~8월)에는 냉방 부담 완화를 위해 1·2단계 누진 구간 상한이 각각 300kWh·450kWh로 넓어집니다.',
    detailedExplanation: [
      '평달(춘추계·동계) 누진 구간은 1단계 0~200kWh, 2단계 201~400kWh, 3단계 401kWh 이상이며, 하계(7~8월)는 1단계 0~300kWh, 2단계 301~450kWh, 3단계 451kWh 이상으로 완화됩니다.',
      '전기요금 합계에는 기본요금과 누진 전력량요금 외에 기후환경요금(9.0원/kWh), 연료비조정액(+5.0원/kWh), 부가가치세 10%, 그리고 2025년 7월부터 인하된 전력산업기반기금 2.7%가 반영됩니다.',
      '하계와 동계에 월 1,000kWh를 초과한 사용분에는 매우 높은 슈퍼유저 단가(저압 736.2원, 고압 601.3원)가 적용됩니다.',
    ],
    example: {
      title: '주택용 저압 월 350kWh 사용 시 춘추계 vs 하계',
      condition: '복지할인 없음, 기후 9원·연료비 +5원·기금 2.7% 반영',
      result: '춘추계 약 70,660원 / 하계(7~8월) 약 59,980원 (하계 누진 완화로 약 10,680원 절감)',
    },
    conditionsAndExceptions: [
      '일부 오래된 아파트나 소규모 공동주택은 한전과 세대별 직접 계약하는 "주택용 저압"이 적용될 수 있으므로 관리사무소 고지서나 한전:ON에서 계약종별을 확인하세요.',
      '실제 아파트 관리비 청구서에는 공동전기료 및 TV수신료(2,500원)가 합산될 수 있습니다.',
    ],
    relatedCalculatorPaths: ['/electricity-bill'],
    relatedGuidePath: '/guide/life',
    sources: [
      {institution: '한국전력공사 (KEPCO)', title: '주택용 전력(저압·고압) 기본요금 및 누진 요금표', url: 'https://home.kepco.co.kr/'},
    ],
    referenceDate: '2026년 KEPCO 주택용 요금표 · 전력기금 2.7% 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '주택용 전기요금 누진제 구간과 저압·고압 차이 | 인포킷 FAQ',
    seoDescription: '주택용 저압과 고압 전기요금 단가 차이, 하계(7~8월) 누진 완화 구간, 전력기금 2.7% 적용 방식을 안내합니다.',
  },
  {
    id: 'faq-business-days',
    slug: 'business-days-holidays',
    category: 'life',
    path: '/faq/life/business-days-holidays',
    question: '영업일 계산 시 주말과 대체공휴일·근로자의 날은 어떻게 반영되나요?',
    shortConclusion:
      '영업일은 전체 일수에서 주말(토·일)과 평일에 해당하는 법정공휴일·대체공휴일을 제외하여 세며, 근로자의 날(5월 1일)은 관공서 공휴일은 아니지만 민간 기업 휴무 여부에 따라 선택적으로 제외합니다.',
    detailedExplanation: [
      '공휴일이 토요일이나 일요일과 겹치면 주말 제외에서 이미 빠지기 때문에 중복 차감되지 않으며, 그 대신 지정된 평일 대체공휴일이 영업일에서 제외됩니다.',
      '계약이나 관공서 민원에서 "N영업일 이내"를 계산할 때는 접수 당일을 빼고 다음 날부터 1영업일로 세는 초일 불산입 원칙이 일반적입니다.',
      '2026년 기준 설·추석 연휴, 3·1절 대체공휴일(3/2), 부처님오신날 대체공휴일(5/25), 지방선거일(6/3), 제헌절(7/17), 광복절 대체공휴일(8/17), 개천절 대체공휴일(10/5) 등이 평일 공휴일로 반영됩니다.',
    ],
    example: {
      title: '2026년 7월 15일(수)로부터 5영업일 후 날짜 계산',
      condition: '7월 17일(금) 제헌절 + 주말(7/18~19) 포함 구간',
      result: '7/16(1), 7/20(2), 7/21(3), 7/22(4), 7/23(5) → 2026년 7월 23일 (목)',
    },
    conditionsAndExceptions: [
      '은행·관공서·주식시장은 근로자의 날(5월 1일)에도 정상 영업하거나 별도 휴장 규정을 따르므로 용도에 맞게 근로자의 날 체크박스를 선택해야 합니다.',
      '기업 자체 창립기념일이나 임시 지정 휴무일은 추가 휴무일 칸에 직접 입력해 반영할 수 있습니다.',
    ],
    relatedCalculatorPaths: ['/business-days', '/date-calculator'],
    relatedGuidePath: '/guide/life',
    sources: [
      {institution: '국가법령정보센터', title: '관공서의 공휴일에 관한 규정·공휴일에 관한 법률', url: 'https://www.law.go.kr/'},
    ],
    referenceDate: '2025~2026년 대한민국 법정공휴일·대체공휴일 기준',
    lastUpdated: '2026-12-19',
    seoTitle: '영업일 계산 시 주말·대체공휴일·근로자의 날 반영 기준 | 인포킷 FAQ',
    seoDescription: '주말·법정공휴일·대체공휴일 중복 차감 방지 규칙과 5월 1일 근로자의 날 영업일 포함 여부를 확인하세요.',
  },
];

export function getFaqCategoryById(id: GuideCategoryId): FaqCategoryMeta {
  return FAQ_CATEGORIES.find((c) => c.id === id) ?? FAQ_CATEGORIES[0];
}

export function getFaqItemsByCategory(id: GuideCategoryId): FaqItem[] {
  return FAQ_ITEMS.filter((item) => item.category === id);
}

export function getFaqByPath(path: string): FaqItem | undefined {
  return FAQ_ITEMS.find((item) => item.path === path);
}
