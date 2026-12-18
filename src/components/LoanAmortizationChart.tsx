import type {AmortizationScheduleRow} from '../types/expandedCalculators';
import {formatWon} from '../utils/formatters';

interface LoanAmortizationChartProps {
  schedule: AmortizationScheduleRow[];
  title?: string;
  accentColor?: string;
}

/**
 * 상환 회차(또는 연차)별 원금·이자 비중을 시각화하는 경량 SVG 막대 차트
 */
export function LoanAmortizationChart({
  schedule,
  title = '회차별 원금 · 이자 구성 추이',
  accentColor = '#8064C8',
}: LoanAmortizationChartProps) {
  if (schedule.length === 0) return null;

  // 장기간(예: 360개월)일 경우 최대 12개 대표 구간으로 균등 샘플링하여 가독성 유지
  const maxBars = 12;
  let sampled: AmortizationScheduleRow[] = [];
  if (schedule.length <= maxBars) {
    sampled = schedule;
  } else {
    const step = (schedule.length - 1) / (maxBars - 1);
    for (let i = 0; i < maxBars; i++) {
      sampled.push(schedule[Math.round(i * step)]);
    }
  }

  const maxPayment = Math.max(...sampled.map((s) => s.totalPayment), 1);

  return (
    <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-[#273444]">{title}</h4>
        <div className="flex items-center gap-4 text-xs font-medium text-[#718096]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-xs"
              style={{backgroundColor: accentColor}}
              aria-hidden="true"
            />
            <span>원금</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#CBD5E1]" aria-hidden="true" />
            <span>이자</span>
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-12">
        {sampled.map((row) => {
          const totalHeightPct = Math.max(4, Math.round((row.totalPayment / maxPayment) * 100));
          const principalSharePct =
            row.totalPayment > 0
              ? Math.round((row.principalPayment / row.totalPayment) * 100)
              : 0;
          const interestSharePct = 100 - principalSharePct;

          return (
            <div
              key={row.month}
              className="flex flex-col items-center gap-1.5"
              title={`${row.month}회차 · 합계 ${formatWon(row.totalPayment)} (원금 ${formatWon(row.principalPayment)} / 이자 ${formatWon(row.interestPayment)})`}
            >
              <div className="flex h-28 w-full max-w-[32px] flex-col justify-end overflow-hidden rounded-md bg-[#F4F6F8] p-0.5">
                <div
                  className="flex w-full flex-col overflow-hidden rounded-xs"
                  style={{height: `${totalHeightPct}%`}}
                >
                  <div
                    className="w-full bg-[#CBD5E1]"
                    style={{height: `${interestSharePct}%`}}
                  />
                  <div
                    className="w-full"
                    style={{
                      height: `${principalSharePct}%`,
                      backgroundColor: accentColor,
                    }}
                  />
                </div>
              </div>
              <span className="font-mono-num text-[11px] font-medium text-[#718096]">
                {row.month}회
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
