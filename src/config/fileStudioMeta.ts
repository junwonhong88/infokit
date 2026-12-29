export type FileStudioSlug =
  | 'pdf-merge'
  | 'pdf-split'
  | 'pdf-organizer'
  | 'file-renamer'
  | 'image-to-pdf'
  | 'pdf-to-image'
  | 'pdf-compress'
  | 'organizer';

export interface FileStudioFaq {
  q: string;
  a: string;
}

export interface FileStudioToolMeta {
  slug: FileStudioSlug;
  id: string;
  path: string;
  title: string;
  shortDesc: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  supportedFormats: string;
  limits: string;
  howToSteps: string[];
  useCases: string[];
  limitations: string[];
  privacyNote: string;
  faqs: FileStudioFaq[];
  related: FileStudioSlug[];
}

export const FILE_STUDIO_HUB_META = {
  path: '/platform/file-studio',
  title: '인포킷 파일 스튜디오 – 문서 정리 작업실',
  tagline: '서버 업로드 없이 브라우저에서 바로 처리하는 무료 PDF·이미지·통합 파일 정리 도구 8종',
  seoTitle: '파일 스튜디오 (문서 정리 작업실) – 무료 PDF 합치기·분할·정리·압축·통합 정리 | 인포킷',
  seoDescription:
    'PDF 합치기, 분할, 페이지 순서 변경·회전, 파일명 일괄 변경, 이미지↔PDF 변환, PDF 용량 줄이기, 통합 파일 정리(폴더 분류·SHA-256 중복·ZIP)를 브라우저에서 무료로 처리하세요.',
  description:
    '계약서·증빙·보고서·스캔 이미지를 외부 서버로 전송하지 않고 기기 내 브라우저 메모리에서 직접 정리할 수 있는 실무 전용 문서 작업실입니다.',
  faqs: [
    {
      q: '업로드한 PDF나 이미지가 외부 서버에 저장되나요?',
      a: '아니요. 인포킷 파일 스튜디오의 모든 도구는 브라우저 메모리 안에서만 처리되며 파일 데이터와 파일명이 외부 서버나 분석 도구로 전송되지 않습니다.',
    },
    {
      q: '기존 PDF 도구(/pdf-merge 등)와 무엇이 다른가요?',
      a: '기존 빠른 유틸리티 URL은 그대로 유지되며, 파일 스튜디오는 썸네일 미리보기·페이지 회전/삭제·다중 구간 분할·파일명 일괄 변경·이미지 XObject 재압축까지 실무 워크플로에 맞춘 통합 작업실입니다.',
    },
    {
      q: '암호화된 PDF도 처리할 수 있나요?',
      a: '브라우저 내 보안 및 표준 라이브러리 제약으로 암호(비밀번호)가 걸린 PDF는 직접 해제하지 않습니다. 사용 전 암호를 해제한 사본으로 작업해 주세요.',
    },
  ] as FileStudioFaq[],
};

