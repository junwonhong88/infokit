import {ArrowRight, Calculator, Calendar, Info} from 'lucide-react';

interface LetterPageProps {
  onNavigate: (path: string) => void;
}

interface LetterLink {
  href: string;
  routePath: string;
  label: string;
}

interface LetterEntry {
  id: string;
  date: string;
  title: string;
  summary: string[];
  effectivePeriod: string;
  source: string;
  links: LetterLink[];
}

const LETTER_ENTRIES: LetterEntry[] = [
  {
    id: 'year-end-tax-2027',
    date: '2027-01-15~19',
    title: '연말정산 간소화 자료 1월 15일 개통, 일괄제공 동의는 19일까지',
    summary: [
      '국세청 연말정산 간소화 서비스가 2027년 1월 15일 개통됩니다. 조회 가능한 자료는 46종으로, 국민성장펀드 자료가 새로 추가됐습니다.',
      '회사 명단 등록은 1월 14일까지이고, 회사가 자료를 일괄제공할 때 근로자의 일괄제공 동의는 1월 19일까지입니다.',
      '간소화 서비스에서 조회되지 않는 의료비는 1월 15~17일 의료비 신고센터에서 신고할 수 있습니다.',
    ],
    effectivePeriod: '2027년 연말정산 간소화 일정 (1월 15일 개통 · 1월 19일 동의 마감)',
    source: '국세청 보도참고 (2026-12-16)',
    links: [
      {href: '/salary-after-tax/', routePath: '/salary-after-tax', label: '세전·세후 급여 계산기'},
      {href: '/guide/', routePath: '/guide', label: '생활정보 가이드'},
    ],
  },
  {
    id: 'insurance-2027',
    date: '2027-01-01',
    title: '1월 급여명세서부터 4대보험료 인상',
    summary: [
      '국민연금 9.5%→10%(근로자 4.75%→5.0%), 고용보험(실업급여) 1.8%→2.0%(근로자 0.9%→1.0%)로 오릅니다.',
      '장기요양보험료율은 건강보험료의 13.14%→13.90%로 인상되고, 건강보험료율 7.19%는 동결됩니다.',
      '월 과세급여 300만 원 기준 4대보험 근로자 부담은 302,840원으로, 2026년 291,520원보다 11,320원 늘어납니다.',
    ],
    effectivePeriod: '2027년 1월 급여명세서부터 (2027-01-01 시행)',
    source: '고용노동부·보건복지부 고시 · 고용보험법 시행령(대통령령 제37052호, 2026-12-31 공포) · 장기요양보험 대통령령 제37003호 · 한국경제 2026-12-31',
    links: [
      {href: '/social-insurance/', routePath: '/social-insurance', label: '4대보험 계산기'},
      {href: '/salary-after-tax/', routePath: '/salary-after-tax', label: '세전·세후 급여 계산기'},
    ],
  },
  {
    id: 'minimum-wage-2027',
    date: '2027-01-01',
    title: '2027년 최저임금 시급 10,700원',
    summary: [
      '2027년 법정 최저임금은 시간급 10,700원으로, 2026년 10,320원보다 380원(3.7%) 인상됩니다.',
      '일급(8시간) 85,600원, 주 40시간·월 209시간 기준 월 환산액 2,236,300원입니다.',
    ],
    effectivePeriod: '2027-01-01 ~ 2027-12-31',
    source: '고용노동부 고시 제2026-60호 (2026-08-05)',
    links: [
      {href: '/minimum-wage/', routePath: '/minimum-wage', label: '2027년 최저임금 계산기'},
    ],
  },
  {
    id: 'unemployment-2027',
    date: '2027-01-01',
    title: '실업급여 1일 하한 68,480원, 상한 약 70,568원으로 인상',
    summary: [
      '2027-01-01 이후 이직자는 8시간 기준 1일 하한액이 68,480원(30일 환산 2,054,400원)으로 오릅니다.',
      '1일 상한액은 정액 68,100원에서 최저임금 연동 방식으로 바뀌어 약 70,568원이 됩니다(원 단위 절사 기준, 정확한 금액은 고용센터 확인).',
      '적용 기준은 신청일이 아니라 이직일(마지막 근무일)입니다. 2026-12-31 이전 이직자는 2027년에 신청해도 종전 기준(하한 66,048원·상한 68,100원)이 적용됩니다.',
    ],
    effectivePeriod: '이직일 2027-01-01 이후부터 (그 전 이직자는 종전 기준)',
    source: '고용보험법 시행령 제68조 제1항 개정 (대통령령 제37052호, 2026-12-31 공포 · 2027-01-01 시행) · 한국경제 2026-12-31',
    links: [
      {href: '/guide/salary/', routePath: '/guide/salary', label: '급여·노동 가이드'},
      {href: '/salary-after-tax/', routePath: '/salary-after-tax', label: '세전·세후 급여 계산기'},
    ],
  },
  {
    id: 'employment-insurance-2027',
    date: '2027-01-01',
    title: '고용보험 가입 기준, 월 60시간 → 월 보수 80만 원 이상',
    summary: [
      "고용보험 가입 기준이 '월 60시간 이상'에서 '월 보수 80만 원 이상'으로 바뀝니다. 근로시간과 관계없이 월 보수 80만 원 이상이면 가입 대상입니다.",
      '여러 사업장의 보수를 합산해 적용받으려면 근로자가 직접 신청해야 합니다.',
    ],
    effectivePeriod: '2027-01-01부터',
    source: '고용보험법 시행령 개정 (2026-12-29 국무회의)',
    links: [
      {href: '/social-insurance/', routePath: '/social-insurance', label: '4대보험 계산기'},
    ],
  },
  {
    id: 'income-deduction-2027',
    date: '2027년 사용분',
    title: '대중교통 40% 소득공제 폐지, 신용·체크카드 기본공제로 일원화',
    summary: [
      '2027년 사용분부터 대중교통 40% 추가 소득공제가 폐지되고 신용카드 15%·체크카드 30% 기본공제로 일원화됩니다.',
      '추가공제 한도는 총급여 7천만 원 이하 300만 원→200만 원, 7천만 원 초과 200만 원→100만 원으로 100만 원 줄어듭니다.',
      '문화비 소득공제는 총급여 제한이 폐지됩니다.',
    ],
    effectivePeriod: '2027년 사용분부터 (2028년 초 연말정산 반영)',
    source: '조세특례제한법 개정 (2026-12-22 공포)',
    links: [
      {href: '/salary-after-tax/', routePath: '/salary-after-tax', label: '세전·세후 급여 계산기'},
      {href: '/guide/', routePath: '/guide', label: '생활정보 가이드'},
    ],
  },
];

