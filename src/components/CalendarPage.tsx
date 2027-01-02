import {useEffect, useMemo, useState} from 'react';
import {ArrowRight, Calendar, Clock, ExternalLink, Info} from 'lucide-react';

export type CalendarPageId =
  | 'hub'
  | 'year-2027'
  | 'year-end-tax'
  | 'auto-tax-january'
  | 'vat-january'
  | 'national-scholarship-2027-1'
  | 'youth-future-savings-3';

export type CalendarCategory =
  | '세금·신고'
  | '복지·지원금'
  | '금융·연금'
  | '교육·장학'
  | '생활·주택·자동차';

export const CALENDAR_CATEGORIES: CalendarCategory[] = [
  '세금·신고',
  '복지·지원금',
  '금융·연금',
  '교육·장학',
  '생활·주택·자동차',
];

export interface CalendarScheduleItem {
  id: string;
  category: CalendarCategory;
  title: string;
  displayDate: string;
  deadlineIso: string | null;
  target: string;
  summary: string;
  detailPath: string;
  calculatorPath: string | null;
  source: string;
  status: '확정' | '미확정';
  months: number[];
}

export const CALENDAR_BASE_DATE = '2027-01-02';
export const CALENDAR_VERIFIED_DATE = '2027-01-02';

export const CALENDAR_SCHEDULES: CalendarScheduleItem[] = [
  {
    id: 'year-end-tax-company-list',
    category: '세금·신고',
    title: '연말정산 간소화 회사 명단 등록 마감',
    displayDate: '1월 14일',
    deadlineIso: '2027-01-14',
    target: '회사(원천징수 의무자)',
    summary: '회사가 근로자 명단을 등록해야 간소화 자료가 열립니다.',
    detailPath: '/calendar/year-end-tax',
    calculatorPath: null,
    source: '국세청 보도참고 2026-12-16',
    status: '확정',
    months: [1],
  },
  {
    id: 'year-end-tax-open',
    category: '세금·신고',
    title: '연말정산 간소화 서비스 개통',
    displayDate: '1월 15일',
    deadlineIso: '2027-01-15',
    target: '근로자',
    summary: '조회 자료 46종, 국민성장펀드 자료가 새로 추가됩니다.',
    detailPath: '/calendar/year-end-tax',
    calculatorPath: null,
    source: '국세청 보도참고 2026-12-16',
    status: '확정',
    months: [1],
  },
  {
    id: 'year-end-tax-medical',
    category: '세금·신고',
    title: '의료비 신고센터 운영',
    displayDate: '1월 15~17일',
    deadlineIso: '2027-01-17',
    target: '근로자',
    summary: '간소화에서 조회되지 않는 의료비를 신고합니다.',
    detailPath: '/calendar/year-end-tax',
    calculatorPath: null,
    source: '국세청 보도참고 2026-12-16',
    status: '확정',
    months: [1],
  },
  {
    id: 'year-end-tax-consent',
    category: '세금·신고',
    title: '일괄제공 동의 마감',
    displayDate: '1월 19일',
    deadlineIso: '2027-01-19',
    target: '근로자',
    summary: '회사가 자료를 일괄제공할 때 근로자 동의가 필요합니다.',
    detailPath: '/calendar/year-end-tax',
    calculatorPath: null,
    source: '국세청 보도참고 2026-12-16',
    status: '확정',
    months: [1],
  },
  {
    id: 'vat-2026-2',
    category: '세금·신고',
    title: '2026년 2기 확정 부가세 신고·납부',
    displayDate: '1월 1~25일',
    deadlineIso: '2027-01-25',
    target: '개인 일반과세자',
    summary: '1월 25일까지 신고·납부합니다.',
    detailPath: '/calendar/vat-january',
    calculatorPath: '/vat-calculator',
    source: '부가가치세법 §48·§49',
    status: '확정',
    months: [1],
  },
  {
    id: 'auto-tax-january',
    category: '생활·주택·자동차',
    title: '자동차세 1월 연납',
    displayDate: '1월 16일~2월 1일',
    deadlineIso: '2027-02-01',
    target: '자동차 소유자',
    summary: '약 4.6% 할인(공제율 5%). 1월 31일(일)이 2월 1일(월)로 이월.',
    detailPath: '/calendar/auto-tax-january',
    calculatorPath: '/car-tax',
    source: '지방세법·위택스',
    status: '확정',
    months: [1, 2],
  },
  {
    id: 'scholarship-2027-1-apply',
    category: '교육·장학',
    title: '2027년 1학기 국가장학금 1차 신청 마감',
    displayDate: '2026-11-24 09시~2027-01-07 18시',
    deadlineIso: '2027-01-07',
    target: '대학생·신입생',
    summary: '1차 신청은 1월 7일 18시 마감(이미 시작됨).',
    detailPath: '/calendar/national-scholarship-2027-1',
    calculatorPath: null,
    source: '한국장학재단 공지 2026-11-20',
    status: '확정',
    months: [1],
  },
  {
    id: 'scholarship-2027-1-docs',
    category: '교육·장학',
    title: '국가장학금 1학기 1차 서류·가구원 동의',
    displayDate: '1월 14일 18시',
    deadlineIso: '2027-01-14',
    target: '신청자·가구원',
    summary: '서류 제출과 가구원 동의는 1월 14일 18시까지입니다.',
    detailPath: '/calendar/national-scholarship-2027-1',
    calculatorPath: null,
    source: '한국장학재단 공지 2026-11-20',
    status: '확정',
    months: [1],
  },
  {
    id: 'payment-statement',
    category: '세금·신고',
    title: '지급명세서 제출',
    displayDate: '3월 10일',
    deadlineIso: '2027-03-10',
    target: '회사',
    summary: '회사가 근로자 지급명세서를 제출합니다.',
    detailPath: '/calendar/year-end-tax',
    calculatorPath: null,
    source: '국세청 보도참고 2026-12-02',
    status: '확정',
    months: [3],
  },
  {
    id: 'eitc-h1',
    category: '복지·지원금',
    title: '근로장려금 상반기분 신청',
    displayDate: '3월 1~15일',
    deadlineIso: '2027-03-15',
    target: '근로자·사업자',
    summary: '상반기분 근로장려금 신청 기간입니다.',
    detailPath: '/calendar/2027',
    calculatorPath: null,
    source: '조특법 §100의6·국세청 보도자료',
    status: '확정',
    months: [3],
  },
  {
    id: 'year-end-tax-refund',
    category: '세금·신고',
    title: '연말정산 환급 법정 기한',
    displayDate: '4월 9일',
    deadlineIso: '2027-04-09',
    target: '회사',
    summary: '회사가 근로자에게 환급해야 하는 법정 기한입니다.',
    detailPath: '/calendar/year-end-tax',
    calculatorPath: null,
    source: '국세청 보도참고 2026-12-16',
    status: '확정',
    months: [4],
  },
  {
    id: 'income-tax',
    category: '세금·신고',
    title: '종합소득세 신고',
    displayDate: '5월 1~31일',
    deadlineIso: '2027-05-31',
    target: '개인사업자·프리랜서',
    summary: '5월 한 달간 종합소득세를 신고합니다.',
    detailPath: '/calendar/2027',
    calculatorPath: '/income-tax',
    source: '소득세법 §70',
    status: '확정',
    months: [5],
  },
  {
    id: 'eitc-regular',
    category: '복지·지원금',
    title: '근로장려금 정기 신청',
    displayDate: '5월 1~31일',
    deadlineIso: '2027-05-31',
    target: '근로자·사업자',
    summary: '정기분 근로장려금 신청 기간입니다.',
    detailPath: '/calendar/2027',
    calculatorPath: null,
    source: '조특법 §100의6·국세청 보도자료',
    status: '확정',
    months: [5],
  },
  {
    id: 'auto-tax-1',
    category: '생활·주택·자동차',
    title: '자동차세 1기 납부',
    displayDate: '6월 16~30일',
    deadlineIso: '2027-06-30',
    target: '자동차 소유자',
    summary: '자동차세 1기분 납부 기간입니다.',
    detailPath: '/calendar/2027',
    calculatorPath: '/car-tax',
    source: '지방세법',
    status: '확정',
    months: [6],
  },
  {
    id: 'property-tax-1',
    category: '생활·주택·자동차',
    title: '재산세 1기 납부',
    displayDate: '7월 16일~8월 2일',
    deadlineIso: '2027-08-02',
    target: '주택·건축물·토지 소유자',
    summary: '재산세 1기분 납부 기간입니다.',
    detailPath: '/calendar/2027',
    calculatorPath: null,
    source: '지방세법',
    status: '확정',
    months: [7, 8],
  },
  {
    id: 'vat-2027-1',
    category: '세금·신고',
    title: '2027년 1기 확정 부가세 신고·납부',
    displayDate: '7월 26일',
    deadlineIso: '2027-07-26',
    target: '개인 일반과세자',
    summary: '1기 확정 부가세 신고·납부일입니다.',
    detailPath: '/calendar/2027',
    calculatorPath: '/vat-calculator',
    source: '부가가치세법 §48·§49',
    status: '확정',
    months: [7],
  },
  {
    id: 'resident-tax',
    category: '세금·신고',
    title: '주민세 납부',
    displayDate: '8월 31일',
    deadlineIso: '2027-08-31',
    target: '개인·법인',
    summary: '주민세 납부일입니다.',
    detailPath: '/calendar/2027',
    calculatorPath: null,
    source: '지방세법',
    status: '확정',
    months: [8],
  },
  {
    id: 'eitc-h2',
    category: '복지·지원금',
    title: '근로장려금 하반기분 신청',
    displayDate: '9월 1~17일',
    deadlineIso: '2027-09-17',
    target: '근로자·사업자',
    summary: '추석 연휴(9월 15일)와 겹쳐 9월 17일까지 이월 가능(미확정).',
    detailPath: '/calendar/2027',
    calculatorPath: null,
    source: '조특법 §100의6·국세청 보도자료',
    status: '미확정',
    months: [9],
  },
  {
    id: 'property-tax-2',
    category: '생활·주택·자동차',
    title: '재산세 2기 납부',
    displayDate: '9월 30일',
    deadlineIso: '2027-09-30',
    target: '주택·건축물·토지 소유자',
    summary: '재산세 2기분 납부일입니다.',
    detailPath: '/calendar/2027',
    calculatorPath: null,
    source: '지방세법',
    status: '확정',
    months: [9],
  },
  {
    id: 'comprehensive-real-estate-tax',
    category: '세금·신고',
    title: '종합부동산세 납부',
    displayDate: '12월 1~15일',
    deadlineIso: '2027-12-15',
    target: '주택·토지 소유자',
    summary: '종합부동산세 납부 기간입니다.',
    detailPath: '/calendar/2027',
    calculatorPath: null,
    source: '종합부동산세법 §16',
    status: '확정',
    months: [12],
  },
  {
    id: 'auto-tax-2',
    category: '생활·주택·자동차',
    title: '자동차세 2기 납부',
    displayDate: '12월 16~31일',
    deadlineIso: '2027-12-31',
    target: '자동차 소유자',
    summary: '자동차세 2기분 납부 기간입니다.',
    detailPath: '/calendar/2027',
    calculatorPath: '/car-tax',
    source: '지방세법',
    status: '확정',
    months: [12],
  },
  {
    id: 'pension-irp',
    category: '금융·연금',
    title: '연금저축·IRP 납입 마감',
    displayDate: '12월 31일',
    deadlineIso: '2027-12-31',
    target: '근로자·개인',
    summary: '세액공제 한도 납입 마감일입니다.',
    detailPath: '/calendar/2027',
    calculatorPath: null,
    source: '소득세법 §59의3',
    status: '확정',
    months: [12],
  },
  {
    id: 'youth-future-savings-3',
    category: '금융·연금',
    title: '청년미래적금 3차 모집',
    displayDate: '2027년 1분기 예정(날짜 미공고)',
    deadlineIso: null,
    target: '청년',
    summary: '정확한 모집 날짜는 아직 공고되지 않았습니다.',
    detailPath: '/calendar/youth-future-savings-3',
    calculatorPath: null,
    source: '금융위원회 보도자료',
    status: '미확정',
    months: [],
  },
];

