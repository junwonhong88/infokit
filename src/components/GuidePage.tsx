import {ArrowRight, BookOpen, CheckSquare, Compass, ExternalLink, FileSpreadsheet, HelpCircle} from 'lucide-react';
import {CALCULATOR_DEFINITIONS} from '../config/calculatorMeta';
import {getFaqItemsByCategory} from '../config/faqContent';
import {
  GUIDE_CATEGORIES,
  GUIDE_HUB_SEO,
  getGuideCategoryById,
  type GuideCategoryId,
} from '../config/guideContent';
import {LIFE_WORK_SOLUTION_HUBS} from '../config/solutionHubs';
import {sanitizeExternalUrl} from '../utils/security';
import {toTrailingSlashPath} from '../config/routes';
import {CATEGORY_COLOR_THEME, CategoryIconBadge, ToolIconBadge} from './CategoryIcon';

interface GuidePageProps {
  categoryId?: GuideCategoryId;
  onNavigate: (path: string) => void;
}

export function GuidePage({categoryId, onNavigate}: GuidePageProps) {
  if (!categoryId) {
    return (
      <div className="space-y-8 sm:space-y-10">
        <header className="rounded-2xl border border-[#D2DCE6] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#D2DCE6] bg-[#EFF3F7] px-3 py-1 text-xs font-semibold text-[#4A647A]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>생활정보 가이드</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#273444] sm:text-4xl">
            분야별 생활정보 가이드
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#718096]">
            {GUIDE_HUB_SEO.description}
          </p>
          <p className="mt-4 border-t border-[#E2E8F0]/80 pt-3.5 text-xs text-[#718096]">
            최종 업데이트: {GUIDE_HUB_SEO.lastUpdated} · 공식 법령 및 공공기관 고시 기준 요약 (참고용)
          </p>
        </header>

        <section aria-label="생활정보 분야 목록" className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {GUIDE_CATEGORIES.map((guide) => {
            const theme = CATEGORY_COLOR_THEME[guide.linkedCategoryId];
            return (
              <a
                key={guide.id}
                href={toTrailingSlashPath(guide.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(guide.path);
                }}
                className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(38,59,83,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_20px_-8px_rgba(38,59,83,0.10)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <CategoryIconBadge categoryId={guide.linkedCategoryId} size="md" />
                    <span className={`text-xs font-semibold ${theme.textClass}`}>
                      주제 {guide.sections.length}개
                    </span>
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-[#273444] group-hover:text-[#263B53]">
                    {guide.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#718096] sm:text-sm">
                    {guide.subtitle}
                  </p>
                  <ul className="mt-4 space-y-1.5 border-t border-[#E2E8F0]/80 pt-3.5 text-xs text-[#475569]">
                    {guide.sections.slice(0, 3).map((sec) => (
                      <li key={sec.id} className="truncate">
                        • {sec.title.replace(/^\d+\.\s*/, '')}
                      </li>
                    ))}
                  </ul>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#263B53] group-hover:underline">
                  <span>가이드 읽기</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </section>

        {/* 상황별 문제 해결 허브 (8개 주제) */}
        <section id="solution-hubs" aria-labelledby="solution-hubs-heading" className="space-y-5">
          <div className="rounded-2xl border border-[#D2DCE6] bg-white p-6 sm:p-8">
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#D5E4F7] bg-[#EEF4FC] px-3 py-1 text-xs font-semibold text-[#2B63B8]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>상황별 문제 해결 허브</span>
            </div>
            <h2 id="solution-hubs-heading" className="mt-3 text-xl font-bold text-[#273444] sm:text-2xl">
              지금 필요한 생활·업무 상황별 해결 가이드 (8개 주제)
            </h2>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#64748B]">
              월급·퇴사·입사·대출·창업·가계부·이사·업무 문서 작성까지 상황별 점검 체크리스트와 바로 쓸 계산기·엑셀·문서 양식, 공식 기관 출처를 한 번에 모았습니다.
            </p>
            <nav aria-label="상황별 주제 바로가기" className="mt-4 flex flex-wrap gap-2">
              {LIFE_WORK_SOLUTION_HUBS.map((hub) => (
                <a
                  key={hub.id}
                  href={`#hub-${hub.id}`}
                  className="inline-flex min-h-[34px] items-center rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#1E334A] transition-colors hover:border-[#2B63B8] hover:bg-[#EEF4FC] hover:text-[#2B63B8]"
                >
                  {hub.title}
                </a>
              ))}
            </nav>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {LIFE_WORK_SOLUTION_HUBS.map((hub) => (
              <article
                key={hub.id}
                id={`hub-${hub.id}`}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(38,59,83,0.04)]"
              >
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#1E334A]">{hub.title}</h3>
                    <p className="mt-0.5 text-xs font-semibold text-[#2B63B8]">{hub.tagline}</p>
                    <p className="mt-2 text-xs leading-relaxed text-[#475569] sm:text-sm">
                      {hub.summary}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#1E334A]">
                      <CheckSquare className="h-3.5 w-3.5 text-[#31966B]" aria-hidden="true" />
                      <span>실행 체크리스트</span>
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#334155]">
                      {hub.checklist.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#31966B]" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] font-bold text-[#64748B]">연계 계산기</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {hub.calculatorLinks.map((link) => (
                          <a
                            key={link.path}
                            href={toTrailingSlashPath(link.path)}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(link.path);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1E334A] hover:border-[#263B53] hover:bg-[#F8FAFC]"
                          >
                            <span>{link.label}</span>
                            <ArrowRight className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="flex items-center gap-1 text-[11px] font-bold text-[#64748B]">
                        <FileSpreadsheet className="h-3 w-3" aria-hidden="true" />
                        <span>문서·엑셀·생산성 양식</span>
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {hub.templateLinks.map((link) => (
                          <a
                            key={link.path}
                            href={toTrailingSlashPath(link.path)}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(link.path);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#CFEAD9] bg-[#ECF7F2]/70 px-2.5 py-1 text-[11px] font-semibold text-[#1D4B43] hover:bg-[#DCF1E7]"
                          >
                            <span>{link.label}</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#EBD3AE] bg-[#FDF8EF] px-3.5 py-2.5 text-xs leading-relaxed text-[#5C3B10]">
                    <p className="font-bold text-[#92400E]">주의사항</p>
                    <ul className="mt-1 space-y-1">
                      {hub.cautions.map((c) => (
                        <li key={c}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#E2E8F0] pt-3">
                  <span className="text-[11px] font-bold text-[#64748B]">공식 출처:</span>
                  {hub.sources.map((src) => {
                    const safeUrl = sanitizeExternalUrl(src.url);
                    if (!safeUrl) return null;
                    return (
                      <a
                        key={src.url + src.title}
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#263B53] hover:underline"
                      >
                        <span>{src.institution}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#E2E8F0] bg-[#EFF3F7]/70 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#273444]">질문별로 바로 답을 찾고 싶으신가요?</h2>
              <p className="mt-1 text-sm text-[#718096]">
                자주 묻는 질문(FAQ) 허브에서 24개 핵심 질문의 결론과 계산 예시를 바로 확인하실 수 있습니다.
              </p>
            </div>
            <a
              href="/faq/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/faq');
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#263B53] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D2E42]"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>자주 묻는 질문 보기</span>
            </a>
          </div>
        </section>
      </div>
    );
  }

  const guide = getGuideCategoryById(categoryId);
  const theme = CATEGORY_COLOR_THEME[guide.linkedCategoryId];
  const categoryCalcs = CALCULATOR_DEFINITIONS.filter(
    (c) => c.categoryId === guide.linkedCategoryId
  );
  const categoryFaqs = getFaqItemsByCategory(guide.id);

  return (
    <article className="space-y-8 sm:space-y-10">
      <header className="rounded-2xl border border-[#D2DCE6] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8">
        <nav aria-label="현재 위치" className="flex items-center gap-2 text-xs text-[#718096]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="hover:text-[#263B53] hover:underline"
          >
            홈
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/guide/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/guide');
            }}
            className="hover:text-[#263B53] hover:underline"
          >
            생활정보 가이드
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#273444]">{guide.categoryLabel}</span>
        </nav>

        <div className="mt-4 flex flex-wrap items-center gap-3.5">
          <CategoryIconBadge categoryId={guide.linkedCategoryId} size="lg" />
          <div>
            <p className={`text-xs font-bold ${theme.textClass}`}>{guide.categoryLabel} 가이드</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#273444] sm:text-4xl">
              {guide.title}
            </h1>
          </div>
        </div>

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#718096]">
          {guide.summary}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E2E8F0]/80 pt-3.5 text-xs text-[#718096]">
          <span>적용 기준: {guide.referenceDate}</span>
          <span aria-hidden="true">·</span>
          <span>최종 업데이트: {guide.lastUpdated}</span>
        </div>
      </header>

      {/* 빠른 목차 */}
      <nav
        aria-label="가이드 목차"
        className="rounded-2xl border border-[#D2DCE6] bg-[#EFF3F7]/70 p-5"
      >
        <p className="text-xs font-bold text-[#4A647A]">이 페이지의 핵심 주제</p>
        <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {guide.sections.map((sec) => (
            <li key={sec.id}>
              <a
                href={`#${sec.id}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#263B53] hover:underline"
              >
                <span>{sec.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* 가이드 본문 섹션 */}
      <div className="space-y-6">
        {guide.sections.map((sec) => (
          <section
            key={sec.id}
            id={sec.id}
            className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(38,59,83,0.04)] sm:p-8"
          >
            <h2 className="text-xl font-bold text-[#273444]">{sec.title}</h2>
            <div className="mt-4 rounded-xl border border-[#D2DCE6] bg-[#EFF3F7]/80 px-5 py-4">
              <p className="text-xs font-bold text-[#4A647A]">핵심 요약</p>
              <p className="mt-1 text-sm font-semibold leading-relaxed text-[#263B53] sm:text-base">
                {sec.keyPoint}
              </p>
            </div>

            <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-[#273444] sm:text-base">
              {sec.details.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4A647A]" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/80 p-4">
                <p className="text-xs font-bold text-[#263B53]">계산·적용 예시</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#273444] sm:text-sm">
                  {sec.exampleText}
                </p>
              </div>
              <div className="rounded-xl border border-[#EBD3AE] bg-[#FDF8EF] p-4">
                <p className="text-xs font-bold text-[#92400E]">주의사항 및 예외</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C3B10] sm:text-sm">
                  {sec.cautionText}
                </p>
              </div>
            </div>

            {(sec.relatedCalculatorPaths.length > 0 || sec.relatedFaqPaths.length > 0) && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-4">
                {sec.relatedCalculatorPaths.map((calcPath) => {
                  const calc = CALCULATOR_DEFINITIONS.find((c) => c.path === calcPath);
                  if (!calc) return null;
                  return (
                    <a
                      key={calc.id}
                      href={toTrailingSlashPath(calc.path)}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(calc.path);
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
                    >
                      <span>{calc.tabTitle} 바로가기</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  );
                })}
                {sec.relatedFaqPaths.map((faqPath) => (
                  <a
                    key={faqPath}
                    href={toTrailingSlashPath(faqPath)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(faqPath);
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#D2DCE6] bg-[#EFF3F7] px-3 py-1.5 text-xs font-semibold text-[#4A647A] hover:bg-[#E2E8F0]"
                  >
                    <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>관련 FAQ 보기</span>
                  </a>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>

      {/* 관련 계산기 모음 */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#273444]">{guide.categoryLabel} 계산기 바로 실행</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categoryCalcs.map((calc) => (
            <a
              key={calc.id}
              href={toTrailingSlashPath(calc.path)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(calc.path);
              }}
              className="group rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(38,59,83,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1]"
            >
              <div className="flex items-center gap-2.5">
                <ToolIconBadge calculatorId={calc.id} categoryId={calc.categoryId} size="sm" />
                <span className="text-sm font-bold text-[#273444] group-hover:text-[#263B53]">
                  {calc.tabTitle}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#718096]">{calc.shortDesc}</p>
            </a>
          ))}
        </div>
      </section>

      {/* 관련 FAQ 목록 */}
      {categoryFaqs.length > 0 && (
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#273444]">{guide.categoryLabel} 자주 묻는 질문</h2>
            <a
              href={`/faq/${guide.id}/`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/faq/${guide.id}`);
              }}
              className="text-xs font-semibold text-[#263B53] hover:underline"
            >
              FAQ 전체 보기 →
            </a>
          </div>
          <ul className="mt-4 divide-y divide-[#E2E8F0]">
            {categoryFaqs.map((faq) => (
              <li key={faq.id} className="py-3.5 first:pt-0 last:pb-0">
                <a
                  href={toTrailingSlashPath(faq.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(faq.path);
                  }}
                  className="group flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#273444] group-hover:text-[#263B53] group-hover:underline">
                      Q. {faq.question}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-[#718096]">{faq.shortConclusion}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#718096]" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 공식 출처 */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <h2 className="text-lg font-bold text-[#273444]">공식 참고 기관 및 출처</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {guide.sources.map((src) => {
            const safeUrl = sanitizeExternalUrl(src.url);
            return (
              <div key={src.title} className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-4">
                <p className="text-xs font-semibold text-[#4A647A]">{src.institution}</p>
                <p className="mt-1 text-sm font-bold text-[#273444]">{src.title}</p>
                {safeUrl && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#263B53] hover:underline"
                  >
                    <span>기관 사이트 이동</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </article>
  );
}
