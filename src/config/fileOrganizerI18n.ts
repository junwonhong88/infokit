import type {GlobalLocaleCode} from './globalCountries';
import type {FolderRuleMode, OrganizerFileCategory} from '../utils/fileOrganizerEngine';
import {DE_DE_BODY, JA_JP_BODY, ZH_CN_BODY} from './fileOrganizerI18nNonEnA';
import {ES_ES_BODY, FR_CA_BODY, FR_FR_BODY, PT_BR_BODY} from './fileOrganizerI18nNonEnB';

export interface OrganizerLocalePack {
  localeLabel: string;
  page: {
    brandHome: string;
    studioHub: string;
    studioSubtitle: string;
    title: string;
    tagline: string;
    supportedFormatsLabel: string;
    supportedFormatsValue: string;
    limitsLabel: string;
    limitsValue: (maxFiles: number, maxSingle: string, maxZip: string) => string;
    languageLabel: string;
    howToTitle: string;
    howToSteps: string[];
    useCasesTitle: string;
    useCases: string[];
    limitationsTitle: string;
    limitations: string[];
    privacyNote: string;
    faqTitle: string;
    faqs: Array<{q: string; a: string}>;
    relatedTitle: string;
    viewAll: string;
  };
  privacyBanner: string;
  dropzone: {
    title: string;
    hint: (maxFiles: number, maxSingle: string, maxZip: string) => string;
    pickFiles: string;
    pickFolder: string;
    folderUnsupported: string;
    clearAll: string;
  };
  kpi: {
    total: string;
    supported: string;
    excluded: string;
    zipIncluded: string;
    zipBytes: string;
  };
  tabs: {
    files: string;
    rules: string;
    duplicates: string;
    zip: string;
    report: string;
  };
  categoryLabels: Record<OrganizerFileCategory, string>;
  statusLabels: {
    ready: string;
    unsupported: string;
    empty: string;
    oversize: (limit: string) => string;
    hashed: string;
    hashError: string;
  };
  filesTab: {
    dateLimitationNote: string;
    emptyTitle: string;
    emptyDesc: string;
    filters: {
      all: string;
      supported: string;
      pdf: string;
      image: string;
      data: string;
      unsupported: string;
    };
    nextRules: string;
    columns: {
      include: string;
      name: string;
      category: string;
      size: string;
      modifiedDate: string;
      nameDate: string;
      status: string;
      actions: string;
    };
    previewBtn: string;
    removeAria: (name: string) => string;
    includeAria: (name: string) => string;
    noFilterMatch: string;
    excludedTitle: (count: number) => string;
    moreItems: (count: number) => string;
    preview: {
      heading: string;
      modifiedPrefix: string;
      closeAria: string;
      loading: string;
      error: string;
      pdfPageNote: (pages: number) => string;
      encodingLabel: string;
      truncatedNote: string;
      sheetSummary: (kind: string, sheet: string, count: number, encoding: string) => string;
      tableTruncated: string;
      unsupportedNote: string;
      emptyNote: string;
      pdfSkip30Mb: string;
      pdfFailNote: string;
      xlsxSkip15Mb: string;
      genericSkip: string;
    };
  };
  rulesTab: {
    folderSectionTitle: string;
    rootFolderLabel: string;
    rules: Record<FolderRuleMode, {label: string; desc: string}>;
    customCategories: Array<{key: Exclude<OrganizerFileCategory, 'unsupported'>; label: string}>;
    dateSourceLabel: string;
    dateSources: {
      'filename-then-modified': string;
      modified: string;
      manual: string;
    };
    manualDateLabel: string;
    renameSectionTitle: string;
    preserveExtension: string;
    useCommonName: string;
    commonNamePlaceholder: string;
    prefixLabel: string;
    prefixPlaceholder: string;
    suffixLabel: string;
    suffixPlaceholder: string;
    findLabel: string;
    findPlaceholder: string;
    replaceLabel: string;
    replacePlaceholder: string;
    dateFormatLabel: string;
    dateFormatNone: string;
    separatorLabel: string;
    collisionLabel: string;
    collisionAuto: string;
    collisionWarn: string;
    useNumbering: string;
    startNumberLabel: string;
    padDigitsLabel: string;
    numberPosLabel: string;
    numberPosEnd: string;
    numberPosStart: string;
    collisionWarnBanner: (count: number) => string;
    collisionResolvedBanner: (count: number) => string;
    previewHeading: (count: number) => string;
    nextDuplicates: string;
    emptyPreview: string;
    colOriginal: string;
    colTarget: string;
    colState: string;
    stateResolved: string;
    stateCollision: string;
    stateIncluded: string;
    stateExcluded: string;
    previewLimitNote: (total: number) => string;
  };
  duplicatesTab: {
    title: string;
    description: string;
    scanBtn: string;
    rescanBtn: string;
    scanningLabel: string;
    noAutoDeleteNotice: string;
    noneFoundTitle: string;
    noneFoundDesc: string;
    summaryLine: (groups: number, extraCount: number, extraBytes: string) => string;
    keepFirstBtn: string;
    includeAllBtn: string;
    groupLabel: (index: number) => string;
    groupMeta: (size: string, count: number, extraBytes: string) => string;
    includedLabel: string;
    excludedLabel: string;
    noEligibleError: string;
  };
  zipTab: {
    treeTitle: string;
    emptyTree: string;
    downloadTitle: string;
    zipNameLabel: string;
    includeReportLabel: string;
    storeModeNote: string;
    softWarning150Mb: (size: string, max: string) => string;
    limitExceededError: (size: string, max: string) => string;
    buildingLabel: string;
    phasePreparing: string;
    phaseReading: string;
    phasePacking: string;
    buildBtn: (count: number) => string;
    readyTitle: string;
    readySummary: (name: string, count: number, origBytes: string, zipBytes: string) => string;
    downloadBtn: string;
    cancelledError: string;
    noIncludedError: string;
    oomError: string;
  };
  reportTab: {
    title: string;
    description: string;
    downloadTxt: string;
    downloadCsv: string;
    summaryTitle: string;
    statTotal: (n: number) => string;
    statSupported: (n: number) => string;
    statExcluded: (n: number) => string;
    statTotalBytes: (s: string) => string;
    statIncluded: (n: number, s: string) => string;
    statDupDone: (g: number, e: number, s: string) => string;
    statDupPending: string;
    categoryBreakdownTitle: string;
    noFiles: string;
    folderTreeTitle: string;
    txtHeader: {
      title: string;
      generatedAt: string;
      modeLine: string;
      zipModeLine: string;
      summarySection: string;
      categorySection: string;
      folderSection: string;
      noFolders: string;
      changesSection: string;
      includedTag: string;
      excludedTag: string;
      dateFootnote: string;
    };
    csvColumns: string[];
    csvIncluded: string;
    csvExcluded: string;
    csvNotHashed: string;
    csvBeforeScan: string;
    csvNoteResolved: string;
    csvNoteCollision: string;
    csvNoteOk: string;
    csvNoteUnsupported: string;
  };
  errors: {
    maxFilesReached: (max: number) => string;
    maxFilesTruncated: (max: number, dropped: number) => string;
    cancelText: string;
    dismissAria: string;
    resetBtn: string;
    itemCountUnit: string;
  };
}

