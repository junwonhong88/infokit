import type {GlobalLocaleCode} from './globalCountries';

export type DocsToolSlug =
  | 'quotation'
  | 'invoice'
  | 'receipt'
  | 'transaction-statement'
  | 'contracts'
  | 'meeting-minutes'
  | 'work-log'
  | 'checklist'
  | 'templates';

export type DocsIconKey =
  | 'file-text'
  | 'receipt'
  | 'file-spreadsheet'
  | 'clipboard-check'
  | 'book-open'
  | 'layout-template';

export interface DocsToolMeta {
  slug: DocsToolSlug;
  id: string;
  path: string;
  subCategory: string;
  icon: DocsIconKey;
  nameKo: string;
  descKo: string;
  seoTitleKo: string;
  seoDescKo: string;
  howToKo: string[];
  faqsKo: Array<{q: string; a: string}>;
  related: DocsToolSlug[];
  keywords: string[];
  isLegalNotice?: boolean;
  isNonStatutoryNotice?: boolean;
}

export const DOCS_SUITE_TOOLS: DocsToolMeta[] = [
  {
    slug: 'quotation',
    id: 'docs-quotation',
    path: '/platform/docs/quotation',
    subCategory: 'quotes-invoices',
    icon: 'file-text',
    nameKo: '견적서 생성기',
    descKo: '회사·고객 정보, 품목·단가, 할인·세금 자동 계산, 로고·서명 영역, PDF 저장 및 복제',
    seoTitleKo: '견적서 생성기 – 무료 온라인 견적서 양식·PDF 저장 | 인포킷',
    seoDescKo:
      '브라우저에서 바로 견적서를 작성하고 수량·단가·할인·세금을 자동 계산하세요. 회사 로고 업로드, 엑셀·CSV 품목 가져오기, 자동 저장 및 A4 PDF 인쇄를 무료로 지원합니다.',
    howToKo: [
      '공급자(내 회사)와 거래처 정보, 견적 번호·작성일·유효기간을 입력합니다.',
      '품목·수량·단가를 직접 입력하거나 엑셀·CSV 파일에서 여러 행을 한 번에 가져옵니다.',
      '할인과 세율을 조정해 합계를 확인한 뒤 PDF 저장/인쇄 버튼으로 A4 문서를 출력합니다.',
    ],
    faqsKo: [
      {
        q: '작성한 견적서가 서버에 저장되나요?',
        a: '아니요. 모든 정보와 로고 이미지는 브라우저 로컬 저장소에만 임시 저장되며 외부 서버로 전송되지 않습니다.',
      },
      {
        q: '이전에 만든 견적서를 재사용할 수 있나요?',
        a: '하단 최근 작성 문서 목록에서 기존 문서를 불러오거나 복제해 번호와 날짜만 바꿔 새 견적서를 빠르게 만들 수 있습니다.',
      },
    ],
    related: ['invoice', 'transaction-statement', 'templates'],
    keywords: ['견적서', '견적서 양식', 'quotation', 'quote', 'estimate', '견적서 만들기', 'PDF 견적서'],
    isNonStatutoryNotice: true,
  },
  {
    slug: 'invoice',
    id: 'docs-invoice',
    path: '/platform/docs/invoice',
    subCategory: 'quotes-invoices',
    icon: 'file-text',
    nameKo: '청구서 생성기',
    descKo: '발행자·수신자, 청구 번호·지급기한, 품목·세금·결제 정보, A4 PDF 저장 및 인쇄',
    seoTitleKo: '청구서 생성기 – 무료 온라인 인보이스 양식·PDF 저장 | 인포킷',
    seoDescKo:
      '발행자·수신자, 청구 번호, 지급기한, 품목 및 결제 계좌 정보를 입력해 깔끔한 A4 청구서(인보이스)를 즉시 생성하고 PDF로 저장하세요.',
    howToKo: [
      '발행자와 수신자, 청구 번호, 청구일과 지급기한을 입력합니다.',
      '품목별 수량과 단가, 할인·세금(부가세/VAT/Sales Tax 등)을 설정합니다.',
      '입금 계좌 등 결제 안내 문구를 확인하고 A4 PDF 저장 또는 인쇄를 실행합니다.',
    ],
    faqsKo: [
      {
        q: '공식 전자세금계산서로 사용할 수 있나요?',
        a: '아니요. 본 도구는 일반 업무용 청구서(인보이스) 작성 도구이며 법정 전자세금계산서 또는 공식 세무 증빙을 대체하지 않습니다.',
      },
      {
        q: '해외 거래처용 영문·다국어 청구서도 되나요?',
        a: '상단 국가·언어 설정에 따라 통화, 날짜, 세금 표기와 주요 라벨이 자동 반영됩니다.',
      },
    ],
    related: ['quotation', 'receipt', 'transaction-statement'],
    keywords: ['청구서', '인보이스', 'invoice', '대금청구서', '청구서 양식', 'PDF 청구서'],
    isNonStatutoryNotice: true,
  },
  {
    slug: 'receipt',
    id: 'docs-receipt',
    path: '/platform/docs/receipt',
    subCategory: 'statements-receipts',
    icon: 'receipt',
    nameKo: '영수증 생성기',
    descKo: '판매자·구매자, 거래 일시, 결제 수단·금액 자동 계산 및 일반 업무용 A4 영수증 PDF 출력',
    seoTitleKo: '영수증 생성기 – 일반 업무용 간이 영수증 작성·PDF 저장 | 인포킷',
    seoDescKo:
      '판매자·구매자 정보, 거래 일시, 상품·서비스 내역, 결제 수단을 입력해 일반 업무용 영수증을 바로 작성하고 인쇄·PDF 저장하세요.',
    howToKo: [
      '판매자와 구매자 정보, 영수증 번호 및 거래 일시를 입력합니다.',
      '상품 또는 서비스 내역과 수량·단가, 결제 수단을 선택합니다.',
      '최종 결제 금액과 일반 업무용 안내 문구를 확인한 뒤 PDF로 저장하거나 인쇄합니다.',
    ],
    faqsKo: [
      {
        q: '국세청 현금영수증이나 법정 영수증과 같은가요?',
        a: '아니요. 본 문서의 영수증은 내부 정산·거래 확인용 일반 업무 문서이며 법정 현금영수증·카드전표·세금계산서를 대체하지 않습니다.',
      },
      {
        q: '결제 수단을 자유롭게 변경할 수 있나요?',
        a: '계좌이체, 카드, 현금, 기타 중 선택하거나 직접 입력할 수 있습니다.',
      },
    ],
    related: ['invoice', 'transaction-statement', 'templates'],
    keywords: ['영수증', '간이영수증', 'receipt', '영수증 양식', '거래 영수증'],
    isNonStatutoryNotice: true,
  },
  {
    slug: 'transaction-statement',
    id: 'docs-transaction-statement',
    path: '/platform/docs/transaction-statement',
    subCategory: 'statements-receipts',
    icon: 'file-spreadsheet',
    nameKo: '거래명세서 생성기',
    descKo: '공급자·공급받는 자, 품목·규격·수량·단가·공급가액·세액 관리 및 엑셀·CSV 가져오기',
    seoTitleKo: '거래명세서 생성기 – 규격·세액 자동계산·엑셀 가져오기 | 인포킷',
    seoDescKo:
      '공급자와 공급받는 자 정보, 거래일자, 품목·규격·수량·단가·세액을 자동 계산하고 CSV/XLSX 파일로 거래 내역을 일괄 반영해 A4 PDF로 출력하세요.',
    howToKo: [
      '공급자와 공급받는 자 정보, 거래 일자와 명세서 번호를 입력합니다.',
      '품목·규격·수량·단가를 입력하거나 엑셀·CSV 가져오기 버튼으로 거래 행을 불러옵니다.',
      '공급가액·세액·총 거래 금액을 확인하고 PDF로 저장하거나 인쇄합니다.',
    ],
    faqsKo: [
      {
        q: '엑셀·CSV에서 여러 거래 내역을 가져올 수 있나요?',
        a: '네. 헤더(품목, 규격, 수량, 단가 등)가 포함된 CSV/TSV/XLSX 파일을 불러오면 여러 행이 자동으로 거래명세서 표에 반영됩니다.',
      },
      {
        q: '공식 세금계산서와 다른가요?',
        a: '네. 거래명세서는 거래 내역을 확인하는 보조 업무 문서로 법적 세금계산서와 구분됩니다.',
      },
    ],
    related: ['quotation', 'invoice', 'receipt'],
    keywords: ['거래명세서', '거래명세표', 'transaction statement', 'delivery note', '납품서', '엑셀 가져오기'],
    isNonStatutoryNotice: true,
  },
  {
    slug: 'contracts',
    id: 'docs-contracts',
    path: '/platform/docs/contracts',
    subCategory: 'contracts-forms',
    icon: 'book-open',
    nameKo: '계약서·업무 서식 생성기',
    descKo: '근로·프리랜서·용역·위탁 계약서, 사직서, 경위서, 재직증명서, 업무 확인서, 사업 제안서 9종',
    seoTitleKo: '계약서·업무 서식 생성기 – 9종 참고용 서식 편집·PDF 저장 | 인포킷',
    seoDescKo:
      '근로계약서, 프리랜서 계약서, 용역·업무 위탁 계약서, 사직서, 경위서, 재직증명서, 업무 확인서, 사업 제안서 9종을 브라우저에서 직접 편집하고 PDF로 저장하세요.',
    howToKo: [
      '상단 서식 선택 버튼에서 작성할 문서(계약서·사직서·재직증명서 등 9종)를 선택합니다.',
      '문서별 입력 항목을 채우고, 조항·본문 텍스트를 회사 상황에 맞게 직접 수정합니다.',
      '미리보기를 검토하고 법적 참고용 안내를 확인한 뒤 A4 인쇄 또는 PDF 저장을 실행합니다.',
    ],
    faqsKo: [
      {
        q: '생성된 계약서는 법적 효력이 보장되나요?',
        a: '아니요. 본 도구의 모든 법률·인사 문서는 참고용 초안 서식입니다. 국가별 법령과 계약 요건이 다르므로 실제 체결 전 전문가나 공식 표준서식을 확인하세요.',
      },
      {
        q: '회사 직인을 자동으로 넣을 수 있나요?',
        a: '보안 및 위변조 방지를 위해 공식 직인 이미지는 자동 생성하지 않습니다. 출력 후 정식 날인 또는 전자서명을 사용하세요.',
      },
    ],
    related: ['templates', 'quotation', 'meeting-minutes'],
    keywords: ['근로계약서', '프리랜서 계약서', '용역계약서', '업무위탁계약서', '사직서', '경위서', '재직증명서', '업무확인서', '사업제안서'],
    isLegalNotice: true,
  },
  {
    slug: 'meeting-minutes',
    id: 'docs-meeting-minutes',
    path: '/platform/docs/meeting-minutes',
    subCategory: 'minutes-logs',
    icon: 'book-open',
    nameKo: '회의록 생성기',
    descKo: '회의 제목·일시·참석자·목적·논의 내용·결정 사항·담당자 및 후속 조치 정리와 PDF 저장',
    seoTitleKo: '회의록 생성기 – 회의 안건·결정사항·액션아이템 PDF 저장 | 인포킷',
    seoDescKo:
      '회의 제목, 일시, 참석자, 목적, 주요 논의 내용, 결정 사항과 담당자별 후속 조치를 체계적으로 정리하고 A4 PDF로 공유하세요.',
    howToKo: [
      '회의 제목, 날짜·시간, 장소/링크, 참석자와 회의 목적을 입력합니다.',
      '주요 논의 내용과 결정 사항을 정리하고 후속 조치(담당자·기한·완료 여부)를 추가합니다.',
      '자동 저장된 문서를 확인하고 PDF 저장/인쇄 버튼으로 깔끔한 회의록을 출력합니다.',
    ],
    faqsKo: [
      {
        q: '후속 조치 항목을 여러 개 추가할 수 있나요?',
        a: '네. 담당자, 할 일, 기한을 자유롭게 추가·삭제할 수 있으며 완료 상태도 체크할 수 있습니다.',
      },
      {
        q: '다음 정기 회의에 같은 형식을 쓰고 싶어요.',
        a: '최근 문서 목록에서 복제 버튼을 누르면 참석자와 구조가 복사되어 빠르게 새 회의록을 작성할 수 있습니다.',
      },
    ],
    related: ['work-log', 'checklist', 'templates'],
    keywords: ['회의록', '회의록 양식', 'meeting minutes', '미팅 노트', '액션 아이템'],
  },
  {
    slug: 'work-log',
    id: 'docs-work-log',
    path: '/platform/docs/work-log',
    subCategory: 'minutes-logs',
    icon: 'clipboard-check',
    nameKo: '업무일지 생성기',
    descKo: '날짜별 업무 제목·내용·진행 상태·소요 시간 합계·특이사항 기록 및 A4 PDF 저장',
    seoTitleKo: '업무일지 생성기 – 일일·주간 업무 기록·소요시간 합계 | 인포킷',
    seoDescKo:
      '날짜, 업무 제목, 세부 내용, 진행 상태, 소요 시간과 특이사항을 기록하면 총 소요 시간을 자동 합산해 A4 PDF 업무일지로 출력합니다.',
    howToKo: [
      '작성일, 작성자, 부서 및 업무일지 제목을 입력합니다.',
      '각 업무 항목의 제목, 내용, 진행 상태(진행 중/완료/보류), 소요 시간을 추가합니다.',
      '자동 합산된 총 업무 시간과 특이사항을 확인한 뒤 PDF로 저장합니다.',
    ],
    faqsKo: [
      {
        q: '소요 시간이 자동으로 합계 계산되나요?',
        a: '네. 각 행의 시간(분 또는 시간 단위 입력)을 자동으로 더해 총 소요 시간을 표시합니다.',
      },
      {
        q: '브라우저를 닫았다 다시 열어도 남아 있나요?',
        a: '네. 로컬 저장소에 자동 저장되어 같은 브라우저에서 다시 열면 이어서 편집할 수 있습니다.',
      },
    ],
    related: ['meeting-minutes', 'checklist', 'templates'],
    keywords: ['업무일지', '일일 업무보고', 'work log', '주간 업무일지', '작업 일지'],
  },
  {
    slug: 'checklist',
    id: 'docs-checklist',
    path: '/platform/docs/checklist',
    subCategory: 'schedules-checklists',
    icon: 'clipboard-check',
    nameKo: '체크리스트 생성기',
    descKo: '카테고리별 항목 관리, 완료율 진행률, 자주 쓰는 템플릿, 복제 및 A4 인쇄·PDF 저장',
    seoTitleKo: '체크리스트 생성기 – 카테고리·진행률·템플릿·인쇄 | 인포킷',
    seoDescKo:
      '업무 점검, 신규 입사 온보딩, 프로젝트 출시, 출장, 행사 준비 등 자주 쓰는 체크리스트 템플릿을 불러와 카테고리별 진행률을 관리하고 PDF로 출력하세요.',
    howToKo: [
      '빈 목록에서 시작하거나 자주 쓰는 체크리스트 템플릿 중 하나를 선택합니다.',
      '카테고리별로 항목을 추가·삭제하고 완료 체크 시 실시간 진행률을 확인합니다.',
      '완성된 체크리스트를 복제하거나 PDF로 저장해 팀 점검표로 활용합니다.',
    ],
    faqsKo: [
      {
        q: '완료하지 않은 항목만 인쇄하거나 전체를 인쇄할 수 있나요?',
        a: '현재 체크 상태가 그대로 A4 인쇄 미리보기에 반영되어 점검표로 바로 출력할 수 있습니다.',
      },
      {
        q: '진행률은 어떻게 계산되나요?',
        a: '전체 항목 중 완료 체크된 항목의 비율을 실시간 백분율(%)과 막대 그래프로 보여줍니다.',
      },
    ],
    related: ['meeting-minutes', 'work-log', 'templates'],
    keywords: ['체크리스트', 'checklist', '점검표', '업무 체크리스트', '출장 준비물', '온보딩 체크리스트'],
  },
  {
    slug: 'templates',
    id: 'docs-templates',
    path: '/platform/docs/templates',
    subCategory: 'templates',
    icon: 'layout-template',
    nameKo: '문서 템플릿 라이브러리',
    descKo: '18종 실전 업무 문서 템플릿 미리보기 및 클릭 한 번으로 편집기·PDF 저장 바로 시작',
    seoTitleKo: '업무 문서 템플릿 라이브러리 – 18종 실전 서식 편집·PDF | 인포킷',
    seoDescKo:
      '견적서, 청구서, 영수증, 거래명세서, 계약서, 회의록, 업무일지, 체크리스트 등 18종의 실용적인 업무 문서 템플릿을 미리보기 후 바로 편집·PDF 저장하세요.',
    howToKo: [
      '카테고리 필터 또는 검색창으로 필요한 문서 템플릿을 찾습니다.',
      '미리보기 버튼으로 포함 항목과 구성 안내를 먼저 확인합니다.',
      '이 템플릿으로 작성 버튼을 누르면 실제 입력값이 채워진 편집 화면으로 바로 이동합니다.',
    ],
    faqsKo: [
      {
        q: '템플릿은 이름만 나열된 건가요?',
        a: '아니요. 18종 모두 실제 예시 항목이 채워진 상태로 각 문서 생성기에 바로 열리며 자유롭게 수정·PDF 저장할 수 있습니다.',
      },
      {
        q: '기존에 작성하던 문서를 덮어쓰나요?',
        a: '템플릿은 새 초안으로 열리며, 기존 저장 문서는 최근 작성 문서 목록에 안전하게 유지됩니다.',
      },
    ],
    related: ['quotation', 'invoice', 'contracts'],
    keywords: ['문서 템플릿', '업무 양식', '서식 모음', 'document templates', '견적서 양식', '계약서 양식', '회의록 양식'],
  },
];

