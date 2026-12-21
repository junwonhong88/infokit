import type {CalculatorDefinition} from './calculatorMeta';

export const TEXT_DEV_CALCULATOR_DEFINITIONS: CalculatorDefinition[] = [
  {
    id: 'qr-generator',
    slug: 'qr-generator',
    path: '/qr-generator',
    categoryId: 'text-dev',
    categoryLabel: '텍스트·개발',
    navLabel: 'QR코드 생성기',
    tabTitle: 'QR코드 생성기',
    shortDesc: 'URL·텍스트·전화번호·이메일·연락처용 QR코드를 즉시 생성하고 PNG·SVG로 저장합니다.',
    intro:
      '웹사이트 링크, 안내 텍스트, 전화번호(tel), 이메일, 명함 연락처(vCard)를 브라우저 내부에서 즉시 QR코드 이미지로 생성하고 원하는 해상도(PNG)나 벡터 코드(SVG)로 저장할 수 있습니다.',
    seoTitle: '무료 QR코드 생성기 (URL·텍스트·전화·연락처 PNG/SVG 저장) | 인포킷',
    seoDescription:
      '인포킷 무료 QR코드 생성기로 웹사이트 URL, 텍스트, 전화번호, 이메일, 연락처를 회원가입이나 워터마크 없이 즉시 QR코드로 만들고 PNG·SVG로 다운로드하세요.',
    referenceDate: 'ISO/IEC 18004 QR Code 표준 (오류 복원 L/M/Q/H 등급)',
    lastUpdated: '2026-12-20',
    guide: {
      formulaTitle: 'QR코드 생성 구조와 오류 복원 등급 안내',
      formulaSummary:
        '입력 데이터 UTF-8 인코딩 → Reed-Solomon 오류 복원 부호 추가 → 모듈 격자 렌더링 (PNG / SVG)',
      formulaDetails: [
        '오류 복원 등급(L 7% · M 15% · Q 25% · H 30%)이 높을수록 일부가 훼손되거나 가려져도 스캔되지만 격자가 촘촘해집니다. 일반 인쇄·웹 용도에는 M(15%)이 가장 균형 잡혀 있습니다.',
        '모든 QR코드 생성 연산은 사용자 브라우저에서 처리되므로 입력한 URL이나 내부 안내 문구가 외부 서버에 기록되지 않습니다.',
        '유효 기간 제한이나 중간 리다이렉트 추적 링크 없이 입력한 원문 데이터 그대로 인코딩되는 영구 QR코드를 생성합니다.',
      ],
      useCases: [
        '매장 안내, 메뉴판, 행사 포스터, 명함에 넣을 영구적인 웹사이트 링크 QR코드를 워터마크 없이 만들 때',
        '고객이 스캔 즉시 매장에 전화를 걸 수 있는 전화번호(tel) QR코드나 명함 vCard QR코드를 제작할 때',
        '디자인 편집이나 고해상도 인쇄를 위해 PNG 이미지 또는 SVG 벡터 코드가 필요할 때',
      ],
      inputGuide: [
        {field: '데이터 유형 탭', description: '웹사이트 URL, 일반 텍스트, 전화번호(tel), 이메일, 명함 연락처(vCard) 중 인코딩할 형식을 고릅니다.'},
        {field: '내용 입력칸', description: '연결할 주소나 텍스트, 전화번호, 연락처 정보를 입력하면 즉시 QR 격자가 생성됩니다.'},
        {field: '해상도 · 오류 복원 등급 · 색상', description: '이미지 크기(200~480px), 복원 등급(L~H), 전경 색상을 용도에 맞게 선택합니다.'},
      ],
      howToUse: [
        '1. 상단 탭에서 웹사이트 URL, 일반 텍스트, 전화번호, 이메일, 연락처(명함) 중 원하는 유형을 선택합니다.',
        '2. 변환할 주소나 내용을 입력하면 아래 미리보기 영역에 QR코드가 실시간으로 생성됩니다.',
        '3. 필요에 따라 이미지 해상도(200px·300px·480px), 오류 복원 등급, 전경 색상을 조정합니다.',
        '4. PNG 이미지 다운로드 또는 SVG 벡터 복사 버튼을 눌러 문서나 인쇄물에 바로 활용하세요.',
      ],
      resultGuide: [
        '생성된 QR코드 미리보기를 스마트폰 카메라로 즉시 스캔해 연결 주소와 내용을 검증한 뒤 PNG 또는 SVG로 저장하세요.',
        '명함·인쇄물 크기가 작다면 오류 복원 등급을 M 또는 L로 두고 색 대비를 높게 유지하면 스캔 인식률이 올라갑니다.',
      ],
      criteria: [
        {
          title: '대비(Contrast) 확보 권장',
          detail:
            '스캔 인식률을 높이려면 밝은 흰색 배경 위에 어두운 단색(네이비·블랙·진한 그린) 전경 패턴을 유지하는 것이 좋습니다.',
        },
        {
          title: '여백(Quiet Zone) 유지',
          detail:
            'QR코드 테두리 주변의 흰색 여백을 임의로 잘라내면 스마트폰 카메라 인식이 느려질 수 있으므로 기본 여백을 유지해 사용하세요.',
        },
        {
          title: '글자 수와 밀도 관계',
          detail:
            '짧은 URL일수록 격자 칸이 큼직하게 만들어져 작은 크기로 인쇄해도 인식이 잘 됩니다. 매우 긴 URL은 줄여서 넣는 것이 유리합니다.',
        },
      ],
      examples: [
        {
          title: '사례 1 · 매장 안내 페이지 URL QR코드 제작',
          inputSummary: '유형: 웹사이트 URL / https://infokit.site / 300×300px / M 등급',
          processSummary: 'UTF-8 바이트 모드 인코딩 → 오류복원 15% 부호화 → PNG 출력',
          expectedOutput: '배너·명함 인쇄 가능한 깔끔한 영구 QR코드 생성',
          interpretation:
            '만료 기간이나 광고 페이지 경유 없이 스캔 즉시 입력한 주소로 연결됩니다.',
        },
        {
          title: '사례 2 · 명함용 vCard 연락처 QR코드',
          inputSummary: '유형: 연락처 / 이름·전화번호·이메일 입력 / 480×480px / H 등급',
          processSummary: 'VCARD 3.0 표준 포맷 문자열 생성 → 고화질 QR 이미지 변환',
          expectedOutput: '휴대폰 카메라 스캔 시 연락처 바로 저장 화면 연동',
          interpretation:
            '종이 명함에 인쇄해 두면 상대방이 전화번호를 수동 입력하지 않고 바로 저장할 수 있습니다.',
        },
      ],
      cautions: [
        '인쇄물이나 배포용 포스터에 활용하기 전 실제 스마트폰 카메라로 한 번 스캔해 링크 오타가 없는지 꼭 확인하세요.',
        '본 도구는 정적 QR코드를 생성하므로, 인쇄 후 목적지 URL을 바꾸려면 새 QR코드를 다시 만들어야 합니다.',
      ],
      faqs: [
        {
          question: '만든 QR코드에 사용 기간 제한이나 스캔 횟수 제한이 있나요?',
          answer:
            '없습니다. 중간 서버를 거치지 않고 입력한 텍스트·URL 자체를 코드에 직접 담기 때문에 만료되거나 차단되지 않습니다.',
        },
        {
          question: '인쇄물에는 PNG와 SVG 중 무엇이 더 좋은가요?',
          answer:
            '블로그·PPT·일반 문서에는 300px 이상 PNG 이미지가 편리하며, 디자인 툴(일러스트레이터·피그마)에서 크기 확대가 필요하다면 SVG 복사를 권장합니다.',
        },
        {
          question: '입력한 정보가 서버에 저장되나요?',
          answer:
            '아니요. 모든 QR코드 이미지는 사용자의 브라우저 안에서 즉시 그려지며 서버로 전송되지 않습니다.',
        },
      ],
      references: [
        {
          institution: 'ISO/IEC',
          title: 'ISO/IEC 18004 QR Code Bar Code Symbology Specification',
          description: 'QR코드 심볼 구조, 버전 및 L/M/Q/H 오류 복원 표준 규격',
        },
      ],
    },
  },
  {
    id: 'password-generator',
    slug: 'password-generator',
    path: '/password-generator',
    categoryId: 'text-dev',
    categoryLabel: '텍스트·개발',
    navLabel: '비밀번호 생성기',
    tabTitle: '비밀번호 생성기',
    shortDesc: '암호화 난수(CSPRNG)로 강력한 랜덤 비밀번호를 생성하고 강도를 확인합니다.',
    intro:
      '브라우저 표준 암호화 난수 API(window.crypto.getRandomValues)와 균등 샘플링을 적용해 추측하기 어려운 강력한 비밀번호를 생성하고 엔트로피(bit) 강도를 즉시 확인합니다.',
    seoTitle: '안전한 랜덤 비밀번호 생성기 (CSPRNG · 암호 강도 측정) | 인포킷',
    seoDescription:
      '브라우저 암호화 난수(Web Crypto API)로 대소문자·숫자·특수문자 조합의 안전한 랜덤 비밀번호를 서버 전송 없이 즉시 생성하세요.',
    referenceDate: 'W3C Web Crypto API · NIST SP 800-63B 비밀번호 지침 참고',
    lastUpdated: '2026-12-20',
    guide: {
      formulaTitle: '암호화 난수 생성 방식과 엔트로피 계산',
      formulaSummary:
        '엔트로피(bits) = 길이(L) × log₂(사용 가능 문자 집합 크기 N) · 모듈로 편향 제거 기법(Rejection Sampling) 적용',
      formulaDetails: [
        '일반 Math.random() 대신 운영체제 엔트로피 풀을 사용하는 window.crypto.getRandomValues()만 사용해 예측 가능성을 차단합니다.',
        '나머지 연산(%)에서 발생하는 미세한 확률 편향을 없애기 위해 거부 샘플링(Rejection Sampling)과 Fisher-Yates 무작위 셔플을 적용했습니다.',
        '보안을 위해 생성된 비밀번호는 로컬 스토리지, URL, 통계 로그, 공유 메시지에 절대 저장되거나 전송되지 않습니다.',
      ],
      useCases: [
        '금융·클라우드·업무 계정에 사용할 추측 불가능한 고강도 무작위 비밀번호를 즉시 만들 때',
        '특수문자 입력을 제한하거나 헷갈리는 글자(0·O·1·l)를 빼야 하는 시스템 비밀번호 정책에 맞출 때',
        '생성한 비밀번호의 실제 엔트로피 강도(bits)를 확인하며 안전성을 검증하고 싶을 때',
      ],
      inputGuide: [
        {field: '길이 슬라이더 · 프리셋', description: '생성할 비밀번호 자리수(권장 14자 이상)를 조절합니다.'},
        {field: '문자 조합 옵션', description: '영문 대문자, 소문자, 숫자, 특수문자 포함 여부와 유사 문자 제외 옵션을 선택합니다.'},
        {field: '추가 제외 문자', description: '특정 사이트에서 금지하는 기호나 문자가 있다면 별도로 제외할 수 있습니다.'},
      ],
      howToUse: [
        '1. 슬라이더 또는 프리셋 버튼으로 원하는 비밀번호 길이(권장 14~20자 이상)를 선택합니다.',
        '2. 대문자, 소문자, 숫자, 특수문자 포함 여부와 유사 문자(0·O·1·l·I) 제외 옵션을 설정합니다.',
        '3. 특정 사이트에서 허용하지 않는 특수문자가 있다면 추가 제외 입력칸에 입력합니다.',
        '4. 생성된 비밀번호와 엔트로피 강도를 확인한 뒤 비밀번호 복사 버튼으로 바로 사용하세요.',
      ],
      resultGuide: [
        '엔트로피 80 bit 이상("강함"~"매우 강함")이 되도록 길이를 설정하면 무차별 대입 공격 방어에 유리합니다.',
        '생성된 비밀번호 문자열은 브라우저에만 임시 표시되며 새로고침 시 즉시 삭제됩니다.',
      ],
      criteria: [
        {
          title: '권장 길이와 강도 기준',
          detail:
            '금융·이메일·업무 계정은 14~16자 이상(엔트로피 80~100 bit 이상)의 무작위 조합을 사용하는 것이 안전합니다.',
        },
        {
          title: '계정별 고유 비밀번호 사용',
          detail:
            '아무리 복잡한 비밀번호라도 여러 사이트에 동일하게 사용하면 한 곳 유출 시 연쇄 피해를 입을 수 있으므로 사이트마다 다르게 생성하세요.',
        },
        {
          title: '완전한 클라이언트 전용 처리',
          detail:
            '생성된 비밀번호는 화면을 닫거나 새로고침하면 메모리에서 즉시 사라지며 인포킷 서버에 어떤 기록도 남지 않습니다.',
        },
      ],
      examples: [
        {
          title: '사례 1 · 16자리 4종 조합(유사 문자 제외)',
          inputSummary: '길이 16자 / 대·소문자+숫자+특수문자 / 유사 문자 제외',
          processSummary: '문자 집합 약 79종 · 16 × log₂(79) ≈ 100.9 bits',
          expectedOutput: '매우 강함 (약 100.9 bit)',
          interpretation:
            '무차별 대입 공격에 대해 매우 높은 저항성을 갖추면서 가독성 오류도 줄인 실무 권장 설정입니다.',
        },
        {
          title: '사례 2 · PIN 또는 특수문자 제한 서비스용 12자리',
          inputSummary: '길이 12자 / 대·소문자+숫자 (특수문자 제외)',
          processSummary: '문자 집합 56종(유사 문자 제외) · 12 × log₂(56) ≈ 69.7 bits',
          expectedOutput: '강함 (약 69.7 bit)',
          interpretation:
            '특수문자를 허용하지 않는 레거시 사이트에서도 길이를 12자 이상으로 늘려 충분한 안전성을 확보할 수 있습니다.',
        },
      ],
      cautions: [
        '공용 PC나 타인의 기기에서 생성한 경우 복사한 뒤 클립보드 기록을 비우고 화면을 닫으세요.',
        '본 도구는 비밀번호 생성만 지원하며 저장 기능을 제공하지 않으므로 브라우저 비밀번호 관리자 등에 안전하게 보관하세요.',
      ],
      faqs: [
        {
          question: '왜 Math.random() 대신 crypto.getRandomValues()를 쓰나요?',
          answer:
            'Math.random()은 의사난수 생성기로 보안 목적에 적합하지 않은 반면, Web Crypto API의 getRandomValues()는 암호학적으로 안전한 난수(CSPRNG)를 생성합니다.',
        },
        {
          question: '공유하기 버튼을 누르면 내가 만든 비밀번호가 외부로 공유되나요?',
          answer:
            '아니요. 비밀번호 생성기에서 공유하기를 누르면 길이나 강도(예: 16자리 · 매우 강함) 요약 정보만 포함되며 실제 생성된 비밀번호 문자열은 절대 공유되지 않습니다.',
        },
        {
          question: '비슷한 문자 제외를 켜면 보안이 약해지나요?',
          answer:
            '제외되는 문자는 7개(0, O, o, 1, l, I, |)뿐이므로 길이가 12자 이상이라면 실용적 가독성이 크게 높아지면서도 충분한 엔트로피를 유지합니다.',
        },
      ],
      references: [
        {
          institution: 'NIST',
          title: 'NIST Special Publication 800-63B Digital Identity Guidelines',
          description: '비밀번호 길이 중심 정책 및 예측 불가능한 무작위 비밀값 권고 지침',
          url: 'https://pages.nist.gov/800-63-3/sp800-63b.html',
        },
      ],
    },
  },
  {
    id: 'text-diff',
    slug: 'text-diff',
    path: '/text-diff',
    categoryId: 'text-dev',
    categoryLabel: '텍스트·개발',
    navLabel: '텍스트 비교기',
    tabTitle: '텍스트 비교기 (Diff)',
    shortDesc: '원본과 수정본 텍스트를 줄 단위로 비교해 추가·삭제 내역을 시각적으로 확인합니다.',
    intro:
      '계약서 초안과 수정본, 코드 설정 파일, 원고 문서를 나란히 입력하면 최장 공통 부분 수열(LCS) 알고리즘으로 추가(+), 삭제(-), 동일 줄을 정확하게 찾아 비교해 줍니다.',
    seoTitle: '온라인 텍스트 비교기 (Diff 체크 · 문서·코드 차이 비교) | 인포킷',
    seoDescription:
      '원본 텍스트와 비교 텍스트를 붙여넣어 추가되거나 삭제된 줄을 브라우저에서 서버 전송 없이 바로 비교하고 요약 결과를 복사하세요.',
    referenceDate: 'LCS(최장 공통 부분 수열) 줄 단위 Diff 알고리즘',
    lastUpdated: '2026-12-20',
    guide: {
      formulaTitle: '텍스트 비교(Diff) 작동 방식',
      formulaSummary: '원본 L과 수정본 R의 최장 공통 부분 수열(LCS) 계산 → 삭제(-), 추가(+), 유지 행 분류',
      formulaDetails: [
        '단순히 같은 줄 번호끼리 비교하지 않고 중간에 행이 삽입·삭제되어 밀린 부분까지 자동으로 정렬해 차이를 찾아냅니다.',
        '영문 대소문자 무시, 줄 끝 공백 무시, 변경된 줄만 필터링 옵션을 통해 핵심 수정 사항만 깔끔하게 검토할 수 있습니다.',
      ],
      useCases: [
        '계약서·약관·기획안 수정본에서 어느 조항이나 문장이 바뀌었는지 한눈에 대조할 때',
        '환경 설정 파일(.env·JSON·Nginx 등)의 배포 전후 변경 내역을 서버 전송 없이 검토할 때',
        '긴 원고에서 줄 끝 공백이나 대소문자 차이를 무시하고 실제 내용 변경만 골라 보고 싶을 때',
      ],
      inputGuide: [
        {field: '원본 텍스트(왼쪽) · 비교 텍스트(오른쪽)', description: '기준 문서와 수정된 문서를 각각 붙여넣습니다.'},
        {field: '비교 필터 옵션', description: '대소문자 무시, 줄 끝 공백 무시, 변경된 줄만 보기 옵션을 필요에 맞게 켭니다.'},
      ],
      howToUse: [
        '1. 왼쪽 입력창에 원본 텍스트(기존 문서나 코드)를 붙여넣습니다.',
        '2. 오른쪽 입력창에 수정된 비교 텍스트를 붙여넣습니다.',
        '3. 필요 시 대소문자 무시, 줄 끝 공백 무시, 변경된 줄만 보기 옵션을 체크합니다.',
        '4. 하단 결과 테이블에서 초록색(+) 추가 줄과 빨간색(-) 삭제 줄을 확인하고 비교 요약을 복사하세요.',
      ],
      resultGuide: [
        '초록색(+)은 오른쪽 수정본에 새로 추가된 줄, 빨간색(-)은 왼쪽 원본에서 삭제된 줄을 뜻합니다.',
        '상단 요약 배지에서 추가·삭제·동일 줄 수를 확인해 변경 규모를 바로 파악할 수 있습니다.',
      ],
      criteria: [
        {
          title: '개인정보·기밀 문서 안전 처리',
          detail:
            '모든 비교 연산은 사용자 브라우저 메모리에서만 실행되므로 계약서·내부 코드 등 민감한 텍스트가 서버로 전송되지 않습니다.',
        },
        {
          title: '대용량 안전 보호',
          detail:
            '매우 긴 텍스트(줄 수 곱이 큰 경우)에서도 브라우저가 멈추지 않도록 자동으로 빠른 행 비교 모드로 전환됩니다.',
        },
      ],
      examples: [
        {
          title: '사례 1 · 약관·계약서 문구 수정 전후 비교',
          inputSummary: '원본 12줄 / 수정본 13줄 (조항 1줄 수정 + 단서 1줄 추가)',
          processSummary: '동일 11줄 매칭 + 기존 조항(-1) / 수정 조항(+1) + 단서(+1)',
          expectedOutput: '+2 추가 · -1 삭제 · 11 동일 표시',
          interpretation:
            '중간에 새 문장이 들어가도 아래쪽 문장들이 밀려서 전부 다른 것으로 표시되지 않고 정확한 변경 위치만 짚어냅니다.',
        },
        {
          title: '사례 2 · 환경 설정(.env / JSON) 변경 내역 확인',
          inputSummary: '배포 전·후 설정 텍스트 비교 (줄 끝 공백 무시 체크)',
          processSummary: '공백 차이 제외 후 실제 값이 바뀐 설정 행만 강조',
          expectedOutput: '변경된 줄만 보기 활성화 시 핵심 변경분만 요약',
          interpretation:
            '불필요한 공백 차이를 걸러내고 실제 변경된 키-값만 빠르게 점검할 수 있습니다.',
        },
      ],
      cautions: [
        '한 줄 안에서 한 글자만 바뀌어도 줄 단위 Diff에서는 기존 줄 삭제(-)와 새 줄 추가(+) 쌍으로 표시됩니다.',
        '매우 큰 텍스트(수만 줄 이상)에서는 브라우저 성능 보호를 위해 자동으로 빠른 행 비교 모드로 동작하므로 핵심 변경 구간만 나누어 비교하면 더 정교합니다.',
      ],
      faqs: [
        {
          question: '입력한 계약서나 소스코드가 서버에 남나요?',
          answer:
            '전혀 남지 않습니다. 브라우저 JavaScript로만 비교를 수행하며 네트워크 통신을 하지 않습니다.',
        },
        {
          question: '좌우 텍스트를 한 번에 바꿀 수 있나요?',
          answer:
            '상단의 "좌우 바꾸기" 버튼을 누르면 원본과 비교 텍스트가 즉시 맞바뀌어 역방향 차이를 확인할 수 있습니다.',
        },
        {
          question: '줄 끝의 불필요한 띄어쓰기 차이를 건너뛰고 싶습니다.',
          answer:
            '"줄 끝 공백 무시" 옵션을 체크하면 줄 마지막에 붙은 공백 차이 때문에 변경으로 잡히는 현상을 방지할 수 있습니다.',
        },
      ],
      references: [
        {
          institution: 'Myers / LCS Diff Algorithm',
          title: 'Longest Common Subsequence Line Comparison',
          description: '버전 관리 시스템 및 코드 비교 도구의 표준 줄 단위 차이 계산 원리',
        },
      ],
    },
  },
  {
    id: 'json-formatter',
    slug: 'json-formatter',
    path: '/json-formatter',
    categoryId: 'text-dev',
    categoryLabel: '텍스트·개발',
    navLabel: 'JSON 포맷터',
    tabTitle: 'JSON 포맷터 및 검사기',
    shortDesc: 'JSON 데이터를 들여쓰기 정렬·압축하고 문법 오류 위치를 즉시 검사합니다.',
    intro:
      '한 줄로 뭉친 API 응답이나 설정 JSON 데이터를 2칸·4칸·Tab 들여쓰기로 깔끔하게 정렬(Pretty Print)하거나 한 줄로 압축(Minify)하고, 쉼표·따옴표 오류 위치를 정확히 찾아냅니다.',
    seoTitle: '온라인 JSON 포맷터 · 문법 검사기 (정렬·압축·에러 위치 확인) | 인포킷',
    seoDescription:
      'JSON 데이터를 2칸·4칸 들여쓰기로 보기 좋게 정렬하거나 한 줄로 압축하고 유효성 검사 및 문법 오류 위치를 즉시 확인하세요.',
    referenceDate: 'IETF RFC 8259 (JSON Data Interchange Format) 표준 기준',
    lastUpdated: '2026-12-20',
    guide: {
      formulaTitle: 'JSON 유효성 검사 및 포맷팅 기준 (RFC 8259)',
      formulaSummary: 'JSON.parse() 엄격 파싱 → 오류 위치 추출 또는 JSON.stringify(parsed, null, indent) 직렬화',
      formulaDetails: [
        '표준 JSON에서는 모든 키와 문자열을 큰따옴표(")로 감싸야 하며, 마지막 항목 뒤의 후행 쉼표(Trailing Comma)나 주석(//)은 허용되지 않습니다.',
        '파싱에 성공하면 루트 타입(Object·Array), 최상위 항목 수, 전체 줄 수, UTF-8 바이트 크기를 함께 표시합니다.',
        '파싱에 실패하면 브라우저 엔진이 반환한 오류 위치(줄·열)와 원인 메시지를 바로 안내합니다.',
      ],
      useCases: [
        '한 줄로 압축된 API 응답이나 로그 JSON을 2칸·4칸 들여쓰기로 깔끔하게 펼쳐 읽을 때',
        '환경변수나 HTTP 요청 본문에 넣기 위해 불필요한 공백과 줄바꿈을 제거한 Minify 문자열이 필요할 때',
        'JSON 파일 배포 전 후행 쉼표, 따옴표 누락 등 문법 오류 위치를 빠르게 찾아낼 때',
      ],
      inputGuide: [
        {field: '원본 JSON 입력창', description: '검사하거나 정렬할 JSON 문자열을 붙여넣습니다.'},
        {field: '정렬 · 압축 및 들여쓰기 옵션', description: '들여쓰기 정렬(2칸·4칸·Tab) 또는 한 줄 압축(Minify) 모드를 선택합니다.'},
      ],
      howToUse: [
        '1. 원본 JSON 입력칸에 정렬하거나 검사할 JSON 문자열을 붙여넣습니다.',
        '2. 상단 옵션에서 "들여쓰기 정렬" 또는 "한 줄 압축(Minify)"과 공백 칸 수(2칸·4칸·Tab)를 선택합니다.',
        '3. 유효한 JSON이면 결과 코드 창에서 "변환 결과 JSON 복사" 버튼으로 바로 복사해 사용하세요.',
        '4. 문법 오류가 있는 경우 표시된 줄·열 위치를 참고해 따옴표나 쉼표를 수정하면 즉시 다시 검증됩니다.',
      ],
      resultGuide: [
        '유효성 통과 시 루트 타입(Object/Array), 최상위 키 또는 요소 수, 줄 수, 바이트 크기가 요약 표시됩니다.',
        '오류가 발생하면 오류 메시지와 함께 추정 줄·열 번호가 표시되어 즉시 디버깅할 수 있습니다.',
      ],
      criteria: [
        {
          title: 'JavaScript 객체 리터럴과 차이',
          detail:
            "작은따옴표('key'), 따옴표 없는 키({a: 1}), 후행 쉼표는 JS 코드에서는 동작해도 표준 JSON 문법에서는 오류로 판정됩니다.",
        },
        {
          title: '로컬 브라우저 처리',
          detail:
            'API 토큰이나 설정 값이 포함된 JSON이라도 외부 서버로 전송되지 않고 내 브라우저 안에서만 검사됩니다.',
        },
      ],
      examples: [
        {
          title: '사례 1 · 한 줄 API 응답을 2칸 들여쓰기로 정렬',
          inputSummary: '{"service":"infokit","toolsCount":42,"free":true}',
          processSummary: 'JSON.parse() 검증 통과 → 2칸 들여쓰기 Pretty Print 적용',
          expectedOutput: '유효한 JSON (Object · 3개 항목 · 5줄)',
          interpretation:
            '중첩된 객체와 배열 구조를 한눈에 파악해 디버깅할 수 있습니다.',
        },
        {
          title: '사례 2 · 후행 쉼표 오류 탐지',
          inputSummary: '{"name": "인포킷",}',
          processSummary: '마지막 쉼표 뒤 닫는 중괄호(}) 위치에서 파싱 오류 발생',
          expectedOutput: '문법 오류 — 1번째 줄 부근 오류 메시지 안내',
          interpretation:
            '어느 줄에서 JSON 규격에 어긋났는지 즉시 찾아 수정할 수 있습니다.',
        },
      ],
      cautions: [
        '큰 정수(64비트 이상 ID 값)를 JSON.parse로 처리할 경우 JavaScript Number 정밀도 한계로 끝자리가 반올림될 수 있으니 긴 식별자는 문자열("...") 형태로 다루는 것이 안전합니다.',
        '주석(// 또는 /* */)이나 작은따옴표 키는 표준 JSON 규격(RFC 8259)에서 허용되지 않으므로 제거 후 검사해야 합니다.',
      ],
      faqs: [
        {
          question: '키에 큰따옴표가 없거나 마지막 쉼표가 있으면 왜 오류가 나나요?',
          answer:
            'JSON 국제 표준(RFC 8259)은 큰따옴표 키만 허용하며 객체·배열 끝의 후행 쉼표를 엄격히 금지하기 때문입니다.',
        },
        {
          question: '한 줄 압축(Minify)은 언제 사용하나요?',
          answer:
            'HTTP 요청 본문(Payload) 크기를 줄이거나 환경 변수 한 줄 문자열로 JSON 설정을 넣을 때 불필요한 줄바꿈·공백을 제거하기 위해 사용합니다.',
        },
        {
          question: '입력한 JSON이 외부로 전송되나요?',
          answer:
            '아니요. 모든 파싱·정렬 처리는 사용자 기기의 브라우저 내부에서만 이루어집니다.',
        },
      ],
      references: [
        {
          institution: 'IETF',
          title: 'RFC 8259 - The JavaScript Object Notation (JSON) Data Interchange Format',
          description: 'JSON 구문 규칙, 문자열 이스케이프 및 데이터 타입 국제 표준',
          url: 'https://datatracker.ietf.org/doc/html/rfc8259',
        },
      ],
    },
  },
  {
    id: 'url-encoder',
    slug: 'url-encoder',
    path: '/url-encoder',
    categoryId: 'text-dev',
    categoryLabel: '텍스트·개발',
    navLabel: 'URL 인코더·디코더',
    tabTitle: 'URL 인코더·디코더',
    shortDesc: '한글·특수문자가 포함된 URL을 퍼센트 인코딩(%XX)하거나 원문으로 복원합니다.',
    intro:
      '웹 주소(URL)나 쿼리 파라미터에 포함된 한글·공백·특수문자를 UTF-8 퍼센트 인코딩(%XX)으로 안전하게 변환하거나, 복잡하게 인코딩된 주소를 읽기 쉬운 원문으로 즉시 디코딩합니다.',
    seoTitle: 'URL 인코더·디코더 (한글 주소 퍼센트 인코딩·디코딩) | 인포킷',
    seoDescription:
      'encodeURIComponent와 encodeURI 두 가지 모드로 한글 URL과 쿼리 파라미터를 안전하게 인코딩·디코딩하세요.',
    referenceDate: 'IETF RFC 3986 URI 표준 및 ECMAScript encodeURIComponent / encodeURI 기준',
    lastUpdated: '2026-12-20',
    guide: {
      formulaTitle: 'URL 인코딩(Percent-Encoding)과 두 가지 변환 범위 차이',
      formulaSummary: 'UTF-8 바이트 시퀀스 변환 → 각 바이트를 %XX(16진수 2자리)로 치환',
      formulaDetails: [
        '파라미터·값 모드(encodeURIComponent): URL 구분 기호(&, =, ?, /, :)까지 모두 인코딩하므로 쿼리 문자열의 값(예: 검색어, 콜백 URL)을 인코딩할 때 적합합니다.',
        '전체 URL 보존 모드(encodeURI): https://, /, ?, &, = 같은 주소 구조 문자는 유지한 채 한글·공백만 인코딩하므로 전체 웹 주소 링크를 다듬을 때 유용합니다.',
      ],
      useCases: [
        '복사한 웹 주소 속 %EC%9D%B8... 형태의 한글 경로·검색어를 사람이 읽을 수 있는 문자로 복원할 때',
        'API 요청 쿼리 파라미터에 넣을 한글·공백·특수문자(&, = 등)를 깨지지 않게 안전하게 인코딩할 때',
        'encodeURIComponent와 encodeURI 결과 차이를 비교해 링크 오류를 예방할 때',
      ],
      inputGuide: [
        {field: '변환 방향 · 인코딩 범위', description: '인코딩/디코딩 방향과 파라미터 값용(Component) 또는 전체 링크 보존용(URI)을 선택합니다.'},
        {field: '원본 문자열 입력창', description: '변환할 URL이나 한글·퍼센트 인코딩 텍스트를 입력합니다.'},
      ],
      howToUse: [
        '1. 상단에서 변환 방향(인코딩 또는 디코딩)을 선택합니다.',
        '2. 목적에 맞게 인코딩 범위(파라미터·값용 Component 또는 전체 URL 보존용 URI)를 고릅니다.',
        '3. 입력창에 텍스트나 URL을 붙여넣으면 아래 결과 영역에 즉시 변환됩니다.',
        '4. "결과를 입력으로 반전" 버튼을 누르면 방금 변환한 출력값을 다시 역변환해 검증할 수 있습니다.',
      ],
      resultGuide: [
        '변환된 결과와 함께 입력·출력 바이트 길이를 비교해 URL 길이 제한 여부를 확인할 수 있습니다.',
        '전체 주소 링크를 만들 때는 https:// 가 보존되었는지 URI 모드 결과를 점검하세요.',
      ],
      criteria: [
        {
          title: '전체 주소에 encodeURIComponent 사용 주의',
          detail:
            'https://example.com 전체를 Component 모드로 인코딩하면 :// 까지 %3A%2F%2F로 바뀌어 브라우저 주소창 링크로 바로 쓸 수 없게 되므로, 전체 링크에는 URI 모드를 선택하세요.',
        },
        {
          title: '잘못된 퍼센트 시퀀스 안내',
          detail:
            '디코딩 시 % 뒤에 16진수 두 자리가 빠진 불완전한 문자열이 있으면 오류 메시지를 표시해 원인 파악을 돕습니다.',
        },
      ],
      examples: [
        {
          title: '사례 1 · 검색어 파라미터 한글 인코딩 (Component 모드)',
          inputSummary: '입력: 인포킷 계산기 & 도구 / 인코딩 · Component 모드',
          processSummary: 'UTF-8 변환 및 공백·& 기호 %XX 치환',
          expectedOutput: '%EC%9D%B8%ED%8F%AC%ED%82%B7%20%EA%B3%84%EC%82%B0%EA%B8%B0%20%26%20%EB%8F%84%EA%B5%AC',
          interpretation:
            '& 문자가 %26으로 인코딩되어 URL 쿼리 파라미터 구분자와 충돌하지 않게 됩니다.',
        },
        {
          title: '사례 2 · 길게 인코딩된 한글 링크 복원 (Decode)',
          inputSummary: '입력: https://infokit.site/?q=%EC%97%B0%EC%B0%A8%EC%88%98%EB%8B%B9',
          processSummary: 'UTF-8 퍼센트 시퀀스 디코딩',
          expectedOutput: 'https://infokit.site/?q=연차수당',
          interpretation:
            '복사한 웹 주소 속 한글 단어가 무엇인지 읽기 쉽게 바로 확인할 수 있습니다.',
        },
      ],
      cautions: [
        'HTML Form(application/x-www-form-urlencoded) 방식에서는 공백을 %20 대신 + 로 표기하기도 하므로, + 기호가 공백으로 쓰인 경우에는 +를 공백으로 치환해 확인하세요.',
        '이미 인코딩된 문자열을 다시 한 번 인코딩하면 이중 인코딩(%25XX)이 되어 서버에서 정상 해석되지 않을 수 있으니 원본 여부를 확인하세요.',
      ],
      faqs: [
        {
          question: 'Component 모드와 URI 모드는 언제 구분해서 쓰나요?',
          answer:
            '검색어(q=...)처럼 파라미터 "값" 하나를 인코딩할 때는 Component(encodeURIComponent)를, https:// 가 포함된 전체 URL의 한글 경로만 바꿀 때는 URI(encodeURI)를 선택하세요.',
        },
        {
          question: '디코딩할 때 오류가 나는 이유는 무엇인가요?',
          answer:
            '주소가 중간에 잘려서 %EA%B처럼 불완전한 % 코드가 남았거나, UTF-8이 아닌 인코딩 문자(예: EUC-KR 바이트)가 포함된 경우 디코딩 오류가 발생합니다.',
        },
        {
          question: '서버에 입력한 URL이 기록되나요?',
          answer:
            '아니요. 브라우저 내장 표준 함수만으로 즉시 변환하며 입력 내용을 서버로 전송하지 않습니다.',
        },
      ],
      references: [
        {
          institution: 'IETF',
          title: 'RFC 3986 - Uniform Resource Identifier (URI): Generic Syntax',
          description: 'URL 예약 문자, 비예약 문자 및 퍼센트 인코딩 국제 표준 규격',
          url: 'https://datatracker.ietf.org/doc/html/rfc3986',
        },
      ],
    },
  },
];
