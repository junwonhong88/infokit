import {Map} from 'lucide-react';
import {CALCULATOR_DEFINITIONS} from '../config/calculatorMeta';
import {CATEGORIES} from '../config/catalog';
import {FAQ_CATEGORIES, FAQ_ITEMS} from '../config/faqContent';
import {GUIDE_CATEGORIES} from '../config/guideContent';
import {INFO_PAGES} from '../config/routes';

interface HtmlSitemapPageProps {
  onNavigate: (path: string) => void;
}

export function HtmlSitemapPage({onNavigate}: HtmlSitemapPageProps) {
  const toolCategories = CATEGORIES.filter((c) => c.id !== 'all');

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
            href="/tools"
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
                  href={cat.path}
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
                        href={calc.path}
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
              href="/guide"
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
                href="/guide"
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
                  href={g.path}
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
              href="/faq"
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
                  href={cat.path}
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
                href={item.path}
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

      {/* 4. 사이트 정보 및 정책 */}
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
                href={page.path}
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