export function isDocsToolSlug(value: string): value is DocsToolSlug {
  return DOCS_SUITE_TOOLS.some((t) => t.slug === value);
}

export function getDocsToolMetaBySlug(slug: DocsToolSlug): DocsToolMeta | undefined {
  return DOCS_SUITE_TOOLS.find((t) => t.slug === slug);
}

export interface DocsSuiteLocaleStrings {
  suiteLabel: string;
  backToDocs: string;
  localNotice: string;
  nonStatutoryNotice: string;
  legalNotice: string;
  howToTitle: string;
  faqTitle: string;
  relatedTitle: string;
  editTab: string;
  previewTab: string;
  printPdf: string;
  saveNow: string;
  savedAuto: string;
  duplicateDoc: string;
  resetDoc: string;
  deleteDoc: string;
  recentDocsTitle: string;
  noRecentDocs: string;
  loadDoc: string;
  importCsvExcel: string;
  logoUpload: string;
  logoRemove: string;
  addRow: string;
  removeRow: string;
  subtotal: string;
  discount: string;
  tax: string;
  total: string;
  taxLabelDefault: string;
  toolNames: Record<DocsToolSlug, string>;
  toolDescs: Record<DocsToolSlug, string>;
  labels: {
    issuer: string;
    client: string;
    companyName: string;
    contactName: string;
    address: string;
    phone: string;
    email: string;
    regNo: string;
    docNumber: string;
    issueDate: string;
    dueDate: string;
    validUntil: string;
    itemName: string;
    spec: string;
    qty: string;
    unitPrice: string;
    amount: string;
    paymentMethod: string;
    paymentInfo: string;
    notes: string;
    signature: string;
    startTemplate: string;
    preview: string;
  };
}

