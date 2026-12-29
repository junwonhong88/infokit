import React, {useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Mail,
  Search,
  Send,
} from 'lucide-react';
import {CALCULATOR_DEFINITIONS} from '../config/calculatorMeta';
import {
  FAQ_CATEGORIES,
  FAQ_HUB_SEO,
  FAQ_ITEMS,
  getFaqByPath,
  getFaqCategoryById,
  getFaqItemsByCategory,
} from '../config/faqContent';
import type {GuideCategoryId} from '../config/guideContent';
import {sanitizeExternalUrl, sanitizePlainText} from '../utils/security';
import {toTrailingSlashPath} from '../config/routes';
import {CONTACT_RECIPIENT_EMAIL} from './ContactFormSection';

const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_RECIPIENT_EMAIL}`;

interface FaqPageProps {
  categoryId?: GuideCategoryId;
  faqPath?: string;
  onNavigate: (path: string) => void;
}

export function FaqPage({categoryId, faqPath, onNavigate}: FaqPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestQuestion, setSuggestQuestion] = useState('');
  const [suggestEmail, setSuggestEmail] = useState('');
  const [suggestCategory, setSuggestCategory] = useState<string>('급여·노동');
  const [suggestStatus, setSuggestStatus] = useState<
    | {type: 'idle'}
    | {type: 'submitting'}
    | {type: 'success'; message: string}
    | {type: 'error'; message: string}
  >({type: 'idle'});

  const activeFaq = faqPath ? getFaqByPath(faqPath) : undefined;

  const filteredFaqs = useMemo(() => {
    const base = categoryId ? getFaqItemsByCategory(categoryId) : FAQ_ITEMS;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.shortConclusion.toLowerCase().includes(q) ||
        item.detailedExplanation.some((d) => d.toLowerCase().includes(q))
    );
  }, [categoryId, searchQuery]);

  const handleSuggestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQuestion = sanitizePlainText(suggestQuestion, 400);
    const cleanEmail = sanitizePlainText(suggestEmail, 120);
    if (cleanQuestion.length < 8) {
      setSuggestStatus({
        type: 'error',
        message: '궁금한 질문 내용을 8자 이상 구체적으로 입력해 주세요.',
      });
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setSuggestStatus({
        type: 'error',
        message: '회신받을 이메일 주소를 올바른 형식으로 입력해 주세요.',
      });
      return;
    }

    setSuggestStatus({type: 'submitting'});
    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: 'FAQ 질문 제안자',
          email: cleanEmail || CONTACT_RECIPIENT_EMAIL,
          category: `FAQ 질문 제안 (${suggestCategory})`,
          subject: `[infokit FAQ 질문 제안] ${cleanQuestion.slice(0, 60)}`,
          message: cleanQuestion,
          _template: 'table',
        }),
      });
      let payload: {success?: boolean | string} = {};
      try {
        payload = (await response.json()) as {success?: boolean | string};
      } catch {
        payload = {};
      }
      if (response.ok && (payload.success === true || payload.success === 'true')) {
        setSuggestStatus({
          type: 'success',
          message: `질문 제안이 운영자 이메일(${CONTACT_RECIPIENT_EMAIL})로 정상 전달되었습니다.`,
        });
        setSuggestQuestion('');
      } else {
        setSuggestStatus({
          type: 'error',
          message:
            '외부 폼 서비스 활성화 또는 응답 상태 문제로 자동 접수되지 않았습니다. 아래 이메일 발송 버튼 또는 문의하기 페이지를 이용해 주세요.',
        });
      }
    } catch {
      setSuggestStatus({
        type: 'error',
        message:
          '네트워크 또는 브라우저 보안 설정으로 자동 전송하지 못했습니다. 아래 이메일 발송 버튼을 이용해 주세요.',
      });
    }
  };

  /* 1. 개별 질문 독립 페이지 (/faq/:category/:slug) */
  if (activeFaq) {
    const catMeta = getFaqCategoryById(activeFaq.category);
    const siblingFaqs = getFaqItemsByCategory(activeFaq.category).filter(
      (item) => item.id !== activeFaq.id
    );
    const relatedCalcs = activeFaq.relatedCalculatorPaths
      .map((p) => CALCULATOR_DEFINITIONS.find((c) => c.path === p))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));

    return (
      <article className="space-y-8 sm:space-y-10">
        <header className="rounded-2xl border border-[#D2DCE6] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8">
          <nav aria-label="현재 위치" className="flex flex-wrap items-center gap-2 text-xs text-[#718096]">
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
              href="/faq/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/faq');
              }}
              className="hover:text-[#263B53] hover:underline"
            >
              자주 묻는 질문
            </a>
            <span aria-hidden="true">/</span>
            <a
              href={toTrailingSlashPath(catMeta.path)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(catMeta.path);
              }}
              className="hover:text-[#263B53] hover:underline"
            >
              {catMeta.label}
            </a>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#273444]">상세 답변</span>
          </nav>

          <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#D2DCE6] bg-[#EFF3F7] px-3 py-1 text-xs font-semibold text-[#4A647A]">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{catMeta.label}</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#273444] sm:text-3xl">
            {activeFaq.question}
          </h1>

          <div className="mt-5 rounded-xl border border-[#CBD5E1] bg-[#E8EFF5]/65 p-5">
            <p className="text-xs font-bold text-[#4A647A]">핵심 결론 한눈에 보기</p>
            <p className="mt-1.5 text-base font-semibold leading-relaxed text-[#263B53]">
              {activeFaq.shortConclusion}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E2E8F0]/80 pt-3.5 text-xs text-[#718096]">
            <span>적용 기준: {activeFaq.referenceDate}</span>
            <span aria-hidden="true">·</span>
            <span>최종 업데이트: {activeFaq.lastUpdated}</span>
          </div>
        </header>

        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(38,59,83,0.04)] sm:p-8">
          <h2 className="text-xl font-bold text-[#273444]">상세 설명</h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#273444] sm:text-base">
            {activeFaq.detailedExplanation.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/80 p-5">
            <h3 className="text-sm font-bold text-[#263B53]">{activeFaq.example.title}</h3>
            <dl className="mt-3 space-y-2 text-xs sm:text-sm">
              <div>
                <dt className="font-semibold text-[#718096]">가정 조건</dt>
                <dd className="mt-0.5 text-[#273444]">{activeFaq.example.condition}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#718096]">계산 결과</dt>
                <dd className="mt-0.5 font-mono-num font-bold text-[#263B53]">
                  {activeFaq.example.result}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="rounded-2xl border border-[#EBD3AE] bg-[#FDF8EF] p-6 sm:p-7">
          <h2 className="text-lg font-bold text-[#5C3B10]">적용 조건 및 예외 사항</h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#5C3B10]">
            {activeFaq.conditionsAndExceptions.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B46917]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-base font-bold text-[#273444]">바로 계산해 보기</h2>
            <div className="mt-3 space-y-2.5">
              {relatedCalcs.map((calc) => (
                <a
                  key={calc.id}
                  href={toTrailingSlashPath(calc.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(calc.path);
                  }}
                  className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/60 px-4 py-3 text-sm font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
                >
                  <span>{calc.tabTitle}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-base font-bold text-[#273444]">관련 가이드 및 공식 출처</h2>
            <a
              href={toTrailingSlashPath(activeFaq.relatedGuidePath)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(activeFaq.relatedGuidePath);
              }}
              className="mt-3 flex items-center justify-between rounded-xl border border-[#D2DCE6] bg-[#EFF3F7] px-4 py-3 text-sm font-semibold text-[#4A647A] hover:bg-[#E2E8F0]"
            >
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>{catMeta.label.replace(' FAQ', '')} 전체 가이드 읽기</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
            <ul className="mt-3 space-y-2 text-xs text-[#718096]">
              {activeFaq.sources.map((src) => {
                const safeUrl = sanitizeExternalUrl(src.url);
                return (
                  <li key={src.title} className="flex items-center justify-between gap-2">
                    <span>
                      [{src.institution}] {src.title}
                    </span>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#263B53] hover:underline"
                      >
                        <span>출처</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {siblingFaqs.length > 0 && (
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[#273444]">{catMeta.label} 다른 질문</h2>
            <ul className="mt-4 divide-y divide-[#E2E8F0]">
              {siblingFaqs.map((item) => (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <a
                    href={toTrailingSlashPath(item.path)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                    }}
                    className="flex items-center justify-between gap-3 text-sm font-semibold text-[#273444] hover:text-[#263B53] hover:underline"
                  >
                    <span>Q. {item.question}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#718096]" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    );
  }

  /* 2. FAQ 허브 (/faq) 또는 카테고리 목록 (/faq/:category) */
  const activeCat = categoryId ? getFaqCategoryById(categoryId) : null;

  return (
    <div className="space-y-8 sm:space-y-10">
      <header className="rounded-2xl border border-[#D2DCE6] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8">
        {activeCat && (
          <nav aria-label="현재 위치" className="mb-3 flex items-center gap-2 text-xs text-[#718096]">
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
              href="/faq/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/faq');
              }}
              className="hover:text-[#263B53] hover:underline"
            >
              자주 묻는 질문
            </a>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#273444]">{activeCat.label}</span>
          </nav>
        )}

        <div className="inline-flex items-center gap-2 rounded-lg border border-[#D2DCE6] bg-[#EFF3F7] px-3 py-1 text-xs font-semibold text-[#4A647A]">
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>자주 묻는 질문 (FAQ)</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#273444] sm:text-4xl">
          {activeCat ? activeCat.label : '자주 묻는 질문 모음'}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#718096]">
          {activeCat ? activeCat.description : FAQ_HUB_SEO.description}
        </p>

        {/* 검색창 */}
        <div className="mt-6 max-w-xl">
          <label htmlFor="faq-search" className="sr-only">
            질문 키워드 검색
          </label>
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-4 h-4 w-4 text-[#718096]" aria-hidden="true" />
            <input
              id="faq-search"
              type="search"
              maxLength={80}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="궁금한 키워드 검색 (예: 주휴수당, 3.3%, 스트레스 DSR, 취득세)"
              className="h-12 w-full rounded-xl border border-[#CBD5E1] bg-white pl-11 pr-4 text-sm text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
            />
          </div>
        </div>
      </header>

      {/* 카테고리 이동 탭 */}
      <nav aria-label="FAQ 분야 선택" className="flex flex-wrap gap-2">
        <a
          href="/faq/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/faq');
          }}
          className={`inline-flex min-h-[40px] items-center rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
            !categoryId
              ? 'border-[#263B53] bg-[#263B53] text-white'
              : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
          }`}
        >
          전체 ({FAQ_ITEMS.length})
        </a>
        {FAQ_CATEGORIES.map((cat) => (
          <a
            key={cat.id}
            href={toTrailingSlashPath(cat.path)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(cat.path);
            }}
            className={`inline-flex min-h-[40px] items-center rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
              categoryId === cat.id
                ? 'border-[#263B53] bg-[#263B53] text-white'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            {cat.label.replace(' FAQ', '')} ({getFaqItemsByCategory(cat.id).length})
          </a>
        ))}
      </nav>

      {/* 질문 카드 목록 */}
      <section aria-label="질문 목록" className="space-y-4">
        {filteredFaqs.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
            <p className="text-base font-bold text-[#273444]">검색어와 일치하는 질문이 없습니다.</p>
            <p className="mt-1.5 text-sm text-[#718096]">
              아래 질문 제안하기 폼으로 새 질문을 보내주시면 검토 후 FAQ에 반영하겠습니다.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredFaqs.map((item) => {
              const itemCat = getFaqCategoryById(item.category);
              return (
                <a
                  key={item.id}
                  href={toTrailingSlashPath(item.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.path);
                  }}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(38,59,83,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_20px_-8px_rgba(38,59,83,0.10)]"
                >
                  <div>
                    <span className="text-xs font-semibold text-[#4A647A]">
                      {itemCat.label}
                    </span>
                    <h2 className="mt-1.5 text-base font-bold text-[#273444] group-hover:text-[#263B53]">
                      Q. {item.question}
                    </h2>
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#718096] sm:text-sm">
                      {item.shortConclusion}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#263B53] group-hover:underline">
                    <span>상세 답변 및 예시 보기</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </a>
              );
            })}
          </div>
        )}
      </section>

      {/* 새 질문 제안하기 (실제 이메일 전송 / 정직한 fallback 안내) */}
      <section className="rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8">
        <h2 className="text-lg font-bold text-[#273444]">찾는 질문이 없으신가요? 새 질문 제안하기</h2>
        <p className="mt-1 text-sm text-[#718096]">
          계산 기준이나 생활정보 중 추가로 다뤄주었으면 하는 질문을 보내주시면 검토해 답변을 추가합니다.
          (수신 이메일: {CONTACT_RECIPIENT_EMAIL})
        </p>

        <form onSubmit={handleSuggestSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="faq-suggest-cat" className="block text-xs font-semibold text-[#273444]">
                관련 분야
              </label>
              <select
                id="faq-suggest-cat"
                value={suggestCategory}
                onChange={(e) => setSuggestCategory(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm font-medium text-[#273444]"
              >
                <option value="급여·노동">급여·노동</option>
                <option value="세금·보험">세금·보험</option>
                <option value="금융·대출">금융·대출</option>
                <option value="부동산">부동산</option>
                <option value="자동차">자동차</option>
                <option value="생활·계산">생활·계산</option>
              </select>
            </div>
            <div>
              <label htmlFor="faq-suggest-email" className="block text-xs font-semibold text-[#273444]">
                회신받을 이메일 (선택)
              </label>
              <input
                id="faq-suggest-email"
                type="email"
                maxLength={120}
                value={suggestEmail}
                onChange={(e) => setSuggestEmail(e.target.value)}
                placeholder="답변 알림을 원하시면 입력"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#273444]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="faq-suggest-q" className="block text-xs font-semibold text-[#273444]">
              제안할 질문 내용 (필수)
            </label>
            <textarea
              id="faq-suggest-q"
              rows={3}
              maxLength={400}
              value={suggestQuestion}
              onChange={(e) => setSuggestQuestion(e.target.value)}
              placeholder="예: 육아휴직 후 퇴직 시 퇴직금 평균임금은 어떻게 산정하나요?"
              className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#273444]"
            />
          </div>

          {suggestStatus.type === 'success' && (
            <div role="status" className="flex items-start gap-2.5 rounded-xl border border-[#BFE0D9] bg-[#EFF7F5] p-4 text-sm text-[#1D4B43]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#31966B]" aria-hidden="true" />
              <p>{suggestStatus.message}</p>
            </div>
          )}

          {suggestStatus.type === 'error' && (
            <div role="alert" className="space-y-2.5 rounded-xl border border-[#EBD3AE] bg-[#FDF8EF] p-4 text-sm text-[#5C3B10]">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B46917]" aria-hidden="true" />
                <p>{suggestStatus.message}</p>
              </div>
              <div className="flex flex-wrap gap-2 pl-7">
                <a
                  href={`mailto:${CONTACT_RECIPIENT_EMAIL}?subject=${encodeURIComponent(
                    `[infokit FAQ 질문 제안 / ${suggestCategory}]`
                  )}&body=${encodeURIComponent(suggestQuestion)}`}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#263B53] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>이메일 앱으로 보내기</span>
                </a>
                <a
                  href="/contact/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#273444]"
                >
                  <span>문의하기 페이지로 이동</span>
                </a>
              </div>
            </div>
          )}

          <p className="text-xs leading-relaxed text-[#64748B]">
            질문을 제출하면 입력하신 내용(선택 시 이메일 포함)이 외부 메일 전달 서비스를 통해 운영자 이메일로 전달되며, 답변·검토 목적 외에 사용되지 않습니다. 자세한 내용은{' '}
            <a
              href="/privacy/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy');
              }}
              className="font-semibold text-[#263B53] underline underline-offset-2"
            >
              개인정보처리방침
            </a>
            에서 확인하실 수 있습니다.
          </p>

          <button
            type="submit"
            disabled={suggestStatus.type === 'submitting'}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#263B53] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1D2E42] disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{suggestStatus.type === 'submitting' ? '전송 중...' : '질문 제안 보내기'}</span>
          </button>
        </form>
      </section>
    </div>
  );
}
