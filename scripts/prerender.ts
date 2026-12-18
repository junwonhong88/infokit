import fs from 'node:fs';
import path from 'node:path';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import App from '../src/App';
import {getSeoForRoute, resolveRoute} from '../src/config/routes';
import {buildStructuredDataForRoute} from '../src/config/structuredData';

const PRERENDER_TARGETS: Array<{routePath: string; outputRelPath: string}> = [
  {routePath: '/', outputRelPath: 'index.html'},
  {routePath: '/hourly-wage', outputRelPath: 'hourly-wage/index.html'},
  {routePath: '/weekly-allowance', outputRelPath: 'weekly-allowance/index.html'},
  {routePath: '/overtime-pay', outputRelPath: 'overtime-pay/index.html'},
  {routePath: '/severance-pay', outputRelPath: 'severance-pay/index.html'},
  {routePath: '/annual-leave', outputRelPath: 'annual-leave/index.html'},
  {routePath: '/minimum-wage', outputRelPath: 'minimum-wage/index.html'},
  {routePath: '/ordinary-wage', outputRelPath: 'ordinary-wage/index.html'},
  {routePath: '/dismissal-allowance', outputRelPath: 'dismissal-allowance/index.html'},
  {routePath: '/social-insurance', outputRelPath: 'social-insurance/index.html'},
  {routePath: '/freelancer-tax', outputRelPath: 'freelancer-tax/index.html'},
  {routePath: '/salary-after-tax', outputRelPath: 'salary-after-tax/index.html'},
  {routePath: '/vat-calculator', outputRelPath: 'vat-calculator/index.html'},
  {routePath: '/income-tax', outputRelPath: 'income-tax/index.html'},
  {routePath: '/loan-interest', outputRelPath: 'loan-interest/index.html'},
  {routePath: '/loan-comparison', outputRelPath: 'loan-comparison/index.html'},
  {routePath: '/deposit-interest', outputRelPath: 'deposit-interest/index.html'},
  {routePath: '/dsr-calculator', outputRelPath: 'dsr-calculator/index.html'},
  {routePath: '/card-installment', outputRelPath: 'card-installment/index.html'},
  {routePath: '/mortgage-calculator', outputRelPath: 'mortgage-calculator/index.html'},
  {routePath: '/jeonse-loan', outputRelPath: 'jeonse-loan/index.html'},
  {routePath: '/jeonse-vs-rent', outputRelPath: 'jeonse-vs-rent/index.html'},
  {routePath: '/real-estate-fee', outputRelPath: 'real-estate-fee/index.html'},
  {routePath: '/acquisition-tax', outputRelPath: 'acquisition-tax/index.html'},
  {routePath: '/area-converter', outputRelPath: 'area-converter/index.html'},
  {routePath: '/car-loan', outputRelPath: 'car-loan/index.html'},
  {routePath: '/car-acquisition-tax', outputRelPath: 'car-acquisition-tax/index.html'},
  {routePath: '/car-tax', outputRelPath: 'car-tax/index.html'},
  {routePath: '/car-maintenance', outputRelPath: 'car-maintenance/index.html'},
  {routePath: '/car-purchase-comparison', outputRelPath: 'car-purchase-comparison/index.html'},
  {routePath: '/tools', outputRelPath: 'tools/index.html'},
  {routePath: '/category/salary-labor', outputRelPath: 'category/salary-labor/index.html'},
  {routePath: '/category/tax-insurance', outputRelPath: 'category/tax-insurance/index.html'},
  {routePath: '/category/finance-loan', outputRelPath: 'category/finance-loan/index.html'},
  {routePath: '/category/real-estate', outputRelPath: 'category/real-estate/index.html'},
  {routePath: '/category/automotive', outputRelPath: 'category/automotive/index.html'},
  {routePath: '/category/life-calc', outputRelPath: 'category/life-calc/index.html'},
  {routePath: '/category/info-docs', outputRelPath: 'category/info-docs/index.html'},
  {routePath: '/about', outputRelPath: 'about/index.html'},
  {routePath: '/contact', outputRelPath: 'contact/index.html'},
  {routePath: '/privacy', outputRelPath: 'privacy/index.html'},
  {routePath: '/terms', outputRelPath: 'terms/index.html'},
  {routePath: '/disclaimer', outputRelPath: 'disclaimer/index.html'},
  {routePath: '/404', outputRelPath: '404.html'},
];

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
  return html.replace(regex, (_match, prefix: string, quote: string, suffix: string) => {
    return `${prefix}${quote}${escaped}${quote}${suffix}`;
  });
}

function main(): void {
  const distDir = path.resolve(import.meta.dirname, '../dist');
  const templatePath = path.join(distDir, 'index.html');

  if (!fs.existsSync(templatePath)) {
    throw new Error(`Template not found at ${templatePath}. Run vite build first.`);
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf-8');

  for (const target of PRERENDER_TARGETS) {
    const {routePath, outputRelPath} = target;
    const route = resolveRoute(routePath);
    const seo = getSeoForRoute(route);
    const structuredData = buildStructuredDataForRoute(route);
    const appHtml = renderToString(createElement(App, {initialPath: routePath}));

    let pageHtml = templateHtml;

    pageHtml = pageHtml.replace(
      /<title>[\s\S]*?<\/title>/i,
      () => `<title>${escapeHtmlText(seo.title)}</title>`
    );

    pageHtml = replaceMetaContent(pageHtml, 'name', 'description', seo.description);
    pageHtml = replaceMetaContent(pageHtml, 'name', 'robots', seo.robots);
    pageHtml = replaceMetaContent(pageHtml, 'property', 'og:title', seo.title);
    pageHtml = replaceMetaContent(pageHtml, 'property', 'og:description', seo.description);
    pageHtml = replaceMetaContent(pageHtml, 'name', 'twitter:title', seo.title);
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

  console.log(`Prerendered ${PRERENDER_TARGETS.length} targets into dist/.`);
}

main();
