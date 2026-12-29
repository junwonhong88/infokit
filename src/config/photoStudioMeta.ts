export type PhotoStudioSlug =
  | 'resizer'
  | 'compressor'
  | 'converter'
  | 'duplicate-finder'
  | 'similar-finder'
  | 'renamer'
  | 'contact-sheet';

export interface PhotoStudioFaq {
  q: string;
  a: string;
}

export interface PhotoStudioToolMeta {
  slug: PhotoStudioSlug;
  id: string;
  path: string;
  title: string;
  shortDesc: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  supportedFormats: string;
  limits: string;
  intro: string;
  howToSteps: string[];
  useCases: string[];
  limitations: string[];
  privacyNote: string;
  faqs: PhotoStudioFaq[];
  related: PhotoStudioSlug[];
}

export const PHOTO_STUDIO_HUB_META = {
  path: '/platform/photo-studio',
  title: '인포킷 사진 작업실 – 브라우저 사진 정리·변환 스튜디오',
  tagline: '외부 서버 업로드·AI API 없이 기기 안에서 바로 처리하는 무료 사진 전문 도구 7종',
  seoTitle: '사진 작업실 (Photo Studio) – 무료 사진 크기 조절·압축·변환·중복·유사 탐색 | 인포킷',
  seoDescription:
    '사진 크기 조절, 용량 줄이기, JPG·PNG·WebP 형식 변환, SHA-256 중복 사진 찾기, 지문 기반 유사 사진 찾기, 파일명 일괄 변경, 사진 모아보기를 브라우저에서 무료로 처리하세요.',
  description:
    '블로그·쇼핑몰·업무 보고서·개인 사진첩 정리에 필요한 핵심 이미지 작업을 외부 서버 전송 없이 브라우저 메모리에서 안전하게 수행합니다.',
  faqs: [
    {
      q: '사진 파일이나 위치 정보(GPS)가 서버로 전송되나요?',
      a: '아니요. 모든 이미지 디코딩·해시 비교·변환·ZIP 묶음은 사용자의 브라우저 메모리에서만 처리됩니다. 캔버스로 다시 저장되는 결과 이미지에서는 EXIF 및 GPS 위치 메타데이터가 자동으로 제거됩니다.',
    },
    {
      q: '원본 사진이 자동으로 수정되거나 삭제되나요?',
      a: '절대 그렇지 않습니다. 모든 작업은 원본 파일을 읽기 전용으로 참조해 새 결과 파일(또는 ZIP)로 내려받게 하며, 중복·유사 사진 도구도 삭제 기능이 아닌 확인용 후보 그룹만 안내합니다.',
    },
    {
      q: '유사 사진 찾기에 외부 AI가 사용되나요?',
      a: '아니요. 외부 AI API나 서버 없이 브라우저 내부에서 계산하는 Perceptual dHash(64비트 차이 해시)와 해밍 거리 알고리즘만으로 유사 후보를 비교합니다.',
    },
  ] as PhotoStudioFaq[],
};

