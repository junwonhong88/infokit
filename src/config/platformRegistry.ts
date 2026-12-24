import {TOOLS_CATALOG, type ToolItem} from './catalog';
import {COMMON_TOOLS_CATALOG, type CommonToolDefinition} from './commonToolsCatalog';
import {
  GLOBAL_COUNTRIES,
  GLOBAL_COUNTRY_ORDER,
  GLOBAL_LOCALES,
  type GlobalCountryCode,
  type GlobalLocaleCode,
} from './globalCountries';
import {GLOBAL_TOOLS_CATALOG, type GlobalToolDefinition} from './globalToolsCatalog';
import {getLocalizedSharedTool} from './sharedToolsI18n';
import {
  EXCEL_SUITE_TOOLS,
  getExcelSuiteStrings,
  type ExcelToolMeta,
  type ExcelToolSlug,
} from './excelSuiteMeta';
import {
  DOCS_SUITE_TOOLS,
  getDocsSuiteStrings,
  type DocsToolMeta,
  type DocsToolSlug,
} from './docsSuiteMeta';
import {
  PRODUCTIVITY_SUITE_TOOLS,
  type ProductivityToolMeta,
  type ProductivityToolSlug,
} from './productivityMeta';
import {getProductivityStrings} from './productivityI18n';

/**
 * Long-term Infokit platform taxonomy.
 * Only categories with `status === 'available'` are rendered as interactive
 * navigation/routes; `planned` categories are schema-ready for future stages.
 */
export type PlatformTopCategoryId =
  | 'calculators'
  | 'excel'
  | 'docs'
  | 'pdf-files'
  | 'life-tools'
  | 'productivity'
  | 'business'
  | 'ai-studio'
  | 'templates';

export type LivePlatformCategoryId = 'excel' | 'docs' | 'pdf-files' | 'life-tools' | 'productivity';

export type PlatformToolStatus = 'available' | 'coming_soon' | 'planned';

export type PlatformToolSource = 'kr' | 'regional' | 'global' | 'excel' | 'docs-suite' | 'productivity-suite';

export type PlatformIconKey =
  | 'calculator'
  | 'sheet'
  | 'file-text'
  | 'layers'
  | 'check-square'
  | 'briefcase'
  | 'sparkles'
  | 'layout-template'
  | 'file-spreadsheet'
  | 'database'
  | 'table'
  | 'file-pdf'
  | 'image'
  | 'qr-code'
  | 'type'
  | 'code'
  | 'clock'
  | 'shuffle'
  | 'arrow-left-right'
  | 'percent'
  | 'coins';

export interface PlatformSubCategoryDefinition {
  id: string;
  label: string;
  description: string;
  status: PlatformToolStatus;
  sortOrder: number;
}

export interface PlatformCategoryLocaleCopy {
  label: string;
  shortDesc: string;
  description: string;
  viewAllLabel: string;
  seoTitle: string;
  seoDescription: string;
  subCategories?: Record<string, string>;
}

export interface PlatformTopCategoryDefinition {
  id: PlatformTopCategoryId;
  path: string;
  icon: PlatformIconKey;
  status: PlatformToolStatus;
  showOnHome: boolean;
  sortOrder: number;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  subCategories: PlatformSubCategoryDefinition[];
  labels: Record<GlobalLocaleCode, PlatformCategoryLocaleCopy>;
}

/**
 * Common unified tool record shared across catalogs, search, category pages,
 * related tools, and homepage preview sections.
 */
export interface PlatformToolEntry {
  id: string;
  name: string;
  description: string;
  icon: PlatformIconKey;
  topCategory: PlatformTopCategoryId;
  subCategory: string;
  url: string;
  supportedCountries: GlobalCountryCode[];
  supportedLocales: GlobalLocaleCode[];
  visible: boolean;
  showOnHome: boolean;
  featured: boolean;
  sortOrder: number;
  status: PlatformToolStatus;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  source: PlatformToolSource;
  originalId: string;
}

/**
 * Stage 2+ extension contracts (schema only — zero auth/cloud storage in Stage 1).
 */
export interface WorkspaceToolRef {
  toolId: string;
  pinnedAt?: number;
  lastUsedAt?: number;
  customOrder?: number;
}

export interface PlatformWorkflowStep {
  id: string;
  toolId: string;
  title: string;
  inputMapping?: Record<string, string>;
}

export interface UserWorkspaceSnapshot {
  version: 1;
  locale: GlobalLocaleCode;
  country: GlobalCountryCode;
  favorites: WorkspaceToolRef[];
  recent: WorkspaceToolRef[];
  savedTemplateIds: string[];
  workflows: Array<{
    id: string;
    name: string;
    steps: PlatformWorkflowStep[];
    updatedAt: number;
  }>;
}

const ALL_COUNTRIES: GlobalCountryCode[] = [...GLOBAL_COUNTRY_ORDER];
const ALL_LOCALES: GlobalLocaleCode[] = Object.keys(GLOBAL_LOCALES) as GlobalLocaleCode[];

const EN_EXCEL_COPY: PlatformCategoryLocaleCopy = {
  label: 'Excel & Data Tools',
  shortDesc: 'CSV viewers, spreadsheet conversion, and structured data utilities',
  description:
    'Inspect CSV and JSON files directly in your browser, convert spreadsheet data cleanly, and run tabular calculations with zero uploads.',
  viewAllLabel: 'View all Excel tools',
  seoTitle: 'Excel & Data Tools – CSV Viewer, JSON Viewer & Conversion | infokit',
  seoDescription:
    'Free browser-local Excel and data productivity tools: CSV viewer, JSON file viewer, data conversion, and spreadsheet-friendly utilities with no sign-up.',
  subCategories: {
    'excel-functions': 'Excel Functions',
    'formula-builder': 'Formula Builder',
    'excel-practice': 'Excel Practice',
    'data-editing': 'Data Editing',
    'csv-conversion': 'CSV & File Conversion',
    'data-analysis': 'Data Analysis',
    'excel-templates': 'Excel Templates',
  },
};

const EN_DOCS_COPY: PlatformCategoryLocaleCopy = {
  label: 'Work Documents',
  shortDesc: 'PDF merge, split, rotate, convert, and ready-to-print documents',
  description:
    'Merge, split, convert, and inspect PDF files locally in your browser without uploading sensitive work documents to any server.',
  viewAllLabel: 'View all Document tools',
  seoTitle: 'Work Document & PDF Tools – Merge, Split, Convert & Forms | infokit',
  seoDescription:
    'Free browser-local document and PDF productivity tools for merging, splitting, rotating, extracting pages, and converting images to PDF safely.',
  subCategories: {
    'quotes-invoices': 'Quotes & Invoices',
    'statements-receipts': 'Statements & Receipts',
    'contracts-forms': 'Contracts & Business Forms',
    'minutes-logs': 'Meeting Notes & Work Logs',
    'schedules-checklists': 'Schedules & Checklists',
    'doc-conversion-pdf': 'Document Conversion & PDF',
  },
};

const EN_LIFE_COPY: PlatformCategoryLocaleCopy = {
  label: 'Life & File Tools',
  shortDesc: 'Image, text, QR code, time, unit, random, and file utilities',
  description:
    'Everyday browser-local tools for image compression and resizing, QR codes, text counting, timers, unit conversions, random pickers, and file sizes.',
  viewAllLabel: 'View all Life tools',
  seoTitle: 'Life & File Tools – Image, Text, QR, Time & Unit Utilities | infokit',
  seoDescription:
    'Free everyday online utilities for image editing, text processing, QR codes, time and date tools, unit converters, random generators, and developer helpers.',
  subCategories: {
    pdf: 'PDF',
    image: 'Image',
    text: 'Text',
    'qr-barcode': 'QR & Barcode',
    'time-date': 'Time & Date',
    'unit-conversion': 'Unit Conversion',
    'random-generators': 'Random & Generators',
    'file-management': 'File Management',
  },
};

const PLANNED_EMPTY_COPY = (label: string, shortDesc: string): PlatformCategoryLocaleCopy => ({
  label,
  shortDesc,
  description: shortDesc,
  viewAllLabel: label,
  seoTitle: `${label} | infokit`,
  seoDescription: shortDesc,
});

