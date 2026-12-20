# INFOKIT HTTP 보안 헤더 & CSP 적용 가이드 (GitHub Pages + Cloudflare)

## 1. 정적 호스팅(GitHub Pages)의 구조적 한계

`https://infokit.site`는 GitHub Pages 정적 파일 호스팅을 사용하므로 원본 서버에서 임의의 HTTP 응답 헤더(`Content-Security-Policy-Report-Only`, `frame-ancestors`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`)를 직접 내려줄 수 없습니다.

또한 브라우저는 `<meta http-equiv="Content-Security-Policy-Report-Only">`를 지원하지 않으며, `<meta http-equiv="Content-Security-Policy">`에서도 `frame-ancestors` 지시어를 무시합니다. 따라서 `index.html`에 `<meta name="referrer" content="strict-origin-when-cross-origin" />`을 우선 적용하고, 나머지 HTTP 보안 헤더는 **Cloudflare 앞단(DNS 프록시 + Response Header Transform Rule 또는 Cloudflare Worker)**에서 설정해야 합니다.

---

## 2. Google AdSense · GA4 · Google Fonts · Kakao Share · FormSubmit 허용 도메인 목록

현재 `infokit.site`가 실제로 사용하는 외부 리소스/연동 도메인 기준:
- **Self**: `'self'` (`https://infokit.site`)
- **Google Fonts**: `https://fonts.googleapis.com` (style), `https://fonts.gstatic.com` (font)
- **Google Analytics 4 (`G-GYFCG84FP7`)**: `https://www.googletagmanager.com`, `https://www.google-analytics.com`, `https://analytics.google.com`, `https://region1.google-analytics.com`
- **Google AdSense (`ca-pub-5105545605708726`)**: `https://pagead2.googlesyndication.com`, `https://googleads.g.doubleclick.net`, `https://tpc.googlesyndication.com`, `https://ep1.adtrafficquality.google`, `https://ep2.adtrafficquality.google`, `https://fundingchoicesmessages.google.com`
- **카카오톡 공유 SDK v2 (`2.8.1`, SRI 검증)**: `https://t1.kakaocdn.net` (`script-src`), `https://sharer.kakao.com` (`connect-src`, `frame-src`), `https://kauth.kakao.com` (`frame-src`)
- **문의/FAQ 제안 폼(FormSubmit)**: `https://formsubmit.co`

---

## 3. 단계별 CSP (1단계 Report-Only → 2단계 적용)

### 1단계: `Content-Security-Policy-Report-Only` (모니터링 먼저 시작)
기존 AdSense 광고, GA4 태그, 카카오톡 공유 SDK가 차단되지 않는지 확인하기 위해 먼저 **Report-Only** 헤더로 최소 7일 이상 모니터링하세요.

```text
Content-Security-Policy-Report-Only:
  default-src 'self';
  base-uri 'self';
  object-src 'none';
  frame-ancestors 'none';
  form-action 'self' https://formsubmit.co https://sharer.kakao.com;
  script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://fundingchoicesmessages.google.com https://t1.kakaocdn.net;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src 'self' https://fonts.gstatic.com data:;
  img-src 'self' data: https:;
  connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://pagead2.googlesyndication.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://formsubmit.co https://sharer.kakao.com;
  frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://ep2.adtrafficquality.google https://fundingchoicesmessages.google.com https://sharer.kakao.com https://kauth.kakao.com;
  upgrade-insecure-requests;
```

> 참고: `index.html`에 보존된 인라인 GA4 `<script>` 태그 및 Tailwind/AdSense 동적 스타일과 호환되도록 초기에는 `'unsafe-inline'`을 포함하되, 추후 Cloudflare Worker에서 Nonce 주입 구조를 도입하면 `script-src`의 `'unsafe-inline'`을 `'strict-dynamic'` + nonce 방식으로 추가 고도화할 수 있습니다. `https://t1.kakaocdn.net/kakao_js_sdk/2.8.1/kakao.min.js`는 `src/utils/kakaoSdk.ts`에서 SHA-384 Subresource Integrity(`integrity`)와 `crossOrigin="anonymous"`를 함께 검증하여 동적으로 로드합니다.

---

## 4. Cloudflare Dashboard (Response Header Transform Rule) 설정 값

Cloudflare Dashboard → `infokit.site` → **Rules → Transform Rules → Modify Response Header**에서 아래 헤더를 추가하세요:

| 헤더 이름 | 설정 값 | 목적 |
|---|---|---|
| `X-Content-Type-Options` | `nosniff` | MIME 스니핑 방지 |
| `X-Frame-Options` | `DENY` | 클릭재킹(Iframe 삽입) 차단 |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | 경로/쿼리 유출 최소화 |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` | 불필요한 브라우저 권한 차단 |
| `Content-Security-Policy-Report-Only` | (위 3절 정책 문자열 1줄) | 1단계 CSP 위반 점검 |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | HTTPS 강제 (TLS 정상 동작 확인 후 적용) |

> **HSTS 적용 전 확인 체크리스트**: `infokit.site` 및 모든 서브도메인(`www.infokit.site`)이 HTTPS 인증서 오류 없이 정상 접속되는지 먼저 확인하세요. `preload` 지시어는 의도치 않은 서브도메인 HTTP 접근을 영구 차단하므로 모든 서브도메인 점검이 끝난 뒤 별도 검토합니다.

---

## 5. Cloudflare Worker 대체 예시 (선택)

Transform Rule 대신 Worker를 사용할 경우 아래 코드를 배포할 수 있습니다:

```javascript
export default {
  async fetch(request) {
    const response = await fetch(request);
    const headers = new Headers(response.headers);

    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('X-Frame-Options', 'DENY');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    headers.set(
      'Content-Security-Policy-Report-Only',
      [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "frame-ancestors 'none'",
        "form-action 'self' https://formsubmit.co https://sharer.kakao.com",
        "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://fundingchoicesmessages.google.com https://t1.kakaocdn.net",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: https:",
        "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://pagead2.googlesyndication.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://formsubmit.co https://sharer.kakao.com",
        "frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://ep2.adtrafficquality.google https://fundingchoicesmessages.google.com https://sharer.kakao.com https://kauth.kakao.com",
        'upgrade-insecure-requests',
      ].join('; ')
    );

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
```
