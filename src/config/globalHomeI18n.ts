import type {GlobalLocaleCode} from './globalCountries';
import {
  getCommonToolBySlug,
  type CommonToolDefinition,
} from './commonToolsCatalog';
import {getLocalizedSharedTool} from './sharedToolsI18n';

export type RegionalLocaleCode = Exclude<GlobalLocaleCode, 'ko-KR'>;

export type UnifiedPlatformCatId =
  | 'calculators'
  | 'excel'
  | 'docs'
  | 'pdf-files'
  | 'life-tools'
  | 'productivity';

export interface LocalizedStudioDef {
  id: 'file-studio' | 'photo-studio' | 'file-organizer';
  title: string;
  badge: string;
  shortDesc: string;
  menuDesc: string;
  features: string[];
  ctaLabel: string;
  primaryPath: string;
  uiLangNote?: string;
  quickLinks: Array<{slug?: string; path?: string; label: string}>;
}

export interface GlobalHomeLocalePack {
  header: {
    allTools: string;
    categories: string;
    search: string;
    favorites: string;
    coreCategoriesTitle: string;
    studiosMenuTitle: string;
    localOnlyShort: string;
    viewAll: string;
    openStudio: string;
    about: string;
    contact: string;
    menuLabel: string;
  };
  categories: Record<
    UnifiedPlatformCatId,
    {
      label: string;
      shortDesc: string;
      /** 'local' scrolls to #global-calculators, otherwise routes to /global/ with sessionStorage filter */
      target: 'local' | 'excel' | 'data' | 'pdf' | 'image' | 'life' | 'productivity';
    }
  >;
  sections: {
    categoriesTitle: string;
    categoriesSubtitle: string;
    recommendedTitle: string;
    recommendedSubtitle: string;
    studiosTitle: string;
    studiosBadge: string;
    pdfStudioHeading: string;
    photoStudioHeading: string;
    organizerHeading: string;
    organizerCta: string;
    organizerPrivacyNote: string;
    excelDataTitle: string;
    excelDataSubtitle: string;
    lifeProdTitle: string;
    lifeProdSubtitle: string;
    favoritesTitle: string;
    favoritesEmpty: string;
    recentTitle: string;
    recentEmpty: string;
    clearRecent: string;
    openTool: string;
    viewAllGlobal: string;
    searchStudiosHeading: string;
    searchCatsHeading: string;
    koUiBadge: string;
  };
  studios: LocalizedStudioDef[];
  extraCommonTools: Record<string, {name: string; shortDesc: string}>;
}

const EN_EXTRA_TOOLS: Record<string, {name: string; shortDesc: string}> = {
  'pdf-compress': {
    name: 'PDF Compressor',
    shortDesc: 'Reduce PDF file size directly in your browser without uploading files.',
  },
  'pdf-rotate': {
    name: 'PDF Rotate Pages',
    shortDesc: 'Rotate PDF pages 90, 180, or 270 degrees and download instantly.',
  },
  'image-to-pdf': {
    name: 'Image to PDF',
    shortDesc: 'Combine JPG, PNG, or WebP images into a single clean PDF document.',
  },
  'csv-viewer': {
    name: 'CSV Viewer',
    shortDesc: 'Inspect, search, and preview CSV spreadsheets locally in a clean table.',
  },
  'json-file-viewer': {
    name: 'JSON File Viewer',
    shortDesc: 'Open and browse structured JSON files safely in your browser.',
  },
  'data-storage-converter': {
    name: 'Data Storage Converter',
    shortDesc: 'Convert between KB, MB, GB, TB, and binary IEC storage units.',
  },
  'average-calculator': {
    name: 'Average Calculator',
    shortDesc: 'Compute mean, median, min, max, and sum from any list of numbers.',
  },
  'profit-margin-calculator': {
    name: 'Profit Margin Calculator',
    shortDesc: 'Calculate gross margin percentage, markup, and unit profit quickly.',
  },
  'working-days-calculator': {
    name: 'Working Days Calculator',
    shortDesc: 'Count business days between two dates excluding weekends.',
  },
  'countdown-timer': {
    name: 'Countdown Timer',
    shortDesc: 'Simple browser countdown timer with pause, reset, and alert chime.',
  },
};

function makeEnglishPack(overrides?: {
  allTools?: string;
  excelLabel?: string;
  regionalNote?: string;
}): GlobalHomeLocalePack {
  return {
    header: {
      allTools: overrides?.allTools ?? 'All Tools',
      categories: 'Categories',
      search: 'Search',
      favorites: 'Favorites',
      coreCategoriesTitle: 'Core Categories (6)',
      studiosMenuTitle: 'Specialized Studios (Local)',
      localOnlyShort: '100% browser-local · no uploads',
      viewAll: 'View all',
      openStudio: 'Open studio',
      about: 'About',
      contact: 'Contact',
      menuLabel: 'Categories and Specialized Studios menu',
    },
    categories: {
      calculators: {
        label: 'Calculators',
        shortDesc: 'Regional tax, payroll, VAT, loan, and everyday estimators',
        target: 'local',
      },
      excel: {
        label: overrides?.excelLabel ?? 'Excel & Data',
        shortDesc: 'CSV viewer, JSON viewer/formatter, margins & storage units',
        target: 'data',
      },
      docs: {
        label: 'Documents & Text',
        shortDesc: 'Text cleaner, word counter, diff checker & quick text tools',
        target: 'productivity',
      },
      'pdf-files': {
        label: 'PDF & Images',
        shortDesc: 'Merge, split, compress, rotate PDFs and optimize photos',
        target: 'pdf',
      },
      'life-tools': {
        label: 'Everyday Utilities',
        shortDesc: 'Date difference, working days, time zones & currency',
        target: 'life',
      },
      productivity: {
        label: 'Work Productivity',
        shortDesc: 'QR generator, password tool, countdown timer & stopwatch',
        target: 'productivity',
      },
    },
    sections: {
      categoriesTitle: 'Explore by Category',
      categoriesSubtitle: 'Regional calculators plus privacy-first browser utilities in one place.',
      recommendedTitle: 'Recommended Tools',
      recommendedSubtitle: 'Quick-start local calculators and everyday browser utilities.',
      studiosTitle: 'Specialized Studios',
      studiosBadge: 'No server uploads · Processed in your browser',
      pdfStudioHeading: 'PDF & Document Studio',
      photoStudioHeading: 'Photo Studio',
      organizerHeading: 'Unified File Organizer',
      organizerCta: 'Open Organizer',
      organizerPrivacyNote: 'Auto-classify, batch rename, SHA-256 duplicate check & ZIP locally.',
      excelDataTitle: 'Excel & Data Tools',
      excelDataSubtitle: 'Inspect CSV/JSON files and run everyday business calculations locally.',
      lifeProdTitle: 'Life & Productivity Tools',
      lifeProdSubtitle: 'Practical daily helpers for time zones, QR codes, text, and focus.',
      favoritesTitle: 'Favorites',
      favoritesEmpty: 'Star any utility in the Global Hub to pin it here for quick access.',
      recentTitle: 'Recently Used',
      recentEmpty: 'Tools you open will appear here automatically on this device.',
      clearRecent: 'Clear history',
      openTool: 'Open tool',
      viewAllGlobal: 'Browse all global utilities',
      searchStudiosHeading: 'Specialized Studios',
      searchCatsHeading: 'Categories',
      koUiBadge: 'KO UI',
    },
    studios: [
      {
        id: 'file-studio',
        title: 'PDF & Document Studio',
        badge: 'Browser PDF Tools',
        shortDesc: 'Merge, split, compress, rotate, watermark, and convert PDFs directly in your browser.',
        menuDesc: 'Merge, split, compress, rotate & convert PDFs',
        features: ['PDF Merge', 'PDF Split', 'PDF Compress', 'Rotate Pages', 'Image to PDF'],
        ctaLabel: 'Open PDF Tools',
        primaryPath: '/global/pdf-merge/',
        quickLinks: [
          {slug: 'pdf-merge', label: 'PDF Merge'},
          {slug: 'pdf-split', label: 'PDF Split'},
          {slug: 'pdf-compress', label: 'PDF Compress'},
          {slug: 'image-to-pdf', label: 'Image to PDF'},
        ],
      },
      {
        id: 'photo-studio',
        title: 'Photo Studio',
        badge: 'Image Tools',
        shortDesc: 'Compress, resize, crop, and convert JPG, PNG, and WebP photos without losing control of privacy.',
        menuDesc: 'Resize, compress, crop & convert images locally',
        features: ['Compress', 'Resize', 'Crop', 'JPG / PNG / WebP', 'Image to PDF'],
        ctaLabel: 'Open Photo Tools',
        primaryPath: '/global/image-compressor/',
        quickLinks: [
          {slug: 'image-compressor', label: 'Image Compressor'},
          {slug: 'image-resizer', label: 'Image Resizer'},
          {slug: 'image-cropper', label: 'Image Cropper'},
          {slug: 'image-format-converter', label: 'Format Converter'},
        ],
      },
      {
        id: 'file-organizer',
        title: 'Unified File Organizer',
        badge: 'KO UI',
        shortDesc: 'Sort PDF, JPG, PNG, WebP, TXT, CSV, and XLSX files into virtual folders with batch rename, SHA-256 duplicate checks, and ZIP export.',
        menuDesc: 'Batch sort, rename, SHA-256 dedupe & ZIP (KO UI)',
        features: ['Auto Classify', 'Batch Rename', 'SHA-256 Dedupe', 'Folder Preview', 'ZIP Export'],
        ctaLabel: 'Open Organizer',
        primaryPath: '/platform/file-studio/organizer/',
        uiLangNote: 'Workbench interface currently opens in Korean (KO UI).',
        quickLinks: [
          {path: '/platform/file-studio/organizer/', label: 'Launch Workbench'},
        ],
      },
    ],
    extraCommonTools: EN_EXTRA_TOOLS,
  };
}

