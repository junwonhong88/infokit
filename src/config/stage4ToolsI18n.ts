import type {GlobalLocaleCode} from './globalCountries';

export const STAGE4_TOOL_SLUGS = [
  'pdf-watermark',
  'pdf-page-editor',
  'image-rotate-flip',
  'image-batch-converter',
  'text-cleaner',
  'text-converter',
  'barcode-generator',
  'barcode-scanner',
  'dday-calculator',
  'meeting-time-finder',
  'time-unit-converter',
  'power-converter',
] as const;

export type Stage4ToolSlug = (typeof STAGE4_TOOL_SLUGS)[number];

export interface Stage4ToolDetailLocale {
  name: string;
  shortDesc: string;
  seoTitle: string;
  seoDescription: string;
  howToSteps: [string, string, string];
  faqs: Array<{question: string; answer: string}>;
  privacyNote: string;
  methodNote: string;
}

export interface Stage4UiStrings {
  methodNotesTitle: string;
  inputGuideLabel: string;
  resultGuideLabel: string;
  fileLimitPdf: string;
  fileLimitImage: string;
  unsupportedBarcodeTitle: string;
  unsupportedBarcodeBody: string;
  cameraPermissionDenied: string;
  cameraNotFound: string;
  cameraPermissionNotice: string;
  safeUrlWarning: string;
  batchProgressLabel: (done: number, total: number, fileName: string) => string;
  batchFailedHeading: (count: number) => string;
  allPagesDeletedWarning: string;
}

const mkCommon = (
  privacyNote: string,
  items: Record<
    Stage4ToolSlug,
    Omit<Stage4ToolDetailLocale, 'seoTitle' | 'seoDescription' | 'privacyNote'> & {
      seoTitle?: string;
      seoDescription?: string;
    }
  >,
  suffix: string
): Record<Stage4ToolSlug, Stage4ToolDetailLocale> => {
  const out = {} as Record<Stage4ToolSlug, Stage4ToolDetailLocale>;
  for (const slug of STAGE4_TOOL_SLUGS) {
    const it = items[slug];
    out[slug] = {
      ...it,
      seoTitle: it.seoTitle ?? `${it.name} | ${suffix}`,
      seoDescription: it.seoDescription ?? it.shortDesc,
      privacyNote,
    };
  }
  return out;
};

const EN_US_TOOLS = mkCommon(
  'Processed 100% locally in your browser. Your inputs, images, and PDF files are never uploaded to any server.',
  {
    'pdf-watermark': {
      name: 'PDF Watermark',
      shortDesc: 'Stamp customizable diagonal or centered text watermarks across all or selected PDF pages locally.',
      howToSteps: [
        'Select a PDF file (up to 50 MB) from your device.',
        'Enter watermark text (Latin/ASCII) and adjust opacity, size, angle, and page range.',
        'Apply the watermark and download the updated PDF immediately.',
      ],
      faqs: [
        {question: 'Are PDFs uploaded to stamp a watermark?', answer: 'No. Watermarking runs entirely in your browser memory via pdf-lib.'},
        {question: 'Can I watermark only selected pages?', answer: 'Yes. Enter ranges like "1-3, 5" or leave blank to stamp every page.'},
      ],
      methodNote: 'pdf-lib drawText() with opacity, rotation angle, and optional page range (standard Helvetica font).',
    },
    'pdf-page-editor': {
      name: 'PDF Page Editor',
      shortDesc: 'Reorder, rotate by 90°, delete, or restore PDF pages with touch-friendly controls.',
      howToSteps: [
        'Load a PDF document (up to 50 MB) to inspect its page list.',
        'Use Up/Down, Rotate 90°, and Delete/Restore buttons to arrange pages.',
        'Save and download the rebuilt PDF without losing vector text quality.',
      ],
      faqs: [
        {question: 'Does reordering or rotating reduce sharpness?', answer: 'No. Vector text and fonts are copied intact without rasterizing.'},
        {question: 'What if I mark every page for deletion?', answer: 'A PDF must keep at least one page, so saving stays blocked until at least one page is restored.'},
      ],
      methodNote: 'pdf-lib copyPages() preserving original page streams with updated rotation metadata.',
    },
    'image-rotate-flip': {
      name: 'Image Rotate & Flip',
      shortDesc: 'Rotate photos by 90°, 180°, or 270° and flip horizontally or vertically in browser memory.',
      howToSteps: [
        'Select one or more JPG, PNG, or WebP images (up to 25 MB each).',
        'Choose rotation angle (0°/90°/180°/270°) and optional horizontal or vertical flip.',
        'Process and download each transformed image in its matching format.',
      ],
      faqs: [
        {question: 'Is transparency preserved?', answer: 'Yes. PNG and WebP exports retain alpha transparency.'},
        {question: 'What is the per-file size limit?', answer: 'Up to 25 MB per image to keep mobile and desktop memory responsive.'},
      ],
      methodNote: 'Canvas 2D affine transform (translate, rotate, scale) with MIME-verified export.',
    },
    'image-batch-converter': {
      name: 'Image Batch Converter',
      shortDesc: 'Convert multiple images to WebP, JPG, or PNG at once, optionally cap width, and download as a ZIP archive.',
      howToSteps: [
        'Select multiple JPG, PNG, or WebP images (up to 25 MB each).',
        'Pick target format, quality, and optional maximum width in pixels.',
        'Click Process to monitor progress, check any skipped files, and download all results as a ZIP.',
      ],
      faqs: [
        {question: 'Is the ZIP built locally in my browser?', answer: 'Yes. A standard PKZIP (STORE) archive with UTF-8 filenames and CRC-32 checksums is created directly in memory.'},
        {question: 'What happens if one image fails to decode?', answer: 'Other images continue converting normally, and the failed filename is listed clearly.'},
      ],
      methodNote: 'Sequential Canvas 2D conversion with per-file error isolation + dependency-free PKZIP (STORE) builder.',
    },
    'text-cleaner': {
      name: 'Text Cleaner',
      shortDesc: 'Clean pasted text in one pass: trim lines, collapse extra spaces, strip blank or duplicate lines, and unwrap breaks.',
      howToSteps: [
        'Paste or type raw text into the input area.',
        'Toggle the cleanup options you want to apply.',
        'Copy the cleaned output immediately.',
      ],
      faqs: [
        {question: 'Does removing duplicates preserve original order?', answer: 'Yes. Only the first occurrence of each line is kept in place.'},
        {question: 'Can I combine multiple rules at once?', answer: 'Yes. All enabled rules execute in a deterministic order.'},
      ],
      methodNote: 'Deterministic sequential string normalization with zero HTML injection.',
    },
    'text-converter': {
      name: 'Text Delimiter Converter',
      shortDesc: 'Convert lists between newlines, commas, semicolons, tabs, and pipes, or strip surrounding CSV quotes safely.',
      howToSteps: [
        'Paste a list or delimited text block.',
        'Choose input delimiter, output delimiter, and optional CSV quote cleanup.',
        'Copy the converted text result.',
      ],
      faqs: [
        {question: 'Does this execute scripts or use eval()?', answer: 'Never. Conversion uses strictly safe string splitting and joining.'},
        {question: 'Can I turn comma-separated text into one item per line?', answer: 'Yes. Set input to Comma and output to Newline.'},
      ],
      methodNote: 'Safe RFC-aware delimiter parsing and joining (no eval or Function).',
    },
    'barcode-generator': {
      name: 'Barcode Generator',
      shortDesc: 'Generate crisp ISO/IEC 15417 Code 128B and EAN-13 barcodes with instant SVG and PNG downloads.',
      howToSteps: [
        'Choose Code 128B (alphanumeric) or EAN-13 (12 or 13 digits).',
        'Enter the code value and customize bar width, height, label, and colors.',
        'Download the generated barcode as vector SVG or raster PNG.',
      ],
      faqs: [
        {question: 'How does EAN-13 check digit handling work?', answer: 'Enter 12 digits to compute the check digit automatically, or 13 digits to validate it.'},
        {question: 'Are generated barcodes sharp enough for printing?', answer: 'Yes. Download SVG for infinite scaling or high-resolution PNG.'},
      ],
      methodNote: 'Pure TypeScript Code 128B and EAN-13 encoders producing SVG modules and Canvas PNG output.',
    },
    'barcode-scanner': {
      name: 'Barcode Scanner',
      shortDesc: 'Scan 1D/2D barcodes from camera or uploaded images where the browser provides BarcodeDetector.',
      howToSteps: [
        'Check browser support shown at the top of the tool.',
        'Grant camera access to scan live, or upload a clear barcode photo.',
        'Inspect the detected value and format, and verify any URL before opening it.',
      ],
      faqs: [
        {question: 'Why does Safari or Firefox show an unsupported notice?', answer: 'Native BarcodeDetector is currently exposed mainly in Chromium browsers (Chrome/Edge on Android and macOS). We show an honest notice rather than fake results.'},
        {question: 'Is my camera feed saved or uploaded?', answer: 'No. Camera frames stay in memory and tracks stop immediately when you close the scanner or switch tabs.'},
      ],
      methodNote: 'Native window.BarcodeDetector feature detection (ean_13, ean_8, code_128, code_39, upc_a, upc_e, qr_code).',
    },
    'dday-calculator': {
      name: 'D-Day Calculator',
      shortDesc: 'Track multiple countdowns and elapsed days (D-N / D+N) saved privately inside your browser.',
      howToSteps: [
        'Enter an event title and choose a target calendar date.',
        'Preview the exact day difference immediately.',
        'Save up to 30 events locally in your browser and remove old ones anytime.',
      ],
      faqs: [
        {question: 'Where are my saved D-Day events stored?', answer: 'Only in your browser localStorage on this device. Nothing is uploaded.'},
        {question: 'Does it avoid Daylight Saving Time off-by-one errors?', answer: 'Yes. Differences compare calendar dates via UTC midnight arithmetic.'},
      ],
      methodNote: 'Local calendar-date UTC midnight difference (86,400,000 ms/day) with localStorage persistence.',
    },
    'meeting-time-finder': {
      name: 'Meeting Time Finder',
      shortDesc: 'Compare working hours across global IANA time zones on any date to find overlapping meeting slots.',
      howToSteps: [
        'Select a reference date and your team working hours.',
        'Toggle the cities/time zones participating in the meeting.',
        'Scan highlighted rows showing full overlap across all selected cities.',
      ],
      faqs: [
        {question: 'Are Daylight Saving Time shifts handled automatically?', answer: 'Yes. Calculations use the browser IANA timezone database for the exact selected date.'},
        {question: 'Can I compare more than two cities?', answer: 'Yes. Select as many listed cities as needed to view the overlap count per UTC hour.'},
      ],
      methodNote: 'Intl.DateTimeFormat IANA timezone projection across all 24 UTC hour slots (DST-aware).',
    },
    'time-unit-converter': {
      name: 'Time Unit Converter',
      shortDesc: 'Convert accurately between milliseconds, seconds, minutes, hours, days, weeks, average months, and years.',
      howToSteps: [
        'Enter the numeric value to convert.',
        'Select source and target time units.',
        'Read or copy the exact converted result immediately.',
      ],
      faqs: [
        {question: 'What lengths are used for month and year?', answer: 'Average astronomical/Gregorian values: 1 year = 365.25 days and 1 month = 30.4375 days.'},
        {question: 'Can I convert milliseconds to seconds or hours?', answer: 'Yes, all listed units convert directly through SI seconds.'},
      ],
      methodNote: 'Exact linear conversion anchored in SI seconds (1 h = 3,600 s, 1 d = 86,400 s).',
    },
    'power-converter': {
      name: 'Power Converter',
      shortDesc: 'Convert power values across watts (W), kilowatts (kW), megawatts (MW), horsepower (hp/PS), and BTU/h.',
      howToSteps: [
        'Enter a power value (decimals supported).',
        'Choose source and target power units.',
        'Review and copy the converted value.',
      ],
      faqs: [
        {question: 'How does mechanical hp differ from metric PS?', answer: 'Mechanical horsepower (hp) ≈ 745.7 W, while metric PS ≈ 735.5 W.'},
        {question: 'Is BTU/h supported for HVAC sizing?', answer: 'Yes. Both BTU/h and kcal/h are included.'},
      ],
      methodNote: 'Linear conversion anchored in watts (W) with IEEE-compliant factors.',
    },
  },
  'infokit'
);