export const PLATFORM_TOP_CATEGORIES: PlatformTopCategoryDefinition[] = [
  {
    id: 'calculators',
    path: '/tools',
    icon: 'calculator',
    status: 'available',
    showOnHome: false,
    sortOrder: 10,
    accentBg: 'bg-[#EEF4FC]',
    accentBorder: 'border-[#D5E4F7]',
    accentText: 'text-[#2B63B8]',
    subCategories: [
      {id: 'salary-labor', label: '급여·노동', description: '월급·시급·주휴·연차·퇴직금 계산기', status: 'available', sortOrder: 10},
      {id: 'tax-insurance', label: '세금·보험', description: '4대보험·세후급여·프리랜서·부가세·종소세', status: 'available', sortOrder: 20},
      {id: 'finance-loan', label: '금융·대출', description: '대출이자·상환비교·예적금·DSR·배당금', status: 'available', sortOrder: 30},
      {id: 'real-estate', label: '부동산', description: '주담대·전세대출·전월세·중개보수·취득세', status: 'available', sortOrder: 40},
      {id: 'automotive', label: '자동차', description: '할부·취득세·자동차세·유지비·구매비교', status: 'available', sortOrder: 50},
      {id: 'life-calc', label: '생활 계산', description: '퍼센트·할인·날짜·전기요금·건강·반려동물', status: 'available', sortOrder: 60},
      {id: 'global-calc', label: '글로벌 계산기', description: '환율·단위·국가별 세금 및 공통 계산기', status: 'available', sortOrder: 70},
    ],
    labels: {
      'ko-KR': PLANNED_EMPTY_COPY('계산기', '급여·세금·금융·부동산·자동차·생활·글로벌 계산기 모음'),
      'en-US': PLANNED_EMPTY_COPY('Calculators', 'Salary, tax, finance, real estate, auto, life, and global calculators'),
      'en-GB': PLANNED_EMPTY_COPY('Calculators', 'Salary, tax, finance, real estate, auto, life, and global calculators'),
      'de-DE': PLANNED_EMPTY_COPY('Rechner', 'Gehalt, Steuern, Finanzen, Immobilien, Auto und Alltagsrechner'),
      'ja-JP': PLANNED_EMPTY_COPY('計算機', '給与・税金・金融・不動産・自動車・生活・グローバル計算ツール'),
      'zh-CN': PLANNED_EMPTY_COPY('计算器', '薪资、税务、金融、房产、汽车、生活与全球通用计算器'),
      'fr-FR': PLANNED_EMPTY_COPY('Calculateurs', 'Salaire, impôts, finance, immobilier, auto et vie quotidienne'),
      'en-CA': PLANNED_EMPTY_COPY('Calculators', 'Salary, tax, finance, real estate, auto, life, and global calculators'),
      'fr-CA': PLANNED_EMPTY_COPY('Calculateurs', 'Salaire, impôts, finance, immobilier, auto et vie quotidienne'),
      'en-AU': PLANNED_EMPTY_COPY('Calculators', 'Salary, tax, finance, real estate, auto, life, and global calculators'),
      'en-IN': PLANNED_EMPTY_COPY('Calculators', 'Salary, tax, finance, real estate, auto, life, and global calculators'),
      'pt-BR': PLANNED_EMPTY_COPY('Calculadoras', 'Salário, impostos, finanças, imóveis, auto e uso diário'),
      'es-ES': PLANNED_EMPTY_COPY('Calculadoras', 'Salario, impuestos, finanzas, vivienda, auto y uso diario'),
    },
  },
  {
    id: 'excel',
    path: '/platform/excel',
    icon: 'file-spreadsheet',
    status: 'available',
    showOnHome: true,
    sortOrder: 20,
    accentBg: 'bg-[#EAF6F1]',
    accentBorder: 'border-[#CBE9DC]',
    accentText: 'text-[#247A59]',
    subCategories: [
      {id: 'excel-functions', label: '엑셀 함수', description: '필수 엑셀 함수 40종 문법·예제 사전', status: 'available', sortOrder: 10},
      {id: 'formula-builder', label: '수식 생성', description: '규칙 기반 자연어 엑셀 수식 생성기', status: 'available', sortOrder: 20},
      {id: 'excel-practice', label: '엑셀 실습', description: '6종 실무 표 편집·함수 계산 실습실', status: 'available', sortOrder: 30},
      {id: 'data-editing', label: '데이터 편집', description: 'CSV·TSV·XLSX 편집·정렬·필터·중복 제거', status: 'available', sortOrder: 40},
      {id: 'csv-conversion', label: 'CSV 및 파일 변환', description: '엑셀·CSV·TSV·JSON 데이터 변환 및 병합', status: 'available', sortOrder: 50},
      {id: 'data-analysis', label: '데이터 분석', description: '통계 요약·중앙값·유형 판별 및 차트', status: 'available', sortOrder: 60},
      {id: 'excel-templates', label: '엑셀 템플릿', description: '14종 국가별 XLSX/CSV 서식 라이브러리', status: 'available', sortOrder: 70},
    ],
    labels: {
      'ko-KR': {
        label: '엑셀 도구',
        shortDesc: 'CSV·JSON 열람, 엑셀 데이터 변환, 표 정리 및 분석 도구',
        description:
          '서버 업로드 없이 브라우저 안에서 엑셀·CSV·JSON 데이터를 안전하게 열람·변환하고, 텍스트 정리 및 비율·평균 분석 도구까지 함께 활용할 수 있습니다.',
        viewAllLabel: '엑셀 도구 전체 보기',
        seoTitle: '엑셀 도구 – CSV·JSON 뷰어 및 엑셀 데이터 변환기 | 인포킷',
        seoDescription:
          '인포킷의 엑셀·CSV 데이터 변환기, CSV 파일 뷰어, JSON 파일 뷰어, 중복 줄 제거·정렬 및 데이터 분석 도구를 회원가입 없이 무료로 이용하세요.',
        subCategories: {
          'excel-functions': '엑셀 함수',
          'formula-builder': '수식 생성',
          'excel-practice': '엑셀 실습',
          'data-editing': '데이터 편집',
          'csv-conversion': 'CSV 및 파일 변환',
          'data-analysis': '데이터 분석',
          'excel-templates': '엑셀 템플릿',
        },
      },
      'en-US': EN_EXCEL_COPY,
      'en-GB': EN_EXCEL_COPY,
      'en-CA': EN_EXCEL_COPY,
      'en-AU': EN_EXCEL_COPY,
      'en-IN': EN_EXCEL_COPY,
      'de-DE': {
        label: 'Excel & Daten-Tools',
        shortDesc: 'CSV-Viewer, JSON-Viewer, Dateikonvertierung und Datenanalyse',
        description:
          'Prüfen und verarbeiten Sie CSV- und JSON-Daten lokal im Browser – ohne Datei-Upload und ohne Anmeldung.',
        viewAllLabel: 'Alle Excel-Tools ansehen',
        seoTitle: 'Excel- & Daten-Tools – CSV-Viewer & Konvertierung | infokit',
        seoDescription: 'Kostenlose Browser-Tools für CSV, JSON, Textbereinigung und Datenanalyse.',
        subCategories: {
          'data-editing': 'Datenbearbeitung',
          'csv-conversion': 'CSV & Dateikonvertierung',
          'data-analysis': 'Datenanalyse',
        },
      },
      'ja-JP': {
        label: 'Excel・データツール',
        shortDesc: 'CSV・JSONビューア、データ変換、表整理・分析ツール',
        description:
          'ファイルをサーバーへ送信せず、ブラウザ内でCSV・JSONデータの確認や変換・整理が安全に行えます。',
        viewAllLabel: 'Excelツールをすべて見る',
        seoTitle: 'Excel・データツール – CSV/JSONビューア・変換 | infokit',
        seoDescription: '登録不要・ブラウザ完結で使えるCSV/JSON確認・変換・データ整理ツール。',
        subCategories: {
          'data-editing': 'データ編集',
          'csv-conversion': 'CSV・ファイル変換',
          'data-analysis': 'データ分析',
        },
      },
      'zh-CN': {
        label: 'Excel 与数据工具',
        shortDesc: 'CSV/JSON 查看器、数据转换与表格整理分析',
        description: '无需上传文件，直接在浏览器本地查看、转换并整理 CSV 与 JSON 数据。',
        viewAllLabel: '查看全部 Excel 工具',
        seoTitle: 'Excel 与数据工具 – CSV/JSON 查看与转换 | infokit',
        seoDescription: '免费、无需注册、浏览器本地处理的 CSV/JSON 查看与数据分析工具。',
        subCategories: {
          'data-editing': '数据编辑',
          'csv-conversion': 'CSV 与文件转换',
          'data-analysis': '数据分析',
        },
      },
      'fr-FR': {
        label: 'Outils Excel & Données',
        shortDesc: 'Visionneuse CSV/JSON, conversion et analyse de données',
        description:
          'Consultez, convertissez et nettoyez vos fichiers CSV et JSON localement dans votre navigateur.',
        viewAllLabel: 'Voir tous les outils Excel',
        seoTitle: 'Outils Excel & Données – CSV, JSON et conversion | infokit',
        seoDescription: 'Outils gratuits locaux pour CSV, JSON, nettoyage de texte et calculs.',
        subCategories: {
          'data-editing': 'Édition de données',
          'csv-conversion': 'Conversion CSV',
          'data-analysis': 'Analyse de données',
        },
      },
      'fr-CA': {
        label: 'Outils Excel & Données',
        shortDesc: 'Visionneuse CSV/JSON, conversion et analyse de données',
        description:
          'Consultez, convertissez et nettoyez vos fichiers CSV et JSON localement dans votre navigateur.',
        viewAllLabel: 'Voir tous les outils Excel',
        seoTitle: 'Outils Excel & Données – CSV, JSON et conversion | infokit',
        seoDescription: 'Outils gratuits locaux pour CSV, JSON, nettoyage de texte et calculs.',
        subCategories: {
          'data-editing': 'Édition de données',
          'csv-conversion': 'Conversion CSV',
          'data-analysis': 'Analyse de données',
        },
      },
      'pt-BR': {
        label: 'Excel e Dados',
        shortDesc: 'Visualizador CSV/JSON, conversão e análise de dados',
        description:
          'Visualize, converta e organize arquivos CSV e JSON localmente no navegador sem enviar dados.',
        viewAllLabel: 'Ver todas as ferramentas Excel',
        seoTitle: 'Ferramentas de Excel e Dados – CSV e JSON | infokit',
        seoDescription: 'Ferramentas gratuitas no navegador para CSV, JSON e análise de dados.',
        subCategories: {
          'data-editing': 'Edição de dados',
          'csv-conversion': 'Conversão CSV',
          'data-analysis': 'Análise de dados',
        },
      },
      'es-ES': {
        label: 'Excel y Datos',
        shortDesc: 'Visor CSV/JSON, conversión y análisis de datos',
        description:
          'Inspecciona, convierte y limpia archivos CSV y JSON directamente en tu navegador sin subidas.',
        viewAllLabel: 'Ver todas las herramientas Excel',
        seoTitle: 'Herramientas de Excel y Datos – CSV y JSON | infokit',
        seoDescription: 'Herramientas gratuitas locales para CSV, JSON y análisis de datos.',
        subCategories: {
          'data-editing': 'Edición de datos',
          'csv-conversion': 'Conversión CSV',
          'data-analysis': 'Análisis de datos',
        },
      },
    },
  },
  {
    id: 'docs',
    path: '/platform/docs',
    icon: 'file-text',
    status: 'available',
    showOnHome: true,
    sortOrder: 30,
    accentBg: 'bg-[#F0ECFB]',
    accentBorder: 'border-[#DED4F5]',
    accentText: 'text-[#664FB2]',
    subCategories: [
      {id: 'quotes-invoices', label: '견적서 및 청구서', description: '견적서·청구서(인보이스) 작성 및 PDF 저장', status: 'available', sortOrder: 10},
      {id: 'statements-receipts', label: '거래명세서 및 영수증', description: '거래명세서·일반 업무용 영수증 작성', status: 'available', sortOrder: 20},
      {id: 'contracts-forms', label: '계약서 및 업무 서식', description: '계약서 4종·사직서·경위서·재직증명서·확인서·제안서', status: 'available', sortOrder: 30},
      {id: 'minutes-logs', label: '회의록 및 업무일지', description: '회의록·일일 업무일지 작성 및 PDF 출력', status: 'available', sortOrder: 40},
      {id: 'schedules-checklists', label: '체크리스트', description: '카테고리별 점검표·진행률 관리·템플릿', status: 'available', sortOrder: 50},
      {id: 'templates', label: '문서 템플릿', description: '18종 실전 업무 문서 템플릿 라이브러리', status: 'available', sortOrder: 55},
      {id: 'doc-conversion-pdf', label: '문서 변환 및 PDF', description: 'PDF 합치기·분할·변환·회전·압축·번호 매기기', status: 'available', sortOrder: 60},
    ],
    labels: {
      'ko-KR': {
        label: '업무 문서',
        shortDesc: '문서 작성기(사직서·계약서)와 PDF 합치기·분할·변환 도구',
        description:
          '민감한 업무 문서를 외부 서버에 업로드하지 않고 브라우저에서 바로 PDF 병합·분할·변환·회전·메타데이터 확인과 기본 서식 작성을 처리합니다.',
        viewAllLabel: '업무 문서 전체 보기',
        seoTitle: '업무 문서 및 PDF 도구 – 서식 작성·병합·분할·변환 | 인포킷',
        seoDescription:
          '인포킷의 문서 작성기(사직서·재직증명서·근로계약서)와 브라우저 전용 PDF 합치기·분할·이미지 변환·페이지 추출·압축 도구를 무료로 이용하세요.',
        subCategories: {
          'quotes-invoices': '견적서 및 청구서',
          'statements-receipts': '거래명세서 및 영수증',
          'contracts-forms': '계약서 및 업무 서식',
          'minutes-logs': '회의록 및 업무일지',
          'schedules-checklists': '일정표 및 체크리스트',
          'doc-conversion-pdf': '문서 변환 및 PDF',
        },
      },
      'en-US': EN_DOCS_COPY,
      'en-GB': EN_DOCS_COPY,
      'en-CA': EN_DOCS_COPY,
      'en-AU': EN_DOCS_COPY,
      'en-IN': EN_DOCS_COPY,
      'de-DE': {
        label: 'Dokumente & PDF',
        shortDesc: 'PDF zusammenfügen, teilen, drehen und lokal umwandeln',
        description:
          'Bearbeiten und konvertieren Sie vertrauliche PDF-Dokumente sicher lokal im Browser – ohne Upload.',
        viewAllLabel: 'Alle Dokument-Tools ansehen',
        seoTitle: 'Dokument- & PDF-Tools – Zusammenfügen, Teilen & Konvertieren | infokit',
        seoDescription: 'Kostenlose Browser-PDF-Tools ohne Datei-Upload und ohne Anmeldung.',
        subCategories: {
          'doc-conversion-pdf': 'Dokumentkonvertierung & PDF',
        },
      },
      'ja-JP': {
        label: 'ビジネス文書・PDF',
        shortDesc: 'PDF結合・分割・回転・画像変換などブラウザ完結ツール',
        description:
          '重要な業務書類を外部にアップロードせず、ブラウザ内で安全にPDF編集・変換・確認が行えます。',
        viewAllLabel: '文書ツールをすべて見る',
        seoTitle: 'ビジネス文書・PDFツール – 結合・分割・変換 | infokit',
        seoDescription: 'ブラウザ完結で安全なPDF結合・分割・画像変換・ページ番号付与ツール。',
        subCategories: {
          'doc-conversion-pdf': '文書変換・PDF',
        },
      },
      'zh-CN': {
        label: '办公文档与 PDF',
        shortDesc: 'PDF 合并、拆分、旋转、压缩与图片互转',
        description: '所有文档与 PDF 均在浏览器本地处理，无需上传至外部服务器。',
        viewAllLabel: '查看全部文档工具',
        seoTitle: '办公文档与 PDF 工具 – 合并、拆分、转换 | infokit',
        seoDescription: '免费、安全、无需上传的浏览器本地 PDF 合并拆分与格式转换工具。',
        subCategories: {
          'doc-conversion-pdf': '文档转换与 PDF',
        },
      },
      'fr-FR': {
        label: 'Documents & PDF',
        shortDesc: 'Fusionner, diviser, pivoter et convertir vos PDF en local',
        description:
          'Traitez vos documents PDF professionnels localement dans votre navigateur sans envoi serveur.',
        viewAllLabel: 'Voir tous les outils Documents',
        seoTitle: 'Outils Documents & PDF – Fusion, découpe et conversion | infokit',
        seoDescription: 'Outils PDF gratuits et locaux sans téléversement sur serveur.',
        subCategories: {
          'doc-conversion-pdf': 'Conversion et PDF',
        },
      },
      'fr-CA': {
        label: 'Documents & PDF',
        shortDesc: 'Fusionner, diviser, pivoter et convertir vos PDF en local',
        description:
          'Traitez vos documents PDF professionnels localement dans votre navigateur sans envoi serveur.',
        viewAllLabel: 'Voir tous les outils Documents',
        seoTitle: 'Outils Documents & PDF – Fusion, découpe et conversion | infokit',
        seoDescription: 'Outils PDF gratuits et locaux sans téléversement sur serveur.',
        subCategories: {
          'doc-conversion-pdf': 'Conversion et PDF',
        },
      },
      'pt-BR': {
        label: 'Documentos e PDF',
        shortDesc: 'Unir, dividir, girar e converter PDFs localmente',
        description:
          'Edite e converta documentos PDF com privacidade diretamente no navegador, sem upload.',
        viewAllLabel: 'Ver todas as ferramentas PDF',
        seoTitle: 'Documentos e Ferramentas PDF – Unir, Dividir e Converter | infokit',
        seoDescription: 'Ferramentas gratuitas locais para unir, dividir e converter PDFs.',
        subCategories: {
          'doc-conversion-pdf': 'Conversão e PDF',
        },
      },
      'es-ES': {
        label: 'Documentos y PDF',
        shortDesc: 'Unir, dividir, rotar y convertir PDF localmente',
        description:
          'Gestiona y convierte documentos PDF de forma privada en tu navegador sin subir archivos.',
        viewAllLabel: 'Ver todas las herramientas PDF',
        seoTitle: 'Documentos y Herramientas PDF – Unir, Dividir y Convertir | infokit',
        seoDescription: 'Herramientas PDF gratuitas y locales sin subida a servidores.',
        subCategories: {
          'doc-conversion-pdf': 'Conversión y PDF',
        },
      },
    },
  },
  {
    id: 'life-tools',
    path: '/platform/life-tools',
    icon: 'layers',
    status: 'available',
    showOnHome: true,
    sortOrder: 40,
    accentBg: 'bg-[#FDF3EC]',
    accentBorder: 'border-[#F3D8C6]',
    accentText: 'text-[#9F5528]',
    subCategories: [
      {id: 'pdf', label: 'PDF', description: 'PDF 병합·분할·압축·회전·변환·정보 확인', status: 'available', sortOrder: 10},
      {id: 'image', label: '이미지', description: '이미지 압축·크기 조정·자르기·포맷 변환', status: 'available', sortOrder: 20},
      {id: 'text', label: '텍스트', description: '글자/단어 수, 줄 정리, 대소문자, 비교, 마크다운', status: 'available', sortOrder: 30},
      {id: 'qr-barcode', label: 'QR 및 바코드', description: 'QR코드 생성기 및 이미지/카메라 스캐너', status: 'available', sortOrder: 40},
      {id: 'time-date', label: '시간 및 날짜', description: '날짜 차이·시간 계산·스톱워치·타이머·세계 시계', status: 'available', sortOrder: 50},
      {id: 'unit-conversion', label: '단위 변환', description: '길이·무게·온도·부피·면적·속도·연비 변환', status: 'available', sortOrder: 60},
      {id: 'random-generators', label: '랜덤 및 생성기', description: '랜덤 추첨·팀 나누기·비밀번호·색상 팔레트', status: 'available', sortOrder: 70},
      {id: 'file-management', label: '파일 관리', description: '파일 용량 변환 및 텍스트·CSV·JSON 뷰어', status: 'available', sortOrder: 80},
    ],
    labels: {
      'ko-KR': {
        label: '생활 도구',
        shortDesc: '이미지·텍스트·QR·시간·단위 변환·랜덤·파일 유틸리티 모음',
        description:
          '일상과 업무에서 자주 찾는 PDF, 이미지 편집, 텍스트 가공, QR코드, 시간·날짜, 단위 변환, 랜덤 생성기, 파일 용량 도구를 한곳에서 바로 사용하세요.',
        viewAllLabel: '생활 도구 전체 보기',
        seoTitle: '생활 도구 모음 – 이미지·텍스트·QR·시간·단위 변환·랜덤 | 인포킷',
        seoDescription:
          '인포킷의 브라우저 전용 이미지 압축·변환, 글자 수 세기, QR 생성·스캔, 시간·단위 변환, 랜덤 추첨기, 파일 관리 도구를 무료로 이용하세요.',
        subCategories: {
          pdf: 'PDF',
          image: '이미지',
          text: '텍스트',
          'qr-barcode': 'QR 및 바코드',
          'time-date': '시간 및 날짜',
          'unit-conversion': '단위 변환',
          'random-generators': '랜덤 및 생성기',
          'file-management': '파일 관리',
        },
      },
      'en-US': EN_LIFE_COPY,
      'en-GB': EN_LIFE_COPY,
      'en-CA': EN_LIFE_COPY,
      'en-AU': EN_LIFE_COPY,
      'en-IN': EN_LIFE_COPY,
      'de-DE': {
        label: 'Alltags- & Datei-Tools',
        shortDesc: 'Bilder, Text, QR-Codes, Zeit, Einheiten, Zufall & Dateien',
        description:
          'Praktische Browser-Werkzeuge für Bildkomprimierung, Textanalyse, QR-Codes, Stoppuhr, Einheitenumrechnung und Zufallsauswahl.',
        viewAllLabel: 'Alle Alltags-Tools ansehen',
        seoTitle: 'Alltags- & Datei-Tools – Bild, Text, QR, Zeit & Einheiten | infokit',
        seoDescription: 'Kostenlose lokale Tools für Bilder, Text, QR-Codes, Einheiten und mehr.',
        subCategories: {
          pdf: 'PDF',
          image: 'Bilder',
          text: 'Text',
          'qr-barcode': 'QR & Barcode',
          'time-date': 'Zeit & Datum',
          'unit-conversion': 'Einheiten',
          'random-generators': 'Zufall & Generatoren',
          'file-management': 'Dateien',
        },
      },
      'ja-JP': {
        label: '生活・ファイルツール',
        shortDesc: '画像・テキスト・QR・時間・単位変換・ランダム・ファイル',
        description:
          '画像圧縮やリサイズ、文字数カウント、QRコード作成・読取、タイマー、単位変換、抽選ツールをブラウザ内で手軽に使えます。',
        viewAllLabel: '生活ツールをすべて見る',
        seoTitle: '生活・ファイルツール – 画像・テキスト・QR・単位変換 | infokit',
        seoDescription: '登録不要・ブラウザ完結で使える画像・テキスト・QR・時間・単位変換ツール。',
        subCategories: {
          pdf: 'PDF',
          image: '画像',
          text: 'テキスト',
          'qr-barcode': 'QR・バーコード',
          'time-date': '時間・日付',
          'unit-conversion': '単位変換',
          'random-generators': 'ランダム・生成',
          'file-management': 'ファイル管理',
        },
      },
      'zh-CN': {
        label: '生活与文件工具',
        shortDesc: '图片、文本、二维码、时间、单位换算与随机生成',
        description: '一站式提供图片压缩裁剪、字数统计、二维码生成识别、计时器、单位换算与文件大小转换。',
        viewAllLabel: '查看全部生活工具',
        seoTitle: '生活与文件工具 – 图片、文本、二维码与单位换算 | infokit',
        seoDescription: '免费、浏览器本地处理的图片、文本、二维码、时间与单位换算工具。',
        subCategories: {
          pdf: 'PDF',
          image: '图片',
          text: '文本',
          'qr-barcode': '二维码与条码',
          'time-date': '时间与日期',
          'unit-conversion': '单位换算',
          'random-generators': '随机与生成',
          'file-management': '文件管理',
        },
      },
      'fr-FR': {
        label: 'Outils du quotidien',
        shortDesc: 'Images, texte, QR code, temps, unités, aléatoire et fichiers',
        description:
          'Compressez vos images, comptez des caractères, créez des QR codes, convertissez des unités et gérez vos fichiers en local.',
        viewAllLabel: 'Voir tous les outils du quotidien',
        seoTitle: 'Outils du quotidien – Image, Texte, QR, Temps & Unités | infokit',
        seoDescription: 'Utilitaires gratuits locaux pour images, texte, QR code et conversions.',
        subCategories: {
          pdf: 'PDF',
          image: 'Images',
          text: 'Texte',
          'qr-barcode': 'QR & code-barres',
          'time-date': 'Temps & dates',
          'unit-conversion': 'Unités',
          'random-generators': 'Aléatoire & générateurs',
          'file-management': 'Fichiers',
        },
      },
      'fr-CA': {
        label: 'Outils du quotidien',
        shortDesc: 'Images, texte, code QR, temps, unités, aléatoire et fichiers',
        description:
          'Compressez vos images, comptez des caractères, créez des codes QR, convertissez des unités et gérez vos fichiers en local.',
        viewAllLabel: 'Voir tous les outils du quotidien',
        seoTitle: 'Outils du quotidien – Image, Texte, QR, Temps & Unités | infokit',
        seoDescription: 'Utilitaires gratuits locaux pour images, texte, code QR et conversions.',
        subCategories: {
          pdf: 'PDF',
          image: 'Images',
          text: 'Texte',
          'qr-barcode': 'QR & code-barres',
          'time-date': 'Temps & dates',
          'unit-conversion': 'Unités',
          'random-generators': 'Aléatoire & générateurs',
          'file-management': 'Fichiers',
        },
      },
      'pt-BR': {
        label: 'Utilitários e Arquivos',
        shortDesc: 'Imagens, texto, QR Code, tempo, unidades e sorteios',
        description:
          'Ferramentas locais para comprimir imagens, contar caracteres, criar QR Codes, converter unidades e gerenciar arquivos.',
        viewAllLabel: 'Ver todos os utilitários',
        seoTitle: 'Utilitários e Arquivos – Imagem, Texto, QR e Unidades | infokit',
        seoDescription: 'Ferramentas gratuitas no navegador para imagem, texto, QR e tempo.',
        subCategories: {
          pdf: 'PDF',
          image: 'Imagens',
          text: 'Texto',
          'qr-barcode': 'QR e código de barras',
          'time-date': 'Tempo e datas',
          'unit-conversion': 'Unidades',
          'random-generators': 'Sorteios e geradores',
          'file-management': 'Arquivos',
        },
      },
      'es-ES': {
        label: 'Utilidades y Archivos',
        shortDesc: 'Imágenes, texto, QR, tiempo, unidades y generadores',
        description:
          'Herramientas locales para comprimir imágenes, contar texto, generar códigos QR, convertir unidades y gestionar archivos.',
        viewAllLabel: 'Ver todas las utilidades',
        seoTitle: 'Utilidades y Archivos – Imagen, Texto, QR y Unidades | infokit',
        seoDescription: 'Utilidades gratuitas locales para imágenes, texto, QR y tiempo.',
        subCategories: {
          pdf: 'PDF',
          image: 'Imágenes',
          text: 'Texto',
          'qr-barcode': 'QR y códigos',
          'time-date': 'Tiempo y fechas',
          'unit-conversion': 'Unidades',
          'random-generators': 'Aleatorio y generadores',
          'file-management': 'Archivos',
        },
      },
    },
  },
  // Active PDF & File Tools hub (dynamically maps live PDF, image, file & text tools)
  {
    id: 'pdf-files',
    path: '/platform/pdf-files',
    icon: 'file-pdf',
    status: 'available',
    showOnHome: true,
    sortOrder: 35,
    accentBg: 'bg-[#ECF6FC]',
    accentBorder: 'border-[#CBE6F6]',
    accentText: 'text-[#1D6A96]',
    subCategories: [
      {id: 'doc-conversion-pdf', label: 'PDF 편집 및 변환', description: 'PDF 병합·분할·회전·추출·번호 매기기', status: 'available', sortOrder: 10},
      {id: 'pdf', label: 'PDF 관리', description: 'PDF 압축·이미지 변환·정보 확인', status: 'available', sortOrder: 20},
      {id: 'image', label: '이미지 변환 및 압축', description: '이미지 압축·크기 조정·자르기·포맷 변환', status: 'available', sortOrder: 30},
      {id: 'file-management', label: '파일 변환 및 뷰어', description: '파일 용량 변환·JSON·CSV·TXT 뷰어', status: 'available', sortOrder: 40},
      {id: 'text', label: '텍스트 도구', description: '글자 수 세기·줄 정리·텍스트 비교·변환', status: 'available', sortOrder: 50},
    ],
    labels: {
      'ko-KR': {
        label: 'PDF·파일 도구',
        shortDesc: 'PDF 병합·분할·변환, 이미지 압축, 파일 뷰어 및 텍스트 도구',
        description:
          '서버 업로드 없이 브라우저 안에서 PDF 병합·분할·변환, 이미지 압축·크기 조정, 파일 용량 변환, 텍스트 가공을 안전하게 처리합니다.',
        viewAllLabel: 'PDF·파일 도구 전체 보기',
        seoTitle: 'PDF·파일 도구 – 병합·분할·이미지 압축·텍스트 가공 | 인포킷',
        seoDescription:
          'PDF 합치기·분할·이미지 변환, 이미지 압축·리사이즈, 파일 용량 변환, 텍스트 비교·글자 수 도구를 무료로 이용하세요.',
        subCategories: {
          'doc-conversion-pdf': 'PDF 편집·변환',
          pdf: 'PDF 관리',
          image: '이미지 도구',
          'file-management': '파일 변환·뷰어',
          text: '텍스트 도구',
        },
      },
      'en-US': PLANNED_EMPTY_COPY('PDF & File Tools', 'PDF merge/split, image compression, file & text utilities'),
      'en-GB': PLANNED_EMPTY_COPY('PDF & File Tools', 'PDF merge/split, image compression, file & text utilities'),
      'de-DE': PLANNED_EMPTY_COPY('PDF & Datei-Tools', 'PDF zusammenfügen/teilen, Bildkomprimierung & Text-Tools'),
      'ja-JP': PLANNED_EMPTY_COPY('PDF・ファイルツール', 'PDF結合・分割、画像圧縮、ファイル・テキスト変換'),
      'zh-CN': PLANNED_EMPTY_COPY('PDF 与文件工具', 'PDF 合并拆分、图片压缩、文件与文本工具'),
      'fr-FR': PLANNED_EMPTY_COPY('PDF et fichiers', 'Fusion/découpe PDF, compression image, fichiers et texte'),
      'en-CA': PLANNED_EMPTY_COPY('PDF & File Tools', 'PDF merge/split, image compression, file & text utilities'),
      'fr-CA': PLANNED_EMPTY_COPY('PDF et fichiers', 'Fusion/découpe PDF, compression image, fichiers et texte'),
      'en-AU': PLANNED_EMPTY_COPY('PDF & File Tools', 'PDF merge/split, image compression, file & text utilities'),
      'en-IN': PLANNED_EMPTY_COPY('PDF & File Tools', 'PDF merge/split, image compression, file & text utilities'),
      'pt-BR': PLANNED_EMPTY_COPY('PDF e Arquivos', 'Unir/dividir PDF, compressão de imagem e texto'),
      'es-ES': PLANNED_EMPTY_COPY('PDF y Archivos', 'Unir/dividir PDF, compresión de imagen y texto'),
    },
  },
  // Active Work & Productivity hub (shows ONLY live implemented tools; planned modules transparently labeled)
  {
    id: 'productivity',
    path: '/platform/productivity',
    icon: 'check-square',
    status: 'available',
    showOnHome: true,
    sortOrder: 50,
    accentBg: 'bg-[#F1F5F9]',
    accentBorder: 'border-[#CBD5E1]',
    accentText: 'text-[#334155]',
    subCategories: [
      {id: 'todo', label: '할 일 관리', description: '우선순위·마감일·반복·칸반 보드', status: 'available', sortOrder: 10},
      {id: 'schedule', label: '일정 관리', description: '월간·주간 시간표·일간 캘린더', status: 'available', sortOrder: 20},
      {id: 'ledger', label: '가계부', description: '수입·지출·월 예산·분류 통계', status: 'available', sortOrder: 30},
      {id: 'habits', label: '습관·목표 관리', description: '습관 체크인·연속 달성·목표 진행률', status: 'available', sortOrder: 40},
      {id: 'focus', label: '집중 타이머', description: '뽀모도로 타이머 및 집중 세션 기록', status: 'available', sortOrder: 50},
      {id: 'schedules-checklists', label: '체크리스트', description: '업무·프로젝트·월말 정산 체크리스트', status: 'available', sortOrder: 60},
      {id: 'minutes-logs', label: '회의록·업무일지', description: '회의록 및 일일 업무 기록 관리', status: 'available', sortOrder: 70},
      {id: 'templates', label: '업무 템플릿', description: '문서·엑셀 실전 템플릿 모음', status: 'available', sortOrder: 80},
    ],
    labels: {
      'ko-KR': {
        label: '업무·생산성',
        shortDesc: '할 일·일정·가계부·습관·집중 타이머 및 체크리스트·회의록·업무일지',
        description:
          '브라우저에 안전하게 저장되는 할 일·업무 관리, 일정·주간 계획표, 가계부, 습관·목표 관리, 집중 타이머와 기존 업무 서식 도구를 한곳에 모았습니다.',
        viewAllLabel: '업무·생산성 전체 보기',
        seoTitle: '개인·업무 생산성 작업실 – 할 일·일정·가계부·습관·집중 타이머 | 인포킷',
        seoDescription:
          '할 일 칸반 보드, 주간 일정표, 가계부, 습관·목표 관리, 뽀모도로 집중 타이머를 가입 없이 브라우저에서 무료로 이용하세요.',
        subCategories: {
          todo: '할 일 관리',
          schedule: '일정 관리',
          ledger: '가계부',
          habits: '습관·목표 관리',
          focus: '집중 타이머',
          'schedules-checklists': '체크리스트',
          'minutes-logs': '회의록·업무일지',
          templates: '업무 템플릿',
        },
      },
      'en-US': PLANNED_EMPTY_COPY('Productivity', 'Tasks, calendar, budget, habits, focus timer & checklists'),
      'en-GB': PLANNED_EMPTY_COPY('Productivity', 'Tasks, calendar, budget, habits, focus timer & checklists'),
      'de-DE': PLANNED_EMPTY_COPY('Produktivität', 'Aufgaben, Kalender, Haushaltsbuch, Gewohnheiten & Fokus'),
      'ja-JP': PLANNED_EMPTY_COPY('生産性・業務', 'タスク・予定表・家計簿・習慣・集中タイマー'),
      'zh-CN': PLANNED_EMPTY_COPY('个人与办公效率', '待办、日程、记账、习惯目标与专注计时'),
      'fr-FR': PLANNED_EMPTY_COPY('Productivité', 'Tâches, agenda, budget, habitudes & minuteur focus'),
      'en-CA': PLANNED_EMPTY_COPY('Productivity', 'Tasks, calendar, budget, habits, focus timer & checklists'),
      'fr-CA': PLANNED_EMPTY_COPY('Productivité', 'Tâches, agenda, budget, habitudes & minuterie focus'),
      'en-AU': PLANNED_EMPTY_COPY('Productivity', 'Tasks, calendar, budget, habits, focus timer & checklists'),
      'en-IN': PLANNED_EMPTY_COPY('Productivity', 'Tasks, calendar, budget, habits, focus timer & checklists'),
      'pt-BR': PLANNED_EMPTY_COPY('Produtividade', 'Tarefas, agenda, finanças, hábitos & Pomodoro'),
      'es-ES': PLANNED_EMPTY_COPY('Productividad', 'Tareas, agenda, gastos, hábitos & Pomodoro'),
    },
  },
  {
    id: 'business',
    path: '/platform/business',
    icon: 'briefcase',
    status: 'planned',
    showOnHome: false,
    sortOrder: 60,
    accentBg: 'bg-[#F1F5F9]',
    accentBorder: 'border-[#CBD5E1]',
    accentText: 'text-[#475569]',
    subCategories: [
      {id: 'revenue-profit', label: '매출 및 수익', description: '매출·순수익·손익분기점 계산', status: 'planned', sortOrder: 10},
      {id: 'cost-margin', label: '원가 및 마진', description: '원가율·마진율·판매가 산출', status: 'planned', sortOrder: 20},
      {id: 'inventory-orders', label: '재고 및 주문', description: '재고 회전·발주 관리', status: 'planned', sortOrder: 30},
      {id: 'crm', label: '고객 관리', description: '고객 응대 및 관리 시트', status: 'planned', sortOrder: 40},
      {id: 'marketing', label: '광고 및 마케팅', description: 'ROAS·CAC·전환율 계산기', status: 'planned', sortOrder: 50},
      {id: 'operations', label: '사업 운영 계산기', description: '사업자 운영 손익·고정비 계산', status: 'planned', sortOrder: 60},
    ],
    labels: {
      'ko-KR': PLANNED_EMPTY_COPY('비즈니스', '매출·수익·원가·마진·재고·고객·마케팅 도구 (추후 공개 예정)'),
      'en-US': PLANNED_EMPTY_COPY('Business', 'Revenue, margins, inventory, CRM, and marketing tools (planned)'),
      'en-GB': PLANNED_EMPTY_COPY('Business', 'Revenue, margins, inventory, CRM, and marketing tools (planned)'),
      'de-DE': PLANNED_EMPTY_COPY('Business', 'Umsatz, Marge, Bestand, CRM & Marketing (geplant)'),
      'ja-JP': PLANNED_EMPTY_COPY('ビジネス', '売上・利益・原価・在庫・顧客・マーケティング（予定）'),
      'zh-CN': PLANNED_EMPTY_COPY('商业工具', '营收、利润、库存、客户与营销工具（规划中）'),
      'fr-FR': PLANNED_EMPTY_COPY('Entreprise', 'Revenus, marges, stocks, CRM et marketing (prévu)'),
      'en-CA': PLANNED_EMPTY_COPY('Business', 'Revenue, margins, inventory, CRM, and marketing tools (planned)'),
      'fr-CA': PLANNED_EMPTY_COPY('Entreprise', 'Revenus, marges, stocks, CRM et marketing (prévu)'),
      'en-AU': PLANNED_EMPTY_COPY('Business', 'Revenue, margins, inventory, CRM, and marketing tools (planned)'),
      'en-IN': PLANNED_EMPTY_COPY('Business', 'Revenue, margins, inventory, CRM, and marketing tools (planned)'),
      'pt-BR': PLANNED_EMPTY_COPY('Negócios', 'Receita, margem, estoque, CRM e marketing (planejado)'),
      'es-ES': PLANNED_EMPTY_COPY('Negocios', 'Ingresos, margen, inventario, CRM y marketing (previsto)'),
    },
  },
  {
    id: 'ai-studio',
    path: '/platform/ai-studio',
    icon: 'sparkles',
    status: 'planned',
    showOnHome: false,
    sortOrder: 70,
    accentBg: 'bg-[#F1F5F9]',
    accentBorder: 'border-[#CBD5E1]',
    accentText: 'text-[#475569]',
    subCategories: [
      {id: 'doc-analysis', label: '문서 분석', description: '문서 요약 및 핵심 항목 추출', status: 'planned', sortOrder: 10},
      {id: 'excel-analysis', label: '엑셀 분석', description: '표 데이터 분석 및 수식 제안', status: 'planned', sortOrder: 20},
      {id: 'doc-writing', label: '문서 작성', description: '업무 문서 초안 작성', status: 'planned', sortOrder: 30},
      {id: 'translation', label: '번역', description: '다국어 업무 문서 번역', status: 'planned', sortOrder: 40},
      {id: 'report-generation', label: '보고서 생성', description: '데이터 기반 요약 보고서 생성', status: 'planned', sortOrder: 50},
      {id: 'automation', label: '작업 자동화', description: '반복 워크플로 자동화', status: 'planned', sortOrder: 60},
    ],
    labels: {
      'ko-KR': PLANNED_EMPTY_COPY('AI 작업실', '문서·엑셀 분석, 작성, 번역, 보고서, 자동화 (추후 공개 예정)'),
      'en-US': PLANNED_EMPTY_COPY('AI Studio', 'Document & Excel analysis, writing, translation, and automation (planned)'),
      'en-GB': PLANNED_EMPTY_COPY('AI Studio', 'Document & Excel analysis, writing, translation, and automation (planned)'),
      'de-DE': PLANNED_EMPTY_COPY('KI-Studio', 'Dokumenten- & Excel-Analyse, Übersetzung & Berichte (geplant)'),
      'ja-JP': PLANNED_EMPTY_COPY('AIスタジオ', '文書・Excel分析、作成、翻訳、レポート生成（予定）'),
      'zh-CN': PLANNED_EMPTY_COPY('AI 工作台', '文档与 Excel 分析、写作、翻译与自动化（规划中）'),
      'fr-FR': PLANNED_EMPTY_COPY('Studio IA', 'Analyse de documents/Excel, rédaction et traduction (prévu)'),
      'en-CA': PLANNED_EMPTY_COPY('AI Studio', 'Document & Excel analysis, writing, translation, and automation (planned)'),
      'fr-CA': PLANNED_EMPTY_COPY('Studio IA', 'Analyse de documents/Excel, rédaction et traduction (prévu)'),
      'en-AU': PLANNED_EMPTY_COPY('AI Studio', 'Document & Excel analysis, writing, translation, and automation (planned)'),
      'en-IN': PLANNED_EMPTY_COPY('AI Studio', 'Document & Excel analysis, writing, translation, and automation (planned)'),
      'pt-BR': PLANNED_EMPTY_COPY('Estúdio IA', 'Análise de documentos/Excel, redação e tradução (planejado)'),
      'es-ES': PLANNED_EMPTY_COPY('Estudio IA', 'Análisis de documentos/Excel, redacción y traducción (previsto)'),
    },
  },
  {
    id: 'templates',
    path: '/platform/templates',
    icon: 'layout-template',
    status: 'planned',
    showOnHome: false,
    sortOrder: 80,
    accentBg: 'bg-[#F1F5F9]',
    accentBorder: 'border-[#CBD5E1]',
    accentText: 'text-[#475569]',
    subCategories: [
      {id: 'excel-forms', label: '엑셀 양식', description: '실무 엑셀 다운로드 양식', status: 'planned', sortOrder: 10},
      {id: 'work-docs', label: '업무 문서', description: '보고서·계약·품의서 서식', status: 'planned', sortOrder: 20},
      {id: 'life-forms', label: '생활 서식', description: '일상·가정용 실용 서식', status: 'planned', sortOrder: 30},
      {id: 'business-forms', label: '사업자 서식', description: '사업 운영·세무·정산 서식', status: 'planned', sortOrder: 40},
      {id: 'checklists', label: '체크리스트', description: '업무·여행·이사 체크리스트', status: 'planned', sortOrder: 50},
    ],
    labels: {
      'ko-KR': PLANNED_EMPTY_COPY('템플릿 라이브러리', '엑셀·업무·생활·사업자 양식 및 체크리스트 (추후 공개 예정)'),
      'en-US': PLANNED_EMPTY_COPY('Template Library', 'Excel, business, personal forms, and checklists (planned)'),
      'en-GB': PLANNED_EMPTY_COPY('Template Library', 'Excel, business, personal forms, and checklists (planned)'),
      'de-DE': PLANNED_EMPTY_COPY('Vorlagen', 'Excel-, Geschäfts-, Alltagsformulare & Checklisten (geplant)'),
      'ja-JP': PLANNED_EMPTY_COPY('テンプレート', 'Excel・業務・生活・事業者向け書式集（予定）'),
      'zh-CN': PLANNED_EMPTY_COPY('模板库', 'Excel、办公、生活与商业模板（规划中）'),
      'fr-FR': PLANNED_EMPTY_COPY('Modèles', 'Feuilles Excel, documents pros et listes de contrôle (prévu)'),
      'en-CA': PLANNED_EMPTY_COPY('Template Library', 'Excel, business, personal forms, and checklists (planned)'),
      'fr-CA': PLANNED_EMPTY_COPY('Modèles', 'Feuilles Excel, documents pros et listes de contrôle (prévu)'),
      'en-AU': PLANNED_EMPTY_COPY('Template Library', 'Excel, business, personal forms, and checklists (planned)'),
      'en-IN': PLANNED_EMPTY_COPY('Template Library', 'Excel, business, personal forms, and checklists (planned)'),
      'pt-BR': PLANNED_EMPTY_COPY('Modelos', 'Planilhas, documentos, formulários e checklists (planejado)'),
      'es-ES': PLANNED_EMPTY_COPY('Plantillas', 'Excel, documentos, formularios y listas de control (previsto)'),
    },
  },
];

