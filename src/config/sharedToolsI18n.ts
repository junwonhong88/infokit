import {
  COMMON_TOOLS_CATALOG,
  type CommonToolDefinition,
} from './commonToolsCatalog';
import type {GlobalLocaleCode} from './globalCountries';
import type {UnifiedGlobalCategoryId} from './utilityI18n';
import {getStage4ToolLocalization} from './stage4ToolsI18n';

export type SharedSectionId =
  | 'global-calculators'
  | 'text-docs'
  | 'developer'
  | 'image-files'
  | 'time-utilities';

export interface SharedSectionSpec {
  id: SharedSectionId;
  hubCategory: UnifiedGlobalCategoryId;
  slugs: string[];
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

export const SHARED_HOME_SECTIONS: SharedSectionSpec[] = [
  {
    id: 'global-calculators',
    hubCategory: 'daily-life',
    slugs: [
      'currency-converter',
      'percentage-calculator',
      'date-difference-calculator',
      'length-converter',
      'weight-converter',
      'compound-interest-calculator',
    ],
    accentBg: 'bg-[#EEF4FC]',
    accentBorder: 'border-[#D5E4F7]',
    accentText: 'text-[#2B63B8]',
  },
  {
    id: 'text-docs',
    hubCategory: 'text-docs',
    slugs: [
      'character-counter',
      'word-counter',
      'text-compare',
      'pdf-merge',
      'pdf-split',
      'pdf-to-image',
    ],
    accentBg: 'bg-[#F0ECFB]',
    accentBorder: 'border-[#DED4F5]',
    accentText: 'text-[#664FB2]',
  },
  {
    id: 'developer',
    hubCategory: 'developer',
    slugs: [
      'json-formatter',
      'base64-encoder',
      'url-encoder',
      'uuid-generator',
      'regex-tester',
      'password-generator',
    ],
    accentBg: 'bg-[#ECF6FC]',
    accentBorder: 'border-[#CBE6F6]',
    accentText: 'text-[#1D6A96]',
  },
  {
    id: 'image-files',
    hubCategory: 'image-files',
    slugs: [
      'image-compressor',
      'image-resizer',
      'image-cropper',
      'image-format-converter',
      'image-to-jpg',
      'file-size-converter',
    ],
    accentBg: 'bg-[#FDF3EC]',
    accentBorder: 'border-[#F3D8C6]',
    accentText: 'text-[#9F5528]',
  },
  {
    id: 'time-utilities',
    hubCategory: 'time-utilities',
    slugs: [
      'qr-code-generator',
      'qr-code-scanner',
      'random-picker',
      'color-palette-generator',
      'stopwatch',
      'world-clock',
    ],
    accentBg: 'bg-[#EAF6F1]',
    accentBorder: 'border-[#CBE9DC]',
    accentText: 'text-[#247A59]',
  },
];

export interface SharedSectionCopy {
  commonBadge: string;
  regionalSearchHeading: string;
  globalSearchHeading: string;
  openTool: string;
  viewAllInHub: string;
  totalToolsSuffix: string;
  sections: Record<
    SharedSectionId,
    {title: string; subtitle: string; viewAll: string}
  >;
}

const EN_COPY: SharedSectionCopy = {
  commonBadge: 'Global',
  regionalSearchHeading: 'Country-specific calculators',
  globalSearchHeading: 'Global common tools',
  openTool: 'Open tool',
  viewAllInHub: 'View all 120 global tools',
  totalToolsSuffix: 'tools',
  sections: {
    'global-calculators': {
      title: 'Global Common Calculators',
      subtitle: 'Universal tools for live currency, percentages, leap-year-safe dates, SI/Imperial units, and compound interest.',
      viewAll: 'View calculators',
    },
    'text-docs': {
      title: 'Text & Document Tools',
      subtitle: 'Multilingual counters, line diff compare, and browser-local PDF merge, split, and conversion.',
      viewAll: 'View text & PDF',
    },
    developer: {
      title: 'Developer Tools',
      subtitle: 'JSON formatting, Base64, URL encoding, UUID v4, Regex testing, and secure password generation.',
      viewAll: 'View dev tools',
    },
    'image-files': {
      title: 'Image & File Tools',
      subtitle: 'Compress, resize, crop, convert JPG/PNG/WebP images, and convert file sizes locally.',
      viewAll: 'View image tools',
    },
    'time-utilities': {
      title: 'Time & Daily Utilities',
      subtitle: 'QR generator & scanner, random pickers, color palettes, stopwatch, and live world clock.',
      viewAll: 'View utilities',
    },
  },
};

export const SHARED_SECTION_COPY: Record<GlobalLocaleCode, SharedSectionCopy> = {
  'en-US': EN_COPY,
  'en-GB': {
    ...EN_COPY,
    sections: {
      ...EN_COPY.sections,
      'time-utilities': {
        ...EN_COPY.sections['time-utilities'],
        subtitle: 'QR generator & scanner, random pickers, colour palettes, stopwatch, and live world clock.',
      },
    },
  },
  'en-CA': {
    ...EN_COPY,
    sections: {
      ...EN_COPY.sections,
      'time-utilities': {
        ...EN_COPY.sections['time-utilities'],
        subtitle: 'QR generator & scanner, random pickers, colour palettes, stopwatch, and live world clock.',
      },
    },
  },
  'en-AU': {
    ...EN_COPY,
    sections: {
      ...EN_COPY.sections,
      'time-utilities': {
        ...EN_COPY.sections['time-utilities'],
        subtitle: 'QR generator & scanner, random pickers, colour palettes, stopwatch, and live world clock.',
      },
    },
  },
  'en-IN': {
    ...EN_COPY,
    sections: {
      ...EN_COPY.sections,
      'time-utilities': {
        ...EN_COPY.sections['time-utilities'],
        subtitle: 'QR generator & scanner, random pickers, colour palettes, stopwatch, and live world clock.',
      },
    },
  },
  'ko-KR': {
    commonBadge: '글로벌 공통',
    regionalSearchHeading: '한국 전용 계산기',
    globalSearchHeading: '글로벌 공통 도구',
    openTool: '도구 열기',
    viewAllInHub: '전체 120종 글로벌 도구 보기',
    totalToolsSuffix: '종',
    sections: {
      'global-calculators': {
        title: '글로벌 공통 계산기',
        subtitle: '환율·퍼센트·날짜 차이·길이·무게·복리 등 국가와 무관하게 바로 쓰는 공통 계산기입니다.',
        viewAll: '전체 계산기 보기',
      },
      'text-docs': {
        title: '텍스트 및 문서 도구',
        subtitle: '글자 수·단어 수 세기, 텍스트 비교, PDF 합치기·분할·이미지 변환을 브라우저에서 로컬 처리합니다.',
        viewAll: '텍스트·문서 전체',
      },
      developer: {
        title: '개발자 도구',
        subtitle: 'JSON 포맷터, Base64, URL 인코딩, UUID, 정규식 테스트, 안전한 비밀번호 생성기.',
        viewAll: '개발자 도구 전체',
      },
      'image-files': {
        title: '이미지 및 파일 도구',
        subtitle: '이미지 압축·크기 조절·자르기·JPG/PNG/WebP 변환 및 파일 용량 단위 변환.',
        viewAll: '이미지·파일 전체',
      },
      'time-utilities': {
        title: '시간 및 생활 유틸리티',
        subtitle: 'QR코드 생성·스캔, 랜덤 추첨, 색상 팔레트, 스톱워치, 세계 시계.',
        viewAll: '시간·유틸리티 전체',
      },
    },
  },
  'ja-JP': {
    commonBadge: '共通',
    regionalSearchHeading: '日本専用計算ツール',
    globalSearchHeading: 'グローバル共通ツール',
    openTool: '開く',
    viewAllInHub: '全120種の共通ツールを見る',
    totalToolsSuffix: '件',
    sections: {
      'global-calculators': {
        title: 'グローバル共通計算ツール',
        subtitle: '為替・割合・日数計算・単位変換・複利など世界中で使える標準計算機。',
        viewAll: '計算ツール一覧',
      },
      'text-docs': {
        title: 'テキスト・文書ツール',
        subtitle: '文字数・単語数カウント、差分比較、PDF結合・分割・画像変換をブラウザ内で処理。',
        viewAll: 'テキスト・PDF一覧',
      },
      developer: {
        title: '開発者ツール',
        subtitle: 'JSON整形、Base64、URLエンコード、UUID、正規表現テスト、パスワード生成。',
        viewAll: '開発ツール一覧',
      },
      'image-files': {
        title: '画像・ファイルツール',
        subtitle: '画像の圧縮・リサイズ・切り抜き・JPG/PNG/WebP変換・ファイル容量変換。',
        viewAll: '画像ツール一覧',
      },
      'time-utilities': {
        title: '時間・便利ユーティリティ',
        subtitle: 'QRコード生成・スキャン、ランダム抽選、カラーパレット、ストップウォッチ、世界時計。',
        viewAll: '便利ツール一覧',
      },
    },
  },
  'de-DE': {
    commonBadge: 'Global',
    regionalSearchHeading: 'Länderspezifische Rechner',
    globalSearchHeading: 'Globale Standard-Tools',
    openTool: 'Öffnen',
    viewAllInHub: 'Alle 120 globalen Tools',
    totalToolsSuffix: 'Tools',
    sections: {
      'global-calculators': {
        title: 'Globale Standard-Rechner',
        subtitle: 'Währungsrechner, Prozent, Datum, SI/Imperial-Einheiten und Zinseszins.',
        viewAll: 'Alle Rechner',
      },
      'text-docs': {
        title: 'Text & Dokumente',
        subtitle: 'Zeichen-/Wortzähler, Textvergleich sowie lokales Zusammenfügen, Teilen & Konvertieren von PDFs.',
        viewAll: 'Text & PDF',
      },
      developer: {
        title: 'Entwickler-Tools',
        subtitle: 'JSON-Formatter, Base64, URL-Encoding, UUID v4, Regex-Tester und Passwortgenerator.',
        viewAll: 'Entwickler-Tools',
      },
      'image-files': {
        title: 'Bild- & Datei-Tools',
        subtitle: 'Bilder lokal komprimieren, skalieren, zuschneiden, konvertieren und Dateigrößen umrechnen.',
        viewAll: 'Bild-Tools',
      },
      'time-utilities': {
        title: 'Zeit & Alltags-Helfer',
        subtitle: 'QR-Generator & -Scanner, Zufallsauswahl, Farbpaletten, Stoppuhr und Weltzeituhr.',
        viewAll: 'Alle Utilities',
      },
    },
  },
  'zh-CN': {
    commonBadge: '通用',
    regionalSearchHeading: '地区专属计算器',
    globalSearchHeading: '全球通用工具',
    openTool: '打开',
    viewAllInHub: '查看全部120款通用工具',
    totalToolsSuffix: '款',
    sections: {
      'global-calculators': {
        title: '全球通用计算器',
        subtitle: '汇率换算、百分比、日期差、长度/重量单位换算与复利计算。',
        viewAll: '查看计算器',
      },
      'text-docs': {
        title: '文本与文档工具',
        subtitle: '多语言字数统计、文本对比以及浏览器本地PDF合并、拆分与转换。',
        viewAll: '文本与PDF',
      },
      developer: {
        title: '开发者工具',
        subtitle: 'JSON格式化、Base64、URL编解码、UUID、正则测试与安全密码生成。',
        viewAll: '开发者工具',
      },
      'image-files': {
        title: '图片与文件工具',
        subtitle: '本地图片压缩、缩放、裁剪、JPG/PNG/WebP转换与文件大小换算。',
        viewAll: '图片工具',
      },
      'time-utilities': {
        title: '时间与实用工具',
        subtitle: '二维码生成与扫描、随机抽签、配色方案、秒表与世界时钟。',
        viewAll: '实用工具',
      },
    },
  },
  'fr-FR': {
    commonBadge: 'Universel',
    regionalSearchHeading: 'Calculateurs régionaux',
    globalSearchHeading: 'Outils communs universels',
    openTool: 'Ouvrir',
    viewAllInHub: 'Voir les 120 outils globaux',
    totalToolsSuffix: 'outils',
    sections: {
      'global-calculators': {
        title: 'Calculateurs universels',
        subtitle: 'Devises en direct, pourcentages, dates, unités SI/Impériales et intérêts composés.',
        viewAll: 'Voir calculateurs',
      },
      'text-docs': {
        title: 'Texte & Documents',
        subtitle: 'Compteurs multilingues, comparaison de texte, fusion, découpe et conversion PDF locales.',
        viewAll: 'Texte & PDF',
      },
      developer: {
        title: 'Outils développeur',
        subtitle: 'Formatage JSON, Base64, URL, UUID v4, testeur Regex et générateur de mots de passe.',
        viewAll: 'Outils dev',
      },
      'image-files': {
        title: 'Images & Fichiers',
        subtitle: 'Compresser, redimensionner, recadrer, convertir JPG/PNG/WebP et tailles de fichiers.',
        viewAll: 'Outils image',
      },
      'time-utilities': {
        title: 'Temps & Utilitaires',
        subtitle: 'Générateur & scanner QR, tirage aléatoire, palettes couleur, chronomètre et horloge mondiale.',
        viewAll: 'Utilitaires',
      },
    },
  },
  'fr-CA': {
    commonBadge: 'Universel',
    regionalSearchHeading: 'Calculateurs régionaux',
    globalSearchHeading: 'Outils communs universels',
    openTool: 'Ouvrir',
    viewAllInHub: 'Voir les 120 outils globaux',
    totalToolsSuffix: 'outils',
    sections: {
      'global-calculators': {
        title: 'Calculateurs universels',
        subtitle: 'Devises, pourcentages, dates, unités SI/Impériales et intérêts composés.',
        viewAll: 'Voir calculateurs',
      },
      'text-docs': {
        title: 'Texte & Documents',
        subtitle: 'Compteurs multilingues, comparaison de texte, fusion, division et conversion PDF locales.',
        viewAll: 'Texte & PDF',
      },
      developer: {
        title: 'Outils développeur',
        subtitle: 'JSON, Base64, encodage URL, UUID v4, Regex et générateur de mots de passe.',
        viewAll: 'Outils dev',
      },
      'image-files': {
        title: 'Images & Fichiers',
        subtitle: 'Compresser, redimensionner, recadrer, convertir JPG/PNG/WebP et tailles de fichiers.',
        viewAll: 'Outils image',
      },
      'time-utilities': {
        title: 'Temps & Utilitaires',
        subtitle: 'Codes QR, sélection aléatoire, palettes de couleurs, chronomètre et horloge mondiale.',
        viewAll: 'Utilitaires',
      },
    },
  },
  'pt-BR': {
    commonBadge: 'Global',
    regionalSearchHeading: 'Calculadoras do país',
    globalSearchHeading: 'Ferramentas globais comuns',
    openTool: 'Abrir',
    viewAllInHub: 'Ver todas as 120 ferramentas',
    totalToolsSuffix: 'itens',
    sections: {
      'global-calculators': {
        title: 'Calculadoras Globais Comuns',
        subtitle: 'Câmbio em tempo real, porcentagem, datas, unidades métricas/imperiais e juros compostos.',
        viewAll: 'Ver calculadoras',
      },
      'text-docs': {
        title: 'Texto e Documentos',
        subtitle: 'Contadores multilíngues, comparação de texto e junção, divisão e conversão de PDF local.',
        viewAll: 'Texto e PDF',
      },
      developer: {
        title: 'Ferramentas para Desenvolvedores',
        subtitle: 'JSON, Base64, codificação URL, UUID v4, Regex e gerador de senhas seguras.',
        viewAll: 'Ferramentas dev',
      },
      'image-files': {
        title: 'Imagem e Arquivos',
        subtitle: 'Comprimir, redimensionar, cortar, converter JPG/PNG/WebP e unidades de arquivo.',
        viewAll: 'Ferramentas imagem',
      },
      'time-utilities': {
        title: 'Tempo e Utilitários',
        subtitle: 'Gerador e leitor QR, sorteio aleatório, paletas de cores, cronômetro e relógio mundial.',
        viewAll: 'Utilitários',
      },
    },
  },
  'es-ES': {
    commonBadge: 'Global',
    regionalSearchHeading: 'Calculadoras del país',
    globalSearchHeading: 'Herramientas globales comunes',
    openTool: 'Abrir',
    viewAllInHub: 'Ver las 120 herramientas',
    totalToolsSuffix: 'herramientas',
    sections: {
      'global-calculators': {
        title: 'Calculadoras Globales Comunes',
        subtitle: 'Divisas en directo, porcentajes, fechas, unidades métricas/imperiales e interés compuesto.',
        viewAll: 'Ver calculadoras',
      },
      'text-docs': {
        title: 'Texto y Documentos',
        subtitle: 'Contadores multilingües, comparador de texto y unión, división y conversión de PDF local.',
        viewAll: 'Texto y PDF',
      },
      developer: {
        title: 'Herramientas para Desarrolladores',
        subtitle: 'JSON, Base64, URL, UUID v4, Regex y generador de contraseñas seguras.',
        viewAll: 'Herramientas dev',
      },
      'image-files': {
        title: 'Imagen y Archivos',
        subtitle: 'Comprimir, redimensionar, recortar, convertir JPG/PNG/WebP y tamaños de archivo.',
        viewAll: 'Herramientas imagen',
      },
      'time-utilities': {
        title: 'Tiempo y Utilidades',
        subtitle: 'Generador y escáner QR, selector aleatorio, paletas de color, cronómetro y reloj mundial.',
        viewAll: 'Utilidades',
      },
    },
  },
};

type LocalizedTuple = [name: string, shortDesc: string];

/** Localized names & concise descriptions for the 30 shared featured tools across non-English locales. */
const TOOL_LOCALIZATIONS: Partial<Record<GlobalLocaleCode, Record<string, LocalizedTuple>>> = {
  'ko-KR': {
    'currency-converter': ['환율 계산기', 'ECB 실시간 기준 환율로 주요 통화를 즉시 변환합니다.'],
    'percentage-calculator': ['퍼센트 계산기', '비율 값, 증감 금액 및 할인·할증 계산을 빠르게 확인합니다.'],
    'date-difference-calculator': ['날짜 차이 계산기', '두 날짜 사이의 연·월·일 및 총 일수를 윤년 기준으로 계산합니다.'],
    'length-converter': ['길이 단위 변환기', 'mm·cm·m·km와 inch·ft·yd·mile 간 정밀 변환.'],
    'weight-converter': ['무게 단위 변환기', 'g·kg·t과 oz·lb·st 간 무게 단위를 즉시 변환합니다.'],
    'compound-interest-calculator': ['복리 계산기', '월 적립식 투자 및 복리 주기별 예상 만기 금액 계산.'],
    'character-counter': ['글자 수 세기', '공백 포함·제외 글자 수, 바이트, 읽기 시간을 실시간 확인.'],
    'word-counter': ['단어 수 세기', '한글·영어·일본어·중국어 등 다국어 단어 수 정밀 집계.'],
    'text-compare': ['텍스트 비교 (Diff)', '두 텍스트의 추가·삭제·동일한 줄을 색상으로 비교합니다.'],
    'pdf-merge': ['PDF 합치기', '여러 PDF 파일을 브라우저에서 순서대로 하나로 병합합니다.'],
    'pdf-split': ['PDF 분할', '원하는 페이지 범위 또는 개별 페이지로 PDF를 나눕니다.'],
    'pdf-to-image': ['PDF 이미지 변환', 'PDF 각 페이지를 PNG 또는 JPG 이미지로 변환해 저장합니다.'],
    'json-formatter': ['JSON 포맷터', 'JSON 데이터를 보기 좋게 정렬하고 문법 오류 위치를 표시합니다.'],
    'base64-encoder': ['Base64 인코더', 'UTF-8 텍스트를 Base64 문자열로 안전하게 인코딩합니다.'],
    'url-encoder': ['URL 인코더', '공백·특수문자·한글이 포함된 URL 파라미터를 인코딩합니다.'],
    'uuid-generator': ['UUID v4 생성기', 'Web Crypto 기반 고유 UUID v4를 일괄 생성합니다.'],
    'regex-tester': ['정규식 테스터', '정규표현식 패턴과 플래그의 매칭 결과를 즉시 검증합니다.'],
    'password-generator': ['비밀번호 생성기', 'CSPRNG 기반 강력한 난수 비밀번호를 로컬에서 생성합니다.'],
    'image-compressor': ['이미지 압축', '브라우저 Canvas에서 화질 대비 파일 용량을 줄입니다.'],
    'image-resizer': ['이미지 크기 조절', '비율 잠금 기능으로 픽셀 가로·세로 크기를 정확히 조정합니다.'],
    'image-cropper': ['이미지 자르기', '원하는 좌표와 크기로 이미지를 깔끔하게 잘라냅니다.'],
    'image-format-converter': ['이미지 포맷 변환', 'JPG·PNG·WebP 형식을 손쉽게 상호 변환합니다.'],
    'image-to-jpg': ['이미지 JPG 변환', '투명 배경을 선택한 단색으로 채워 JPG로 변환합니다.'],
    'file-size-converter': ['파일 용량 변환기', '비트·바이트·SI(KB/MB/GB) 및 IEC(KiB/MiB/GiB) 변환.'],
    'qr-code-generator': ['QR코드 생성기', 'URL·텍스트·이메일·전화·Wi-Fi QR을 PNG/SVG로 저장합니다.'],
    'qr-code-scanner': ['QR코드 스캐너', '카메라 권한 동의 후 스캔하거나 QR 이미지를 업로드해 해독합니다.'],
    'random-picker': ['랜덤 추첨기', '입력한 목록에서 중복 없이 무작위 항목을 공정하게 뽑습니다.'],
    'color-palette-generator': ['색상 팔레트 생성기', '기준 색상으로 유사·보색·삼각·단색 조화 팔레트를 생성합니다.'],
    'stopwatch': ['스톱워치', '랩 기록 기능을 갖춘 정밀 타이머(밀리초 단위).'],
    'world-clock': ['세계 시계', '주요 글로벌 도시의 현재 시각과 날짜를 한눈에 확인합니다.'],
    'text-cleaner': ['텍스트 정리기', '공백·빈 줄·중복 줄·줄바꿈을 옵션별로 한 번에 깔끔히 정리합니다.'],
    'time-zone-converter': ['시간대 변환기', '전 세계 주요 IANA 시간대와 서머타임(DST)을 반영해 시각을 비교합니다.'],
  },
  'ja-JP': {
    'currency-converter': ['為替計算ツール', 'ECB参照レートで主要通貨をリアルタイム換算。'],
    'percentage-calculator': ['パーセント計算', '割合・増減値・基準値からの加減算を即座に計算。'],
    'date-difference-calculator': ['日数差計算', 'うるう年対応で2つの日付間の年・月・日数を算出。'],
    'length-converter': ['長さ単位変換', 'mm・cm・m・kmとinch・ft・mileを相互変換。'],
    'weight-converter': ['重さ単位変換', 'g・kg・tとoz・lb・stを即座に変換。'],
    'compound-interest-calculator': ['複利計算', '積立額・利率・期間から複利運用の将来額を試算。'],
    'character-counter': ['文字数カウンター', '空白込み/抜き文字数・UTF-8バイト数・読了目安を表示。'],
    'word-counter': ['単語数カウンター', '日本語・英語・中国語など多言語に対応した単語カウント。'],
    'text-compare': ['テキスト差分比較', '2つの文章の追加・削除・一致行を分かりやすく比較。'],
    'pdf-merge': ['PDF結合', '複数のPDFをブラウザ内で順序指定して1つに結合。'],
    'pdf-split': ['PDF分割', '指定範囲またはページ単位でPDFを分割ダウンロード。'],
    'pdf-to-image': ['PDF画像変換', 'PDFページをPNGまたはJPG画像に変換して保存。'],
    'json-formatter': ['JSON整形ツール', 'JSONを美しくインデントし、エラー箇所を行・列で通知。'],
    'base64-encoder': ['Base64エンコード', 'UTF-8文字列をブラウザ内でBase64形式に変換。'],
    'url-encoder': ['URLエンコード', '日本語や記号を含むURLパラメータを安全にエンコード。'],
    'uuid-generator': ['UUID v4生成', 'Web Cryptoで一意なUUID v4を一括生成。'],
    'regex-tester': ['正規表現テスター', 'パターンとフラグの一致結果・キャプチャグループを確認。'],
    'password-generator': ['パスワード生成', '安全なCSPRNG方式で強力なパスワードをローカル生成。'],
    'image-compressor': ['画像圧縮', '画質スライダーでファイルサイズをブラウザ内で軽量化。'],
    'image-resizer': ['画像リサイズ', '縦横比固定で画像のピクセルサイズを変更。'],
    'image-cropper': ['画像トリミング', '座標・幅・高さを指定して画像を切り抜き。'],
    'image-format-converter': ['画像形式変換', 'JPG・PNG・WebP形式を相互に変換。'],
    'image-to-jpg': ['画像をJPG変換', '透過部分を背景色で塗りつぶしてJPG形式で保存。'],
    'file-size-converter': ['ファイル容量変換', 'ビット・バイト・SI(MB/GB)・IEC(MiB/GiB)を換算。'],
    'qr-code-generator': ['QRコード作成', 'URL・テキスト・Wi-Fi対応のQRをPNG/SVGで出力。'],
    'qr-code-scanner': ['QRコードスキャン', '同意後のカメラ読み取りまたは画像アップロードで解析。'],
    'random-picker': ['ランダム抽選', 'リストから偏りなくランダムに項目を選出。'],
    'color-palette-generator': ['配色パレット生成', '基準色から類似色・補色・モノクローム配色を生成。'],
    'stopwatch': ['ストップウォッチ', 'ラップ記録対応の高精度ストップウォッチ。'],
    'world-clock': ['世界時計', '世界の主要都市の現在時刻と日付をリアルタイム表示。'],
    'text-cleaner': ['テキスト整理', '余分な空白・空行・重複行・改行を一括でクリーンアップ。'],
    'time-zone-converter': ['タイムゾーン変換', 'IANAタイムゾーンと夏時間(DST)を考慮して世界時刻を比較。'],
  },
  'de-DE': {
    'currency-converter': ['Währungsrechner', 'Aktuelle EZB-Referenzkurse für wichtige Währungen.'],
    'percentage-calculator': ['Prozentrechner', 'Prozentwerte sowie Auf- und Abschläge sofort berechnen.'],
    'date-difference-calculator': ['Datumsdifferenz', 'Jahre, Monate und Tage schaltjahrsicher berechnen.'],
    'length-converter': ['Längen-Umrechner', 'Metrische und imperiale Längeneinheiten umrechnen.'],
    'weight-converter': ['Gewichts-Umrechner', 'g, kg, t sowie oz, lb und st präzise konvertieren.'],
    'compound-interest-calculator': ['Zinseszinsrechner', 'Kapitalentwicklung mit Sparrate und Zinsintervall berechnen.'],
    'character-counter': ['Zeichenzähler', 'Zeichen, Leerzeichen, Bytes und Lesezeit live zählen.'],
    'word-counter': ['Wortzähler', 'Mehrsprachige Wortzählung direkt im Browser.'],
    'text-compare': ['Textvergleich (Diff)', 'Unterschiede zwischen zwei Texten zeilenweise erkennen.'],
    'pdf-merge': ['PDF zusammenfügen', 'Mehrere PDF-Dateien lokal in beliebiger Reihenfolge vereinen.'],
    'pdf-split': ['PDF teilen', 'Seitenbereiche oder Einzelseiten aus einer PDF extrahieren.'],
    'pdf-to-image': ['PDF zu Bild', 'PDF-Seiten als PNG oder JPG direkt im Browser speichern.'],
    'json-formatter': ['JSON-Formatter', 'JSON formatieren und Syntaxfehler mit Zeilenangabe finden.'],
    'base64-encoder': ['Base64-Encoder', 'UTF-8-Text lokal in Base64 kodieren (keine Verschlüsselung).'],
    'url-encoder': ['URL-Encoder', 'URL-Parameter und Sonderzeichen sicher kodieren.'],
    'uuid-generator': ['UUID-v4-Generator', 'Eindeutige UUID v4-Schlüssel per Web Crypto erzeugen.'],
    'regex-tester': ['Regex-Tester', 'Reguläre Ausdrücke und Treffergruppen sofort prüfen.'],
    'password-generator': ['Passwortgenerator', 'Starke Zufallspasswörter lokal per CSPRNG generieren.'],
    'image-compressor': ['Bild komprimieren', 'Dateigröße von Fotos direkt im Browser reduzieren.'],
    'image-resizer': ['Bild skalieren', 'Pixelgröße mit optionalem Seitenverhältnis-Schutz ändern.'],
    'image-cropper': ['Bild zuschneiden', 'Bilder exakt per X/Y-Koordinaten und Größe zuschneiden.'],
    'image-format-converter': ['Bildkonverter', 'JPG, PNG und WebP lokal ineinander umwandeln.'],
    'image-to-jpg': ['Bild zu JPG', 'Transparente Bereiche mit Wunschfarbe als JPG speichern.'],
    'file-size-converter': ['Dateigrößen-Umrechner', 'Bit, Byte sowie SI (MB/GB) und IEC (MiB/GiB) umrechnen.'],
    'qr-code-generator': ['QR-Code-Generator', 'QR-Codes für URL, Text oder WLAN als PNG/SVG laden.'],
    'qr-code-scanner': ['QR-Code-Scanner', 'Kamera nach Zustimmung oder Bild-Upload zum Scannen nutzen.'],
    'random-picker': ['Zufallsauswahl', 'Einträge fair und zufällig aus einer Liste ziehen.'],
    'color-palette-generator': ['Farbpaletten-Generator', 'Harmonische Farbschemata aus einer Basisfarbe erstellen.'],
    'stopwatch': ['Stoppuhr', 'Präzise Stoppuhr mit Rundenzeiten im Browser.'],
    'world-clock': ['Weltzeituhr', 'Aktuelle Uhrzeit und Datum ausgewählter Städte weltweit.'],
    'text-cleaner': ['Textbereiniger', 'Leerzeichen, Leerzeilen, Duplikate und Umbrüche in einem Schritt bereinigen.'],
    'time-zone-converter': ['Zeitzonen-Umrechner', 'Uhrzeiten weltweit inkl. Sommerzeit (DST) nach IANA-Zeitzonen vergleichen.'],
  },
  'zh-CN': {
    'currency-converter': ['汇率换算器', '基于欧洲央行(ECB)参考汇率实时换算主要货币。'],
    'percentage-calculator': ['百分比计算器', '快速计算占比、增减幅度与加减百分比结果。'],
    'date-difference-calculator': ['日期差计算器', '精准计算两个日期间的年、月、日与总天数。'],
    'length-converter': ['长度单位换算', '毫米、厘米、米、千米与英寸、英尺、英里互转。'],
    'weight-converter': ['重量单位换算', '克、千克、吨与盎司、磅、英石实时换算。'],
    'compound-interest-calculator': ['复利计算器', '按本金、定投与计息频率测算长期复利收益。'],
    'character-counter': ['字数与字符统计', '实时统计字符数、去空格数、UTF-8字节与阅读时长。'],
    'word-counter': ['多语言词数统计', '支持中文、英文、日文、韩文等多语言精准计数。'],
    'text-compare': ['文本对比 (Diff)', '逐行高亮显示两段文本的新增、删除与相同内容。'],
    'pdf-merge': ['PDF合并', '浏览器本地合并多个PDF文件并支持调整顺序。'],
    'pdf-split': ['PDF拆分', '按页码范围或单页拆分并导出PDF文档。'],
    'pdf-to-image': ['PDF转图片', '将PDF页面本地渲染为PNG或JPG图片下载。'],
    'json-formatter': ['JSON格式化', '美化缩进JSON并精准定位语法错误行列号。'],
    'base64-encoder': ['Base64编码', '将UTF-8文本编码为Base64（非加密用途）。'],
    'url-encoder': ['URL编码', '安全编码包含中文与特殊字符的URL参数。'],
    'uuid-generator': ['UUID v4生成器', '使用Web Crypto批量生成随机UUID v4。'],
    'regex-tester': ['正则表达式测试', '实时预览匹配项与捕获组结果。'],
    'password-generator': ['安全密码生成器', '本地CSPRNG生成高强度密码，绝不上传或存储。'],
    'image-compressor': ['图片压缩', '浏览器Canvas本地调节画质压缩体积。'],
    'image-resizer': ['图片缩放', '支持锁定纵横比精确修改像素尺寸。'],
    'image-cropper': ['图片裁剪', '按坐标与宽高精准裁剪图片区域。'],
    'image-format-converter': ['图片格式转换', 'JPG、PNG与WebP格式本地互转。'],
    'image-to-jpg': ['图片转JPG', '为透明背景填充纯色后导出JPG文件。'],
    'file-size-converter': ['文件大小换算', '支持bit、Byte、SI(MB/GB)及IEC(MiB/GiB)互转。'],
    'qr-code-generator': ['二维码生成器', '生成URL、文本、Wi-Fi二维码并导出PNG/SVG。'],
    'qr-code-scanner': ['二维码扫描器', '授权后调用摄像头或上传图片本地解码。'],
    'random-picker': ['随机抽取器', '从列表中公平无重复地随机抽选项目。'],
    'color-palette-generator': ['配色方案生成器', '根据主色生成类似色、互补色与单色配色。'],
    'stopwatch': ['秒表', '高精度计时器，支持分圈记录。'],
    'world-clock': ['世界时钟', '实时查看全球主要城市的当前时间与日期。'],
    'text-cleaner': ['文本清理器', '一键清理多余空格、空行、重复行与换行符。'],
    'time-zone-converter': ['时区换算器', '按IANA标准时区与夏令时(DST)精准对比全球时间。'],
  },
  'fr-FR': {
    'currency-converter': ['Convertisseur de devises', 'Taux de référence BCE en direct pour les principales devises.'],
    'percentage-calculator': ['Calculateur de pourcentage', 'Calculez rapidement parts, hausses et remises.'],
    'date-difference-calculator': ['Différence de dates', 'Écart exact en années, mois et jours (années bissextiles gérées).'],
    'length-converter': ['Convertisseur de longueur', 'Conversions métriques (mm, m, km) et impériales (in, ft, mi).'],
    'weight-converter': ['Convertisseur de poids', 'Conversions instantanées entre g, kg, t, oz et lb.'],
    'compound-interest-calculator': ['Intérêts composés', 'Estimez la croissance avec versements réguliers et capitalisation.'],
    'character-counter': ['Compteur de caractères', 'Caractères, espaces, octets UTF-8 et temps de lecture.'],
    'word-counter': ['Compteur de mots', 'Comptage multilingue précis dans votre navigateur.'],
    'text-compare': ['Comparateur de texte', 'Comparez deux textes ligne par ligne (ajouts/suppressions).'],
    'pdf-merge': ['Fusionner des PDF', 'Assemblez plusieurs fichiers PDF localement dans votre ordre.'],
    'pdf-split': ['Diviser un PDF', 'Extrayez une plage de pages ou des pages individuelles.'],
    'pdf-to-image': ['PDF vers image', 'Convertissez les pages PDF en PNG ou JPG localement.'],
    'json-formatter': ['Formateur JSON', 'Indentez votre JSON et repérez ligne/colonne des erreurs.'],
    'base64-encoder': ['Encodeur Base64', 'Encodez du texte UTF-8 en Base64 (non chiffré).'],
    'url-encoder': ['Encodeur URL', 'Encodez les paramètres et caractères spéciaux d’une URL.'],
    'uuid-generator': ['Générateur UUID v4', 'Générez des identifiants UUID v4 uniques via Web Crypto.'],
    'regex-tester': ['Testeur Regex', 'Testez vos expressions régulières et groupes de capture.'],
    'password-generator': ['Générateur de mot de passe', 'Mots de passe aléatoires robustes générés localement.'],
    'image-compressor': ['Compresseur d’image', 'Réduisez le poids des images localement via Canvas.'],
    'image-resizer': ['Redimensionner une image', 'Ajustez la taille en pixels avec verrouillage du ratio.'],
    'image-cropper': ['Recadrer une image', 'Découpez une image selon vos coordonnées X/Y et dimensions.'],
    'image-format-converter': ['Convertisseur d’image', 'Convertissez JPG, PNG et WebP sans envoi serveur.'],
    'image-to-jpg': ['Image vers JPG', 'Remplit les zones transparentes avant export JPG.'],
    'file-size-converter': ['Convertisseur de taille', 'Convertissez bits, octets, SI (MB/GB) et IEC (MiB/GiB).'],
    'qr-code-generator': ['Générateur de QR code', 'Créez des QR (URL, texte, Wi-Fi) en PNG ou SVG.'],
    'qr-code-scanner': ['Scanner de QR code', 'Scan par caméra (avec accord) ou par import d’image.'],
    'random-picker': ['Tirage aléatoire', 'Choisissez un ou plusieurs éléments au hasard dans une liste.'],
    'color-palette-generator': ['Palette de couleurs', 'Créez des harmonies analogues, complémentaires ou monochromes.'],
    'stopwatch': ['Chronomètre', 'Chronomètre précis avec gestion des tours.'],
    'world-clock': ['Horloge mondiale', 'Heure et date en direct dans les grandes villes du monde.'],
    'text-cleaner': ['Nettoyeur de texte', 'Supprimez espaces, lignes vides, doublons et sauts de ligne en une passe.'],
    'time-zone-converter': ['Convertisseur de fuseaux', 'Comparez les heures mondiales selon les fuseaux IANA et l’heure d’été.'],
  },
  'pt-BR': {
    'currency-converter': ['Conversor de Moedas', 'Taxas de referência do BCE em tempo real para moedas globais.'],
    'percentage-calculator': ['Calculadora de Porcentagem', 'Calcule percentuais, acréscimos e descontos rapidamente.'],
    'date-difference-calculator': ['Diferença entre Datas', 'Calcule anos, meses e dias considerando anos bissextos.'],
    'length-converter': ['Conversor de Comprimento', 'Converta unidades métricas (cm, m, km) e imperiais (pol, pés, mi).'],
    'weight-converter': ['Conversor de Peso', 'Converta rapidamente entre g, kg, t, oz e lb.'],
    'compound-interest-calculator': ['Juros Compostos', 'Simule crescimento com aportes mensais e capitalização.'],
    'character-counter': ['Contador de Caracteres', 'Conte caracteres, bytes UTF-8 e tempo estimado de leitura.'],
    'word-counter': ['Contador de Palavras', 'Contagem multilíngue precisa direto no navegador.'],
    'text-compare': ['Comparador de Texto', 'Compare dois textos linha por linha com destaque de diferenças.'],
    'pdf-merge': ['Juntar PDF', 'Una vários arquivos PDF localmente na ordem desejada.'],
    'pdf-split': ['Dividir PDF', 'Extraia intervalos ou páginas individuais de um PDF.'],
    'pdf-to-image': ['PDF para Imagem', 'Converta páginas PDF para PNG ou JPG no navegador.'],
    'json-formatter': ['Formatador JSON', 'Formate JSON e identifique linha/coluna de erros de sintaxe.'],
    'base64-encoder': ['Codificador Base64', 'Codifique texto UTF-8 em Base64 (não é criptografia).'],
    'url-encoder': ['Codificador de URL', 'Codifique parâmetros e caracteres especiais para URLs.'],
    'uuid-generator': ['Gerador de UUID v4', 'Gere UUIDs v4 únicos em lote via Web Crypto.'],
    'regex-tester': ['Testador de Regex', 'Valide expressões regulares e grupos de captura em tempo real.'],
    'password-generator': ['Gerador de Senhas', 'Senhas fortes locais via CSPRNG, nunca armazenadas.'],
    'image-compressor': ['Compressor de Imagem', 'Reduza o tamanho de imagens localmente via Canvas.'],
    'image-resizer': ['Redimensionar Imagem', 'Altere dimensões em pixels mantendo a proporção.'],
    'image-cropper': ['Cortar Imagem', 'Recorte imagens por coordenadas X/Y, largura e altura.'],
    'image-format-converter': ['Conversor de Imagem', 'Converta JPG, PNG e WebP sem enviar arquivos.'],
    'image-to-jpg': ['Imagem para JPG', 'Preenche transparência com cor sólida ao exportar JPG.'],
    'file-size-converter': ['Conversor de Tamanho', 'Converta bits, bytes, SI (MB/GB) e IEC (MiB/GiB).'],
    'qr-code-generator': ['Gerador de QR Code', 'Crie QR (URL, texto, Wi-Fi) em PNG ou SVG.'],
    'qr-code-scanner': ['Leitor de QR Code', 'Use câmera mediante permissão ou envie uma imagem QR.'],
    'random-picker': ['Sorteador Aleatório', 'Escolha itens aleatórios de uma lista de forma justa.'],
    'color-palette-generator': ['Paleta de Cores', 'Gere combinações análogas, complementares e monocromáticas.'],
    'stopwatch': ['Cronômetro', 'Cronômetro preciso com marcação de voltas.'],
    'world-clock': ['Relógio Mundial', 'Hora e data atualizadas nas principais cidades do mundo.'],
    'text-cleaner': ['Limpador de texto', 'Remova espaços extras, linhas vazias, duplicatas e quebras de linha.'],
    'time-zone-converter': ['Conversor de fusos', 'Compare horários globais com fusos IANA e horário de verão automático.'],
  },
  'es-ES': {
    'currency-converter': ['Conversor de Divisas', 'Tipos de referencia del BCE en directo para divisas principales.'],
    'percentage-calculator': ['Calculadora de Porcentajes', 'Calcula porcentajes, aumentos y descuentos al instante.'],
    'date-difference-calculator': ['Diferencia de Fechas', 'Calcula años, meses y días exactos con años bisiestos.'],
    'length-converter': ['Conversor de Longitud', 'Convierte unidades métricas (cm, m, km) e imperiales (in, ft, mi).'],
    'weight-converter': ['Conversor de Peso', 'Convierte fácilmente entre g, kg, t, oz y lb.'],
    'compound-interest-calculator': ['Interés Compuesto', 'Simula crecimiento con aportaciones periódicas y capitalización.'],
    'character-counter': ['Contador de Caracteres', 'Caracteres, bytes UTF-8 y tiempo de lectura en tiempo real.'],
    'word-counter': ['Contador de Palabras', 'Conteo multilingüe preciso en el propio navegador.'],
    'text-compare': ['Comparador de Texto', 'Compara dos textos línea a línea resaltando cambios.'],
    'pdf-merge': ['Unir PDF', 'Combina varios archivos PDF localmente en el orden que elijas.'],
    'pdf-split': ['Dividir PDF', 'Extrae rangos de páginas o páginas sueltas en local.'],
    'pdf-to-image': ['PDF a Imagen', 'Convierte páginas PDF a PNG o JPG sin subir archivos.'],
    'json-formatter': ['Formateador JSON', 'Formatea JSON e indica línea y columna ante errores.'],
    'base64-encoder': ['Codificador Base64', 'Codifica texto UTF-8 a Base64 (no es cifrado).'],
    'url-encoder': ['Codificador URL', 'Codifica parámetros y caracteres especiales de una URL.'],
    'uuid-generator': ['Generador UUID v4', 'Genera identificadores UUID v4 con Web Crypto.'],
    'regex-tester': ['Probador Regex', 'Prueba expresiones regulares y grupos de captura al instante.'],
    'password-generator': ['Generador de Contraseñas', 'Contraseñas seguras generadas localmente con CSPRNG.'],
    'image-compressor': ['Compresor de Imágenes', 'Reduce el peso de tus imágenes localmente con Canvas.'],
    'image-resizer': ['Redimensionar Imagen', 'Cambia dimensiones en píxeles bloqueando la proporción.'],
    'image-cropper': ['Recortar Imagen', 'Recorta imágenes por coordenadas X/Y y tamaño exacto.'],
    'image-format-converter': ['Conversor de Imágenes', 'Convierte JPG, PNG y WebP directamente en el navegador.'],
    'image-to-jpg': ['Imagen a JPG', 'Rellena la transparencia con un color sólido al exportar JPG.'],
    'file-size-converter': ['Conversor de Tamaño', 'Convierte bits, bytes, SI (MB/GB) e IEC (MiB/GiB).'],
    'qr-code-generator': ['Generador de QR', 'Crea códigos QR (URL, texto, Wi-Fi) en PNG o SVG.'],
    'qr-code-scanner': ['Escáner de QR', 'Usa la cámara con permiso o sube una imagen QR.'],
    'random-picker': ['Selector Aleatorio', 'Elige elementos al azar de una lista de forma justa.'],
    'color-palette-generator': ['Paleta de Colores', 'Genera armonías análogas, complementarias o monocromáticas.'],
    'stopwatch': ['Cronómetro', 'Cronómetro preciso con registro de vueltas.'],
    'world-clock': ['Reloj Mundial', 'Hora y fecha en directo en las principales ciudades.'],
    'text-cleaner': ['Limpiador de texto', 'Elimina espacios sobrantes, líneas vacías, duplicados y saltos de línea.'],
    'time-zone-converter': ['Conversor horario', 'Compara horas mundiales con zonas IANA y horario de verano (DST).'],
  },
};

// Share French Canadian localized labels with fr-FR base
TOOL_LOCALIZATIONS['fr-CA'] = TOOL_LOCALIZATIONS['fr-FR'];

export function getSharedSectionCopy(locale: GlobalLocaleCode): SharedSectionCopy {
  return SHARED_SECTION_COPY[locale] ?? EN_COPY;
}

export function getLocalizedSharedTool(
  tool: CommonToolDefinition,
  locale: GlobalLocaleCode
): {name: string; shortDesc: string} {
  const stage4 = getStage4ToolLocalization(tool.slug, locale);
  if (stage4) {
    return {name: stage4.name, shortDesc: stage4.shortDesc};
  }
  const dict = TOOL_LOCALIZATIONS[locale];
  const entry = dict?.[tool.slug];
  if (entry) {
    return {name: entry[0], shortDesc: entry[1]};
  }
  return {name: tool.name, shortDesc: tool.shortDesc};
}

export function searchSharedTools(
  rawQuery: string,
  locale: GlobalLocaleCode,
  limit = 8
): Array<{tool: CommonToolDefinition; name: string; shortDesc: string}> {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const matches: Array<{tool: CommonToolDefinition; name: string; shortDesc: string}> = [];
  for (const tool of COMMON_TOOLS_CATALOG) {
    const loc = getLocalizedSharedTool(tool, locale);
    const hit =
      loc.name.toLowerCase().includes(q) ||
      loc.shortDesc.toLowerCase().includes(q) ||
      tool.name.toLowerCase().includes(q) ||
      tool.shortDesc.toLowerCase().includes(q) ||
      tool.keywords.some((kw) => kw.toLowerCase().includes(q));
    if (hit) {
      matches.push({tool, name: loc.name, shortDesc: loc.shortDesc});
      if (matches.length >= limit) break;
    }
  }
  return matches;
}

export const HUB_CATEGORY_REQUEST_KEY = 'infokit_global_hub_cat_req_v1';

export type CompactUtilitySlug =
  | 'qr-code-generator'
  | 'image-format-converter'
  | 'pdf-merge'
  | 'text-cleaner'
  | 'json-formatter'
  | 'length-converter'
  | 'date-difference-calculator'
  | 'time-zone-converter';

export const COMPACT_GLOBAL_UTILITY_SLUGS: CompactUtilitySlug[] = [
  'qr-code-generator',
  'image-format-converter',
  'pdf-merge',
  'text-cleaner',
  'json-formatter',
  'length-converter',
  'date-difference-calculator',
  'time-zone-converter',
];

export interface CompactGlobalUtilitiesCopy {
  title: string;
  subtitle: string;
  viewAll: string;
  labels: Record<CompactUtilitySlug, string>;
}

const EN_COMPACT_COPY: CompactGlobalUtilitiesCopy = {
  title: 'Global Utilities',
  subtitle: 'Browser-local tools ready to use anywhere in the world',
  viewAll: 'View All Global Tools',
  labels: {
    'qr-code-generator': 'QR Code Generator',
    'image-format-converter': 'Image Converter',
    'pdf-merge': 'PDF Merge',
    'text-cleaner': 'Text Cleaner',
    'json-formatter': 'JSON Formatter',
    'length-converter': 'Unit Converter',
    'date-difference-calculator': 'Date Calculator',
    'time-zone-converter': 'Time Zone Converter',
  },
};

const COMPACT_GLOBAL_UTILITIES_COPY: Record<
  GlobalLocaleCode,
  CompactGlobalUtilitiesCopy
> = {
  'ko-KR': {
    title: '글로벌 유틸리티',
    subtitle: '별도 설치 없이 브라우저에서 바로 쓰는 공통 도구',
    viewAll: '전체 글로벌 도구 보기',
    labels: {
      'qr-code-generator': 'QR코드 생성기',
      'image-format-converter': '이미지 포맷 변환',
      'pdf-merge': 'PDF 합치기',
      'text-cleaner': '텍스트 정리기',
      'json-formatter': 'JSON 포맷터',
      'length-converter': '단위 변환기',
      'date-difference-calculator': '날짜 계산기',
      'time-zone-converter': '시간대 변환기',
    },
  },
  'en-US': EN_COMPACT_COPY,
  'en-GB': EN_COMPACT_COPY,
  'en-CA': EN_COMPACT_COPY,
  'en-AU': EN_COMPACT_COPY,
  'en-IN': EN_COMPACT_COPY,
  'de-DE': {
    title: 'Globale Tools',
    subtitle: 'Lokale Browser-Werkzeuge für den Alltag weltweit',
    viewAll: 'Alle globalen Tools anzeigen',
    labels: {
      'qr-code-generator': 'QR-Code-Generator',
      'image-format-converter': 'Bildkonverter',
      'pdf-merge': 'PDF zusammenfügen',
      'text-cleaner': 'Textbereiniger',
      'json-formatter': 'JSON-Formatter',
      'length-converter': 'Einheitenrechner',
      'date-difference-calculator': 'Datumsrechner',
      'time-zone-converter': 'Zeitzonen-Umrechner',
    },
  },
  'ja-JP': {
    title: 'グローバルユーティリティ',
    subtitle: 'ブラウザ内で完結する便利な共通ツール',
    viewAll: 'グローバルツールをすべて見る',
    labels: {
      'qr-code-generator': 'QRコード作成',
      'image-format-converter': '画像形式変換',
      'pdf-merge': 'PDF結合',
      'text-cleaner': 'テキスト整理',
      'json-formatter': 'JSON整形',
      'length-converter': '単位変換',
      'date-difference-calculator': '日数・日付計算',
      'time-zone-converter': 'タイムゾーン変換',
    },
  },
  'zh-CN': {
    title: '全球实用工具',
    subtitle: '无需安装，在浏览器本地直接使用的通用工具',
    viewAll: '查看全部全球工具',
    labels: {
      'qr-code-generator': '二维码生成器',
      'image-format-converter': '图片格式转换',
      'pdf-merge': 'PDF合并',
      'text-cleaner': '文本清理器',
      'json-formatter': 'JSON 格式化',
      'length-converter': '单位换算器',
      'date-difference-calculator': '日期计算器',
      'time-zone-converter': '时区换算器',
    },
  },
  'fr-FR': {
    title: 'Utilitaires mondiaux',
    subtitle: 'Outils locaux dans le navigateur, accessibles partout',
    viewAll: 'Voir tous les outils mondiaux',
    labels: {
      'qr-code-generator': 'Générateur de QR code',
      'image-format-converter': 'Convertisseur d’image',
      'pdf-merge': 'Fusionner des PDF',
      'text-cleaner': 'Nettoyeur de texte',
      'json-formatter': 'Formateur JSON',
      'length-converter': 'Convertisseur d’unités',
      'date-difference-calculator': 'Calculateur de dates',
      'time-zone-converter': 'Fuseaux horaires',
    },
  },
  'fr-CA': {
    title: 'Utilitaires mondiaux',
    subtitle: 'Outils locaux dans le navigateur, accessibles partout',
    viewAll: 'Voir tous les outils mondiaux',
    labels: {
      'qr-code-generator': 'Générateur de code QR',
      'image-format-converter': 'Convertisseur d’image',
      'pdf-merge': 'Fusionner des PDF',
      'text-cleaner': 'Nettoyeur de texte',
      'json-formatter': 'Formateur JSON',
      'length-converter': 'Convertisseur d’unités',
      'date-difference-calculator': 'Calculateur de dates',
      'time-zone-converter': 'Fuseaux horaires',
    },
  },
  'pt-BR': {
    title: 'Utilitários globais',
    subtitle: 'Ferramentas locais no navegador para usar em qualquer lugar',
    viewAll: 'Ver todas as ferramentas globais',
    labels: {
      'qr-code-generator': 'Gerador de QR Code',
      'image-format-converter': 'Conversor de imagem',
      'pdf-merge': 'Juntar PDF',
      'text-cleaner': 'Limpador de texto',
      'json-formatter': 'Formatador JSON',
      'length-converter': 'Conversor de unidades',
      'date-difference-calculator': 'Calculadora de datas',
      'time-zone-converter': 'Conversor de fusos',
    },
  },
  'es-ES': {
    title: 'Utilidades globales',
    subtitle: 'Herramientas locales en el navegador para usar en cualquier lugar',
    viewAll: 'Ver todas las herramientas globales',
    labels: {
      'qr-code-generator': 'Generador de QR',
      'image-format-converter': 'Conversor de imagen',
      'pdf-merge': 'Unir PDF',
      'text-cleaner': 'Limpiador de texto',
      'json-formatter': 'Formateador JSON',
      'length-converter': 'Conversor de unidades',
      'date-difference-calculator': 'Calculadora de fechas',
      'time-zone-converter': 'Conversor horario',
    },
  },
};

export function getCompactGlobalUtilitiesCopy(
  locale: GlobalLocaleCode
): CompactGlobalUtilitiesCopy {
  return COMPACT_GLOBAL_UTILITIES_COPY[locale] ?? EN_COMPACT_COPY;
}