const EN_GB_TOOLS: Record<Stage4ToolSlug, Stage4ToolDetailLocale> = {
  ...EN_US_TOOLS,
  'pdf-watermark': {
    ...EN_US_TOOLS['pdf-watermark'],
    shortDesc: 'Stamp customisable diagonal or centred text watermarks across all or selected PDF pages locally.',
    howToSteps: [
      'Select a PDF file (up to 50 MB) from your device.',
      'Enter watermark text (Latin/ASCII) and adjust opacity, size, angle, and page range.',
      'Apply the watermark and download the updated PDF immediately.',
    ],
  },
  'barcode-generator': {
    ...EN_US_TOOLS['barcode-generator'],
    howToSteps: [
      'Choose Code 128B (alphanumeric) or EAN-13 (12 or 13 digits).',
      'Enter the code value and customise bar width, height, label, and colours.',
      'Download the generated barcode as vector SVG or raster PNG.',
    ],
  },
  'dday-calculator': {
    ...EN_US_TOOLS['dday-calculator'],
    faqs: [
      {question: 'Where are my saved D-Day events stored?', answer: 'Only in your browser localStorage on this device. Nothing is uploaded.'},
      {question: 'Does it avoid British Summer Time / DST off-by-one errors?', answer: 'Yes. Differences compare calendar dates via UTC midnight arithmetic.'},
    ],
  },
};

const KO_KR_TOOLS = mkCommon(
  '100% 브라우저 로컬에서 처리됩니다. 입력 내용, 이미지, PDF 파일은 외부 서버로 전송되거나 저장되지 않습니다.',
  {
    'pdf-watermark': {
      name: 'PDF 워터마크',
      shortDesc: 'PDF 전체 또는 지정 페이지에 대각선·중앙 텍스트 워터마크를 브라우저에서 바로 삽입합니다.',
      howToSteps: [
        '워터마크를 추가할 PDF 파일(최대 50MB)을 선택하세요.',
        '워터마크 문구(영문/숫자 기준)와 투명도, 글자 크기, 각도, 적용 페이지를 설정하세요.',
        '적용 버튼을 눌러 수정된 PDF를 바로 다운로드하세요.',
      ],
      faqs: [
        {question: 'PDF 파일이 서버로 업로드되나요?', answer: '아니요. pdf-lib을 이용해 브라우저 메모리에서만 처리됩니다.'},
        {question: '원하는 페이지에만 워터마크를 넣을 수 있나요?', answer: '네. "1-3, 5"처럼 범위를 입력하거나 비워 두면 전체 페이지에 적용됩니다.'},
      ],
      methodNote: 'pdf-lib drawText() 기반 투명도·회전각·페이지 범위 지정 (표준 Helvetica 폰트).',
    },
    'pdf-page-editor': {
      name: 'PDF 페이지 편집기',
      shortDesc: 'PDF 페이지 순서 변경, 90° 회전, 삭제 및 복원을 터치 친화적인 화면에서 손쉽게 처리합니다.',
      howToSteps: [
        '편집할 PDF 파일(최대 50MB)을 불러와 페이지 목록을 확인하세요.',
        '위/아래 이동, 90° 회전, 삭제·복원 버튼으로 원하는 구성을 만드세요.',
        '저장 버튼을 눌러 화질 손실 없이 재구성된 PDF를 내려받으세요.',
      ],
      faqs: [
        {question: '순서 변경이나 회전 시 텍스트 선명도가 떨어지나요?', answer: '아니요. 래스터화하지 않고 원본 벡터 페이지와 폰트를 그대로 복사합니다.'},
        {question: '모든 페이지를 삭제 표시하면 어떻게 되나요?', answer: 'PDF는 최소 1페이지가 필요하므로 저장이 제한되며, 복원 후 저장할 수 있습니다.'},
      ],
      methodNote: 'pdf-lib copyPages()로 원본 페이지 스트림을 유지하고 회전 메타데이터만 갱신합니다.',
    },
    'image-rotate-flip': {
      name: '이미지 회전·반전',
      shortDesc: 'JPG·PNG·WebP 이미지를 90°/180°/270° 회전하거나 좌우·상하로 즉시 반전합니다.',
      howToSteps: [
        '회전하거나 반전할 이미지 파일(파일당 최대 25MB)을 선택하세요.',
        '회전 각도와 좌우/상하 반전 옵션을 선택하세요.',
        '처리 버튼을 눌러 원본 형식에 맞춰 다운로드하세요.',
      ],
      faqs: [
        {question: 'PNG·WebP의 투명 배경이 유지되나요?', answer: '네. 투명 알파 채널을 그대로 보존하여 내보냅니다.'},
        {question: '한 번에 여러 장을 처리할 수 있나요?', answer: '네. 여러 이미지를 선택해 일괄 회전·반전할 수 있습니다.'},
      ],
      methodNote: 'Canvas 2D 아핀 변환(translate, rotate, scale) 및 MIME 일치 내보내기.',
    },
    'image-batch-converter': {
      name: '이미지 일괄 변환 (ZIP)',
      shortDesc: '여러 이미지를 WebP·JPG·PNG로 한꺼번에 변환(최대 가로 폭 제한 포함)하고 ZIP 파일로 내려받습니다.',
      howToSteps: [
        '변환할 JPG·PNG·WebP 이미지(파일당 최대 25MB)를 여러 장 선택하세요.',
        '목표 형식, 화질, 선택형 최대 가로 폭(px)을 지정하세요.',
        '진행 상태를 확인한 뒤 개별 파일 또는 전체 ZIP 파일로 다운로드하세요.',
      ],
      faqs: [
        {question: 'ZIP 파일도 브라우저 안에서 만들어지나요?', answer: '네. UTF-8 파일명과 CRC-32 체크섬을 갖춘 표준 PKZIP(STORE) 아카이브를 로컬에서 생성합니다.'},
        {question: '일부 파일 변환이 실패하면 전체가 중단되나요?', answer: '아니요. 정상 파일은 계속 변환하고 실패한 파일명과 사유를 별도로 안내합니다.'},
      ],
      methodNote: '파일별 예외 격리 Canvas 2D 순차 변환 + 무의존성 PKZIP(STORE) 아카이버.',
    },
    'text-cleaner': {
      name: '텍스트 정리기',
      shortDesc: '여분의 공백, 빈 줄, 중복 줄, 불필요한 줄바꿈을 옵션별로 한 번에 깔끔하게 정리합니다.',
      howToSteps: [
        '정리할 원본 텍스트를 입력창에 붙여 넣으세요.',
        '필요한 정리 옵션(공백 축소, 빈 줄·중복 제거 등)을 체크하세요.',
        '즉시 생성된 결과 텍스트를 복사해 사용하세요.',
      ],
      faqs: [
        {question: '중복 줄 제거 시 원래 순서가 유지되나요?', answer: '네. 각 줄의 첫 번째 등장 순서를 그대로 유지합니다.'},
        {question: '여러 정리 옵션을 동시에 적용할 수 있나요?', answer: '네. 선택한 옵션들이 일정한 순서로 함께 적용됩니다.'},
      ],
      methodNote: 'HTML 실행 없는 결정론적 순차 문자열 정규화 파이프라인.',
    },
    'text-converter': {
      name: '텍스트 구분자 변환기',
      shortDesc: '줄바꿈·쉼표·세미콜론·탭·파이프(|) 구분자 간 변환과 CSV 따옴표 정리를 안전하게 수행합니다.',
      howToSteps: [
        '목록이나 구분자로 연결된 텍스트를 입력하세요.',
        '입력 구분자와 출력 구분자를 고르고 필요하면 CSV 따옴표 제거를 켜세요.',
        '변환된 결과를 복사해 활용하세요.',
      ],
      faqs: [
        {question: 'eval() 같은 코드 실행을 사용하나요?', answer: '절대 사용하지 않습니다. 안전한 문자열 분리·결합 로직만 사용합니다.'},
        {question: '쉼표 목록을 한 줄에 하나씩 나눌 수 있나요?', answer: '네. 입력은 쉼표, 출력은 줄바꿈으로 선택하면 됩니다.'},
      ],
      methodNote: '안전한 구분자 파싱 및 결합 (eval/Function 미사용).',
    },
    'barcode-generator': {
      name: '바코드 생성기',
      shortDesc: 'ISO/IEC 15417 Code 128B와 EAN-13 바코드를 선명한 SVG 및 PNG 파일로 생성합니다.',
      howToSteps: [
        '바코드 규격(Code 128B 또는 EAN-13)을 선택하세요.',
        '값을 입력하고 막대 두께, 높이, 하단 텍스트, 색상을 조정하세요.',
        'SVG 벡터 파일 또는 PNG 이미지로 즉시 다운로드하세요.',
      ],
      faqs: [
        {question: 'EAN-13 체크 디짓을 자동으로 계산해 주나요?', answer: '네. 12자리 입력 시 체크 디짓을 자동 계산하고, 13자리 입력 시 유효성을 검증합니다.'},
        {question: '인쇄용으로 선명하게 내려받을 수 있나요?', answer: '네. 확대해도 깨지지 않는 SVG 파일 다운로드를 권장합니다.'},
      ],
      methodNote: '순수 TypeScript Code 128B / EAN-13 인코더 + SVG/Canvas PNG 출력.',
    },
    'barcode-scanner': {
      name: '바코드 스캐너',
      shortDesc: '브라우저가 BarcodeDetector API를 지원하는 환경에서 카메라 또는 이미지로 1D/2D 바코드를 읽습니다.',
      howToSteps: [
        '상단에 표시되는 현재 브라우저 지원 여부를 확인하세요.',
        '카메라 권한을 허용해 스캔하거나 선명한 바코드 이미지를 업로드하세요.',
        '인식된 값과 형식을 확인하고 URL일 경우 직접 안전 여부를 점검한 뒤 이동하세요.',
      ],
      faqs: [
        {question: 'Safari나 Firefox에서 미지원 안내가 나오는 이유는?', answer: 'BarcodeDetector API는 주로 Android/macOS의 Chrome·Edge에서 지원됩니다. 가짜 결과를 표시하지 않고 지원 여부를 정직하게 안내합니다.'},
        {question: '카메라 영상이 서버로 전송되나요?', answer: '아니요. 화면 프레임은 메모리에서만 분석되며, 스캔 종료·탭 전환 시 즉시 카메라를 정지합니다.'},
      ],
      methodNote: '네이티브 window.BarcodeDetector 기능 감지 (EAN-13/8, Code 128/39, UPC-A/E, QR).',
    },
    'dday-calculator': {
      name: 'D-Day 계산기',
      shortDesc: '다가오는 목표일과 지난 기념일(D-N / D+N)을 여러 개 등록해 브라우저에 안전하게 보관합니다.',
      howToSteps: [
        '일정 제목과 목표 날짜를 입력하세요.',
        '입력 즉시 미리보기에서 남은 일수 또는 경과 일수를 확인하세요.',
        '저장 버튼을 눌러 최대 30개 일정을 브라우저에 보관·관리하세요.',
      ],
      faqs: [
        {question: '저장한 D-Day 목록은 어디에 보관되나요?', answer: '이 기기 브라우저의 localStorage에만 저장되며 서버로 전송되지 않습니다.'},
        {question: '서머타임(DST) 때문에 하루 오차가 생기지 않나요?', answer: '네. UTC 자정 기준 달력 일수 차이로 계산해 오차를 방지합니다.'},
      ],
      methodNote: 'UTC 자정 기준 일수 차 계산(86,400,000 ms/일) + localStorage 저장.',
    },
    'meeting-time-finder': {
      name: '글로벌 회의 시간 찾기',
      shortDesc: '전 세계 주요 IANA 시간대의 근무 시간을 날짜별로 비교해 겹치는 회의 가능 시간대를 찾습니다.',
      howToSteps: [
        '기준 날짜와 근무 시작/종료 시각을 지정하세요.',
        '회의에 참여하는 도시(시간대) 버튼을 선택하세요.',
        '초록색으로 강조된 전체 일치 시간대를 확인하세요.',
      ],
      faqs: [
        {question: '서머타임(DST)이 자동으로 반영되나요?', answer: '네. 선택한 날짜 기준으로 브라우저 IANA 시간대 데이터베이스를 적용합니다.'},
        {question: '3개 이상의 도시도 한 번에 비교할 수 있나요?', answer: '네. 목록의 도시를 원하는 만큼 켜서 UTC 시간별 겹침 수를 확인할 수 있습니다.'},
      ],
      methodNote: 'Intl.DateTimeFormat IANA 시간대 변환 (UTC 00~23시 매트릭스, DST 자동 반영).',
    },
    'time-unit-converter': {
      name: '시간 단위 변환기',
      shortDesc: '밀리초·초·분·시간·일·주·평균 월·연 단위를 정밀하게 상호 변환합니다.',
      howToSteps: [
        '변환할 숫자를 입력하세요.',
        '원본 단위와 목표 시간 단위를 선택하세요.',
        '즉시 계산된 결과를 확인하거나 복사하세요.',
      ],
      faqs: [
        {question: '월과 연 단위는 며칠 기준인가요?', answer: '평균 기준(1년 = 365.25일, 1개월 = 30.4375일)을 사용합니다.'},
        {question: '밀리초를 시간이나 일 단위로 바꿀 수 있나요?', answer: '네. 모든 시간 단위가 SI 초(s)를 기준으로 정확히 변환됩니다.'},
      ],
      methodNote: 'SI 초(s) 기준 선형 계수 변환 (1시간 = 3,600초, 1일 = 86,400초).',
    },
    'power-converter': {
      name: '전력 단위 변환기',
      shortDesc: '와트(W)·킬로와트(kW)·메가와트(MW)·마력(hp/PS)·BTU/h 등 전력 단위를 즉시 변환합니다.',
      howToSteps: [
        '변환할 전력 수치(소수점 지원)를 입력하세요.',
        '원본 단위와 목표 단위를 선택하세요.',
        '계산된 결과를 확인하고 필요 시 복사하세요.',
      ],
      faqs: [
        {question: '영미식 마력(hp)과 미터법 마력(PS)의 차이는?', answer: 'hp는 약 745.7W, PS는 약 735.5W로 두 단위를 모두 구분해 지원합니다.'},
        {question: '냉난방 용량 계산용 BTU/h도 지원하나요?', answer: '네. BTU/h와 kcal/h 변환을 모두 지원합니다.'},
      ],
      methodNote: '와트(W) 기준 표준 환산 계수 선형 변환.',
    },
  },
  '인포킷'
);

