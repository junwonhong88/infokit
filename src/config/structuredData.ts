import {getCalculatorById} from './calculatorMeta';
import {getCategoryById} from './catalog';
import {INFO_PAGES, SITE_ORIGIN, type AppRoute} from './routes';

export function buildStructuredDataForRoute(route: AppRoute): Record<string, unknown> {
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
            item: `${SITE_ORIGIN}/category/salary-labor`,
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
          '인포킷(infokit)은 월급 실수령액, 시급, 주휴수당, 퇴직금, 4대보험 등 생활에 필요한 계산기와 유용한 정보를 쉽고 빠르게 제공하는 온라인 도구 모음입니다.',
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
          '인포킷(infokit)은 월급 실수령액, 시급, 주휴수당, 퇴직금, 4대보험 등 생활에 필요한 계산기와 유용한 정보를 쉽고 빠르게 제공하는 온라인 도구 모음입니다.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'KRW',
        },
      },
    ],
  };
}
