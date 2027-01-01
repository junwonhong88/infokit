import {ArrowRight, Calculator, Info} from 'lucide-react';
import {formatNumber, formatWon} from '../utils/formatters';
import {calculateSalaryAfterTax} from '../utils/taxInsuranceCalculations';

interface SalaryTablePageProps {
  onNavigate: (path: string) => void;
}

interface SalaryTableRow {
  annualMan: number;
  monthlyNet: number;
  totalDeductions: number;
}

const SALARY_TABLE_ROWS: SalaryTableRow[] = (() => {
  const rows: SalaryTableRow[] = [];
  for (let annualMan = 2400; annualMan <= 12000; annualMan += 100) {
    const computed = calculateSalaryAfterTax({
      direction: 'pre_to_post',
      payType: 'annual',
      amount: annualMan * 10_000,
      dependentsCount: 1,
      childrenUnder20Count: 0,
      nonTaxableMonthly: 200_000,
      yearPeriod: '2027_H1',
      withholdingRatio: 100,
      annualDivisorMode: '12',
    });
    rows.push({
      annualMan,
      monthlyNet: computed.monthlyNet,
      totalDeductions: computed.totalDeductions,
    });
  }
  return rows;
})();

const RELATED_LINKS = [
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
  {
    path: '/guide/salary/',
    label: '급여·노동 가이드',
    desc: '최저임금·주휴수당·통상임금·퇴직금 핵심 기준 정리',
  },
] as const;

export function SalaryTablePage({onNavigate}: SalaryTablePageProps) {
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
          <span className="font-semibold text-[#273444]">연봉별 월 실수령액 표</span>
        </nav>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#273444] sm:text-4xl">
          연봉별 월 실수령액 표 (2027년 기준)
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#718096] sm:text-base">
          연봉 2,400만 원부터 1억 2,000만 원까지 100만 원 단위로 월 실수령액과 월 공제 합계(4대보험+세금)를 한눈에 비교할 수 있는 참고표입니다. 인포킷 세전·세후 급여 계산기와 동일한 계산 엔진과 2027년 상반기 요율을 그대로 적용했습니다.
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
                <li>• 퇴직금 별도 (연봉 ÷ 12)</li>
                <li>• 소득세 원천징수 100% (2027년 상반기 기준)</li>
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

      {/* 연봉별 월 실수령액 표 */}
      <section
        aria-labelledby="salary-table-heading"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <h2 id="salary-table-heading" className="text-lg font-bold text-[#1E334A] sm:text-xl">
            연봉 2,400만 원 ~ 1억 2,000만 원 실수령액 표
          </h2>
          <span className="text-xs text-[#64748B] tabular-nums">
            총 {SALARY_TABLE_ROWS.length}개 구간 · 100만 원 단위
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[460px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F4F6F8] text-xs font-bold text-[#273444]">
                <th scope="col" className="px-4 py-3">
                  연봉(만 원)
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  월 실수령액
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  월 공제 합계 (4대보험+세금)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {SALARY_TABLE_ROWS.map((row) => {
                const isMilestone = row.annualMan % 1000 === 0;
                return (
                  <tr
                    key={row.annualMan}
                    className={
                      isMilestone
                        ? 'bg-[#EEF4FC]/50 font-semibold text-[#1E334A]'
                        : 'text-[#334155] hover:bg-[#F8FAFC]'
                    }
                  >
                    <td className="px-4 py-2.5 tabular-nums whitespace-nowrap">
                      {formatNumber(row.annualMan)}만 원
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-[#263B53] tabular-nums whitespace-nowrap">
                      {formatWon(row.monthlyNet)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-[#64748B] tabular-nums whitespace-nowrap">
                      {formatWon(row.totalDeductions)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-end">
        <a
          href="/monthly-salary-table/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/monthly-salary-table');
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#2B63B8] transition-colors hover:border-[#3975C6] hover:bg-[#EEF4FC] sm:text-sm"
        >
          <span>월급별 실수령액 표 보기</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      </div>

      {/* 짧은 해설 */}
      <section
        aria-labelledby="salary-table-notes-heading"
        className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8"
      >
        <h2 id="salary-table-notes-heading" className="text-lg font-bold text-[#1E334A] sm:text-xl">
          연봉 실수령액 표 볼 때 꼭 확인할 사항
        </h2>
        <div className="space-y-3.5 text-sm leading-relaxed text-[#334155] sm:text-base">
          <p>
            <strong>비과세 식대 20만 원 포함 기준입니다.</strong> 본 표는 매월 20만 원의 비과세 식대가 연봉 안에 포함되어 있다고 가정해 과세 대상 급여에서 20만 원을 제외한 뒤 4대보험료와 소득세를 산정했습니다. 식대가 별도로 지급되거나 비과세 수당이 없는 계약이라면 과세 대상 금액이 커져 표보다 월 실수령액이 다소 줄어들 수 있습니다.
          </p>
          <p>
            <strong>부양가족과 자녀 수에 따라 소득세가 달라집니다.</strong> 이 표는 본인 1명(부양가족 없음) 기준입니다. 배우자나 부모님 등 공제 대상 부양가족이 있거나 8~20세 자녀가 있으면 근로소득 간이세액표 구간과 자녀 세액공제가 반영되어 매월 원천징수되는 소득세·지방소득세가 낮아집니다.
          </p>
          <p>
            <strong>퇴직금 포함 연봉이라면 ÷13으로 계산합니다.</strong> 근로계약서상 연봉에 퇴직금이 포함된 경우 월 세전 환산액이 연봉의 1/12이 아니라 1/13으로 계산됩니다. 같은 계약 연봉이라도 퇴직금 별도 계약보다 매달 받는 세전 급여가 줄어들므로, 표의 금액과 차이가 발생할 수 있습니다.
          </p>
          <p>
            <strong>정확한 개인별 금액은 계산기로 확인하세요.</strong> 이 표는 빠른 비교를 위한 참고용이며, 원천징수 비율(80%·100%·120%) 선택, 비과세 수당 구성, 상여금 지급 방식, 연말정산 공제 항목에 따라 실제 입금액은 달라집니다. 정확한 시뮬레이션은{' '}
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
            를 이용해 주세요.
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
        </div>
      </section>
    </div>
  );
}
