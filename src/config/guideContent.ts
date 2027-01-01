import type {CategoryId} from './catalog';

export type GuideCategoryId = 'salary' | 'tax' | 'finance' | 'real-estate' | 'car' | 'life';

export interface GuideSubSection {
  id: string;
  title: string;
  keyPoint: string;
  details: string[];
  exampleText: string;
  cautionText: string;
  relatedCalculatorPaths: string[];
  relatedFaqPaths: string[];
}

export interface GuideSource {
  institution: string;
  title: string;
  url: string;
}

export interface GuideCategoryMeta {
  id: GuideCategoryId;
  path: string;
  linkedCategoryId: Exclude<CategoryId, 'all' | 'info-docs'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  referenceDate: string;
  lastUpdated: string;
  sections: GuideSubSection[];
  sources: GuideSource[];
}

export const GUIDE_HUB_SEO = {
  path: '/guide',
  title: '생활정보 가이드 허브 – 급여·세금·금융·부동산·자동차·생활 기준 | 인포킷',
  description:
    '2027년 최저임금, 통상임금·주휴수당, 4대보험·프리랜서 3.3%, 스트레스 DSR·상환방식, 부동산 취득세·중개보수, 자동차세 연납, 전기요금 누진제 등 핵심 기준을 한눈에 정리했습니다.',
  lastUpdated: '2026-12-19',
};

