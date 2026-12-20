# Security Summary

- **Platform & Runtime Model**: Static React + TypeScript + Vite SPA prerendered for GitHub Pages (`https://infokit.site`) behind Cloudflare. Unused backend/AI packages (`@google/genai`, `express`, `dotenv`, `@types/express`) were removed from `package.json`; all 42 tools execute purely client-side inside browser memory, and GA4 (`G-GYFCG84FP7`) receives only anonymized `page_path`, `page_location`, and `page_title` page views.
- **Cryptographic Randomness & Utility Safety**:
  - `src/utils/devTools.ts` generates passwords using `globalThis.crypto.getRandomValues` with rejection sampling (eliminating modulo bias) and Fisher-Yates shuffling. Raw generated passwords are never written to `localStorage`, URL parameters, analytics, or share messages (sharing emits policy/entropy metadata only).
  - `computeLineDiff` guards against quadratic latency growth on oversized texts; `formatAndValidateJson` uses native `JSON.parse` with explicit line/column syntax reporting; `transformUrlText` catches malformed `%XX` sequences cleanly; `generateQrCodeDataUrl` enforces text/size bounds and produces PNG DataURL / SVG downloads locally.
- **Share Links & External Kakao SDK Hardening**:
  - `src/utils/shareUtils.ts` (`buildCanonicalShareUrl`) strips all query strings and hashes so user inputs never appear in shared URLs.
  - `src/utils/kakaoSdk.ts` dynamically loads Kakao JS SDK `2.8.1` with SHA-384 Subresource Integrity (`integrity`) and `crossOrigin="anonymous"`, reads only the optional public `import.meta.env.VITE_KAKAO_JS_KEY`, never hardcodes secrets, and gracefully falls back to clipboard copy when unconfigured.
- **XSS, Open Redirect & Storage Validation**:
  - Full source scan confirms zero instances of `dangerouslySetInnerHTML`, `.innerHTML`, `document.write`, `eval`, `new Function`, `window.open`, or executable `javascript:` URLs.
  - `src/utils/security.ts` enforces `http:`/`https:` URL allowlisting (`sanitizeExternalUrl`), rejects external/protocol-relative redirects (`sanitizeInternalPath`), strips control characters (`sanitizePlainText`), and checks ISO calendar ranges (`isValidIsoDate`).
- **Build & Cloudflare HTTP Headers**:
  - `vite.config.ts` disables production sourcemaps (`build.sourcemap: false`); `index.html` sets `Referrer-Policy` meta (`strict-origin-when-cross-origin`); `.env.example` documents `VITE_KAKAO_JS_KEY` only.
  - `docs/CLOUDFLARE_SECURITY_HEADERS.md` and `SECURITY.md` document Cloudflare Response Header / CSP configuration (`t1.kakaocdn.net`, `sharer.kakao.com`, `kauth.kakao.com`, AdSense, GA4, FormSubmit, Google Fonts).
- **Dependencies**: `npm audit --json` reports `0` known vulnerabilities across `206` packages (`critical: 0, high: 0, moderate: 0, low: 0`).

## PoC Verification

- **XSS Sink Scan**:
  - Command: `grep -rnE "dangerouslySetInnerHTML|\.innerHTML\b|document\.write\(|eval\(|new Function\(|window\.open\(|javascript:" src/ index.html || true`
  - Observed Output: Only comment match `src/utils/security.ts:9`, zero executable DOM sinks.
- **Type Check & Production Build (`tsc --noEmit`, `vite build`, prerender)**:
  - Commands: `compile_applet`, `lint_applet` (`tsc --noEmit`), and `npm run build` (`vite build && tsx scripts/prerender.ts`).
  - Observed Output: `tsc --noEmit` exited `0`; `vite build` bundled `1,778` modules cleanly with 0 `.map` files; `scripts/prerender.ts` generated `Prerendered 97 targets into dist/.`.
- **Distribution Asset & SEO Verification (`node -e ...`)**:
  - Verified exact `dist/ads.txt` (`google.com, pub-5105545605708726, DIRECT, f08c47fec0942fa0`), `dist/robots.txt`, bilingual lockup (`infokit` + `인포킷`), AdSense/GA4 tags across new pages, 0 sourcemaps, 0 unused AI references in JS assets, and all `95` `public/sitemap.xml` URLs present in `dist/`.
  - Observed Output: `POST_BUILD_DIST_VERIFIED { sitemapUrls: 95, assetCount: 2 }`.
- **Calculation, Dev Tools, Share Privacy & Security Assertions (`npx tsx -e ...`)**:
  - Verified `calculateSocialInsurance` component sum, non-taxable deduction, 6 worker deductions, employer separation, zero `산재보험` worker charge, exact parity with `calculateSalaryAfterTax`, `2025_H1` vs `2026_H1` simplified tax table (`109,590` vs `108,090` for 4,010,000 KRW / 3 dependents), monotonic curve across 30M–45M, 5 dev utilities (`QR`, `CSPRNG password`, `Diff`, `JSON`, `URL`), canonical share URL query stripping, security sanitizers, 7 active categories, 6 curated popular tools, and 42 active routes.
  - Observed Output: `ALL_INTEGRATION_ASSERTIONS_PASSED { baseSocialNet: 3070070, baseSocialIncomeTax: 99340, baseSocialLocalTax: 9930, baseSocialInsurance: 320660, tax3Dep4010_2025: 109590, tax3Dep4010_2026: 108090, tax3Dep3500: 48270, availTools: 42, categories: 7, popular: 6 }`.
- **Dependency Audit**:
  - Command: `npm audit --json`
  - Observed Output: `vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 }`.