export const PHOTO_STUDIO_TOOLS: PhotoStudioToolMeta[] = [
  {
    slug: 'resizer',
    id: 'ps-resizer',
    path: '/platform/photo-studio/resizer',
    title: '사진 크기 조절',
    shortDesc: '여러 사진의 해상도(px)를 비율 유지 또는 최대 너비·높이 기준으로 일괄 조절합니다.',
    tagline: 'JPG·PNG·WebP 여러 장을 한 번에 원하는 픽셀 크기로 맞추고 ZIP으로 저장',
    seoTitle: '사진 크기 조절 (일괄 리사이즈·비율 유지·ZIP 저장) – 사진 작업실 | 인포킷',
    seoDescription:
      'JPG, JPEG, PNG, WebP 여러 장의 가로·세로 픽셀 크기를 비율 유지 또는 최대 너비·높이 기준으로 일괄 조절하고 전후 해상도와 용량을 비교해 개별·ZIP으로 내려받으세요.',
    supportedFormats: 'JPG, JPEG, PNG, WebP',
    limits: '한 번에 최대 60장 · 파일당 최대 30MB',
    intro:
      '웹사이트 업로드 규격, 쇼핑몰 상세 이미지, 이메일 첨부, 문서 삽입용으로 여러 사진의 해상도를 한 번에 통일합니다. 직접 픽셀 값을 지정하거나 최대 너비·높이 한도를 설정해 비율 왜곡 없이 축소·조절할 수 있습니다.',
    howToSteps: [
      '크기를 바꿀 JPG·PNG·WebP 이미지들을 드래그 앤 드롭하거나 선택합니다.',
      '“직접 크기 지정” 또는 “최대 너비·높이 맞춤” 방식을 고르고 픽셀 값과 비율 유지 옵션을 설정합니다.',
      '“일괄 크기 조절 실행”을 눌러 전후 해상도·용량과 미리보기를 확인한 뒤 개별 또는 ZIP으로 내려받습니다.',
    ],
    useCases: [
      '스마트폰 고해상도 사진(4000px 이상)을 블로그용 1200px 너비로 통일할 때',
      '채용·관공서 포털의 가로×세로 픽셀 제한 규격에 맞춰 여러 이미지를 줄일 때',
      'PPT·보고서에 넣을 사진 크기를 미리 줄여 문서 전체 용량을 가볍게 만들 때',
    ],
    limitations: [
      '저해상도 이미지를 크게 확대하면 화질이 흐려질 수 있으므로 원본 크기 이하의 축소를 권장합니다.',
      'HEIC·RAW·GIF 애니메이션은 현재 지원하지 않으며 정지 이미지(JPG/PNG/WebP)만 처리합니다.',
      '캔버스 재렌더링 과정에서 원본 EXIF 및 GPS 촬영 정보는 유지되지 않습니다.',
    ],
    privacyNote: '모든 리사이즈 연산은 브라우저 캔버스에서만 진행되며 결과에서 GPS 등 민감 메타데이터가 제거됩니다.',
    faqs: [
      {
        q: '“최대 너비·높이 설정”은 비율 유지와 어떻게 다른가요?',
        a: '원본이 이미 지정한 최대 크기보다 작으면 무리하게 확대하지 않고 유지하며, 초과하는 사진만 가로세로 비율을 지켜 축소합니다.',
      },
      {
        q: '원본 파일 형식은 유지되나요?',
        a: '네. 기본적으로 각 이미지의 원본 형식(JPG/PNG/WebP)으로 저장되며, PNG 등 일부 파일은 픽셀 조절 후 용량이 달라질 수 있어 전후 용량을 함께 표시합니다.',
      },
    ],
    related: ['compressor', 'converter', 'contact-sheet'],
  },
  {
    slug: 'compressor',
    id: 'ps-compressor',
    path: '/platform/photo-studio/compressor',
    title: '사진 용량 줄이기',
    shortDesc: 'JPEG·WebP 품질 조절로 여러 사진 용량을 줄이고 절감률을 전후 비교합니다.',
    tagline: '전송·업로드 용량 제한에 맞춰 화질과 크기를 눈으로 비교하며 일괄 압축',
    seoTitle: '사진 용량 줄이기 (JPEG·WebP 품질 압축·전후 비교·ZIP) – 사진 작업실 | 인포킷',
    seoDescription:
      '여러 장의 JPEG·WebP 사진 품질을 조절해 용량을 줄이고 전후 크기·절감률과 미리보기를 확인하세요. PNG에는 부정확한 손실 품질 슬라이더를 제공하지 않으며 원본 증가 시 안내합니다.',
    supportedFormats: 'JPG, JPEG, WebP (PNG는 무손실 재인코딩 안내)',
    limits: '한 번에 최대 60장 · 파일당 최대 30MB',
    intro:
      'JPEG와 WebP 이미지는 손실 압축 품질(10~98%)을 조정해 파일 크기를 효과적으로 줄일 수 있습니다. PNG는 구조상 무손실 포맷이므로 손실 품질 슬라이더를 제공하지 않고, 용량을 더 줄여야 할 때 WebP 또는 JPG 변환을 안내합니다.',
    howToSteps: [
      '용량을 줄일 JPEG·WebP(또는 확인이 필요한 PNG) 이미지를 한 번에 추가합니다.',
      'JPEG·WebP 품질 슬라이더를 조정하고 “일괄 압축 실행”을 클릭합니다.',
      '전후 용량과 절감률(%)을 확인하고, 원본보다 커진 파일은 원본 유지 안내에 따라 개별 또는 ZIP으로 내려받습니다.',
    ],
    useCases: [
      '이메일·메신저 첨부 용량 제한에 걸린 사진 묶음을 빠르게 가볍게 만들 때',
      '웹페이지 로딩 속도를 높이기 위해 대용량 JPG 배너·썸네일을 압축할 때',
      '압축 품질 70~85% 구간에서 육안 화질 차이를 미리보기로 직접 점검할 때',
    ],
    limitations: [
      'PNG는 무손실 형식이므로 본 도구에서 손실 품질 조절을 제공하지 않습니다. 투명도가 불필요하면 “이미지 형식 변환”에서 JPG/WebP로 바꾸세요.',
      '이미 강하게 압축된 JPEG·WebP는 품질을 높게 잡으면 압축 후 용량이 원본보다 커질 수 있으며, 이 경우 명확히 안내합니다.',
      'EXIF 촬영 정보 및 GPS 위치 정보는 재인코딩 시 제거됩니다.',
    ],
    privacyNote: '원본 파일은 변경되지 않으며 압축 결과 생성 시 EXIF/GPS 위치 메타데이터는 포함되지 않습니다.',
    faqs: [
      {
        q: 'PNG 파일에 품질 슬라이더가 적용되지 않는 이유는 무엇인가요?',
        a: 'PNG는 무손실 압축 규격이라 브라우저 캔버스에서 품질 인자(quality)가 무시되기 때문입니다. 혼동을 막기 위해 JPEG·WebP에만 품질 설정을 적용합니다.',
      },
      {
        q: '압축 결과가 원본보다 커지면 어떻게 되나요?',
        a: '결과 카드에 “원본보다 커짐” 경고를 표시하며, 품질을 낮추거나 원본을 그대로 유지하도록 안내합니다.',
      },
    ],
    related: ['resizer', 'converter', 'duplicate-finder'],
  },
  {
    slug: 'converter',
    id: 'ps-converter',
    path: '/platform/photo-studio/converter',
    title: '이미지 형식 변환',
    shortDesc: 'JPG, PNG, WebP 형식 간 상호 변환과 투명 배경색 지정을 지원합니다.',
    tagline: '투명 PNG를 JPG로 바꿀 때 원하는 배경색을 채워 깔끔하게 일괄 변환',
    seoTitle: '이미지 형식 변환 (JPG·PNG·WebP 상호 변환·투명 배경색) – 사진 작업실 | 인포킷',
    seoDescription:
      'JPG, JPEG, PNG, WebP 이미지를 브라우저에서 상호 변환하세요. 투명 배경 이미지를 JPG로 변환할 때 배경색을 직접 지정하고, 전후 용량 비교와 개별·ZIP 다운로드를 제공합니다.',
    supportedFormats: '입력·출력: JPG/JPEG, PNG, WebP',
    limits: '한 번에 최대 60장 · 파일당 최대 30MB',
    intro:
      '웹 최적화에 유리한 WebP를 호환성이 높은 JPG·PNG로 바꾸거나, 반대로 용량을 줄이기 위해 PNG/JPG를 WebP로 일괄 변환합니다. 알파 채널(투명 배경)을 지원하지 않는 JPG로 변환할 때는 검정 배경 깨짐을 막기 위해 배경색을 선택할 수 있습니다.',
    howToSteps: [
      '변환할 JPG, PNG, WebP 이미지를 끌어다 놓거나 파일 선택 버튼으로 추가합니다.',
      '출력 형식(JPG/PNG/WebP), 필요 시 품질(JPG/WebP 전용), 투명 배경 채움색(JPG 선택 시)을 고릅니다.',
      '변환 후 미리보기와 전후 용량을 비교하고 개별 또는 ZIP으로 내려받습니다.',
    ],
    useCases: [
      '구형 문서 프로그램이나 관공서 포털이 WebP를 받지 않을 때 JPG·PNG로 변환할 때',
      '투명 배경 로고 PNG를 흰색 배경의 JPG 제출본으로 깔끔하게 바꿀 때',
      '쇼핑몰·블로그용 JPG/PNG 이미지를 가벼운 WebP로 일괄 전환할 때',
    ],
    limitations: [
      'HEIC, AVIF, TIFF, BMP, SVG, GIF 등 미지원 형식은 변환할 수 없으며 업로드 시 즉시 차단됩니다.',
      '투명도가 있는 이미지를 JPG로 바꾸면 투명 영역이 선택한 단색 배경으로 채워지며 다시 투명으로 되돌릴 수 없습니다.',
      '일부 구형 브라우저에서는 WebP 인코딩이 지원되지 않을 수 있으며, 미지원 시 오류로 안내합니다.',
    ],
    privacyNote: '형식 변환은 브라우저 캔버스에서 로컬 수행되며 EXIF·GPS 메타데이터는 결과 이미지에 복사되지 않습니다.',
    faqs: [
      {
        q: 'PNG의 투명 배경을 그대로 유지하려면 어떤 형식을 골라야 하나요?',
        a: 'PNG 또는 WebP를 선택하세요. JPG 규격은 투명도(알파 채널)를 지원하지 않아 선택한 배경색으로 채워집니다.',
      },
      {
        q: 'JPG를 PNG로 바꾸면 화질이 더 좋아지나요?',
        a: '아니요. 이미 손실 압축된 정보는 복원되지 않으며, PNG는 무손실 저장이라 파일 용량이 원본 JPG보다 크게 늘어나는 경우가 많습니다.',
      },
    ],
    related: ['compressor', 'resizer', 'renamer'],
  },
  {
    slug: 'duplicate-finder',
    id: 'ps-duplicate-finder',
    path: '/platform/photo-studio/duplicate-finder',
    title: '중복 사진 찾기',
    shortDesc: 'Web Crypto SHA-256 해시로 바이트 내용이 완전히 같은 사진만 정확히 찾습니다.',
    tagline: '파일명이 달라도 실제 파일 내용이 100% 동일한 중복 사진 그룹을 즉시 탐색',
    seoTitle: '중복 사진 찾기 (SHA-256 내용 비교·예상 절약 용량) – 사진 작업실 | 인포킷',
    seoDescription:
      '파일 이름이 아니라 Web Crypto API SHA-256 해시를 비교해 내용이 완전히 같은 중복 사진만 찾아냅니다. 중복 그룹, 해상도, 예상 절약 용량을 안전하게 확인하세요.',
    supportedFormats: 'JPG, JPEG, PNG, WebP',
    limits: '한 번에 최대 150장 · 파일당 최대 30MB',
    intro:
      '사진 백업 폴더나 다운로드 폴더를 정리할 때 파일명만 바꿔 저장된 복사본을 정확히 구분합니다. 브라우저 표준 Web Crypto API의 SHA-256 해시를 계산해 바이트 단위로 100% 일치하는 파일만 완전 중복으로 묶습니다.',
    howToSteps: [
      '중복 여부를 점검할 사진 여러 장을 한 번에 등록합니다.',
      '“SHA-256 중복 탐색 시작”을 누르면 각 파일의 암호학적 해시와 해상도를 로컬에서 계산합니다.',
      '동일 해시 그룹의 파일명·크기·해상도와 예상 절약 용량을 확인해 직접 폴더에서 정리합니다.',
    ],
    useCases: [
      '여러 기기에서 옮겨온 백업 사진 중 이름이 다른 동일 파일을 찾아낼 때',
      '정리 전 불필요한 중복 용량이 얼마나 되는지 사전에 파악할 때',
      '파일명이 우연히 같을 뿐 내용이 다른 사진을 잘못 지우지 않도록 확인할 때',
    ],
    limitations: [
      '크기를 줄였거나 재저장된 사진, 스크린샷 사본은 바이트가 달라 완전 중복으로 잡히지 않습니다. 이런 경우에는 “유사 사진 찾기”를 사용하세요.',
      '브라우저 보안 정책 및 데이터 안전을 위해 자동 삭제 기능을 제공하지 않습니다.',
      'SHA-256 해시 계산은 브라우저 내부에서만 수행되며 외부로 전송되지 않습니다.',
    ],
    privacyNote: '파일 데이터와 해시값은 어떠한 서버에도 전송되지 않으며 원본 삭제 권한을 요구하지 않습니다.',
    faqs: [
      {
        q: '파일명이 같으면 무조건 중복으로 표시되나요?',
        a: '아니요. 이름이 같아도 내용이 다르면 SHA-256 해시가 다르므로 중복으로 분류하지 않으며, 반대로 이름이 달라도 내용이 똑같으면 중복으로 찾아냅니다.',
      },
      {
        q: '예상 절약 용량은 어떻게 계산하나요?',
        a: '각 중복 그룹에서 원본 1장을 남기고 나머지 동일 사본들의 파일 크기를 합산해 계산합니다.',
      },
    ],
    related: ['similar-finder', 'renamer', 'contact-sheet'],
  },
  {
    slug: 'similar-finder',
    id: 'ps-similar-finder',
    path: '/platform/photo-studio/similar-finder',
    title: '유사 사진 찾기',
    shortDesc: '브라우저 내 Perceptual dHash 알고리즘으로 닮은 사진 후보 그룹을 찾습니다.',
    tagline: '연사 사진·리사이즈 사본·재압축 이미지를 AI 서버 없이 로컬 지문으로 비교',
    seoTitle: '유사 사진 찾기 (Perceptual dHash 로컬 분석·임계값 설정) – 사진 작업실 | 인포킷',
    seoDescription:
      '외부 AI API 없이 브라우저 내 64비트 Perceptual dHash 이미지 지문으로 닮은 사진 후보를 찾고, 유사도 점수·비교 화면·임계값 설정으로 안전하게 검토하세요.',
    supportedFormats: 'JPG, JPEG, PNG, WebP',
    limits: '한 번에 최대 100장 · 파일당 최대 30MB',
    intro:
      '완전 중복(SHA-256)으로는 잡히지 않는 크기 변경본, 압축 사본, 연속 촬영 사진을 찾기 위해 브라우저 내부에서 9×8 흑백 차이 해시(dHash) 64비트 지문을 생성하고 해밍 거리로 유사도를 계산합니다.',
    howToSteps: [
      '비교할 사진 여러 장을 등록하고 유사도 임계값(예: 85%)을 설정합니다.',
      '“유사 사진 분석 시작”을 클릭하면 진행률과 함께 로컬 지문 분석을 수행하며 언제든 취소할 수 있습니다.',
      '표시된 후보 그룹의 나란히 비교 화면과 유사도 점수를 참고해 보존할 사진을 직접 선택합니다.',
    ],
    useCases: [
      '스마트폰 연속 촬영으로 거의 비슷하게 찍힌 사진 후보를 추려낼 때',
      '해상도만 다르거나 메신저를 거쳐 재압축된 같은 장면을 함께 찾을 때',
      '완전 중복 탐색 후 남은 시각적 중복 후보를 수동 검토할 때',
    ],
    limitations: [
      '이 도구의 결과는 알고리즘 기반 “참고용 후보”이며, 완전 중복(SHA-256)과 달리 다른 장면이 유사하게 묶이거나 크게 잘린(크롭)·회전된 사진이 누락될 수 있습니다.',
      '자동 삭제나 일괄 제거 기능을 제공하지 않으므로 반드시 눈으로 직접 비교한 뒤 정리하세요.',
      '외부 AI API나 클라우드 비전 서버는 전혀 사용하지 않습니다.',
    ],
    privacyNote: '모든 dHash 지문 계산과 비교는 브라우저 메모리에서만 실행되며 분석 중에도 파일이 외부로 나가지 않습니다.',
    faqs: [
      {
        q: '중복 사진 찾기와 유사 사진 찾기는 무엇이 다른가요?',
        a: '중복 사진 찾기는 파일 바이트가 100% 똑같은 경우만 찾고(SHA-256), 유사 사진 찾기는 크기·화질·미세한 구도 차이가 있어도 시각적으로 닮은 후보를 점수(%)로 보여줍니다.',
      },
      {
        q: '임계값(%)은 어떻게 맞추면 좋나요?',
        a: '90% 이상은 거의 동일한 리사이즈·재압축본 위주로, 80~85%는 연사나 미세한 밝기 차이가 있는 사진 후보까지 넓게 탐색할 때 적합합니다.',
      },
    ],
    related: ['duplicate-finder', 'contact-sheet', 'renamer'],
  },
  {
    slug: 'renamer',
    id: 'ps-renamer',
    path: '/platform/photo-studio/renamer',
    title: '사진 파일명 일괄 변경',
    shortDesc: '공통 이름·접두어·접미어·날짜·순번(001, 002)으로 이름을 정리해 ZIP으로 저장합니다.',
    tagline: '원본을 건드리지 않고 정리된 새 이름 사본들을 미리보기·충돌 방지 후 ZIP 다운로드',
    seoTitle: '사진 파일명 일괄 변경 (공통 이름·순번 001·날짜·ZIP) – 사진 작업실 | 인포킷',
    seoDescription:
      '여러 사진에 공통 이름, 접두어·접미어, 시작 번호, 001/002 자릿수, 날짜 형식을 적용하고 변경 전후 미리보기와 중복 충돌 방지 후 ZIP으로 한 번에 내려받으세요.',
    supportedFormats: 'JPG, JPEG, PNG, WebP (원본 파일 미변경)',
    limits: '한 번에 최대 100장 · 총 용량 최대 120MB',
    intro:
      'IMG_4821.JPG처럼 의미 없는 카메라 기본 파일명을 “20261227_현장점검_001.jpg” 같은 일관된 규칙으로 정리합니다. 변경 전후 이름을 실시간 비교해 중복 충돌을 미리 막고, 바뀐 이름의 사본을 ZIP 압축 파일로 바로 내려받을 수 있습니다.',
    howToSteps: [
      '이름을 정리할 사진들을 여러 장 등록합니다.',
      '공통 이름 사용 여부, 접두어·접미어, 시작 번호·자릿수(001 등), 날짜 형식을 지정합니다.',
      '미리보기 표에서 충돌 여부를 확인한 뒤 ZIP 일괄 다운로드(또는 CSV 변경 대장)를 받습니다.',
    ],
    useCases: [
      '여행·행사 사진 수십 장을 날짜와 장소명 순번으로 깔끔하게 정리할 때',
      '쇼핑몰 상품 촬영본을 “상품코드_001.jpg” 규칙으로 납품할 때',
      '보고서 첨부 사진의 파일명을 순서대로 통일해 ZIP으로 전달할 때',
    ],
    limitations: [
      '브라우저 보안 정책상 PC에 있는 원본 파일 이름은 직접 바뀌지 않으며, 새 이름이 적용된 사본이 ZIP으로 다운로드됩니다.',
      '운영체제 금지 특수문자(< > : " / \\ | ? *)는 자동으로 밑줄(_)로 치환됩니다.',
      '대용량 고화질 사진이 많으면 ZIP 조립 시 브라우저 메모리를 많이 사용하므로 100장·120MB 이내로 권장합니다.',
    ],
    privacyNote: '원본 파일을 덮어쓰거나 삭제하지 않으며, 파일 바이트와 이름 모두 기기 메모리에서만 ZIP으로 묶습니다.',
    faqs: [
      {
        q: '“공통 이름 지정”을 켜면 기존 파일명은 사라지나요?',
        a: '네. 예: 공통 이름을 “제주여행”으로 하고 3자리 순번을 켜면 “제주여행_001.jpg”, “제주여행_002.jpg”처럼 깔끔하게 통일됩니다(기존 확장자 보존).',
      },
      {
        q: '변경 후 같은 이름이 생기면 어떻게 되나요?',
        a: '미리보기 표에서 대소문자 구분 없이 중복을 경고하고, ZIP 생성 시에는 덮어쓰기를 막기 위해 자동으로 번호(-2, -3)를 붙여 충돌을 방지합니다.',
      },
    ],
    related: ['resizer', 'converter', 'contact-sheet'],
  },
  {
    slug: 'contact-sheet',
    id: 'ps-contact-sheet',
    path: '/platform/photo-studio/contact-sheet',
    title: '사진 모아보기 (Contact Sheet)',
    shortDesc: '여러 사진을 격자판 한 장으로 배치해 JPG·PNG 저장 및 인쇄를 지원합니다.',
    tagline: '열 개수·간격·배경색·파일명 표시를 조절해 사진 검수 시트를 손쉽게 제작',
    seoTitle: '사진 모아보기 (Contact Sheet·격자 시트 저장·인쇄) – 사진 작업실 | 인포킷',
    seoDescription:
      '여러 장의 사진을 원하는 열 개수, 간격, 배경색, 파일명 표시 옵션으로 한 장의 격자판(Contact Sheet)에 배치해 JPG·PNG로 저장하거나 바로 인쇄하세요.',
    supportedFormats: 'JPG, JPEG, PNG, WebP',
    limits: '한 번에 최대 60장 · 파일당 최대 30MB',
    intro:
      '촬영 결과물 검수, 현장 사진 대지, 제품 썸네일 모음표, 인쇄용 인덱스 시트를 별도 그래픽 프로그램 없이 빠르게 만듭니다. 열 개수, 여백 간격, 배경색, 파일명 표시 여부를 바꾸면 실시간 캔버스에 반영됩니다.',
    howToSteps: [
      '모아볼 사진들을 추가하고 순서를 확인합니다.',
      '열 개수, 사진 간격, 셀 비율, 배경색, 파일명 표시 옵션을 조정합니다.',
      '미리보기를 확인한 뒤 JPG 또는 PNG 한 장으로 저장하거나 “인쇄하기” 버튼으로 출력합니다.',
    ],
    useCases: [
      '현장 점검·시공 사진 수십 장을 한눈에 보는 대지 이미지로 만들 때',
      '촬영 컷 후보를 파일명과 함께 인쇄해 클라이언트와 검수할 때',
      '상품 썸네일 목록을 공유용 한 장의 요약 이미지로 정리할 때',
    ],
    limitations: [
      '60장 이상을 고해상도로 한 장에 그리면 브라우저 캔버스 최대 크기 제한에 걸릴 수 있어 60장 이하로 나눈 작업을 권장합니다.',
      '출력 이미지에는 원본 사진의 EXIF 및 GPS 위치 메타데이터가 포함되지 않습니다.',
    ],
    privacyNote: '모든 격자 합성은 브라우저 캔버스에서 완료되며 외부 서버나 클라우드로 사진이 전송되지 않습니다.',
    faqs: [
      {
        q: '파일명이 너무 길면 어떻게 표시되나요?',
        a: '각 사진 칸 너비를 넘지 않도록 자동으로 말줄임(…) 처리해 옆 사진과 겹치지 않게 배치합니다.',
      },
      {
        q: '인쇄할 때 상단 메뉴나 버튼도 같이 출력되나요?',
        a: '아니요. 인쇄 전용 스타일(print:hidden)이 적용되어 있어 생성된 모아보기 시트 중심으로 깔끔하게 인쇄됩니다.',
      },
    ],
    related: ['resizer', 'similar-finder', 'renamer'],
  },
];