const KO_PACK: OrganizerLocalePack = {
  localeLabel: '한국어 (KO)',
  page: {
    brandHome: '인포킷',
    studioHub: '파일 스튜디오',
    studioSubtitle: '인포킷 파일 스튜디오',
    title: '통합 파일 정리 작업실',
    tagline: '흩어진 PDF·사진·문서·데이터 파일을 브라우저 안에서 한 번에 분류·검증·ZIP 패키징하는 통합 워크벤치',
    supportedFormatsLabel: '지원 형식:',
    supportedFormatsValue: 'PDF, JPG/JPEG, PNG, WebP, TXT, CSV, XLSX',
    limitsLabel: '처리 한도:',
    limitsValue: (maxFiles, maxSingle, maxZip) => `최대 ${maxFiles}개 · 파일당 ${maxSingle} · ZIP 합계 최대 ${maxZip} (무압축 STORE)`,
    languageLabel: '화면 언어',
    howToTitle: '사용 방법',
    howToSteps: [
      '정리할 PDF·이미지·TXT·CSV·XLSX 파일을 여러 개 선택하거나 드래그 앤 드롭(지원 브라우저는 폴더 선택 가능)으로 등록합니다.',
      '파일 형식별·연도별·연·월별·사용자 정의 폴더 규칙과 접두어·접미어·순번·날짜·치환 이름 규칙을 설정합니다.',
      '필요 시 SHA-256 내용 기반 중복 검사를 실행해 완전히 동일한 파일만 확인하고 ZIP 포함 여부를 직접 선택합니다.',
      '가상 폴더 트리를 미리 확인한 뒤 무압축 ZIP(PKZIP STORE) 다운로드와 TXT·CSV 정리 보고서를 저장합니다.',
    ],
    useCasesTitle: '자주 활용되는 상황',
    useCases: [
      '프로젝트 폴더에 뒤섞인 계약서 PDF, 현장 사진 JPG/PNG, 정산 CSV/XLSX를 한 번에 분류해 보관할 때',
      '중복 저장된 PDF·문서·사진을 파일명이 아닌 실제 내용(SHA-256) 기준으로 찾아 정리할 때',
      '팀 공유·제출용으로 폴더 구조와 파일명을 통일한 뒤 ZIP과 변경 대장(CSV/TXT)까지 함께 남길 때',
    ],
    limitationsTitle: '주의사항 및 제한 안내',
    limitations: [
      '브라우저 보안 정책상 파일의 실제 생성일은 제공되지 않으므로 브라우저 수정일과 파일명에서 추출한 날짜만 사용합니다.',
      '원본 PC의 파일을 직접 이동하거나 삭제하지 않으며, 결과는 새 가상 폴더 구조의 ZIP 파일로 내려받습니다.',
      'ZIP 생성은 파일 크기를 줄이는 압축이 아닌 PKZIP 무압축 저장(STORE) 방식입니다. 빠른 묶음 저장과 호환성을 우선하며 향후 선택형 DEFLATE 압축 방식을 확장할 수 있는 구조입니다.',
      '지원하지 않는 확장자나 50MB 초과 파일, 0 Bytes 빈 파일은 목록에 표시되지만 ZIP에서 자동 제외됩니다.',
    ],
    privacyNote: '파일 등록, 미리보기, SHA-256 해시 계산, ZIP 패키징과 보고서 생성까지 모든 과정은 기기 내 브라우저 메모리에서만 처리되며 외부 서버나 GA4로 파일명·내용이 전송되지 않습니다.',
    faqTitle: '자주 묻는 질문',
    faqs: [
      {
        q: 'ZIP 다운로드 시 파일 용량이 압축되어 줄어드나요?',
        a: '아니요. 현재 PKZIP 무압축 저장(STORE) 방식을 사용하므로 원본 크기를 거의 그대로 유지한 채 폴더 구조만 빠르게 하나로 묶습니다. 사진·PDF는 이미 압축된 형식이라 이 방식이 메모리 부담과 손실을 줄여 줍니다.',
      },
      {
        q: '파일명이나 용량이 같으면 자동으로 중복 파일로 삭제되나요?',
        a: '아니요. 파일명이나 크기만 같아서는 중복으로 판단하지 않으며, 사용자가 직접 실행한 SHA-256 내용 해시가 100% 일치할 때만 중복 그룹으로 표시합니다. 어떤 파일도 자동 삭제하지 않으며 ZIP 포함 여부를 직접 선택합니다.',
      },
      {
        q: '한글이나 특수문자 파일명도 ZIP 안에서 깨지지 않나요?',
        a: '네. Local File Header와 Central Directory Header 모두 UTF-8 플래그(0x0800)를 설정해 한글·일본어·중국어·유럽어 유니코드 파일명과 가상 폴더 경로를 표준대로 기록합니다.',
      },
    ],
    relatedTitle: '함께 쓰면 좋은 문서 정리 도구',
    viewAll: '전체 보기',
  },
  privacyBanner: '모든 파일 분류, 미리보기, SHA-256 중복 검사, 무압축 ZIP(STORE) 생성은 외부 서버 업로드 없이 브라우저 메모리에서만 실행됩니다. 파일명과 내용도 분석 도구로 전송되지 않습니다.',
  dropzone: {
    title: 'PDF, 이미지(JPG·PNG·WebP), TXT, CSV, XLSX 파일을 끌어다 놓으세요',
    hint: (maxFiles, maxSingle, maxZip) =>
      `최대 ${maxFiles}개 · 파일당 최대 ${maxSingle} · ZIP 합계 최대 ${maxZip} (원본 파일은 절대 변경되지 않습니다)`,
    pickFiles: '여러 파일 선택',
    pickFolder: '폴더 통째로 선택',
    folderUnsupported: '이 브라우저는 폴더 선택 대신 다중 파일 선택을 사용합니다',
    clearAll: '전체 비우기',
  },
  kpi: {
    total: '전체 등록',
    supported: '지원 가능',
    excluded: '제외·미지원',
    zipIncluded: 'ZIP 포함 예정',
    zipBytes: '포함 총 용량',
  },
  tabs: {
    files: '1. 등록·분석',
    rules: '2. 분류·이름 규칙',
    duplicates: '3. 중복 검사',
    zip: '4. 폴더·ZIP',
    report: '5. 정리 보고서',
  },
  categoryLabels: {
    pdf: 'PDF 문서',
    image: '이미지 및 사진',
    text: '텍스트 문서',
    csv: 'CSV 데이터',
    excel: 'Excel 문서',
    other: '기타 지원 파일',
    unsupported: '지원하지 않는 형식',
  },
  statusLabels: {
    ready: '정리 준비 완료',
    unsupported: '지원하지 않는 형식 (ZIP 제외)',
    empty: '빈 파일 (0 Bytes)',
    oversize: (limit) => `개별 용량 한도(${limit}) 초과`,
    hashed: 'SHA-256 검사 완료',
    hashError: '해시 계산 실패',
  },
  filesTab: {
    dateLimitationNote: '브라우저 보안 정책상 파일의 실제 생성일은 제공되지 않습니다. 본 작업실은 브라우저가 제공하는 수정일과 파일명에서 추출된 날짜(예: 2026-05-12, 20260512)만 정직하게 표시합니다.',
    emptyTitle: '아직 등록된 파일이 없습니다.',
    emptyDesc: '위 영역에서 PDF, 사진, TXT, CSV, XLSX 파일을 선택하면 자동으로 분류하고 이름·폴더 규칙을 적용할 수 있습니다.',
    filters: {
      all: '전체',
      supported: '지원 가능',
      pdf: 'PDF',
      image: '이미지',
      data: 'TXT·CSV·XLSX',
      unsupported: '제외·미지원',
    },
    nextRules: '다음: 분류·이름 규칙 →',
    columns: {
      include: '포함',
      name: '파일명',
      category: '분류',
      size: '크기',
      modifiedDate: '수정일',
      nameDate: '파일명 날짜',
      status: '상태',
      actions: '작업',
    },
    previewBtn: '미리보기',
    removeAria: (name) => `${name} 목록에서 제거`,
    includeAria: (name) => `${name} ZIP 포함 여부`,
    noFilterMatch: '선택한 필터에 해당하는 파일이 없습니다.',
    excludedTitle: (count) => `제외·미지원 파일 (${count}개) — ZIP에서 자동 제외됩니다`,
    moreItems: (count) => `… 외 ${count}개`,
    preview: {
      heading: '파일 미리보기 (로컬 읽기)',
      modifiedPrefix: '수정일',
      closeAria: '미리보기 닫기',
      loading: '브라우저에서 미리보기를 준비하는 중입니다…',
      error: '파일 미리보기를 생성하지 못했습니다. 파일이 손상되었거나 형식이 올바르지 않을 수 있습니다.',
      pdfPageNote: (pages) => `PDF 1페이지 미리보기 · 전체 ${pages}페이지`,
      encodingLabel: '감지 인코딩:',
      truncatedNote: '· 파일 일부(앞부분)만 표시됩니다.',
      sheetSummary: (kind, sheet, count, encoding) => `${kind} 시트 “${sheet}” (전체 ${count}개 시트 · 감지 인코딩 ${encoding})`,
      tableTruncated: '· 앞부분 행/열만 미리 표시됩니다.',
      unsupportedNote: '지원하지 않는 형식은 기본 정보만 표시합니다.',
      emptyNote: '빈 파일(0 Bytes)이어서 미리보기가 없습니다.',
      pdfSkip30Mb: '30MB를 넘는 PDF는 브라우저 메모리 보호를 위해 미리보기를 생략합니다.',
      pdfFailNote: 'PDF 첫 페이지를 렌더링할 수 없습니다.',
      xlsxSkip15Mb: '15MB를 넘는 XLSX는 미리보기를 생략합니다 (ZIP 정리는 정상 포함됩니다).',
      genericSkip: '미리보기를 지원하지 않는 형식입니다.',
    },
  },
  rulesTab: {
    folderSectionTitle: '가상 폴더 분류 규칙',
    rootFolderLabel: '최상위 루트 폴더명',
    rules: {
      'by-type': {label: '파일 형식별', desc: 'Documents / Images / Spreadsheets / Text'},
      'by-year': {label: '연도별 + 형식별', desc: 'YYYY / Documents 등'},
      'by-year-month': {label: '연·월별 + 형식별', desc: 'YYYY / MM / Images 등'},
      custom: {label: '사용자 정의 폴더', desc: '분류별 폴더명 직접 지정'},
    },
    customCategories: [
      {key: 'pdf', label: 'PDF 문서'},
      {key: 'image', label: '이미지 및 사진'},
      {key: 'text', label: '텍스트 (TXT)'},
      {key: 'csv', label: 'CSV 데이터'},
      {key: 'excel', label: 'Excel (XLSX)'},
      {key: 'other', label: '기타 지원 파일'},
    ],
    dateSourceLabel: '날짜 기준',
    dateSources: {
      'filename-then-modified': '파일명 날짜 우선 → 수정일',
      modified: '브라우저 수정일 기준',
      manual: '직접 날짜 지정',
    },
    manualDateLabel: '지정 날짜',
    renameSectionTitle: '일괄 파일명 변경 규칙',
    preserveExtension: '확장자 보존',
    useCommonName: '공통 이름 사용 (원본 이름 대신 지정 이름으로 통일)',
    commonNamePlaceholder: '예: 월말정산',
    prefixLabel: '접두어',
    prefixPlaceholder: '예: project',
    suffixLabel: '접미어',
    suffixPlaceholder: '예: final',
    findLabel: '찾을 문자',
    findPlaceholder: '예: IMG_',
    replaceLabel: '바꿀 문자',
    replacePlaceholder: '예: 현장_',
    dateFormatLabel: '날짜 삽입',
    dateFormatNone: '사용 안 함',
    separatorLabel: '구분자',
    collisionLabel: '중복 이름 처리',
    collisionAuto: '자동 _2 번호 부여',
    collisionWarn: '경고만 표시',
    useNumbering: '자동 순번 추가',
    startNumberLabel: '시작 번호',
    padDigitsLabel: '자릿수',
    numberPosLabel: '위치',
    numberPosEnd: '이름 뒤',
    numberPosStart: '이름 앞',
    collisionWarnBanner: (count) => `동일한 폴더 내에 중복되는 파일명이 ${count}건 있습니다. 규칙을 조정하거나 “자동 _2 번호 부여”를 선택하세요.`,
    collisionResolvedBanner: (count) => `이름 충돌 ${count}건을 자동으로 _2, _3 번호로 안전하게 구분했습니다.`,
    previewHeading: (count) => `변경 전 → 변경 후 실시간 미리보기 (${count}개)`,
    nextDuplicates: '다음: SHA-256 중복 검사 →',
    emptyPreview: '파일을 등록하면 분류 경로와 변경될 파일명이 실시간으로 표시됩니다.',
    colOriginal: '원본 파일명',
    colTarget: '배치될 가상 경로 및 변경 파일명',
    colState: '상태',
    stateResolved: '충돌 자동 해결',
    stateCollision: '이름 충돌',
    stateIncluded: 'ZIP 포함',
    stateExcluded: '제외',
    previewLimitNote: (total) => `화면 성능을 위해 앞 60개만 표시합니다 (전체 ${total}개는 ZIP 및 보고서에 반영됩니다).`,
  },
  duplicatesTab: {
    title: 'SHA-256 내용 기반 완전 중복 검사',
    description: '파일명이나 크기만 같다는 이유로 중복 처리하지 않습니다. PDF·이미지·TXT·CSV·XLSX 모든 지원 파일의 실제 내용을 Web Crypto SHA-256으로 대조해 100% 동일한 파일만 묶어 보여줍니다.',
    scanBtn: '중복 파일 스캔 시작',
    rescanBtn: '다시 스캔하기',
    scanningLabel: 'SHA-256 해시 계산 중',
    noAutoDeleteNotice: '본 도구는 어떤 파일도 자동으로 삭제하지 않습니다. 중복 그룹을 확인한 뒤 ZIP에 포함할 파일만 직접 체크하거나 해제하세요.',
    noneFoundTitle: 'SHA-256 기준으로 완전히 동일한 중복 파일이 발견되지 않았습니다.',
    noneFoundDesc: '다음 단계에서 가상 폴더 구조를 확인하고 무압축 ZIP(STORE)으로 내려받을 수 있습니다.',
    summaryLine: (groups, extraCount, extraBytes) => `발견된 완전 중복 그룹: ${groups}그룹 · 추가 중복 ${extraCount}개 (${extraBytes})`,
    keepFirstBtn: '그룹별 첫 파일만 ZIP 포함',
    includeAllBtn: '모두 다시 포함',
    groupLabel: (index) => `그룹 ${index}`,
    groupMeta: (size, count, extraBytes) => `파일당 ${size} · ${count}개 (추가 ${extraBytes})`,
    includedLabel: 'ZIP 포함',
    excludedLabel: '제외됨',
    noEligibleError: '해시를 계산할 지원 파일이 없습니다.',
  },
  zipTab: {
    treeTitle: '가상 폴더 미리보기',
    emptyTree: 'ZIP에 포함할 지원 파일이 없습니다. 1단계에서 파일을 추가하거나 포함 체크박스를 확인하세요.',
    downloadTitle: 'ZIP 일괄 다운로드 (무압축 STORE 저장)',
    zipNameLabel: 'ZIP 파일명',
    includeReportLabel: 'ZIP 루트에 정리 보고서(TXT) 함께 포함',
    storeModeNote: '주의: 현재 방식은 파일 용량을 줄이는 압축이 아니라, 폴더 구조를 그대로 유지해 빠르게 묶는 PKZIP 무압축 저장(STORE) 방식입니다. UTF-8 파일명 플래그(0x0800)로 한글·유니코드 이름을 보존하며, 추후 선택형 압축(DEFLATE)을 추가할 수 있습니다.',
    softWarning150Mb: (size, max) => `현재 포함 용량(${size})이 권장 안전 구간(150MB)을 넘었습니다(최대 한도 ${max}). 모바일이나 메모리가 적은 기기에서는 다른 탭을 닫거나 두 번에 나누어 생성하는 것을 권장합니다.`,
    limitExceededError: (size, max) => `선택된 총 용량(${size})이 브라우저 ZIP 안전 한도(${max})를 초과했습니다. 중복 파일이나 대용량 파일을 제외하고 나누어 진행해 주세요.`,
    buildingLabel: 'ZIP 생성 중',
    phasePreparing: '준비 중',
    phaseReading: '파일 읽는 중',
    phasePacking: '무압축 ZIP(STORE) 패키징 중',
    buildBtn: (count) => `가상 폴더 구조 그대로 ZIP 생성 (${count}개)`,
    readyTitle: '정리된 무압축 ZIP(STORE) 파일이 준비되었습니다',
    readySummary: (name, count, origBytes, zipBytes) => `${name} · 포함 항목 ${count}개 · 원본 합계 ${origBytes} (ZIP 크기 ${zipBytes}, 무압축 저장)`,
    downloadBtn: 'ZIP 다운로드',
    cancelledError: '취소되었습니다.',
    noIncludedError: 'ZIP에 포함할 지원 파일이 없습니다. 파일 선택 여부를 확인해 주세요.',
    oomError: '브라우저 메모리 부족으로 ZIP 파일을 생성하지 못했습니다. 선택 파일 수나 용량을 줄여 다시 시도해 주세요.',
  },
  reportTab: {
    title: '정리 결과 보고서',
    description: '현재 설정된 폴더 구조, 변경 전후 파일명, SHA-256 검사 결과를 TXT 또는 CSV(UTF-8 BOM) 파일로 저장할 수 있습니다.',
    downloadTxt: 'TXT 보고서 저장',
    downloadCsv: 'CSV 보고서 저장',
    summaryTitle: '요약 지표',
    statTotal: (n) => `전체 등록 파일 수: ${n}개`,
    statSupported: (n) => `지원 가능 파일 수: ${n}개`,
    statExcluded: (n) => `미지원·용량초과·오류 파일 수: ${n}개`,
    statTotalBytes: (s) => `전체 등록 용량: ${s}`,
    statIncluded: (n, s) => `ZIP 포함 파일 수: ${n}개 (${s})`,
    statDupDone: (g, e, s) => `중복 검사(SHA-256): ${g}그룹 / 추가 ${e}개 (${s})`,
    statDupPending: '중복 검사(SHA-256): 아직 실행하지 않음',
    categoryBreakdownTitle: '분류별 파일 개수',
    noFiles: '등록된 파일이 없습니다.',
    folderTreeTitle: '최종 가상 폴더 구성',
    txtHeader: {
      title: 'Infokit 통합 파일 정리 작업실 결과 보고서',
      generatedAt: '생성 일시',
      modeLine: '처리 방식: 100% 브라우저 로컬 처리 (서버 업로드 없음)',
      zipModeLine: 'ZIP 형식: PKZIP STORE 무압축 저장 (UTF-8 파일명 플래그 0x0800)',
      summarySection: '[요약]',
      categorySection: '[분류별 파일 개수]',
      folderSection: '[최종 가상 폴더 구성]',
      noFolders: '- 포함된 폴더 없음',
      changesSection: '[변경 전후 파일명 및 경로]',
      includedTag: '포함',
      excludedTag: '제외',
      dateFootnote: '안내: 브라우저는 파일의 실제 생성일을 제공하지 않으므로 수정일과 파일명 날짜만 표시했습니다.',
    },
    csvColumns: ['번호', '원본 파일명', '변경 후 파일명', '분류', '크기(Bytes)', '수정일(브라우저)', '파일명 추출 날짜', '가상 폴더 경로', 'ZIP 포함 여부', 'SHA-256 해시', '비고'],
    csvIncluded: '포함',
    csvExcluded: '제외',
    csvNotHashed: '미계산',
    csvBeforeScan: '스캔 전',
    csvNoteResolved: '충돌 자동 해결',
    csvNoteCollision: '충돌 경고',
    csvNoteOk: '정상',
    csvNoteUnsupported: '미지원',
  },
  errors: {
    maxFilesReached: (max) => `최대 ${max}개 파일까지 등록할 수 있습니다. 기존 목록을 정리한 뒤 추가해 주세요.`,
    maxFilesTruncated: (max, dropped) => `브라우저 안정성을 위해 최대 ${max}개까지만 등록되어 초과 ${dropped}개 파일은 제외되었습니다.`,
    cancelText: '취소',
    dismissAria: '오류 메시지 닫기',
    resetBtn: '새 작업',
    itemCountUnit: '개',
  },
};

