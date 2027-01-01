import type {GlobalLocaleCode} from './globalCountries';

export type ExcelToolSlug =
  | 'functions'
  | 'formula-generator'
  | 'practice'
  | 'editor'
  | 'analyzer'
  | 'templates';

export interface ExcelToolMeta {
  slug: ExcelToolSlug;
  id: string;
  path: string;
  subCategory: string;
  icon: 'file-spreadsheet' | 'code' | 'table' | 'database' | 'percent' | 'layout-template';
  nameKo: string;
  descKo: string;
  seoTitleKo: string;
  seoDescKo: string;
  howToKo: string[];
  faqsKo: Array<{q: string; a: string}>;
  related: ExcelToolSlug[];
  keywords: string[];
}

export const EXCEL_SUITE_TOOLS: ExcelToolMeta[] = [
  {
    slug: 'functions',
    id: 'excel-functions',
    path: '/platform/excel/functions',
    subCategory: 'excel-functions',
    icon: 'file-spreadsheet',
    nameKo: '엑셀 함수 사전',
    descKo: 'SUM·IF·VLOOKUP·XLOOKUP·FILTER·DATEDIF 등 필수 엑셀 함수 40종의 문법·예제·유사 함수 사전',
    seoTitleKo: '엑셀 함수 사전 · 엑셀 함수 정리표 – 필수 40종 문법·예제·구분자 안내 | 인포킷',
    seoDescKo:
      'SUM, AVERAGE, IF, SUMIFS, VLOOKUP, XLOOKUP, INDEX/MATCH, FILTER, UNIQUE, DATEDIF 등 핵심 40종을 한눈에 보는 엑셀 함수 정리표와 쉬운 설명·인수·실무 예제, 국가별 인수 구분자(,/;)를 확인하세요.',
    howToKo: [
      '함수명이나 한글 키워드(예: 중복, 합계, 날짜)를 검색하세요.',
      '카테고리 버튼으로 기본 통계·조건 집계·찾기·텍스트·날짜 함수를 걸러 볼 수 있습니다.',
      '예제 수식의 복사 버튼을 눌러 Excel 또는 Google Sheets에 바로 붙여넣으세요.',
    ],
    faqsKo: [
      {
        q: '유럽 언어 Excel에서 쉼표(,) 수식이 오류가 나요.',
        a: '독일·프랑스·스페인·브라질 등 유럽 지역 Excel은 세미콜론(;)을 인수 구분자로 사용하며 함수명도 현지화됩니다. 상단 국가 설정에 맞춰 자동 변환 안내를 제공합니다.',
      },
      {
        q: 'XLOOKUP·FILTER 함수가 #NAME? 오류를 반환해요.',
        a: 'XLOOKUP, FILTER, UNIQUE, SORT는 Excel 365/2021 이상 또는 Google Sheets에서 지원됩니다. 구버전 Excel에서는 VLOOKUP 또는 INDEX+MATCH 조합을 사용하세요.',
      },
    ],
    related: ['formula-generator', 'practice', 'editor'],
    keywords: ['엑셀 함수', 'excel functions', 'SUM', 'IF', 'VLOOKUP', 'XLOOKUP', 'SUMIF', 'COUNTIF', 'FILTER', 'DATEDIF'],
  },
  {
    slug: 'formula-generator',
    id: 'excel-formula-generator',
    path: '/platform/excel/formula-generator',
    subCategory: 'formula-builder',
    icon: 'code',
    nameKo: '엑셀 수식 생성기',
    descKo: '원하는 작업을 자연어로 입력하거나 시나리오를 선택하면 규칙 기반으로 엑셀 수식과 해설을 생성합니다.',
    seoTitleKo: '엑셀 수식 생성기 – 조건별 수식 자동 조합·호환성 안내 | 인포킷',
    seoDescKo:
      '중복 찾기, 조건부 합계, 이번 달 매출 합산, 목록 불일치 확인, 문자열 결합 등 실무 엑셀 수식을 AI API 없이 즉시 생성하고 구조 해설과 Excel·Sheets 호환성을 확인하세요.',
    howToKo: [
      '자주 쓰는 시나리오 버튼을 클릭하거나 작업 내용을 한국어·영어로 입력하세요.',
      '열 문자(A, B), 행 범위(2~100), 기준값 또는 조건 문자를 원하는 대로 조정합니다.',
      '생성된 수식을 복사해 시트에 붙여넣고, 구버전 Excel 호환 메모를 함께 확인하세요.',
    ],
    faqsKo: [
      {
        q: 'AI API를 사용하나요?',
        a: '아니요. 외부 API 호출 없이 브라우저 내 규칙 기반 엔진으로 동작하며 개인 데이터나 입력 문구가 서버로 전송되지 않습니다.',
      },
      {
        q: '지원하지 않는 문장을 입력하면 어떻게 되나요?',
        a: '검증되지 않은 임의의 수식을 지어내지 않고 미지원 안내와 함께 선택 가능한 시나리오 목록을 표시합니다.',
      },
    ],
    related: ['functions', 'practice', 'editor'],
    keywords: ['엑셀 수식 생성기', 'formula generator', '중복 찾기', '조건부 합계', '불일치 찾기', 'COUNTIF', 'SUMIFS'],
  },
  {
    slug: 'practice',
    id: 'excel-practice-lab',
    path: '/platform/excel/practice',
    subCategory: 'excel-practice',
    icon: 'table',
    nameKo: '엑셀 실습실',
    descKo: '월별 매출표·급여표·재고표·성적표·출석부·가계부 예제 표를 직접 편집하며 핵심 함수를 실습합니다.',
    seoTitleKo: '엑셀 실습실 – 브라우저 표 편집·함수 결과 즉시 확인 | 인포킷',
    seoDescKo:
      '6종의 실무 예제 표를 직접 수정하고 행·열을 추가하며 SUM, AVERAGE, MIN, MAX, COUNT, IF, SUMIF, COUNTIF 수식 결과를 즉시 비교·다운로드하세요.',
    howToKo: [
      '상단 탭에서 실습할 예제 표(매출표·급여표·재고표·성적표·출석부·가계부)를 선택합니다.',
      '표 안의 셀을 클릭해 값을 바꾸거나 행/열을 추가·삭제해 보세요.',
      '추천 실습 수식을 클릭하거나 직접 =SUM(D2:D7) 형태로 입력해 계산 결과를 비교하세요.',
    ],
    faqsKo: [
      {
        q: '모든 엑셀 함수를 실행할 수 있나요?',
        a: '실습실은 안전성을 위해 eval/Function 없이 구현된 검증 함수(SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, COUNTBLANK, IF, SUMIF, COUNTIF, ROUND, ROUNDUP, ROUNDDOWN, LEN, CONCAT 및 사칙연산)를 지원합니다.',
      },
      {
        q: '수정된 표를 저장할 수 있나요?',
        a: 'CSV 다운로드 버튼으로 편집한 표를 즉시 파일로 내려받을 수 있으며 수식 인젝션 방지 처리도 지원합니다.',
      },
    ],
    related: ['functions', 'formula-generator', 'editor'],
    keywords: ['엑셀 실습', 'excel practice', '매출표', '성적표', '출석부', '가계부', 'SUM', 'SUMIF'],
  },
  {
    slug: 'editor',
    id: 'excel-csv-editor',
    path: '/platform/excel/editor',
    subCategory: 'data-editing',
    icon: 'database',
    nameKo: '엑셀·CSV 데이터 편집기',
    descKo: 'CSV·TSV·XLSX 업로드, 정렬·필터·중복 제거·빈 행 삭제·열 분리/결합·파일 병합 및 XLSX/CSV/TSV/JSON 변환',
    seoTitleKo: '엑셀·CSV 데이터 편집기 – 정렬·필터·중복 제거·XLSX 변환 | 인포킷',
    seoDescKo:
      '서버 업로드 없이 브라우저에서 CSV·TSV·XLSX 파일을 편집하세요. UTF-8/EUC-KR 한글 인코딩 감지, 정렬, 필터, 중복 제거, 열 분리·결합, 다중 파일 병합, XLSX/CSV/JSON 다운로드를 지원합니다.',
    howToKo: [
      'CSV, TSV, XLSX 파일을 업로드하거나 샘플 데이터를 불러오세요(최대 15MB).',
      '원본 데이터는 안전하게 보존되며 편집 탭에서 셀 수정, 정렬, 필터, 중복·빈 행 제거, 찾기/바꾸기, 열 분리·결합을 수행합니다.',
      '편집 결과를 CSV·TSV·JSON·XLSX로 내려받거나 데이터 분석실로 바로 보내 차트 통계를 확인하세요.',
    ],
    faqsKo: [
      {
        q: '한글 CSV 파일이 깨져 보여요.',
        a: '인코딩 자동 감지(UTF-8/BOM 우선, 오류 시 EUC-KR/CP949)를 지원하며 상단에서 인코딩을 수동으로 다시 선택할 수 있습니다.',
      },
      {
        q: '구버전 .xls 파일도 열 수 있나요?',
        a: '아니요. 현재 버전은 .csv, .tsv, .xlsx 형식만 지원하며 확장자뿐 아니라 XLSX ZIP 매직 바이트(PK)를 검증합니다.',
      },
    ],
    related: ['analyzer', 'templates', 'practice'],
    keywords: ['CSV 편집기', '엑셀 편집기', '중복 제거', 'CSV 병합', 'XLSX 변환', 'JSON 변환', 'EUC-KR'],
  },
  {
    slug: 'analyzer',
    id: 'excel-data-analyzer',
    path: '/platform/excel/analyzer',
    subCategory: 'data-analysis',
    icon: 'percent',
    nameKo: '데이터 분석실',
    descKo: 'CSV·XLSX 데이터를 자동 분석해 합계·평균·중앙값·중복/빈 셀·유형 판별·월별 집계와 막대/선/원 차트를 생성합니다.',
    seoTitleKo: '데이터 분석실 – CSV/엑셀 통계 요약·자동 차트·PDF 저장 | 인포킷',
    seoDescKo:
      '브라우저 안에서 CSV·XLSX의 행/열, 숫자 합계·평균·중앙값·최소/최대, 중복 수, 빈 셀 수, 카테고리 빈도, 월별 집계와 막대·선·원 차트를 생성하고 CSV/PDF로 저장하세요.',
    howToKo: [
      'CSV·TSV·XLSX 파일을 업로드하거나 데이터 편집기에서 편집 중인 표를 바로 가져오세요.',
      '자동 판별된 열 유형(숫자·날짜·텍스트)과 요약 통계, 상위/하위 값을 확인하세요.',
      '차트 유형(막대·선·원)을 전환하고 분석 요약 CSV 다운로드 또는 인쇄/PDF 저장을 이용하세요.',
    ],
    faqsKo: [
      {
        q: '문자가 섞인 열이 잘못 합산되지 않나요?',
        a: '엄격한 숫자 파싱을 통과한 값이 80% 이상일 때만 숫자 열로 판별하며, 숫자가 아닌 셀은 합계·평균·중앙값 계산에서 제외됩니다.',
      },
      {
        q: '분석 결과 PDF는 어떻게 저장하나요?',
        a: '“PDF로 인쇄/저장” 버튼을 누른 뒤 브라우저 인쇄 대화상자에서 “PDF로 저장”을 선택하면 깔끔한 보고서로 저장됩니다.',
      },
    ],
    related: ['editor', 'templates', 'functions'],
    keywords: ['데이터 분석', 'CSV 차트', '막대그래프', '원그래프', '중앙값', '통계 분석'],
  },
  {
    slug: 'templates',
    id: 'excel-template-library',
    path: '/platform/excel/templates',
    subCategory: 'excel-templates',
    icon: 'layout-template',
    nameKo: '엑셀 템플릿 라이브러리',
    descKo: '월간/연간 가계부·매출·매입표·재고표·연차·업무 진행표 등 17종 실무 양식을 XLSX/CSV로 즉시 다운로드합니다.',
    seoTitleKo: '엑셀 템플릿 라이브러리 – 가계부·매출·연차·급여 양식 17종 | 인포킷',
    seoDescKo:
      '국가별 언어·통화·날짜 형식이 적용된 17종 무료 엑셀 양식(월간 가계부, 매출·매입, 연차 관리, 업무 진행표, 재고, 근태, 급여 등)을 미리보고 XLSX/CSV로 바로 다운로드하세요.',
    howToKo: [
      '분류 필터(개인·영업·인사·운영)로 원하는 양식을 찾으세요.',
      '“미리보기”를 눌러 열 구성과 샘플 행, 사용 방법을 먼저 확인합니다.',
      'XLSX 또는 CSV로 다운로드하거나 데이터 편집기에서 바로 열어 맞춤 편집할 수 있습니다.',
    ],
    faqsKo: [
      {
        q: '해외 국가 통화와 날짜 형식도 지원하나요?',
        a: '네. 선택한 국가/언어 설정에 따라 KRW·USD·GBP·EUR·JPY·CNY·CAD·AUD·INR·BRL 통화와 현지 날짜 표기 형식이 자동 적용됩니다.',
      },
      {
        q: '다운로드한 파일을 수정해서 써도 되나요?',
        a: '모든 템플릿은 회원가입 없이 무료로 내려받아 개인·업무용으로 자유롭게 편집할 수 있습니다.',
      },
    ],
    related: ['editor', 'analyzer', 'practice'],
    keywords: ['엑셀 템플릿', '가계부 양식', '매출표 양식', '재고 관리표', '근태 관리표', '급여 관리표'],
  },
];

