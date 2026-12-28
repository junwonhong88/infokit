export interface SolutionHubLink {
  label: string;
  path: string;
}

export interface SolutionHubSource {
  institution: string;
  title: string;
  url: string;
}

export interface SolutionHubItem {
  id: string;
  title: string;
  tagline: string;
  summary: string;
  checklist: string[];
  calculatorLinks: SolutionHubLink[];
  templateLinks: SolutionHubLink[];
  cautions: string[];
  sources: SolutionHubSource[];
}

export const LIFE_WORK_SOLUTION_HUBS: SolutionHubItem[] = [
  {
    id: 'salary-management',
    title: '월급 관리',
    tagline: '세전·세후 급여 대조부터 4대보험·연봉 협상 시뮬레이션까지',
    summary:
      '급여명세서의 지급·공제 항목이 계약 조건과 맞는지 확인하고, 인상안별 실제 통장 입금액 차이를 비교해 월간 저축 계획을 세울 수 있습니다.',
    checklist: [
      '근로계약서상 월 기본급·고정수당·비과세 식대(월 20만 원 한도) 분리 여부 확인',
      '국민연금·건강보험·장기요양·고용보험 공제율과 상·하한액 적용 확인',
      '근로소득 간이세액표 원천징수 비율(80%·100%·120%) 및 부양가족 수 점검',
      '급여 인상 제안 시 세전 인상액 대신 월 실수령액 증가 폭 비교',
    ],
    calculatorLinks: [
      {label: '세전·세후 급여 계산기', path: '/salary-after-tax'},
      {label: '4대보험 계산기', path: '/social-insurance'},
      {label: '연봉 인상률 계산기', path: '/salary-increase-calculator'},
      {label: '통상임금 계산기', path: '/ordinary-wage'},
    ],
    templateLinks: [
      {label: '급여 관리표 엑셀 양식', path: '/platform/excel/templates'},
      {label: '개인 수입·지출 기록장', path: '/platform/productivity/ledger'},
    ],
    cautions: [
      '회사별 비과세 수당 구성과 간이세액표 구간 중간값 차이로 실제 급여명세서와 수백 원~수천 원 차이가 날 수 있습니다.',
      '국민연금 기준소득월액 상한액 변경 시점(매년 7월) 전후로 공제액이 달라질 수 있습니다.',
    ],
    sources: [
      {institution: '국세청', title: '근로소득 간이세액표 안내', url: 'https://www.nts.go.kr/'},
      {institution: '국민연금공단', title: '기준소득월액 및 보험료율 안내', url: 'https://www.nps.or.kr/'},
      {institution: '국민건강보험공단', title: '건강·장기요양보험료 기준', url: 'https://www.nhis.or.kr/'},
    ],
  },
  {
    id: 'resignation-prep',
    title: '퇴사 준비',
    tagline: '퇴직금·미사용 연차수당·마지막 급여 정산과 증빙 챙기기',
    summary:
      '퇴직일을 정하기 전에 근속기간과 평균임금 산정 기간을 점검하고, 예상 퇴직금·연차수당·해고예고수당 해당 여부를 미리 계산해 누락 없이 정산받을 수 있습니다.',
    checklist: [
      '계속근로기간 1년 이상 여부 및 주 15시간 이상 근무 요건 확인',
      '퇴직 전 3개월 임금총액과 최근 1년 상여금·연차수당 반영 여부 확인',
      '잔여 연차 일수 산정 및 수당 정산 기준(통상임금 vs 평균임금) 확인',
      '원천징수영수증·경력증명서·퇴직정산 내역서 발급 및 사직서 사본 보관',
    ],
    calculatorLinks: [
      {label: '퇴직금 계산기', path: '/severance-pay'},
      {label: '연차수당 계산기', path: '/annual-leave'},
      {label: '해고예고수당 계산기', path: '/dismissal-allowance'},
      {label: '연장·야간·휴일수당 계산기', path: '/overtime-pay'},
    ],
    templateLinks: [
      {label: '사직서·경력증명서 초안 작성', path: '/platform/docs/contracts'},
      {label: '연차 관리표 엑셀 양식', path: '/platform/excel/templates'},
    ],
    cautions: [
      '평균임금이 통상임금보다 낮으면 근로기준법상 통상임금을 기준으로 퇴직금을 산정합니다.',
      '퇴직금·임금 등은 퇴직일로부터 14일 이내 지급이 원칙이며, 기한 연장은 당사자 합의가 필요합니다.',
    ],
    sources: [
      {institution: '고용노동부', title: '퇴직금·근로기준 안내', url: 'https://www.moel.go.kr/'},
      {institution: '국가법령정보센터', title: '근로자퇴직급여 보장법', url: 'https://www.law.go.kr/'},
    ],
  },
  {
    id: 'job-onboarding',
    title: '취업 및 입사 준비',
    tagline: '근로계약서 핵심 조항과 최저임금·주휴수당 기준 사전 점검',
    summary:
      '입사나 아르바이트 시작 전 제시받은 시급·월급이 최저임금 기준을 충족하는지, 주휴수당과 연장근로 가산수당이 계약서에 명확히 기재되어 있는지 확인합니다.',
    checklist: [
      '근로계약서 서면 교부 및 근로시간·휴게시간·임금 구성항목 확인',
      '최저임금 위반 여부 및 수습기간 감액 조건(1년 이상 계약·단순노무 제외) 확인',
      '주 15시간 이상 근무 및 소정근로일 개근 시 주휴수당 포함 여부 확인',
      '연봉 제안서 내 퇴직금 별도(÷12) / 포함(÷13) 기준 구분 확인',
    ],
    calculatorLinks: [
      {label: '시급·월급 변환 계산기', path: '/hourly-wage'},
      {label: '주휴수당 계산기', path: '/weekly-allowance'},
      {label: '최저임금 계산기', path: '/minimum-wage'},
      {label: '세전·세후 급여 계산기', path: '/salary-after-tax'},
    ],
    templateLinks: [
      {label: '근로계약서·업무확인서 참고 초안', path: '/platform/docs/contracts'},
      {label: '업무 체크리스트 작성기', path: '/platform/docs/checklist'},
    ],
    cautions: [
      '최저임금은 기본급과 매월 정기적·일률적으로 지급되는 임금을 중심으로 판단하며, 연장·야간수당은 제외됩니다.',
      '표준근로계약서 양식과 개별 특약의 법적 적정성은 고용노동부 자료나 전문가 상담으로 최종 확인하세요.',
    ],
    sources: [
      {institution: '최저임금위원회', title: '연도별 최저임금 고시', url: 'https://www.minimumwage.go.kr/'},
      {institution: '고용노동부', title: '표준근로계약서 안내', url: 'https://www.moel.go.kr/'},
    ],
  },
  {
    id: 'loan-management',
    title: '대출 관리',
    tagline: '상환 방식·금리 변동·DSR 한도를 숫자로 비교하고 관리하기',
    summary:
      '신규 대출 실행이나 대환(갈아타기) 전에 원리금균등·원금균등·만기일시 상환의 총이자를 비교하고, 금리 ±1%p 변동 시 월 상환액 변화를 미리 확인합니다.',
    checklist: [
      '원리금균등·원금균등·만기일시 중 초기 부담과 총이자 차이 비교',
      '변동금리 선택 시 금리 상승(+1%p 이상) 시나리오의 월 상환액 점검',
      '기존 대출 포함 총부채원리금상환비율(DSR) 한도 여유분 계산',
      '중도상환수수료 면제 시점 및 갈아타기 실익 비교',
    ],
    calculatorLinks: [
      {label: '대출이자 계산기', path: '/loan-interest'},
      {label: '대출 조건 비교 계산기', path: '/loan-comparison'},
      {label: 'DSR 계산기', path: '/dsr-calculator'},
      {label: '주택담보대출 계산기', path: '/mortgage-calculator'},
    ],
    templateLinks: [
      {label: '연간 가계부·고정지출 표', path: '/platform/excel/templates'},
      {label: '개인 가계부(수입·지출)', path: '/platform/productivity/ledger'},
    ],
    cautions: [
      '실제 대출 한도와 가산금리는 금융회사 심사, 신용점수, 지역별 규제 및 스트레스 DSR 기준에 따라 달라집니다.',
      '대출 비교 결과는 참고용이며 계약 전 반드시 금융상품 설명서와 약정서를 확인하세요.',
    ],
    sources: [
      {institution: '금융위원회', title: '가계부채 및 DSR 정책 안내', url: 'https://www.fsc.go.kr/'},
      {institution: '금융감독원 파인', title: '금융소비자 정보포털', url: 'https://fine.fss.or.kr/'},
      {institution: '한국주택금융공사', title: '주택금융·보금자리론 안내', url: 'https://www.hf.go.kr/'},
    ],
  },
  {
    id: 'starting-business',
    title: '사업 시작',
    tagline: '부가세·원천징수·인건비 계산과 견적서·거래명세서 실무 세팅',
    summary:
      '개인사업자·프리랜서 창업 초기 필요한 세금 구조(부가가치세 10%, 3.3% 원천징수, 종합소득세)를 이해하고 견적·청구·매출/매입 장부 흐름을 구축합니다.',
    checklist: [
      '과세유형(일반과세자 vs 간이과세자) 및 면세 업종 해당 여부 확인',
      '공급가액과 부가가치세(10%) 분리 기준 및 세금계산서 발행 시기 정리',
      '외주 용역비 지급 시 3.3% 원천징수 신고·납부 일정 체크',
      '견적서 → 거래명세서 → 인보이스(청구서) → 영수증 표준 양식 구축',
    ],
    calculatorLinks: [
      {label: '부가가치세 계산기', path: '/vat-calculator'},
      {label: '프리랜서 3.3% 세금 계산기', path: '/freelancer-tax'},
      {label: '종합소득세 계산기', path: '/income-tax'},
      {label: '4대보험 계산기', path: '/social-insurance'},
    ],
    templateLinks: [
      {label: '견적서 작성기', path: '/platform/docs/quotation'},
      {label: '거래명세서·인보이스 작성기', path: '/platform/docs/transaction-statement'},
      {label: '매출·매입 관리표 엑셀 양식', path: '/platform/excel/templates'},
    ],
    cautions: [
      'Infokit 문서 작업실의 견적서·영수증·거래명세서는 업무 참고용 초안이며 국세청 전자세금계산서나 법정 영수증을 대체하지 않습니다.',
      '업종별 경비율, 세액감면, 사업자등록 절차는 국세청 홈택스 및 세무 전문가와 확인하세요.',
    ],
    sources: [
      {institution: '국세청 홈택스', title: '사업자등록 및 전자세금계산서', url: 'https://www.hometax.go.kr/'},
      {institution: '국세청', title: '부가가치세·종합소득세 안내', url: 'https://www.nts.go.kr/'},
    ],
  },
  {
    id: 'household-budget',
    title: '가계부 관리',
    tagline: '고정비·변동비 구조화, 예·적금 이자 및 생활 공과금 점검',
    summary:
      '월 수입에서 고정지출(주거·통신·보험·대출)과 변동지출(식비·교통·여가) 비중을 파악하고, 단가 비교·할인율·예금 이자 계산으로 실질 저축률을 높일 수 있습니다.',
    checklist: [
      '고정지출과 변동지출을 분리해 매월 최소 생활비(필수 지출) 파악',
      '전기요금·주유비·카드 할부 수수료 등 반복 생활비 누수 항목 점검',
      '할인 행사·대용량 구매 시 단위 가격 비교로 과소비 방지',
      '목표 저축액을 선이체하고 월말 카테고리별 지출 합계 점검',
    ],
    calculatorLinks: [
      {label: '예금·적금 이자 계산기', path: '/deposit-interest'},
      {label: '전기요금 계산기', path: '/electricity-bill'},
      {label: '카드 할부 수수료 계산기', path: '/card-installment'},
      {label: '단위 가격 비교 계산기', path: '/tools/unit-price-calculator'},
    ],
    templateLinks: [
      {label: '개인 가계부(수입·지출)', path: '/platform/productivity/ledger'},
      {label: '월간·연간 가계부 엑셀 양식', path: '/platform/excel/templates'},
      {label: '습관·루틴 트래커', path: '/platform/productivity/habits'},
    ],
    cautions: [
      '가계부 앱에 기록한 데이터는 현재 브라우저(localStorage)에만 저장되므로 기기 변경 전 CSV/엑셀로 백업하는 것이 안전합니다.',
      '예금 이자 과세율(일반 15.4% 등)은 세금우대·비과세 상품 가입 여부에 따라 달라집니다.',
    ],
    sources: [
      {institution: '금융감독원', title: '금융상품한눈에(예·적금 비교)', url: 'https://finlife.fss.or.kr/'},
      {institution: '금융감독원 파인', title: '가계금융·소비자 보호 정보', url: 'https://fine.fss.or.kr/'},
    ],
  },
  {
    id: 'moving-prep',
    title: '이사 준비',
    tagline: '전세 vs 월세 비용, 중개보수, 취득세·면적 환산 한 번에 계산',
    summary:
      '이사 계약을 앞두고 매매·전세·월세의 월 실질 주거비를 비교하고, 중개보수 상한과 취득세·전세대출 이자 등 부대비용 예산을 빠짐없이 산출합니다.',
    checklist: [
      '전세 대출 이자·기회비용과 월세 총액의 월 실질 주거비 비교',
      '거래 유형(매매·전세·월세)과 금액대별 법정 중개보수 상한액 확인',
      '매매 시 취득세·지방교육세·농어촌특별세 등 등기 부대비용 예산 반영',
      '공급면적·전용면적 평형(㎡↔평) 환산 및 이사·청소 일정 체크',
    ],
    calculatorLinks: [
      {label: '전세 vs 월세 비교 계산기', path: '/jeonse-vs-rent'},
      {label: '전세대출 계산기', path: '/jeonse-loan'},
      {label: '부동산 중개보수 계산기', path: '/real-estate-fee'},
      {label: '부동산 취득세 계산기', path: '/acquisition-tax'},
    ],
    templateLinks: [
      {label: '평형 변환 계산기(㎡↔평)', path: '/area-converter'},
      {label: '날짜·디데이 계산기', path: '/date-calculator'},
      {label: '이사·정리 체크리스트', path: '/platform/docs/checklist'},
    ],
    cautions: [
      '중개보수 요율은 시·도 조례와 주택/오피스텔/상가 유형에 따라 상한이 다르며, 협의 범위 내에서 결정됩니다.',
      '전세계약 전 등기부등본 권리관계 확인, 확정일자·전입신고 및 보증보험 가입 가능 여부를 반드시 확인하세요.',
    ],
    sources: [
      {institution: '국토교통부', title: '부동산 거래·주거 정책 안내', url: 'https://www.molit.go.kr/'},
      {institution: '행정안전부 위택스', title: '취득세·지방세 신고 안내', url: 'https://www.wetax.go.kr/'},
      {institution: '주택도시보증공사', title: '전세보증금 반환보증 안내', url: 'https://www.khug.or.kr/'},
    ],
  },
  {
    id: 'work-documents',
    title: '업무 문서 작성',
    tagline: '견적·청구·회의록·업무일지와 PDF·엑셀 정리를 한 작업실에서',
    summary:
      '반복 작성하는 견적서·거래명세서·인보이스·영수증과 회의록·업무일지·체크리스트를 브라우저에서 작성해 인쇄/PDF로 저장하고, 문서 간 데이터를 바로 전환할 수 있습니다.',
    checklist: [
      '내 회사(공급자) 정보를 저장해 견적서·거래명세서·영수증에서 재사용',
      '견적서 작성 후 입력값 그대로 거래명세서·인보이스·영수증으로 전환',
      '회의록 안건·결정사항·담당자별 액션아이템 기록 및 PDF 보관',
      '관련 CSV·엑셀 데이터 정리 및 PDF 병합·분할로 제출 문서 완성',
    ],
    calculatorLinks: [
      {label: 'PDF 병합 도구', path: '/platform/file-studio/pdf-merge'},
      {label: 'PDF 분할 도구', path: '/platform/file-studio/pdf-split'},
      {label: 'CSV·엑셀 변환기', path: '/csv-excel-converter'},
      {label: '글자수 세기', path: '/character-counter'},
    ],
    templateLinks: [
      {label: '견적서 작성기', path: '/platform/docs/quotation'},
      {label: '회의록 작성기', path: '/platform/docs/meeting-minutes'},
      {label: '업무 진행표 엑셀 양식', path: '/platform/excel/templates'},
      {label: '일일 업무일지', path: '/platform/docs/work-log'},
    ],
    cautions: [
      '계약서·사직서·합의서 등 법적 효력이 중요한 문서는 반드시 당사자 검토 및 전문가 자문을 거쳐 확정하세요.',
      '브라우저 저장소(localStorage) 데이터는 기기/브라우저별로 분리되므로 중요 문서는 주기적으로 PDF 또는 파일로 백업하세요.',
    ],
    sources: [
      {institution: '고용노동부', title: '근로·인사 표준 서식 안내', url: 'https://www.moel.go.kr/'},
      {institution: '국세청', title: '적격증빙 및 전자세금계산서 기준', url: 'https://www.nts.go.kr/'},
    ],
  },
];
