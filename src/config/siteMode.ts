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