const DE_DE_TOOLS = mkCommon(
  '100 % lokale Verarbeitung im Browser. Texte, Bilder und PDF-Dateien werden auf keinen Server hochgeladen.',
  {
    'pdf-watermark': {
      name: 'PDF-Wasserzeichen',
      shortDesc: 'Diagonale oder zentrierte Text-Wasserzeichen lokal auf alle oder ausgewählte PDF-Seiten setzen.',
      howToSteps: ['PDF-Datei (max. 50 MB) auswählen.', 'Text (ASCII), Deckkraft, Größe, Winkel und Seitenbereich festlegen.', 'Wasserzeichen anwenden und PDF herunterladen.'],
      faqs: [
        {question: 'Werden PDFs hochgeladen?', answer: 'Nein, die Verarbeitung erfolgt vollständig lokal über pdf-lib.'},
        {question: 'Ist ein bestimmter Seitenbereich möglich?', answer: 'Ja, z. B. „1-3, 5“ oder leer lassen für alle Seiten.'},
      ],
      methodNote: 'pdf-lib drawText() mit Deckkraft, Drehwinkel und Seitenbereich (Helvetica).',
    },
    'pdf-page-editor': {
      name: 'PDF-Seiten-Editor',
      shortDesc: 'PDF-Seiten per Touch-Steuerung neu anordnen, um 90° drehen, löschen oder wiederherstellen.',
      howToSteps: ['PDF-Datei (max. 50 MB) öffnen.', 'Seiten nach oben/unten verschieben, drehen oder löschen/wiederherstellen.', 'Neu aufgebaute PDF verlustfrei herunterladen.'],
      faqs: [
        {question: 'Leidet die Textqualität?', answer: 'Nein, Vektortext und Schriften bleiben unverändert erhalten.'},
        {question: 'Kann man alle Seiten löschen?', answer: 'Mindestens eine Seite muss erhalten bleiben, sonst bleibt das Speichern gesperrt.'},
      ],
      methodNote: 'pdf-lib copyPages() unter Beibehaltung der Seiteninhalte und Rotations-Metadaten.',
    },
    'image-rotate-flip': {
      name: 'Bild drehen & spiegeln',
      shortDesc: 'JPG, PNG und WebP lokal um 90°/180°/270° drehen sowie horizontal oder vertikal spiegeln.',
      howToSteps: ['Ein oder mehrere Bilder (max. 25 MB je Datei) auswählen.', 'Drehwinkel und optionale Spiegelung wählen.', 'Verarbeiten und im passenden Format herunterladen.'],
      faqs: [
        {question: 'Bleibt Transparenz erhalten?', answer: 'Ja, bei PNG und WebP bleibt der Alpha-Kanal vollständig erhalten.'},
        {question: 'Wie groß darf eine Datei sein?', answer: 'Bis zu 25 MB pro Bilddatei.'},
      ],
      methodNote: 'Canvas-2D-Transformation mit MIME-geprüftem Export.',
    },
    'image-batch-converter': {
      name: 'Bild-Stapelkonverter (ZIP)',
      shortDesc: 'Mehrere Bilder gleichzeitig in WebP, JPG oder PNG umwandeln, skalieren und als ZIP laden.',
      howToSteps: ['Mehrere Bilder (max. 25 MB je Datei) auswählen.', 'Zielformat, Qualität und optionale Maximalbreite einstellen.', 'Fortschritt prüfen und alle Dateien als ZIP herunterladen.'],
      faqs: [
        {question: 'Wird die ZIP lokal erstellt?', answer: 'Ja, als Standard-PKZIP (STORE) mit UTF-8-Dateinamen und CRC-32.'},
        {question: 'Was passiert bei einer fehlerhaften Datei?', answer: 'Andere Dateien laufen weiter; Fehler werden getrennt aufgelistet.'},
      ],
      methodNote: 'Sequenzielle Canvas-2D-Pipeline + abhängigkeitsfreier PKZIP-(STORE)-Builder.',
    },
    'text-cleaner': {
      name: 'Textbereiniger',
      shortDesc: 'Mehrfache Leerzeichen, Leerzeilen, Duplikate und Umbrüche in einem Schritt sauber entfernen.',
      howToSteps: ['Rohtext einfügen.', 'Gewünschte Bereinigungsoptionen aktivieren.', 'Bereinigtes Ergebnis direkt kopieren.'],
      faqs: [
        {question: 'Bleibt die Reihenfolge bei Duplikaten erhalten?', answer: 'Ja, das erste Vorkommen jeder Zeile bleibt an seiner Position.'},
        {question: 'Können mehrere Regeln kombiniert werden?', answer: 'Ja, alle gewählten Schritte laufen nacheinander ab.'},
      ],
      methodNote: 'Deterministische Textnormalisierung ohne HTML-Ausführung.',
    },
    'text-converter': {
      name: 'Trennzeichen-Konverter',
      shortDesc: 'Listen sicher zwischen Zeilenumbruch, Komma, Semikolon, Tab und Pipe umwandeln.',
      howToSteps: ['Liste oder getrennten Text einfügen.', 'Eingabe-/Ausgabe-Trennzeichen und CSV-Bereinigung wählen.', 'Ergebnis kopieren.'],
      faqs: [
        {question: 'Wird eval() verwendet?', answer: 'Nein, ausschließlich sichere Zeichenkettenverarbeitung.'},
        {question: 'Komma-Liste in Zeilen umwandeln?', answer: 'Eingabe „Komma“ und Ausgabe „Zeilenumbruch“ wählen.'},
      ],
      methodNote: 'Sicheres Splitten und Verbinden ohne Codeausführung.',
    },
    'barcode-generator': {
      name: 'Barcode-Generator',
      shortDesc: 'Code-128B- und EAN-13-Barcodes lokal als gestochen scharfes SVG oder PNG erstellen.',
      howToSteps: ['Code 128B oder EAN-13 wählen.', 'Wert eingeben und Höhe, Balkenbreite sowie Farben anpassen.', 'Als SVG oder PNG herunterladen.'],
      faqs: [
        {question: 'Wird die EAN-13-Prüfziffer berechnet?', answer: 'Ja: 12 Ziffern berechnen sie automatisch, 13 Ziffern werden geprüft.'},
        {question: 'Für den Druck geeignet?', answer: 'Ja, das SVG-Format ist verlustfrei skalierbar.'},
      ],
      methodNote: 'Reine TypeScript-Encoder für Code 128B und EAN-13 (SVG/Canvas PNG).',
    },
    'barcode-scanner': {
      name: 'Barcode-Scanner',
      shortDesc: '1D/2D-Barcodes per Kamera oder Bilddatei lesen, sofern BarcodeDetector unterstützt wird.',
      howToSteps: ['Browser-Unterstützung oben prüfen.', 'Kamera freigeben oder scharfes Barcode-Foto hochladen.', 'Ergebnis prüfen; URLs niemals blind öffnen.'],
      faqs: [
        {question: 'Warum meldet Safari/Firefox fehlende Unterstützung?', answer: 'Die native BarcodeDetector-API wird derzeit primär in Chromium-Browsern unterstützt.'},
        {question: 'Wird das Kamerabild gespeichert?', answer: 'Nein, Frames bleiben lokal und die Kamera stoppt beim Beenden sofort.'},
      ],
      methodNote: 'Native window.BarcodeDetector-Erkennung (EAN-13/8, Code 128/39, UPC-A/E, QR).',
    },
    'dday-calculator': {
      name: 'Countdown-Tage (D-Day)',
      shortDesc: 'Mehrere Ziel- und Jahrestage (D-N / D+N) verwalten und privat im Browser speichern.',
      howToSteps: ['Titel und Zieldatum eingeben.', 'Tagesdifferenz in der Vorschau prüfen.', 'Bis zu 30 Termine lokal im Browser sichern.'],
      faqs: [
        {question: 'Wo liegen meine Termine?', answer: 'Ausschließlich im localStorage dieses Geräts.'},
        {question: 'Gibt es Probleme durch Sommerzeit?', answer: 'Nein, die Berechnung nutzt UTC-Mitternacht.'},
      ],
      methodNote: 'UTC-Kalendertagsdifferenz (86.400.000 ms/Tag) mit localStorage.',
    },
    'meeting-time-finder': {
      name: 'Meeting-Zeiten-Finder',
      shortDesc: 'Arbeitszeiten weltweit nach IANA-Zeitzonen vergleichen und gemeinsame Zeitfenster finden.',
      howToSteps: ['Referenzdatum und Arbeitszeiten festlegen.', 'Teilnehmende Städte aktivieren.', 'Grün markierte Überschneidungen ablesen.'],
      faqs: [
        {question: 'Wird die Sommerzeit automatisch beachtet?', answer: 'Ja, dank IANA-Zeitzonendatenbank für das gewählte Datum.'},
        {question: 'Sind mehr als zwei Städte möglich?', answer: 'Ja, beliebig viele gelistete Städte gleichzeitig.'},
      ],
      methodNote: 'Intl.DateTimeFormat über 24 UTC-Stunden (DST-aware).',
    },
    'time-unit-converter': {
      name: 'Zeiteinheiten-Umrechner',
      shortDesc: 'Millisekunden, Sekunden, Minuten, Stunden, Tage, Wochen, Monate und Jahre exakt umrechnen.',
      howToSteps: ['Zahlenwert eingeben.', 'Ausgangs- und Zieleinheit wählen.', 'Ergebnis ablesen oder kopieren.'],
      faqs: [
        {question: 'Welche Monats-/Jahreslänge gilt?', answer: 'Durchschnittswerte: 1 Jahr = 365,25 Tage, 1 Monat = 30,4375 Tage.'},
        {question: 'Sind Millisekunden enthalten?', answer: 'Ja, verankert in SI-Sekunden.'},
      ],
      methodNote: 'Lineare Umrechnung über SI-Sekunden (1 h = 3.600 s, 1 d = 86.400 s).',
    },
    'power-converter': {
      name: 'Leistungs-Umrechner',
      shortDesc: 'Watt (W), kW, MW, PS, mechanische hp und BTU/h schnell und exakt umrechnen.',
      howToSteps: ['Leistungswert eingeben.', 'Ausgangs- und Zieleinheit wählen.', 'Ergebnis prüfen und kopieren.'],
      faqs: [
        {question: 'Unterschied zwischen hp und PS?', answer: 'Mechanische hp ≈ 745,7 W, metrische PS ≈ 735,5 W.'},
        {question: 'Wird BTU/h unterstützt?', answer: 'Ja, ebenso kcal/h.'},
      ],
      methodNote: 'Lineare Umrechnung verankert in Watt (W).',
    },
  },
  'infokit'
);