const ALWAYS_ON_PROGRAMS = [
  {title: '실업급여 신청', desc: '이직 시 상시, 계산기 준비 중'},
  {title: '전입신고·확정일자', desc: '이사 시'},
  {title: '자동차검사', desc: '만료 전 연중'},
  {title: '건강검진', desc: '2027년 홀수년생 대상, 1~2월 대상자 확인·연중'},
  {title: '소상공인 정책자금', desc: '분기·수시 공고'},
  {title: '에너지바우처', desc: '6월 신청 시작, 겨울 사용'},
] as const;

const DETAIL_PAGE_LINKS = [
  {
    href: '/calendar/2027/',
    routePath: '/calendar/2027',
    label: '2027년 제도 일정표',
    desc: '1~12월 법정 세금·기관 공고 일정 전체 표',
  },
  {
    href: '/calendar/year-end-tax/',
    routePath: '/calendar/year-end-tax',
    label: '2027년 연말정산 간소화·일괄제공 일정',
    desc: '명단 등록·개통·의료비 신고·일괄제공 동의·환급 기한',
  },
  {
    href: '/calendar/auto-tax-january/',
    routePath: '/calendar/auto-tax-january',
    label: '2027년 자동차세 1월 연납',
    desc: '1월 16일~2월 1일, 약 4.6% 할인(공제율 5%)',
  },
  {
    href: '/calendar/vat-january/',
    routePath: '/calendar/vat-january',
    label: '2027년 1월 부가세 신고',
    desc: '2026년 2기 확정, 1월 1일~25일 신고·납부',
  },
  {
    href: '/calendar/national-scholarship-2027-1/',
    routePath: '/calendar/national-scholarship-2027-1',
    label: '2027년 1학기 국가장학금 1차',
    desc: '1월 7일 18시 신청 마감·1월 14일 서류 및 가구원 동의',
  },
  {
    href: '/calendar/youth-future-savings-3/',
    routePath: '/calendar/youth-future-savings-3',
    label: '청년미래적금 3차 모집 (미확정)',
    desc: '2027년 1분기 예정, 정확한 모집 날짜 미공고',
  },
  {
    href: '/letter/',
    routePath: '/letter',
    label: '인포킷 레터',
    desc: '2027년에 바뀌는 주요 제도·법령 날짜순 정리',
  },
] as const;

