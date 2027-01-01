import {ArrowRight, Calculator, Info} from 'lucide-react';
import {formatNumber, formatWon} from '../utils/formatters';
import {calculateSalaryAfterTax} from '../utils/taxInsuranceCalculations';

interface MonthlySalaryTablePageProps {
  onNavigate: (path: string) => void;
}

interface MonthlySalaryTableRow {
  monthlyMan: number;
  monthlyNet: number;
  annualNet: number;
}

const MONTHLY_SALARY_TABLE_ROWS: MonthlySalaryTableRow[] = (() => {
  const rows: MonthlySalaryTableRow[] = [];
  for (let monthlyMan = 200; monthlyMan <= 1000; monthlyMan += 10) {
    const computed = calculateSalaryAfterTax({
      direction: 'pre_to_post',
      payType: 'monthly',
      amount: monthlyMan * 10_000,
      dependentsCount: 1,
      childrenUnder20Count: 0,
      nonTaxableMonthly: 200_000,
      yearPeriod: '2026_H2',
      withholdingRatio: 100,
      annualDivisorMode: '12',
    });
    rows.push({
      monthlyMan,
      monthlyNet: computed.monthlyNet,
      annualNet: computed.annualNet,
    });
  }
  return rows;
})();

const RELATED_LINKS = [
  {
    path: '/salary-table/',
    label: '연봉별 월 실수령액 표',
    desc: '연봉 2,400만 원~1억 2,000만 원 (100만 원 단위 · 공제 합계)',
  },
  {
    path: '/salary-after-tax/',
    label: '세전·세후 급여 계산기',
    desc: '부양가족·비과세·퇴직금 포함(÷13)·원천징수 비율 직접 계산',
  },
  {
    path: '/minimum-wage/',
    label: '2027년 최저임금 계산기',
    desc: '시급·월급 환산 및 최저임금 충족 여부 확인',
  },
  {
    path: '/social-insurance/',
    label: '4대보험 계산기',
    desc: '국민연금·건강보험·장기요양·고용보험 항목별 산출',
  },
] as const;