const JA_JP_TOOLS = mkCommon(
  '100% ブラウザ内ローカル処理。入力内容・画像・PDFファイルは外部サーバーへ送信されません。',
  {
    'pdf-watermark': {
      name: 'PDF透かし追加',
      shortDesc: 'PDFの全ページまたは指定ページに斜め・中央のテキスト透かしをローカルで追加します。',
      howToSteps: ['PDFファイル（最大50MB）を選択。', '透かし文字列（半角英数）と透明度・サイズ・角度・ページ範囲を設定。', '適用して更新済みPDFをダウンロード。'],
      faqs: [
        {question: 'PDFはサーバーにアップロードされますか？', answer: 'いいえ。pdf-libを使いブラウザメモリ内でのみ処理します。'},
        {question: '特定ページだけに透かしを入れられますか？', answer: 'はい。「1-3, 5」のように範囲指定でき、空欄なら全ページに適用されます。'},
      ],
      methodNote: 'pdf-lib drawText() による透明度・角度・範囲指定（Helvetica標準フォント）。',
    },
    'pdf-page-editor': {
      name: 'PDFページ編集',
      shortDesc: 'PDFページの並び替え・90°回転・削除・復元をスマホでも操作しやすい画面で行えます。',
      howToSteps: ['編集したいPDF（最大50MB）を読み込み。', '上下移動・90°回転・削除／復元ボタンで調整。', '画質を保ったまま新しいPDFをダウンロード。'],
      faqs: [
        {question: '回転や並び替えで画質が落ちますか？', answer: 'いいえ。ラスタライズせず元のベクターデータをそのままコピーします。'},
        {question: '全ページを削除するとどうなりますか？', answer: '最低1ページ必要なため保存がブロックされ、復元後に保存できます。'},
      ],
      methodNote: 'pdf-lib copyPages() により元ストリームを維持したまま回転情報のみ更新。',
    },
    'image-rotate-flip': {
      name: '画像回転・反転',
      shortDesc: 'JPG・PNG・WebP画像を90°/180°/270°回転、左右・上下反転します。',
      howToSteps: ['画像ファイル（各最大25MB）を選択。', '回転角度と左右/上下反転を選択。', '処理後に元の形式でダウンロード。'],
      faqs: [
        {question: 'PNGやWebPの透過は維持されますか？', answer: 'はい。アルファチャンネルを保持したまま書き出します。'},
        {question: '1ファイルのサイズ上限は？', answer: '1ファイルあたり最大25MBです。'},
      ],
      methodNote: 'Canvas 2D アフィン変換とMIME整合出力。',
    },
    'image-batch-converter': {
      name: '画像一括変換 (ZIP)',
      shortDesc: '複数の画像をWebP・JPG・PNGへ一括変換（最大幅リサイズ対応）しZIPで保存します。',
      howToSteps: ['複数の画像（各最大25MB）を選択。', '形式・画質・最大幅（px）を指定。', '進捗を確認し個別またはZIP一括ダウンロード。'],
      faqs: [
        {question: 'ZIPはブラウザ内で生成されますか？', answer: 'はい。UTF-8・CRC-32対応の標準PKZIP(STORE)をローカル作成します。'},
        {question: '1枚だけ失敗したら全部止まりますか？', answer: 'いいえ。正常なファイルは続行し、失敗したファイル名を表示します。'},
      ],
      methodNote: 'Canvas 2D逐次変換（個別エラー分離）＋無依存PKZIP(STORE)生成。',
    },
    'text-cleaner': {
      name: 'テキスト整理',
      shortDesc: '余分な空白・空行・重複行・改行をオプションごとに一括クリーンアップ。',
      howToSteps: ['整理したいテキストを貼り付け。', '必要な整理オプションにチェック。', '整形済みテキストをコピー。'],
      faqs: [
        {question: '重複行削除で順序は保たれますか？', answer: 'はい。最初に登場した行の順序を維持します。'},
        {question: '複数のルールを同時に使えますか？', answer: 'はい。有効なルールが順に自動適用されます。'},
      ],
      methodNote: 'HTML実行を伴わない決定論的テキスト正規化。',
    },
    'text-converter': {
      name: '区切り文字変換',
      shortDesc: '改行・カンマ・セミコロン・タブ・パイプ(|)の相互変換とCSV引用符除去を行います。',
      howToSteps: ['リストや区切り付きテキストを貼り付け。', '入力/出力の区切り文字と引用符処理を選択。', '変換結果をコピー。'],
      faqs: [
        {question: 'eval()など危険な処理は使いますか？', answer: '一切使いません。安全な文字列分割・結合のみを行います。'},
        {question: 'カンマ区切りを1行ずつに分けられますか？', answer: 'はい。入力にカンマ、出力に改行を選んでください。'},
      ],
      methodNote: '安全な区切り文字パース・結合処理。',
    },
    'barcode-generator': {
      name: 'バーコード生成',
      shortDesc: 'ISO/IEC 15417 Code 128B と EAN-13 のバーコードをSVG・PNG形式で作成します。',
      howToSteps: ['Code 128B または EAN-13 を選択。', '値を入力しバー幅・高さ・色・ラベルを調整。', 'SVG または PNG でダウンロード。'],
      faqs: [
        {question: 'EAN-13のチェックデジット計算に対応していますか？', answer: 'はい。12桁なら自動算出、13桁なら妥当性検証を行います。'},
        {question: '印刷に適した解像度ですか？', answer: 'はい。ベクター形式のSVGダウンロードが最適です。'},
      ],
      methodNote: '純TypeScript Code 128B / EAN-13 エンコーダー（SVG・Canvas PNG）。',
    },
    'barcode-scanner': {
      name: 'バーコードスキャナー',
      shortDesc: 'BarcodeDetector対応ブラウザでカメラや画像から1D/2Dバーコードを読み取ります。',
      howToSteps: ['上部のブラウザ対応表示を確認。', 'カメラを許可してスキャン、または鮮明な画像をアップロード。', '検出結果を確認しURLは安全を確かめてから開く。'],
      faqs: [
        {question: 'SafariやFirefoxで非対応表示が出る理由は？', answer: 'ネイティブBarcodeDetectorは主にAndroid/macOS版Chrome・Edgeで提供されています。偽の結果は出さず正直に通知します。'},
        {question: 'カメラ映像は送信されますか？', answer: 'いいえ。メモリ内のみで解析し、終了・タブ切替時に即座に停止します。'},
      ],
      methodNote: 'ネイティブ window.BarcodeDetector 検出（EAN/Code128/Code39/UPC/QR）。',
    },
    'dday-calculator': {
      name: 'D-Day カウンター',
      shortDesc: '目標日までの残り日数や経過日数（D-N / D+N）を複数登録しブラウザ内に保存。',
      howToSteps: ['タイトルと目標日を入力。', 'プレビューで日数を即座に確認。', '最大30件をブラウザのlocalStorageに保存・管理。'],
      faqs: [
        {question: '保存した予定はどこに置かれますか？', answer: 'お使いのブラウザのlocalStorageのみに保存されます。'},
        {question: '夏時間で1日ずれることはありますか？', answer: 'いいえ。UTC午前0時基準の暦日差で計算します。'},
      ],
      methodNote: 'UTC暦日差計算（86,400,000 ms/日）＋ localStorage 保存。',
    },
    'meeting-time-finder': {
      name: 'グローバル会議時間調整',
      shortDesc: '世界中のIANAタイムゾーンの勤務時間を比較し、会議しやすい重複時間帯を見つけます。',
      howToSteps: ['基準日と勤務時間を設定。', '参加都市のタイムゾーンを選択。', '緑色で強調された重複時間帯を確認。'],
      faqs: [
        {question: 'サマータイムは自動反映されますか？', answer: 'はい。指定日付に基づきIANAデータベースを適用します。'},
        {question: '3都市以上も比較できますか？', answer: 'はい。必要な都市をすべて選択して重複件数を確認できます。'},
      ],
      methodNote: 'Intl.DateTimeFormat による24時間UTCスロット投影（DST自動対応）。',
    },
    'time-unit-converter': {
      name: '時間単位変換',
      shortDesc: 'ミリ秒・秒・分・時・日・週・平均月・年を正確に相互換算します。',
      howToSteps: ['数値を入力。', '変換元と変換先の単位を選択。', '結果をそのまま確認・コピー。'],
      faqs: [
        {question: '月と年は何日換算ですか？', answer: '平均値（1年＝365.25日、1か月＝30.4375日）を採用しています。'},
        {question: 'ミリ秒の換算もできますか？', answer: 'はい。すべての単位をSI秒基準で換算します。'},
      ],
      methodNote: 'SI秒基準の線形換算（1h = 3,600s, 1d = 86,400s）。',
    },
    'power-converter': {
      name: '電力・仕事率変換',
      shortDesc: 'W・kW・MW・馬力(hp/PS)・BTU/hなどを素早く正確に相互換算します。',
      howToSteps: ['数値を入力（小数対応）。', '変換元と変換先の単位を選択。', '換算結果を確認・コピー。'],
      faqs: [
        {question: 'hpとPSの違いは？', answer: '機械馬力 hp ≈ 745.7W、仏馬力 PS ≈ 735.5W として両方対応しています。'},
        {question: '空調用のBTU/hも使えますか？', answer: 'はい。BTU/h と kcal/h の両方をサポートします。'},
      ],
      methodNote: 'ワット(W)基準の標準線形換算係数。',
    },
  },
  'infokit'
);