const ANNUAL_EXTRA_ROWS: Record<number, {title: string; displayDate: string; target: string; source: string}> = {
  5: {
    title: '국가장학금 2학기 모집',
    displayDate: '5~6월경(문서 기준 시기, 정확한 일정 미공지·미확정)',
    target: '대학생·신입생',
    source: '한국장학재단(시기 흐름)',
  },
  11: {
    title: '연말정산 미리보기',
    displayDate: '11~1월(홈택스 개통 후 1월까지, 문서 기준 시기 흐름·미확정)',
    target: '근로자',
    source: '국세청 홈택스(시기 흐름)',
  },
};

function parseIsoUtc(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function getDaysLeft(deadlineIso: string, todayIso: string): number {
  return Math.round((parseIsoUtc(deadlineIso) - parseIsoUtc(todayIso)) / 86_400_000);
}

export function formatDDayLabel(daysLeft: number): string {
  if (daysLeft > 0) return `D-${daysLeft}`;
  if (daysLeft === 0) return 'D-day';
  return '마감';
}

function toTrailingSlash(path: string): string {
  return path.endsWith('/') ? path : `${path}/`;
}

export function useTodayKst(): string {
  const [today, setToday] = useState<string>(CALENDAR_BASE_DATE);

  useEffect(() => {
    const kstToday = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Seoul'}).format(new Date());
    setToday(kstToday);
  }, []);

  return today;
}

function InternalLink({
  href,
  routePath,
  onNavigate,
  className,
  children,
}: {
  href: string;
  routePath: string;
  onNavigate: (path: string) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(routePath);
      }}
      className={className}
    >
      {children}
    </a>
  );
}

function ExternalOfficialLink({href, label}: {href: string; label: string}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E334A] transition-colors hover:border-[#3975C6] hover:text-[#2B63B8] sm:text-sm"
    >
      <span>{label}</span>
      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
    </a>
  );
}

function StatusBadge({label, tone}: {label: string; tone: 'urgent' | 'normal' | 'closed' | 'tentative'}) {
  const cls =
    tone === 'urgent'
      ? 'border-[#F59E0B]/40 bg-[#FEF3C7] text-[#92400E]'
      : tone === 'closed'
        ? 'border-[#CBD5E1]/70 bg-[#F1F5F9] text-[#64748B]'
        : tone === 'tentative'
          ? 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]'
          : 'border-[#CBD5E1]/70 bg-[#EEF4FC] text-[#1E334A]';
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-bold tabular-nums ${cls}`}>
      {label}
    </span>
  );
}

function CalendarHeader({
  breadcrumbLabel,
  basisText,
  title,
  description,
  onNavigate,
  children,
}: {
  breadcrumbLabel?: string;
  basisText: string;
  title: string;
  description: string;
  onNavigate: (path: string) => void;
  children?: React.ReactNode;
}) {
  return (
    <header className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8">
      <nav aria-label="현재 위치" className="flex flex-wrap items-center gap-2 text-xs text-[#718096]">
        <InternalLink
          href="/"
          routePath="/"
          onNavigate={onNavigate}
          className="hover:text-[#263B53] hover:underline"
        >
          홈
        </InternalLink>
        <span aria-hidden="true">/</span>
        {breadcrumbLabel ? (
          <>
            <InternalLink
              href="/calendar/"
              routePath="/calendar"
              onNavigate={onNavigate}
              className="hover:text-[#263B53] hover:underline"
            >
              제도 일정 캘린더
            </InternalLink>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#273444]">{breadcrumbLabel}</span>
          </>
        ) : (
          <span className="font-semibold text-[#273444]">제도 일정 캘린더</span>
        )}
      </nav>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#64748B]">
        <span>{basisText}</span>
      </div>

      <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#273444] sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#718096] sm:text-base">{description}</p>

      {children}
    </header>
  );
}

function DisclaimerCard({
  links,
  onNavigate,
}: {
  links: Array<{href: string; routePath: string; label: string; desc?: string}>;
  onNavigate: (path: string) => void;
}) {
  return (
    <section
      aria-labelledby="calendar-disclaimer-heading"
      className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8"
    >
      <h2 id="calendar-disclaimer-heading" className="text-lg font-bold text-[#1E334A] sm:text-xl">
        안내 및 면책
      </h2>
      <div className="space-y-2.5 text-sm leading-relaxed text-[#334155] sm:text-base">
        <p>
          본 페이지는 공개된 기관 공지·보도를 바탕으로 {CALENDAR_VERIFIED_DATE}에 정리한 참고용 정보이며, 최종 기준은 관계 기관 공고를 확인하세요.
        </p>
        <p className="text-xs text-[#64748B] sm:text-sm">확인일 {CALENDAR_VERIFIED_DATE}</p>
      </div>

      <div className="border-t border-[#E2E8F0] pt-5">
        <h3 className="text-sm font-bold text-[#1E334A]">관련 페이지</h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {links.map((item) => (
            <InternalLink
              key={`${item.href}-${item.label}`}
              href={item.href}
              routePath={item.routePath}
              onNavigate={onNavigate}
              className="group flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 transition-colors hover:border-[#3975C6] hover:bg-white"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1E334A] group-hover:text-[#2B63B8]">{item.label}</p>
                {item.desc && <p className="mt-0.5 text-xs text-[#64748B]">{item.desc}</p>}
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-[#CBD5E1] transition-transform group-hover:translate-x-0.5 group-hover:text-[#3975C6]"
                aria-hidden="true"
              />
            </InternalLink>
          ))}
        </div>
      </div>
    </section>
  );
}

function ScheduleCard({
  item,
  today,
  onNavigate,
}: {
  item: CalendarScheduleItem;
  today: string;
  onNavigate: (path: string) => void;
}) {
  const daysLeft = item.deadlineIso ? getDaysLeft(item.deadlineIso, today) : null;
  const isClosed = daysLeft !== null && daysLeft < 0;
  const isUrgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7;

  return (
    <article
      className={`rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-colors sm:p-5 ${
        isClosed ? 'opacity-65' : 'hover:border-[#CBD5E1] hover:bg-white'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {daysLeft !== null ? (
          <StatusBadge
            label={formatDDayLabel(daysLeft)}
            tone={isClosed ? 'closed' : isUrgent ? 'urgent' : 'normal'}
          />
        ) : (
          <StatusBadge label="미확정" tone="tentative" />
        )}
        <span className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-white px-2 py-0.5 text-xs font-medium text-[#475569]">
          {item.category}
        </span>
        {item.status === '미확정' && daysLeft !== null && (
          <StatusBadge label="미확정" tone="tentative" />
        )}
      </div>

      <h3 className="mt-2.5 text-base font-bold leading-snug text-[#1E334A] sm:text-lg">{item.title}</h3>
      <p className="mt-1 text-xs font-semibold text-[#263B53] tabular-nums sm:text-sm">
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5 text-[#2B63B8]" aria-hidden="true" />
          <span>{item.displayDate}</span>
        </span>
        <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
          |
        </span>
        <span className="font-medium text-[#475569]">대상: {item.target}</span>
      </p>
      <p className="mt-2 text-xs leading-relaxed text-[#334155] sm:text-sm">{item.summary}</p>
      <p className="mt-2 text-xs text-[#64748B]">
        확인일 {CALENDAR_VERIFIED_DATE} · 출처: {item.source}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E2E8F0] pt-2.5 text-xs font-semibold sm:text-sm">
        <InternalLink
          href={toTrailingSlash(item.detailPath)}
          routePath={item.detailPath}
          onNavigate={onNavigate}
          className="inline-flex items-center gap-1 text-[#2B63B8] hover:underline"
        >
          <span>자세히 →</span>
        </InternalLink>
        {item.calculatorPath && (
          <InternalLink
            href={toTrailingSlash(item.calculatorPath)}
            routePath={item.calculatorPath}
            onNavigate={onNavigate}
            className="inline-flex items-center gap-1 text-[#1E334A] hover:underline"
          >
            <span>계산기 →</span>
          </InternalLink>
        )}
      </div>
    </article>
  );
}