function makeEnglishOrganizerPack(label: string): OrganizerLocalePack {
  return {
    localeLabel: label,
    page: {
      brandHome: 'infokit',
      studioHub: 'File Studio',
      studioSubtitle: 'infokit File Studio',
      title: 'Unified File Organizer',
      tagline: 'Sort, rename, verify duplicates (SHA-256), and package PDF, photo, text, CSV, and XLSX files into a virtual-folder ZIP locally in your browser.',
      supportedFormatsLabel: 'Supported formats:',
      supportedFormatsValue: 'PDF, JPG/JPEG, PNG, WebP, TXT, CSV, XLSX',
      limitsLabel: 'Limits:',
      limitsValue: (maxFiles, maxSingle, maxZip) => `Up to ${maxFiles} files · ${maxSingle} each · ${maxZip} ZIP total (uncompressed STORE)`,
      languageLabel: 'Language',
      howToTitle: 'How to use',
      howToSteps: [
        'Add PDF, image, TXT, CSV, or XLSX files using multi-file selection, drag-and-drop, or folder selection (where supported).',
        'Choose a virtual folder structure (by type, year, year/month, or custom) and configure batch renaming rules.',
        'Optionally run SHA-256 content-based duplicate detection to review exact matches and choose which copies stay in the ZIP.',
        'Preview the virtual folder tree, then download an uncompressed PKZIP STORE archive and optional TXT/CSV organization report.',
      ],
      useCasesTitle: 'Common use cases',
      useCases: [
        'Sorting mixed project folders containing contract PDFs, site photos, and CSV/XLSX sheets in one pass.',
        'Finding exact byte-for-byte duplicates across PDFs, images, and spreadsheets without relying on filenames alone.',
        'Standardizing folder trees and filenames before sharing a ZIP package along with a full TXT/CSV change log.',
      ],
      limitationsTitle: 'Important limitations',
      limitations: [
        'Browsers do not expose original file creation dates, so only modified dates and dates found in filenames are used.',
        'This tool never moves, renames, or deletes files on your device; it exports a new ZIP copy with virtual folders.',
        'ZIP packaging uses uncompressed PKZIP STORE (method 0) rather than compression. File sizes stay roughly the same while preserving speed, compatibility, and UTF-8 filenames.',
        'Unsupported extensions, 0-byte files, and files over 50 MB are listed for transparency and automatically excluded from the ZIP.',
      ],
      privacyNote: 'File analysis, previews, SHA-256 hashing, ZIP packaging, and report generation run strictly inside browser memory. Neither filenames nor contents are uploaded or logged to analytics.',
      faqTitle: 'Frequently asked questions',
      faqs: [
        {
          q: 'Does downloading a ZIP reduce (compress) my file sizes?',
          a: 'No. This workbench currently uses PKZIP STORE (uncompressed packaging) to preserve speed and avoid unnecessary memory overhead for already-compressed PDFs and photos. You get a single clean folder-structured archive with nearly the same total size.',
        },
        {
          q: 'Are files with matching names or sizes automatically deleted as duplicates?',
          a: 'No. Files are flagged only when their exact SHA-256 content digest matches 100% after you start a scan. Nothing is ever deleted automatically—you choose which items to include in the ZIP.',
        },
        {
          q: 'Are Unicode and non-English filenames safe inside the ZIP?',
          a: 'Yes. Both Local File Headers and Central Directory Headers set the UTF-8 flag (0x0800), preserving Korean, Japanese, Chinese, accented European, and other Unicode filenames and folder paths.',
        },
      ],
      relatedTitle: 'More document tools',
      viewAll: 'View all',
    },
    privacyBanner: 'Classification, previews, SHA-256 duplicate checks, and uncompressed PKZIP STORE packaging run 100% in browser memory. No files, names, or contents leave your device.',
    dropzone: {
      title: 'Drop PDF, image (JPG·PNG·WebP), TXT, CSV, or XLSX files here',
      hint: (maxFiles, maxSingle, maxZip) =>
        `Up to ${maxFiles} files · ${maxSingle} per file · ${maxZip} ZIP limit (original files are never modified)`,
      pickFiles: 'Select files',
      pickFolder: 'Select folder',
      folderUnsupported: 'This browser uses multi-file selection instead of folder upload',
      clearAll: 'Clear all',
    },
    kpi: {
      total: 'Total added',
      supported: 'Supported',
      excluded: 'Excluded / unsupported',
      zipIncluded: 'In ZIP',
      zipBytes: 'Included size',
    },
    tabs: {
      files: '1. Files & Analysis',
      rules: '2. Folders & Rename',
      duplicates: '3. Duplicates',
      zip: '4. Folders & ZIP',
      report: '5. Report',
    },
    categoryLabels: {
      pdf: 'PDF Document',
      image: 'Image / Photo',
      text: 'Text File',
      csv: 'CSV Data',
      excel: 'Excel Workbook',
      other: 'Other Supported',
      unsupported: 'Unsupported Format',
    },
    statusLabels: {
      ready: 'Ready',
      unsupported: 'Unsupported (excluded)',
      empty: 'Empty file (0 Bytes)',
      oversize: (limit) => `Exceeds per-file limit (${limit})`,
      hashed: 'SHA-256 checked',
      hashError: 'Hash failed',
    },
    filesTab: {
      dateLimitationNote: 'Browsers do not expose original file creation dates. This tool honestly shows only the browser-provided modified date and any valid calendar date found in the filename (e.g. 2026-05-12, 20260512).',
      emptyTitle: 'No files added yet.',
      emptyDesc: 'Select PDF, photo, TXT, CSV, or XLSX files above to auto-classify them and preview folder & rename rules.',
      filters: {
        all: 'All',
        supported: 'Supported',
        pdf: 'PDF',
        image: 'Images',
        data: 'TXT·CSV·XLSX',
        unsupported: 'Excluded',
      },
      nextRules: 'Next: Folders & Rename →',
      columns: {
        include: 'ZIP',
        name: 'Filename',
        category: 'Type',
        size: 'Size',
        modifiedDate: 'Modified',
        nameDate: 'Name date',
        status: 'Status',
        actions: 'Actions',
      },
      previewBtn: 'Preview',
      removeAria: (name) => `Remove ${name} from list`,
      includeAria: (name) => `Include ${name} in ZIP`,
      noFilterMatch: 'No files match the selected filter.',
      excludedTitle: (count) => `Excluded / unsupported files (${count}) — skipped from ZIP`,
      moreItems: (count) => `… and ${count} more`,
      preview: {
        heading: 'Local file preview',
        modifiedPrefix: 'Modified',
        closeAria: 'Close preview',
        loading: 'Preparing local preview in your browser…',
        error: 'Could not render preview. The file may be corrupted or mismatched with its extension.',
        pdfPageNote: (pages) => `PDF page 1 preview · ${pages} total pages`,
        encodingLabel: 'Detected encoding:',
        truncatedNote: '· showing leading portion only.',
        sheetSummary: (kind, sheet, count, encoding) => `${kind} sheet "${sheet}" (${count} sheet(s) · encoding ${encoding})`,
        tableTruncated: '· showing first rows/columns only.',
        unsupportedNote: 'Basic metadata only for unsupported formats.',
        emptyNote: 'Empty file (0 Bytes) has no preview.',
        pdfSkip30Mb: 'PDFs larger than 30 MB skip preview to protect browser memory.',
        pdfFailNote: 'Unable to render the first PDF page.',
        xlsxSkip15Mb: 'XLSX files over 15 MB skip preview (still included in ZIP).',
        genericSkip: 'Preview is not available for this format.',
      },
    },
    rulesTab: {
      folderSectionTitle: 'Virtual folder classification',
      rootFolderLabel: 'Root folder name',
      rules: {
        'by-type': {label: 'By file type', desc: 'Documents / Images / Spreadsheets / Text'},
        'by-year': {label: 'Year + file type', desc: 'YYYY / Documents'},
        'by-year-month': {label: 'Year / Month + type', desc: 'YYYY / MM / Images'},
        custom: {label: 'Custom folders', desc: 'Set each category folder name'},
      },
      customCategories: [
        {key: 'pdf', label: 'PDF Documents'},
        {key: 'image', label: 'Images & Photos'},
        {key: 'text', label: 'Text (TXT)'},
        {key: 'csv', label: 'CSV Data'},
        {key: 'excel', label: 'Excel (XLSX)'},
        {key: 'other', label: 'Other Supported'},
      ],
      dateSourceLabel: 'Date source',
      dateSources: {
        'filename-then-modified': 'Filename date → modified date',
        modified: 'Browser modified date',
        manual: 'Manual fixed date',
      },
      manualDateLabel: 'Fixed date',
      renameSectionTitle: 'Batch rename rules',
      preserveExtension: 'Preserve extension',
      useCommonName: 'Use common base name (replace original stems)',
      commonNamePlaceholder: 'e.g. MonthlyReport',
      prefixLabel: 'Prefix',
      prefixPlaceholder: 'e.g. project',
      suffixLabel: 'Suffix',
      suffixPlaceholder: 'e.g. final',
      findLabel: 'Find text',
      findPlaceholder: 'e.g. IMG_',
      replaceLabel: 'Replace with',
      replacePlaceholder: 'e.g. site_',
      dateFormatLabel: 'Insert date',
      dateFormatNone: 'None',
      separatorLabel: 'Separator',
      collisionLabel: 'Name collisions',
      collisionAuto: 'Auto-append _2, _3',
      collisionWarn: 'Warn only',
      useNumbering: 'Add sequential numbering',
      startNumberLabel: 'Start at',
      padDigitsLabel: 'Digits',
      numberPosLabel: 'Position',
      numberPosEnd: 'End',
      numberPosStart: 'Start',
      collisionWarnBanner: (count) => `${count} filename collision(s) detected in the same folder. Adjust rules or enable auto-append _2.`,
      collisionResolvedBanner: (count) => `${count} collision(s) were automatically disambiguated with _2, _3 suffixes.`,
      previewHeading: (count) => `Live before → after preview (${count})`,
      nextDuplicates: 'Next: SHA-256 Duplicates →',
      emptyPreview: 'Add files to preview virtual paths and renamed filenames live.',
      colOriginal: 'Original filename',
      colTarget: 'Virtual path & new filename',
      colState: 'Status',
      stateResolved: 'Collision resolved',
      stateCollision: 'Collision',
      stateIncluded: 'In ZIP',
      stateExcluded: 'Excluded',
      previewLimitNote: (total) => `Showing first 60 rows for responsiveness (all ${total} items are applied to ZIP and reports).`,
    },
    duplicatesTab: {
      title: 'SHA-256 exact content duplicate check',
      description: 'Matching filenames or sizes alone never mark duplicates. Every supported file is hashed locally with Web Crypto SHA-256 to group only 100% byte-identical files.',
      scanBtn: 'Start duplicate scan',
      rescanBtn: 'Scan again',
      scanningLabel: 'Calculating SHA-256 hashes',
      noAutoDeleteNotice: 'No files are ever deleted automatically. Review each duplicate group and uncheck copies you want excluded from the ZIP.',
      noneFoundTitle: 'No exact SHA-256 duplicates found.',
      noneFoundDesc: 'Proceed to preview your virtual folder tree and build the uncompressed ZIP archive.',
      summaryLine: (groups, extraCount, extraBytes) => `Exact duplicate groups: ${groups} · Extra copies: ${extraCount} (${extraBytes})`,
      keepFirstBtn: 'Keep first per group',
      includeAllBtn: 'Re-include all',
      groupLabel: (index) => `Group ${index}`,
      groupMeta: (size, count, extraBytes) => `${size} each · ${count} files (extra ${extraBytes})`,
      includedLabel: 'In ZIP',
      excludedLabel: 'Excluded',
      noEligibleError: 'No supported files available for hashing.',
    },
    zipTab: {
      treeTitle: 'Virtual folder preview',
      emptyTree: 'No supported files selected for the ZIP. Add files or check items in Step 1.',
      downloadTitle: 'Download ZIP archive (Uncompressed STORE)',
      zipNameLabel: 'ZIP filename',
      includeReportLabel: 'Include organization report (.txt) at ZIP root',
      storeModeNote: 'Note: This creates an uncompressed PKZIP STORE archive (method 0) that preserves folders and UTF-8 filenames (flag 0x0800) quickly without shrinking file sizes. Optional DEFLATE compression may be added in a future update.',
      softWarning150Mb: (size, max) => `Selected total (${size}) is above the recommended 150 MB comfort threshold (hard limit ${max}). On mobile or low-memory devices, close unused tabs or split the batch into smaller ZIPs.`,
      limitExceededError: (size, max) => `Total selected size (${size}) exceeds the browser ZIP safety limit (${max}). Exclude duplicates or large files and split the batch.`,
      buildingLabel: 'Building ZIP',
      phasePreparing: 'Preparing',
      phaseReading: 'Reading files',
      phasePacking: 'Packaging uncompressed ZIP (STORE)',
      buildBtn: (count) => `Build folder-structured ZIP (${count})`,
      readyTitle: 'Your uncompressed ZIP (STORE) archive is ready',
      readySummary: (name, count, origBytes, zipBytes) => `${name} · ${count} item(s) · Source total ${origBytes} (ZIP size ${zipBytes}, uncompressed STORE)`,
      downloadBtn: 'Download ZIP',
      cancelledError: 'Cancelled.',
      noIncludedError: 'No supported files are included in the ZIP. Check your selections.',
      oomError: 'Browser ran out of memory while building the ZIP. Reduce the file count or batch size and try again.',
    },
    reportTab: {
      title: 'Organization report',
      description: 'Export your virtual folder plan, before/after filenames, and SHA-256 results as TXT or UTF-8 BOM CSV.',
      downloadTxt: 'Save TXT report',
      downloadCsv: 'Save CSV report',
      summaryTitle: 'Summary metrics',
      statTotal: (n) => `Total files added: ${n}`,
      statSupported: (n) => `Supported files: ${n}`,
      statExcluded: (n) => `Unsupported / oversize / empty: ${n}`,
      statTotalBytes: (s) => `Total added size: ${s}`,
      statIncluded: (n, s) => `Included in ZIP: ${n} (${s})`,
      statDupDone: (g, e, s) => `SHA-256 duplicates: ${g} group(s) / ${e} extra (${s})`,
      statDupPending: 'SHA-256 duplicate scan: not run yet',
      categoryBreakdownTitle: 'Files by category',
      noFiles: 'No files added yet.',
      folderTreeTitle: 'Final virtual folder structure',
      txtHeader: {
        title: 'Infokit Unified File Organizer Report',
        generatedAt: 'Generated',
        modeLine: 'Processing: 100% browser-local (no server upload)',
        zipModeLine: 'ZIP format: PKZIP STORE uncompressed (UTF-8 flag 0x0800)',
        summarySection: '[Summary]',
        categorySection: '[By Category]',
        folderSection: '[Virtual Folder Structure]',
        noFolders: '- No folders included',
        changesSection: '[Before -> After Mapping]',
        includedTag: 'IN',
        excludedTag: 'OUT',
        dateFootnote: 'Note: Browsers do not expose original creation dates; only modified dates and filename dates are shown.',
      },
      csvColumns: ['#', 'Original Name', 'New Name', 'Category', 'Size (Bytes)', 'Modified Date', 'Filename Date', 'Virtual Folder', 'ZIP Included', 'SHA-256', 'Note'],
      csvIncluded: 'Yes',
      csvExcluded: 'No',
      csvNotHashed: 'Not hashed',
      csvBeforeScan: 'Before scan',
      csvNoteResolved: 'Collision resolved',
      csvNoteCollision: 'Collision warning',
      csvNoteOk: 'OK',
      csvNoteUnsupported: 'Unsupported',
    },
    errors: {
      maxFilesReached: (max) => `Maximum of ${max} files reached. Clear the list before adding more.`,
      maxFilesTruncated: (max, dropped) => `For browser stability, only the first ${max} files are kept (${dropped} extra skipped).`,
      cancelText: 'Cancel',
      dismissAria: 'Dismiss error',
      resetBtn: 'Reset',
      itemCountUnit: '',
    },
  };
}

