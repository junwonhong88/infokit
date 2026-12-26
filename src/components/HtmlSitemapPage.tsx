import {Map} from 'lucide-react';
import {CALCULATOR_DEFINITIONS} from '../config/calculatorMeta';
import {CATEGORIES} from '../config/catalog';
import {COMMON_TOOL_CATEGORIES, COMMON_TOOLS_CATALOG} from '../config/commonToolsCatalog';
import {DOCS_SUITE_TOOLS} from '../config/docsSuiteMeta';
import {EXCEL_SUITE_TOOLS} from '../config/excelSuiteMeta';
import {FAQ_CATEGORIES, FAQ_ITEMS} from '../config/faqContent';
import {
  GLOBAL_COUNTRIES,
  REGIONAL_COUNTRY_ORDER,
} from '../config/globalCountries';
import {GUIDE_CATEGORIES} from '../config/guideContent';
import {
  LIVE_PLATFORM_CATEGORY_IDS,
  getPlatformCategoryById,
  getPlatformCategoryCopy,
} from '../config/platformRegistry';
import {getProductivityStrings} from '../config/productivityI18n';
import {PRODUCTIVITY_SUITE_TOOLS} from '../config/productivityMeta';
import {INFO_PAGES, toTrailingSlashPath} from '../config/routes';

interface HtmlSitemapPageProps {
  onNavigate: (path: string) => void;
}