const EN_DOCS_STRINGS: DocsSuiteLocaleStrings = {
  suiteLabel: 'Work Document Studio',
  backToDocs: 'Work Documents',
  localNotice: 'Saved locally in your browser. Your data is never uploaded to external servers.',
  nonStatutoryNotice:
    'General-purpose business document for internal reference. Not a statutory tax invoice or official fiscal receipt.',
  legalNotice:
    'Reference template only. Legal requirements vary by country; verify with official standards or a qualified professional before signing.',
  howToTitle: 'How to use',
  faqTitle: 'Frequently Asked Questions',
  relatedTitle: 'Related Document Tools',
  editTab: 'Edit',
  previewTab: 'Preview (A4)',
  printPdf: 'Print / Save PDF',
  saveNow: 'Save Draft',
  savedAuto: 'Auto-saved',
  duplicateDoc: 'Duplicate',
  resetDoc: 'Reset',
  deleteDoc: 'Delete',
  recentDocsTitle: 'Recent Saved Documents',
  noRecentDocs: 'No saved documents yet. Edits are automatically stored in this browser.',
  loadDoc: 'Open',
  importCsvExcel: 'Import CSV / Excel',
  logoUpload: 'Upload Logo',
  logoRemove: 'Remove',
  addRow: 'Add Item',
  removeRow: 'Remove',
  subtotal: 'Subtotal',
  discount: 'Discount',
  tax: 'Tax',
  total: 'Total',
  taxLabelDefault: 'VAT / Tax',
  toolNames: {
    quotation: 'Quotation Generator',
    invoice: 'Invoice Generator',
    receipt: 'Receipt Generator',
    'transaction-statement': 'Transaction Statement',
    contracts: 'Contracts & Work Forms',
    'meeting-minutes': 'Meeting Minutes',
    'work-log': 'Work Log Generator',
    checklist: 'Checklist Builder',
    templates: 'Document Templates',
  },
  toolDescs: {
    quotation: 'Create professional quotes with auto totals, discounts, tax, logo, and A4 PDF export.',
    invoice: 'Generate clean business invoices with payment details, due dates, and PDF printing.',
    receipt: 'Issue general-purpose payment receipts with itemized amounts and payment method.',
    'transaction-statement': 'Track itemized delivery/transaction records with CSV/XLSX import.',
    contracts: '9 editable reference forms including employment, freelance, resignation, and proposals.',
    'meeting-minutes': 'Capture agendas, attendees, decisions, and action items ready for PDF sharing.',
    'work-log': 'Record daily tasks, status, total hours spent, and notes with local autosave.',
    checklist: 'Build categorized checklists with progress bars, templates, cloning, and print view.',
    templates: '18 practical ready-to-edit templates that launch directly into the document studio.',
  },
  labels: {
    issuer: 'From (Issuer / Seller)',
    client: 'To (Client / Buyer)',
    companyName: 'Company / Name',
    contactName: 'Contact / Rep',
    address: 'Address',
    phone: 'Phone',
    email: 'Email',
    regNo: 'Business / Tax ID (optional)',
    docNumber: 'Document No.',
    issueDate: 'Issue Date',
    dueDate: 'Due Date',
    validUntil: 'Valid Until',
    itemName: 'Item / Service',
    spec: 'Spec',
    qty: 'Qty',
    unitPrice: 'Unit Price',
    amount: 'Amount',
    paymentMethod: 'Payment Method',
    paymentInfo: 'Payment Details',
    notes: 'Notes & Terms',
    signature: 'Authorized Signature',
    startTemplate: 'Use Template',
    preview: 'Preview',
  },
};