export const LIVE_PLATFORM_CATEGORY_IDS: LivePlatformCategoryId[] = [
  'excel',
  'docs',
  'pdf-files',
  'life-tools',
  'productivity',
];

export const MAIN_6_CATEGORY_IDS: PlatformTopCategoryId[] = [
  'calculators',
  'excel',
  'docs',
  'pdf-files',
  'life-tools',
  'productivity',
];

export function isLivePlatformCategoryId(value: string): value is LivePlatformCategoryId {
  return (
    value === 'excel' ||
    value === 'docs' ||
    value === 'pdf-files' ||
    value === 'life-tools' ||
    value === 'productivity'
  );
}

export function getPlatformCategoryById(
  id: PlatformTopCategoryId
): PlatformTopCategoryDefinition | undefined {
  return PLATFORM_TOP_CATEGORIES.find((c) => c.id === id);
}

export function getLivePlatformCategories(): PlatformTopCategoryDefinition[] {
  return PLATFORM_TOP_CATEGORIES.filter(
    (c) => c.status === 'available' && c.showOnHome
  ).sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getPlatformCategoryCopy(
  categoryId: PlatformTopCategoryId,
  locale: GlobalLocaleCode
): PlatformCategoryLocaleCopy {
  const cat = getPlatformCategoryById(categoryId);
  if (!cat) return EN_LIFE_COPY;
  return cat.labels[locale] ?? cat.labels['en-US'];
}

function classifyKrTool(tool: ToolItem): {
  topCategory: PlatformTopCategoryId;
  subCategory: string;
  icon: PlatformIconKey;
} {
  const path = tool.path ?? '';
  if (path === '/csv-excel-converter') {
    return {topCategory: 'excel', subCategory: 'csv-conversion', icon: 'file-spreadsheet'};
  }
  if (path === '/document-generator') {
    return {topCategory: 'docs', subCategory: 'contracts-forms', icon: 'file-text'};
  }
  if (path === '/pdf-merge' || path === '/pdf-split' || path === '/image-to-pdf') {
    return {topCategory: 'docs', subCategory: 'doc-conversion-pdf', icon: 'file-pdf'};
  }
  if (path === '/tools/image-compressor') {
    return {topCategory: 'life-tools', subCategory: 'image', icon: 'image'};
  }
  if (path === '/qr-generator') {
    return {topCategory: 'life-tools', subCategory: 'qr-barcode', icon: 'qr-code'};
  }
  if (path === '/character-counter' || path === '/text-diff') {
    return {topCategory: 'life-tools', subCategory: 'text', icon: 'type'};
  }
  if (path === '/tools/random-picker' || path === '/password-generator') {
    return {topCategory: 'life-tools', subCategory: 'random-generators', icon: 'shuffle'};
  }
  if (path === '/json-formatter' || path === '/url-encoder') {
    return {topCategory: 'life-tools', subCategory: 'file-management', icon: 'code'};
  }
  if (path === '/unit-converter' || path === '/area-converter') {
    return {topCategory: 'life-tools', subCategory: 'unit-conversion', icon: 'arrow-left-right'};
  }
  if (path === '/date-calculator' || path === '/business-days') {
    return {topCategory: 'life-tools', subCategory: 'time-date', icon: 'clock'};
  }
  return {topCategory: 'calculators', subCategory: tool.categoryId, icon: 'calculator'};
}

function classifyCommonTool(tool: CommonToolDefinition): {
  topCategory: PlatformTopCategoryId;
  subCategory: string;
  icon: PlatformIconKey;
} {
  if (tool.slug === 'csv-viewer' || tool.slug === 'json-file-viewer') {
    return {topCategory: 'excel', subCategory: 'csv-conversion', icon: 'table'};
  }
  if (tool.slug === 'remove-duplicate-lines' || tool.slug === 'text-sorter' || tool.slug === 'text-replace') {
    return {topCategory: 'excel', subCategory: 'data-editing', icon: 'database'};
  }
  if (
    tool.slug === 'average-calculator' ||
    tool.slug === 'ratio-calculator' ||
    tool.slug === 'profit-margin-calculator' ||
    tool.slug === 'markup-calculator'
  ) {
    return {topCategory: 'excel', subCategory: 'data-analysis', icon: 'percent'};
  }
  if (tool.category === 'pdf-docs') {
    if (tool.slug === 'txt-file-viewer') {
      return {topCategory: 'life-tools', subCategory: 'file-management', icon: 'file-text'};
    }
    return {topCategory: 'docs', subCategory: 'doc-conversion-pdf', icon: 'file-pdf'};
  }
  if (tool.category === 'image-files') {
    return {
      topCategory: 'life-tools',
      subCategory: tool.slug === 'file-size-converter' ? 'file-management' : 'image',
      icon: 'image',
    };
  }
  if (tool.category === 'text-docs') {
    return {topCategory: 'life-tools', subCategory: 'text', icon: 'type'};
  }
  if (tool.category === 'time-utilities') {
    if (tool.slug.startsWith('qr-code-') || tool.slug.startsWith('barcode-')) {
      return {topCategory: 'life-tools', subCategory: 'qr-barcode', icon: 'qr-code'};
    }
    if (
      tool.slug.startsWith('random-') ||
      tool.slug === 'decision-maker' ||
      tool.slug === 'color-palette-generator' ||
      tool.slug === 'color-picker'
    ) {
      return {topCategory: 'life-tools', subCategory: 'random-generators', icon: 'shuffle'};
    }
    return {topCategory: 'life-tools', subCategory: 'time-date', icon: 'clock'};
  }
  if (tool.category === 'date-time') {
    return {topCategory: 'life-tools', subCategory: 'time-date', icon: 'clock'};
  }
  if (tool.category === 'unit') {
    return {
      topCategory: 'life-tools',
      subCategory: tool.slug === 'data-storage-converter' ? 'file-management' : 'unit-conversion',
      icon: 'arrow-left-right',
    };
  }
  if (tool.category === 'developer') {
    return {topCategory: 'life-tools', subCategory: 'file-management', icon: 'code'};
  }
  if (tool.category === 'currency') {
    return {topCategory: 'calculators', subCategory: 'global-calc', icon: 'coins'};
  }
  return {topCategory: 'calculators', subCategory: 'global-calc', icon: 'calculator'};
}

function adaptKrTool(tool: ToolItem, idx: number): PlatformToolEntry {
  const mapped = classifyKrTool(tool);
  return {
    id: `kr:${tool.id}`,
    name: tool.name,
    description: tool.description,
    icon: mapped.icon,
    topCategory: mapped.topCategory,
    subCategory: mapped.subCategory,
    url: tool.path ?? '',
    supportedCountries: ['kr'],
    supportedLocales: ['ko-KR'],
    visible: tool.status === 'available' && Boolean(tool.path),
    showOnHome: Boolean(tool.isPopular),
    featured: Boolean(tool.isPopular),
    sortOrder: 100 + idx,
    status: tool.status === 'available' && tool.path ? 'available' : 'coming_soon',
    seoTitle: `${tool.name} | 인포킷`,
    seoDescription: tool.description,
    keywords: tool.keywords,
    source: 'kr',
    originalId: tool.id,
  };
}

function adaptRegionalTool(tool: GlobalToolDefinition, idx: number): PlatformToolEntry {
  return {
    id: `regional:${tool.id}`,
    name: tool.name,
    description: tool.shortDesc,
    icon: 'calculator',
    topCategory: 'calculators',
    subCategory: 'global-calc',
    url: tool.path,
    supportedCountries: [tool.country],
    supportedLocales: [...GLOBAL_COUNTRIES[tool.country].supportedLocales],
    visible: tool.status === 'available',
    showOnHome: tool.status === 'available',
    featured: tool.status === 'available',
    sortOrder: 300 + idx,
    status: tool.status === 'available' ? 'available' : 'coming_soon',
    seoTitle: tool.seoTitle,
    seoDescription: tool.seoDescription,
    keywords: tool.keywords,
    source: 'regional',
    originalId: tool.id,
  };
}

function adaptCommonTool(tool: CommonToolDefinition, idx: number): PlatformToolEntry {
  const mapped = classifyCommonTool(tool);
  return {
    id: `global:${tool.slug}`,
    name: tool.name,
    description: tool.shortDesc,
    icon: mapped.icon,
    topCategory: mapped.topCategory,
    subCategory: mapped.subCategory,
    url: tool.path,
    supportedCountries: ALL_COUNTRIES,
    supportedLocales: ALL_LOCALES,
    visible: true,
    showOnHome: false,
    featured: false,
    sortOrder: 500 + idx,
    status: 'available',
    seoTitle: tool.seoTitle,
    seoDescription: tool.seoDescription,
    keywords: tool.keywords,
    source: 'global',
    originalId: tool.slug,
  };
}

function adaptExcelTool(tool: ExcelToolMeta, idx: number): PlatformToolEntry {
  return {
    id: `excel:${tool.slug}`,
    name: tool.nameKo,
    description: tool.descKo,
    icon: tool.icon,
    topCategory: 'excel',
    subCategory: tool.subCategory,
    url: tool.path,
    supportedCountries: ALL_COUNTRIES,
    supportedLocales: ALL_LOCALES,
    visible: true,
    showOnHome: true,
    featured: true,
    sortOrder: 50 + idx,
    status: 'available',
    seoTitle: tool.seoTitleKo,
    seoDescription: tool.seoDescKo,
    keywords: tool.keywords,
    source: 'excel',
    originalId: tool.slug,
  };
}

function adaptDocsTool(tool: DocsToolMeta, idx: number): PlatformToolEntry {
  return {
    id: `docs:${tool.slug}`,
    name: tool.nameKo,
    description: tool.descKo,
    icon:
      tool.icon === 'file-spreadsheet'
        ? 'file-spreadsheet'
        : tool.icon === 'layout-template'
          ? 'layout-template'
          : tool.icon === 'clipboard-check'
            ? 'check-square'
            : 'file-text',
    topCategory: 'docs',
    subCategory: tool.subCategory,
    url: tool.path,
    supportedCountries: ALL_COUNTRIES,
    supportedLocales: ALL_LOCALES,
    visible: true,
    showOnHome: true,
    featured: true,
    sortOrder: 40 + idx,
    status: 'available',
    seoTitle: tool.seoTitleKo,
    seoDescription: tool.seoDescKo,
    keywords: tool.keywords,
    source: 'docs-suite',
    originalId: tool.slug,
  };
}

function adaptProductivityTool(
  tool: ProductivityToolMeta,
  index: number
): PlatformToolEntry {
  const ko = getProductivityStrings('ko-KR').tools[tool.slug];
  return {
    id: `prod:${tool.slug}`,
    name: ko.name,
    description: ko.shortDesc,
    topCategory: 'productivity',
    subCategory: tool.subCategory,
    icon: 'check-square',
    url: tool.path,
    supportedCountries: ALL_COUNTRIES,
    supportedLocales: ALL_LOCALES,
    status: 'available',
    showOnHome: true,
    featured: true,
    visible: true,
    sortOrder: 500 + index,
    seoTitle: ko.seoTitle,
    seoDescription: ko.seoDescription,
    keywords: tool.keywords,
    source: 'productivity-suite',
    originalId: tool.slug,
  };
}

/**
 * Unified, data-driven registry built from existing source-of-truth catalogs.
 * Zero tool logic duplicated; future tools added to catalogs appear automatically.
 */
export const PLATFORM_TOOLS_REGISTRY: PlatformToolEntry[] = [
  ...PRODUCTIVITY_SUITE_TOOLS.map((t, i) => adaptProductivityTool(t, i)),
  ...DOCS_SUITE_TOOLS.map((t, i) => adaptDocsTool(t, i)),
  ...EXCEL_SUITE_TOOLS.map((t, i) => adaptExcelTool(t, i)),
  ...TOOLS_CATALOG.map((t, i) => adaptKrTool(t, i)),
  ...GLOBAL_TOOLS_CATALOG.map((t, i) => adaptRegionalTool(t, i)),
  ...COMMON_TOOLS_CATALOG.map((t, i) => adaptCommonTool(t, i)),
];

export const HOME_PREVIEW_TOOL_IDS: Record<
  LivePlatformCategoryId,
  {kr: string[]; global: string[]}
> = {
  excel: {
    kr: [
      'excel:functions',
      'excel:formula-generator',
      'excel:editor',
      'excel:templates',
    ],
    global: [
      'excel:functions',
      'excel:formula-generator',
      'excel:editor',
      'excel:templates',
    ],
  },
  docs: {
    kr: [
      'docs:quotation',
      'docs:invoice',
      'docs:contracts',
      'docs:templates',
    ],
    global: [
      'docs:quotation',
      'docs:invoice',
      'docs:contracts',
      'docs:templates',
    ],
  },
  'pdf-files': {
    kr: [
      'kr:tool-pdf-merge',
      'kr:tool-pdf-split',
      'kr:tool-image-compressor',
      'kr:tool-character-counter',
    ],
    global: [
      'global:pdf-merge',
      'global:pdf-split',
      'global:image-compressor',
      'global:character-counter',
    ],
  },
  'life-tools': {
    kr: [
      'kr:tool-qr-generator',
      'kr:tool-unit-converter',
      'kr:tool-date-calculator',
      'kr:tool-random-picker',
    ],
    global: [
      'global:qr-code-generator',
      'global:unit-converter',
      'global:date-calculator',
      'global:random-picker',
    ],
  },
  productivity: {
    kr: [
      'prod:todo',
      'prod:calendar',
      'prod:ledger',
      'prod:habits',
    ],
    global: [
      'prod:todo',
      'prod:calendar',
      'prod:ledger',
      'prod:habits',
    ],
  },
};

const COMPACT_EXTRA_TOOL_LABELS: Record<
  GlobalLocaleCode,
  Record<string, string>
> = {
  'ko-KR': {
    'csv-viewer': 'CSV 파일 뷰어',
    'json-file-viewer': 'JSON 파일 뷰어',
    'average-calculator': '평균 계산기',
  },
  'en-US': {
    'csv-viewer': 'CSV Viewer',
    'json-file-viewer': 'JSON File Viewer',
    'average-calculator': 'Average Calculator',
  },
  'en-GB': {
    'csv-viewer': 'CSV Viewer',
    'json-file-viewer': 'JSON File Viewer',
    'average-calculator': 'Average Calculator',
  },
  'en-CA': {
    'csv-viewer': 'CSV Viewer',
    'json-file-viewer': 'JSON File Viewer',
    'average-calculator': 'Average Calculator',
  },
  'en-AU': {
    'csv-viewer': 'CSV Viewer',
    'json-file-viewer': 'JSON File Viewer',
    'average-calculator': 'Average Calculator',
  },
  'en-IN': {
    'csv-viewer': 'CSV Viewer',
    'json-file-viewer': 'JSON File Viewer',
    'average-calculator': 'Average Calculator',
  },
  'de-DE': {
    'csv-viewer': 'CSV-Viewer',
    'json-file-viewer': 'JSON-Datei-Viewer',
    'average-calculator': 'Durchschnittsrechner',
  },
  'ja-JP': {
    'csv-viewer': 'CSVビューア',
    'json-file-viewer': 'JSONビューア',
    'average-calculator': '平均値計算',
  },
  'zh-CN': {
    'csv-viewer': 'CSV 查看器',
    'json-file-viewer': 'JSON 文件查看器',
    'average-calculator': '平均值计算器',
  },
  'fr-FR': {
    'csv-viewer': 'Visionneuse CSV',
    'json-file-viewer': 'Visionneuse JSON',
    'average-calculator': 'Calcul de moyenne',
  },
  'fr-CA': {
    'csv-viewer': 'Visionneuse CSV',
    'json-file-viewer': 'Visionneuse JSON',
    'average-calculator': 'Calcul de moyenne',
  },
  'pt-BR': {
    'csv-viewer': 'Visualizador CSV',
    'json-file-viewer': 'Visualizador JSON',
    'average-calculator': 'Calculadora de média',
  },
  'es-ES': {
    'csv-viewer': 'Visor CSV',
    'json-file-viewer': 'Visor JSON',
    'average-calculator': 'Calculadora de media',
  },
};

export function getLocalizedPlatformTool(
  entry: PlatformToolEntry,
  locale: GlobalLocaleCode
): {name: string; description: string} {
  if (entry.source === 'productivity-suite') {
    const ui = getProductivityStrings(locale);
    const slug = entry.originalId as ProductivityToolSlug;
    return {
      name: ui.tools[slug]?.name ?? entry.name,
      description: ui.tools[slug]?.shortDesc ?? entry.description,
    };
  }
  if (entry.source === 'docs-suite') {
    const ui = getDocsSuiteStrings(locale);
    const slug = entry.originalId as DocsToolSlug;
    return {
      name: ui.toolNames[slug] ?? entry.name,
      description: ui.toolDescs[slug] ?? entry.description,
    };
  }
  if (entry.source === 'excel') {
    const ui = getExcelSuiteStrings(locale);
    const slug = entry.originalId as ExcelToolSlug;
    return {
      name: ui.toolNames[slug] ?? entry.name,
      description: ui.toolDescs[slug] ?? entry.description,
    };
  }
  if (entry.source === 'global') {
    const common = COMMON_TOOLS_CATALOG.find((t) => t.slug === entry.originalId);
    if (common) {
      const loc = getLocalizedSharedTool(common, locale);
      const overrideName = COMPACT_EXTRA_TOOL_LABELS[locale]?.[entry.originalId];
      return {
        name: overrideName ?? loc.name,
        description: loc.shortDesc,
      };
    }
  }
  return {name: entry.name, description: entry.description};
}

const PDF_FILE_SUBCATEGORIES = new Set(['doc-conversion-pdf', 'pdf', 'image', 'file-management', 'text']);
const PRODUCTIVITY_TOOL_IDS = new Set([
  'prod:todo',
  'prod:calendar',
  'prod:ledger',
  'prod:habits',
  'prod:focus',
  'docs:checklist',
  'docs:meeting-minutes',
  'docs:work-log',
  'docs:templates',
  'excel:templates',
  'excel:practice',
]);

export function getLivePlatformTools(options?: {
  country?: GlobalCountryCode;
  topCategory?: PlatformTopCategoryId;
  subCategory?: string;
}): PlatformToolEntry[] {
  return PLATFORM_TOOLS_REGISTRY.filter((entry) => {
    if (entry.status !== 'available' || !entry.visible || !entry.url) return false;
    if (options?.country && !entry.supportedCountries.includes(options.country)) {
      return false;
    }
    if (options?.topCategory) {
      if (options.topCategory === 'pdf-files') {
        if (!PDF_FILE_SUBCATEGORIES.has(entry.subCategory)) return false;
      } else if (options.topCategory === 'productivity') {
        if (!PRODUCTIVITY_TOOL_IDS.has(entry.id)) return false;
      } else if (entry.topCategory !== options.topCategory) {
        return false;
      }
    }
    if (options?.subCategory && entry.subCategory !== options.subCategory) {
      return false;
    }
    return true;
  }).sort((a, b) => a.sortOrder - b.sortOrder);
}

/** Returns unique live tool count for the Korean platform (no cross-category double counting). */
export function getUniqueKrLiveToolCount(): number {
  return getLivePlatformTools({country: 'kr'}).length;
}


export function getMain6Categories(
  country: GlobalCountryCode,
  locale: GlobalLocaleCode
): Array<{
  id: PlatformTopCategoryId;
  path: string;
  icon: PlatformIconKey;
  label: string;
  shortDesc: string;
  liveCount: number;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}> {
  return MAIN_6_CATEGORY_IDS.map((id) => {
    const def = getPlatformCategoryById(id)!;
    const copy = getPlatformCategoryCopy(id, locale);
    const liveCount = getLivePlatformTools({country, topCategory: id}).length;
    return {
      id,
      path: def.path,
      icon: def.icon,
      label: copy.label,
      shortDesc: copy.shortDesc,
      liveCount,
      accentBg: def.accentBg,
      accentBorder: def.accentBorder,
      accentText: def.accentText,
    };
  });
}

export function getHomePreviewToolsForCategory(
  categoryId: LivePlatformCategoryId,
  country: GlobalCountryCode
): PlatformToolEntry[] {
  const ids =
    country === 'kr'
      ? HOME_PREVIEW_TOOL_IDS[categoryId].kr
      : HOME_PREVIEW_TOOL_IDS[categoryId].global;
  return ids
    .map((id) =>
      PLATFORM_TOOLS_REGISTRY.find(
        (entry) =>
          entry.id === id &&
          entry.status === 'available' &&
          entry.visible &&
          Boolean(entry.url) &&
          entry.supportedCountries.includes(country)
      )
    )
    .filter((entry): entry is PlatformToolEntry => Boolean(entry));
}

export function searchPlatformTools(
  rawQuery: string,
  options: {
    country?: GlobalCountryCode;
    locale: GlobalLocaleCode;
    topCategory?: PlatformTopCategoryId;
    limit?: number;
  }
): PlatformToolEntry[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const candidates = getLivePlatformTools({
    country: options.country,
    topCategory: options.topCategory,
  });
  const matches = candidates.filter((entry) => {
    const loc = getLocalizedPlatformTool(entry, options.locale);
    const haystack = [
      loc.name,
      loc.description,
      entry.name,
      entry.description,
      ...entry.keywords,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
  return typeof options.limit === 'number' ? matches.slice(0, options.limit) : matches;
}

export function getRelatedPlatformTools(
  toolId: string,
  country: GlobalCountryCode,
  limit = 6
): PlatformToolEntry[] {
  const current = PLATFORM_TOOLS_REGISTRY.find((t) => t.id === toolId);
  if (!current) return [];
  const pool = getLivePlatformTools({country}).filter((t) => t.id !== toolId);
  const sameSub = pool.filter(
    (t) =>
      t.topCategory === current.topCategory &&
      t.subCategory === current.subCategory
  );
  const sameTop = pool.filter(
    (t) =>
      t.topCategory === current.topCategory &&
      t.subCategory !== current.subCategory
  );
  return [...sameSub, ...sameTop].slice(0, limit);
}

/**
 * UI strings for PlatformCategoryPage across all 13 locales.
 */
export interface PlatformUiCopy {
  allSubCategories: string;
  searchPlaceholder: string;
  clearSearch: string;
  liveToolsCount: (n: number) => string;
  noResults: string;
  openTool: string;
  favoritesTitle: string;
  recentTitle: string;
  plannedRoadmapTitle: string;
  plannedRoadmapNote: string;
  otherCategoriesTitle: string;
  backHome: string;
  calculatorsLink: string;
  globalHubLink: string;
  localOnlyBadge: string;
}

const EN_PLATFORM_UI: PlatformUiCopy = {
  allSubCategories: 'All',
  searchPlaceholder: 'Search tools in this category…',
  clearSearch: 'Clear search',
  liveToolsCount: (n) => `${n} live tools`,
  noResults: 'No matching live tools found.',
  openTool: 'Open',
  favoritesTitle: 'Saved Favorites',
  recentTitle: 'Recently Used',
  plannedRoadmapTitle: 'Planned Subcategories',
  plannedRoadmapNote:
    'The following areas are mapped in our platform roadmap and are not yet active.',
  otherCategoriesTitle: 'Explore Other Categories',
  backHome: 'Home',
  calculatorsLink: 'All Calculators',
  globalHubLink: 'All Global Tools',
  localOnlyBadge: 'Browser-local',
};

const PLATFORM_UI_BY_LOCALE: Record<GlobalLocaleCode, PlatformUiCopy> = {
  'ko-KR': {
    allSubCategories: '전체',
    searchPlaceholder: '도구 이름 또는 키워드 검색…',
    clearSearch: '검색어 지우기',
    liveToolsCount: (n) => `운영 중 ${n}개`,
    noResults: '일치하는 도구를 찾을 수 없습니다.',
    openTool: '열기',
    favoritesTitle: '즐겨찾기',
    recentTitle: '최근 사용',
    plannedRoadmapTitle: '추후 확장 예정 세부 영역',
    plannedRoadmapNote:
      '아래 세부 카테고리는 플랫폼 확장 로드맵에 등록되어 있으며 현재는 개발 준비 중입니다.',
    otherCategoriesTitle: '다른 카테고리 살펴보기',
    backHome: '홈',
    calculatorsLink: '전체 계산기',
    globalHubLink: '전체 글로벌 도구',
    localOnlyBadge: '브라우저 처리',
  },
  'en-US': EN_PLATFORM_UI,
  'en-GB': EN_PLATFORM_UI,
  'en-CA': EN_PLATFORM_UI,
  'en-AU': EN_PLATFORM_UI,
  'en-IN': EN_PLATFORM_UI,
  'de-DE': {
    ...EN_PLATFORM_UI,
    allSubCategories: 'Alle',
    searchPlaceholder: 'Tools in dieser Kategorie suchen…',
    clearSearch: 'Suche löschen',
    liveToolsCount: (n) => `${n} aktive Tools`,
    noResults: 'Keine passenden aktiven Tools gefunden.',
    openTool: 'Öffnen',
    favoritesTitle: 'Favoriten',
    recentTitle: 'Zuletzt verwendet',
    otherCategoriesTitle: 'Weitere Kategorien',
    backHome: 'Start',
    calculatorsLink: 'Alle Rechner',
    globalHubLink: 'Alle globalen Tools',
    localOnlyBadge: 'Lokal im Browser',
  },
  'ja-JP': {
    ...EN_PLATFORM_UI,
    allSubCategories: 'すべて',
    searchPlaceholder: 'ツール名やキーワードで検索…',
    clearSearch: '検索をクリア',
    liveToolsCount: (n) => `${n}件のツール`,
    noResults: '該当するツールが見つかりませんでした。',
    openTool: '開く',
    favoritesTitle: 'お気に入り',
    recentTitle: '最近使ったツール',
    otherCategoriesTitle: '他のカテゴリを見る',
    backHome: 'ホーム',
    calculatorsLink: 'すべての計算機',
    globalHubLink: 'すべてのグローバルツール',
    localOnlyBadge: 'ブラウザ処理',
  },
  'zh-CN': {
    ...EN_PLATFORM_UI,
    allSubCategories: '全部',
    searchPlaceholder: '搜索此分类下的工具…',
    clearSearch: '清除搜索',
    liveToolsCount: (n) => `${n} 个可用工具`,
    noResults: '未找到匹配的可用工具。',
    openTool: '打开',
    favoritesTitle: '收藏夹',
    recentTitle: '最近使用',
    otherCategoriesTitle: '探索其他分类',
    backHome: '首页',
    calculatorsLink: '全部计算器',
    globalHubLink: '全部全球工具',
    localOnlyBadge: '浏览器本地',
  },
  'fr-FR': {
    ...EN_PLATFORM_UI,
    allSubCategories: 'Tous',
    searchPlaceholder: 'Rechercher un outil dans cette catégorie…',
    clearSearch: 'Effacer la recherche',
    liveToolsCount: (n) => `${n} outils actifs`,
    noResults: 'Aucun outil actif correspondant.',
    openTool: 'Ouvrir',
    favoritesTitle: 'Favoris',
    recentTitle: 'Récemment utilisés',
    otherCategoriesTitle: 'Autres catégories',
    backHome: 'Accueil',
    calculatorsLink: 'Tous les calculateurs',
    globalHubLink: 'Tous les outils mondiaux',
    localOnlyBadge: 'Local navigateur',
  },
  'fr-CA': {
    ...EN_PLATFORM_UI,
    allSubCategories: 'Tous',
    searchPlaceholder: 'Rechercher un outil dans cette catégorie…',
    clearSearch: 'Effacer la recherche',
    liveToolsCount: (n) => `${n} outils actifs`,
    noResults: 'Aucun outil actif correspondant.',
    openTool: 'Ouvrir',
    favoritesTitle: 'Favoris',
    recentTitle: 'Récemment utilisés',
    otherCategoriesTitle: 'Autres catégories',
    backHome: 'Accueil',
    calculatorsLink: 'Tous les calculateurs',
    globalHubLink: 'Tous les outils mondiaux',
    localOnlyBadge: 'Local navigateur',
  },
  'pt-BR': {
    ...EN_PLATFORM_UI,
    allSubCategories: 'Todos',
    searchPlaceholder: 'Buscar ferramentas nesta categoria…',
    clearSearch: 'Limpar busca',
    liveToolsCount: (n) => `${n} ferramentas ativas`,
    noResults: 'Nenhuma ferramenta ativa encontrada.',
    openTool: 'Abrir',
    favoritesTitle: 'Favoritos',
    recentTitle: 'Usados recentemente',
    otherCategoriesTitle: 'Outras categorias',
    backHome: 'Início',
    calculatorsLink: 'Todas as calculadoras',
    globalHubLink: 'Todas as ferramentas globais',
    localOnlyBadge: 'Local no navegador',
  },
  'es-ES': {
    ...EN_PLATFORM_UI,
    allSubCategories: 'Todos',
    searchPlaceholder: 'Buscar herramientas en esta categoría…',
    clearSearch: 'Limpiar búsqueda',
    liveToolsCount: (n) => `${n} herramientas activas`,
    noResults: 'No se encontraron herramientas activas.',
    openTool: 'Abrir',
    favoritesTitle: 'Favoritos',
    recentTitle: 'Usados recientemente',
    otherCategoriesTitle: 'Otras categorías',
    backHome: 'Inicio',
    calculatorsLink: 'Todas las calculadoras',
    globalHubLink: 'Todas las herramientas globales',
    localOnlyBadge: 'Local navegador',
  },
};

export function getPlatformUiCopy(locale: GlobalLocaleCode): PlatformUiCopy {
  return PLATFORM_UI_BY_LOCALE[locale] ?? EN_PLATFORM_UI;
}