const RELATED_LINKS = [
  {
    href: '/social-insurance/',
    routePath: '/social-insurance',
    label: '4대보험 계산기',
    desc: '국민연금·건강보험·장기요양·고용보험 항목별 산출',
  },
  {
    href: '/salary-after-tax/',
    routePath: '/salary-after-tax',
    label: '세전·세후 급여 계산기',
    desc: '부양가족·비과세·퇴직금 포함(÷13)·원천징수 비율 직접 계산',
  },
  {
    href: '/minimum-wage/',
    routePath: '/minimum-wage',
    label: '2027년 최저임금 계산기',
    desc: '시급·월급 환산 및 최저임금 충족 여부 확인',
  },
  {
    href: '/salary-table/',
    routePath: '/salary-table',
    label: '연봉별 월 실수령액 표',
    desc: '연봉 2,400만 원~1억 2,000만 원 (100만 원 단위 · 공제 합계)',
  },
] as const;

export function LetterPage({onNavigate}: LetterPageProps) {
  return (
    <div className="space-y-8">
      {/* 상단 경로 안내 및 페이지 헤더 */}
      <header className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8">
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
          <span className="font-semibold text-[#273444]">인포킷 레터</span>
        </nav>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#64748B]">
          <span>최종 업데이트 2027-01-02</span>
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#273444] sm:text-4xl">
          인포킷 레터 — 2027년 제도·법령, 뭐가 바뀌나
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#718096] sm:text-base">
          인포킷 레터는 2027년에 새로 바뀌는 제도·법령을 날짜순으로 정리한 검색 유입용 정보 페이지이자, 인스타그램 카드뉴스로 소개할 소재 목록입니다.
        </p>

        {/* 안내 및 기준 박스 */}
        <div className="mt-5 rounded-xl border border-[#CBD5E1]/70 bg-[#F4F6F8] p-4 sm:p-5">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#273444]">수록 기준 및 목차</p>
              <ul className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-[#334155] sm:grid-cols-2 sm:text-sm">
                <li>• 총 {LETTER_ENTRIES.length}건 · 최신 일정·시행일 순 배치</li>
                <li>• 최종 업데이트 2027-01-02</li>
                <li>• 항목별 적용 시점 및 공식 출처 병기</li>
                <li>• 관련 인포킷 계산기·가이드 바로가기 제공</li>
              </ul>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[#E2E8F0] pt-2.5 text-xs text-[#475569] sm:text-sm">
                {LETTER_ENTRIES.map((entry) => (
                  <a
                    key={entry.id}
                    href={`#${entry.id}`}
                    className="font-semibold text-[#2B63B8] hover:underline"
                  >
                    {entry.date} · {entry.title.split(',')[0]}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 2027년 변경 제도·법령 목록 */}
      <section
        aria-labelledby="letter-entries-heading"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <h2 id="letter-entries-heading" className="text-lg font-bold text-[#1E334A] sm:text-xl">
            2027년 주요 변경 사항
          </h2>
          <span className="text-xs text-[#64748B] tabular-nums">
            총 {LETTER_ENTRIES.length}건 · 최신순
          </span>
        </div>

        <div className="mt-4 divide-y divide-[#E2E8F0]">
          {LETTER_ENTRIES.map((entry) => (
            <article key={entry.id} id={entry.id} className="scroll-mt-24 py-6 first:pt-2 last:pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1]/70 bg-[#EEF4FC] px-2.5 py-1 text-xs font-bold text-[#1E334A] tabular-nums">
                  <Calendar className="h-3.5 w-3.5 text-[#2B63B8]" aria-hidden="true" />
                  <span>{entry.date}</span>
                </span>
              </div>

              <h2 className="mt-3 text-lg font-bold leading-snug text-[#1E334A] sm:text-xl">
                {entry.title}
              </h2>

              <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-[#334155] sm:text-base">
                {entry.summary.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#64748B]">
                      •
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs text-[#334155] sm:text-sm">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                  <dt className="shrink-0 font-bold text-[#273444]">적용 시점</dt>
                  <dd className="text-[#475569]">{entry.effectivePeriod}</dd>
                </div>
                <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                  <dt className="shrink-0 font-bold text-[#273444]">공식 출처</dt>
                  <dd className="text-[#475569]">{entry.source}</dd>
                </div>
              </dl>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm">
                <span className="font-semibold text-[#64748B]">관련 페이지</span>
                {entry.links.map((link) => (
                  <a
                    key={`${entry.id}-${link.href}`}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.routePath);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[#2B63B8] hover:underline"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 해설·면책·관련 링크 */}
      <section
        aria-labelledby="letter-notes-heading"
        className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8"
      >
        <h2 id="letter-notes-heading" className="text-lg font-bold text-[#1E334A] sm:text-xl">
          안내 및 면책
        </h2>
        <div className="space-y-3 text-sm leading-relaxed text-[#334155] sm:text-base">
          <p>
            본 페이지는 공식 기관 발표를 바탕으로 정리한 참고용 정보이며, 최종 기준은 관계 기관 공고를 확인하세요.
          </p>
          <p className="text-xs text-[#64748B] sm:text-sm">최종 업데이트 2027-01-02</p>
        </div>

        <div className="border-t border-[#E2E8F0] pt-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#1E334A]">
            <Calculator className="h-4 w-4 text-[#2B63B8]" aria-hidden="true" />
            <span>관련 계산기 및 표 바로가기</span>
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {RELATED_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.routePath);
                }}
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 transition-colors hover:border-[#3975C6] hover:bg-white"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#1E334A] group-hover:text-[#2B63B8]">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[#64748B]">{item.desc}</p>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#CBD5E1] transition-transform group-hover:translate-x-0.5 group-hover:text-[#3975C6]"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