const KO_DOCS_STRINGS: DocsSuiteLocaleStrings = {
  suiteLabel: '업무 문서 작업실',
  backToDocs: '문서·서식',
  localNotice: '브라우저 로컬에 자동 저장됩니다. 입력한 문서와 로고는 외부 서버로 전송되지 않습니다.',
  nonStatutoryNotice:
    '본 문서는 일반 업무용 참고 서식입니다. 국세청 전자세금계산서·현금영수증 등 법정 공식 증빙을 대체하지 않습니다.',
  legalNotice:
    '법률·인사 관련 문서는 참고용 초안 서식입니다. 국가별 법령과 계약 요건이 다를 수 있으며 법적 효력을 보장하지 않으므로 실제 사용 전 공식 표준서식과 전문가 검토를 확인해 주세요.',
  howToTitle: '사용 방법',
  faqTitle: '자주 묻는 질문',
  relatedTitle: '함께 쓰는 문서 도구',
  editTab: '작성하기',
  previewTab: '미리보기 (A4)',
  printPdf: 'A4 인쇄 / PDF 저장',
  saveNow: '임시 저장',
  savedAuto: '자동 저장됨',
  duplicateDoc: '문서 복제',
  resetDoc: '초기화',
  deleteDoc: '삭제',
  recentDocsTitle: '최근 작성 문서',
  noRecentDocs: '저장된 문서가 아직 없습니다. 내용을 입력하면 이 브라우저에 자동으로 저장됩니다.',
  loadDoc: '불러오기',
  importCsvExcel: '엑셀·CSV 가져오기',
  logoUpload: '로고 업로드',
  logoRemove: '제거',
  addRow: '항목 추가',
  removeRow: '삭제',
  subtotal: '공급가액(소계)',
  discount: '할인',
  tax: '세액',
  total: '총 합계 금액',
  taxLabelDefault: '부가세 (VAT)',
  toolNames: {
    quotation: '견적서 생성기',
    invoice: '청구서 생성기',
    receipt: '영수증 생성기',
    'transaction-statement': '거래명세서 생성기',
    contracts: '계약서·업무 서식 생성기',
    'meeting-minutes': '회의록 생성기',
    'work-log': '업무일지 생성기',
    checklist: '체크리스트 생성기',
    templates: '문서 템플릿 라이브러리',
  },
  toolDescs: {
    quotation: '회사·고객 정보, 품목·단가, 할인·세금 자동 계산, 로고·서명 영역, PDF 저장 및 복제',
    invoice: '발행자·수신자, 청구 번호·지급기한, 품목·세금·결제 정보, A4 PDF 저장 및 인쇄',
    receipt: '판매자·구매자, 거래 일시, 결제 수단·금액 자동 계산 및 일반 업무용 A4 영수증 출력',
    'transaction-statement': '공급자·공급받는 자, 품목·규격·수량·단가·세액 관리 및 엑셀·CSV 가져오기',
    contracts: '근로·프리랜서·용역·위탁 계약서, 사직서, 경위서, 재직증명서, 업무 확인서, 사업 제안서 9종',
    'meeting-minutes': '회의 제목·일시·참석자·목적·논의 내용·결정 사항·담당자 및 후속 조치 정리와 PDF 저장',
    'work-log': '날짜별 업무 제목·내용·진행 상태·소요 시간 합계·특이사항 기록 및 A4 PDF 저장',
    checklist: '카테고리별 항목 관리, 완료율 진행률, 자주 쓰는 템플릿, 복제 및 A4 인쇄·PDF 저장',
    templates: '18종 실전 업무 문서 템플릿 미리보기 및 클릭 한 번으로 편집기·PDF 저장 바로 시작',
  },
  labels: {
    issuer: '공급자 / 발행자 (내 회사)',
    client: '거래처 / 수신자',
    companyName: '상호 / 성명',
    contactName: '담당자 / 대표자',
    address: '주소',
    phone: '연락처',
    email: '이메일',
    regNo: '사업자등록번호 (선택)',
    docNumber: '문서 번호',
    issueDate: '작성일',
    dueDate: '지급기한',
    validUntil: '유효기간',
    itemName: '품목 / 서비스',
    spec: '규격',
    qty: '수량',
    unitPrice: '단가',
    amount: '금액',
    paymentMethod: '결제 수단',
    paymentInfo: '결제 / 입금 정보',
    notes: '특이사항 및 결제 조건',
    signature: '서명 / 확인란',
    startTemplate: '이 템플릿으로 작성',
    preview: '미리보기',
  },
};