const ZH_CN_TOOLS = mkCommon(
  '100% 浏览器本地处理。您的文本、图片和 PDF 文件绝不会上传到任何服务器。',
  {
    'pdf-watermark': {
      name: 'PDF 水印',
      shortDesc: '在浏览器本地为 PDF 全部或指定页面添加斜向或居中文字水印。',
      howToSteps: ['选择 PDF 文件（最大 50 MB）。', '输入水印文字（ASCII/英文），调整透明度、大小、角度与页码范围。', '点击应用并立即下载。'],
      faqs: [
        {question: 'PDF 会上传到服务器吗？', answer: '不会，完全在浏览器内存中通过 pdf-lib 处理。'},
        {question: '可以只给部分页面加水印吗？', answer: '可以，输入如 "1-3, 5" 即可，留空则应用到所有页面。'},
      ],
      methodNote: 'pdf-lib drawText() 支持透明度、旋转角与页码范围（Helvetica 标准字体）。',
    },
    'pdf-page-editor': {
      name: 'PDF 页面编辑器',
      shortDesc: '支持触控操作，轻松调整 PDF 页面顺序、旋转 90°、删除与恢复页面。',
      howToSteps: ['加载 PDF 文件（最大 50 MB）查看页面列表。', '使用上移/下移、旋转 90°、删除/恢复按钮调整。', '保存并下载无损重组的 PDF。'],
      faqs: [
        {question: '调整顺序或旋转会降低清晰度吗？', answer: '不会，直接复制原始矢量页面与字体。'},
        {question: '删除所有页面会怎样？', answer: 'PDF 至少需保留 1 页，恢复后方可保存。'},
      ],
      methodNote: 'pdf-lib copyPages() 保留原始页面流并更新旋转元数据。',
    },
    'image-rotate-flip': {
      name: '图片旋转与翻转',
      shortDesc: '在浏览器内将 JPG、PNG、WebP 图片旋转 90°/180°/270° 或水平/垂直翻转。',
      howToSteps: ['选择一张或多张图片（单张最大 25 MB）。', '设置旋转角度与水平/垂直翻转选项。', '处理后按原格式下载。'],
      faqs: [
        {question: '会保留透明背景吗？', answer: '会，PNG 和 WebP 导出保留 Alpha 透明通道。'},
        {question: '单张图片大小上限是多少？', answer: '单文件最大 25 MB。'},
      ],
      methodNote: 'Canvas 2D 变换与匹配 MIME 导出。',
    },
    'image-batch-converter': {
      name: '图片批量转换 (ZIP)',
      shortDesc: '一次将多张图片转换为 WebP、JPG 或 PNG（可选最大宽度缩放），并打包为 ZIP 下载。',
      howToSteps: ['选择多张图片（单张最大 25 MB）。', '选择目标格式、画质与可选最大宽度（px）。', '查看实时进度与失败清单，单独或打包 ZIP 下载。'],
      faqs: [
        {question: 'ZIP 是在本地生成的吗？', answer: '是的，使用 UTF-8 文件名与 CRC-32 校验在内存中构建标准 PKZIP(STORE)。'},
        {question: '某张图片失败会中断全部吗？', answer: '不会，其他图片继续转换，失败文件会单独列出。'},
      ],
      methodNote: '逐张异常隔离 Canvas 2D 转换 + 无依赖 PKZIP(STORE) 打包。',
    },
    'text-cleaner': {
      name: '文本清理器',
      shortDesc: '一键清理多余空格、空行、重复行与换行符，支持多选项自由组合。',
      howToSteps: ['粘贴待清理文本。', '勾选需要的清理选项。', '立即复制清理结果。'],
      faqs: [
        {question: '去重会保持原有顺序吗？', answer: '会，仅保留每行第一次出现的位置。'},
        {question: '可同时开启多个选项吗？', answer: '可以，所有规则按固定顺序执行。'},
      ],
      methodNote: '确定性纯文本规范化流水线，无 HTML 执行风险。',
    },
    'text-converter': {
      name: '文本分隔符转换',
      shortDesc: '在换行、逗号、分号、制表符和竖线(|)间安全转换，并可清理 CSV 引号。',
      howToSteps: ['粘贴列表或分隔文本。', '选择输入/输出分隔符及可选引号清理。', '复制转换结果。'],
      faqs: [
        {question: '是否使用 eval() 执行代码？', answer: '绝不使用，仅进行安全的字符串拆分与拼接。'},
        {question: '能把逗号列表拆成多行吗？', answer: '可以，输入选逗号、输出选换行即可。'},
      ],
      methodNote: '安全分隔符解析与拼接。',
    },
    'barcode-generator': {
      name: '条形码生成器',
      shortDesc: '生成清晰的 ISO/IEC 15417 Code 128B 与 EAN-13 条形码，支持 SVG 和 PNG 下载。',
      howToSteps: ['选择 Code 128B 或 EAN-13。', '输入编码并调整线宽、高度、文字标签与配色。', '下载矢量 SVG 或 PNG 图片。'],
      faqs: [
        {question: '是否自动计算 EAN-13 校验位？', answer: '是的，输入 12 位自动计算校验位，13 位自动校验有效性。'},
        {question: '适合印刷吗？', answer: '适合，推荐下载无限缩放的 SVG 格式。'},
      ],
      methodNote: '纯 TypeScript Code 128B / EAN-13 编码器（SVG/Canvas PNG）。',
    },
    'barcode-scanner': {
      name: '条形码扫描器',
      shortDesc: '在支持 BarcodeDetector API 的浏览器上通过摄像头或图片识别 1D/2D 条形码。',
      howToSteps: ['查看页面顶部的浏览器支持状态。', '授权开启摄像头扫描，或上传清晰的条形码照片。', '查看识别内容，若为网址请先确认安全性再打开。'],
      faqs: [
        {question: '为何 Safari/Firefox 显示不支持？', answer: '原生 BarcodeDetector 主要在 Android/macOS 版 Chrome 和 Edge 提供。我们绝不伪造扫描结果。'},
        {question: '摄像头画面会上传吗？', answer: '不会，仅在内存分析，关闭或切换标签页立即停止。'},
      ],
      methodNote: '原生 window.BarcodeDetector 特性检测（EAN/Code128/Code39/UPC/QR）。',
    },
    'dday-calculator': {
      name: '倒数日 (D-Day) 计算器',
      shortDesc: '管理多个未来目标日或已过纪念日（D-N / D+N），仅保存在本地浏览器。',
      howToSteps: ['输入事件标题与目标日期。', '实时预览剩余或已过天数。', '最多保存 30 条记录于浏览器 localStorage。'],
      faqs: [
        {question: '记录保存在哪里？', answer: '仅保存在当前设备浏览器的 localStorage 中。'},
        {question: '夏令时会造成一天误差吗？', answer: '不会，按 UTC 零点日历差精确计算。'},
      ],
      methodNote: 'UTC 日历日差（86,400,000 ms/天）+ localStorage 存储。',
    },
    'meeting-time-finder': {
      name: '跨时区会议时间',
      shortDesc: '基于 IANA 时区对比全球城市工作时间，快速找到重叠的会议时段。',
      howToSteps: ['选择参考日期与工作时间段。', '勾选参会城市时区。', '查看高亮显示的全部重叠时段。'],
      faqs: [
        {question: '是否自动处理夏令时？', answer: '是的，按所选日期调用浏览器 IANA 时区库。'},
        {question: '支持比较多个城市吗？', answer: '支持，可同时勾选多个城市查看重叠数。'},
      ],
      methodNote: 'Intl.DateTimeFormat 24 小时 UTC 时隙投影（自动处理 DST）。',
    },
    'time-unit-converter': {
      name: '时间单位换算器',
      shortDesc: '在毫秒、秒、分钟、小时、天、周、平均月和年之间精确互转。',
      howToSteps: ['输入待换算数值。', '选择源单位和目标时间单位。', '查看或复制换算结果。'],
      faqs: [
        {question: '月和年按多少天计算？', answer: '采用平均值：1 年 = 365.25 天，1 个月 = 30.4375 天。'},
        {question: '支持毫秒换算吗？', answer: '支持，全部以国际标准秒（SI）为基准。'},
      ],
      methodNote: '基于 SI 秒的线性换算（1 h = 3,600 s，1 d = 86,400 s）。',
    },
    'power-converter': {
      name: '功率单位换算器',
      shortDesc: '在瓦特(W)、千瓦(kW)、兆瓦(MW)、马力(hp/PS)与 BTU/h 之间快速换算。',
      howToSteps: ['输入功率数值（支持小数）。', '选择源单位与目标单位。', '查看并复制换算结果。'],
      faqs: [
        {question: '机械马力 hp 和公制马力 PS 有何区别？', answer: 'hp ≈ 745.7 W，PS ≈ 735.5 W，工具已分别支持。'},
        {question: '支持空调常用的 BTU/h 吗？', answer: '支持，同时包含 kcal/h。'},
      ],
      methodNote: '以瓦特(W)为基准的标准线性换算。',
    },
  },
  'infokit'
);

