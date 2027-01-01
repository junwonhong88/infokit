/**
 * Temporary operating mode switch for Infokit.
 *
 * When `KOREAN_FIRST_MODE` is `true` (default during AdSense re-review):
 * - Every visitor in every region lands on the Korean homepage (`/`) without
 *   IP-based (GeoJS), browser-language, timezone, or saved-preference auto-redirects.
 * - The Global Utilities section (`#global-utilities`) on the Korean homepage and
 *   the regional site link row in the Korean footer are temporarily hidden.
 * - Search engine bots (Googlebot, Yeti, etc.) and regular browsers receive the
 *   exact same HTML and behavior (no User-Agent differentiation).
 * - All global/regional pages, URLs, tools, translations, routing, sitemap entries,
 *   and the manual CountrySwitcher remain preserved and directly accessible.
 *
 * To restore full global auto-detection and homepage links later, change this
 * single constant back to `false` and rebuild.
 */
export const KOREAN_FIRST_MODE = true;

/**
 * 해외·글로벌 페이지 임시 noindex 스위치.
 *
 * `TEMP_WORLD_NOINDEX`가 `true`이면:
 * - `global-home`, `global-tool`(available 여부보다 우선), `global-info`,
 *   `global-common-hub`(`/global/`), `global-common-tool`(`/global/*`) 5개 라우트의
 *   robots 메타가 모두 `noindex, follow`로 출력됩니다.
 * - `scripts/prerender.ts`에서 `sitemap-world.xml`을 생성하지 않으며(기존 파일 제거),
 *   `sitemap.xml`(sitemapindex)에는 `sitemap-ko.xml` 항목 하나만 포함됩니다.
 * - 한국어 핵심 페이지(`/`, `/kr/`, 계산기, 카테고리, 가이드, FAQ, 실수령액 표,
 *   `/platform/*`, 정책·정보, 사이트맵)의 robots 및 `sitemap-ko.xml`은 그대로 유지됩니다.
 *
 * 원래 상태로 되돌릴 때:
 * - 이 상수를 `false`로 바꾸고 `npm run build`를 실행하면 5개 라우트의 robots와
 *   `sitemap-world.xml`·`sitemap.xml`이 기존 로직대로 복원됩니다.
 * - 함께 제거한 `public/robots.txt`의 `Sitemap: https://infokit.site/sitemap-world.xml`
 *   줄도 다시 추가해 주세요.
 */
export const TEMP_WORLD_NOINDEX = true;