export interface ExcelSuiteLocaleStrings {
  suiteLabel: string;
  backToExcel: string;
  copy: string;
  copied: string;
  reset: string;
  downloadCsv: string;
  downloadXlsx: string;
  downloadTsv: string;
  downloadJson: string;
  printPdf: string;
  uploadPrompt: string;
  loadSample: string;
  searchPlaceholder: string;
  howToTitle: string;
  faqTitle: string;
  relatedTitle: string;
  localNotice: string;
  allFilter: string;
  formulaSafeToggle: string;
  openInAnalyzer: string;
  openInEditor: string;
  barChart: string;
  lineChart: string;
  pieChart: string;
  preview: string;
  toolNames: Record<ExcelToolSlug, string>;
  toolDescs: Record<ExcelToolSlug, string>;
}

const EN_STRINGS: ExcelSuiteLocaleStrings = {
  suiteLabel: 'Excel & Data Workspace',
  backToExcel: 'Excel Tools',
  copy: 'Copy',
  copied: 'Copied',
  reset: 'Reset',
  downloadCsv: 'Download CSV',
  downloadXlsx: 'Download XLSX',
  downloadTsv: 'Download TSV',
  downloadJson: 'Download JSON',
  printPdf: 'Print / Save PDF',
  uploadPrompt: 'Upload CSV, TSV, or XLSX (max 15MB)',
  loadSample: 'Load Sample',
  searchPlaceholder: 'Search functions, keywords, or templates…',
  howToTitle: 'How to use',
  faqTitle: 'Frequently Asked Questions',
  relatedTitle: 'Related Tools',
  localNotice: 'All files and formulas run locally in your browser — nothing is uploaded.',
  allFilter: 'All',
  formulaSafeToggle: 'Formula-injection protection on CSV export',
  openInAnalyzer: 'Send to Data Analyzer',
  openInEditor: 'Open in Editor',
  barChart: 'Bar',
  lineChart: 'Line',
  pieChart: 'Pie',
  preview: 'Preview',
  toolNames: {
    functions: 'Excel Function Dictionary',
    'formula-generator': 'Excel Formula Generator',
    practice: 'Excel Practice Lab',
    editor: 'Excel / CSV Data Editor',
    analyzer: 'Data Analyzer & Charts',
    templates: 'Excel Template Library',
  },
  toolDescs: {
    functions: '40 essential Excel functions with syntax, examples, and locale separators',
    'formula-generator': 'Rule-based formula builder with plain-language explanations',
    practice: 'Edit 6 sample spreadsheets and test live verified formulas',
    editor: 'Edit, sort, filter, dedupe, split/merge, and convert CSV/TSV/XLSX',
    analyzer: 'Automatic column stats, medians, frequencies, and Bar/Line/Pie charts',
    templates: '17 ready-to-download localized XLSX & CSV business templates',
  },
};

