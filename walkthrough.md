# Security Summary

- **Platform & Runtime Model**: Static React + TypeScript + Vite SPA prerendered for GitHub Pages (`https://infokit.site`) behind Cloudflare. Unused backend/AI packages (`@google/genai`, `express`, `dotenv`, `@types/express`) are excluded; all 42 tools execute purely client-side inside browser memory, and GA4 (`G-GYFCG84FP7`) receives only anonymized `page_path`, `page_location`, and `page_title` page views.
- **Cryptographic Randomness & Utility Safety**:
  - `src/utils/devTools.ts` generates passwords using `globalThis.crypto.getRandomValues` with rejection sampling (eliminating modulo bias) and Fisher-Yates shuffling. Raw generated passwords are never written to `localStorage`, URL parameters, analytics, or share messages (sharing emits policy/entropy metadata only).
  - `computeLineDiff` guards against quadratic latency growth on oversized texts; `formatAndValidateJson` uses native `JSON.parse` with explicit line/column syntax reporting; `transformUrlText` catches malformed `%XX` sequences cleanly; `generateQrCodeDataUrl` enforces text/size bounds and produces PNG DataURL / SVG downloads locally.
- **Share Links & Third-Party Script Minimization**:
  - `src/utils/shareUtils.ts` (`buildCanonicalShareUrl`) strips all query strings and hashes so user inputs never appear in shared URLs.
  - External sharing uses `결과 복사`, `링크 복사`, and standard Web Share API (`navigator.share`); Kakao SDK (`t1.kakaocdn.net`, `VITE_KAKAO_JS_KEY`) was completely removed to eliminate unnecessary external SDK surface and unconfigured runtime errors.
- **XSS, Open Redirect & Storage Validation**:
  - Full source scan confirms zero instances of `dangerouslySetInnerHTML`, `.innerHTML`, `document.write`, `eval`, `new Function`, `window.open`, or executable `javascript:` URLs.
  - `src/utils/security.ts` enforces `http:`/`https:` URL allowlisting (`sanitizeExternalUrl`), rejects external/protocol-relative redirects (`sanitizeInternalPath` fallback `'/'`), strips control characters (`sanitizePlainText`), and checks ISO calendar ranges (`isValidIsoDate`).
- **Build & Cloudflare HTTP Headers**:
  - `vite.config.ts` disables production sourcemaps (`build.sourcemap: false`); `index.html` sets `Referrer-Policy` meta (`strict-origin-when-cross-origin`), `google-adsense-account` (`ca-pub-5105545605708726`), AdSense verification script (`adsbygoogle.js?client=ca-pub-5105545605708726`), GA4 (`G-GYFCG84FP7`), Search Console, and Naver site verification tags.
  - `docs/CLOUDFLARE_SECURITY_HEADERS.md` and `SECURITY.md` document Cloudflare Response Header / CSP configuration (AdSense, GA4, FormSubmit, Google Fonts — with Kakao domains removed).
- **Dependencies**: `npm audit --json` reports `0` known vulnerabilities (`info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0`).

## PoC Verification

- **Kakao Integration Removal Scan**:
  - Command: `grep -rnIE 'kakao|카카오|VITE_KAKAO' . --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git`
  - Observed Output: `ZERO_KAKAO_MATCHES` (0 matches across source, config, workflow, docs, and `dist/`).
- **XSS Sink Scan**:
  - Command: `grep -rnE "dangerouslySetInnerHTML|\.innerHTML\b|document\.write\(|eval\(|new Function\(|window\.open\(|javascript:" src/ index.html || true`
  - Observed Output: Only comment match `src/utils/security.ts:9`, zero executable DOM sinks.
- **Type Check & Production Build (`tsc --noEmit`, `vite build`, prerender)**:
  - Commands: `npm run lint` (`tsc --noEmit`), `npm run build` (`vite build && tsx scripts/prerender.ts`), `compile_applet`, and `lint_applet`.
  - Observed Output: `tsc --noEmit` exited `0`; `vite build` bundled `1,777` modules cleanly with `0` `.map` files; `scripts/prerender.ts` generated `Prerendered 97 targets into dist/.`.
- **Distribution Asset & SEO Verification (`node -e ...`)**:
  - Verified exact `dist/ads.txt` (`google.com, pub-5105545605708726, DIRECT, f08c47fec0942fa0`), `dist/robots.txt`, `dist/CNAME` (`infokit.site`), single `<meta name="description">`, AdSense Auto Ads script + GA4 + Search Console + Naver verification in `dist/index.html` and trust pages (`/about`, `/privacy`, `/contact`, `/terms`, `/disclaimer`), enriched 12-part guide sections in `dist/social-insurance/index.html`, and all `95` `public/sitemap.xml` URLs present in `dist/`.
  - Observed Output: `DIST_VERIFIED {"totalDistFiles":112,"sitemapUrls":95,"mapFiles":0}`.
- **Content Quality, Calculation & Security Assertions (`npx tsx -e ...`)**:
  - Verified all 42 calculators include non-empty `useCases`, `inputGuide`, `resultGuide`, `howToUse`, `formulaDetails`, `criteria` (>=2), `examples` (>=2), `cautions` (>=2), `faqs` (>=2), `references` (>=1), and `lastUpdated: '2026-12-20'`; parity between `calculateSocialInsurance` and `calculateSalaryAfterTax`; CSPRNG password/Diff/JSON/URL utilities; canonical share URL query stripping; and URL/path sanitizers.
  - Observed Output: `FUNCTIONAL_ASSERTIONS_PASSED {"tools":42,"categories":8,"socialNet":3070070,"socialIncomeTax":99340,"socialInsuranceTotal":320660}`.
- **Dependency Audit**:
  - Command: `npm audit --json`
  - Observed Output: `{"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}`.