const FR_FR_TOOLS = mkCommon(
  'Traitement 100 % local dans votre navigateur. Vos textes, images et fichiers PDF ne sont jamais envoyés vers un serveur.',
  {
    'pdf-watermark': {
      name: 'Filigrane PDF',
      shortDesc: 'Ajoutez un filigrane texte diagonal ou centré sur toutes ou certaines pages PDF en local.',
      howToSteps: ['Sélectionnez un PDF (max. 50 Mo).', 'Saisissez le texte (ASCII) et réglez opacité, taille, angle et plage.', 'Appliquez et téléchargez le PDF mis à jour.'],
      faqs: [
        {question: 'Les PDF sont-ils téléversés ?', answer: 'Non, tout est traité localement avec pdf-lib.'},
        {question: 'Puis-je cibler certaines pages ?', answer: 'Oui, ex. « 1-3, 5 » ou laissez vide pour tout le document.'},
      ],
      methodNote: 'pdf-lib drawText() avec opacité, rotation et plage de pages (Helvetica).',
    },
    'pdf-page-editor': {
      name: 'Éditeur de pages PDF',
      shortDesc: 'Réorganisez, pivotez à 90°, supprimez ou restaurez des pages PDF avec des boutons tactiles confortables.',
      howToSteps: ['Chargez un fichier PDF (max. 50 Mo).', 'Utilisez Monter/Descendre, Pivoter 90° et Supprimer/Restaurer.', 'Téléchargez le PDF reconstruit sans perte vectorielle.'],
      faqs: [
        {question: 'La qualité du texte baisse-t-elle ?', answer: 'Non, le texte vectoriel est copié intact.'},
        {question: 'Puis-je supprimer toutes les pages ?', answer: 'Un PDF doit contenir au moins une page pour être enregistré.'},
      ],
      methodNote: 'pdf-lib copyPages() préservant les flux et métadonnées de rotation.',
    },
    'image-rotate-flip': {
      name: 'Pivoter et retourner une image',
      shortDesc: 'Pivotez JPG, PNG et WebP à 90°/180°/270° ou retournez horizontalement/verticalement.',
      howToSteps: ['Choisissez une ou plusieurs images (25 Mo max./fichier).', 'Réglez angle et retournement.', 'Traitez et téléchargez au format adapté.'],
      faqs: [
        {question: 'La transparence est-elle conservée ?', answer: 'Oui pour PNG et WebP.'},
        {question: 'Quelle est la taille maximale ?', answer: '25 Mo par fichier image.'},
      ],
      methodNote: 'Transformation affine Canvas 2D avec export MIME vérifié.',
    },
    'image-batch-converter': {
      name: 'Convertisseur d’images par lot (ZIP)',
      shortDesc: 'Convertissez plusieurs images en WebP, JPG ou PNG et téléchargez-les en archive ZIP locale.',
      howToSteps: ['Sélectionnez plusieurs images (25 Mo max./fichier).', 'Choisissez format, qualité et largeur max. optionnelle.', 'Suivez la progression puis téléchargez le ZIP.'],
      faqs: [
        {question: 'Le ZIP est-il créé localement ?', answer: 'Oui, archive PKZIP (STORE) avec noms UTF-8 et CRC-32.'},
        {question: 'Que se passe-t-il si une image échoue ?', answer: 'Les autres continuent et les fichiers en échec sont listés.'},
      ],
      methodNote: 'Pipeline Canvas 2D isolé + créateur PKZIP (STORE) sans dépendance.',
    },
    'text-cleaner': {
      name: 'Nettoyeur de texte',
      shortDesc: 'Supprimez espaces multiples, lignes vides, doublons et sauts de ligne en une seule passe.',
      howToSteps: ['Collez votre texte brut.', 'Activez les options de nettoyage.', 'Copiez le texte nettoyé.'],
      faqs: [
        {question: 'L’ordre est-il préservé ?', answer: 'Oui, la première occurrence de chaque ligne est conservée.'},
        {question: 'Peut-on combiner plusieurs règles ?', answer: 'Oui, toutes les options actives s’appliquent dans l’ordre.'},
      ],
      methodNote: 'Normalisation déterministe sans exécution HTML.',
    },
    'text-converter': {
      name: 'Convertisseur de séparateurs',
      shortDesc: 'Convertissez vos listes entre saut de ligne, virgule, point-virgule, tabulation et barre verticale.',
      howToSteps: ['Collez votre liste.', 'Choisissez séparateur source/cible et retrait des guillemets CSV.', 'Copiez le résultat.'],
      faqs: [
        {question: 'Utilisez-vous eval() ?', answer: 'Jamais. Uniquement des opérations sûres sur chaînes.'},
        {question: 'Passer de virgules à lignes ?', answer: 'Source : virgule, cible : saut de ligne.'},
      ],
      methodNote: 'Analyse et jointure sûres des séparateurs.',
    },
    'barcode-generator': {
      name: 'Générateur de codes-barres',
      shortDesc: 'Créez des codes-barres Code 128B et EAN-13 prêts à télécharger en SVG ou PNG.',
      howToSteps: ['Choisissez Code 128B ou EAN-13.', 'Saisissez la valeur et ajustez taille et couleurs.', 'Téléchargez en SVG ou PNG.'],
      faqs: [
        {question: 'La clé EAN-13 est-elle calculée ?', answer: 'Oui : 12 chiffres la calculent, 13 chiffres la vérifient.'},
        {question: 'Adapté à l’impression ?', answer: 'Oui, privilégiez le format vectoriel SVG.'},
      ],
      methodNote: 'Encodeurs TypeScript Code 128B et EAN-13 (SVG/Canvas PNG).',
    },
    'barcode-scanner': {
      name: 'Scanner de codes-barres',
      shortDesc: 'Lisez des codes-barres 1D/2D par caméra ou image sur les navigateurs compatibles BarcodeDetector.',
      howToSteps: ['Vérifiez la compatibilité affichée en haut.', 'Autorisez la caméra ou importez une photo nette.', 'Contrôlez tout lien avant de l’ouvrir.'],
      faqs: [
        {question: 'Pourquoi Safari/Firefox affiche-t-il non pris en charge ?', answer: 'L’API native BarcodeDetector est surtout disponible sous Chromium (Android/macOS).' },
        {question: 'La vidéo est-elle enregistrée ?', answer: 'Non, le flux reste en mémoire et s’arrête immédiatement.'},
      ],
      methodNote: 'Détection native window.BarcodeDetector (EAN, Code 128/39, UPC, QR).',
    },
    'dday-calculator': {
      name: 'Compteur J- / J+',
      shortDesc: 'Suivez plusieurs comptes à rebours et jours écoulés (D-N / D+N) enregistrés dans votre navigateur.',
      howToSteps: ['Saisissez un titre et une date cible.', 'Consultez l’aperçu immédiat.', 'Enregistrez jusqu’à 30 événements en local.'],
      faqs: [
        {question: 'Où sont stockées mes dates ?', answer: 'Uniquement dans le localStorage de votre navigateur.'},
        {question: 'L’heure d’été crée-t-elle un décalage ?', answer: 'Non, le calcul utilise minuit UTC.'},
      ],
      methodNote: 'Différence de dates calendaires UTC (86 400 000 ms/jour) + localStorage.',
    },
    'meeting-time-finder': {
      name: 'Trouver un horaire de réunion',
      shortDesc: 'Comparez les horaires de travail selon les fuseaux IANA pour repérer les créneaux communs.',
      howToSteps: ['Choisissez date et plage horaire de travail.', 'Activez les villes concernées.', 'Repérez les lignes vertes de chevauchement complet.'],
      faqs: [
        {question: 'L’heure d’été est-elle gérée ?', answer: 'Oui, automatiquement via la base IANA.'},
        {question: 'Plus de deux villes ?', answer: 'Oui, sélectionnez autant de villes que souhaité.'},
      ],
      methodNote: 'Intl.DateTimeFormat sur 24 créneaux UTC (gestion DST).',
    },
    'time-unit-converter': {
      name: 'Convertisseur d’unités de temps',
      shortDesc: 'Convertissez millisecondes, secondes, minutes, heures, jours, semaines, mois et années.',
      howToSteps: ['Saisissez une valeur.', 'Choisissez les unités source et cible.', 'Copiez le résultat exact.'],
      faqs: [
        {question: 'Durée retenue pour mois et année ?', answer: 'Moyennes standard : 1 an = 365,25 j, 1 mois = 30,4375 j.'},
        {question: 'Millisecondes incluses ?', answer: 'Oui, ancrées sur la seconde SI.'},
      ],
      methodNote: 'Conversion linéaire via la seconde SI (1 h = 3 600 s).',
    },
    'power-converter': {
      name: 'Convertisseur de puissance',
      shortDesc: 'Convertissez watts (W), kW, MW, chevaux (hp/PS) et BTU/h instantanément.',
      howToSteps: ['Entrez la puissance.', 'Sélectionnez les unités.', 'Consultez et copiez le résultat.'],
      faqs: [
        {question: 'Différence entre hp et PS ?', answer: 'hp mécanique ≈ 745,7 W ; PS métrique ≈ 735,5 W.'},
        {question: 'BTU/h est-il inclus ?', answer: 'Oui, ainsi que kcal/h.'},
      ],
      methodNote: 'Conversion linéaire ancrée en watts (W).',
    },
  },
  'infokit'
);

const PT_BR_TOOLS = mkCommon(
  'Processamento 100% local no navegador. Seus textos, imagens e arquivos PDF nunca são enviados a servidores.',
  {
    'pdf-watermark': {
      name: 'Marca d’água em PDF',
      shortDesc: 'Aplique marcas d’água de texto diagonais ou centralizadas em todas ou algumas páginas localmente.',
      howToSteps: ['Selecione um PDF (máx. 50 MB).', 'Informe o texto (ASCII), opacidade, tamanho, ângulo e páginas.', 'Aplique e baixe o PDF atualizado.'],
      faqs: [
        {question: 'O PDF é enviado para a nuvem?', answer: 'Não. Tudo ocorre na memória do navegador via pdf-lib.'},
        {question: 'Posso marcar apenas algumas páginas?', answer: 'Sim, use intervalos como "1-3, 5" ou deixe em branco.'},
      ],
      methodNote: 'pdf-lib drawText() com opacidade, rotação e intervalo de páginas.',
    },
    'pdf-page-editor': {
      name: 'Editor de páginas PDF',
      shortDesc: 'Reordene, gire 90°, exclua ou restaure páginas PDF com controles fáceis para toque.',
      howToSteps: ['Abra um PDF (máx. 50 MB).', 'Use Subir/Descer, Girar 90° e Excluir/Restaurar.', 'Baixe o PDF reorganizado sem perda de qualidade.'],
      faqs: [
        {question: 'A nitidez do texto cai?', answer: 'Não, o conteúdo vetorial é copiado intacto.'},
        {question: 'Posso excluir todas as páginas?', answer: 'É necessário manter ao menos uma página.'},
      ],
      methodNote: 'pdf-lib copyPages() preservando vetores e rotação.',
    },
    'image-rotate-flip': {
      name: 'Girar e espelhar imagem',
      shortDesc: 'Gire imagens JPG, PNG e WebP em 90°/180°/270° ou espelhe na horizontal e vertical.',
      howToSteps: ['Selecione uma ou mais imagens (máx. 25 MB cada).', 'Escolha ângulo e espelhamento.', 'Processe e baixe no formato correspondente.'],
      faqs: [
        {question: 'Mantém transparência?', answer: 'Sim, em PNG e WebP.'},
        {question: 'Limite por arquivo?', answer: 'Até 25 MB por imagem.'},
      ],
      methodNote: 'Transformação Canvas 2D com exportação MIME verificada.',
    },
    'image-batch-converter': {
      name: 'Conversor em lote (ZIP)',
      shortDesc: 'Converta várias imagens para WebP, JPG ou PNG de uma vez e baixe tudo em um arquivo ZIP.',
      howToSteps: ['Escolha várias imagens (máx. 25 MB cada).', 'Defina formato, qualidade e largura máxima.', 'Acompanhe o progresso e baixe o ZIP.'],
      faqs: [
        {question: 'O ZIP é gerado localmente?', answer: 'Sim, PKZIP (STORE) com UTF-8 e CRC-32.'},
        {question: 'Se uma imagem falhar?', answer: 'As demais continuam e o erro é listado separadamente.'},
      ],
      methodNote: 'Conversão Canvas 2D isolada + PKZIP (STORE) sem dependências.',
    },
    'text-cleaner': {
      name: 'Limpador de texto',
      shortDesc: 'Remova espaços extras, linhas vazias, duplicatas e quebras de linha de uma só vez.',
      howToSteps: ['Cole o texto bruto.', 'Marque as opções desejadas.', 'Copie o resultado limpo.'],
      faqs: [
        {question: 'Mantém a ordem original?', answer: 'Sim, preserva a primeira ocorrência de cada linha.'},
        {question: 'Posso combinar opções?', answer: 'Sim, todas as regras ativas são aplicadas em sequência.'},
      ],
      methodNote: 'Normalização determinística sem execução de HTML.',
    },
    'text-converter': {
      name: 'Conversor de delimitadores',
      shortDesc: 'Converta listas entre quebras de linha, vírgula, ponto e vírgula, tabulação e pipe (|).',
      howToSteps: ['Cole a lista.', 'Escolha separador de entrada/saída e limpeza CSV.', 'Copie o resultado.'],
      faqs: [
        {question: 'Usa eval()?', answer: 'Nunca. Apenas manipulação segura de strings.'},
        {question: 'Converter vírgulas em linhas?', answer: 'Entrada: vírgula; saída: quebra de linha.'},
      ],
      methodNote: 'Separação e junção seguras de texto.',
    },
    'barcode-generator': {
      name: 'Gerador de código de barras',
      shortDesc: 'Crie códigos Code 128B e EAN-13 nítidos para download em SVG ou PNG.',
      howToSteps: ['Selecione Code 128B ou EAN-13.', 'Digite o valor e ajuste dimensões e cores.', 'Baixe em SVG ou PNG.'],
      faqs: [
        {question: 'Calcula o dígito EAN-13?', answer: 'Sim: 12 dígitos calculam e 13 dígitos validam.'},
        {question: 'Serve para impressão?', answer: 'Sim, prefira o arquivo vetorial SVG.'},
      ],
      methodNote: 'Codificadores TypeScript Code 128B e EAN-13 (SVG/PNG).',
    },
    'barcode-scanner': {
      name: 'Leitor de código de barras',
      shortDesc: 'Leia códigos 1D/2D pela câmera ou imagem onde o navegador oferece BarcodeDetector.',
      howToSteps: ['Confira o suporte do navegador acima.', 'Ative a câmera ou envie uma imagem nítida.', 'Verifique qualquer link antes de abrir.'],
      faqs: [
        {question: 'Por que Safari/Firefox avisa não suportado?', answer: 'A API nativa BarcodeDetector é suportada principalmente no Chrome/Edge.'},
        {question: 'A câmera envia vídeo?', answer: 'Não. Os quadros ficam só na memória.'},
      ],
      methodNote: 'Detecção nativa window.BarcodeDetector.',
    },
    'dday-calculator': {
      name: 'Contador D-Day',
      shortDesc: 'Acompanhe contagens regressivas e dias decorridos (D-N / D+N) salvos só no navegador.',
      howToSteps: ['Informe título e data alvo.', 'Veja a prévia instantânea.', 'Salve até 30 eventos no localStorage.'],
      faqs: [
        {question: 'Onde ficam salvos?', answer: 'Apenas no localStorage deste navegador.'},
        {question: 'Horário de verão causa erro?', answer: 'Não, usa meia-noite UTC.'},
      ],
      methodNote: 'Diferença UTC entre datas (86.400.000 ms/dia).',
    },
    'meeting-time-finder': {
      name: 'Horário ideal de reunião',
      shortDesc: 'Compare fusos horários IANA para encontrar janelas de reunião em comum.',
      howToSteps: ['Escolha data e expediente.', 'Ative as cidades.', 'Veja as faixas verdes em comum.'],
      faqs: [
        {question: 'Trata horário de verão?', answer: 'Sim, automaticamente via IANA.'},
        {question: 'Mais de duas cidades?', answer: 'Sim, selecione quantas desejar.'},
      ],
      methodNote: 'Projeção UTC de 24h com Intl.DateTimeFormat.',
    },
    'time-unit-converter': {
      name: 'Conversor de tempo',
      shortDesc: 'Converta milissegundos, segundos, minutos, horas, dias, semanas, meses e anos.',
      howToSteps: ['Digite o valor.', 'Selecione unidades de origem e destino.', 'Copie o resultado.'],
      faqs: [
        {question: 'Qual duração de mês e ano?', answer: 'Médias: 1 ano = 365,25 dias e 1 mês = 30,4375 dias.'},
        {question: 'Inclui milissegundos?', answer: 'Sim, ancorado em segundos SI.'},
      ],
      methodNote: 'Conversão linear baseada em segundos SI.',
    },
    'power-converter': {
      name: 'Conversor de potência',
      shortDesc: 'Converta watts (W), kW, MW, cavalos (hp/PS) e BTU/h instantaneamente.',
      howToSteps: ['Informe a potência.', 'Escolha as unidades.', 'Copie o valor convertido.'],
      faqs: [
        {question: 'Diferença entre hp e PS?', answer: 'hp mecânico ≈ 745,7 W; PS métrico ≈ 735,5 W.'},
        {question: 'Suporta BTU/h?', answer: 'Sim, além de kcal/h.'},
      ],
      methodNote: 'Conversão linear ancorada em watts (W).',
    },
  },
  'infokit'
);

