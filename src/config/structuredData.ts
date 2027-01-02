import {CALENDAR_SCHEDULES, type CalendarPageId} from '../components/CalendarPage';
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
import {
  FILE_STUDIO_HUB_META,
  FILE_STUDIO_TOOLS,
  getFileStudioToolBySlug,
} from './fileStudioMeta';
import {
  PHOTO_STUDIO_HUB_META,
  PHOTO_STUDIO_TOOLS,
  getPhotoStudioToolBySlug,
} from './photoStudioMeta';
import {getProductivityToolMetaBySlug} from './productivityMeta';
import {getProductivityStrings} from './productivityI18n';
import {INFO_PAGES, SITE_ORIGIN, getSeoForRoute, toCanonicalUrl, type AppRoute} from './routes';

export function buildStructuredDataForRoute(route: AppRoute): Record<string, unknown> {
  if (route.type === 'global-home') {
    const cfg = GLOBAL_COUNTRIES[route.country];
    const locMeta = GLOBAL_LOCALES[route.locale];
    const dict = getUiDictionary(route.country, route.locale);
    const homeUrl = toCanonicalUrl(getCountryHomePath(route.country, route.locale));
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
            url: toCanonicalUrl(meta.path),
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
              {'@type': 'ListItem', position: 2, name: '엑셀 도구', item: toCanonicalUrl('/platform/excel')},
              {'@type': 'ListItem', position: 3, name: meta.nameKo, item: toCanonicalUrl(meta.path)},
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
            url: toCanonicalUrl(meta.path),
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
              {'@type': 'ListItem', position: 2, name: '문서·서식', item: toCanonicalUrl('/platform/docs')},
              {'@type': 'ListItem', position: 3, name: meta.nameKo, item: toCanonicalUrl(meta.path)},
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

  if (route.type === 'file-studio-hub') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: FILE_STUDIO_HUB_META.title,
          url: toCanonicalUrl(FILE_STUDIO_HUB_META.path),
          inLanguage: 'ko',
          description: FILE_STUDIO_HUB_META.seoDescription,
          hasPart: FILE_STUDIO_TOOLS.map((t) => ({
            '@type': 'WebApplication',
            name: t.title,
            url: toCanonicalUrl(t.path),
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'All',
            offers: {'@type': 'Offer', price: '0', priceCurrency: 'KRW'},
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {'@type': 'ListItem', position: 1, name: '인포킷', item: `${SITE_ORIGIN}/`},
            {
              '@type': 'ListItem',
              position: 2,
              name: '파일 스튜디오',
              item: toCanonicalUrl(FILE_STUDIO_HUB_META.path),
            },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: FILE_STUDIO_HUB_META.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: {'@type': 'Answer', text: f.a},
          })),
        },
      ],
    };
  }

  if (route.type === 'file-studio-tool') {
    const meta = getFileStudioToolBySlug(route.slug);
    if (meta) {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: meta.title,
            url: toCanonicalUrl(meta.path),
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'All',
            inLanguage: 'ko',
            description: meta.seoDescription,
            offers: {'@type': 'Offer', price: '0', priceCurrency: 'KRW'},
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {'@type': 'ListItem', position: 1, name: '인포킷', item: `${SITE_ORIGIN}/`},
              {
                '@type': 'ListItem',
                position: 2,
                name: '파일 스튜디오',
                item: toCanonicalUrl(FILE_STUDIO_HUB_META.path),
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: meta.title,
                item: toCanonicalUrl(meta.path),
              },
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: meta.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: {'@type': 'Answer', text: f.a},
            })),
          },
        ],
      };
    }
  }

  if (route.type === 'photo-studio-hub') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: PHOTO_STUDIO_HUB_META.title,
          url: toCanonicalUrl(PHOTO_STUDIO_HUB_META.path),
          inLanguage: 'ko',
          description: PHOTO_STUDIO_HUB_META.seoDescription,
          hasPart: PHOTO_STUDIO_TOOLS.map((t) => ({
            '@type': 'WebApplication',
            name: t.title,
            url: toCanonicalUrl(t.path),
            applicationCategory: 'MultimediaApplication',
            operatingSystem: 'All',
            offers: {'@type': 'Offer', price: '0', priceCurrency: 'KRW'},
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {'@type': 'ListItem', position: 1, name: '인포킷', item: `${SITE_ORIGIN}/`},
            {
              '@type': 'ListItem',
              position: 2,
              name: '사진 작업실',
              item: toCanonicalUrl(PHOTO_STUDIO_HUB_META.path),
            },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: PHOTO_STUDIO_HUB_META.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: {'@type': 'Answer', text: f.a},
          })),
        },
      ],
    };
  }

  if (route.type === 'photo-studio-tool') {
    const meta = getPhotoStudioToolBySlug(route.slug);
    if (meta) {
      return {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: meta.title,
            url: toCanonicalUrl(meta.path),
            applicationCategory: 'MultimediaApplication',
            operatingSystem: 'All',
            inLanguage: 'ko',
            description: meta.seoDescription,
            offers: {'@type': 'Offer', price: '0', priceCurrency: 'KRW'},
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {'@type': 'ListItem', position: 1, name: '인포킷', item: `${SITE_ORIGIN}/`},
              {
                '@type': 'ListItem',
                position: 2,
                name: '사진 작업실',
                item: toCanonicalUrl(PHOTO_STUDIO_HUB_META.path),
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: meta.title,
                item: toCanonicalUrl(meta.path),
              },
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: meta.faqs.map((f) => ({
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
            url: toCanonicalUrl(meta.path),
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
              {'@type': 'ListItem', position: 2, name: ui.hubTitle, item: toCanonicalUrl('/platform/productivity')},
              {'@type': 'ListItem', position: 3, name: copy.name, item: toCanonicalUrl(meta.path)},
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
            url: toCanonicalUrl(cat.path),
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
                item: toCanonicalUrl(cat.path),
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
          url: toCanonicalUrl(tool.path),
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
              item: toCanonicalUrl(getCountryHomePath(route.country, route.locale)),
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: tool.name,
              item: toCanonicalUrl(tool.path),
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
          url: toCanonicalUrl(route.path),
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
            '120 free browser-local utilities and calculators for currency exchange, math, dates, unit conversion, text, PDF, images, QR/barcodes, and developer workflows.',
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
          url: toCanonicalUrl(tool.path),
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
              item: toCanonicalUrl(tool.path),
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
        url: getSeoForRoute(route).canonicalUrl ?? toCanonicalUrl(calc.path),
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
            item: toCanonicalUrl(`/category/${calc.categoryId}`),
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: calc.tabTitle,
            item: toCanonicalUrl(calc.path),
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
          url: toCanonicalUrl(cat.path),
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
              item: toCanonicalUrl(cat.path),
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
            url: toCanonicalUrl(guide.path),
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
                item: toCanonicalUrl('/guide'),
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: guide.categoryLabel,
                item: toCanonicalUrl(guide.path),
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
          url: toCanonicalUrl('/guide'),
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
              item: toCanonicalUrl('/guide'),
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
              url: toCanonicalUrl(item.path),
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
                  item: toCanonicalUrl('/faq'),
                },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: faqCat.label,
                  item: toCanonicalUrl(faqCat.path),
                },
                {
                  '@type': 'ListItem',
                  position: 4,
                  name: item.question,
                  item: toCanonicalUrl(item.path),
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
            url: toCanonicalUrl(faqCat.path),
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
                item: toCanonicalUrl('/faq'),
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: faqCat.label,
                item: toCanonicalUrl(faqCat.path),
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
          url: toCanonicalUrl('/faq'),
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
              item: toCanonicalUrl('/faq'),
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
          url: toCanonicalUrl('/sitemap'),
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
              item: toCanonicalUrl('/sitemap'),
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
          url: toCanonicalUrl(page.path),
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
              item: toCanonicalUrl(page.path),
            },
          ],
        },
      ],
    };
  }

  if (route.type === 'salary-table') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: '연봉별 월 실수령액 표 (2027년 기준)',
          url: toCanonicalUrl('/salary-table'),
          inLanguage: 'ko',
          description:
            '2027년 기준 연봉 2,400만 원부터 1억 2,000만 원까지 100만 원 단위 연봉 실수령액 표 (월 실수령액·월 공제 합계).',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {'@type': 'ListItem', position: 1, name: '홈', item: `${SITE_ORIGIN}/`},
            {'@type': 'ListItem', position: 2, name: '급여·노동', item: toCanonicalUrl('/category/salary-labor')},
            {'@type': 'ListItem', position: 3, name: '연봉별 월 실수령액 표', item: toCanonicalUrl('/salary-table')},
          ],
        },
      ],
    };
  }

  if (route.type === 'monthly-salary-table') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: '월급별 실수령액 표 (2027년 기준)',
          url: toCanonicalUrl('/monthly-salary-table'),
          inLanguage: 'ko',
          description:
            '2027년 기준 세전 월급 200만 원부터 1,000만 원까지 10만 원 단위 월급별 실수령액 표 (월 실수령액·연간 실수령액).',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {'@type': 'ListItem', position: 1, name: '홈', item: `${SITE_ORIGIN}/`},
            {'@type': 'ListItem', position: 2, name: '급여·노동', item: toCanonicalUrl('/category/salary-labor')},
            {'@type': 'ListItem', position: 3, name: '월급별 실수령액 표', item: toCanonicalUrl('/monthly-salary-table')},
          ],
        },
      ],
    };
  }

  if (route.type === 'letter') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: '인포킷 레터 — 2027년 제도·법령, 뭐가 바뀌나',
          url: toCanonicalUrl('/letter'),
          inLanguage: 'ko',
          description:
            '2027년 1월부터 바뀌는 4대보험료·최저임금·실업급여·고용보험 가입 기준, 연말정산 간소화 일정, 대중교통 소득공제 폐지까지 날짜순으로 정리한 인포킷 레터입니다.',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {'@type': 'ListItem', position: 1, name: '홈', item: `${SITE_ORIGIN}/`},
            {'@type': 'ListItem', position: 2, name: '인포킷 레터', item: toCanonicalUrl('/letter')},
          ],
        },
      ],
    };
  }

  if (route.type === 'calendar') {
    const calendarLdMap: Record<CalendarPageId, {name: string; description: string; breadcrumb?: string}> = {
      hub: {
        name: '2027년 제도 일정 캘린더 — 놓치면 손해 보는 마감일',
        description:
          '2027년 연말정산 간소화·국가장학금·부가세·자동차세 연납 등 놓치면 손해 보는 제도 마감일을 D-day로 정리했습니다. 다음 7일·30일 마감 일정과 월별 일정, 상시 신청 제도를 확인하세요.',
      },
      'year-2027': {
        name: '2027년 제도 일정표 — 법정 세금·기관 공고 일정',
        description:
          '2027년 1~12월 부가세·종합소득세·재산세·자동차세·종합부동산세 등 법정 세금 일정과 연말정산·국가장학금·근로장려금·청년미래적금 기관 공고 일정을 한 표로 정리했습니다. 기한 이월과 미확정 일정을 표시했습니다.',
        breadcrumb: '2027년 제도 일정표',
      },
      'year-end-tax': {
        name: '2027년 연말정산 간소화·일괄제공 일정',
        description:
          '2027년 연말정산 간소화 서비스 1월 15일 개통(자료 46종, 국민성장펀드 추가), 회사 명단 등록 1월 14일, 의료비 신고센터 1월 15~17일, 일괄제공 동의 1월 19일, 지급명세서 3월 10일, 환급 법정 기한 4월 9일 일정을 정리했습니다.',
        breadcrumb: '연말정산 간소화·일괄제공 일정',
      },
      'auto-tax-january': {
        name: '2027년 자동차세 1월 연납 — 1월 16일~2월 1일, 약 4.6% 할인',
        description:
          '2027년 자동차세 1월 연납 기간은 1월 16일부터 2월 1일까지입니다(1월 31일 일요일 이월). 약 4.6%(공제율 5%) 할인과 3·6·9월 연납 할인 축소 안내, 자동차세 계산기 링크를 확인하세요.',
        breadcrumb: '자동차세 1월 연납',
      },
      'vat-january': {
        name: '2027년 1월 부가세 신고 — 2026년 2기 확정, 1월 1일~25일',
        description:
          '2026년 2기 확정 부가세 신고·납부 기간은 2027년 1월 1일부터 1월 25일까지입니다. 개인 일반과세자 대상과 부가세 계산기, 공식 신고 경로를 안내합니다.',
        breadcrumb: '1월 부가세 신고',
      },
      'national-scholarship-2027-1': {
        name: '2027년 1학기 국가장학금 1차 — 1월 7일 18시 신청 마감',
        description:
          '2027년 1학기 국가장학금 1차 신청은 2026년 11월 24일 09시부터 2027년 1월 7일 18시까지입니다. 서류·가구원 동의는 1월 14일 18시까지이며 2차 일정은 추후 공지입니다.',
        breadcrumb: '국가장학금 1학기 1차',
      },
      'youth-future-savings-3': {
        name: '청년미래적금 3차 모집 — 2027년 1분기 예정 (날짜 미공고)',
        description:
          '청년미래적금 3차 모집은 2027년 1분기 예정으로 정확한 날짜는 아직 공고되지 않았습니다. 직전 2차 모집(2026년 10월 7일~16일) 흐름과 확인 방법을 안내합니다.',
        breadcrumb: '청년미래적금 3차 모집',
      },
    };
    const info = calendarLdMap[route.page];
    const breadcrumbItems = [
      {'@type': 'ListItem', position: 1, name: '홈', item: `${SITE_ORIGIN}/`},
      {'@type': 'ListItem', position: 2, name: '제도 일정 캘린더', item: toCanonicalUrl('/calendar')},
      ...(info.breadcrumb
        ? [{'@type': 'ListItem', position: 3, name: info.breadcrumb, item: toCanonicalUrl(route.path)}]
        : []),
    ];
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'WebPage',
        name: info.name,
        url: toCanonicalUrl(route.path),
        inLanguage: 'ko',
        description: info.description,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
    ];
    if (route.page === 'hub') {
      graph.push({
        '@type': 'ItemList',
        name: '2027년 제도 일정 목록',
        itemListElement: CALENDAR_SCHEDULES.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.title,
          url: toCanonicalUrl(item.detailPath || '/calendar/2027'),
        })),
      });
    }
    return {
      '@context': 'https://schema.org',
      '@graph': graph,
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