export function HtmlSitemapPage({onNavigate}: HtmlSitemapPageProps) {
  const toolCategories = CATEGORIES.filter((c) => c.id !== 'all');
  const productivityCopy = getProductivityStrings('ko-KR');
  const regionalEntries = REGIONAL_COUNTRY_ORDER.flatMap((code) => {
    const country = GLOBAL_COUNTRIES[code];
    return country.supportedLocales.map((locale) => ({
      key: `${code}-${locale}`,
      path: country.localePaths[locale] ?? country.homePath,
      label:
        country.supportedLocales.length > 1
          ? `${country.flag} ${country.nativeName} (${locale})`
          : `${country.flag} ${country.nativeName} · ${country.languageDisplay}`,
    }));
  });

  return (
    <div className="space-y-8 sm:space-y-10">
      <header className="rounded-2xl border border-[#D2DCE6] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-lg border border-[#D2DCE6] bg-[#EFF3F7] px-3 py-1 text-xs font-semibold text-[#4A647A]">
          <Map className="h-3.5 w-3.5" aria-hidden="true" />
          <span>전체 사이트맵</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#273444] sm:text-4xl">
          인포킷(infokit) 전체 페이지 안내
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#718096]">
          운영 중인 {CALCULATOR_DEFINITIONS.length}종의 무료 계산기·온라인 도구와 분야별 생활정보 가이드, 자주 묻는 질문(FAQ) {FAQ_ITEMS.length}건, 사이트 정책 페이지를 한눈에 찾아볼 수 있습니다.
        </p>
      </header>

      {/* 1. 계산기 및 온라인 도구 */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">
            계산기 · 온라인 도구 ({CALCULATOR_DEFINITIONS.length}종)
          </h2>
          <a
            href="/tools/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/tools');
            }}
            className="text-xs font-semibold text-[#263B53] hover:underline"
          >
            전체 도구 목록 보기 →
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {toolCategories.map((cat) => {
            const calcs = CALCULATOR_DEFINITIONS.filter((c) => c.categoryId === cat.id);
            return (
              <div key={cat.id} className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/60 p-5">
                <a
                  href={toTrailingSlashPath(cat.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(cat.path);
                  }}
                  className="text-base font-bold text-[#263B53] hover:underline"
                >
                  {cat.label} ({calcs.length})
                </a>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {calcs.map((calc) => (
                    <li key={calc.id}>
                      <a
                        href={toTrailingSlashPath(calc.path)}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(calc.path);
                        }}
                        className="text-[#273444] hover:text-[#263B53] hover:underline"
                      >
                        • {calc.tabTitle}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. 생활정보 가이드 & FAQ */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
            <h2 className="text-xl font-bold text-[#273444]">생활정보 가이드</h2>
            <a
              href="/guide/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/guide');
              }}
              className="text-xs font-semibold text-[#263B53] hover:underline"
            >
              가이드 허브 →
            </a>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <a
                href="/guide/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/guide');
                }}
                className="font-semibold text-[#263B53] hover:underline"
              >
                • 생활정보 가이드 전체 허브
              </a>
            </li>
            {GUIDE_CATEGORIES.map((g) => (
              <li key={g.id}>
                <a
                  href={toTrailingSlashPath(g.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(g.path);
                  }}
                  className="text-[#273444] hover:text-[#263B53] hover:underline"
                >
                  • {g.title}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
            <h2 className="text-xl font-bold text-[#273444]">자주 묻는 질문 (FAQ)</h2>
            <a
              href="/faq/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/faq');
              }}
              className="text-xs font-semibold text-[#263B53] hover:underline"
            >
              FAQ 허브 →
            </a>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FAQ_CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <a
                  href={toTrailingSlashPath(cat.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(cat.path);
                  }}
                  className="font-semibold text-[#263B53] hover:underline"
                >
                  • {cat.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 3. 개별 FAQ 전체 목록 */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <h2 className="text-lg font-bold text-[#273444]">질문별 상세 FAQ ({FAQ_ITEMS.length}건)</h2>
        <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm md:grid-cols-2">
          {FAQ_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={toTrailingSlashPath(item.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.path);
                }}
                className="text-[#273444] hover:text-[#263B53] hover:underline"
              >
                • {item.question}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. 업무 · 데이터 · 생산성 작업실 */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">
            업무 · 데이터 · 생산성 작업실
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            주요 작업실 허브와 엑셀·문서·생산성 세부 도구로 바로 이동할 수 있습니다.
          </p>
        </div>

        <ul className="mt-4 flex flex-wrap gap-3 text-sm">
          {LIVE_PLATFORM_CATEGORY_IDS.map((id) => {
            const cat = getPlatformCategoryById(id);
            if (!cat) return null;
            const copy = getPlatformCategoryCopy(id, 'ko-KR');
            return (
              <li key={id}>
                <a
                  href={toTrailingSlashPath(cat.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(cat.path);
                  }}
                  className="inline-flex rounded-lg border border-[#D2DCE6] bg-[#EFF3F7] px-3 py-1.5 font-semibold text-[#263B53] hover:bg-[#E2E8F0]"
                >
                  {copy.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/60 p-5">
            <a
              href="/platform/excel/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/platform/excel');
              }}
              className="text-base font-bold text-[#263B53] hover:underline"
            >
              엑셀 · 데이터 ({EXCEL_SUITE_TOOLS.length})
            </a>
            <ul className="mt-3 space-y-1.5 text-sm">
              {EXCEL_SUITE_TOOLS.map((tool) => (
                <li key={tool.id}>
                  <a
                    href={toTrailingSlashPath(tool.path)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(tool.path);
                    }}
                    className="text-[#273444] hover:text-[#263B53] hover:underline"
                  >
                    • {tool.nameKo}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/60 p-5">
            <a
              href="/platform/docs/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/platform/docs');
              }}
              className="text-base font-bold text-[#263B53] hover:underline"
            >
              문서 · 서식 ({DOCS_SUITE_TOOLS.length})
            </a>
            <ul className="mt-3 space-y-1.5 text-sm">
              {DOCS_SUITE_TOOLS.map((tool) => (
                <li key={tool.id}>
                  <a
                    href={toTrailingSlashPath(tool.path)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(tool.path);
                    }}
                    className="text-[#273444] hover:text-[#263B53] hover:underline"
                  >
                    • {tool.nameKo}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/60 p-5">
            <a
              href="/platform/productivity/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/platform/productivity');
              }}
              className="text-base font-bold text-[#263B53] hover:underline"
            >
              개인 · 업무 생산성 ({PRODUCTIVITY_SUITE_TOOLS.length})
            </a>
            <ul className="mt-3 space-y-1.5 text-sm">
              {PRODUCTIVITY_SUITE_TOOLS.map((tool) => (
                <li key={tool.id}>
                  <a
                    href={toTrailingSlashPath(tool.path)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(tool.path);
                    }}
                    className="text-[#273444] hover:text-[#263B53] hover:underline"
                  >
                    • {productivityCopy.tools[tool.slug].name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 5. 글로벌 공통 도구 (English) */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">
            글로벌 공통 유틸리티 ({COMMON_TOOLS_CATALOG.length}종)
          </h2>
          <a
            href="/global/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/global/');
            }}
            className="text-xs font-semibold text-[#263B53] hover:underline"
          >
            Global Hub →
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {COMMON_TOOL_CATEGORIES.map((cat) => {
            const tools = COMMON_TOOLS_CATALOG.filter((t) => t.category === cat.id);
            if (tools.length === 0) return null;
            return (
              <div key={cat.id} className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/60 p-5">
                <h3 className="text-sm font-bold text-[#263B53]">
                  {cat.label} ({tools.length})
                </h3>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {tools.map((tool) => (
                    <li key={tool.id}>
                      <a
                        href={toTrailingSlashPath(tool.path)}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(tool.path);
                        }}
                        className="text-[#273444] hover:text-[#263B53] hover:underline"
                      >
                        • {tool.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. 국가·언어별 서비스 */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <h2 className="text-lg font-bold text-[#273444]">국가 · 언어별 서비스</h2>
        <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <li>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="font-semibold text-[#263B53] hover:underline"
            >
              • 🇰🇷 대한민국 · 한국어
            </a>
          </li>
          {regionalEntries.map((entry) => (
            <li key={entry.key}>
              <a
                href={toTrailingSlashPath(entry.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(entry.path);
                }}
                className="text-[#273444] hover:text-[#263B53] hover:underline"
              >
                • {entry.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 7. 사이트 정보 및 정책 */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <h2 className="text-lg font-bold text-[#273444]">사이트 안내 및 정책</h2>
        <ul className="mt-4 flex flex-wrap gap-4 text-sm">
          <li>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="font-semibold text-[#263B53] hover:underline"
            >
              홈페이지
            </a>
          </li>
          {INFO_PAGES.map((page) => (
            <li key={page.id}>
              <a
                href={toTrailingSlashPath(page.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(page.path);
                }}
                className="font-semibold text-[#263B53] hover:underline"
              >
                {page.label}
              </a>
            </li>
          ))}
          <li>
            <a href="/sitemap.xml" className="text-[#718096] hover:text-[#263B53] hover:underline">
              XML 사이트맵 (sitemap.xml)
            </a>
          </li>
        </ul>
      </section>
    </div>
  );
}