export const FILE_STUDIO_TOOLS: FileStudioToolMeta[] = [
  {
    slug: 'pdf-merge',
    id: 'fs-pdf-merge',
    path: '/platform/file-studio/pdf-merge',
    title: 'PDF 합치기',
    shortDesc: '여러 PDF를 드래그 순서대로 하나의 문서로 안전하게 병합합니다.',
    tagline: '제출 서류·견적·영수증 PDF를 원하는 순서대로 한 파일로 결합',
    seoTitle: 'PDF 합치기 (무료·서버 업로드 없음) – 파일 스튜디오 | 인포킷',
    seoDescription:
      '여러 개의 PDF 파일을 브라우저에서 드래그 앤 드롭으로 순서를 정해 하나의 PDF로 합칩니다. 암호화·손상·용량 초과 사전 검증과 원본 파일 보존을 지원합니다.',
    supportedFormats: 'PDF (.pdf) 여러 파일',
    limits: '파일당 최대 50MB · 합계 최대 100MB · 최대 500페이지',
    howToSteps: [
      '합칠 PDF 파일 2개 이상을 드래그 앤 드롭하거나 파일 선택 버튼으로 추가합니다.',
      '목록에서 각 파일의 페이지 수와 용량을 확인하고, 드래그 또는 위·아래 이동 버튼으로 병합 순서를 조정합니다.',
      '필요 없는 파일은 제거한 뒤 “PDF 합치기” 버튼을 눌러 완료된 단일 PDF를 다운로드합니다.',
    ],
    useCases: [
      '입사 지원 시 이력서·자기소개서·경력증명서 PDF를 1개 제출본으로 합칠 때',
      '월말 경비 정산에서 영수증·거래명세서 스캔 PDF를 날짜순으로 묶을 때',
      '부서별 회의 자료를 취합해 통합 보고서 PDF로 배포할 때',
    ],
    limitations: [
      '암호로 보호되거나 손상된 PDF는 병합할 수 없으며, 오류가 발생한 파일명을 안내합니다.',
      '브라우저 메모리 보호를 위해 총 100MB·500페이지를 초과하는 작업은 제한됩니다.',
      '기존 전자서명이나 양식 스크립트가 포함된 PDF는 병합 후 서명 유효성이 해제될 수 있습니다.',
    ],
    privacyNote: '선택한 PDF 파일은 브라우저 메모리에서만 결합되며 외부 서버나 GA4로 파일명·내용이 전송되지 않습니다.',
    faqs: [
      {
        q: '합친 PDF의 원본 파일이 변경되나요?',
        a: '아니요. 원본 파일은 읽기 전용으로만 참조되며, 병합 결과는 새 파일로 다운로드됩니다.',
      },
      {
        q: '병합 순서를 모바일에서도 바꿀 수 있나요?',
        a: '네. 드래그 앤 드롭 외에도 각 항목의 위로/아래로 이동 버튼으로 순서를 쉽게 조정할 수 있습니다.',
      },
    ],
    related: ['pdf-organizer', 'pdf-split', 'pdf-compress'],
  },
  {
    slug: 'pdf-split',
    id: 'fs-pdf-split',
    path: '/platform/file-studio/pdf-split',
    title: 'PDF 분할',
    shortDesc: '전체 페이지 썸네일을 보며 범위 추출·다중 구간 분할·개별 저장을 실행합니다.',
    tagline: '필요한 페이지나 여러 구간만 정확하게 골라 별도 PDF로 분리',
    seoTitle: 'PDF 분할 – 페이지 범위·다중 구간·개별 추출 (무료) | 인포킷',
    seoDescription:
      'PDF 페이지 썸네일 미리보기와 함께 페이지 범위 추출(1-3, 5), 다중 구간 분할(1-2; 3-5), 페이지별 개별 분할을 브라우저에서 무료로 처리합니다.',
    supportedFormats: 'PDF (.pdf) 단일 파일',
    limits: '최대 50MB · 미리보기 썸네일 최대 60페이지 · 개별 분할 최대 100페이지',
    howToSteps: [
      '분할할 PDF 파일을 불러와 페이지 썸네일과 총 페이지 수를 확인합니다.',
      '“단일 범위 추출”, “여러 구간 분할”, “개별 페이지 분할” 중 원하는 방식을 선택합니다.',
      '썸네일을 클릭하거나 범위(예: 1-3, 5 또는 1-2; 3-4)를 입력한 뒤 결과 PDF를 생성해 다운로드합니다.',
    ],
    useCases: [
      '수십 쪽짜리 계약서에서 서명·별지 페이지만 발췌해 공유할 때',
      '1개의 스캔 묶음 PDF를 거래처별 구간(1-2; 3-5; 6-8)으로 나눠 저장할 때',
      '발표 자료 PDF에서 필요한 슬라이드 1장씩만 개별 파일로 분리할 때',
    ],
    limitations: [
      '페이지 범위 역전(예: 5-2), 빈 입력, 전체 페이지 수 초과 입력은 실행 전 즉시 차단됩니다.',
      '60페이지가 넘는 대용량 PDF는 메모리 절약을 위해 썸네일은 앞 60페이지만 표시하되 범위 입력으로는 전체 페이지를 추출할 수 있습니다.',
    ],
    privacyNote: '분할된 모든 PDF는 로컬 메모리에서 Blob으로 생성되며 다운로드 후 브라우저를 닫으면 메모리에서 해제됩니다.',
    faqs: [
      {
        q: '여러 구간 분할은 어떻게 입력하나요?',
        a: '세미콜론(;)으로 구간을 구분하세요. 예를 들어 1-2; 3-5; 6 처럼 입력하면 3개의 독립된 PDF 파일이 생성됩니다.',
      },
      {
        q: '같은 페이지를 두 번 입력하면 어떻게 되나요?',
        a: '단일 범위 추출에서는 중복 페이지를 자동으로 제외하고 처음 등장한 순서를 유지합니다.',
      },
    ],
    related: ['pdf-organizer', 'pdf-merge', 'pdf-to-image'],
  },
  {
    slug: 'pdf-organizer',
    id: 'fs-pdf-organizer',
    path: '/platform/file-studio/pdf-organizer',
    title: 'PDF 페이지 정리',
    shortDesc: '썸네일로 순서를 바꾸고 회전·삭제·선택 추출 후 새 PDF로 저장합니다.',
    tagline: '거꾸로 스캔된 페이지 회전, 불필요한 빈 페이지 삭제, 드래그·버튼 순서 재배치',
    seoTitle: 'PDF 페이지 정리 – 순서 변경·회전·삭제·선택 추출 | 인포킷',
    seoDescription:
      'PDF 페이지 썸네일을 드래그 앤 드롭 또는 이동 버튼으로 재배열하고, 90° 회전·페이지 삭제·선택 추출을 거쳐 정확한 순서의 PDF로 다운로드하세요.',
    supportedFormats: 'PDF (.pdf) 단일 파일',
    limits: '최대 50MB · 썸네일 미리보기 최대 80페이지',
    howToSteps: [
      '정리할 PDF 파일을 불러오면 각 페이지가 썸네일 카드로 표시됩니다.',
      '드래그 앤 드롭 또는 “앞으로/뒤로” 버튼으로 순서를 바꾸고, “90° 회전”, “삭제”, “선택”을 적용합니다.',
      '“현재 순서로 저장” 또는 “선택한 페이지만 추출”을 눌러 최종 PDF를 다운로드합니다.',
    ],
    useCases: [
      '스캐너에 양면 순서가 섞인 문서를 올바른 페이지 순서로 맞출 때',
      '가로로 누워 스캔된 영수증·도면 페이지만 골라 90° 또는 180° 회전할 때',
      '출력 시 불필요한 백지·안내 페이지를 삭제한 최종 배포본을 만들 때',
    ],
    limitations: [
      '회전 정보는 각 페이지의 기존 회전값에 누적 적용되어 저장됩니다.',
      '80페이지를 초과하는 문서는 브라우저 속도 유지를 위해 PDF 분할 도구로 나눈 뒤 정리하는 것을 권장합니다.',
    ],
    privacyNote: '썸네일 캔버스와 페이지 데이터는 기기 내부에서만 렌더링되고 외부로 전송되지 않습니다.',
    faqs: [
      {
        q: '실수로 삭제한 페이지를 되돌릴 수 있나요?',
        a: '네. 하단 “삭제된 페이지” 목록에서 “복원” 버튼을 누르거나 “원래 상태로 되돌리기”를 눌러 복구할 수 있습니다.',
      },
      {
        q: '화면 순서와 저장된 PDF 페이지 순서가 일치하나요?',
        a: '네. 저장 시 현재 화면 배열 그대로 페이지 인덱스와 누적 회전 각도를 적용해 새 PDF를 생성합니다.',
      },
    ],
    related: ['pdf-split', 'pdf-merge', 'pdf-compress'],
  },
  {
    slug: 'file-renamer',
    id: 'fs-file-renamer',
    path: '/platform/file-studio/file-renamer',
    title: '파일명 일괄 변경',
    shortDesc: '접두어·접미어·날짜·순번 규칙으로 새 파일명을 미리보고 중복을 감지합니다.',
    tagline: '원본을 덮어쓰지 않고 규칙적인 파일명 목록·실행 스크립트를 안전하게 생성',
    seoTitle: '파일명 일괄 변경 – 접두어·순번·날짜·중복 감지·목록 다운로드 | 인포킷',
    seoDescription:
      '여러 파일의 이름에 접두어·접미어·자동 순번·날짜 형식을 적용해 미리보고, 확장자 보존과 중복 파일명 자동 감지 후 CSV 목록 및 일괄 변경 스크립트를 다운로드하세요.',
    supportedFormats: '모든 파일 형식 (이름·크기 메타데이터만 읽음)',
    limits: '최대 500개 파일 (파일 본문은 읽지 않아 용량 부담 없음)',
    howToSteps: [
      '이름 규칙을 정리할 파일들을 한 번에 선택하거나 끌어다 놓습니다.',
      '접두어, 접미어, 순번 시작값·자릿수, 날짜 형식, 문자열 바꾸기 옵션을 설정하고 실시간 미리보기를 확인합니다.',
      '중복 경고가 없는지 점검한 뒤 변경 목록(CSV) 또는 로컬 실행 스크립트(.ps1/.sh)를 다운로드합니다.',
    ],
    useCases: [
      '현장 사진 수십 장을 “2026-12-27_점검_001.jpg” 형식으로 정리할 때',
      '제출용 서류를 “지원자명_증빙_01.pdf” 규칙으로 통일할 때',
      '파일명 충돌(중복) 여부를 사전에 점검하고 관리 대장 CSV로 남길 때',
    ],
    limitations: [
      '브라우저 보안 정책상 사용자 PC의 원본 파일명을 직접 덮어쓸 수 없습니다. 대신 CSV 목록과 Windows/macOS·Linux용 로컬 이름 변경 스크립트를 제공합니다.',
      '운영체제에서 금지하는 특수문자(< > : " / \\ | ? *)는 자동으로 밑줄(_)로 치환됩니다.',
    ],
    privacyNote: '파일 본문 내용을 열거나 업로드하지 않으며 파일명과 크기 정보만 브라우저 메모리에서 조합합니다.',
    faqs: [
      {
        q: '기존 파일 확장자(.pdf, .jpg 등)는 유지되나요?',
        a: '네. 기본적으로 “기존 확장자 보존”이 켜져 있어 이름 본문만 규칙에 맞게 변경됩니다.',
      },
      {
        q: '중복 파일명이 발생하면 어떻게 표시되나요?',
        a: '대소문자를 구분하지 않고 충돌하는 항목을 빨간색 경고 배지와 상단 요약으로 즉시 표시합니다.',
      },
    ],
    related: ['pdf-merge', 'image-to-pdf', 'pdf-split'],
  },
  {
    slug: 'image-to-pdf',
    id: 'fs-image-to-pdf',
    path: '/platform/file-studio/image-to-pdf',
    title: '이미지 → PDF 변환',
    shortDesc: 'JPG·PNG 이미지 여러 장을 순서대로 정렬해 A4 또는 원본 크기 PDF로 만듭니다.',
    tagline: '영수증·서류 사진·도표를 페이지 방향과 여백에 맞춰 깔끔한 PDF로 변환',
    seoTitle: '이미지 PDF 변환 (JPG·PNG → PDF) – A4·여백·순서 변경 | 인포킷',
    seoDescription:
      '여러 장의 JPG·PNG 이미지를 브라우저에서 순서대로 정렬하고 A4/원본 크기, 세로/가로 방향, 여백을 설정해 무료 PDF로 변환·다운로드하세요.',
    supportedFormats: 'JPG/JPEG (.jpg, .jpeg), PNG (.png)',
    limits: '최대 60장 · 총 용량 최대 80MB',
    howToSteps: [
      '변환할 JPG 또는 PNG 이미지를 선택하거나 드래그 앤 드롭으로 추가합니다.',
      '드래그 또는 이동 버튼으로 페이지 순서를 조정하고, 용지 크기(A4/원본 맞춤)·방향(세로/가로)·여백을 선택합니다.',
      '“PDF 생성 및 다운로드” 버튼을 눌러 변환된 문서를 저장합니다.',
    ],
    useCases: [
      '스마트폰으로 찍은 신분증·통장사본·영수증 사진을 1개 A4 PDF로 제출할 때',
      '디자인 시안 PNG 여러 장을 포트폴리오 검토용 PDF로 묶을 때',
      '가로형 표·차트 이미지를 가로 A4 PDF로 여백 있게 출력할 때',
    ],
    limitations: [
      'WEBP·HEIC·SVG 형식은 현재 지원하지 않으며 JPG·PNG 파일만 매직 바이트 검사 후 허용됩니다.',
      '고해상도 원본 사진을 수십 장 넣으면 PDF 용량이 커질 수 있으므로 필요 시 PDF 용량 줄이기 도구를 함께 사용하세요.',
    ],
    privacyNote: '미리보기 썸네일 Object URL은 항목 제거 및 화면 이탈 시 자동으로 revoke 해제되어 메모리를 안전하게 관리합니다.',
    faqs: [
      {
        q: '“이미지 크기에 맞춤”과 “A4”의 차이는 무엇인가요?',
        a: 'A4는 인쇄 표준 용지(210×297mm) 안에 비율을 유지해 배치하고, 이미지 크기에 맞춤은 각 이미지의 실제 픽셀 비율에 딱 맞는 페이지 크기를 생성합니다.',
      },
      {
        q: '세로 사진과 가로 사진을 함께 넣으면 어떻게 되나요?',
        a: '비율이 깨지지 않도록 지정한 페이지 영역 안에 가운데 정렬로 축소 배치됩니다.',
      },
    ],
    related: ['pdf-to-image', 'pdf-compress', 'pdf-merge'],
  },
  {
    slug: 'pdf-to-image',
    id: 'fs-pdf-to-image',
    path: '/platform/file-studio/pdf-to-image',
    title: 'PDF → 이미지 변환',
    shortDesc: 'PDF의 전체 또는 선택 페이지를 고해상도 PNG·JPG 이미지로 추출합니다.',
    tagline: '문서 페이지를 PPT·메신저·웹 업로드용 PNG 또는 JPG로 선명하게 저장',
    seoTitle: 'PDF 이미지 변환 (PDF → PNG·JPG) – 해상도·선택 페이지 추출 | 인포킷',
    seoDescription:
      'pdfjs-dist 렌더링 엔진을 사용해 PDF의 원하는 페이지만 골라 PNG 또는 JPG 이미지로 변환합니다. 해상도 배율과 JPEG 품질 조절을 브라우저에서 무료로 지원합니다.',
    supportedFormats: 'PDF (.pdf) 단일 파일',
    limits: '최대 50MB · 한 번에 최대 30페이지 추출',
    howToSteps: [
      '변환할 PDF 파일을 업로드해 전체 페이지 수를 확인합니다.',
      '출력 형식(PNG/JPG), 해상도 배율(1x~3x), 필요 시 JPEG 품질과 추출 페이지 범위(예: 1-3, 5)를 지정합니다.',
      '렌더링 완료 후 각 이미지를 미리 확인해 개별 저장하거나 순차적으로 모두 다운로드합니다.',
    ],
    useCases: [
      'PDF 카탈로그나 공고문의 특정 페이지를 메신저·블로그 첨부용 이미지로 바꿀 때',
      '발표 자료 PDF 슬라이드를 2x~3x 선명한 PNG로 추출해 문서에 삽입할 때',
      '투명도가 필요 없는 사진형 문서를 JPG로 가볍게 저장할 때',
    ],
    limitations: [
      '고배율(3x)로 많은 페이지를 동시에 추출하면 브라우저 메모리를 크게 사용하므로 1회 최대 30페이지로 제한합니다.',
      '일부 특수 폰트나 손상된 임베드 글꼴이 포함된 PDF는 시스템 대체 글꼴로 표시될 수 있습니다.',
    ],
    privacyNote: '렌더링은 브라우저 내 캔버스와 pdfjs-dist 워커에서 수행되며 생성된 이미지 URL은 초기화·이탈 시 즉시 해제됩니다.',
    faqs: [
      {
        q: 'PNG와 JPG 중 무엇을 선택하면 좋나요?',
        a: '글자와 선이 많은 문서·표는 PNG가 선명하고, 사진·배경이 많은 스캔 문서는 JPG(품질 80~90%)가 용량이 훨씬 작습니다.',
      },
      {
        q: '특정 페이지만 뽑을 수 있나요?',
        a: '네. 페이지 범위 입력란에 1, 3-5 처럼 입력하면 지정한 페이지만 빠르게 렌더링합니다.',
      },
    ],
    related: ['image-to-pdf', 'pdf-split', 'pdf-organizer'],
  },
  {
    slug: 'pdf-compress',
    id: 'fs-pdf-compress',
    path: '/platform/file-studio/pdf-compress',
    title: 'PDF 용량 줄이기',
    shortDesc: '텍스트·벡터를 보존하는 이미지 재압축과 무손실 최적화를 우선 제공합니다.',
    tagline: '제출 용량 제한을 맞추기 전, 원본 텍스트 품질을 지키며 안전하게 용량 비교',
    seoTitle: 'PDF 용량 줄이기 (텍스트 보존 이미지 재압축·무손실 최적화) | 인포킷',
    seoDescription:
      'PDF 내 포함된 JPEG 이미지 XObject를 재압축해 텍스트·벡터 품질을 유지하며 용량을 줄입니다. 전후 크기 비교와 압축 불가 문서 안내, 선택형 전체 이미지화 옵션을 제공합니다.',
    supportedFormats: 'PDF (.pdf) 단일 파일',
    limits: '최대 50MB · 전체 이미지화(선택 옵션) 최대 30페이지',
    howToSteps: [
      '용량을 줄일 PDF 파일을 선택합니다.',
      '기본값인 “이미지 재압축(텍스트 보존)” 또는 “무손실 구조 최적화”를 선택하고 품질을 조정합니다.',
      '압축 전후 용량과 감소율을 확인하고, 실제로 줄어든 경우에만 압축본을 다운로드합니다.',
    ],
    useCases: [
      '스캔 사진·첨부 JPG가 많이 들어 있어 이메일 첨부 한도를 넘긴 PDF를 줄일 때',
      '텍스트 검색·복사 기능을 유지한 채 제출용 보고서 크기를 최적화할 때',
      '압축 결과가 원본보다 커지는지 사전에 비교해 불필요한 화질 저하를 막을 때',
    ],
    limitations: [
      '순수 텍스트·벡터 PDF나 JPEG이 아닌 특수 압축(JBIG2/JPX) 이미지는 브라우저 내 이미지 재압축으로 줄어들지 않을 수 있으며, 이 경우 결과를 명확히 안내합니다.',
      '“전체 이미지화 재압축” 옵션은 모든 페이지를 사진으로 바꾸므로 텍스트 선택·검색이 불가능해집니다. 반드시 필요한 경우에만 직접 선택하세요.',
    ],
    privacyNote: '재압축 연산과 전후 크기 비교는 모두 기기 메모리에서 이뤄지며 압축 전 원본 파일은 변경되지 않습니다.',
    faqs: [
      {
        q: '압축 후 파일이 오히려 커지면 어떻게 되나요?',
        a: '전후 용량을 비교해 원본 이하로 줄어들지 않았다면 원본을 유지하도록 명확히 안내하며, 불필요한 덮어쓰기를 방지합니다.',
      },
      {
        q: '왜 텍스트가 많은 PDF는 용량이 잘 안 줄어드나요?',
        a: '텍스트와 벡터 도형은 원래 용량이 매우 작고 이미 압축되어 있기 때문입니다. 텍스트 품질을 유지하면서 무조건 이미지화하면 오히려 더 커지거나 글자가 흐려질 수 있습니다.',
      },
    ],
    related: ['pdf-merge', 'pdf-split', 'image-to-pdf'],
  },
  {
    slug: 'organizer',
    id: 'fs-organizer',
    path: '/platform/file-studio/organizer',
    title: '통합 파일 정리 작업실',
    shortDesc: 'PDF·이미지·TXT·CSV·XLSX 파일을 자동 분류하고 일괄 이름 변경·중복 검사 후 가상 폴더 ZIP으로 정리합니다.',
    tagline: '흩어진 문서·사진·데이터 파일을 브라우저 안에서 한 번에 분류·검증·패키징하는 통합 워크벤치',
    seoTitle: '통합 파일 정리 작업실 – PDF·사진·CSV·XLSX 자동 분류·중복 검사·ZIP | 인포킷',
    seoDescription:
      'PDF, JPG, PNG, WebP, TXT, CSV, XLSX 파일을 서버 업로드 없이 자동 분류하고 날짜·순번 이름 변경, SHA-256 내용 기반 중복 검사, 가상 폴더 미리보기, ZIP 및 TXT/CSV 정리 보고서를 생성하세요.',
    supportedFormats: 'PDF, JPG/JPEG, PNG, WebP, TXT, CSV, XLSX',
    limits: '최대 200개 파일 · 파일당 50MB · ZIP 합계 최대 180MB (무압축 STORE)',
    howToSteps: [
      '정리할 PDF·이미지·TXT·CSV·XLSX 파일을 여러 개 선택하거나 드래그 앤 드롭(지원 브라우저는 폴더 선택 가능)으로 등록합니다.',
      '파일 형식별·연도별·연·월별·사용자 정의 폴더 규칙과 접두어·접미어·순번·날짜·치환 이름 규칙을 설정합니다.',
      '필요 시 SHA-256 내용 기반 중복 검사를 실행해 완전히 동일한 파일만 확인하고 ZIP 포함 여부를 직접 선택합니다.',
      '가상 폴더 트리를 미리 확인한 뒤 무압축 ZIP(PKZIP STORE) 다운로드와 TXT·CSV 정리 보고서를 저장합니다.',
    ],
    useCases: [
      '프로젝트 폴더에 뒤섞인 계약서 PDF, 현장 사진 JPG/PNG, 정산 CSV/XLSX를 한 번에 분류해 보관할 때',
      '중복 저장된 PDF·문서·사진을 파일명이 아닌 실제 내용(SHA-256) 기준으로 찾아 정리할 때',
      '팀 공유·제출용으로 폴더 구조와 파일명을 통일한 뒤 ZIP과 변경 대장(CSV/TXT)까지 함께 남길 때',
    ],
    limitations: [
      '브라우저 보안 정책상 파일의 실제 생성일은 제공되지 않으므로 브라우저 수정일과 파일명에서 추출한 날짜만 사용합니다.',
      '원본 PC의 파일을 직접 이동하거나 삭제하지 않으며, 결과는 새 가상 폴더 구조의 ZIP 파일로 내려받습니다.',
      'ZIP 생성은 파일 크기를 줄이는 압축이 아닌 PKZIP 무압축 저장(STORE, 메서드 0) 방식입니다. 150MB 이상은 모바일·저메모리 기기에서 분할 작업을 권장하며, 최대 180MB로 제한됩니다.',
      '지원하지 않는 확장자나 50MB 초과 파일, 0 Bytes 빈 파일은 목록에 표시되지만 ZIP에서 자동 제외됩니다.',
    ],
    privacyNote: '파일 등록, 미리보기, SHA-256 해시 계산, 무압축 ZIP(STORE) 패키징과 보고서 생성까지 모든 과정은 기기 내 브라우저 메모리에서만 처리되며 외부 서버나 GA4로 파일명·내용이 전송되지 않습니다.',
    faqs: [
      {
        q: 'ZIP 다운로드 시 파일 용량이 압축되어 줄어드나요?',
        a: '아니요. 현재 PKZIP 무압축 저장(STORE) 방식을 사용하므로 원본 크기를 거의 그대로 유지한 채 가상 폴더 구조만 빠르게 하나로 묶습니다. UTF-8 플래그(0x0800)로 한글 및 유니코드 파일명을 보존하며, 향후 선택형 압축(DEFLATE)을 추가할 수 있습니다.',
      },
      {
        q: '파일명이나 용량이 같으면 자동으로 중복 파일로 삭제되나요?',
        a: '아니요. 파일명이나 크기만 같아서는 중복으로 판단하지 않으며, 사용자가 직접 실행한 SHA-256 내용 해시가 100% 일치할 때만 중복 그룹으로 표시합니다. 어떤 파일도 자동 삭제하지 않으며 ZIP 포함 여부를 직접 선택합니다.',
      },
    ],
    related: ['file-renamer', 'pdf-merge', 'pdf-organizer'],
  },
];

