# Security Policy & Architecture (`infokit.site`)

## 1. 정적 클라이언트 사이드 아키텍처 및 데이터 비수집 원칙
- 인포킷(`https://infokit.site`)은 백엔드 데이터베이스나 서버 API 없이 동작하는 정적 React + TypeScript + Vite SPA(GitHub Pages 호스팅)입니다.
- 42개 모든 계산기 및 유틸리티 도구(급여·세금·금융·부동산·자동차·생활·텍스트·개발)는 사용자의 브라우저 메모리 내에서만 실행되며, 입력된 급여·세금·대출·텍스트·비밀번호·URL 데이터는 외부 서버로 전송되지 않습니다.
- Google Analytics 4(`G-GYFCG84FP7`)에는 `page_path`, `page_location`, `page_title`만 수동 전송하며 계산 입력값이나 개인정보를 전송하지 않습니다.

## 2. 텍스트·개발 도구 및 결과 공유 보안 통제
- **비밀번호 생성기 (`/password-generator`)**:
  - `window.crypto.getRandomValues` 기반 CSPRNG와 모듈러 편향(modulo bias)을 제거하는 기각 샘플링(rejection sampling) 및 Fisher-Yates 셔플을 사용합니다.
  - 생성된 원문 비밀번호는 `localStorage`, URL 쿼리, Analytics에 절대 저장·전송되지 않으며, 결과 공유 시에도 비밀번호 문자열을 제외한 **정책 요약(길이, 문자셋 옵션, 엔트로피)**만 공유합니다.
- **결과 공유 및 카카오톡 공유 (`src/utils/shareUtils.ts`, `src/utils/kakaoSdk.ts`)**:
  - 공유 링크(`buildCanonicalShareUrl`)는 항상 `https://infokit.site<pathname>` 정식 경로만 생성하며 쿼리스트링·해시·입력값을 포함하지 않습니다.
  - 카카오톡 SDK(`2.8.1`)는 SHA-384 `integrity` 해시와 `crossOrigin="anonymous"` 속성을 검증해 동적 로드하며, 공개 클라이언트 키인 `import.meta.env.VITE_KAKAO_JS_KEY`가 설정되지 않은 환경에서는 비밀키를 하드코딩하지 않고 클립보드 복사로 안전하게 폴백합니다.

## 3. 입력 검증, XSS 방지 및 외부 링크 보호
- DOM 직삽입 싱크(`dangerouslySetInnerHTML`, `.innerHTML`, `document.write`, `eval`, `new Function`)를 전혀 사용하지 않고 React의 기본 이스케이프 렌더링만 사용합니다.
- 외부 출처 링크는 `sanitizeExternalUrl()`(`http:`/`https:` 프로토콜만 허용)로 검증하고 `rel="noopener noreferrer"`를 적용합니다.
- 내부 경로 이동 및 `localStorage` 저장 항목은 `sanitizeInternalPath()` 및 스키마 검증을 거치며, JSON 파서(`JSON.parse`), Diff 계산(최대 라인 제한으로 2차 복잡도 지연 방지), QR 생성 입력(최대 길이 제한 및 SVG 직렬화 후 Blob 다운로드)에 크기·형식 경계를 적용합니다.

## 4. 배포 빌드 및 HTTP 보안 헤더
- `vite.config.ts`에서 프로덕션 소스맵 생성을 비활성화(`build.sourcemap: false`)합니다.
- Cloudflare 앞단 응답 헤더(`Content-Security-Policy-Report-Only`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`) 적용 가이드는 `docs/CLOUDFLARE_SECURITY_HEADERS.md`에서 관리합니다.

## 5. 취약점 제보 연락처
- 보안 관련 이상이나 계산 오류 제보는 [문의하기 페이지](https://infokit.site/contact) 또는 `business0808@naver.com`으로 연락해 주세요.