export const EXCEL_SUITE_STRINGS: Record<GlobalLocaleCode, ExcelSuiteLocaleStrings> = {
  'ko-KR': {
    suiteLabel: '엑셀 및 데이터 생산성 작업실',
    backToExcel: '엑셀 도구',
    copy: '복사',
    copied: '복사됨',
    reset: '초기화',
    downloadCsv: 'CSV 다운로드',
    downloadXlsx: 'XLSX 다운로드',
    downloadTsv: 'TSV 다운로드',
    downloadJson: 'JSON 다운로드',
    printPdf: 'PDF로 인쇄/저장',
    uploadPrompt: 'CSV·TSV·XLSX 파일 업로드 (최대 15MB)',
    loadSample: '샘플 불러오기',
    searchPlaceholder: '함수명·키워드·템플릿 검색…',
    howToTitle: '사용 방법',
    faqTitle: '자주 묻는 질문',
    relatedTitle: '연결된 관련 도구',
    localNotice: '모든 파일과 수식은 브라우저 내부에서만 처리되며 외부 서버로 전송되지 않습니다.',
    allFilter: '전체',
    formulaSafeToggle: 'CSV 내보내기 시 수식 인젝션 방지 적용',
    openInAnalyzer: '데이터 분석실로 보내기',
    openInEditor: '편집기에서 열기',
    barChart: '막대그래프',
    lineChart: '선그래프',
    pieChart: '원그래프',
    preview: '미리보기',
    toolNames: {
      functions: '엑셀 함수 사전',
      'formula-generator': '엑셀 수식 생성기',
      practice: '엑셀 실습실',
      editor: '엑셀·CSV 데이터 편집기',
      analyzer: '데이터 분석실',
      templates: '엑셀 템플릿 라이브러리',
    },
    toolDescs: {
      functions: '필수 엑셀 함수 40종의 문법·인수·예제·유사 함수 사전',
      'formula-generator': '자연어 작업 설명을 규칙 기반 엑셀 수식으로 변환',
      practice: '6종 실무 표를 직접 수정하며 핵심 함수를 즉시 실습',
      editor: 'CSV·TSV·XLSX 편집, 정렬, 필터, 중복 제거, 병합 및 변환',
      analyzer: '통계 요약·중앙값·유형 판별 및 막대/선/원 차트 자동 생성',
      templates: '가계부·매출·매입·연차·업무 진행표 등 17종 양식 다운로드',
    },
  },
  'en-US': EN_STRINGS,
  'en-GB': EN_STRINGS,
  'en-CA': EN_STRINGS,
  'en-AU': EN_STRINGS,
  'en-IN': EN_STRINGS,
  'de-DE': {
    ...EN_STRINGS,
    suiteLabel: 'Excel- & Daten-Arbeitsbereich',
    backToExcel: 'Excel-Tools',
    copy: 'Kopieren',
    copied: 'Kopiert',
    reset: 'Zurücksetzen',
    downloadCsv: 'CSV herunterladen',
    downloadXlsx: 'XLSX herunterladen',
    downloadTsv: 'TSV herunterladen',
    downloadJson: 'JSON herunterladen',
    printPdf: 'Drucken / PDF',
    uploadPrompt: 'CSV, TSV oder XLSX hochladen (max. 15 MB)',
    loadSample: 'Beispieldaten',
    searchPlaceholder: 'Funktionen, Stichwörter oder Vorlagen suchen…',
    howToTitle: 'Anleitung',
    faqTitle: 'Häufige Fragen',
    relatedTitle: 'Verwandte Tools',
    localNotice: 'Alle Dateien werden lokal im Browser verarbeitet – kein Upload.',
    allFilter: 'Alle',
    formulaSafeToggle: 'Schutz vor Formel-Injektion beim CSV-Export',
    openInAnalyzer: 'Im Daten-Analyser öffnen',
    openInEditor: 'Im Editor öffnen',
    barChart: 'Balken',
    lineChart: 'Linie',
    pieChart: 'Kreis',
    preview: 'Vorschau',
    toolNames: {
      functions: 'Excel-Funktionslexikon',
      'formula-generator': 'Excel-Formelgenerator',
      practice: 'Excel-Übungslabor',
      editor: 'Excel-/CSV-Dateneditor',
      analyzer: 'Datenanalyse & Diagramme',
      templates: 'Excel-Vorlagen',
    },
  },
  'ja-JP': {
    ...EN_STRINGS,
    suiteLabel: 'Excel・データ作業室',
    backToExcel: 'Excelツール',
    copy: 'コピー',
    copied: 'コピー済み',
    reset: 'リセット',
    downloadCsv: 'CSVダウンロード',
    downloadXlsx: 'XLSXダウンロード',
    downloadTsv: 'TSVダウンロード',
    downloadJson: 'JSONダウンロード',
    printPdf: '印刷 / PDF保存',
    uploadPrompt: 'CSV・TSV・XLSXファイルをアップロード（最大15MB）',
    loadSample: 'サンプル読込',
    searchPlaceholder: '関数名・キーワード・テンプレートを検索…',
    howToTitle: '使い方',
    faqTitle: 'よくある質問',
    relatedTitle: '関連ツール',
    localNotice: 'すべての処理はブラウザ内で完結し、サーバーへ送信されません。',
    allFilter: 'すべて',
    openInAnalyzer: 'データ分析室へ送る',
    openInEditor: 'エディタで開く',
    barChart: '棒グラフ',
    lineChart: '折れ線',
    pieChart: '円グラフ',
    preview: 'プレビュー',
    toolNames: {
      functions: 'Excel関数辞典',
      'formula-generator': 'Excel数式ジェネレーター',
      practice: 'Excel実習ラボ',
      editor: 'Excel・CSVエディタ',
      analyzer: 'データ分析・グラフ',
      templates: 'Excelテンプレート',
    },
  },
  'zh-CN': {
    ...EN_STRINGS,
    suiteLabel: 'Excel 与数据工作台',
    backToExcel: 'Excel 工具',
    copy: '复制',
    copied: '已复制',
    reset: '重置',
    downloadCsv: '下载 CSV',
    downloadXlsx: '下载 XLSX',
    downloadTsv: '下载 TSV',
    downloadJson: '下载 JSON',
    printPdf: '打印 / 存为 PDF',
    uploadPrompt: '上传 CSV、TSV 或 XLSX（最大 15MB）',
    loadSample: '加载示例',
    searchPlaceholder: '搜索函数、关键词或模板…',
    howToTitle: '使用方法',
    faqTitle: '常见问题',
    relatedTitle: '相关工具',
    localNotice: '所有文件均在浏览器本地处理，不会上传至任何服务器。',
    allFilter: '全部',
    openInAnalyzer: '发送至数据分析',
    openInEditor: '在编辑器打开',
    barChart: '柱状图',
    lineChart: '折线图',
    pieChart: '饼图',
    preview: '预览',
    toolNames: {
      functions: 'Excel 函数词典',
      'formula-generator': 'Excel 公式生成器',
      practice: 'Excel 练习室',
      editor: 'Excel/CSV 编辑器',
      analyzer: '数据分析与图表',
      templates: 'Excel 模板库',
    },
  },
  'fr-FR': {
    ...EN_STRINGS,
    suiteLabel: 'Espace Excel & Données',
    backToExcel: 'Outils Excel',
    copy: 'Copier',
    copied: 'Copié',
    reset: 'Réinitialiser',
    downloadCsv: 'Télécharger CSV',
    downloadXlsx: 'Télécharger XLSX',
    printPdf: 'Imprimer / PDF',
    allFilter: 'Tous',
    barChart: 'Barres',
    lineChart: 'Ligne',
    pieChart: 'Secteurs',
    preview: 'Aperçu',
    toolNames: {
      functions: 'Dictionnaire de fonctions Excel',
      'formula-generator': 'Générateur de formules Excel',
      practice: 'Atelier pratique Excel',
      editor: 'Éditeur Excel / CSV',
      analyzer: 'Analyse de données',
      templates: 'Modèles Excel',
    },
  },
  'fr-CA': {
    ...EN_STRINGS,
    suiteLabel: 'Espace Excel & Données',
    backToExcel: 'Outils Excel',
    copy: 'Copier',
    copied: 'Copié',
    reset: 'Réinitialiser',
    downloadCsv: 'Télécharger CSV',
    downloadXlsx: 'Télécharger XLSX',
    printPdf: 'Imprimer / PDF',
    allFilter: 'Tous',
    barChart: 'Barres',
    lineChart: 'Ligne',
    pieChart: 'Secteurs',
    preview: 'Aperçu',
    toolNames: {
      functions: 'Dictionnaire de fonctions Excel',
      'formula-generator': 'Générateur de formules Excel',
      practice: 'Atelier pratique Excel',
      editor: 'Éditeur Excel / CSV',
      analyzer: 'Analyse de données',
      templates: 'Modèles Excel',
    },
  },
  'pt-BR': {
    ...EN_STRINGS,
    suiteLabel: 'Espaço Excel e Dados',
    backToExcel: 'Ferramentas Excel',
    copy: 'Copiar',
    copied: 'Copiado',
    reset: 'Limpar',
    downloadCsv: 'Baixar CSV',
    downloadXlsx: 'Baixar XLSX',
    printPdf: 'Imprimir / PDF',
    allFilter: 'Todos',
    barChart: 'Barras',
    lineChart: 'Linha',
    pieChart: 'Pizza',
    preview: 'Prévia',
    toolNames: {
      functions: 'Dicionário de Funções Excel',
      'formula-generator': 'Gerador de Fórmulas Excel',
      practice: 'Laboratório Excel',
      editor: 'Editor Excel / CSV',
      analyzer: 'Análise de Dados',
      templates: 'Modelos Excel',
    },
  },
  'es-ES': {
    ...EN_STRINGS,
    suiteLabel: 'Espacio Excel y Datos',
    backToExcel: 'Herramientas Excel',
    copy: 'Copiar',
    copied: 'Copiado',
    reset: 'Restablecer',
    downloadCsv: 'Descargar CSV',
    downloadXlsx: 'Descargar XLSX',
    printPdf: 'Imprimir / PDF',
    allFilter: 'Todos',
    barChart: 'Barras',
    lineChart: 'Línea',
    pieChart: 'Circular',
    preview: 'Vista previa',
    toolNames: {
      functions: 'Diccionario de Funciones Excel',
      'formula-generator': 'Generador de Fórmulas Excel',
      practice: 'Laboratorio Excel',
      editor: 'Editor Excel / CSV',
      analyzer: 'Análisis de Datos',
      templates: 'Plantillas Excel',
    },
  },
};

export function getExcelSuiteStrings(locale: GlobalLocaleCode): ExcelSuiteLocaleStrings {
  return EXCEL_SUITE_STRINGS[locale] ?? EN_STRINGS;
}

export function getExcelToolMetaBySlug(slug: string): ExcelToolMeta | undefined {
  return EXCEL_SUITE_TOOLS.find((t) => t.slug === slug);
}

export function isExcelToolSlug(value: string): value is ExcelToolSlug {
  return EXCEL_SUITE_TOOLS.some((t) => t.slug === value);
}
