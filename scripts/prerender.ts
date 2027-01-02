import fs from 'node:fs';
import path from 'node:path';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import App from '../src/App';
import {CALCULATOR_DEFINITIONS, getCalculatorById} from '../src/config/calculatorMeta';
import {ALL_CATEGORIES} from '../src/config/catalog';
import {FAQ_CATEGORIES, FAQ_HUB_SEO, FAQ_ITEMS, getFaqByPath} from '../src/config/faqContent';
import {GUIDE_CATEGORIES, GUIDE_HUB_SEO, getGuideCategoryById} from '../src/config/guideContent';
import {POLICY_META_MAP} from '../src/components/PolicyToolWidgets';
import {
  GLOBAL_COUNTRIES,
  GLOBAL_COUNTRY_ORDER,
  REGIONAL_COUNTRY_ORDER,
  getCountryHomePath,
  getGlobalInfoPath,
  type GlobalInfoPageId,
} from '../src/config/globalCountries';
import {GLOBAL_TOOLS_CATALOG} from '../src/config/globalToolsCatalog';
import {COMMON_TOOLS_CATALOG} from '../src/config/commonToolsCatalog';
import {LIVE_PLATFORM_CATEGORY_IDS} from '../src/config/platformRegistry';
import {EXCEL_SUITE_TOOLS} from '../src/config/excelSuiteMeta';
import {DOCS_SUITE_TOOLS} from '../src/config/docsSuiteMeta';
import {FILE_STUDIO_HUB_META, FILE_STUDIO_TOOLS} from '../src/config/fileStudioMeta';
import {PHOTO_STUDIO_HUB_META, PHOTO_STUDIO_TOOLS} from '../src/config/photoStudioMeta';
import {PRODUCTIVITY_SUITE_TOOLS} from '../src/config/productivityMeta';
import {
  INFO_PAGES,
  getBrandMetaForRoute,
  getHreflangsForRoute,
  getHtmlLangForRoute,
  getOgLocaleForRoute,
  getSeoForRoute,
  resolveRoute,
  toCanonicalUrl,
  type AppRoute,
} from '../src/config/routes';
import {buildStructuredDataForRoute} from '../src/config/structuredData';
import {TEMP_WORLD_NOINDEX} from '../src/config/siteMode';

const GLOBAL_INFO_IDS: GlobalInfoPageId[] = ['about', 'contact', 'privacy', 'terms', 'disclaimer'];

function toOutputRelPath(routePath: string): string {
  if (routePath === '/') return 'index.html';
  if (routePath === '/404') return '404.html';
  const cleaned = routePath.replace(/^\/+/, '').replace(/\/+$/, '');
  return `${cleaned}/index.html`;
}

function buildPrerenderTargets(): Array<{routePath: string; outputRelPath: string}> {
  const globalHomePaths = GLOBAL_COUNTRY_ORDER.flatMap((code) =>
    GLOBAL_COUNTRIES[code].supportedLocales
      .map((locale) => getCountryHomePath(code, locale))
      .filter((p) => p !== '/')
  );
  const globalToolPaths = GLOBAL_TOOLS_CATALOG.map((t) => t.path);
  const globalInfoPaths = REGIONAL_COUNTRY_ORDER.flatMap((code) =>
    GLOBAL_COUNTRIES[code].supportedLocales.flatMap((locale) =>
      GLOBAL_INFO_IDS.map((pid) => getGlobalInfoPath(code, pid, locale))
    )
  );

  const globalCommonPaths = [
    '/global/',
    ...COMMON_TOOLS_CATALOG.map((t) => t.path),
  ];

  const platformCategoryPaths = LIVE_PLATFORM_CATEGORY_IDS.map((id) => `/platform/${id}`);
  const excelToolPaths = EXCEL_SUITE_TOOLS.map((t) => t.path);
  const docsToolPaths = DOCS_SUITE_TOOLS.map((t) => t.path);
  const fileStudioPaths = [
    FILE_STUDIO_HUB_META.path,
    ...FILE_STUDIO_TOOLS.map((t) => t.path),
  ];
  const photoStudioPaths = [
    PHOTO_STUDIO_HUB_META.path,
    ...PHOTO_STUDIO_TOOLS.map((t) => t.path),
  ];
  const prodToolPaths = PRODUCTIVITY_SUITE_TOOLS.map((t) => t.path);

  const paths = [
    '/',
    '/kr/',
    ...globalHomePaths,
    ...globalToolPaths,
    ...globalInfoPaths,
    ...globalCommonPaths,
    ...platformCategoryPaths,
    ...excelToolPaths,
    ...docsToolPaths,
    ...fileStudioPaths,
    ...photoStudioPaths,
    ...prodToolPaths,
    ...CALCULATOR_DEFINITIONS.map((c) => c.path),
    ...ALL_CATEGORIES.map((c) => c.path),
    '/guide',
    ...GUIDE_CATEGORIES.map((g) => g.path),
    '/faq',
    ...FAQ_CATEGORIES.map((c) => c.path),
    ...FAQ_ITEMS.map((item) => item.path),
    '/salary-table',
    '/monthly-salary-table',
    '/letter',
    '/calendar',
    '/calendar/2027',
    '/calendar/year-end-tax',
    '/calendar/auto-tax-january',
    '/calendar/vat-january',
    '/calendar/national-scholarship-2027-1',
    '/calendar/youth-future-savings-3',
    '/sitemap',
    ...INFO_PAGES.map((p) => p.path),
    '/404',
  ];

  const seen = new Set<string>();
  const targets: Array<{routePath: string; outputRelPath: string}> = [];
  for (const routePath of paths) {
    if (seen.has(routePath)) {
      throw new Error(`Duplicate prerender route path detected: ${routePath}`);
    }
    seen.add(routePath);
    targets.push({routePath, outputRelPath: toOutputRelPath(routePath)});
  }
  return targets;
}