const ES_ES_TOOLS = mkCommon(
  'Procesamiento 100 % local en tu navegador. Tus textos, imágenes y archivos PDF nunca se envían a servidores.',
  {
    'pdf-watermark': {
      name: 'Marca de agua PDF',
      shortDesc: 'Añade marcas de agua de texto diagonales o centradas a todas o algunas páginas en local.',
      howToSteps: ['Selecciona un PDF (máx. 50 MB).', 'Escribe el texto (ASCII) y ajusta opacidad, tamaño, ángulo y rango.', 'Aplica y descarga el PDF actualizado.'],
      faqs: [
        {question: '¿Se suben los PDF?', answer: 'No, todo ocurre en la memoria del navegador con pdf-lib.'},
        {question: '¿Solo ciertas páginas?', answer: 'Sí, indica rangos como "1-3, 5" o deja vacío.'},
      ],
      methodNote: 'pdf-lib drawText() con opacidad, rotación y rango de páginas.',
    },
    'pdf-page-editor': {
      name: 'Editor de páginas PDF',
      shortDesc: 'Reordena, gira 90°, elimina o restaura páginas PDF con controles cómodos para móvil.',
      howToSteps: ['Carga un PDF (máx. 50 MB).', 'Usa Subir/Bajar, Girar 90° y Eliminar/Restaurar.', 'Descarga el PDF reconstruido sin pérdida vectorial.'],
      faqs: [
        {question: '¿Se pierde nitidez?', answer: 'No, el texto vectorial se copia intacto.'},
        {question: '¿Puedo borrar todas las páginas?', answer: 'Un PDF requiere al menos una página.'},
      ],
      methodNote: 'pdf-lib copyPages() conservando flujos y metadatos de rotación.',
    },
    'image-rotate-flip': {
      name: 'Girar y voltear imagen',
      shortDesc: 'Gira JPG, PNG y WebP 90°/180°/270° o voltéalas horizontal y verticalmente.',
      howToSteps: ['Elige una o varias imágenes (máx. 25 MB c/u).', 'Configura rotación y volteo.', 'Procesa y descarga en el formato correspondiente.'],
      faqs: [
        {question: '¿Conserva transparencia?', answer: 'Sí, en PNG y WebP.'},
        {question: '¿Tamaño máximo?', answer: '25 MB por imagen.'},
      ],
      methodNote: 'Transformación Canvas 2D con exportación MIME verificada.',
    },
    'image-batch-converter': {
      name: 'Conversor por lotes (ZIP)',
      shortDesc: 'Convierte varias imágenes a WebP, JPG o PNG a la vez y descárgalas en un ZIP local.',
      howToSteps: ['Selecciona varias imágenes (máx. 25 MB c/u).', 'Elige formato, calidad y ancho máximo.', 'Revisa el progreso y descarga el ZIP.'],
      faqs: [
        {question: '¿El ZIP se crea en local?', answer: 'Sí, PKZIP (STORE) con UTF-8 y CRC-32.'},
        {question: '¿Qué pasa si falla un archivo?', answer: 'Los demás continúan y se informa del archivo fallido.'},
      ],
      methodNote: 'Canal Canvas 2D aislado + PKZIP (STORE) sin dependencias.',
    },
    'text-cleaner': {
      name: 'Limpiador de texto',
      shortDesc: 'Elimina espacios sobrantes, líneas vacías, duplicados y saltos de línea en un solo paso.',
      howToSteps: ['Pega el texto sin formato.', 'Activa las opciones deseadas.', 'Copia el resultado limpio.'],
      faqs: [
        {question: '¿Mantiene el orden original?', answer: 'Sí, se conserva la primera aparición de cada línea.'},
        {question: '¿Se pueden combinar reglas?', answer: 'Sí, se aplican en orden determinista.'},
      ],
      methodNote: 'Normalización determinista sin ejecución HTML.',
    },
    'text-converter': {
      name: 'Conversor de delimitadores',
      shortDesc: 'Convierte listas entre saltos de línea, comas, punto y coma, tabuladores y barras (|).',
      howToSteps: ['Pega tu lista.', 'Selecciona delimitador de entrada/salida y limpieza CSV.', 'Copia el resultado.'],
      faqs: [
        {question: '¿Usa eval()?', answer: 'Nunca. Solo división y unión segura de texto.'},
        {question: '¿Comas a líneas?', answer: 'Entrada: coma; salida: salto de línea.'},
      ],
      methodNote: 'Análisis y unión seguros de delimitadores.',
    },
    'barcode-generator': {
      name: 'Generador de códigos de barras',
      shortDesc: 'Genera códigos Code 128B y EAN-13 nítidos listos para descargar en SVG o PNG.',
      howToSteps: ['Elige Code 128B o EAN-13.', 'Introduce el código y ajusta tamaño y colores.', 'Descarga en SVG o PNG.'],
      faqs: [
        {question: '¿Calcula el dígito de control EAN-13?', answer: 'Sí: 12 dígitos lo calculan y 13 lo validan.'},
        {question: '¿Apto para imprimir?', answer: 'Sí, usa SVG vectorial.'},
      ],
      methodNote: 'Codificadores TypeScript Code 128B y EAN-13 (SVG/PNG).',
    },
    'barcode-scanner': {
      name: 'Escáner de códigos de barras',
      shortDesc: 'Escanea códigos 1D/2D desde cámara o imagen cuando el navegador ofrece BarcodeDetector.',
      howToSteps: ['Comprueba el soporte del navegador arriba.', 'Autoriza la cámara o sube una imagen nítida.', 'Verifica cualquier URL antes de abrirla.'],
      faqs: [
        {question: '¿Por qué Safari/Firefox indica no compatible?', answer: 'La API nativa BarcodeDetector está disponible principalmente en Chrome/Edge.'},
        {question: '¿Se envía vídeo?', answer: 'No, todo ocurre en memoria y se detiene al salir.'},
      ],
      methodNote: 'Detección nativa window.BarcodeDetector.',
    },
    'dday-calculator': {
      name: 'Contador D-Day',
      shortDesc: 'Gestiona múltiples cuentas atrás y días transcurridos (D-N / D+N) guardados en tu navegador.',
      howToSteps: ['Escribe un título y elige una fecha.', 'Consulta la vista previa al instante.', 'Guarda hasta 30 eventos en localStorage.'],
      faqs: [
        {question: '¿Dónde se guardan?', answer: 'Solo en el localStorage de este navegador.'},
        {question: '¿Afecta el cambio de hora?', answer: 'No, se calcula con medianoche UTC.'},
      ],
      methodNote: 'Diferencia UTC entre fechas (86.400.000 ms/día).',
    },
    'meeting-time-finder': {
      name: 'Buscador de hora de reunión',
      shortDesc: 'Compara horarios laborales según zonas horarias IANA para detectar franjas coincidentes.',
      howToSteps: ['Elige fecha y horario laboral.', 'Activa las ciudades participantes.', 'Revisa las franjas verdes coincidentes.'],
      faqs: [
        {question: '¿Incluye horario de verano?', answer: 'Sí, automáticamente con IANA.'},
        {question: '¿Más de dos ciudades?', answer: 'Sí, añade todas las necesarias.'},
      ],
      methodNote: 'Proyección UTC de 24 h con Intl.DateTimeFormat.',
    },
    'time-unit-converter': {
      name: 'Conversor de tiempo',
      shortDesc: 'Convierte milisegundos, segundos, minutos, horas, días, semanas, meses y años.',
      howToSteps: ['Introduce el valor.', 'Elige unidades de origen y destino.', 'Copia el resultado.'],
      faqs: [
        {question: '¿Qué duración tienen mes y año?', answer: 'Promedios: 1 año = 365,25 días y 1 mes = 30,4375 días.'},
        {question: '¿Incluye milisegundos?', answer: 'Sí, con base en segundos SI.'},
      ],
      methodNote: 'Conversión lineal anclada en segundos SI.',
    },
    'power-converter': {
      name: 'Conversor de potencia',
      shortDesc: 'Convierte vatios (W), kW, MW, caballos (hp/PS) y BTU/h al instante.',
      howToSteps: ['Introduce la potencia.', 'Selecciona unidades.', 'Copia el resultado.'],
      faqs: [
        {question: '¿Diferencia entre hp y PS?', answer: 'hp mecánico ≈ 745,7 W; PS métrico ≈ 735,5 W.'},
        {question: '¿Soporta BTU/h?', answer: 'Sí, además de kcal/h.'},
      ],
      methodNote: 'Conversión lineal anclada en vatios (W).',
    },
  },
  'infokit'
);

export const STAGE4_TOOL_LOCALIZATIONS: Record<
  GlobalLocaleCode,
  Record<Stage4ToolSlug, Stage4ToolDetailLocale>
> = {
  'en-US': EN_US_TOOLS,
  'en-GB': EN_GB_TOOLS,
  'en-CA': EN_GB_TOOLS,
  'en-AU': EN_GB_TOOLS,
  'en-IN': EN_GB_TOOLS,
  'ko-KR': KO_KR_TOOLS,
  'de-DE': DE_DE_TOOLS,
  'ja-JP': JA_JP_TOOLS,
  'zh-CN': ZH_CN_TOOLS,
  'fr-FR': FR_FR_TOOLS,
  'fr-CA': FR_FR_TOOLS,
  'pt-BR': PT_BR_TOOLS,
  'es-ES': ES_ES_TOOLS,
};

const EN_STAGE4_UI: Stage4UiStrings = {
  methodNotesTitle: 'Method & Notes',
  inputGuideLabel: 'Input',
  resultGuideLabel: 'Result',
  fileLimitPdf: 'Maximum PDF file size: 50 MB',
  fileLimitImage: 'Maximum image size: 25 MB per file (JPG, PNG, WebP)',
  unsupportedBarcodeTitle: 'Browser support notice:',
  unsupportedBarcodeBody:
    'Your current browser does not provide the native BarcodeDetector API (typically available in Chrome/Edge on Android and macOS). For QR codes, use our cross-browser QR Code Scanner.',
  cameraPermissionDenied: 'Camera permission was denied. Allow access in browser settings or upload an image instead.',
  cameraNotFound: 'No camera device was detected. You can upload an image file instead.',
  cameraPermissionNotice:
    'Frames are scanned strictly inside your browser via the native BarcodeDetector API and are never uploaded.',
  safeUrlWarning: 'Detected a web link. Verify the destination domain before opening it.',
  batchProgressLabel: (done, total, fileName) => `Processing ${done} / ${total}: ${fileName}`,
  batchFailedHeading: (count) => `${count} file(s) could not be processed`,
  allPagesDeletedWarning: 'At least one page must remain kept before saving the PDF.',
};