export const ORGANIZER_I18N: Record<GlobalLocaleCode, OrganizerLocalePack> = {
  'ko-KR': KO_PACK,
  'en-US': makeEnglishOrganizerPack('English (US)'),
  'en-GB': makeEnglishOrganizerPack('English (UK)'),
  'en-CA': makeEnglishOrganizerPack('English (CA)'),
  'en-AU': makeEnglishOrganizerPack('English (AU)'),
  'en-IN': makeEnglishOrganizerPack('English (IN)'),
  'de-DE': {
    localeLabel: 'Deutsch (DE)',
    ...DE_DE_BODY,
    page: {
      ...makeEnglishOrganizerPack('Deutsch (DE)').page,
      studioHub: 'Datei-Studio',
      studioSubtitle: 'infokit Datei-Studio',
      title: 'Zentraler Datei-Organizer',
      tagline: 'Sortieren, umbenennen, SHA-256-Duplikate prüfen und PDF, Fotos, TXT, CSV sowie XLSX lokal als Ordner-ZIP bündeln.',
      supportedFormatsLabel: 'Formate:',
      limitsLabel: 'Limits:',
      limitsValue: (maxFiles, maxSingle, maxZip) => `Max. ${maxFiles} Dateien · ${maxSingle} je Datei · ${maxZip} ZIP gesamt (STORE unkomprimiert)`,
      languageLabel: 'Sprache',
      howToTitle: 'Anleitung',
      howToSteps: [
        'PDF-, Bild-, TXT-, CSV- oder XLSX-Dateien per Mehrfachauswahl, Drag-and-Drop oder Ordnerauswahl hinzufügen.',
        'Virtuelle Ordnerregel (Typ, Jahr, Jahr/Monat, Benutzerdefiniert) und Umbenennungsregeln festlegen.',
        'Optional die SHA-256-Duplikatsprüfung starten und manuell auswählen, welche Dateien im ZIP bleiben.',
        'Ordnerbaum prüfen, unkomprimiertes PKZIP-STORE-Archiv und TXT/CSV-Bericht herunterladen.',
      ],
      useCasesTitle: 'Typische Einsatzbereiche',
      useCases: [
        'Gemischte Projektordner aus PDF-Verträgen, Fotos und CSV/XLSX-Tabellen in einem Durchgang sortieren.',
        'Echte inhaltsgleiche Duplikate per SHA-256 unabhängig vom Dateinamen aufspüren.',
        'Einheitliche Ordnerstrukturen samt Änderungsprotokoll (CSV/TXT) als ZIP bereitstellen.',
      ],
      limitationsTitle: 'Hinweise & Einschränkungen',
      limitations: [
        'Browser geben kein originales Erstellungsdatum frei – genutzt werden nur Änderungsdatum und Datum im Dateinamen.',
        'Dateien auf Ihrem Gerät werden niemals verschoben oder gelöscht; es entsteht eine neue ZIP-Kopie.',
        'Das ZIP nutzt unkomprimiertes PKZIP STORE (Methode 0) – die Dateigröße wird nicht verkleinert, dafür bleiben Geschwindigkeit und UTF-8-Dateinamen erhalten.',
        'Nicht unterstützte Formate, leere Dateien und Dateien über 50 MB werden automatisch vom ZIP ausgeschlossen.',
      ],
      privacyNote: 'Analyse, Vorschau, SHA-256-Prüfung, ZIP-Erstellung und Bericht bleiben vollständig im Browser-Speicher ohne Server-Upload.',
      faqTitle: 'Häufige Fragen',
      faqs: [
        {q: 'Verkleinert der ZIP-Download die Dateigröße?', a: 'Nein. Aktuell wird PKZIP STORE (unkomprimiertes Speichern) genutzt, sodass bereits komprimierte PDFs und Fotos schnell und ohne zusätzlichen Speicherverbrauch gebündelt werden.'},
        {q: 'Werden Dateien mit gleichem Namen automatisch gelöscht?', a: 'Nein. Nur ein identischer SHA-256-Inhaltshash kennzeichnet Duplikate; gelöscht wird nichts automatisch.'},
        {q: 'Sind Umlaute und Unicode-Dateinamen sicher?', a: 'Ja. Beide ZIP-Header setzen das UTF-8-Flag (0x0800), sodass Sonderzeichen und Ordnerpfade erhalten bleiben.'},
      ],
      relatedTitle: 'Weitere Dokument-Tools',
      viewAll: 'Alle ansehen',
    },
  },
  'ja-JP': {
    localeLabel: '日本語 (JP)',
    ...JA_JP_BODY,
    page: {
      ...makeEnglishOrganizerPack('日本語 (JP)').page,
      studioHub: 'ファイルスタジオ',
      studioSubtitle: 'infokit ファイルスタジオ',
      title: '統合ファイル整理スタジオ',
      tagline: 'PDF・写真・TXT・CSV・XLSXをブラウザ内で自動分類し、一括リネーム・SHA-256重複確認・無圧縮ZIP化まで完結。',
      supportedFormatsLabel: '対応形式:',
      limitsLabel: '処理上限:',
      limitsValue: (m, s, z) => `最大${m}件・1ファイル${s}・ZIP合計${z}（無圧縮STORE）`,
      languageLabel: '表示言語',
      howToTitle: '使い方',
      howToSteps: [
        'PDF・画像・TXT・CSV・XLSXファイルを複数選択、ドラッグ＆ドロップ、またはフォルダ選択（対応ブラウザのみ）で追加します。',
        '仮想フォルダ規則（形式別・年別・年月別・カスタム）と一括リネーム規則を設定します。',
        '必要に応じてSHA-256内容重複チェックを実行し、ZIPに含めるファイルを手動で選びます。',
        '仮想フォルダ構成を確認し、無圧縮ZIP（PKZIP STORE）とTXT/CSVレポートをダウンロードします。',
      ],
      useCasesTitle: '活用シーン',
      useCases: [
        '契約書PDF、現場写真、集計CSV/XLSXが混在したフォルダを一度に分類するとき',
        'ファイル名ではなく内容（SHA-256）が完全一致する重複ファイルを探すとき',
        '提出・共有用にフォルダ構造と命名を整えてZIPと変更台帳を残すとき',
      ],
      limitationsTitle: '注意事項・制限',
      limitations: [
        'ブラウザの制約上、ファイルの作成日は取得できないため、更新日とファイル名の日付のみ表示します。',
        '端末上の元ファイルを移動・削除せず、新しいZIPコピーを出力します。',
        '現在のZIPはファイルサイズを縮める圧縮ではなく、PKZIP無圧縮格納（STORE）方式です。',
        '非対応形式・0バイト・50MB超のファイルは一覧に表示した上でZIPから自動除外します。',
      ],
      privacyNote: 'すべての分類・プレビュー・SHA-256計算・ZIP生成はブラウザメモリ内で完結し、外部サーバーや分析ツールへ送信されません。',
      faqTitle: 'よくある質問',
      faqs: [
        {q: 'ZIPにするとファイル容量は圧縮されて小さくなりますか？', a: 'いいえ。現在はPKZIP無圧縮格納（STORE）方式のため、元サイズとほぼ同じままフォルダ構成を高速にひとまとめにします。'},
        {q: '同名・同サイズのファイルは自動削除されますか？', a: 'いいえ。SHA-256ハッシュが完全一致したファイルのみグループ表示され、自動削除は一切行いません。'},
        {q: '日本語ファイル名も文字化けしませんか？', a: 'はい。UTF-8フラグ（0x0800）をローカル／セントラル両ヘッダーに設定しています。'},
      ],
      relatedTitle: '関連ドキュメントツール',
      viewAll: '一覧を見る',
    },
  },
  'zh-CN': {
    localeLabel: '简体中文 (CN)',
    ...ZH_CN_BODY,
    page: {
      ...makeEnglishOrganizerPack('简体中文 (CN)').page,
      studioHub: '文件工作室',
      studioSubtitle: 'infokit 文件工作室',
      title: '综合文件整理工作室',
      tagline: '在浏览器本地一次性完成 PDF、图片、TXT、CSV、XLSX 的自动分类、重命名、SHA-256 查重与无压缩 ZIP 打包。',
      supportedFormatsLabel: '支持格式:',
      limitsLabel: '处理限制:',
      limitsValue: (m, s, z) => `最多 ${m} 个 · 单个 ${s} · ZIP 总计 ${z}（无压缩 STORE）`,
      languageLabel: '界面语言',
      howToTitle: '使用步骤',
      howToSteps: [
        '通过多选、拖拽或文件夹选择（若浏览器支持）导入 PDF、图片、TXT、CSV、XLSX 文件。',
        '设置虚拟文件夹规则（按类型、年、年月或自定义）与批量重命名规则。',
        '按需运行 SHA-256 内容查重，手动勾选需要保留在 ZIP 中的副本。',
        '预览虚拟目录后下载无压缩 PKZIP STORE 归档及 TXT/CSV 报告。',
      ],
      useCasesTitle: '常见场景',
      useCases: [
        '一次性归档混杂的合同 PDF、现场照片与 CSV/XLSX 表格。',
        '基于 SHA-256 内容哈希而非文件名查找 100% 相同的重复文件。',
        '统一命名与目录结构后导出 ZIP 和完整变更台账。',
      ],
      limitationsTitle: '注意事项与限制',
      limitations: [
        '浏览器不提供原始创建日期，仅显示修改日期与文件名中提取的日期。',
        '不会修改或删除设备上的原文件，仅导出新的 ZIP 副本。',
        '当前采用 PKZIP STORE 无压缩存储方式，不会减小文件体积，以保证速度与 UTF-8 兼容性。',
        '不支持的格式、空文件和超过 50MB 的文件会自动排除在 ZIP 之外。',
      ],
      privacyNote: '所有分析、预览、SHA-256 计算与 ZIP 打包均在浏览器内存中完成，不上传服务器。',
      faqTitle: '常见问题',
      faqs: [
        {q: 'ZIP 会压缩并缩小文件体积吗？', a: '不会。当前使用 PKZIP STORE 无压缩打包方式，保留接近原始的总大小，快速维持目录结构。'},
        {q: '同名文件会自动删除吗？', a: '不会。仅 SHA-256 内容完全一致才会分组提示，绝不自动删除。'},
        {q: '中文文件名会乱码吗？', a: '不会。文件头已写入 UTF-8 标志位（0x0800），支持中文及其他 Unicode 路径。'},
      ],
      relatedTitle: '更多文档工具',
      viewAll: '查看全部',
    },
  },
  'fr-FR': {
    localeLabel: 'Français (FR)',
    ...FR_FR_BODY,
    page: {
      ...makeEnglishOrganizerPack('Français (FR)').page,
      studioHub: 'Studio Fichiers',
      studioSubtitle: 'infokit Studio Fichiers',
      title: 'Organisateur de fichiers unifié',
      tagline: 'Classez, renommez, détectez les doublons SHA-256 et créez une archive ZIP STORE locale pour vos PDF, photos, TXT, CSV et XLSX.',
      supportedFormatsLabel: 'Formats :',
      limitsLabel: 'Limites :',
      limitsValue: (m, s, z) => `Max ${m} fichiers · ${s}/fichier · ${z} ZIP (STORE non compressé)`,
      languageLabel: 'Langue',
      howToTitle: 'Mode d’emploi',
      howToSteps: [
        'Ajoutez des fichiers PDF, image, TXT, CSV ou XLSX par sélection multiple, glisser-déposer ou dossier.',
        'Choisissez une arborescence virtuelle (type, année, année/mois ou personnalisé) et vos règles de renommage.',
        'Lancez si besoin la vérification SHA-256 pour repérer les vrais doublons et choisir quoi garder.',
        'Vérifiez les dossiers virtuels puis téléchargez le ZIP non compressé (STORE) et le rapport TXT/CSV.',
      ],
      useCasesTitle: 'Cas d’usage',
      useCases: [
        'Ranger en une passe contrats PDF, photos terrain et tableaux CSV/XLSX.',
        'Repérer des fichiers strictement identiques via SHA-256 indépendamment du nom.',
        'Livrer une archive structurée accompagnée d’un journal TXT/CSV.',
      ],
      limitationsTitle: 'Limites importantes',
      limitations: [
        'Les navigateurs n’exposent pas la date de création ; seules la date de modification et la date du nom sont utilisées.',
        'Aucun fichier n’est déplacé ni supprimé sur votre appareil.',
        'L’archive utilise PKZIP STORE sans compression : la taille n’est pas réduite, mais la vitesse et l’UTF-8 sont préservés.',
        'Les formats non pris en charge, fichiers vides ou > 50 Mo sont exclus automatiquement du ZIP.',
      ],
      privacyNote: 'Tout se déroule en mémoire locale sans envoi serveur ni suivi des noms de fichiers.',
      faqTitle: 'Questions fréquentes',
      faqs: [
        {q: 'Le ZIP compresse-t-il réellement les fichiers ?', a: 'Non. Le mode PKZIP STORE regroupe les fichiers sans compression afin d’éviter une surcharge mémoire inutile pour les PDF et photos.'},
        {q: 'Des doublons sont-ils supprimés automatiquement ?', a: 'Non. Seul un hash SHA-256 identique les regroupe, et vous décidez lesquels inclure.'},
        {q: 'Les accents et caractères Unicode sont-ils conservés ?', a: 'Oui, grâce au drapeau UTF-8 (0x0800) dans les en-têtes ZIP.'},
      ],
      relatedTitle: 'Autres outils documentaires',
      viewAll: 'Tout voir',
    },
  },
  'fr-CA': {
    localeLabel: 'Français (CA)',
    ...FR_CA_BODY,
    page: {
      ...makeEnglishOrganizerPack('Français (FR)').page,
      studioHub: 'Studio Fichiers',
      studioSubtitle: 'infokit Studio Fichiers',
      title: 'Organisateur de fichiers unifié',
      tagline: 'Classez, renommez, détectez les doublons SHA-256 et créez une archive ZIP STORE locale sans téléversement.',
      supportedFormatsLabel: 'Formats :',
      limitsLabel: 'Limites :',
      limitsValue: (m, s, z) => `Max ${m} fichiers · ${s}/fichier · ${z} ZIP (STORE non compressé)`,
      languageLabel: 'Langue',
      howToTitle: 'Mode d’emploi',
      howToSteps: [
        'Ajoutez des fichiers PDF, image, TXT, CSV ou XLSX par sélection multiple, glisser-déposer ou dossier.',
        'Choisissez une arborescence virtuelle (type, année, année/mois ou personnalisé) et vos règles de renommage.',
        'Lancez au besoin la vérification SHA-256 pour repérer les vrais doublons et choisir quoi garder.',
        'Vérifiez les dossiers virtuels puis téléchargez le ZIP non compressé (STORE) et le rapport TXT/CSV.',
      ],
      useCasesTitle: 'Cas d’usage',
      useCases: [
        'Ranger en une passe contrats PDF, photos et tableaux CSV/XLSX.',
        'Repérer des fichiers strictement identiques via SHA-256.',
        'Exporter une archive structurée accompagnée d’un journal TXT/CSV.',
      ],
      limitationsTitle: 'Limites importantes',
      limitations: [
        'Les navigateurs ne fournissent pas la date de création ; seules la date de modification et la date du nom sont utilisées.',
        'Aucun fichier n’est déplacé ni supprimé sur votre appareil.',
        'L’archive utilise PKZIP STORE sans compression : la taille n’est pas réduite.',
        'Les formats non pris en charge, fichiers vides ou > 50 Mo sont exclus automatiquement.',
      ],
      privacyNote: 'Tout est traité localement dans la mémoire du navigateur, sans téléversement.',
      faqTitle: 'Questions fréquentes',
      faqs: [
        {q: 'Le ZIP réduit-il la taille des fichiers ?', a: 'Non. Le mode PKZIP STORE regroupe les fichiers sans compression.'},
        {q: 'Des doublons sont-ils supprimés automatiquement ?', a: 'Non. Vous choisissez vous-même les fichiers inclus dans le ZIP.'},
        {q: 'Les caractères accentués et Unicode sont-ils conservés ?', a: 'Oui, via le drapeau UTF-8 (0x0800).'},
      ],
      relatedTitle: 'Autres outils documentaires',
      viewAll: 'Tout voir',
    },
  },
  'pt-BR': {
    localeLabel: 'Português (BR)',
    ...PT_BR_BODY,
    page: {
      ...makeEnglishOrganizerPack('Português (BR)').page,
      studioHub: 'Estúdio de Arquivos',
      studioSubtitle: 'infokit Estúdio de Arquivos',
      title: 'Organizador de Arquivos Unificado',
      tagline: 'Classifique, renomeie, verifique duplicados (SHA-256) e gere um ZIP STORE local com PDF, fotos, TXT, CSV e XLSX.',
      supportedFormatsLabel: 'Formatos:',
      limitsLabel: 'Limites:',
      limitsValue: (m, s, z) => `Máx. ${m} arquivos · ${s} cada · ${z} ZIP (STORE sem compressão)`,
      languageLabel: 'Idioma',
      howToTitle: 'Como usar',
      howToSteps: [
        'Adicione arquivos PDF, imagem, TXT, CSV ou XLSX por seleção múltipla, arrastar e soltar ou pasta.',
        'Escolha a estrutura de pastas virtuais (tipo, ano, ano/mês ou personalizada) e regras de renomeio.',
        'Se desejar, execute a verificação SHA-256 para identificar cópias idênticas e escolher o que manter.',
        'Confira a árvore virtual e baixe o ZIP sem compressão (STORE) junto com o relatório TXT/CSV.',
      ],
      useCasesTitle: 'Usos comuns',
      useCases: [
        'Organizar contratos PDF, fotos e planilhas CSV/XLSX de um projeto de uma só vez.',
        'Encontrar duplicados exatos pelo conteúdo (SHA-256), não apenas pelo nome.',
        'Exportar um pacote organizado com registro completo em TXT/CSV.',
      ],
      limitationsTitle: 'Limitações importantes',
      limitations: [
        'Navegadores não fornecem data de criação; usamos apenas data de modificação e data do nome do arquivo.',
        'Nenhum arquivo original no dispositivo é movido ou apagado.',
        'O ZIP usa PKZIP STORE sem compressão: não reduz o tamanho, mantendo rapidez e compatibilidade UTF-8.',
        'Formatos não suportados, arquivos vazios ou acima de 50 MB são excluídos do ZIP automaticamente.',
      ],
      privacyNote: 'Todo o processamento ocorre apenas na memória do navegador, sem envio a servidores.',
      faqTitle: 'Perguntas frequentes',
      faqs: [
        {q: 'O download em ZIP comprime os arquivos?', a: 'Não. O modo PKZIP STORE empacota sem compressão para evitar consumo excessivo de memória com PDFs e fotos.'},
        {q: 'Duplicados são excluídos automaticamente?', a: 'Não. Apenas arquivos com hash SHA-256 idêntico são agrupados; você decide o que incluir.'},
        {q: 'Acentos e nomes Unicode funcionam no ZIP?', a: 'Sim. A flag UTF-8 (0x0800) preserva acentos e caracteres internacionais.'},
      ],
      relatedTitle: 'Mais ferramentas',
      viewAll: 'Ver tudo',
    },
  },
  'es-ES': {
    localeLabel: 'Español (ES)',
    ...ES_ES_BODY,
    page: {
      ...makeEnglishOrganizerPack('Español (ES)').page,
      studioHub: 'Estudio de Archivos',
      studioSubtitle: 'infokit Estudio de Archivos',
      title: 'Organizador de Archivos Unificado',
      tagline: 'Clasifica, renombra, detecta duplicados (SHA-256) y empaqueta PDF, fotos, TXT, CSV y XLSX en un ZIP STORE local.',
      supportedFormatsLabel: 'Formatos:',
      limitsLabel: 'Límites:',
      limitsValue: (m, s, z) => `Máx. ${m} archivos · ${s} c/u · ${z} ZIP (STORE sin compresión)`,
      languageLabel: 'Idioma',
      howToTitle: 'Cómo usar',
      howToSteps: [
        'Añade archivos PDF, imagen, TXT, CSV o XLSX mediante selección múltiple, arrastrar y soltar o carpeta.',
        'Configura la estructura de carpetas virtuales (tipo, año, año/mes o personalizada) y reglas de renombrado.',
        'Opcionalmente ejecuta el análisis SHA-256 para revisar duplicados exactos y elegir qué incluir.',
        'Revisa el árbol virtual y descarga el ZIP sin compresión (STORE) junto con el informe TXT/CSV.',
      ],
      useCasesTitle: 'Casos habituales',
      useCases: [
        'Clasificar contratos PDF, fotografías y hojas CSV/XLSX en una sola pasada.',
        'Detectar copias idénticas por contenido (SHA-256), sin depender del nombre.',
        'Generar un paquete organizado con registro detallado en TXT/CSV.',
      ],
      limitationsTitle: 'Limitaciones importantes',
      limitations: [
        'El navegador no expone la fecha de creación; solo se usan la fecha de modificación y la fecha del nombre.',
        'No se mueve ni borra ningún archivo original de tu dispositivo.',
        'El ZIP emplea PKZIP STORE sin compresión: mantiene el tamaño original con rapidez y nombres UTF-8.',
        'Formatos no compatibles, archivos vacíos o mayores de 50 MB se excluyen automáticamente del ZIP.',
      ],
      privacyNote: 'Todo el proceso se ejecuta en la memoria de tu navegador sin subir archivos a servidores.',
      faqTitle: 'Preguntas frecuentes',
      faqs: [
        {q: '¿El ZIP reduce el tamaño de los archivos?', a: 'No. Actualmente se usa PKZIP STORE sin compresión para cuidar la memoria con PDFs y fotos.'},
        {q: '¿Se borran los duplicados automáticamente?', a: 'No. Solo se agrupan coincidencias exactas de SHA-256 y tú decides qué incluir.'},
        {q: '¿Se conservan tildes, ñ y nombres Unicode?', a: 'Sí, mediante el indicador UTF-8 (0x0800) en las cabeceras ZIP.'},
      ],
      relatedTitle: 'Más herramientas',
      viewAll: 'Ver todo',
    },
  },
};

export const ORGANIZER_SUPPORTED_LOCALES: GlobalLocaleCode[] = [
  'ko-KR',
  'en-US',
  'en-GB',
  'de-DE',
  'ja-JP',
  'zh-CN',
  'fr-FR',
  'en-CA',
  'fr-CA',
  'en-AU',
  'en-IN',
  'pt-BR',
  'es-ES',
];

export function getOrganizerI18n(locale: GlobalLocaleCode): OrganizerLocalePack {
  return ORGANIZER_I18N[locale] ?? ORGANIZER_I18N['ko-KR'];
}