const PRERENDER_TARGETS = buildPrerenderTargets();

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function replaceMetaContent(
  html: string,
  attrName: 'name' | 'property',
  attrValue: string,
  newContent: string
): string {
  const regex = new RegExp(
    `(<meta\\s+[^>]*${attrName}=["']${attrValue}["'][^>]*\\scontent=)(["'])[\\s\\S]*?\\2([^>]*>)`,
    'i'
  );
  const escaped = escapeHtmlAttr(newContent);
  if (!regex.test(html)) {
    return html.replace(
      /<\/head>/i,
      `    <meta ${attrName}="${attrValue}" content="${escaped}" />\n  </head>`
    );
  }
  return html.replace(regex, (_match, prefix: string, quote: string, suffix: string) => {
    return `${prefix}${quote}${escaped}${quote}${suffix}`;
  });
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function normalizeIsoDate(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  return ISO_DATE_RE.test(trimmed) ? trimmed : null;
}

function resolveLastmodForRoute(route: AppRoute): string | null {
  if (route.type === 'calculator') {
    return normalizeIsoDate(getCalculatorById(route.calculatorId).lastUpdated);
  }
  if (route.type === 'global-tool') {
    return normalizeIsoDate(POLICY_META_MAP[route.country].lastVerifiedDate);
  }
  if (route.type === 'guide') {
    if (route.categoryId) {
      return normalizeIsoDate(getGuideCategoryById(route.categoryId).lastUpdated);
    }
    return normalizeIsoDate(GUIDE_HUB_SEO.lastUpdated);
  }
  if (route.type === 'faq') {
    if (route.faqPath) {
      return normalizeIsoDate(getFaqByPath(route.faqPath)?.lastUpdated);
    }
    if (!route.categoryId) {
      return normalizeIsoDate(FAQ_HUB_SEO.lastUpdated);
    }
  }
  return null;
}

const WORLD_PREFIXES = [
  '/global/',
  ...REGIONAL_COUNTRY_ORDER.map((code) => `/${code}/`),
];

function isWorldUrl(loc: string): boolean {
  const pathname = loc.startsWith('http') ? new URL(loc).pathname : loc;
  return WORLD_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function buildUrlsetXml(urlNodes: string[]): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urlNodes,
    '</urlset>',
    '',
  ].join('\n');
}

