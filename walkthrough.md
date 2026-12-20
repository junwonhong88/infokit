# Security Summary

- **Platform & Runtime Model**: Static React + TypeScript + Vite SPA prerendered for GitHub Pages (`https://infokit.site`) behind Cloudflare. All 37 calculators operate purely client-side inside browser memory; no user salary, tax, loan, real-estate, or lifestyle inputs are sent to any server or GA4 (`G-GYFCG84FP7` receives only `page_path`, `page_location`, and `page_title`).
- **XSS & DOM Sink Audit**: Full codebase grep verified zero instances of `dangerouslySetInnerHTML`, `.innerHTML`, `document.write`, `eval`, `new Function`, `window.open`, or executable `javascript:` URLs. External reference links in `CalculatorDetailPage`, `GuidePage`, and `FaqPage` pass through `sanitizeExternalUrl()` (`http:` / `https:` allowlist only).
- **Input Bounds & Storage Sanitization**:
  - `src/utils/security.ts`: Provides `sanitizeExternalUrl`, `sanitizePlainText` (control-char stripping + length caps), `sanitizeInternalPath` (rejects protocol/backslash/`//` open-redirect prefixes), `isValidIsoDate` (`1900-01-01` ~ `2100-12-31`), and `isWithinNumberRange`.
  - `NumberInputField.tsx` enforces `maxLength={24}`; global and category searches enforce `maxLength={80}`; date inputs in `SeveranceCalculator`, `AnnualLeaveCalculator`, `DismissalAllowanceCalculator`, `DateCalculator`, and `BusinessDaysCalculator` validate calendar ranges (`1900-01-01` ~ `2100-12-31`).
  - `ContactFormSection.tsx` and `FaqPage.tsx` enforce field lengths, strip control characters via `sanitizePlainText`, submit only to `https://formsubmit.co/ajax/business0808@naver.com`, and verify strict `res.ok && data.success === true` responses before displaying success.
  - `calculationHistory.ts` and `toolPreferences.ts` validate `localStorage` data schemas and sanitize stored paths/labels on read and write.
- **Production Build & Referrer Hardening**:
  - `vite.config.ts` sets `build.sourcemap: false` (0 `.map` files emitted in `dist/assets/`).
  - `index.html` adds `<meta name="referrer" content="strict-origin-when-cross-origin" />`.
- **HTTP Security Headers / CSP (External Cloudflare Setup)**: Because GitHub Pages does not emit custom response headers, `docs/CLOUDFLARE_SECURITY_HEADERS.md` documents the exact Cloudflare Transform Rules / Worker configuration (`Content-Security-Policy-Report-Only` first covering AdSense, GA4, FormSubmit, and Google Fonts, followed by `Content-Security-Policy` enforcement, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, and HSTS).
- **Dependencies**: `npm audit --json` reports `0` known vulnerabilities across all 206 installed packages (`critical: 0, high: 0, moderate: 0, low: 0`).

## PoC Verification

- **XSS Sink Scan**:
  - Command: `grep -rnE "dangerouslySetInnerHTML|\.innerHTML\b|document\.write\(|eval\(|new Function\(|window\.open\(|javascript:" src/ index.html`
  - Observed Output: Only comment match `src/utils/security.ts:9` (`* 외부 링크가 http: 또는 https: 인지 검증하여 javascript:/data:/vbscript: 스킴을 차단합니다.`), zero executable sinks.
- **Security & Formula Assertion Suite (`npx tsx -e ...`)**:
  - Command tested `sanitizeExternalUrl("javascript:alert(1)") === null`, `sanitizeExternalUrl("https://www.law.go.kr/") === "https://www.law.go.kr/"`, `sanitizeInternalPath("https://evil.com/phish") === "/"`, `sanitizePlainText("안녕\u0000하세요\n테스트", 6) === "안녕하세요테"`, `isValidIsoDate("2026-12-19") === true`, `isValidIsoDate("1800-01-01") === false`, plus 22 calculator assertions across all 8 new life utilities and core salary/tax/finance/real-estate/automotive modules.
  - Observed Output: `ALL_28_ASSERTIONS_PASSED` (exit code 0).
- **Dependency Audit**:
  - Command: `npm audit --json`
  - Observed Output: `NPM_AUDIT_VULNS: {"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}`.
- **Production Build & Static Output Verification**:
  - Command: `npm run build` (`vite build && tsx scripts/prerender.ts`)
  - Observed Output: `Prerendered 91 targets into dist/.`; post-build verification confirmed `POST_BUILD_DIST_VERIFIED: 89 sitemap URLs, 91 prerendered targets, 0 sourcemaps, ads/GA4/tags intact.` and `dist/ads.txt` exact match (`google.com, pub-5105545605708726, DIRECT, f08c47fec0942fa0`).