export const GUIDE_CATEGORIES: GuideCategoryMeta[] = [
  {
    id: 'salary',
    path: '/guide/salary',
    linkedCategoryId: 'salary-labor',
    categoryLabel: '급여·노동',
    title: '급여·노동 생활정보 가이드',
    subtitle: '2027년 최저임금·주휴수당·통상임금·연차수당·퇴직금·해고예고수당 핵심 기준',
    summary:
      '근로계약서 작성부터 퇴사 정산까지 자주 마주치는 임금·수당 제도의 법적 요건, 계산 공식, 2024년 대법원 통상임금 판결 변화와 실제 계산 시 주의사항을 정리했습니다.',
    seoTitle: '급여·노동 가이드 – 최저임금·주휴수당·통상임금·연차·퇴직금·해고예고 | 인포킷',
    seoDescription:
      '2027년 최저임금(시급 10,700원 · 월 2,236,300원), 주휴수당 주 15시간 요건, 통상임금(2024년 대법원 전원합의체 반영), 연차수당, 퇴직금, 해고예고수당 기준을 안내합니다.',
    referenceDate: '근로기준법·최저임금법(고용노동부 고시 제2026-60호)·근로자퇴직급여 보장법 기준 (2027-01-01 확인)',
    lastUpdated: '2027-01-01',
    sections: [
      {
        id: 'minimum-wage',
        title: '1. 최저임금 기준과 월 환산액 (2027년 10,700원)',
        keyPoint:
          '2027년 법정 최저시급은 10,700원(전년 2026년 10,320원 대비 3.7% 인상), 일급(8시간)은 85,600원이며 주 40시간·유급주휴 8시간(월 209시간) 기준 월 환산액은 2,236,300원입니다. (적용 기간: 2027-01-01~2027-12-31, 고용노동부 고시 제2026-60호)',
        details: [
          '최저임금은 근로자 1인 이상을 고용한 모든 사업장에 적용되며(친족만 사용·가사사용인 제외), 고용 형태(정규직·계약직·아르바이트)와 무관하게 지켜져야 합니다.',
          '2024년부터 매월 1회 이상 정기적으로 지급되는 상여금과 현금성 복리후생비(식대·교통비 등)는 전액 최저임금 산입범위에 포함됩니다.',
          '연장·야간·휴일근로 가산수당, 연차미사용수당, 비정기 성과급은 최저임금 비교 대상 임금에서 제외해야 합니다.',
        ],
        exampleText:
          '월 기본급 195만 원 + 매월 정기 식대 20만 원 + 정기상여 10만 원(합계 225만 원)을 주 40시간(209시간) 기준으로 나누면 환산 시급은 10,766원으로 2027년 최저임금(10,700원)을 충족합니다.',
        cautionText:
          '수습 3개월 이내이고 1년 이상 근로계약을 맺은 경우(단순노무직종 제외)에만 최저임금의 90% 감액 적용이 가능합니다.',
        relatedCalculatorPaths: ['/minimum-wage', '/hourly-wage'],
        relatedFaqPaths: ['/faq/salary/weekly-allowance-15-hours'],
      },
      {
        id: 'weekly-allowance',
        title: '2. 주휴수당 발생 조건과 비례 계산법',
        keyPoint:
          '4주 평균 1주 소정근로시간이 15시간 이상이고, 해당 주의 소정근로일을 개근하면 유급 주휴수당이 발생합니다.',
        details: [
          '주 40시간 이상 근무 시 주휴시간은 1일 법정 기준인 8시간으로 고정되며, 주 15~40시간 미만 단시간 근로자는 (주 소정근로시간 ÷ 40) × 8시간 비율로 산정합니다.',
          '지각이나 조퇴는 결근이 아니므로 주휴수당 발생 요건을 해치지 않습니다. 반대로 소정근로일에 1일이라도 결근하면 해당 주의 주휴수당은 발생하지 않을 수 있습니다.',
        ],
        exampleText:
          '시급 10,700원으로 주 20시간 근무 후 개근했다면 주휴시간은 (20 ÷ 40) × 8 = 4시간이며, 주휴수당은 4시간 × 10,700원 = 42,800원입니다.',
        cautionText:
          '월급제(예: 209시간 기준)는 월급 안에 주휴시간이 이미 포함되어 있는 경우가 대부분이므로 근로계약서를 먼저 확인하세요.',
        relatedCalculatorPaths: ['/weekly-allowance', '/hourly-wage'],
        relatedFaqPaths: ['/faq/salary/weekly-allowance-15-hours'],
      },
      {
        id: 'ordinary-wage',
        title: '3. 통상임금 판단 기준 (2024.12.19 대법원 전원합의체 반영)',
        keyPoint:
          '대법원 전원합의체 판결(2023다302838)에 따라 통상임금 요건에서 "고정성"이 폐기되고, 재직조건·근무일수 조건부 정기상여금도 소정근로 대가성이 있으면 통상임금에 포함됩니다.',
        details: [
          '통상임금은 연장·야간·휴일근로수당, 연차미사용수당, 해고예고수당을 계산하는 법정 기준임금입니다.',
          '기존에는 지급일 기준 재직자만 지급하거나 일정 출근일수를 채워야 주는 상여금이 제외되었으나, 판례 변경으로 소정근로를 온전하게 제공하면 정기적·일률적으로 지급되는 임금은 통상임금으로 인정됩니다.',
          '단, 개인·부서 실적에 따라 달라지는 변동 성과급이나 실비변상 금품은 여전히 통상임금에서 제외됩니다.',
        ],
        exampleText:
          '월 기본급 260만 원 + 직책수당 20만 원 + 재직조건부 정기상여금(연 360만 원 ÷ 12 = 월 30만 원)이면 월 통상임금은 310만 원, 209시간 기준 통상시급은 14,833원이 됩니다.',
        cautionText:
          '연장수당은 근로기준법상 통상임금 기준이나, 퇴직금은 3개월 평균임금과 통상임금을 비교해 더 큰 금액을 적용합니다.',
        relatedCalculatorPaths: ['/ordinary-wage', '/overtime-pay'],
        relatedFaqPaths: ['/faq/salary/ordinary-wage-vs-average-wage'],
      },
      {
        id: 'annual-leave',
        title: '4. 연차유급휴가 발생 일수와 미사용 연차수당',
        keyPoint:
          '상시 5인 이상·주 15시간 이상 근로자는 1년 미만 월 1일(최대 11일), 1년 이상·80% 이상 출근 시 15일(3년 차부터 2년마다 +1일, 최대 25일)이 발생합니다.',
        details: [
          '사용하지 못하고 청구권이 소멸하거나 퇴직으로 사용할 수 없게 된 연차는 1일 통상임금 × 미사용 일수로 정산합니다.',
          '사용자가 근로기준법 제61조 연차 사용촉진 절차를 적법하게 모두 진행한 경우 미사용 연차수당 보상 의무가 면제될 수 있습니다.',
        ],
        exampleText:
          '만 3년 근속(발생 연차 16일) 근로자가 10일을 사용하고 6일이 남았으며 1일 통상임금이 12만 원이라면 예상 미사용 연차수당은 72만 원입니다.',
        cautionText:
          '상시근로자 5인 미만 사업장과 4주 평균 주 15시간 미만 초단시간 근로자는 법정 연차휴가 대상에서 제외됩니다.',
        relatedCalculatorPaths: ['/annual-leave', '/ordinary-wage'],
        relatedFaqPaths: ['/faq/salary/annual-leave-calculation'],
      },
      {
        id: 'severance-and-dismissal',
        title: '5. 퇴직금과 해고예고수당 기준',
        keyPoint:
          '퇴직금은 1년 이상·주 15시간 이상 계속근로 시 1년당 30일분 평균임금 이상을 지급하며, 해고예고수당은 30일 전 예고 없이 해고 시 30일분 이상의 통상임금을 지급합니다.',
        details: [
          '퇴직금 산정 시 1일 평균임금(퇴직 전 3개월 임금 총액 ÷ 그 기간 총 일수)이 1일 통상임금보다 낮으면 근로자에게 유리한 1일 통상임금을 적용합니다.',
          '해고예고수당은 5인 미만 사업장에도 적용되지만, 계속근로기간이 3개월 미만인 경우·천재사변·근로자의 중대한 귀책사유가 있는 경우는 예고 의무 예외에 해당합니다.',
        ],
        exampleText:
          '계속근로 730일(2년)이면서 1일 기준임금이 11만 원인 경우 예상 퇴직금은 110,000 × 30 × (730 ÷ 365) = 660만 원입니다.',
        cautionText:
          '권고사직(합의해지)이나 자발적 퇴사는 해고가 아니므로 원칙적으로 해고예고수당이 발생하지 않습니다.',
        relatedCalculatorPaths: ['/severance-pay', '/dismissal-allowance'],
        relatedFaqPaths: [
          '/faq/salary/severance-less-than-1-year',
          '/faq/salary/dismissal-notice-30-days',
        ],
      },
    ],
    sources: [
      {
        institution: '고용노동부',
        title: '근로기준법 주요 임금·휴일·퇴직급여 제도 안내',
        url: 'https://www.moel.go.kr/',
      },
      {
        institution: '최저임금위원회',
        title: '연도별 최저임금 고시 및 산입범위 안내',
        url: 'https://www.minimumwage.go.kr/',
      },
      {
        institution: '국가법령정보센터',
        title: '근로기준법·근로자퇴직급여 보장법',
        url: 'https://www.law.go.kr/',
      },
    ],
  },
  {
    id: 'tax',
    path: '/guide/tax',
    linkedCategoryId: 'tax-insurance',
    categoryLabel: '세금·보험',
    title: '세금·보험 생활정보 가이드',
    subtitle: '4대보험 가입 기준·프리랜서 3.3%·세전 세후 급여·부가가치세·종합소득세',
    summary:
      '직장인 급여명세서 공제 항목부터 프리랜서 원천징수, 간이사업자·일반사업자의 부가가치세와 5월 종합소득세 신고 구조를 알기 쉽게 정리했습니다.',
    seoTitle: '세금·보험 가이드 – 4대보험·프리랜서 3.3%·세전 세후·부가세·종소세 | 인포킷',
    seoDescription:
      '2027년 4대보험 요율과 가입 기준, 프리랜서 3.3% 원천징수 환급·추납 구조, 비과세 식대 20만 원, 부가가치세 및 종합소득세 신고 개요를 확인하세요.',
    referenceDate: '국세청·국민연금공단·국민건강보험공단·고용노동부 기준 (2027-01-01 확인)',
    lastUpdated: '2026-12-19',
    sections: [
      {
        id: 'social-insurance-rules',
        title: '1. 4대보험 가입 기준과 근로자·사업주 부담 구조',
        keyPoint:
          '주 15시간(월 60시간) 이상 근로자가 가입 대상이며, 비과세 급여(식대 월 20만 원 등)를 제외한 과세소득을 기준으로 보험료를 산정합니다.',
        details: [
          '국민연금과 건강보험(장기요양보험 포함), 고용보험(실업급여)은 근로자와 사업주가 절반씩(또는 법정 비율로) 나누어 부담합니다.',
          '2027년 국민연금 보험료율은 총 10.0%(근로자 5.0%, 사업주 5.0%)가 적용되며, 건강보험료율은 7.19%(근로자 3.595%) 동결, 장기요양보험료는 건강보험료의 13.90%, 고용보험(실업급여)은 근로자·사업주 각 1.0%가 반영됩니다.',
          '산재보험은 전액 사업주 부담이며 업종별 요율이 다르게 적용됩니다.',
        ],
        exampleText:
          '월급 300만 원(비과세 식대 20만 원 포함 → 보수월액 280만 원)이면 비과세를 뺀 280만 원 기준으로 4대보험이 공제되어 세후 실수령액이 유리해집니다.',
        cautionText:
          '단시간 근로자(월 60시간 미만)라도 3개월 이상 계속 근무하거나 생업 목적 등 예외 조건에서는 고용보험 가입 대상이 될 수 있습니다.',
        relatedCalculatorPaths: ['/social-insurance', '/salary-after-tax'],
        relatedFaqPaths: [
          '/faq/tax/social-insurance-part-time',
          '/faq/tax/tax-free-meal-allowance',
        ],
      },
      {
        id: 'freelancer-33',
        title: '2. 프리랜서 3.3% 원천징수 구조와 5월 종합소득세',
        keyPoint:
          '3.3%는 인적용역 사업소득에 대한 임시 예납 성격의 세금(국세 3% + 지방소득세 0.3%)이며, 다음 해 5월 종합소득세 신고로 최종 정산됩니다.',
        details: [
          '소득을 지급하는 업체가 대금 지급 시 3.3%를 먼저 떼어 국세청·지자체에 납부하고 나머지 96.7%를 지급합니다.',
          '단순경비율 대상자나 소득 규모가 작아 실제 산출세액이 기납부세액(3.3%)보다 적으면 환급받고, 다른 근로소득과 합산되어 높은 세율 구간에 해당하면 차액을 추가 납부합니다.',
        ],
        exampleText:
          '강의료·외주 대금 100만 원을 청구하면 33,000원(소득세 3만 + 지방소득세 3천)을 공제한 967,000원을 실수령합니다.',
        cautionText:
          '매월 고정 수입이 발생하거나 회사와 겸업(투잡) 중이라면 연간 소득 합산에 따른 건강보험 피부양자 박탈·추가 건보료 부과 여부도 함께 점검하세요.',
        relatedCalculatorPaths: ['/freelancer-tax', '/income-tax'],
        relatedFaqPaths: ['/faq/tax/freelancer-3-3-tax-refund'],
      },
      {
        id: 'salary-after-tax-structure',
        title: '3. 세전·세후 급여 구조와 비과세 항목 효과',
        keyPoint:
          '세후 실수령액은 세전 월급에서 4대보험료와 근로소득세·지방소득세(간이세액표, 부양가족·자녀 수 반영)를 뺀 금액입니다.',
        details: [
          '매월 급여에서 비과세 식대(월 20만 원 한도), 본인 명의 차량 자가운전보조금(월 20만 원 한도), 육아수당 등 법정 비과세 항목은 소득세와 4대보험 과세표준에서 제외됩니다.',
          '매월 떼는 소득세는 간이세액표 기준 원천징수액(80%·100%·120% 선택 가능)이며, 연말정산에서 최종 결정세액과 비교해 환급·추가징수됩니다.',
        ],
        exampleText:
          '동일한 월급 350만 원이라도 전액 과세일 때보다 비과세 식대 20만 원이 분리되어 있으면 4대보험과 소득세 공제액이 매월 2~3만 원대 줄어들 수 있습니다.',
        cautionText:
          '연봉 협상 시에는 퇴직금 별도 여부와 식대 포함 여부를 명확히 확인해야 실수령액을 정확히 비교할 수 있습니다.',
        relatedCalculatorPaths: ['/salary-after-tax', '/social-insurance'],
        relatedFaqPaths: ['/faq/tax/tax-free-meal-allowance'],
      },
      {
        id: 'vat-and-income-tax',
        title: '4. 부가가치세 기초 및 종합소득세 신고 개요',
        keyPoint:
          '일반과세자의 부가가치세율은 10%(합계액 = 공급가액 × 1.1)이며, 종합소득세는 연간 종합소득에서 필요경비·각종 공제를 뺀 과세표준에 6%~45% 누진세율을 적용합니다.',
        details: [
          '부가가치세 포함 금액에서 공급가액과 부가세를 역산할 때는 합계금액을 1.1로 나누어 공급가액을 구하고 차액을 부가세로 산정합니다.',
          '개인사업자·프리랜서는 매년 5월(성실신고대상자는 6월)에 직전 연도 귀속 종합소득세를 홈택스·위택스로 신고·납부하며, 산출된 소득세의 10%가 지방소득세로 부과됩니다.',
        ],
        exampleText:
          '부가세 포함 견적이 1,100,000원이라면 공급가액은 1,100,000 ÷ 1.1 = 1,000,000원, 부가세는 100,000원입니다.',
        cautionText:
          '간이과세자는 업종별 부가가치율(15%~40%)이 적용되어 일반과세자 10% 구조와 세액 산정이 다릅니다.',
        relatedCalculatorPaths: ['/vat-calculator', '/income-tax'],
        relatedFaqPaths: ['/faq/tax/vat-inclusive-vs-exclusive'],
      },
    ],
    sources: [
      {
        institution: '국세청 홈택스',
        title: '근로소득 간이세액표·부가가치세·종합소득세 안내',
        url: 'https://www.nts.go.kr/',
      },
      {
        institution: '국민건강보험공단',
        title: '4대 사회보험료 요율 및 산정 기준 안내',
        url: 'https://www.nhis.or.kr/',
      },
      {
        institution: '국민연금공단',
        title: '국민연금 기준소득월액 및 요율 안내',
        url: 'https://www.nps.or.kr/',
      },
    ],
  },
  {
    id: 'finance',
    path: '/guide/finance',
    linkedCategoryId: 'finance-loan',
    categoryLabel: '금융·대출',
    title: '금융·대출 생활정보 가이드',
    subtitle: '원리금균등·원금균등·만기일시, 3단계 스트레스 DSR, 예적금 단리·복리 세금',
    summary:
      '대출 상환방식에 따른 이자 총액 차이부터 2026년 3단계 스트레스 DSR 한도 규제 원리, 예·적금 세후 이자 계산 시 과세 구분까지 핵심만 정리했습니다.',
    seoTitle: '금융·대출 가이드 – 상환방식 비교·스트레스 DSR·예적금 복리 | 인포킷',
    seoDescription:
      '원리금균등·원금균등·만기일시상환 차이, DSR 및 3단계 스트레스 DSR 한도 계산 원리, 예금·적금 단리·월복리 및 비과세·세금우대 기준을 확인하세요.',
    referenceDate: '금융위원회 스트레스 DSR 시행 기준 및 은행연합회 기준 (2026-12-19 확인)',
    lastUpdated: '2026-12-19',
    sections: [
      {
        id: 'loan-repayment-methods',
        title: '1. 대출 상환방식 3종 비교 (원리금균등 vs 원금균등 vs 만기일시)',
        keyPoint:
          '총 이자가 가장 적은 방식은 원금균등상환이며, 매달 납입금이 일정해 가계 자금 계획을 세우기 쉬운 방식은 원리금균등상환입니다.',
        details: [
          '원금균등상환은 매월 갚는 원금이 동일해 첫 달 납입액이 가장 크지만, 원금이 빠르게 줄어 총 이자 부담이 가장 적습니다.',
          '원리금균등상환은 원금과 이자의 합계가 만기까지 매달 동일하게 유지되어(초반 이자 비중 큼, 후반 원금 비중 큼) 월 고정 지출 관리에 유리합니다.',
          '만기일시상환은 매월 이자만 내고 만기에 원금을 한 번에 상환하므로 월 부담은 가장 적지만 총 이자가 가장 많습니다.',
        ],
        exampleText:
          '1억 원을 연 4.5%로 10년(120개월) 상환 시 원금균등 총 이자는 약 2,269만 원, 원리금균등은 약 2,437만 원, 만기일시는 4,500만 원 수준입니다.',
        cautionText:
          '거치기간(이자만 내는 기간)을 설정하면 초기 월 부담은 줄지만 거치기간만큼 원금 상환이 미뤄져 총 이자가 크게 늘어납니다.',
        relatedCalculatorPaths: ['/loan-interest', '/loan-comparison'],
        relatedFaqPaths: ['/faq/finance/equal-principal-vs-equal-payment'],
      },
      {
        id: 'dsr-and-stress-dsr',
        title: '2. DSR과 2026년 3단계 스트레스 DSR 원리',
        keyPoint:
          'DSR은 차주의 연간 소득 대비 모든 대출의 연간 원리금 상환액 비율이며(1금융권 원칙 40%, 2금융권 50%), 스트레스 DSR은 미래 금리 상승 위험을 가정해 가산금리를 더해 한도를 계산합니다.',
        details: [
          '기존 보유 중인 주택담보대출·신용대출·자동차 할부·카드론 등의 연간 원리금에 신규 대출 연간 원리금을 모두 더해 연 소득으로 나눕니다.',
          '3단계 스트레스 DSR에서는 은행권·2금융권의 주담대와 신용대출(1억 초과) 등에 스트레스 가산금리가 반영되므로 실제 대출 금리보다 높은 금리로 DSR을 심사받아 가능 한도가 줄어듭니다.',
        ],
        exampleText:
          '연 소득 6,000만 원인 경우 1금융권 DSR 40% 기준 연간 총 원리금 상환 가능 한도는 2,400만 원(월 평균 200만 원)입니다.',
        cautionText:
          '전세자금대출(일부 유주택자 등 예외 제외), 중도금·이주비 대출, 서민금융상품 등은 DSR 산정 대상에서 제외되거나 별도 기준이 적용될 수 있습니다.',
        relatedCalculatorPaths: ['/dsr-calculator', '/mortgage-calculator'],
        relatedFaqPaths: ['/faq/finance/what-is-dsr', '/faq/finance/stress-dsr-meaning'],
      },
      {
        id: 'deposit-interest-and-tax',
        title: '3. 예적금 단리·복리 차이와 이자소득세 (15.4% vs 세금우대)',
        keyPoint:
          '일반 예·적금은 원금에만 이자가 붙는 단리 상품이 많으며, 일반과세 시 이자의 15.4%(소득세 14% + 지방소득세 1.4%)를 원천징수합니다.',
        details: [
          '월복리는 매월 발생한 이자를 원금에 합산해 다음 달 이자를 계산하므로 같은 금리·기간에서 단리보다 세전 이자가 소폭 높습니다(다만 적금은 납입 기간이 짧아 체감 차이가 작을 수 있음).',
          '새마을금고·신협·농협·수협 등 상호금융권 조합원 예탁금 저율과세(농어촌특별세 1.4%, 한도 내)나 비과세종합저축 요건을 활용하면 세후 수령액을 높일 수 있습니다.',
        ],
        exampleText:
          '월 100만 원씩 12개월간 연 3.5% 단리 적금에 납입하면 세전 이자는 227,500원, 15.4% 세금 35,030원을 뺀 세후 수령액은 12,192,470원입니다.',
        cautionText:
          '조기 해지 시 약정 금리가 아닌 중도해지이율이 적용되며, 세금우대 한도는 전 금융권 합산으로 관리됩니다.',
        relatedCalculatorPaths: ['/deposit-interest', '/card-installment'],
        relatedFaqPaths: ['/faq/finance/compound-vs-simple-interest'],
      },
    ],
    sources: [
      {
        institution: '금융위원회',
        title: '스트레스 DSR 단계별 시행 방안 및 가계부채 관리 기준',
        url: 'https://www.fsc.go.kr/',
      },
      {
        institution: '금융감독원',
        title: '금융소비자정보포털 파인(FINE) 대출·예적금 비교 안내',
        url: 'https://fine.fss.or.kr/',
      },
    ],
  },
  {
    id: 'real-estate',
    path: '/guide/real-estate',
    linkedCategoryId: 'real-estate',
    categoryLabel: '부동산',
    title: '부동산 생활정보 가이드',
    subtitle: '주택담보대출 LTV · 전세 vs 월세 · 중개보수 상한 · 취득세 · 전용면적·평수',
    summary:
      '내 집 마련과 전월세 계약 시 반드시 확인해야 하는 주택담보대출(LTV) 규제, 전월세 자금 기회비용 비교, 법정 중개보수 요율, 생애최초 취득세 감면, 전용면적 84㎡의 의미를 정리했습니다.',
    seoTitle: '부동산 가이드 – 주담대 LTV·전월세 비교·중개보수·취득세·평수 환산 | 인포킷',
    seoDescription:
      '주택담보대출 LTV 한도, 전세자금대출과 월세 기회비용 비교, 부동산 중개보수 요율, 주택 취득세율 및 생애최초 감면, 전용면적과 평수 차이를 안내합니다.',
    referenceDate: '지방세법·공인중개사법·국토교통부 실거래 기준 (2026-12-19 확인)',
    lastUpdated: '2026-12-19',
    sections: [
      {
        id: 'mortgage-and-jeonse',
        title: '1. 주택담보대출(LTV)과 전세 vs 월세 비교 기준',
        keyPoint:
          '주택담보대출 한도는 담보가치 비율(LTV)뿐 아니라 DSR과 소액임차보증금(방공제)을 함께 통과해야 하며, 전세와 월세 비교에는 자기자본 예금 기회비용까지 포함해야 정확합니다.',
        details: [
          '생애최초 주택구입자는 규제지역 여부와 무관하게 LTV 80%(최대 6억 원 한도 등 조건 확인 필요)가 적용되며, 일반 무주택·1주택 처분 조건부는 지역에 따라 50%~70%가 적용됩니다.',
          '전세가 월세보다 항상 유리한 것은 아니며, 보증금 대출이자 + 내 현금의 세후 예금 이자(기회비용) + 관리비 차이를 월세 보증금 기회비용 + 월세 합계와 견주어 손익분기 금리를 계산해야 합니다.',
        ],
        exampleText:
          '전세 3억 원(대출 2억 원 연 4.0% + 내 돈 1억 원 예금 연 3.0% 가정)의 월 실질 비용은 약 91.7만 원으로, 보증금 5천만 원에 월세 80만 원(총 약 92.5만 원)과 비슷한 수준입니다.',
        cautionText:
          '전세 계약 전에는 등기부등본 근저당권, 전세보증금 반환보증 가입 가능 여부, 임대인 세금 체납 여부를 반드시 점검하세요.',
        relatedCalculatorPaths: ['/mortgage-calculator', '/jeonse-loan', '/jeonse-vs-rent'],
        relatedFaqPaths: ['/faq/real-estate/jeonse-vs-monthly-rent'],
      },
      {
        id: 'brokerage-and-acquisition-tax',
        title: '2. 부동산 중개보수(복비)와 취득세·생애최초 감면',
        keyPoint:
          '중개보수는 거래금액 구간별 법정 "상한 요율" 이내에서 공인중개사와 협의해 정하며, 1주택자 주택 취득세는 6억~9억 원 구간에서 1%~3% 비례세율이 적용됩니다.',
        details: [
          '월세 거래금액 환산은 원칙적으로 [보증금 + (월세 × 100)]이지만, 합산 금액이 5,000만 원 미만일 때는 [보증금 + (월세 × 70)] 특례가 적용됩니다.',
          '생애최초로 12억 원 이하 주택을 취득하는 경우 취득세 200만 원 한도 감면 혜택이 있으며(요건 충족 시), 다주택 조정대상지역 취득 시에는 8%·12% 중과세율이 적용될 수 있습니다.',
          '취득세 외에 지방교육세(취득세의 10~20% 수준)와 85㎡ 초과 시 농어촌특별세(0.2%)가 추가됩니다.',
        ],
        exampleText:
          '6억 원 이하 무주택 1주택 매수 시 취득세 1%(600만 원) + 지방교육세 0.1%(60만 원)가 기본 세액이며, 생애최초 요건 충족 시 최대 200만 원 감면 가능합니다.',
        cautionText:
          '개업공인중개사가 일반과세자인 경우 중개보수에 부가가치세 10%가 별도로 청구됩니다(간이과세자는 세율 구조 상이).',
        relatedCalculatorPaths: ['/real-estate-fee', '/acquisition-tax'],
        relatedFaqPaths: [
          '/faq/real-estate/real-estate-brokerage-fee',
          '/faq/real-estate/acquisition-tax-rate',
          '/faq/real-estate/first-time-buyer-tax-exemption',
        ],
      },
      {
        id: 'area-sqm-pyeong',
        title: '3. 전용면적·공급면적과 평수(㎡↔평) 환산 기준',
        keyPoint:
          '법정 계량단위 기준 1평은 400 ÷ 121 ㎡(약 3.305785㎡)이며, 아파트 "34평형"으로 불리는 국민평형은 전용면적 84㎡(약 25.4평)에 주거공용면적을 합산한 공급면적 약 112㎡ 기준입니다.',
        details: [
          '전용면적은 현관문 안쪽 방·거실·주방·화장실 등 실제 세대가 독점 사용하는 면적(발코니 서비스면적 제외)입니다.',
          '분양·매매 광고에서 관행적으로 부르는 "24평·34평"은 계단·복도·엘리베이터 면적이 포함된 공급면적 기준인 경우가 많으므로 전용면적 59㎡·84㎡를 정확히 구분해 비교해야 합니다.',
        ],
        exampleText:
          '전용 84㎡는 약 25.41평, 전용 59㎡는 약 17.85평이며, 주택 취득세 농어촌특별세 면제 기준인 "국민주택규모"는 전용면적 85㎡ 이하입니다.',
        cautionText:
          '계약서나 건축물대장에는 법정 단위인 제곱미터(㎡)만 공식 효력을 가집니다.',
        relatedCalculatorPaths: ['/area-converter', '/unit-converter'],
        relatedFaqPaths: ['/faq/real-estate/exclusive-area-vs-pyeong'],
      },
    ],
    sources: [
      {
        institution: '국토교통부',
        title: '주택 중개보수 개편 요율표 및 임대차 정보 안내',
        url: 'https://www.molit.go.kr/',
      },
      {
        institution: '위택스 (행정안전부)',
        title: '지방세(취득세·지방교육세·생애최초 감면) 신고 안내',
        url: 'https://www.wetax.go.kr/',
      },
    ],
  },
  {
    id: 'car',
    path: '/guide/car',
    linkedCategoryId: 'automotive',
    categoryLabel: '자동차',
    title: '자동차 생활정보 가이드',
    subtitle: '자동차 취득세 감면 · 자동차세 연납 할인 · 할부/리스/장기렌트 비교 · 월 유지비',
    summary:
      '차량 구매 시 취득세와 감면 혜택(경차·전기차·다자녀), 매년 1월·3월·6월·9월 신청 가능한 자동차세 연납 할인, 구매 방식별 장단점, 월간 총 유지비 계산 기준을 정리했습니다.',
    seoTitle: '자동차 가이드 – 취등록세 감면·자동차세 연납·할부 리스 렌트·유지비 | 인포킷',
    seoDescription:
      '신차·중고차 취득세 및 경차·전기차·다자녀 감면, 자동차세 배기량 기준과 연납 5% 공제, 현금·할부·리스·장기렌트 비교, 월 유지비 구성을 확인하세요.',
    referenceDate: '지방세특례제한법·지방세법 자동차세 기준 (2026-12-19 확인)',
    lastUpdated: '2026-12-19',
    sections: [
      {
        id: 'car-acquisition-tax-guide',
        title: '1. 자동차 취득세율과 경차·전기차·다자녀 감면 기준',
        keyPoint:
          '비영업용 일반 승용차 취득세율은 공급가액(차량가 ÷ 1.1) 기준 7%, 경차는 4%, 화물·승합은 5%이며 지방세 감면은 중복 없이 유리한 한 가지만 선택 적용됩니다.',
        details: [
          '취득세 과세표준은 부가가치세를 제외한 공급가액이며, 경차(75만 원 한도 면제), 전기차(140만 원 한도), 다자녀 가구(18세 미만 자녀 2명 이상 · 2자녀 최대 70만 원, 3자녀 이상 100% 또는 한도 내 감면) 혜택이 운영됩니다.',
          '중고차는 매매계약서 금액과 지자체 시가표준액 중 높은 금액에 동일한 차종별 세율(승용 7%)을 적용합니다.',
        ],
        exampleText:
          '차량 가격 3,300만 원(공급가액 3,000만 원) 비영업용 승용차의 기본 취득세는 210만 원이며, 전기차 감면(140만 원) 적용 시 70만 원 수준으로 줄어듭니다.',
        cautionText:
          '하이브리드 취득세 감면 등 일몰 기한이 정해진 특례는 연도별 지방세특례제한법 개정 여부에 따라 종료·축소될 수 있습니다.',
        relatedCalculatorPaths: ['/car-acquisition-tax', '/car-loan'],
        relatedFaqPaths: ['/faq/car/car-acquisition-tax-rate'],
      },
      {
        id: 'car-tax-annual',
        title: '2. 자동차세 배기량 기준과 연납 할인 (5% 공제)',
        keyPoint:
          '비영업용 승용차는 배기량(cc)당 세액(1,000cc 이하 80원, 1,600cc 이하 140원, 1,600cc 초과 200원)에 지방교육세 30%를 더하며, 전기차는 정액 10만 원(+교육세 3만)이 부과됩니다.',
        details: [
          '최초 등록 후 3년 차부터 매년 5%씩 경감되어 12년 이상 시 최대 50%까지 자동차세가 줄어듭니다.',
          '매년 1월에 1년 치를 미리 한꺼번에 납부(연납)하면 1월분을 제외한 나머지 11개월분에 대해 공제율 5%(연환산 약 4.58%)를 할인받을 수 있으며, 3월·6월·9월 연납도 남은 기간에 비례해 할인됩니다.',
        ],
        exampleText:
          '신차 1,998cc 승용차의 연간 세액(지방교육세 포함)은 519,480원이며, 1월 연납 신청 시 약 23,800원이 공제되어 약 495,670원만 납부합니다.',
        cautionText:
          '연납 후 연도 중에 차량을 매도하거나 폐차하더라도 남은 일수만큼 일할 계산해 환급받을 수 있습니다.',
        relatedCalculatorPaths: ['/car-tax', '/car-maintenance'],
        relatedFaqPaths: ['/faq/car/car-tax-annual-payment-discount'],
      },
      {
        id: 'car-buy-and-maintenance',
        title: '3. 현금·할부 vs 리스 vs 장기렌트 차이 및 월 유지비',
        keyPoint:
          '현금·할부는 차량이 본인 소유가 되어 장기 보유에 유리하고, 장기렌트·리스는 초기 비용 절감 및 세제·보험 구조에 차이가 있습니다.',
        details: [
          '장기렌트는 하·허·호 번호판을 사용하지만 렌트사 명의 보험·취득세·자동차세가 월 렌트료에 포함되고 사고 시 개인 보험 할증이 없는 장점이 있습니다.',
          '자동차 유지비는 고정비(자동차세·자동차보험료·주차비·할부금)와 변동비(주유·전기충전비·엔진오일 등 소모품 정비비·통행료·세차비)를 합산해 월 예산을 잡아야 정확합니다.',
        ],
        exampleText:
          '월 1,200km 주행(연비 12km/L, 유가 1,680원) 시 유류비 16.8만 원 + 보험/세금 월 환산 11만 원 + 주차/정비 10만 원으로 총 월 약 37.8만 원(할부 제외)이 소요됩니다.',
        cautionText:
          '리스는 대출과 유사하게 금융권 부채(DSR 영향 가능)로 잡히지만, 일반 장기렌트는 대출 한도에 직접 포함되지 않는 경우가 많습니다.',
        relatedCalculatorPaths: ['/car-purchase-comparison', '/car-maintenance', '/fuel-cost'],
        relatedFaqPaths: [
          '/faq/car/installment-vs-lease-vs-rent',
          '/faq/car/car-maintenance-cost-breakdown',
        ],
      },
    ],
    sources: [
      {
        institution: '위택스 (행정안전부)',
        title: '자동차세·자동차 취득세 세율 및 연납 신청 안내',
        url: 'https://www.wetax.go.kr/',
      },
      {
        institution: '한국에너지공단',
        title: '자동차 공인연비·전비 표시 제도',
        url: 'https://bpms.kemco.or.kr/',
      },
    ],
  },
  {
    id: 'life',
    path: '/guide/life',
    linkedCategoryId: 'life-calc',
    categoryLabel: '생활·계산',
    title: '생활·계산 생활정보 가이드',
    subtitle: '퍼센트·중복할인 · 디데이·영업일 · 전기요금 누진제 · 연비 · 글자 수 바이트',
    summary:
      '일상 소비와 업무에서 헷갈리기 쉬운 중복 할인율 원리, 대한민국 공휴일·영업일 산정, 주택용 전기요금 누진 구간(저압·고압)과 글자 수 바이트(UTF-8/EUC-KR) 차이를 정리했습니다.',
    seoTitle: '생활·계산 가이드 – 할인율·영업일 공휴일·전기요금 누진제·바이트 기준 | 인포킷',
    seoDescription:
      '중복 쿠폰 할인 계산, 초일 포함 디데이와 2026년 공휴일 영업일, 주택용 전기요금 저압·고압 누진제(전력기금 2.7%), UTF-8 vs EUC-KR 바이트 기준을 확인하세요.',
    referenceDate: 'KEPCO 요금표·관공서 공휴일 규정·UTF-8 표준 기준 (2026-12-19 확인)',
    lastUpdated: '2026-12-19',
    sections: [
      {
        id: 'percent-and-discount',
        title: '1. 퍼센트 증감률과 중복 쿠폰 할인율 계산 원리',
        keyPoint:
          '20% 할인 후 10% 추가 쿠폰은 30% 할인이 아니라 1차 할인가(80%)에 10%를 추가 할인한 총 28% 할인(최종 72%)입니다.',
        details: [
          '증감률은 항상 "변화 전 원래 기준값"을 분모로 나눕니다. 100에서 10% 올라 110이 된 뒤 다시 10% 내리면 99가 되어 원금보다 1% 작아집니다.',
          '실제 할인율 역산은 (정가 - 판매가) ÷ 정가 × 100으로 계산합니다.',
        ],
        exampleText:
          '정가 10만 원 상품에 기본 20%(8만 원) + 추가 쿠폰 10%(-8,000원)를 적용하면 최종 결제액은 72,000원이 됩니다.',
        cautionText:
          '플랫폼마다 원 단위·10원 단위 절사 기준이 달라 결제 직전 화면과 1~9원 차이가 날 수 있습니다.',
        relatedCalculatorPaths: ['/percent-calculator', '/discount-calculator'],
        relatedFaqPaths: [],
      },
      {
        id: 'dates-and-business-days',
        title: '2. 디데이(초일 포함/불산입)와 2026년 공휴일 영업일 계산',
        keyPoint:
          '기념일은 시작 당일을 1일차로 세는 "초일 포함"이 흔하고, 법정·계약 기한과 N영업일 산정은 기준일 다음 날부터 세는 "초일 불산입"이 원칙입니다.',
        details: [
          '2026년에는 삼일절 대체공휴일(3/2), 부처님오신날 대체공휴일(5/25), 지방선거일(6/3), 제헌절(7/17), 광복절 대체공휴일(8/17), 개천절 대체공휴일(10/5)이 반영됩니다.',
          '5월 1일 근로자의 날은 관공서 공휴일은 아니지만 민간 기업 근로자의 법정 유급휴일이므로 상황에 따라 제외 여부를 선택할 수 있습니다.',
        ],
        exampleText:
          '2026년 7월 15일 기준 5영업일 후 날짜를 계산하면 제헌절(7/17)과 주말(7/18~19)을 건너뛰어 7월 23일(목)이 됩니다.',
        cautionText:
          '정부에서 임시공휴일을 새로 지정하거나 회사별 창립기념일 휴무가 있다면 추가 휴무일 칸에 직접 넣어 계산하세요.',
        relatedCalculatorPaths: ['/date-calculator', '/business-days'],
        relatedFaqPaths: ['/faq/life/business-days-holidays'],
      },
      {
        id: 'electricity-progressive-rate',
        title: '3. 주택용 전기요금 누진제(저압 vs 고압)와 전력기금 2.7%',
        keyPoint:
          '아파트는 주로 "주택용 고압", 단독·빌라는 "주택용 저압"이 적용되며, 하계(7~8월)는 1단계(300kWh)·2단계(450kWh) 구간이 확대됩니다. 전력산업기반기금은 2.7%가 적용됩니다.',
        details: [
          '전기요금은 [기본요금 + 누진 전력량요금 + 기후환경요금(9원/kWh) + 연료비조정액(5원/kWh) - 복지할인]을 합산한 뒤 부가가치세 10%와 전력산업기반기금 2.7%(10원 미만 절사)를 더해 청구됩니다.',
          '하계·동계에 월 1,000kWh를 초과한 사용분에는 슈퍼유저 단가가 적용되어 요금이 크게 상승합니다.',
        ],
        exampleText:
          '주택용 저압 기준 월 350kWh 사용 시 춘추계는 약 70,660원이지만, 하계(7~8월)에는 누진 구간 완화로 약 59,980원 수준이 됩니다.',
        cautionText:
          '아파트 관리비 고지서에는 세대 사용분 외에도 공동전기료와 TV수신료(2,500원)가 함께 합산될 수 있습니다.',
        relatedCalculatorPaths: ['/electricity-bill'],
        relatedFaqPaths: ['/faq/life/electricity-progressive-rate'],
      },
      {
        id: 'units-fuel-and-text',
        title: '4. 단위 변환(1,024 vs 1,000)·연비·글자 수 바이트 기준',
        keyPoint:
          'SSD 용량은 1,000배수(10진법)로 판매되지만 컴퓨터 OS는 1,024배수(2진법)로 인식해 적게 보이며, 글자 수 바이트는 한글 1자를 UTF-8은 3B, EUC-KR은 2B로 계산합니다.',
        details: [
          '주행 연비 계산은 내연기관(km/L)뿐 아니라 전기차 전비(km/kWh)와 동승 인원 1/N 정산까지 함께 계산할 수 있습니다.',
          '글자 수 세기 도구에 입력한 문장은 외부 서버로 전송되지 않고 사용자 브라우저 안에서만 즉시 계산됩니다.',
        ],
        exampleText:
          '"안녕하세요" 5글자는 UTF-8에서 15바이트, 한국어 구형 시스템(EUC-KR)에서는 10바이트입니다.',
        cautionText:
          '인코딩이나 줄바꿈(CRLF/LF) 처리 방식에 따라 외부 사이트 제출창과 1~2바이트 차이가 있을 수 있으니 여유를 두고 작성하세요.',
        relatedCalculatorPaths: ['/unit-converter', '/fuel-cost', '/character-counter'],
        relatedFaqPaths: [],
      },
    ],
    sources: [
      {
        institution: '한국전력공사 (KEPCO)',
        title: '주택용 전력 요금표 및 복지할인 기준',
        url: 'https://home.kepco.co.kr/',
      },
      {
        institution: '한국표준과학연구원 (KRISS)',
        title: '국제단위계(SI) 및 법정 계량 단위',
        url: 'https://www.kriss.re.kr/',
      },
      {
        institution: '국가법령정보센터',
        title: '관공서의 공휴일에 관한 규정',
        url: 'https://www.law.go.kr/',
      },
    ],
  },
];

export function getGuideCategoryById(id: GuideCategoryId): GuideCategoryMeta {
  return GUIDE_CATEGORIES.find((g) => g.id === id) ?? GUIDE_CATEGORIES[0];
}