export const DOCS_STRINGS_BY_LOCALE: Record<GlobalLocaleCode, DocsSuiteLocaleStrings> = {
  'ko-KR': KO_DOCS_STRINGS,
  'en-US': {...EN_DOCS_STRINGS, taxLabelDefault: 'Sales Tax'},
  'en-GB': {...EN_DOCS_STRINGS, taxLabelDefault: 'VAT'},
  'en-CA': {...EN_DOCS_STRINGS, taxLabelDefault: 'GST / HST'},
  'en-AU': {...EN_DOCS_STRINGS, taxLabelDefault: 'GST'},
  'en-IN': {...EN_DOCS_STRINGS, taxLabelDefault: 'GST'},
  'de-DE': {
    ...EN_DOCS_STRINGS,
    suiteLabel: 'Geschäftsdokumente',
    backToDocs: 'Dokumente',
    editTab: 'Bearbeiten',
    previewTab: 'Vorschau (A4)',
    printPdf: 'Drucken / PDF',
    saveNow: 'Speichern',
    savedAuto: 'Automatisch gespeichert',
    duplicateDoc: 'Duplizieren',
    resetDoc: 'Zurücksetzen',
    deleteDoc: 'Löschen',
    recentDocsTitle: 'Zuletzt gespeicherte Dokumente',
    importCsvExcel: 'CSV / Excel importieren',
    addRow: 'Zeile hinzufügen',
    subtotal: 'Zwischensumme',
    discount: 'Rabatt',
    tax: 'Steuer',
    total: 'Gesamtbetrag',
    taxLabelDefault: 'MwSt.',
    toolNames: {
      quotation: 'Angebots-Generator',
      invoice: 'Rechnungs-Generator',
      receipt: 'Quittungs-Generator',
      'transaction-statement': 'Lieferschein & Aufstellung',
      contracts: 'Verträge & Formulare',
      'meeting-minutes': 'Sitzungsprotokoll',
      'work-log': 'Arbeitsprotokoll',
      checklist: 'Checklisten-Builder',
      templates: 'Dokumentvorlagen',
    },
  },
  'ja-JP': {
    ...EN_DOCS_STRINGS,
    suiteLabel: 'ビジネス文書スタジオ',
    backToDocs: '文書・書式',
    localNotice: 'ブラウザ内にローカル保存されます。入力内容は外部サーバーへ送信されません。',
    editTab: '入力',
    previewTab: 'プレビュー (A4)',
    printPdf: '印刷 / PDF保存',
    saveNow: '下書き保存',
    savedAuto: '自動保存済み',
    duplicateDoc: '複製',
    resetDoc: 'リセット',
    deleteDoc: '削除',
    recentDocsTitle: '最近の保存文書',
    importCsvExcel: 'CSV / Excel取込',
    addRow: '行を追加',
    subtotal: '小計',
    discount: '割引',
    tax: '消費税',
    total: '合計金額',
    taxLabelDefault: '消費税',
    toolNames: {
      quotation: '見積書メーカー',
      invoice: '請求書メーカー',
      receipt: '領収書メーカー',
      'transaction-statement': '納品書・取引明細書',
      contracts: '契約書・業務書式',
      'meeting-minutes': '議事録メーカー',
      'work-log': '業務日報メーカー',
      checklist: 'チェックリスト作成',
      templates: '文書テンプレート集',
    },
  },
  'zh-CN': {
    ...EN_DOCS_STRINGS,
    suiteLabel: '办公文档工作室',
    backToDocs: '文档与表单',
    localNotice: '仅保存在您的浏览器本地，不会上传到外部服务器。',
    editTab: '编辑',
    previewTab: '预览 (A4)',
    printPdf: '打印 / 保存 PDF',
    saveNow: '保存草稿',
    savedAuto: '已自动保存',
    duplicateDoc: '复制',
    resetDoc: '重置',
    deleteDoc: '删除',
    recentDocsTitle: '最近保存的文档',
    importCsvExcel: '导入 CSV / Excel',
    addRow: '添加项目',
    subtotal: '小计',
    discount: '折扣',
    tax: '税额',
    total: '总计',
    taxLabelDefault: '税率 (VAT)',
    toolNames: {
      quotation: '报价单生成器',
      invoice: '账单/发票生成器',
      receipt: '收据生成器',
      'transaction-statement': '交易明细单',
      contracts: '合同与办公表单',
      'meeting-minutes': '会议纪要生成器',
      'work-log': '工作日志生成器',
      checklist: '清单生成器',
      templates: '文档模板库',
    },
  },
  'fr-FR': {
    ...EN_DOCS_STRINGS,
    suiteLabel: 'Studio de documents',
    backToDocs: 'Documents',
    editTab: 'Modifier',
    previewTab: 'Aperçu (A4)',
    printPdf: 'Imprimer / PDF',
    saveNow: 'Enregistrer',
    savedAuto: 'Enregistré auto.',
    duplicateDoc: 'Dupliquer',
    resetDoc: 'Réinitialiser',
    deleteDoc: 'Supprimer',
    recentDocsTitle: 'Documents récents',
    importCsvExcel: 'Importer CSV / Excel',
    addRow: 'Ajouter une ligne',
    subtotal: 'Sous-total',
    discount: 'Remise',
    tax: 'Taxe',
    total: 'Total',
    taxLabelDefault: 'TVA',
    toolNames: {
      quotation: 'Générateur de devis',
      invoice: 'Générateur de factures',
      receipt: 'Générateur de reçus',
      'transaction-statement': 'Relevé de transactions',
      contracts: 'Contrats et formulaires',
      'meeting-minutes': 'Compte rendu',
      'work-log': 'Journal de travail',
      checklist: 'Liste de contrôle',
      templates: 'Modèles de documents',
    },
  },
  'fr-CA': {
    ...EN_DOCS_STRINGS,
    suiteLabel: 'Studio de documents',
    backToDocs: 'Documents',
    editTab: 'Modifier',
    previewTab: 'Aperçu (A4)',
    printPdf: 'Imprimer / PDF',
    saveNow: 'Enregistrer',
    savedAuto: 'Enregistré auto.',
    duplicateDoc: 'Dupliquer',
    resetDoc: 'Réinitialiser',
    deleteDoc: 'Supprimer',
    recentDocsTitle: 'Documents récents',
    importCsvExcel: 'Importer CSV / Excel',
    addRow: 'Ajouter une ligne',
    subtotal: 'Sous-total',
    discount: 'Remise',
    tax: 'Taxe',
    total: 'Total',
    taxLabelDefault: 'TPS / TVQ',
    toolNames: {
      quotation: 'Générateur de devis',
      invoice: 'Générateur de factures',
      receipt: 'Générateur de reçus',
      'transaction-statement': 'Relevé de transactions',
      contracts: 'Contrats et formulaires',
      'meeting-minutes': 'Compte rendu',
      'work-log': 'Journal de travail',
      checklist: 'Liste de contrôle',
      templates: 'Modèles de documents',
    },
  },
  'pt-BR': {
    ...EN_DOCS_STRINGS,
    suiteLabel: 'Estúdio de Documentos',
    backToDocs: 'Documentos',
    editTab: 'Editar',
    previewTab: 'Visualizar (A4)',
    printPdf: 'Imprimir / PDF',
    saveNow: 'Salvar rascunho',
    savedAuto: 'Salvo auto.',
    duplicateDoc: 'Duplicar',
    resetDoc: 'Limpar',
    deleteDoc: 'Excluir',
    recentDocsTitle: 'Documentos recentes',
    importCsvExcel: 'Importar CSV / Excel',
    addRow: 'Adicionar item',
    subtotal: 'Subtotal',
    discount: 'Desconto',
    tax: 'Imposto',
    total: 'Total',
    taxLabelDefault: 'Imposto',
    toolNames: {
      quotation: 'Gerador de Orçamentos',
      invoice: 'Gerador de Faturas',
      receipt: 'Gerador de Recibos',
      'transaction-statement': 'Extrato de Transações',
      contracts: 'Contratos e Formulários',
      'meeting-minutes': 'Ata de Reunião',
      'work-log': 'Diário de Trabalho',
      checklist: 'Lista de Verificação',
      templates: 'Modelos de Documentos',
    },
  },
  'es-ES': {
    ...EN_DOCS_STRINGS,
    suiteLabel: 'Estudio de Documentos',
    backToDocs: 'Documentos',
    editTab: 'Editar',
    previewTab: 'Vista previa (A4)',
    printPdf: 'Imprimir / PDF',
    saveNow: 'Guardar borrador',
    savedAuto: 'Guardado auto.',
    duplicateDoc: 'Duplicar',
    resetDoc: 'Restablecer',
    deleteDoc: 'Eliminar',
    recentDocsTitle: 'Documentos recientes',
    importCsvExcel: 'Importar CSV / Excel',
    addRow: 'Añadir línea',
    subtotal: 'Subtotal',
    discount: 'Descuento',
    tax: 'Impuesto',
    total: 'Total',
    taxLabelDefault: 'IVA',
    toolNames: {
      quotation: 'Generador de Presupuestos',
      invoice: 'Generador de Facturas',
      receipt: 'Generador de Recibos',
      'transaction-statement': 'Resumen de Operaciones',
      contracts: 'Contratos y Formularios',
      'meeting-minutes': 'Acta de Reunión',
      'work-log': 'Registro de Trabajo',
      checklist: 'Lista de Verificación',
      templates: 'Plantillas de Documentos',
    },
  },
};

export function getDocsSuiteStrings(locale: GlobalLocaleCode): DocsSuiteLocaleStrings {
  return DOCS_STRINGS_BY_LOCALE[locale] ?? EN_DOCS_STRINGS;
}