const STAGE4_UI_BY_LOCALE: Record<GlobalLocaleCode, Stage4UiStrings> = {
  'en-US': EN_STAGE4_UI,
  'en-GB': EN_STAGE4_UI,
  'en-CA': EN_STAGE4_UI,
  'en-AU': EN_STAGE4_UI,
  'en-IN': EN_STAGE4_UI,
  'ko-KR': {
    methodNotesTitle: '처리 방식 및 주의사항',
    inputGuideLabel: '입력',
    resultGuideLabel: '결과',
    fileLimitPdf: 'PDF 최대 파일 크기: 50MB',
    fileLimitImage: '이미지 파일당 최대 25MB (JPG, PNG, WebP)',
    unsupportedBarcodeTitle: '브라우저 지원 안내:',
    unsupportedBarcodeBody:
      '현재 브라우저는 네이티브 BarcodeDetector API를 지원하지 않습니다(주로 Android/macOS Chrome·Edge 지원). QR코드는 모든 브라우저에서 동작하는 QR코드 스캐너를 이용해 주세요.',
    cameraPermissionDenied: '카메라 권한이 거부되었습니다. 브라우저 설정에서 허용하거나 이미지 업로드 방식을 이용해 주세요.',
    cameraNotFound: '사용 가능한 카메라 장치를 찾지 못했습니다. 이미지 업로드로 스캔해 주세요.',
    cameraPermissionNotice:
      '카메라 영상은 네이티브 BarcodeDetector API를 통해 브라우저 내부에서만 분석되며 외부로 전송되지 않습니다.',
    safeUrlWarning: '웹 링크가 감지되었습니다. 이동하기 전 주소(도메인)의 안전성을 확인해 주세요.',
    batchProgressLabel: (done, total, fileName) => `처리 중 ${done} / ${total}: ${fileName}`,
    batchFailedHeading: (count) => `변환 실패 파일 ${count}건`,
    allPagesDeletedWarning: 'PDF 저장을 위해 최소 1개 페이지를 복원해 남겨야 합니다.',
  },
  'de-DE': {
    ...EN_STAGE4_UI,
    methodNotesTitle: 'Methode & Hinweise',
    fileLimitPdf: 'Maximale PDF-Größe: 50 MB',
    fileLimitImage: 'Max. Bildgröße: 25 MB pro Datei (JPG, PNG, WebP)',
    unsupportedBarcodeTitle: 'Browser-Hinweis:',
    unsupportedBarcodeBody:
      'Ihr Browser bietet keine native BarcodeDetector-API (primär Chrome/Edge auf Android & macOS). Für QR-Codes nutzen Sie bitte unseren QR-Code-Scanner.',
    cameraPermissionDenied: 'Kamerazugriff verweigert. Bitte erlauben oder ein Bild hochladen.',
    cameraNotFound: 'Keine Kamera gefunden. Laden Sie stattdessen ein Bild hoch.',
    cameraPermissionNotice: 'Frames werden lokal über BarcodeDetector analysiert und nie hochgeladen.',
    safeUrlWarning: 'Weblink erkannt. Bitte prüfen Sie die Zieladresse vor dem Öffnen.',
    batchProgressLabel: (done, total, fileName) => `Verarbeite ${done} / ${total}: ${fileName}`,
    batchFailedHeading: (count) => `${count} Datei(en) fehlgeschlagen`,
    allPagesDeletedWarning: 'Mindestens eine Seite muss erhalten bleiben.',
  },
  'ja-JP': {
    ...EN_STAGE4_UI,
    methodNotesTitle: '処理方式・注意事項',
    fileLimitPdf: 'PDF最大サイズ：50MB',
    fileLimitImage: '画像最大サイズ：各25MB（JPG・PNG・WebP）',
    unsupportedBarcodeTitle: 'ブラウザ対応のお知らせ：',
    unsupportedBarcodeBody:
      'このブラウザはBarcodeDetector APIに非対応です（主にAndroid/macOS版Chrome・Edge対応）。QRコードにはクロスブラウザ対応のQRスキャナーをご利用ください。',
    cameraPermissionDenied: 'カメラ権限が拒否されました。設定で許可するか画像をアップロードしてください。',
    cameraNotFound: 'カメラが見つかりません。画像アップロードをご利用ください。',
    cameraPermissionNotice: '映像はブラウザ内のみで解析され、外部へ送信されません。',
    safeUrlWarning: 'URLが検出されました。開く前にドメインの安全性を確認してください。',
    batchProgressLabel: (done, total, fileName) => `処理中 ${done} / ${total}：${fileName}`,
    batchFailedHeading: (count) => `処理できなかったファイル：${count}件`,
    allPagesDeletedWarning: '保存するには最低1ページを残す必要があります。',
  },
  'zh-CN': {
    ...EN_STAGE4_UI,
    methodNotesTitle: '处理方式与说明',
    fileLimitPdf: 'PDF 最大大小：50 MB',
    fileLimitImage: '单张图片最大：25 MB（JPG、PNG、WebP）',
    unsupportedBarcodeTitle: '浏览器支持说明：',
    unsupportedBarcodeBody:
      '当前浏览器不提供原生 BarcodeDetector API（主要见于 Android/macOS 版 Chrome 与 Edge）。二维码请使用跨浏览器二维码扫描器。',
    cameraPermissionDenied: '摄像头权限被拒绝，请在设置中允许或改用图片上传。',
    cameraNotFound: '未检测到摄像头设备，请改用图片上传。',
    cameraPermissionNotice: '画面仅在浏览器本地分析，绝不上传。',
    safeUrlWarning: '检测到网址链接，打开前请确认域名安全性。',
    batchProgressLabel: (done, total, fileName) => `正在处理 ${done} / ${total}：${fileName}`,
    batchFailedHeading: (count) => `${count} 个文件处理失败`,
    allPagesDeletedWarning: '保存 PDF 前至少需保留 1 个页面。',
  },
  'fr-FR': {
    ...EN_STAGE4_UI,
    methodNotesTitle: 'Méthode et notes',
    fileLimitPdf: 'Taille PDF maximale : 50 Mo',
    fileLimitImage: 'Taille max. : 25 Mo par image (JPG, PNG, WebP)',
    unsupportedBarcodeTitle: 'Compatibilité navigateur :',
    unsupportedBarcodeBody:
      'Votre navigateur ne propose pas l’API native BarcodeDetector (Chrome/Edge sur Android et macOS). Pour les QR codes, utilisez notre scanner QR.',
    cameraPermissionDenied: 'Accès caméra refusé. Autorisez-le ou importez une image.',
    cameraNotFound: 'Aucune caméra détectée. Importez une image à la place.',
    cameraPermissionNotice: 'Les images caméra restent locales et ne sont jamais envoyées.',
    safeUrlWarning: 'Lien web détecté. Vérifiez le domaine avant de l’ouvrir.',
    batchProgressLabel: (done, total, fileName) => `Traitement ${done} / ${total} : ${fileName}`,
    batchFailedHeading: (count) => `${count} fichier(s) en échec`,
    allPagesDeletedWarning: 'Conservez au moins une page avant d’enregistrer.',
  },
  'fr-CA': {
    ...EN_STAGE4_UI,
    methodNotesTitle: 'Méthode et notes',
    fileLimitPdf: 'Taille PDF maximale : 50 Mo',
    fileLimitImage: 'Taille max. : 25 Mo par image (JPG, PNG, WebP)',
    unsupportedBarcodeTitle: 'Compatibilité du navigateur :',
    unsupportedBarcodeBody:
      'Votre navigateur ne propose pas l’API native BarcodeDetector (Chrome/Edge sur Android et macOS). Pour les codes QR, utilisez notre lecteur QR.',
    cameraPermissionDenied: 'Accès caméra refusé. Autorisez-le ou importez une image.',
    cameraNotFound: 'Aucune caméra détectée. Importez une image à la place.',
    cameraPermissionNotice: 'Les images caméra restent locales et ne sont jamais téléversées.',
    safeUrlWarning: 'Lien web détecté. Vérifiez le domaine avant de l’ouvrir.',
    batchProgressLabel: (done, total, fileName) => `Traitement ${done} / ${total} : ${fileName}`,
    batchFailedHeading: (count) => `${count} fichier(s) en échec`,
    allPagesDeletedWarning: 'Conservez au moins une page avant d’enregistrer.',
  },
  'pt-BR': {
    ...EN_STAGE4_UI,
    methodNotesTitle: 'Método e observações',
    fileLimitPdf: 'Tamanho máximo do PDF: 50 MB',
    fileLimitImage: 'Tamanho máx.: 25 MB por imagem (JPG, PNG, WebP)',
    unsupportedBarcodeTitle: 'Aviso de suporte:',
    unsupportedBarcodeBody:
      'Este navegador não possui a API nativa BarcodeDetector (comum no Chrome/Edge). Para códigos QR, use nosso leitor de QR Code.',
    cameraPermissionDenied: 'Permissão de câmera negada. Libere nas configurações ou envie uma imagem.',
    cameraNotFound: 'Nenhuma câmera encontrada. Envie uma imagem.',
    cameraPermissionNotice: 'Os quadros ficam apenas no navegador e nunca são enviados.',
    safeUrlWarning: 'Link detectado. Verifique o domínio antes de abrir.',
    batchProgressLabel: (done, total, fileName) => `Processando ${done} / ${total}: ${fileName}`,
    batchFailedHeading: (count) => `${count} arquivo(s) com falha`,
    allPagesDeletedWarning: 'Mantenha pelo menos uma página antes de salvar.',
  },
  'es-ES': {
    ...EN_STAGE4_UI,
    methodNotesTitle: 'Método y notas',
    fileLimitPdf: 'Tamaño máximo de PDF: 50 MB',
    fileLimitImage: 'Tamaño máx.: 25 MB por imagen (JPG, PNG, WebP)',
    unsupportedBarcodeTitle: 'Aviso de compatibilidad:',
    unsupportedBarcodeBody:
      'Tu navegador no dispone de la API nativa BarcodeDetector (habitual en Chrome/Edge). Para códigos QR, usa nuestro escáner QR.',
    cameraPermissionDenied: 'Permiso de cámara denegado. Actívalo o sube una imagen.',
    cameraNotFound: 'No se detectó cámara. Sube una imagen en su lugar.',
    cameraPermissionNotice: 'Los fotogramas se procesan solo en local y nunca se suben.',
    safeUrlWarning: 'Enlace detectado. Comprueba el dominio antes de abrirlo.',
    batchProgressLabel: (done, total, fileName) => `Procesando ${done} / ${total}: ${fileName}`,
    batchFailedHeading: (count) => `${count} archivo(s) con error`,
    allPagesDeletedWarning: 'Conserva al menos una página antes de guardar.',
  },
};

export function isStage4ToolSlug(slug: string): slug is Stage4ToolSlug {
  return (STAGE4_TOOL_SLUGS as readonly string[]).includes(slug);
}

export function getStage4ToolLocalization(
  slug: string,
  locale: GlobalLocaleCode
): Stage4ToolDetailLocale | null {
  if (!isStage4ToolSlug(slug)) return null;
  return STAGE4_TOOL_LOCALIZATIONS[locale]?.[slug] ?? EN_US_TOOLS[slug];
}

export function getStage4UiStrings(locale: GlobalLocaleCode): Stage4UiStrings {
  return STAGE4_UI_BY_LOCALE[locale] ?? EN_STAGE4_UI;
}