export interface PhotoWorkedExample {
  scenario: string;
  input: string;
  output: string;
}

export const PHOTO_STUDIO_EXAMPLES: Record<PhotoStudioSlug, PhotoWorkedExample> = {
  resizer: {
    scenario: '블로그·쇼핑몰 이미지 가로폭 일괄 통일',
    input: '4032×3024px 스마트폰 JPG 15장 → 최대 너비 1200px · 비율 유지',
    output: '1200×900px JPG 15장으로 왜곡 없이 축소 후 ZIP 일괄 다운로드',
  },
  compressor: {
    scenario: '웹 업로드 용량 제한 맞춤 압축',
    input: '평균 4.2MB JPEG 10장 → 품질 80% 설정 후 일괄 실행',
    output: '파일별 전후 용량·절감률(%)과 시각적 미리보기 확인 후 선택 다운로드',
  },
  converter: {
    scenario: '투명 없는 대용량 PNG를 WebP로 변환',
    input: '배경 사진 PNG 8장 → 출력 형식 WebP · 품질 옵션 지정',
    output: '웹 게시용 경량 WebP 8장 및 전후 크기 비교표 제공',
  },
  'duplicate-finder': {
    scenario: '백업 폴더에 중복 저장된 사진 확인',
    input: '사진 45장 등록(예: IMG_001.jpg와 IMG_001_복사.jpg 포함)',
    output: 'SHA-256 내용 해시가 100% 동일한 그룹만 안전하게 표시(자동 삭제 없음)',
  },
  'similar-finder': {
    scenario: '연사 촬영 사진 중 유사 컷 비교',
    input: '비슷한 구도로 찍은 사진 30장 → 민감도(해밍 거리) 슬라이더 조정',
    output: '외부 AI 없이 기기 내 dHash 계산으로 유사 후보 그룹을 나란히 미리보기',
  },
  renamer: {
    scenario: '행사·출장 사진 날짜순 파일명 정리',
    input: 'DSC0102.jpg 등 20장 → 접두어 "2026_세미나_" + 2자리 순번 적용',
    output: '2026_세미나_01.jpg ~ 20.jpg 규칙 미리보기 및 변경 목록 CSV 제공',
  },
  'contact-sheet': {
    scenario: '시공·점검 사진 보고용 한 장 시트 제작',
    input: '현장 사진 12장 → 4열 격자 · 간격 보통 · 파일명 표시 켜기',
    output: '3×4 격자 Contact Sheet PNG/JPG 저장 또는 바로 인쇄 가능',
  },
};

export const PHOTO_STUDIO_SLUGS: PhotoStudioSlug[] = PHOTO_STUDIO_TOOLS.map((t) => t.slug);

export function isPhotoStudioSlug(value: string): value is PhotoStudioSlug {
  return PHOTO_STUDIO_SLUGS.includes(value as PhotoStudioSlug);
}

export function getPhotoStudioToolBySlug(slug: PhotoStudioSlug): PhotoStudioToolMeta | undefined {
  return PHOTO_STUDIO_TOOLS.find((t) => t.slug === slug);
}