export interface StudioWorkedExample {
  scenario: string;
  input: string;
  output: string;
}

export const FILE_STUDIO_EXAMPLES: Record<FileStudioSlug, StudioWorkedExample> = {
  'pdf-merge': {
    scenario: '입사·지원 제출 서류 통합',
    input: '이력서.pdf (2쪽) + 자기소개서.pdf (1쪽) + 경력증명서.pdf (1쪽) 드래그 순서 정렬',
    output: '총 4쪽짜리 단일 PDF 1개로 병합 다운로드 (원본 3개 파일은 변경되지 않음)',
  },
  'pdf-split': {
    scenario: '스캔 묶음 PDF에서 거래처별 발췌',
    input: '12쪽 월말 스캔본 PDF → 다중 구간 입력: 1-3; 4-7; 8-12',
    output: '구간별 3개 PDF 파일(3쪽·4쪽·5쪽)로 각각 분리 저장',
  },
  'pdf-organizer': {
    scenario: '방향이 섞인 계약서 스캔본 보정',
    input: '5쪽 PDF에서 2쪽 90° 회전, 4쪽 빈 페이지 삭제, 3쪽을 2쪽 앞으로 이동',
    output: '정렬·회전·삭제가 반영된 4쪽짜리 정리본 PDF 다운로드',
  },
  'file-renamer': {
    scenario: '영수증·증빙 파일명 규칙 통일',
    input: 'IMG_2041.jpg, scan01.pdf → 접두어 "2026_경비_", 3자리 순번(001부터) 지정',
    output: '2026_경비_001.jpg, 2026_경비_002.pdf 미리보기 및 변경 대장 CSV/스크립트 제공',
  },
  'image-to-pdf': {
    scenario: '모바일로 촬영한 증빙 사진 문서화',
    input: 'JPG 사진 4장 추가 → A4 세로 · 여백 보통 · 비율 맞춤 선택',
    output: '4쪽 A4 PDF 1개로 변환 저장 (이메일·포털 제출용 규격 맞춤)',
  },
  'pdf-to-image': {
    scenario: '보고서 표지를 발표용 이미지로 추출',
    input: '10쪽 발표자료 PDF → 1, 3쪽 선택 · PNG 형식 · 해상도 배율 설정',
    output: '선명한 개별 PNG 이미지 2장(또는 ZIP 묶음)으로 다운로드',
  },
  'pdf-compress': {
    scenario: '고용량 스캔 PDF 업로드 용량 절감',
    input: '이미지가 많이 포함된 18MB 스캔 PDF → 압축 수준 선택 후 실행',
    output: '전후 용량과 절감률(%)을 비교한 뒤 경량화된 PDF 다운로드',
  },
  organizer: {
    scenario: '프로젝트 종료 후 문서·사진·정산표 일괄 정리',
    input: 'PDF 8개 + 현장 JPG 24개 + CSV/XLSX 3개 등록 → 형식별 폴더 + SHA-256 중복 검사 실행',
    output: '폴더 분류·중복 확인이 끝난 ZIP 묶음과 TXT/CSV 정리 보고서 동시 다운로드',
  },
};

export const FILE_STUDIO_SLUGS: FileStudioSlug[] = FILE_STUDIO_TOOLS.map((t) => t.slug);

export function isFileStudioSlug(value: string): value is FileStudioSlug {
  return FILE_STUDIO_SLUGS.includes(value as FileStudioSlug);
}

export function getFileStudioToolBySlug(slug: FileStudioSlug): FileStudioToolMeta | undefined {
  return FILE_STUDIO_TOOLS.find((t) => t.slug === slug);
}