export function MonthlySalaryTablePage({onNavigate}: MonthlySalaryTablePageProps) {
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
          <a
            href="/category/salary-labor/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/category/salary-labor');
            }}
            className="hover:text-[#263B53] hover:underline"
          >
            급여·노동
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#273444]">월급별 실수령액 표</span>
        </nav>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#273444] sm:text-4xl">
          월급별 실수령액 표 (2026년 기준)
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#718096] sm:text-base">
          세전 월급 200만 원부터 1,000만 원까지 10만 원 단위로 월 실수령액과 연간 실수령액(월 실수령액 × 12)을 한눈에 비교할 수 있는 월급별 실수령액 표입니다. 인포킷 세전·세후 급여 계산기와 동일한 계산 함수와 기존 2026년 하반기 요율을 그대로 적용했습니다.
        </p>

        {/* 계산 조건 명시 */}
        <div className="mt-5 rounded-xl border border-[#CBD5E1]/70 bg-[#F4F6F8] p-4 sm:p-5">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#273444]">표 계산 기준</p>
              <ul className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-[#334155] sm:grid-cols-2 sm:text-sm">
                <li>• 본인 1명 (부양가족 없음, 8~20세 자녀 0명)</li>
                <li>• 월 비과세 식대 20만 원 포함</li>
                <li>• 퇴직금 별도</li>
                <li>• 원천징수 100% (2026년 하반기 기준)</li>
              </ul>
              <p className="mt-3 border-t border-[#E2E8F0] pt-2.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
                실제 급여 조건이 다르다면{' '}
                <a
                  href="/salary-after-tax/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/salary-after-tax');
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#2B63B8] hover:underline"
                >
                  <span>세전·세후 급여 계산기</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                에서 본인 조건에 맞게 직접 계산해 보세요.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* 월급별 실수령액 표 */}
      <section
        aria-labelledby="monthly-salary-table-heading"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <h2 id="monthly-salary-table-heading" className="text-lg font-bold text-[#1E334A] sm:text-xl">
            세전 월급 200만 원 ~ 1,000만 원 실수령액 표
          </h2>
          <span className="text-xs text-[#64748B] tabular-nums">
            총 {MONTHLY_SALARY_TABLE_ROWS.length}개 구간 · 10만 원 단위
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[460px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F4F6F8] text-xs font-bold text-[#273444]">
                <th scope="col" className="px-4 py-3">
                  세전 월급
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  월 실수령액
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  연간 실수령액 (월 실수령액 × 12)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {MONTHLY_SALARY_TABLE_ROWS.map((row) => {
                const isMilestone = row.monthlyMan % 100 === 0;
                return (
                  <tr
                    key={row.monthlyMan}
                    className={
                      isMilestone
                        ? 'bg-[#EEF4FC]/50 font-semibold text-[#1E334A]'
                        : 'text-[#334155] hover:bg-[#F8FAFC]'
                    }
                  >
                    <td className="px-4 py-2.5 tabular-nums whitespace-nowrap">
                      {formatNumber(row.monthlyMan)}만 원
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-[#263B53] tabular-nums whitespace-nowrap">
                      {formatWon(row.monthlyNet)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-[#64748B] tabular-nums whitespace-nowrap">
                      {formatWon(row.annualNet)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 해설·면책·관련 링크 */}
      <section
        aria-labelledby="monthly-salary-table-notes-heading"
        className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8"
      >
        <h2 id="monthly-salary-table-notes-heading" className="text-lg font-bold text-[#1E334A] sm:text-xl">
          월급별 실수령액 표 볼 때 꼭 확인할 사항
        </h2>
        <div className="space-y-3.5 text-sm leading-relaxed text-[#334155] sm:text-base">
          <p>
            <strong>비과세 식대 20만 원 포함 기준입니다.</strong> 본 표는 매월 20만 원의 비과세 식대가 월급 안에 포함되어 있다고 가정해 과세 대상 급여에서 20만 원을 제외한 뒤 4대보험료와 소득세를 계산했습니다. 식대가 별도 지급되거나 비과세 수당이 없는 계약이라면 과세 기준 금액이 커져 표보다 월 실수령액이 줄어들 수 있습니다.
          </p>
          <p>
            <strong>부양가족과 자녀 수에 따라 소득세가 달라집니다.</strong> 이 표는 본인 1명(부양가족 없음) 기준입니다. 배우자·부모님 등 공제 대상 부양가족이나 8~20세 자녀가 있으면 근로소득 간이세액표 구간과 자녀 세액공제가 적용되어 매월 원천징수되는 소득세·지방소득세가 낮아집니다.
          </p>
          <p>
            <strong>연간 실수령액은 월 실수령액 × 12 기준입니다.</strong> 상여금, 성과급, 연말정산 환급·추가 납부액은 포함되지 않은 단순 월 환산액이며, 퇴직금 별도 계약을 기준으로 합니다. 연봉 단위 비교가 필요하면{' '}
            <a
              href="/salary-table/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/salary-table');
              }}
              className="font-semibold text-[#2B63B8] hover:underline"
            >
              연봉별 월 실수령액 표
            </a>
            도 함께 참고하세요.
          </p>
          <p>
            <strong>면책 안내 및 최종 업데이트:</strong> 본 표는 일반적인 급여 공제 기준을 바탕으로 산출한 참고용 자료이며 세무·노무 자문을 대신하지 않습니다. 원천징수 비율(80%·100%·120%), 추가 비과세 항목, 개인별 공제 요건에 따라 실제 수령액은 달라질 수 있습니다. 정확한 계산은{' '}
            <a
              href="/salary-after-tax/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/salary-after-tax');
              }}
              className="font-semibold text-[#2B63B8] hover:underline"
            >
              세전·세후 급여 계산기
            </a>
            를 이용해 주세요. (기준: 2026년 하반기 요율 · 최종 업데이트: 2027-01-01)
          </p>
        </div>

        {/* 관련 내부 링크 */}
        <div className="border-t border-[#E2E8F0] pt-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#1E334A]">
            <Calculator className="h-4 w-4 text-[#2B63B8]" aria-hidden="true" />
            <span>함께 보면 좋은 급여·세금 도구</span>
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {RELATED_LINKS.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.path);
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
          <p className="mt-3 text-xs text-[#64748B]">
            급여·수당의 법정 기준은{' '}
            <a
              href="/guide/salary/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/guide/salary');
              }}
              className="font-semibold text-[#2B63B8] hover:underline"
            >
              급여·노동 가이드
            </a>
            에서 확인할 수 있습니다.
          </p>
        </div>
      </section>
    </div>
  );
}