export const GLOBAL_HOME_I18N: Record<RegionalLocaleCode, GlobalHomeLocalePack> = {
  'en-US': makeEnglishPack(),
  'en-GB': makeEnglishPack(),
  'en-CA': makeEnglishPack(),
  'en-AU': makeEnglishPack(),
  'en-IN': makeEnglishPack(),

  'de-DE': {
    header: {
      allTools: 'Alle Tools',
      categories: 'Kategorien',
      search: 'Suche',
      favorites: 'Favoriten',
      coreCategoriesTitle: 'Hauptkategorien (6)',
      studiosMenuTitle: 'Spezial-Studios (Lokal)',
      localOnlyShort: '100 % lokal im Browser · kein Upload',
      viewAll: 'Alle ansehen',
      openStudio: 'Studio öffnen',
      about: 'Über uns',
      contact: 'Kontakt',
      menuLabel: 'Kategorien- und Spezial-Studios-Menü',
    },
    categories: {
      calculators: {
        label: 'Rechner',
        shortDesc: 'MwSt., Einkommensteuer, Sozialversicherung, Kredit & Miete',
        target: 'local',
      },
      excel: {
        label: 'Excel & Daten',
        shortDesc: 'CSV-/JSON-Viewer, Gewinnmarge & Speichereinheiten',
        target: 'data',
      },
      docs: {
        label: 'Dokumente & Text',
        shortDesc: 'Textbereinigung, Wörterzähler & Textvergleich',
        target: 'productivity',
      },
      'pdf-files': {
        label: 'PDF & Bilder',
        shortDesc: 'PDFs zusammenführen, teilen, komprimieren & Bilder optimieren',
        target: 'pdf',
      },
      'life-tools': {
        label: 'Alltagstools',
        shortDesc: 'Datumsdifferenz, Arbeitstage, Zeitzonen & Währungen',
        target: 'life',
      },
      productivity: {
        label: 'Produktivität',
        shortDesc: 'QR-Code, Passwort-Generator, Countdown & Stoppuhr',
        target: 'productivity',
      },
    },
    sections: {
      categoriesTitle: 'Nach Kategorie entdecken',
      categoriesSubtitle: 'Regionale Rechner und lokale Browser-Werkzeuge an einem Ort.',
      recommendedTitle: 'Empfohlene Tools',
      recommendedSubtitle: 'Häufig genutzte Rechner und praktische Sofort-Werkzeuge.',
      studiosTitle: 'Spezial-Studios',
      studiosBadge: 'Kein Server-Upload · Direkt im Browser',
      pdfStudioHeading: 'PDF- & Dokumenten-Studio',
      photoStudioHeading: 'Foto-Studio',
      organizerHeading: 'Zentraler Datei-Organizer',
      organizerCta: 'Organizer öffnen',
      organizerPrivacyNote: 'Automatisch sortieren, umbenennen, SHA-256-Duplikate prüfen & als ZIP laden.',
      excelDataTitle: 'Excel- & Daten-Tools',
      excelDataSubtitle: 'CSV/JSON lokal prüfen und Kennzahlen direkt im Browser berechnen.',
      lifeProdTitle: 'Alltag & Produktivität',
      lifeProdSubtitle: 'Schnelle Helfer für Arbeitstage, Zeitzonen, QR-Codes und Texte.',
      favoritesTitle: 'Favoriten',
      favoritesEmpty: 'Markieren Sie Tools im Global-Hub mit einem Stern für schnellen Zugriff.',
      recentTitle: 'Zuletzt genutzt',
      recentEmpty: 'Geöffnete Rechner erscheinen hier automatisch auf diesem Gerät.',
      clearRecent: 'Verlauf löschen',
      openTool: 'Öffnen',
      viewAllGlobal: 'Alle globalen Tools ansehen',
      searchStudiosHeading: 'Spezial-Studios',
      searchCatsHeading: 'Kategorien',
      koUiBadge: 'KO UI',
    },
    studios: [
      {
        id: 'file-studio',
        title: 'PDF- & Dokumenten-Studio',
        badge: 'PDF-Tools lokal',
        shortDesc: 'PDFs direkt im Browser zusammenführen, teilen, komprimieren, drehen und umwandeln.',
        menuDesc: 'PDF zusammenführen, teilen, komprimieren & drehen',
        features: ['Zusammenführen', 'Teilen', 'Komprimieren', 'Drehen', 'Bild zu PDF'],
        ctaLabel: 'PDF-Tools öffnen',
        primaryPath: '/global/pdf-merge/',
        quickLinks: [
          {slug: 'pdf-merge', label: 'PDF zusammenführen'},
          {slug: 'pdf-split', label: 'PDF teilen'},
          {slug: 'pdf-compress', label: 'PDF komprimieren'},
          {slug: 'image-to-pdf', label: 'Bild zu PDF'},
        ],
      },
      {
        id: 'photo-studio',
        title: 'Foto-Studio',
        badge: 'Bild-Tools lokal',
        shortDesc: 'Fotos sicher im Browser komprimieren, skalieren, zuschneiden und konvertieren.',
        menuDesc: 'Bilder komprimieren, skalieren & konvertieren',
        features: ['Komprimieren', 'Skalieren', 'Zuschneiden', 'JPG/PNG/WebP', 'Bild zu PDF'],
        ctaLabel: 'Foto-Tools öffnen',
        primaryPath: '/global/image-compressor/',
        quickLinks: [
          {slug: 'image-compressor', label: 'Bild komprimieren'},
          {slug: 'image-resizer', label: 'Größe ändern'},
          {slug: 'image-cropper', label: 'Zuschneiden'},
          {slug: 'image-format-converter', label: 'Formatwandler'},
        ],
      },
      {
        id: 'file-organizer',
        title: 'Datei-Organizer',
        badge: 'KO UI',
        shortDesc: 'Sortieren Sie PDF, JPG, PNG, WebP, TXT, CSV und XLSX in virtuelle Ordner inkl. Umbenennung, SHA-256-Prüfung und ZIP-Export.',
        menuDesc: 'Sortieren, Umbenennen, SHA-256 & ZIP (KO UI)',
        features: ['Auto-Sortierung', 'Umbenennen', 'SHA-256-Check', 'Ordnervorschau', 'ZIP-Export'],
        ctaLabel: 'Organizer öffnen',
        primaryPath: '/platform/file-studio/organizer/',
        uiLangNote: 'Die Arbeitsoberfläche öffnet sich derzeit auf Koreanisch (KO UI).',
        quickLinks: [
          {path: '/platform/file-studio/organizer/', label: 'Organizer starten'},
        ],
      },
    ],
    extraCommonTools: {
      'pdf-compress': {name: 'PDF komprimieren', shortDesc: 'PDF-Dateigröße lokal im Browser ohne Upload reduzieren.'},
      'pdf-rotate': {name: 'PDF drehen', shortDesc: 'PDF-Seiten um 90°, 180° oder 270° drehen und speichern.'},
      'image-to-pdf': {name: 'Bild zu PDF', shortDesc: 'JPG-, PNG- oder WebP-Bilder zu einem PDF kombinieren.'},
      'csv-viewer': {name: 'CSV-Viewer', shortDesc: 'CSV-Dateien sicher lokal als Tabelle anzeigen.'},
      'json-file-viewer': {name: 'JSON-Viewer', shortDesc: 'JSON-Dateien übersichtlich direkt im Browser prüfen.'},
      'data-storage-converter': {name: 'Speicher-Umrechner', shortDesc: 'KB, MB, GB, TB und binäre Einheiten umrechnen.'},
      'average-calculator': {name: 'Durchschnittsrechner', shortDesc: 'Mittelwert, Median, Minimum, Maximum und Summe berechnen.'},
      'profit-margin-calculator': {name: 'Gewinnmarge-Rechner', shortDesc: 'Bruttomarge, Aufschlag und Stückgewinn schnell ermitteln.'},
      'working-days-calculator': {name: 'Arbeitstage-Rechner', shortDesc: 'Werktage zwischen zwei Daten ohne Wochenenden zählen.'},
      'countdown-timer': {name: 'Countdown-Timer', shortDesc: 'Einfacher Browser-Timer mit Pause und Signalton.'},
    },
  },

  'ja-JP': {
    header: {
      allTools: '全ツール',
      categories: 'カテゴリ',
      search: '検索',
      favorites: 'お気に入り',
      coreCategoriesTitle: '主要カテゴリ（6分野）',
      studiosMenuTitle: '専門スタジオ（ローカル処理）',
      localOnlyShort: 'ブラウザ内処理・アップロード不要',
      viewAll: 'すべて見る',
      openStudio: 'スタジオを開く',
      about: 'サイト案内',
      contact: 'お問い合わせ',
      menuLabel: 'カテゴリと専門スタジオのメニュー',
    },
    categories: {
      calculators: {
        label: '計算ツール',
        shortDesc: '消費税・所得税・住民税・住宅ローンなど日本向け試算',
        target: 'local',
      },
      excel: {
        label: 'Excel・データ',
        shortDesc: 'CSV/JSONビューア、利益率、データ容量換算',
        target: 'data',
      },
      docs: {
        label: '文書・テキスト',
        shortDesc: '文字数カウント、テキスト整形、差分比較',
        target: 'productivity',
      },
      'pdf-files': {
        label: 'PDF・画像',
        shortDesc: 'PDF結合・分割・圧縮・回転と画像リサイズ・変換',
        target: 'pdf',
      },
      'life-tools': {
        label: '生活ユーティリティ',
        shortDesc: '日数計算・営業日・タイムゾーン・通貨換算',
        target: 'life',
      },
      productivity: {
        label: '業務効率化',
        shortDesc: 'QRコード・パスワード生成・タイマー・ストップウォッチ',
        target: 'productivity',
      },
    },
    sections: {
      categoriesTitle: 'カテゴリから探す',
      categoriesSubtitle: '日本向け計算ツールとサーバー送信不要のブラウザツールを集約。',
      recommendedTitle: 'おすすめツール',
      recommendedSubtitle: 'よく使われる計算ツールと便利なWebユーティリティ。',
      studiosTitle: '専門スタジオ',
      studiosBadge: 'サーバー送信なし・ブラウザ内で完結',
      pdfStudioHeading: 'PDF・文書スタジオ',
      photoStudioHeading: '写真スタジオ',
      organizerHeading: '統合ファイル整理スタジオ',
      organizerCta: '整理スタジオを開く',
      organizerPrivacyNote: '自動分類・一括リネーム・SHA-256重複確認・ZIP作成を端末内で実行。',
      excelDataTitle: 'Excel・データツール',
      excelDataSubtitle: 'CSV/JSONの確認や利益率・平均値の計算を安全に。',
      lifeProdTitle: '生活・業務ツール',
      lifeProdSubtitle: '営業日、時差、QRコード、テキスト整形をすぐに利用。',
      favoritesTitle: 'お気に入り',
      favoritesEmpty: '共通ツールの星マークを押すとここに保存されます。',
      recentTitle: '最近使ったツール',
      recentEmpty: '開いたツールが自動的にここへ表示されます。',
      clearRecent: '履歴を消去',
      openTool: '開く',
      viewAllGlobal: '共通ツール一覧を見る',
      searchStudiosHeading: '専門スタジオ',
      searchCatsHeading: 'カテゴリ',
      koUiBadge: 'KO UI',
    },
    studios: [
      {
        id: 'file-studio',
        title: 'PDF・文書スタジオ',
        badge: 'PDFツール',
        shortDesc: 'PDFの結合・分割・圧縮・回転・画像変換をブラウザだけで安全に処理。',
        menuDesc: 'PDF結合・分割・圧縮・回転・変換',
        features: ['PDF結合', 'PDF分割', 'PDF圧縮', 'ページ回転', '画像→PDF'],
        ctaLabel: 'PDFツールを開く',
        primaryPath: '/global/pdf-merge/',
        quickLinks: [
          {slug: 'pdf-merge', label: 'PDF結合'},
          {slug: 'pdf-split', label: 'PDF分割'},
          {slug: 'pdf-compress', label: 'PDF圧縮'},
          {slug: 'image-to-pdf', label: '画像→PDF'},
        ],
      },
      {
        id: 'photo-studio',
        title: '写真スタジオ',
        badge: '画像ツール',
        shortDesc: 'JPG・PNG・WebP画像の圧縮・リサイズ・切り抜き・形式変換をローカルで実行。',
        menuDesc: '画像圧縮・サイズ変更・変換・切り抜き',
        features: ['画像圧縮', 'サイズ変更', '切り抜き', '形式変換', '画像→PDF'],
        ctaLabel: '写真ツールを開く',
        primaryPath: '/global/image-compressor/',
        quickLinks: [
          {slug: 'image-compressor', label: '画像圧縮'},
          {slug: 'image-resizer', label: 'リサイズ'},
          {slug: 'image-cropper', label: '切り抜き'},
          {slug: 'image-format-converter', label: '形式変換'},
        ],
      },
      {
        id: 'file-organizer',
        title: '統合ファイル整理スタジオ',
        badge: 'KO UI',
        shortDesc: 'PDF・画像・TXT・CSV・XLSXを自動分類し、一括リネーム・SHA-256重複検出後にZIPで保存。',
        menuDesc: '自動分類・リネーム・重複確認・ZIP（KO UI）',
        features: ['自動分類', '一括リネーム', 'SHA-256重複', 'フォルダ確認', 'ZIP保存'],
        ctaLabel: '整理スタジオを開く',
        primaryPath: '/platform/file-studio/organizer/',
        uiLangNote: '現在の操作画面は韓国語（KO UI）で表示されます。',
        quickLinks: [
          {path: '/platform/file-studio/organizer/', label: '作業画面を開く'},
        ],
      },
    ],
    extraCommonTools: {
      'pdf-compress': {name: 'PDF圧縮', shortDesc: 'アップロード不要でPDFサイズをブラウザ内最適化。'},
      'pdf-rotate': {name: 'PDF回転', shortDesc: 'PDFページを90°/180°/270°回転して保存。'},
      'image-to-pdf': {name: '画像→PDF変換', shortDesc: 'JPG・PNG・WebP画像を1つのPDFにまとめます。'},
      'csv-viewer': {name: 'CSVビューア', shortDesc: 'CSVファイルを表形式で安全に閲覧・確認。'},
      'json-file-viewer': {name: 'JSONビューア', shortDesc: 'JSONファイルを整形・確認できるローカルビューア。'},
      'data-storage-converter': {name: 'データ容量変換', shortDesc: 'KB/MB/GB/TBと2進単位を相互換算。'},
      'average-calculator': {name: '平均値計算', shortDesc: '平均・中央値・最小・最大・合計を算出。'},
      'profit-margin-calculator': {name: '利益率計算', shortDesc: '粗利率・マークアップ・利益額を素早く試算。'},
      'working-days-calculator': {name: '営業日計算', shortDesc: '土日を除いた営業日数を日付間からカウント。'},
      'countdown-timer': {name: 'カウントダウンタイマー', shortDesc: '一時停止・リセット対応のシンプルタイマー。'},
    },
  },

  'zh-CN': {
    header: {
      allTools: '全部工具',
      categories: '分类',
      search: '搜索',
      favorites: '收藏',
      coreCategoriesTitle: '核心分类（6大类）',
      studiosMenuTitle: '专业工作室（本地处理）',
      localOnlyShort: '浏览器本地运行 · 无需上传',
      viewAll: '查看全部',
      openStudio: '进入工作室',
      about: '关于',
      contact: '联系我们',
      menuLabel: '分类与专业工作室菜单',
    },
    categories: {
      calculators: {
        label: '计算器',
        shortDesc: '个税、增值税、房贷月供等本地常用计算工具',
        target: 'local',
      },
      excel: {
        label: 'Excel 与数据',
        shortDesc: 'CSV/JSON 查看器、利润率与存储单位换算',
        target: 'data',
      },
      docs: {
        label: '文档与文本',
        shortDesc: '文本清理、字数统计与内容对比工具',
        target: 'productivity',
      },
      'pdf-files': {
        label: 'PDF 与图片',
        shortDesc: 'PDF 合并、拆分、压缩、旋转及图片转换压缩',
        target: 'pdf',
      },
      'life-tools': {
        label: '日常工具',
        shortDesc: '日期差、工作日、时区换算与汇率参考',
        target: 'life',
      },
      productivity: {
        label: '办公效率',
        shortDesc: '二维码生成、密码生成、倒计时与秒表',
        target: 'productivity',
      },
    },
    sections: {
      categoriesTitle: '按分类浏览',
      categoriesSubtitle: '一站式汇总本地常用计算器与隐私优先的浏览器工具。',
      recommendedTitle: '推荐工具',
      recommendedSubtitle: '高频使用的本地计算器与实用在线工具。',
      studiosTitle: '专业工作室',
      studiosBadge: '不上传服务器 · 浏览器内存处理',
      pdfStudioHeading: 'PDF 与文档工作室',
      photoStudioHeading: '图片工作室',
      organizerHeading: '综合文件整理工作室',
      organizerCta: '打开整理工作室',
      organizerPrivacyNote: '本地自动分类、批量重命名、SHA-256 查重与 ZIP 打包。',
      excelDataTitle: 'Excel 与数据工具',
      excelDataSubtitle: '本地查看 CSV/JSON 文件并快速完成常用商业计算。',
      lifeProdTitle: '生活与效率工具',
      lifeProdSubtitle: '工作日统计、时区换算、二维码与文本清理。',
      favoritesTitle: '我的收藏',
      favoritesEmpty: '在通用工具页点击星标即可固定在此处快速访问。',
      recentTitle: '最近使用',
      recentEmpty: '使用过的计算器会自动记录在此设备本地。',
      clearRecent: '清空记录',
      openTool: '打开工具',
      viewAllGlobal: '浏览全部通用工具',
      searchStudiosHeading: '专业工作室',
      searchCatsHeading: '分类',
      koUiBadge: 'KO UI',
    },
    studios: [
      {
        id: 'file-studio',
        title: 'PDF 与文档工作室',
        badge: 'PDF 本地工具',
        shortDesc: '无需上传即可在浏览器内合并、拆分、压缩、旋转及转换 PDF。',
        menuDesc: 'PDF 合并、拆分、压缩、旋转与转换',
        features: ['PDF 合并', 'PDF 拆分', 'PDF 压缩', '页面旋转', '图片转 PDF'],
        ctaLabel: '打开 PDF 工具',
        primaryPath: '/global/pdf-merge/',
        quickLinks: [
          {slug: 'pdf-merge', label: 'PDF 合并'},
          {slug: 'pdf-split', label: 'PDF 拆分'},
          {slug: 'pdf-compress', label: 'PDF 压缩'},
          {slug: 'image-to-pdf', label: '图片转 PDF'},
        ],
      },
      {
        id: 'photo-studio',
        title: '图片工作室',
        badge: '图片本地工具',
        shortDesc: '在浏览器本地完成 JPG、PNG、WebP 图片压缩、缩放、裁剪与格式转换。',
        menuDesc: '图片压缩、缩放、裁剪与格式转换',
        features: ['图片压缩', '调整尺寸', '裁剪', '格式转换', '图片转 PDF'],
        ctaLabel: '打开图片工具',
        primaryPath: '/global/image-compressor/',
        quickLinks: [
          {slug: 'image-compressor', label: '图片压缩'},
          {slug: 'image-resizer', label: '调整尺寸'},
          {slug: 'image-cropper', label: '图片裁剪'},
          {slug: 'image-format-converter', label: '格式转换'},
        ],
      },
      {
        id: 'file-organizer',
        title: '综合文件整理工作室',
        badge: 'KO UI',
        shortDesc: '一次整理 PDF、图片、TXT、CSV、XLSX：自动分类、重命名、SHA-256 查重与 ZIP 导出。',
        menuDesc: '自动分类、重命名、查重与 ZIP（KO UI）',
        features: ['自动分类', '批量重命名', 'SHA-256 查重', '虚拟目录', 'ZIP 导出'],
        ctaLabel: '打开整理工作室',
        primaryPath: '/platform/file-studio/organizer/',
        uiLangNote: '当前工作台界面为韩语（KO UI）。',
        quickLinks: [
          {path: '/platform/file-studio/organizer/', label: '进入工作台'},
        ],
      },
    ],
    extraCommonTools: {
      'pdf-compress': {name: 'PDF 压缩', shortDesc: '无需上传即可在浏览器内减小 PDF 体积。'},
      'pdf-rotate': {name: 'PDF 旋转', shortDesc: '将 PDF 页面旋转 90°/180°/270° 并下载。'},
      'image-to-pdf': {name: '图片转 PDF', shortDesc: '将多张 JPG、PNG 或 WebP 图片合并为一个 PDF。'},
      'csv-viewer': {name: 'CSV 查看器', shortDesc: '在浏览器中安全预览 CSV 表格数据。'},
      'json-file-viewer': {name: 'JSON 查看器', shortDesc: '本地打开并浏览结构化 JSON 文件。'},
      'data-storage-converter': {name: '存储单位换算', shortDesc: '在 KB、MB、GB、TB 与二进制单位间换算。'},
      'average-calculator': {name: '平均值计算器', shortDesc: '计算均值、中位数、最大值、最小值与总和。'},
      'profit-margin-calculator': {name: '利润率计算器', shortDesc: '快速测算毛利率、加价率与单件利润。'},
      'working-days-calculator': {name: '工作日计算器', shortDesc: '统计两个日期之间剔除周末的工作日天数。'},
      'countdown-timer': {name: '倒计时器', shortDesc: '简洁的网页倒计时工具，支持暂停与重置。'},
    },
  },

  'fr-FR': {
    header: {
      allTools: 'Tous les outils',
      categories: 'Catégories',
      search: 'Rechercher',
      favorites: 'Favoris',
      coreCategoriesTitle: 'Catégories principales (6)',
      studiosMenuTitle: 'Studios spécialisés (Local)',
      localOnlyShort: '100 % local · sans envoi serveur',
      viewAll: 'Tout voir',
      openStudio: 'Ouvrir le studio',
      about: 'À propos',
      contact: 'Contact',
      menuLabel: 'Menu catégories et studios spécialisés',
    },
    categories: {
      calculators: {
        label: 'Calculateurs',
        shortDesc: 'Impôt, TVA, crédit immobilier et calculs locaux',
        target: 'local',
      },
      excel: {
        label: 'Excel & Données',
        shortDesc: 'Visionneuse CSV/JSON, marges et unités de stockage',
        target: 'data',
      },
      docs: {
        label: 'Documents & Texte',
        shortDesc: 'Nettoyage de texte, compteur de mots et comparaison',
        target: 'productivity',
      },
      'pdf-files': {
        label: 'PDF & Images',
        shortDesc: 'Fusionner, diviser, compresser PDF et optimiser photos',
        target: 'pdf',
      },
      'life-tools': {
        label: 'Vie pratique',
        shortDesc: 'Différence de dates, jours ouvrés, fuseaux et devises',
        target: 'life',
      },
      productivity: {
        label: 'Productivité',
        shortDesc: 'QR code, mots de passe, minuteur et chronomètre',
        target: 'productivity',
      },
    },
    sections: {
      categoriesTitle: 'Explorer par catégorie',
      categoriesSubtitle: 'Calculateurs régionaux et utilitaires navigateur locaux.',
      recommendedTitle: 'Outils recommandés',
      recommendedSubtitle: 'Calculateurs essentiels et utilitaires du quotidien.',
      studiosTitle: 'Studios spécialisés',
      studiosBadge: 'Aucun envoi serveur · Traitement local',
      pdfStudioHeading: 'Studio PDF & Documents',
      photoStudioHeading: 'Studio Photo',
      organizerHeading: 'Organisateur de fichiers',
      organizerCta: 'Ouvrir l’organisateur',
      organizerPrivacyNote: 'Tri auto, renommage, doublons SHA-256 et export ZIP en local.',
      excelDataTitle: 'Outils Excel & Données',
      excelDataSubtitle: 'Consultez vos fichiers CSV/JSON et calculez marges et moyennes.',
      lifeProdTitle: 'Vie pratique & Productivité',
      lifeProdSubtitle: 'Jours ouvrés, fuseaux horaires, QR codes et texte.',
      favoritesTitle: 'Favoris',
      favoritesEmpty: 'Ajoutez un outil global en favori pour y accéder rapidement.',
      recentTitle: 'Récemment utilisés',
      recentEmpty: 'Vos calculateurs ouverts s’afficheront ici automatiquement.',
      clearRecent: 'Effacer',
      openTool: 'Ouvrir',
      viewAllGlobal: 'Voir tous les outils globaux',
      searchStudiosHeading: 'Studios spécialisés',
      searchCatsHeading: 'Catégories',
      koUiBadge: 'KO UI',
    },
    studios: [
      {
        id: 'file-studio',
        title: 'Studio PDF & Documents',
        badge: 'Outils PDF locaux',
        shortDesc: 'Fusionnez, divisez, compressez, pivotez et convertissez vos PDF dans le navigateur.',
        menuDesc: 'Fusion, division, compression & rotation PDF',
        features: ['Fusion PDF', 'Division PDF', 'Compression', 'Rotation', 'Image vers PDF'],
        ctaLabel: 'Outils PDF',
        primaryPath: '/global/pdf-merge/',
        quickLinks: [
          {slug: 'pdf-merge', label: 'Fusionner PDF'},
          {slug: 'pdf-split', label: 'Diviser PDF'},
          {slug: 'pdf-compress', label: 'Compresser PDF'},
          {slug: 'image-to-pdf', label: 'Image vers PDF'},
        ],
      },
      {
        id: 'photo-studio',
        title: 'Studio Photo',
        badge: 'Outils image locaux',
        shortDesc: 'Compressez, redimensionnez, recadrez et convertissez vos photos sans upload.',
        menuDesc: 'Compresser, redimensionner & convertir images',
        features: ['Compression', 'Redimensionner', 'Recadrer', 'JPG/PNG/WebP', 'Image vers PDF'],
        ctaLabel: 'Outils photo',
        primaryPath: '/global/image-compressor/',
        quickLinks: [
          {slug: 'image-compressor', label: 'Compresser image'},
          {slug: 'image-resizer', label: 'Redimensionner'},
          {slug: 'image-cropper', label: 'Recadrer'},
          {slug: 'image-format-converter', label: 'Convertisseur'},
        ],
      },
      {
        id: 'file-organizer',
        title: 'Organisateur de fichiers',
        badge: 'KO UI',
        shortDesc: 'Classez PDF, JPG, PNG, WebP, TXT, CSV et XLSX en dossiers virtuels avec renommage, SHA-256 et ZIP.',
        menuDesc: 'Tri, renommage, doublons SHA-256 & ZIP (KO UI)',
        features: ['Tri auto', 'Renommage', 'Doublons SHA-256', 'Aperçu dossiers', 'Export ZIP'],
        ctaLabel: 'Ouvrir l’organisateur',
        primaryPath: '/platform/file-studio/organizer/',
        uiLangNote: 'L’interface de l’atelier s’ouvre actuellement en coréen (KO UI).',
        quickLinks: [
          {path: '/platform/file-studio/organizer/', label: 'Lancer l’atelier'},
        ],
      },
    ],
    extraCommonTools: {
      'pdf-compress': {name: 'Compresser PDF', shortDesc: 'Réduisez le poids d’un PDF directement dans le navigateur.'},
      'pdf-rotate': {name: 'Pivoter PDF', shortDesc: 'Pivotez les pages PDF de 90°, 180° ou 270°.'},
      'image-to-pdf': {name: 'Image vers PDF', shortDesc: 'Regroupez JPG, PNG ou WebP dans un seul PDF.'},
      'csv-viewer': {name: 'Visionneuse CSV', shortDesc: 'Consultez des tableaux CSV localement.'},
      'json-file-viewer': {name: 'Visionneuse JSON', shortDesc: 'Ouvrez et parcourez vos fichiers JSON en local.'},
      'data-storage-converter': {name: 'Convertisseur stockage', shortDesc: 'Convertissez Ko, Mo, Go, To et unités binaires.'},
      'average-calculator': {name: 'Calculateur de moyenne', shortDesc: 'Moyenne, médiane, min, max et somme.'},
      'profit-margin-calculator': {name: 'Calculateur de marge', shortDesc: 'Marge brute, taux de marque et bénéfice.'},
      'working-days-calculator': {name: 'Jours ouvrés', shortDesc: 'Comptez les jours ouvrés hors week-ends.'},
      'countdown-timer': {name: 'Minuteur', shortDesc: 'Minuteur simple avec pause et réinitialisation.'},
    },
  },

  'fr-CA': {
    header: {
      allTools: 'Tous les outils',
      categories: 'Catégories',
      search: 'Rechercher',
      favorites: 'Favoris',
      coreCategoriesTitle: 'Catégories principales (6)',
      studiosMenuTitle: 'Studios spécialisés (Local)',
      localOnlyShort: '100 % local · sans téléversement',
      viewAll: 'Tout voir',
      openStudio: 'Ouvrir le studio',
      about: 'À propos',
      contact: 'Contact',
      menuLabel: 'Menu catégories et studios spécialisés',
    },
    categories: {
      calculators: {
        label: 'Calculateurs',
        shortDesc: 'Impôt fédéral, TPS/TVH, REER et prêt hypothécaire',
        target: 'local',
      },
      excel: {
        label: 'Excel & Données',
        shortDesc: 'Visionneuse CSV/JSON, marges et unités de stockage',
        target: 'data',
      },
      docs: {
        label: 'Documents & Texte',
        shortDesc: 'Nettoyage de texte, compteur de mots et comparaison',
        target: 'productivity',
      },
      'pdf-files': {
        label: 'PDF & Images',
        shortDesc: 'Fusionner, diviser, compresser PDF et optimiser photos',
        target: 'pdf',
      },
      'life-tools': {
        label: 'Vie pratique',
        shortDesc: 'Différence de dates, jours ouvrables, fuseaux et devises',
        target: 'life',
      },
      productivity: {
        label: 'Productivité',
        shortDesc: 'Code QR, mots de passe, minuteur et chronomètre',
        target: 'productivity',
      },
    },
    sections: {
      categoriesTitle: 'Explorer par catégorie',
      categoriesSubtitle: 'Calculateurs canadiens et utilitaires locaux dans votre navigateur.',
      recommendedTitle: 'Outils recommandés',
      recommendedSubtitle: 'Calculateurs essentiels et utilitaires du quotidien.',
      studiosTitle: 'Studios spécialisés',
      studiosBadge: 'Aucun téléversement · Traitement local',
      pdfStudioHeading: 'Studio PDF & Documents',
      photoStudioHeading: 'Studio Photo',
      organizerHeading: 'Organisateur de fichiers',
      organizerCta: 'Ouvrir l’organisateur',
      organizerPrivacyNote: 'Tri auto, renommage, doublons SHA-256 et export ZIP en local.',
      excelDataTitle: 'Outils Excel & Données',
      excelDataSubtitle: 'Consultez vos fichiers CSV/JSON et calculez marges et moyennes.',
      lifeProdTitle: 'Vie pratique & Productivité',
      lifeProdSubtitle: 'Jours ouvrables, fuseaux horaires, codes QR et texte.',
      favoritesTitle: 'Favoris',
      favoritesEmpty: 'Ajoutez un outil global en favori pour y accéder rapidement.',
      recentTitle: 'Récemment utilisés',
      recentEmpty: 'Vos calculateurs ouverts s’afficheront ici automatiquement.',
      clearRecent: 'Effacer',
      openTool: 'Ouvrir',
      viewAllGlobal: 'Voir tous les outils globaux',
      searchStudiosHeading: 'Studios spécialisés',
      searchCatsHeading: 'Catégories',
      koUiBadge: 'KO UI',
    },
    studios: [
      {
        id: 'file-studio',
        title: 'Studio PDF & Documents',
        badge: 'Outils PDF locaux',
        shortDesc: 'Fusionnez, divisez, compressez, pivotez et convertissez vos PDF localement.',
        menuDesc: 'Fusion, division, compression & rotation PDF',
        features: ['Fusion PDF', 'Division PDF', 'Compression', 'Rotation', 'Image vers PDF'],
        ctaLabel: 'Outils PDF',
        primaryPath: '/global/pdf-merge/',
        quickLinks: [
          {slug: 'pdf-merge', label: 'Fusionner PDF'},
          {slug: 'pdf-split', label: 'Diviser PDF'},
          {slug: 'pdf-compress', label: 'Compresser PDF'},
          {slug: 'image-to-pdf', label: 'Image vers PDF'},
        ],
      },
      {
        id: 'photo-studio',
        title: 'Studio Photo',
        badge: 'Outils image locaux',
        shortDesc: 'Compressez, redimensionnez, recadrez et convertissez vos photos sans téléversement.',
        menuDesc: 'Compresser, redimensionner & convertir images',
        features: ['Compression', 'Redimensionner', 'Recadrer', 'JPG/PNG/WebP', 'Image vers PDF'],
        ctaLabel: 'Outils photo',
        primaryPath: '/global/image-compressor/',
        quickLinks: [
          {slug: 'image-compressor', label: 'Compresser image'},
          {slug: 'image-resizer', label: 'Redimensionner'},
          {slug: 'image-cropper', label: 'Recadrer'},
          {slug: 'image-format-converter', label: 'Convertisseur'},
        ],
      },
      {
        id: 'file-organizer',
        title: 'Organisateur de fichiers',
        badge: 'KO UI',
        shortDesc: 'Classez PDF, JPG, PNG, WebP, TXT, CSV et XLSX en dossiers virtuels avec renommage, SHA-256 et ZIP.',
        menuDesc: 'Tri, renommage, doublons SHA-256 & ZIP (KO UI)',
        features: ['Tri auto', 'Renommage', 'Doublons SHA-256', 'Aperçu dossiers', 'Export ZIP'],
        ctaLabel: 'Ouvrir l’organisateur',
        primaryPath: '/platform/file-studio/organizer/',
        uiLangNote: 'L’interface de l’atelier s’ouvre actuellement en coréen (KO UI).',
        quickLinks: [
          {path: '/platform/file-studio/organizer/', label: 'Lancer l’atelier'},
        ],
      },
    ],
    extraCommonTools: {
      'pdf-compress': {name: 'Compresser PDF', shortDesc: 'Réduisez le poids d’un PDF directement dans le navigateur.'},
      'pdf-rotate': {name: 'Pivoter PDF', shortDesc: 'Pivotez les pages PDF de 90°, 180° ou 270°.'},
      'image-to-pdf': {name: 'Image vers PDF', shortDesc: 'Regroupez JPG, PNG ou WebP dans un seul PDF.'},
      'csv-viewer': {name: 'Visionneuse CSV', shortDesc: 'Consultez des tableaux CSV localement.'},
      'json-file-viewer': {name: 'Visionneuse JSON', shortDesc: 'Ouvrez et parcourez vos fichiers JSON en local.'},
      'data-storage-converter': {name: 'Convertisseur stockage', shortDesc: 'Convertissez Ko, Mo, Go, To et unités binaires.'},
      'average-calculator': {name: 'Calculateur de moyenne', shortDesc: 'Moyenne, médiane, min, max et somme.'},
      'profit-margin-calculator': {name: 'Calculateur de marge', shortDesc: 'Marge brute, majoration et profit.'},
      'working-days-calculator': {name: 'Jours ouvrables', shortDesc: 'Comptez les jours ouvrables hors fins de semaine.'},
      'countdown-timer': {name: 'Minuteur', shortDesc: 'Minuteur simple avec pause et réinitialisation.'},
    },
  },

  'pt-BR': {
    header: {
      allTools: 'Todas',
      categories: 'Categorias',
      search: 'Buscar',
      favorites: 'Favoritos',
      coreCategoriesTitle: 'Categorias principais (6)',
      studiosMenuTitle: 'Estúdios especializados (Local)',
      localOnlyShort: '100% no navegador · sem envio',
      viewAll: 'Ver tudo',
      openStudio: 'Abrir estúdio',
      about: 'Sobre',
      contact: 'Contato',
      menuLabel: 'Menu de categorias e estúdios especializados',
    },
    categories: {
      calculators: {
        label: 'Calculadoras',
        shortDesc: 'INSS, salário líquido, FGTS e financiamento no Brasil',
        target: 'local',
      },
      excel: {
        label: 'Excel e Dados',
        shortDesc: 'Visualizador CSV/JSON, margem de lucro e armazenamento',
        target: 'data',
      },
      docs: {
        label: 'Documentos e Texto',
        shortDesc: 'Limpeza de texto, contador de palavras e comparação',
        target: 'productivity',
      },
      'pdf-files': {
        label: 'PDF e Imagens',
        shortDesc: 'Juntar, dividir, comprimir PDF e otimizar fotos',
        target: 'pdf',
      },
      'life-tools': {
        label: 'Utilitários do dia',
        shortDesc: 'Diferença de datas, dias úteis, fusos e moedas',
        target: 'life',
      },
      productivity: {
        label: 'Produtividade',
        shortDesc: 'QR Code, gerador de senhas, cronômetro e timer',
        target: 'productivity',
      },
    },
    sections: {
      categoriesTitle: 'Explorar por categoria',
      categoriesSubtitle: 'Calculadoras brasileiras e ferramentas locais no navegador.',
      recommendedTitle: 'Ferramentas recomendadas',
      recommendedSubtitle: 'Calculadoras essenciais e utilitários práticos do dia a dia.',
      studiosTitle: 'Estúdios especializados',
      studiosBadge: 'Sem envio ao servidor · Processamento local',
      pdfStudioHeading: 'Estúdio PDF e Documentos',
      photoStudioHeading: 'Estúdio de Fotos',
      organizerHeading: 'Organizador de Arquivos',
      organizerCta: 'Abrir organizador',
      organizerPrivacyNote: 'Classificação automática, renomeio, SHA-256 e ZIP local.',
      excelDataTitle: 'Excel e Dados',
      excelDataSubtitle: 'Visualize CSV/JSON e calcule margens e médias com segurança.',
      lifeProdTitle: 'Dia a dia e Produtividade',
      lifeProdSubtitle: 'Dias úteis, fusos horários, QR Codes e texto.',
      favoritesTitle: 'Favoritos',
      favoritesEmpty: 'Marque ferramentas com estrela no hub global para fixá-las aqui.',
      recentTitle: 'Usadas recentemente',
      recentEmpty: 'As ferramentas abertas aparecerão aqui automaticamente.',
      clearRecent: 'Limpar histórico',
      openTool: 'Abrir',
      viewAllGlobal: 'Ver todas as ferramentas globais',
      searchStudiosHeading: 'Estúdios especializados',
      searchCatsHeading: 'Categorias',
      koUiBadge: 'KO UI',
    },
    studios: [
      {
        id: 'file-studio',
        title: 'Estúdio PDF e Documentos',
        badge: 'PDF local',
        shortDesc: 'Junte, divida, comprima, gire e converta PDFs diretamente no navegador.',
        menuDesc: 'Juntar, dividir, comprimir e girar PDFs',
        features: ['Juntar PDF', 'Dividir PDF', 'Comprimir', 'Girar', 'Imagem → PDF'],
        ctaLabel: 'Abrir PDF',
        primaryPath: '/global/pdf-merge/',
        quickLinks: [
          {slug: 'pdf-merge', label: 'Juntar PDF'},
          {slug: 'pdf-split', label: 'Dividir PDF'},
          {slug: 'pdf-compress', label: 'Comprimir PDF'},
          {slug: 'image-to-pdf', label: 'Imagem → PDF'},
        ],
      },
      {
        id: 'photo-studio',
        title: 'Estúdio de Fotos',
        badge: 'Imagens locais',
        shortDesc: 'Comprima, redimensione, corte e converta fotos JPG, PNG e WebP sem upload.',
        menuDesc: 'Comprimir, redimensionar e converter fotos',
        features: ['Comprimir', 'Redimensionar', 'Cortar', 'JPG/PNG/WebP', 'Imagem → PDF'],
        ctaLabel: 'Abrir fotos',
        primaryPath: '/global/image-compressor/',
        quickLinks: [
          {slug: 'image-compressor', label: 'Comprimir imagem'},
          {slug: 'image-resizer', label: 'Redimensionar'},
          {slug: 'image-cropper', label: 'Cortar'},
          {slug: 'image-format-converter', label: 'Converter formato'},
        ],
      },
      {
        id: 'file-organizer',
        title: 'Organizador de Arquivos',
        badge: 'KO UI',
        shortDesc: 'Organize PDF, JPG, PNG, WebP, TXT, CSV e XLSX em pastas virtuais com renomeio, SHA-256 e ZIP.',
        menuDesc: 'Classificar, renomear, SHA-256 e ZIP (KO UI)',
        features: ['Classificar', 'Renomear', 'SHA-256', 'Pastas virtuais', 'Exportar ZIP'],
        ctaLabel: 'Abrir organizador',
        primaryPath: '/platform/file-studio/organizer/',
        uiLangNote: 'A interface desta ferramenta está atualmente em coreano (KO UI).',
        quickLinks: [
          {path: '/platform/file-studio/organizer/', label: 'Abrir ferramenta'},
        ],
      },
    ],
    extraCommonTools: {
      'pdf-compress': {name: 'Comprimir PDF', shortDesc: 'Reduza o tamanho de arquivos PDF direto no navegador.'},
      'pdf-rotate': {name: 'Girar PDF', shortDesc: 'Gire páginas PDF em 90°, 180° ou 270°.'},
      'image-to-pdf': {name: 'Imagem para PDF', shortDesc: 'Converta JPG, PNG ou WebP em um único PDF.'},
      'csv-viewer': {name: 'Visualizador CSV', shortDesc: 'Veja planilhas CSV localmente em tabela.'},
      'json-file-viewer': {name: 'Visualizador JSON', shortDesc: 'Abra e inspecione arquivos JSON com segurança.'},
      'data-storage-converter': {name: 'Conversor de dados', shortDesc: 'Converta KB, MB, GB, TB e unidades binárias.'},
      'average-calculator': {name: 'Calculadora de média', shortDesc: 'Média, mediana, mínimo, máximo e soma.'},
      'profit-margin-calculator': {name: 'Margem de lucro', shortDesc: 'Calcule margem bruta, markup e lucro unitário.'},
      'working-days-calculator': {name: 'Dias úteis', shortDesc: 'Conte dias úteis entre duas datas sem fins de semana.'},
      'countdown-timer': {name: 'Temporizador', shortDesc: 'Contagem regressiva simples com pausa e alerta.'},
    },
  },

  'es-ES': {
    header: {
      allTools: 'Todas',
      categories: 'Categorías',
      search: 'Buscar',
      favorites: 'Favoritos',
      coreCategoriesTitle: 'Categorías principales (6)',
      studiosMenuTitle: 'Estudios especializados (Local)',
      localOnlyShort: '100 % en tu navegador · sin subidas',
      viewAll: 'Ver todo',
      openStudio: 'Abrir estudio',
      about: 'Acerca de',
      contact: 'Contacto',
      menuLabel: 'Menú de categorías y estudios especializados',
    },
    categories: {
      calculators: {
        label: 'Calculadoras',
        shortDesc: 'Nómina neta, IVA e hipoteca en España',
        target: 'local',
      },
      excel: {
        label: 'Excel y Datos',
        shortDesc: 'Visor CSV/JSON, margen de beneficio y almacenamiento',
        target: 'data',
      },
      docs: {
        label: 'Documentos y Texto',
        shortDesc: 'Limpieza de texto, contador de palabras y comparación',
        target: 'productivity',
      },
      'pdf-files': {
        label: 'PDF e Imágenes',
        shortDesc: 'Unir, dividir, comprimir PDF y optimizar fotos',
        target: 'pdf',
      },
      'life-tools': {
        label: 'Utilidades diarias',
        shortDesc: 'Diferencia de fechas, días laborables, zonas y divisas',
        target: 'life',
      },
      productivity: {
        label: 'Productividad',
        shortDesc: 'Códigos QR, contraseñas, temporizador y cronómetro',
        target: 'productivity',
      },
    },
    sections: {
      categoriesTitle: 'Explorar por categoría',
      categoriesSubtitle: 'Calculadoras de España y herramientas locales en tu navegador.',
      recommendedTitle: 'Herramientas recomendadas',
      recommendedSubtitle: 'Calculadoras esenciales y utilidades de uso diario.',
      studiosTitle: 'Estudios especializados',
      studiosBadge: 'Sin subir archivos · Proceso local',
      pdfStudioHeading: 'Estudio PDF y Documentos',
      photoStudioHeading: 'Estudio de Fotos',
      organizerHeading: 'Organizador de Archivos',
      organizerCta: 'Abrir organizador',
      organizerPrivacyNote: 'Clasificación, renombrado, SHA-256 y ZIP en local.',
      excelDataTitle: 'Excel y Datos',
      excelDataSubtitle: 'Abre archivos CSV/JSON y calcula márgenes y promedios.',
      lifeProdTitle: 'Vida diaria y Productividad',
      lifeProdSubtitle: 'Días laborables, husos horarios, códigos QR y texto.',
      favoritesTitle: 'Favoritos',
      favoritesEmpty: 'Marca herramientas con estrella en el hub global para fijarlas aquí.',
      recentTitle: 'Usadas recientemente',
      recentEmpty: 'Las herramientas que abras aparecerán aquí automáticamente.',
      clearRecent: 'Borrar historial',
      openTool: 'Abrir',
      viewAllGlobal: 'Ver todas las herramientas globales',
      searchStudiosHeading: 'Estudios especializados',
      searchCatsHeading: 'Categorías',
      koUiBadge: 'KO UI',
    },
    studios: [
      {
        id: 'file-studio',
        title: 'Estudio PDF y Documentos',
        badge: 'PDF local',
        shortDesc: 'Une, divide, comprime, gira y convierte archivos PDF sin subirlos.',
        menuDesc: 'Unir, dividir, comprimir y girar PDF',
        features: ['Unir PDF', 'Dividir PDF', 'Comprimir', 'Girar', 'Imagen → PDF'],
        ctaLabel: 'Abrir PDF',
        primaryPath: '/global/pdf-merge/',
        quickLinks: [
          {slug: 'pdf-merge', label: 'Unir PDF'},
          {slug: 'pdf-split', label: 'Dividir PDF'},
          {slug: 'pdf-compress', label: 'Comprimir PDF'},
          {slug: 'image-to-pdf', label: 'Imagen → PDF'},
        ],
      },
      {
        id: 'photo-studio',
        title: 'Estudio de Fotos',
        badge: 'Imágenes locales',
        shortDesc: 'Comprime, redimensiona, recorta y convierte fotos JPG, PNG y WebP en local.',
        menuDesc: 'Comprimir, redimensionar y convertir fotos',
        features: ['Comprimir', 'Redimensionar', 'Recortar', 'JPG/PNG/WebP', 'Imagen → PDF'],
        ctaLabel: 'Abrir fotos',
        primaryPath: '/global/image-compressor/',
        quickLinks: [
          {slug: 'image-compressor', label: 'Comprimir imagen'},
          {slug: 'image-resizer', label: 'Redimensionar'},
          {slug: 'image-cropper', label: 'Recortar'},
          {slug: 'image-format-converter', label: 'Convertir formato'},
        ],
      },
      {
        id: 'file-organizer',
        title: 'Organizador de Archivos',
        badge: 'KO UI',
        shortDesc: 'Clasifica PDF, JPG, PNG, WebP, TXT, CSV y XLSX en carpetas virtuales con renombrado, SHA-256 y ZIP.',
        menuDesc: 'Clasificar, renombrar, SHA-256 y ZIP (KO UI)',
        features: ['Clasificar', 'Renombrar', 'SHA-256', 'Carpetas virtuales', 'Exportar ZIP'],
        ctaLabel: 'Abrir organizador',
        primaryPath: '/platform/file-studio/organizer/',
        uiLangNote: 'La interfaz de esta herramienta está actualmente en coreano (KO UI).',
        quickLinks: [
          {path: '/platform/file-studio/organizer/', label: 'Abrir herramienta'},
        ],
      },
    ],
    extraCommonTools: {
      'pdf-compress': {name: 'Comprimir PDF', shortDesc: 'Reduce el peso de archivos PDF directamente en el navegador.'},
      'pdf-rotate': {name: 'Girar PDF', shortDesc: 'Rota páginas PDF 90°, 180° o 270° y descarga.'},
      'image-to-pdf': {name: 'Imagen a PDF', shortDesc: 'Combina JPG, PNG o WebP en un solo PDF.'},
      'csv-viewer': {name: 'Visor CSV', shortDesc: 'Consulta tablas CSV localmente en tu navegador.'},
      'json-file-viewer': {name: 'Visor JSON', shortDesc: 'Abre y revisa archivos JSON de forma segura.'},
      'data-storage-converter': {name: 'Conversor de datos', shortDesc: 'Convierte KB, MB, GB, TB y unidades binarias.'},
      'average-calculator': {name: 'Calculadora de media', shortDesc: 'Media, mediana, mínimo, máximo y suma.'},
      'profit-margin-calculator': {name: 'Margen de beneficio', shortDesc: 'Calcula margen bruto, recargo y beneficio.'},
      'working-days-calculator': {name: 'Días laborables', shortDesc: 'Cuenta días laborables sin fines de semana.'},
      'countdown-timer': {name: 'Temporizador', shortDesc: 'Temporizador sencillo con pausa y reinicio.'},
    },
  },
};