function buildSitemapFiles(): {
  indexXml: string;
  koXml: string;
  worldXml: string;
  koCount: number;
  worldCount: number;
} {
  const indexableTargets = PRERENDER_TARGETS.filter((t) => {
    if (t.routePath === '/404' || t.routePath === '/kr/') return false;
    const seo = getSeoForRoute(resolveRoute(t.routePath));
    return Boolean(
      seo.canonicalUrl &&
        seo.robots.startsWith('index') &&
        seo.canonicalUrl === toCanonicalUrl(t.routePath)
    );
  });

  const seenLocs = new Set<string>();
  const koNodes: string[] = [];
  const worldNodes: string[] = [];
  let koMaxLastmod: string | null = null;
  let worldMaxLastmod: string | null = null;

  for (const target of indexableTargets) {
    const route = resolveRoute(target.routePath);
    const seo = getSeoForRoute(route);
    const loc = seo.canonicalUrl ?? toCanonicalUrl(target.routePath);
    if (seenLocs.has(loc)) {
      continue;
    }
    seenLocs.add(loc);

    const lastmod = resolveLastmodForRoute(route);
    let changefreq = 'monthly';
    let priority = '0.7';
    if (route.type === 'home' || route.type === 'global-home') {
      changefreq = 'weekly';
      priority = route.path === '/' ? '1.0' : '0.9';
    } else if (
      route.type === 'calculator' ||
      route.type === 'global-tool' ||
      route.type === 'global-common-tool' ||
      route.type === 'excel-tool' ||
      route.type === 'docs-tool' ||
      route.type === 'file-studio-tool' ||
      route.type === 'photo-studio-tool' ||
      route.type === 'productivity-tool'
    ) {
      changefreq = 'weekly';
      priority = '0.9';
    } else if (
      route.type === 'category' ||
      route.type === 'platform-category' ||
      route.type === 'file-studio-hub' ||
      route.type === 'photo-studio-hub' ||
      route.type === 'guide' ||
      route.type === 'faq' ||
      route.type === 'salary-table' ||
      route.type === 'monthly-salary-table' ||
      route.type === 'letter' ||
      route.type === 'calendar' ||
      route.type === 'global-common-hub'
    ) {
      changefreq = 'weekly';
      priority = '0.8';
    } else if (route.type === 'sitemap') {
      changefreq = 'weekly';
      priority = '0.6';
    } else if (route.type === 'info' || route.type === 'global-info') {
      changefreq = 'yearly';
      priority = '0.4';
    }

    const lines = [
      '  <url>',
      `    <loc>${escapeHtmlText(loc)}</loc>`,
      ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority}</priority>`,
      '  </url>',
    ];
    const node = lines.join('\n');
    if (isWorldUrl(loc)) {
      worldNodes.push(node);
      if (lastmod && (!worldMaxLastmod || lastmod > worldMaxLastmod)) {
        worldMaxLastmod = lastmod;
      }
    } else {
      koNodes.push(node);
      if (lastmod && (!koMaxLastmod || lastmod > koMaxLastmod)) {
        koMaxLastmod = lastmod;
      }
    }
  }

  const indexEntries = [
    {loc: 'https://infokit.site/sitemap-ko.xml', lastmod: koMaxLastmod},
    ...(!TEMP_WORLD_NOINDEX
      ? [{loc: 'https://infokit.site/sitemap-world.xml', lastmod: worldMaxLastmod}]
      : []),
  ].map((entry) =>
    [
      '  <sitemap>',
      `    <loc>${entry.loc}</loc>`,
      ...(entry.lastmod ? [`    <lastmod>${entry.lastmod}</lastmod>`] : []),
      '  </sitemap>',
    ].join('\n')
  );

  const indexXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...indexEntries,
    '</sitemapindex>',
    '',
  ].join('\n');

  return {
    indexXml,
    koXml: buildUrlsetXml(koNodes),
    worldXml: buildUrlsetXml(worldNodes),
    koCount: koNodes.length,
    worldCount: worldNodes.length,
  };
}

function main(): void {
  const distDir = path.resolve(import.meta.dirname, '../dist');
  const publicDir = path.resolve(import.meta.dirname, '../public');
  const templatePath = path.join(distDir, 'index.html');

  if (!fs.existsSync(templatePath)) {
    throw new Error(`Template not found at ${templatePath}. Run vite build first.`);
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf-8');

  for (const target of PRERENDER_TARGETS) {
    const {routePath, outputRelPath} = target;
    const route = resolveRoute(routePath);
    const seo = getSeoForRoute(route);
    const brandMeta = getBrandMetaForRoute(route);
    const htmlLang = getHtmlLangForRoute(route);
    const ogLocale = getOgLocaleForRoute(route);
    const hreflangs = getHreflangsForRoute(route);
    const structuredData = buildStructuredDataForRoute(route);
    const appHtml = renderToString(createElement(App, {initialPath: routePath}));

    let pageHtml = templateHtml;

    pageHtml = pageHtml.replace(
      /<html\s+lang=["'][^"']*["']/i,
      `<html lang="${escapeHtmlAttr(htmlLang)}"`
    );

    pageHtml = pageHtml.replace(
      /<title>[\s\S]*?<\/title>/i,
      () => `<title>${escapeHtmlText(seo.title)}</title>`
    );

    pageHtml = replaceMetaContent(pageHtml, 'name', 'description', seo.description);
    if (brandMeta.keywords === null) {
      pageHtml = pageHtml.replace(/<meta\s+[^>]*name=["']keywords["'][^>]*>\s*/i, '');
    } else {
      pageHtml = replaceMetaContent(pageHtml, 'name', 'keywords', brandMeta.keywords);
    }
    pageHtml = replaceMetaContent(pageHtml, 'name', 'robots', seo.robots);
    pageHtml = replaceMetaContent(pageHtml, 'property', 'og:site_name', brandMeta.ogSiteName);
    pageHtml = replaceMetaContent(pageHtml, 'property', 'og:title', seo.ogTitle ?? seo.title);
    pageHtml = replaceMetaContent(pageHtml, 'property', 'og:description', seo.description);
    pageHtml = replaceMetaContent(pageHtml, 'property', 'og:locale', ogLocale);
    pageHtml = replaceMetaContent(pageHtml, 'property', 'og:image:alt', brandMeta.ogImageAlt);
    pageHtml = replaceMetaContent(pageHtml, 'name', 'twitter:title', seo.ogTitle ?? seo.title);
    pageHtml = replaceMetaContent(pageHtml, 'name', 'twitter:description', seo.description);

    if (seo.canonicalUrl) {
      pageHtml = replaceMetaContent(pageHtml, 'property', 'og:url', seo.canonicalUrl);
      pageHtml = pageHtml.replace(
        /<link\s+rel=["']canonical["'][^>]*>/i,
        () => `<link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl!)}" />`
      );
    } else {
      pageHtml = pageHtml.replace(/<link\s+rel=["']canonical["'][^>]*>\s*/i, '');
      pageHtml = pageHtml.replace(/<meta\s+property=["']og:url["'][^>]*>\s*/i, '');
    }

    // Remove any existing hreflang links and inject route-specific alternates
    pageHtml = pageHtml.replace(/<link\s+rel=["']alternate["'][^>]*hreflang=["'][^"']*["'][^>]*>\s*/gi, '');
    if (hreflangs.length > 0) {
      const altTags = hreflangs
        .map(
          (alt) =>
            `    <link rel="alternate" hreflang="${escapeHtmlAttr(alt.hreflang)}" href="${escapeHtmlAttr(alt.href)}" />`
        )
        .join('\n');
      pageHtml = pageHtml.replace(/<\/head>/i, `${altTags}\n  </head>`);
    }

    const safeJsonLd = JSON.stringify(structuredData, null, 2).replace(/<\//g, '<\\/');
    pageHtml = pageHtml.replace(
      /<script\s+id=["']structured-data["']\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>/i,
      () =>
        `<script id="structured-data" type="application/ld+json">\n${safeJsonLd}\n    </script>`
    );

    pageHtml = pageHtml.replace(
      /<div\s+id=["']root["']><\/div>/i,
      () => `<div id="root">${appHtml}</div>`
    );

    const outputPath = path.join(distDir, outputRelPath);
    fs.mkdirSync(path.dirname(outputPath), {recursive: true});
    fs.writeFileSync(outputPath, pageHtml, 'utf-8');
  }

  const {indexXml, koXml, worldXml, koCount, worldCount} = buildSitemapFiles();
  const distWorldSitemapPath = path.join(distDir, 'sitemap-world.xml');
  const publicWorldSitemapPath = path.join(publicDir, 'sitemap-world.xml');

  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), indexXml, 'utf-8');
  fs.writeFileSync(path.join(distDir, 'sitemap-ko.xml'), koXml, 'utf-8');
  if (TEMP_WORLD_NOINDEX) {
    fs.rmSync(distWorldSitemapPath, {force: true});
  } else {
    fs.writeFileSync(distWorldSitemapPath, worldXml, 'utf-8');
  }

  if (fs.existsSync(publicDir)) {
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), indexXml, 'utf-8');
    fs.writeFileSync(path.join(publicDir, 'sitemap-ko.xml'), koXml, 'utf-8');
    if (TEMP_WORLD_NOINDEX) {
      fs.rmSync(publicWorldSitemapPath, {force: true});
    } else {
      fs.writeFileSync(publicWorldSitemapPath, worldXml, 'utf-8');
    }
  }

  console.log(
    TEMP_WORLD_NOINDEX
      ? `Prerendered ${PRERENDER_TARGETS.length} targets and synced sitemap.xml index (ko: ${koCount}, world: ${worldCount}, sitemap-world.xml skipped).`
      : `Prerendered ${PRERENDER_TARGETS.length} targets and synced sitemap.xml index (ko: ${koCount}, world: ${worldCount}).`
  );
}

main();