function CalendarHubPage({onNavigate}: {onNavigate: (path: string) => void}) {
  const today = useTodayKst();
  const [activeCategory, setActiveCategory] = useState<'전체' | CalendarCategory>('전체');

  const dDayItems = useMemo(
    () =>
      CALENDAR_SCHEDULES.filter((item): item is CalendarScheduleItem & {deadlineIso: string} =>
        Boolean(item.deadlineIso)
      ),
    []
  );

  const next7Items = useMemo(
    () =>
      dDayItems
        .filter((item) => {
          const d = getDaysLeft(item.deadlineIso, today);
          return d >= 0 && d <= 7;
        })
        .sort((a, b) => a.deadlineIso.localeCompare(b.deadlineIso)),
    [dDayItems, today]
  );

  const next30Items = useMemo(
    () =>
      dDayItems
        .filter((item) => {
          const d = getDaysLeft(item.deadlineIso, today);
          return d >= 8 && d <= 30;
        })
        .sort((a, b) => a.deadlineIso.localeCompare(b.deadlineIso)),
    [dDayItems, today]
  );

  const filteredItems = useMemo(() => {
    const base =
      activeCategory === '전체'
        ? dDayItems
        : dDayItems.filter((item) => item.category === activeCategory);
    const active = base
      .filter((item) => getDaysLeft(item.deadlineIso, today) >= 0)
      .sort((a, b) => a.deadlineIso.localeCompare(b.deadlineIso));
    const closed = base
      .filter((item) => getDaysLeft(item.deadlineIso, today) < 0)
      .sort((a, b) => b.deadlineIso.localeCompare(a.deadlineIso));
    return [...active, ...closed];
  }, [activeCategory, dDayItems, today]);

  const tentativeItems = useMemo(
    () => CALENDAR_SCHEDULES.filter((item) => item.status === '미확정'),
    []
  );

  return (
    <div className="space-y-8">
      <CalendarHeader
        basisText={`확인일 ${CALENDAR_VERIFIED_DATE} · 출처: 국세청·고용노동부·한국장학재단·금융위원회·위택스`}
        title="2027년 제도 일정 캘린더 — 놓치면 손해 보는 마감일"
        description="2027년 연말정산 간소화·국가장학금·부가세·자동차세 연납 등 놓치면 손해 보는 제도 마감일을 D-day로 정리했습니다. 다음 7일·30일 마감 일정과 월별 일정, 상시 신청 제도를 확인하세요."
        onNavigate={onNavigate}
      >
        <div className="mt-5 rounded-xl border border-[#CBD5E1]/70 bg-[#F4F6F8] p-4 sm:p-5">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            <div className="min-w-0 flex-1 text-xs leading-relaxed text-[#334155] sm:text-sm">
              <p className="font-bold text-[#273444]">D-day 계산 기준</p>
              <p className="mt-1">D-day는 접속한 오늘 날짜 기준으로 자동 계산됩니다.</p>
              <p className="mt-1 text-xs text-[#64748B]">
                기준일 표시: {today} (KST) · 프리렌더 기준 {CALENDAR_BASE_DATE} · 확인일 {CALENDAR_VERIFIED_DATE}
              </p>
            </div>
          </div>
        </div>
      </CalendarHeader>

      {/* ② 다음 7일 안에 마감 */}
      <section
        aria-labelledby="calendar-next-7"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <h2 id="calendar-next-7" className="text-lg font-bold text-[#1E334A] sm:text-xl">
            다음 7일 안에 마감
          </h2>
          <span className="text-xs text-[#64748B] tabular-nums">{next7Items.length}건</span>
        </div>

        {next7Items.length === 0 ? (
          <p className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-5 text-sm text-[#475569]">
            다음 7일 안에 마감하는 일정이 없습니다.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {next7Items.map((item) => (
              <ScheduleCard key={item.id} item={item} today={today} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </section>

      {/* ③ 다음 30일 안에 마감 */}
      <section
        aria-labelledby="calendar-next-30"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <h2 id="calendar-next-30" className="text-lg font-bold text-[#1E334A] sm:text-xl">
            다음 30일 안에 마감
          </h2>
          <span className="text-xs text-[#64748B] tabular-nums">{next30Items.length}건</span>
        </div>

        {next30Items.length === 0 ? (
          <p className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-5 text-sm text-[#475569]">
            다음 8~30일 안에 마감하는 일정이 없습니다.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {next30Items.map((item) => (
              <ScheduleCard key={item.id} item={item} today={today} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </section>

      {/* ④ 전체 일정 + 카테고리 필터 */}
      <section
        aria-labelledby="calendar-all-heading"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <h2 id="calendar-all-heading" className="text-lg font-bold text-[#1E334A] sm:text-xl">
            전체 일정
          </h2>
          <span className="text-xs text-[#64748B] tabular-nums">{filteredItems.length}건</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="일정 카테고리 필터">
          {(['전체', ...CALENDAR_CATEGORIES] as const).map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  isSelected
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#3975C6] hover:text-[#2B63B8]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredItems.map((item) => (
            <ScheduleCard key={item.id} item={item} today={today} onNavigate={onNavigate} />
          ))}
        </div>
      </section>

      {/* ⑤ 미확정 일정 */}
      <section
        aria-labelledby="calendar-tentative-heading"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <h2 id="calendar-tentative-heading" className="text-lg font-bold text-[#1E334A] sm:text-xl">
            미확정 일정
          </h2>
          <span className="text-xs text-[#64748B] tabular-nums">{tentativeItems.length}건</span>
        </div>
        <p className="mt-3 text-xs text-[#64748B] sm:text-sm">
          공고 날짜가 아직 확정되지 않았거나 연휴 이월 가능성이 있는 일정입니다.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {tentativeItems.map((item) => (
            <ScheduleCard key={item.id} item={item} today={today} onNavigate={onNavigate} />
          ))}
        </div>
      </section>

      {/* ⑥ 월별 미리보기 */}
      <section
        aria-labelledby="calendar-monthly-preview"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <h2 id="calendar-monthly-preview" className="text-lg font-bold text-[#1E334A] sm:text-xl">
            월별 미리보기
          </h2>
          <InternalLink
            href="/calendar/2027/"
            routePath="/calendar/2027"
            onNavigate={onNavigate}
            className="text-xs font-semibold text-[#2B63B8] hover:underline sm:text-sm"
          >
            2027년 연간 일정표 전체 보기 →
          </InternalLink>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({length: 12}, (_, idx) => idx + 1).map((month) => {
            const monthItems = CALENDAR_SCHEDULES.filter((item) => item.months.includes(month));
            return (
              <div key={month} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-sm font-bold text-[#1E334A] tabular-nums">{month}월</p>
                {monthItems.length === 0 ? (
                  <p className="mt-2 text-xs text-[#64748B]">문서 기준 확정 일정 없음</p>
                ) : (
                  <ul className="mt-2 space-y-1.5 text-xs text-[#334155]">
                    {monthItems.map((item) => (
                      <li key={`${month}-${item.id}`} className="leading-snug">
                        <span className="font-semibold text-[#263B53]">{item.displayDate}</span> · {item.title}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ⑦ 상시 신청 제도 */}
      <section
        aria-labelledby="calendar-always-on"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <h2 id="calendar-always-on" className="text-lg font-bold text-[#1E334A] sm:text-xl">
            상시 신청 제도
          </h2>
          <span className="text-xs text-[#64748B]">확인일 {CALENDAR_VERIFIED_DATE}</span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ALWAYS_ON_PROGRAMS.map((prog) => (
            <div key={prog.title} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#2B63B8]" aria-hidden="true" />
                <p className="text-sm font-bold text-[#1E334A]">{prog.title}</p>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569] sm:text-sm">{prog.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ⑧ 일정 상세 페이지 */}
      <section
        aria-labelledby="calendar-detail-links"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="border-b border-[#E2E8F0] pb-3.5">
          <h2 id="calendar-detail-links" className="text-lg font-bold text-[#1E334A] sm:text-xl">
            일정 상세 페이지
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {DETAIL_PAGE_LINKS.map((link) => (
            <InternalLink
              key={link.href}
              href={link.href}
              routePath={link.routePath}
              onNavigate={onNavigate}
              className="group flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 transition-colors hover:border-[#3975C6] hover:bg-white"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1E334A] group-hover:text-[#2B63B8]">{link.label}</p>
                <p className="mt-0.5 text-xs text-[#64748B]">{link.desc}</p>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-[#CBD5E1] transition-transform group-hover:translate-x-0.5 group-hover:text-[#3975C6]"
                aria-hidden="true"
              />
            </InternalLink>
          ))}
        </div>
      </section>

      <DisclaimerCard
        onNavigate={onNavigate}
        links={[
          {href: '/calendar/2027/', routePath: '/calendar/2027', label: '2027년 제도 일정표'},
          {href: '/letter/', routePath: '/letter', label: '인포킷 레터 — 2027년 제도·법령 변경 사항'},
          {href: '/salary-after-tax/', routePath: '/salary-after-tax', label: '세전·세후 급여 계산기'},
          {href: '/vat-calculator/', routePath: '/vat-calculator', label: '부가가치세 계산기'},
        ]}
      />
    </div>
  );
}

function CalendarYear2027Page({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <div className="space-y-8">
      <CalendarHeader
        breadcrumbLabel="2027년 제도 일정표"
        basisText={`확인일 ${CALENDAR_VERIFIED_DATE} · 출처: 부가가치세법·소득세법·지방세법·종합부동산세법·국세청·한국장학재단`}
        title="2027년 제도 일정표 — 법정 세금·기관 공고 일정"
        description="2027년 1~12월 부가세·종합소득세·재산세·자동차세·종합부동산세 등 법정 세금 일정과 연말정산·국가장학금·근로장려금·청년미래적금 기관 공고 일정을 한 표로 정리했습니다. 기한 이월과 미확정 일정을 표시했습니다."
        onNavigate={onNavigate}
      >
        <div className="mt-5 rounded-xl border border-[#CBD5E1]/70 bg-[#F4F6F8] p-4 sm:p-5">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#273444]">2027년 기한이 밀리는 세금</p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#334155] sm:text-sm">
                <li>• 자동차세 1월 연납: 1월 31일(일) → 2월 1일(월)로 이월</li>
                <li>• 근로장려금 하반기분(9월분): 추석 연휴(9월 15일)와 겹쳐 9월 17일까지 이월 가능(미확정)</li>
                <li>• 재산세 1기: 7월 16일~8월 2일 기간으로 안내</li>
              </ul>
            </div>
          </div>
        </div>
      </CalendarHeader>

      <section
        aria-labelledby="annual-table-heading"
        className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <h2 id="annual-table-heading" className="text-lg font-bold text-[#1E334A] sm:text-xl">
            1~12월 월별 일정
          </h2>
          <span className="text-xs text-[#64748B]">확인일 {CALENDAR_VERIFIED_DATE}</span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {Array.from({length: 12}, (_, idx) => idx + 1).map((month) => {
            const items = CALENDAR_SCHEDULES.filter((item) => item.months.includes(month));
            const extra = ANNUAL_EXTRA_ROWS[month];
            return (
              <div key={month} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5">
                <h3 className="text-base font-bold text-[#1E334A] tabular-nums">{month}월</h3>
                {items.length === 0 && !extra ? (
                  <p className="mt-2 text-xs text-[#64748B] sm:text-sm">문서 기준 확정 일정 없음</p>
                ) : (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[620px] border-collapse text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[#CBD5E1] bg-white text-xs font-bold text-[#273444]">
                          <th scope="col" className="px-3 py-2">날짜</th>
                          <th scope="col" className="px-3 py-2">일정</th>
                          <th scope="col" className="px-3 py-2">대상</th>
                          <th scope="col" className="px-3 py-2">출처</th>
                          <th scope="col" className="px-3 py-2">링크</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0] bg-white">
                        {items.map((item) => (
                          <tr key={`${month}-${item.id}`} className="text-[#334155]">
                            <td className="px-3 py-2.5 font-semibold text-[#263B53] tabular-nums whitespace-nowrap">
                              {item.displayDate}
                            </td>
                            <td className="px-3 py-2.5">
                              <span className="font-semibold text-[#1E334A]">{item.title}</span>
                              {item.status === '미확정' && (
                                <span className="ml-2 inline-block">
                                  <StatusBadge label="미확정" tone="tentative" />
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 whitespace-nowrap">{item.target}</td>
                            <td className="px-3 py-2.5 text-xs text-[#64748B]">{item.source}</td>
                            <td className="px-3 py-2.5 whitespace-nowrap">
                              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                                <InternalLink
                                  href={toTrailingSlash(item.detailPath)}
                                  routePath={item.detailPath}
                                  onNavigate={onNavigate}
                                  className="text-[#2B63B8] hover:underline"
                                >
                                  상세
                                </InternalLink>
                                {item.calculatorPath && (
                                  <InternalLink
                                    href={toTrailingSlash(item.calculatorPath)}
                                    routePath={item.calculatorPath}
                                    onNavigate={onNavigate}
                                    className="text-[#1E334A] hover:underline"
                                  >
                                    계산기
                                  </InternalLink>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                        {extra && (
                          <tr className="bg-[#F8FAFC] text-[#334155]">
                            <td className="px-3 py-2.5 text-xs font-semibold text-[#475569]">
                              {extra.displayDate}
                            </td>
                            <td className="px-3 py-2.5">
                              <span className="font-semibold text-[#1E334A]">{extra.title}</span>
                              <span className="ml-2 inline-block">
                                <StatusBadge label="미확정" tone="tentative" />
                              </span>
                            </td>
                            <td className="px-3 py-2.5 whitespace-nowrap">{extra.target}</td>
                            <td className="px-3 py-2.5 text-xs text-[#64748B]">{extra.source}</td>
                            <td className="px-3 py-2.5 text-xs text-[#64748B]">-</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <p className="border-t border-[#E2E8F0] pt-4 text-xs leading-relaxed text-[#475569] sm:text-sm">
          확인일 {CALENDAR_VERIFIED_DATE} · 기한 이월은 국세기본법 §5·지방세기본법 §24에 따르며, 문서에 근거가 있는 항목만 표시했습니다.
        </p>
      </section>

      <DisclaimerCard
        onNavigate={onNavigate}
        links={[
          {href: '/calendar/', routePath: '/calendar', label: '제도 일정 캘린더 허브'},
          ...DETAIL_PAGE_LINKS.filter((l) => l.routePath !== '/calendar/2027' && l.routePath !== '/letter'),
        ]}
      />
    </div>
  );
}

function YearEndTaxPage({onNavigate}: {onNavigate: (path: string) => void}) {
  const rows = [
    {date: '2026-12-31', task: '2026년 귀속 공제 요건·연금계좌 납입 마감(이미 지남)', who: '근로자', past: true},
    {date: '2027-01-14', task: '회사 명단 등록 마감', who: '회사(원천징수 의무자)', past: false},
    {date: '2027-01-15', task: '연말정산 간소화 서비스 개통 — 조회 자료 46종, 국민성장펀드 자료 추가', who: '근로자', past: false},
    {date: '2027-01-15~17', task: '의료비 신고센터 — 간소화에서 조회되지 않는 의료비 신고', who: '근로자', past: false},
    {date: '2027-01-19', task: '일괄제공 동의 마감', who: '근로자', past: false},
    {date: '2027-03-10', task: '지급명세서 제출', who: '회사', past: false},
    {date: '2027-04-09', task: '환급 법정 기한', who: '회사', past: false},
  ];

  return (
    <div className="space-y-8">
      <CalendarHeader
        breadcrumbLabel="연말정산 간소화·일괄제공 일정"
        basisText={`확인일 ${CALENDAR_VERIFIED_DATE} · 출처: 국세청 보도참고 2026-12-16·2026-12-02`}
        title="2027년 연말정산 간소화·일괄제공 일정"
        description="2027년 연말정산 간소화·일괄제공 일정을 회사와 근로자 기준으로 정리했습니다."
        onNavigate={onNavigate}
      />

      <section
        aria-labelledby="year-end-tax-table"
        className="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <h2 id="year-end-tax-table" className="text-lg font-bold text-[#1E334A] sm:text-xl">
            주요 일정표
          </h2>
          <span className="text-xs text-[#64748B]">확인일 {CALENDAR_VERIFIED_DATE}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F4F6F8] text-xs font-bold text-[#273444]">
                <th scope="col" className="px-4 py-3">날짜</th>
                <th scope="col" className="px-4 py-3">할 일</th>
                <th scope="col" className="px-4 py-3">누가</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {rows.map((row) => (
                <tr key={row.date} className={row.past ? 'bg-[#F8FAFC] text-[#64748B] opacity-75' : 'text-[#334155]'}>
                  <td className="px-4 py-3 font-semibold tabular-nums whitespace-nowrap">
                    {row.date}
                    {row.past && (
                      <span className="ml-2">
                        <StatusBadge label="마감" tone="closed" />
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">{row.task}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{row.who}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-[#CBD5E1]/70 bg-[#EEF4FC]/60 p-4 sm:p-5">
          <p className="text-sm font-bold text-[#1E334A]">자주 헷갈리는 날짜</p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
            1월 19일은 회사에 내는 마감이 아니라, 회사가 자료를 일괄제공할 때 근로자가 동의를 마쳐야 하는 날짜입니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <span className="text-xs font-semibold text-[#64748B] sm:text-sm">공식 바로가기</span>
          <ExternalOfficialLink href="https://www.hometax.go.kr" label="홈택스" />
          <ExternalOfficialLink href="https://www.nts.go.kr" label="국세청" />
        </div>
      </section>

      <DisclaimerCard
        onNavigate={onNavigate}
        links={[
          {href: '/social-insurance/', routePath: '/social-insurance', label: '4대보험 계산기'},
          {href: '/salary-after-tax/', routePath: '/salary-after-tax', label: '세전·세후 급여 계산기'},
          {
            href: '/letter/#year-end-tax-2027',
            routePath: '/letter',
            label: '인포킷 레터 — 연말정산 간소화 항목',
          },
          {href: '/calendar/2027/', routePath: '/calendar/2027', label: '2027년 제도 일정표'},
          {href: '/calendar/', routePath: '/calendar', label: '제도 일정 캘린더'},
        ]}
      />
    </div>
  );
}

function AutoTaxJanuaryPage({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <div className="space-y-8">
      <CalendarHeader
        breadcrumbLabel="자동차세 1월 연납"
        basisText={`확인일 ${CALENDAR_VERIFIED_DATE} · 출처: 지방세법(자동차세)·지방세기본법 §24·위택스`}
        title="2027년 자동차세 1월 연납 — 1월 16일~2월 1일, 약 4.6% 할인"
        description="2027년 자동차세 1월 연납 기간은 1월 16일부터 2월 1일까지입니다(1월 31일 일요일 이월). 약 4.6%(공제율 5%) 할인과 3·6·9월 연납 할인 축소 안내, 자동차세 계산기 링크를 확인하세요."
        onNavigate={onNavigate}
      />

      <section
        aria-labelledby="auto-tax-summary"
        className="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <h2 id="auto-tax-summary" className="border-b border-[#E2E8F0] pb-3.5 text-lg font-bold text-[#1E334A] sm:text-xl">
          핵심 일정 및 할인 안내
        </h2>
        <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#334155] sm:p-5">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-28 shrink-0 font-bold text-[#273444]">연납 기간</dt>
            <dd>2027-01-16 ~ 2027-02-01 (법정 마감 1월 31일이 일요일이어서 2월 1일 월요일로 이월)</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-28 shrink-0 font-bold text-[#273444]">할인</dt>
            <dd>약 4.6% (공제율 5%)</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-28 shrink-0 font-bold text-[#273444]">대상</dt>
            <dd>자동차 소유자</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-28 shrink-0 font-bold text-[#273444]">근거</dt>
            <dd>지방세법(자동차세), 기한 이월은 지방세기본법 §24</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-28 shrink-0 font-bold text-[#273444]">확인일</dt>
            <dd>{CALENDAR_VERIFIED_DATE}</dd>
          </div>
        </dl>

        <p className="text-sm leading-relaxed text-[#334155]">
          3·6·9월 연납은 할인 폭이 축소됩니다(문서 기준). 세부 감면·환급은 관할 지자체·위택스에서 확인하세요.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <InternalLink
            href="/car-tax/"
            routePath="/car-tax"
            onNavigate={onNavigate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#263B53] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1D2E42]"
          >
            <span>자동차세 계산기로 바로 가기</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </InternalLink>
          <ExternalOfficialLink href="https://www.wetax.go.kr" label="위택스" />
        </div>
      </section>

      <DisclaimerCard
        onNavigate={onNavigate}
        links={[
          {href: '/calendar/2027/', routePath: '/calendar/2027', label: '2027년 제도 일정표'},
          {href: '/calendar/', routePath: '/calendar', label: '제도 일정 캘린더'},
        ]}
      />
    </div>
  );
}

function VatJanuaryPage({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <div className="space-y-8">
      <CalendarHeader
        breadcrumbLabel="1월 부가세 신고"
        basisText={`확인일 ${CALENDAR_VERIFIED_DATE} · 출처: 부가가치세법 §48·§49`}
        title="2027년 1월 부가세 신고 — 2026년 2기 확정, 1월 1일~25일"
        description="2026년 2기 확정 부가세 신고·납부 기간은 2027년 1월 1일부터 1월 25일까지입니다. 개인 일반과세자 대상과 부가세 계산기, 공식 신고 경로를 안내합니다."
        onNavigate={onNavigate}
      />

      <section
        aria-labelledby="vat-summary"
        className="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <h2 id="vat-summary" className="border-b border-[#E2E8F0] pb-3.5 text-lg font-bold text-[#1E334A] sm:text-xl">
          핵심 일정 안내
        </h2>
        <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#334155] sm:p-5">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-28 shrink-0 font-bold text-[#273444]">신고·납부 기간</dt>
            <dd>2027-01-01 ~ 2027-01-25</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-28 shrink-0 font-bold text-[#273444]">과세 기간</dt>
            <dd>2026년 2기 확정</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-28 shrink-0 font-bold text-[#273444]">대상</dt>
            <dd>개인 일반과세자</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-28 shrink-0 font-bold text-[#273444]">근거</dt>
            <dd>부가가치세법 §48·§49</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-28 shrink-0 font-bold text-[#273444]">확인일</dt>
            <dd>{CALENDAR_VERIFIED_DATE}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-3">
          <InternalLink
            href="/vat-calculator/"
            routePath="/vat-calculator"
            onNavigate={onNavigate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#263B53] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1D2E42]"
          >
            <span>부가가치세 계산기</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </InternalLink>
          <ExternalOfficialLink href="https://www.hometax.go.kr" label="홈택스" />
        </div>
      </section>

      <DisclaimerCard
        onNavigate={onNavigate}
        links={[
          {href: '/income-tax/', routePath: '/income-tax', label: '종합소득세 예상 계산기'},
          {href: '/calendar/2027/', routePath: '/calendar/2027', label: '2027년 제도 일정표'},
          {href: '/calendar/', routePath: '/calendar', label: '제도 일정 캘린더'},
        ]}
      />
    </div>
  );
}

function NationalScholarshipPage({onNavigate}: {onNavigate: (path: string) => void}) {
  const today = useTodayKst();
  const applyDaysLeft = getDaysLeft('2027-01-07', today);

  return (
    <div className="space-y-8">
      <CalendarHeader
        breadcrumbLabel="국가장학금 1학기 1차"
        basisText={`확인일 ${CALENDAR_VERIFIED_DATE} · 출처: 한국장학재단 공지 2026-11-20`}
        title="2027년 1학기 국가장학금 1차 — 1월 7일 18시 신청 마감"
        description="2027년 1학기 국가장학금 1차 신청은 2026년 11월 24일 09시부터 2027년 1월 7일 18시까지입니다. 서류·가구원 동의는 1월 14일 18시까지이며 2차 일정은 추후 공지입니다."
        onNavigate={onNavigate}
      >
        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-[#CBD5E1]/70 bg-[#F4F6F8] p-4 text-xs text-[#334155] sm:text-sm">
          <StatusBadge
            label={formatDDayLabel(applyDaysLeft)}
            tone={applyDaysLeft < 0 ? 'closed' : applyDaysLeft <= 7 ? 'urgent' : 'normal'}
          />
          <span>2027-01-02 기준 신청이 이미 진행 중입니다 (2026-11-24 09시 시작).</span>
        </div>
      </CalendarHeader>

      <section
        aria-labelledby="scholarship-summary"
        className="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <h2 id="scholarship-summary" className="border-b border-[#E2E8F0] pb-3.5 text-lg font-bold text-[#1E334A] sm:text-xl">
          일정 및 제출 안내
        </h2>
        <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#334155] sm:p-5">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-32 shrink-0 font-bold text-[#273444]">신청 기간</dt>
            <dd>2026-11-24 09시 ~ 2027-01-07 18시</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-32 shrink-0 font-bold text-[#273444]">서류·가구원 동의</dt>
            <dd>2027-01-14 18시까지</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-32 shrink-0 font-bold text-[#273444]">2차 일정</dt>
            <dd className="flex flex-wrap items-center gap-2">
              <span>추후 공지</span>
              <StatusBadge label="미확정" tone="tentative" />
            </dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-32 shrink-0 font-bold text-[#273444]">대상</dt>
            <dd>대학생·신입생</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-32 shrink-0 font-bold text-[#273444]">출처</dt>
            <dd>한국장학재단 공지 2026-11-20</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-32 shrink-0 font-bold text-[#273444]">확인일</dt>
            <dd>{CALENDAR_VERIFIED_DATE}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-3">
          <ExternalOfficialLink href="https://www.kosaf.go.kr" label="한국장학재단" />
          <span className="text-xs text-[#64748B] sm:text-sm">관련 계산기 준비 중</span>
        </div>
      </section>

      <DisclaimerCard
        onNavigate={onNavigate}
        links={[
          {href: '/calendar/2027/', routePath: '/calendar/2027', label: '2027년 제도 일정표'},
          {href: '/calendar/', routePath: '/calendar', label: '제도 일정 캘린더'},
          {href: '/letter/', routePath: '/letter', label: '인포킷 레터'},
        ]}
      />
    </div>
  );
}

function YouthFutureSavingsPage({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <div className="space-y-8">
      <CalendarHeader
        breadcrumbLabel="청년미래적금 3차 모집"
        basisText={`확인일 ${CALENDAR_VERIFIED_DATE} · 출처: 금융위원회 보도자료(3차 2027년 1분기 예정)`}
        title="청년미래적금 3차 모집 — 2027년 1분기 예정 (날짜 미공고)"
        description="청년미래적금 3차 모집은 2027년 1분기 예정으로 정확한 날짜는 아직 공고되지 않았습니다. 직전 2차 모집(2026년 10월 7일~16일) 흐름과 확인 방법을 안내합니다."
        onNavigate={onNavigate}
      >
        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] p-4 text-xs text-[#334155] sm:text-sm">
          <StatusBadge label="미확정" tone="tentative" />
          <span>
            청년미래적금 3차 모집은 2027년 1분기 예정으로 공고되었으나, 정확한 모집 날짜는 2027-01-02 기준 아직 공고되지 않았습니다.
          </span>
        </div>
      </CalendarHeader>

      <section
        aria-labelledby="youth-savings-summary"
        className="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <h2 id="youth-savings-summary" className="border-b border-[#E2E8F0] pb-3.5 text-lg font-bold text-[#1E334A] sm:text-xl">
          모집 현황 안내
        </h2>
        <dl className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#334155] sm:p-5">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-32 shrink-0 font-bold text-[#273444]">3차 모집 일정</dt>
            <dd className="flex flex-wrap items-center gap-2">
              <span>2027년 1분기 예정 (날짜 미공고)</span>
              <StatusBadge label="미확정" tone="tentative" />
            </dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-32 shrink-0 font-bold text-[#273444]">직전 2차 모집</dt>
            <dd>2026-10-07 ~ 2026-10-16 (흐름 참고)</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-32 shrink-0 font-bold text-[#273444]">출처</dt>
            <dd>금융위원회 보도자료(3차 2027년 1분기 예정)</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
            <dt className="w-32 shrink-0 font-bold text-[#273444]">확인일</dt>
            <dd>{CALENDAR_VERIFIED_DATE}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-3">
          <ExternalOfficialLink href="https://www.fsc.go.kr" label="금융위원회" />
          <span className="text-xs text-[#64748B] sm:text-sm">관련 계산기 준비 중</span>
        </div>
      </section>

      <DisclaimerCard
        onNavigate={onNavigate}
        links={[
          {href: '/calendar/2027/', routePath: '/calendar/2027', label: '2027년 제도 일정표'},
          {href: '/calendar/', routePath: '/calendar', label: '제도 일정 캘린더'},
        ]}
      />
    </div>
  );
}

export function CalendarPage({page, onNavigate}: {page: CalendarPageId; onNavigate: (path: string) => void}) {
  switch (page) {
    case 'hub':
      return <CalendarHubPage onNavigate={onNavigate} />;
    case 'year-2027':
      return <CalendarYear2027Page onNavigate={onNavigate} />;
    case 'year-end-tax':
      return <YearEndTaxPage onNavigate={onNavigate} />;
    case 'auto-tax-january':
      return <AutoTaxJanuaryPage onNavigate={onNavigate} />;
    case 'vat-january':
      return <VatJanuaryPage onNavigate={onNavigate} />;
    case 'national-scholarship-2027-1':
      return <NationalScholarshipPage onNavigate={onNavigate} />;
    case 'youth-future-savings-3':
      return <YouthFutureSavingsPage onNavigate={onNavigate} />;
  }
}