export const UNIFIED_CATEGORY_ORDER: UnifiedPlatformCatId[] = [
  'calculators',
  'excel',
  'docs',
  'pdf-files',
  'life-tools',
  'productivity',
];

export const HOME_EXCEL_DATA_SLUGS = [
  'csv-viewer',
  'json-file-viewer',
  'json-formatter',
  'profit-margin-calculator',
  'average-calculator',
  'data-storage-converter',
] as const;

export const HOME_LIFE_PRODUCTIVITY_SLUGS = [
  'date-difference-calculator',
  'working-days-calculator',
  'time-zone-converter',
  'qr-code-generator',
  'password-generator',
  'text-cleaner',
  'word-counter',
  'countdown-timer',
] as const;

export function getGlobalHomeI18n(locale: GlobalLocaleCode): GlobalHomeLocalePack {
  if (locale === 'ko-KR') return GLOBAL_HOME_I18N['en-US'];
  return GLOBAL_HOME_I18N[locale] ?? GLOBAL_HOME_I18N['en-US'];
}

export function resolveLocalizedGlobalToolCard(
  slug: string,
  locale: GlobalLocaleCode
): {tool: CommonToolDefinition; name: string; shortDesc: string} | null {
  const tool = getCommonToolBySlug(slug);
  if (!tool) return null;
  const pack = getGlobalHomeI18n(locale);
  const override = pack.extraCommonTools[slug];
  if (override) {
    return {tool, name: override.name, shortDesc: override.shortDesc};
  }
  const base = getLocalizedSharedTool(tool, locale);
  return {tool, name: base.name, shortDesc: base.shortDesc};
}
