import {getCalculatorById} from './calculatorMeta';
import {getCategoryById} from './catalog';
import {
  FAQ_HUB_SEO,
  FAQ_ITEMS,
  getFaqByPath,
  getFaqCategoryById,
  getFaqItemsByCategory,
} from './faqContent';
import {GUIDE_HUB_SEO, getGuideCategoryById} from './guideContent';
import {GLOBAL_COUNTRIES, GLOBAL_LOCALES, getCountryHomePath} from './globalCountries';
import {getGlobalToolByPath} from './globalToolsCatalog';
import {getCommonToolByPath} from './commonToolsCatalog';
import {getUiDictionary} from './globalTranslations';
import {
  getPlatformCategoryById,
  getPlatformCategoryCopy,
} from './platformRegistry';
import {getExcelToolMetaBySlug} from './excelSuiteMeta';
import {getDocsToolMetaBySlug} from './docsSuiteMeta';
import {getProductivityToolMetaBySlug} from './productivityMeta';
import {getProductivityStrings} from './productivityI18n';
import {INFO_PAGES, SITE_ORIGIN, type AppRoute} from './routes';

export function buildStructuredDataForRoute(route: AppRoute): Record<string, unknown> {
  if (route.type === 'global-home') {
    const cfg = GLOBAL_COUNTRIES[route.country];
    const locMeta = GLOBAL_LOCALES[route.locale];
    const dict = getUiDictionary(route.country, route.locale);
    const homeUrl = `${SITE_ORIGIN}${getCountryHomePath(route.country, route.locale)}`;
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: `infokit ${cfg.code.toUpperCase()}`,
          url: homeUrl,
          inLanguage: locMeta.htmlLang,
          description: dict.hero.subtitle,
        },
        {
          '@type': 'Organization',
          name: 'infokit',
          url: SITE_ORIGIN,
          logo: `${SITE_ORIGIN}/apple-touch-icon.png`,
        },
      ],
    };
  }

  if (route.type === 'excel-tool') {
    const meta = getExcelToolMetaBySlug(route.slug);
    if (meta) {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: meta.nameKo,
            url: `${SITE_ORIGIN}${meta.path}`,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'All',
            inLanguage: 'ko',
            description: meta.seoDescKo,
            offers: {'@type': 'Offer', price: '0', priceCurrency: 'KRW'},
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {'@type': 'ListItem', position: 1, name: '인포킷', item: `${SITE_ORIGIN}/`},
              {'@type': 'ListItem', position: 2, name: '엑셀 도구', item: `${SITE_ORIGIN}/platform/excel`},
              {'@type': 'ListItem', position: 3, name: meta.nameKo, item: `${SITE_ORIGIN}${meta.path}`},
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: meta.faqsKo.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: {'@type': 'Answer', text: f.a},
            })),
          },
        ],
      };
    }
  }

  if (route.type === 'docs-tool') {
    const meta = getDocsToolMetaBySlug(route.slug);
    if (meta) {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: meta.nameKo,
            url: `${SITE_ORIGIN}${meta.path}`,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'All',
            inLanguage: 'ko',
            description: meta.seoDescKo,
            offers: {'@type': 'Offer', price: '0', priceCurrency: 'KRW'},
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {'@type': 'ListItem', position: 1, name: '인포킷', item: `${SITE_ORIGIN}/`},
              {'@type': 'ListItem', position: 2, name: '문서·서식', item: `${SITE_ORIGIN}/platform/docs`},
              {'@type': 'ListItem', position: 3, name: meta.nameKo, item: `${SITE_ORIGIN}${meta.path}`},
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: meta.faqsKo.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: {'@type': 'Answer', text: f.a},
            })),
          },
        ],
      };
    }
  }

  if (route.type === 'productivity-tool') {
    const meta = getProductivityToolMetaBySlug(route.slug);
    if (meta) {
      const ui = getProductivityStrings('ko-KR');
      const copy = ui.tools[route.slug];
      return {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: copy.name,
            url: `${SITE_ORIGIN}${meta.path}`,
            applicationCategory: 'ProductivityApplication',
            operatingSystem: 'All',
            inLanguage: 'ko',
            description: copy.seoDescription,
            offers: {'@type': 'Offer', price: '0', priceCurrency: 'KRW'},
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {'@type': 'ListItem', position: 1, name: '인포킷', item: `${SITE_ORIGIN}/`},
              {'@type': 'ListItem', position: 2, name: ui.hubTitle, item: `${SITE_ORIGIN}/platform/productivity`},
              {'@type': 'ListItem', position: 3, name: copy.name, item: `${SITE_ORIGIN}${meta.path}`},
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: copy.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: {'@type': 'Answer', text: f.a},
            })),
          },
        ],
      };
    }
  }

  if (route.type === 'platform-category') {
    const cat = getPlatformCategoryById(route.platformCategoryId);
    const copy = getPlatformCategoryCopy(route.platformCategoryId, 'ko-KR');
    if (cat) {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            name: copy.label,
            url: `${SITE_ORIGIN}${cat.path}`,
            inLanguage: 'ko',
            description: copy.seoDescription,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: '인포킷',
                item: `${SITE_ORIGIN}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: copy.label,
                item: `${SITE_ORIGIN}${cat.path}`,
              },
            ],
          },
        ],
      };
    }
  }

  if (route.type === 'global-tool') {
    const cfg = GLOBAL_COUNTRIES[route.country];
    const locMeta = GLOBAL_LOCALES[route.locale];
    const tool = getGlobalToolByPath(route.path);
    if (tool) {
      const graph: Record<string, unknown>[] = [
        {
          '@type': 'WebApplication',
          name: tool.name,
          url: `${SITE_ORIGIN}${tool.path}`,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          inLanguage: locMeta.htmlLang,
          description: tool.seoDescription,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: cfg.currency.code,
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: `infokit ${cfg.code.toUpperCase()}`,
              item: `${SITE_ORIGIN}${getCountryHomePath(route.country, route.locale)}`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: tool.name,
              item: `${SITE_ORIGIN}${tool.path}`,
            },
          ],
        },
      ];
      if (tool.faqs.length > 0 && tool.status === 'available') {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: tool.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        });
      }
      return {'@context': 'https://schema.org', '@graph': graph};
    }
  }

  if (route.type === 'global-info') {
    const locMeta = GLOBAL_LOCALES[route.locale];
    const page = getUiDictionary(route.country, route.locale).infoPages[route.pageId];
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: page.title,
          url: `${SITE_ORIGIN}${route.path}`,
          inLanguage: locMeta.htmlLang,
          description: page.seoDescription,
        },
      ],
    };
  }

  if (route.type === 'global-common-hub') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: 'Global Common Calculators',
          url: `${SITE_ORIGIN}/global/`,
          inLanguage: 'en',
          description:
            '35 free browser-based universal calculators for currency exchange, math, date & time, unit conversion, and everyday finance.',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'infokit',
              item: `${SITE_ORIGIN}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Global Common Calculators',
              item: `${SITE_ORIGIN}/global/`,
            },
          ],
        },
      ],
    };
  }

  if (route.type === 'global-common-tool') {
    const tool = getCommonToolByPath(route.path);
    if (tool) {
      const graph: Record<string, unknown>[] = [
        {
          '@type': 'WebApplication',
          name: tool.name,
          url: `${SITE_ORIGIN}${tool.path}`,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          inLanguage: 'en',
          description: tool.seoDescription,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Global Common Calculators',
              item: `${SITE_ORIGIN}/global/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: tool.name,
              item: `${SITE_ORIGIN}${tool.path}`,
            },
          ],
        },
      ];
      if (tool.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: tool.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        });
      }
      return {'@context': 'https://schema.org', '@graph': graph};
    }
  }

  if (route.type === 'calculator') {
    const calc = getCalculatorById(route.calculatorId);
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'WebApplication',
        name: calc.tabTitle,
        url: `${SITE_ORIGIN}${calc.path}`,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        inLanguage: 'ko',
        description: calc.seoDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'KRW',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: '홈',
            item: `${SITE_ORIGIN}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: calc.categoryLabel,
            item: `${SITE_ORIGIN}/category/${calc.categoryId}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: calc.tabTitle,
            item: `${SITE_ORIGIN}${calc.path}`,
          },
        ],
      },
    ];

    if (calc.guide.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: calc.guide.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    return {
      '@context': 'https://schema.org',
      '@graph': graph,
    };
  }

  if (route.type === 'category') {
    const cat = getCategoryById(route.categoryId);
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: cat.label,
          url: `${SITE_ORIGIN}${cat.path}`,
          inLanguage: 'ko',
          description: cat.seoDescription,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: '홈',
              item: `${SITE_ORIGIN}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: cat.label,
              item: `${SITE_ORIGIN}${cat.path}`,
            },
          ],
        },
      ],
    };
  }

  if (route.type === 'guide') {
    if (route.categoryId) {
      const guide = getGuideCategoryById(route.categoryId);
      return {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: guide.title,
            description: guide.seoDescription,
            url: `${SITE_ORIGIN}${guide.path}`,
            dateModified: guide.lastUpdated,
            inLanguage: 'ko',
            publisher: {
              '@type': 'Organization',
              name: '인포킷',
              alternateName: 'infokit',
              url: SITE_ORIGIN,
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: '홈',
                item: `${SITE_ORIGIN}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: '생활정보 가이드',
                item: `${SITE_ORIGIN}/guide`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: guide.categoryLabel,
                item: `${SITE_ORIGIN}${guide.path}`,
              },
            ],
          },
        ],
      };
    }

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: '생활정보 가이드',
          url: `${SITE_ORIGIN}/guide`,
          inLanguage: 'ko',
          description: GUIDE_HUB_SEO.description,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: '홈',
              item: `${SITE_ORIGIN}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: '생활정보 가이드',
              item: `${SITE_ORIGIN}/guide`,
            },
          ],
        },
      ],
    };
  }

  if (route.type === 'faq') {
    if (route.faqPath) {
      const item = getFaqByPath(route.faqPath);
      if (item) {
        const faqCat = getFaqCategoryById(item.category);
        return {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'FAQPage',
              mainEntity: [
                {
                  '@type': 'Question',
                  name: item.question,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: `${item.shortConclusion} ${item.detailedExplanation.join(' ')}`,
                  },
                },
              ],
            },
            {
              '@type': 'Article',
              headline: item.question,
              description: item.seoDescription,
              url: `${SITE_ORIGIN}${item.path}`,
              dateModified: item.lastUpdated,
              inLanguage: 'ko',
              publisher: {
                '@type': 'Organization',
                name: '인포킷',
                alternateName: 'infokit',
                url: SITE_ORIGIN,
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: '홈',
                  item: `${SITE_ORIGIN}/`,
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: '자주 묻는 질문',
                  item: `${SITE_ORIGIN}/faq`,
                },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: faqCat.label,
                  item: `${SITE_ORIGIN}${faqCat.path}`,
                },
                {
                  '@type': 'ListItem',
                  position: 4,
                  name: item.question,
                  item: `${SITE_ORIGIN}${item.path}`,
                },
              ],
            },
          ],
        };
      }
    }

    if (route.categoryId) {
      const faqCat = getFaqCategoryById(route.categoryId);
      const items = getFaqItemsByCategory(route.categoryId);
      return {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            name: faqCat.label,
            url: `${SITE_ORIGIN}${faqCat.path}`,
            inLanguage: 'ko',
            description: faqCat.seoDescription,
          },
          {
            '@type': 'FAQPage',
            mainEntity: items.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.shortConclusion,
              },
            })),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: '홈',
                item: `${SITE_ORIGIN}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: '자주 묻는 질문',
                item: `${SITE_ORIGIN}/faq`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: faqCat.label,
                item: `${SITE_ORIGIN}${faqCat.path}`,
              },
            ],
          },
        ],
      };
    }

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: '자주 묻는 질문 (FAQ)',
          url: `${SITE_ORIGIN}/faq`,
          inLanguage: 'ko',
          description: FAQ_HUB_SEO.description,
        },
        {
          '@type': 'FAQPage',
          mainEntity: FAQ_ITEMS.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.shortConclusion,
            },
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: '홈',
              item: `${SITE_ORIGIN}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: '자주 묻는 질문',
              item: `${SITE_ORIGIN}/faq`,
            },
          ],
        },
      ],
    };
  }

  if (route.type === 'sitemap') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: '전체 사이트맵',
          url: `${SITE_ORIGIN}/sitemap`,
          inLanguage: 'ko',
          description:
            '인포킷(infokit)에서 운영하는 모든 계산기·생활정보 가이드·자주 묻는 질문(FAQ) 페이지 안내입니다.',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: '홈',
              item: `${SITE_ORIGIN}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: '전체 사이트맵',
              item: `${SITE_ORIGIN}/sitemap`,
            },
          ],
        },
      ],
    };
  }

  if (route.type === 'info') {
    const page = INFO_PAGES.find((p) => p.id === route.pageId) ?? INFO_PAGES[0];
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: page.label,
          url: `${SITE_ORIGIN}${page.path}`,
          inLanguage: 'ko',
          description: page.seoDescription,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: '홈',
              item: `${SITE_ORIGIN}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: page.label,
              item: `${SITE_ORIGIN}${page.path}`,
            },
          ],
        },
      ],
    };
  }

  if (route.type === 'not-found') {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: '페이지를 찾을 수 없습니다 (404)',
      inLanguage: 'ko',
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: '인포킷',
        alternateName: 'infokit',
        url: `${SITE_ORIGIN}/`,
        inLanguage: 'ko',
        description:
          '인포킷은 월급·시급·주휴수당·퇴직금·세금 등 생활에 필요한 무료 계산기와 실용 정보를 제공합니다.',
      },
      {
        '@type': 'Organization',
        name: '인포킷',
        alternateName: 'infokit',
        url: SITE_ORIGIN,
        logo: `${SITE_ORIGIN}/apple-touch-icon.png`,
      },
      {
        '@type': 'WebApplication',
        name: '인포킷',
        alternateName: 'infokit',
        url: `${SITE_ORIGIN}/`,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        inLanguage: 'ko',
        description:
          '인포킷은 월급·시급·주휴수당·퇴직금·세금 등 생활에 필요한 무료 계산기와 실용 정보를 제공합니다.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'KRW',
        },
      },
    ],
  };
}
