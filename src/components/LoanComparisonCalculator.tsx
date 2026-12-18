import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {LoanComparisonResult} from '../types/expandedCalculators';
import {calculateLoanComparison} from '../utils/financeCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function LoanComparisonCalculator() {
  const [principalStr, setPrincipalStr] = useState('200,000,000');
  const [rateStr, setRateStr] = useState('4.5');
  const [termMonthsStr, setTermMonthsStr] = useState('120');
  const [graceMonthsStr, setGraceMonthsStr] = useState('0');
  const [showAllRows, setShowAllRows] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<LoanComparisonResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const principal = parseNumberInput(principalStr);
    const annualRatePercent = parseNumberInput(rateStr);
    const termMonths = Math.round(parseNumberInput(termMonthsStr));
    const graceMonths =
      graceMonthsStr.trim() === '' ? 0 : Math.round(parseNumberInput(graceMonthsStr));

    if (!Number.isFinite(principal) || principal <= 0) {
      setErrorMsg('대출 원금을 1원 이상 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 50) {
      setErrorMsg('연 이자율은 0% ~ 50% 범위로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(termMonths) || termMonths < 2 || termMonths > 600) {
      setErrorMsg('대출 기간은 2개월 ~ 600개월 범위로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(graceMonths) || graceMonths < 0 || graceMonths >= termMonths) {
      setErrorMsg('거치기간은 전체 대출 기간보다 작게 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setShowAllRows(false);
    setResult(
      calculateLoanComparison({
        principal,
        annualRatePercent,
        termMonths,
        graceMonths,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setPrincipalStr('200,000,000');
    setRateStr('4.5');
    setTermMonthsStr('120');
    setGraceMonthsStr('0');
    setShowAllRows(false);
    setErrorMsg(null);
    setResult(null);
    setIsStale(false);
  };

  const chartSampleRows = result
    ? result.monthlyComparisonRows.filter((_, idx, arr) => {
        if (arr.length <= 10) return true;
        const step = Math.max(1, Math.floor(arr.length / 10));
        return idx % step === 0 || idx === arr.length - 1;
      }).slice(0, 10)
    : [];
  const maxChartVal = Math.max(
    ...chartSampleRows.flatMap((r) => [r.epiPayment, r.epPayment]),
    1
  );

  const visibleTableRows = result
    ? showAllRows
      ? result.monthlyComparisonRows
      : result.monthlyComparisonRows.slice(0, 12)
    : [];

  return (
    <div>
      <form
        onSubmit={handleCalculate}
        noValidate
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">
            원리금균등 · 원금균등 비교 계산기
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            같은 대출 원금과 금리 조건에서 원리금균등과 원금균등의 초기·말기 월 상환액, 총 이자 차이를 한눈에 비교합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="comp-principal"
            label="대출 원금"
            unit="원"
            value={principalStr}
            onChange={(v) => {
              setPrincipalStr(v);
              markDirty();
            }}
            presets={[
              {label: '1억', value: '100,000,000'},
              {label: '2억', value: '200,000,000'},
              {label: '3억', value: '300,000,000'},
              {label: '5억', value: '500,000,000'},
            ]}
          />
          <NumberInputField
            id="comp-rate"
            label="연 이자율"
            unit="%"
            allowDecimal
            value={rateStr}
            onChange={(v) => {
              setRateStr(v);
              markDirty();
            }}
            presets={[
              {label: '3.5%', value: '3.5'},
              {label: '4.0%', value: '4'},
              {label: '4.5%', value: '4.5'},
              {label: '5.5%', value: '5.5'},
            ]}
          />
          <NumberInputField
            id="comp-term"
            label="대출 기간"
            unit="개월"
            value={termMonthsStr}
            onChange={(v) => {
              setTermMonthsStr(v);
              markDirty();
            }}
            presets={[
              {label: '60개월(5년)', value: '60'},
              {label: '120개월(10년)', value: '120'},
              {label: '240개월(20년)', value: '240'},
              {label: '360개월(30년)', value: '360'},
            ]}
          />
          <NumberInputField
            id="comp-grace"
            label="거치기간 (선택)"
            unit="개월"
            value={graceMonthsStr}
            onChange={(v) => {
              setGraceMonthsStr(v);
              markDirty();
            }}
            presets={[
              {label: '거치 없음', value: '0'},
              {label: '12개월', value: '12'},
            ]}
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            {errorMsg}
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#263B53] px-6 py-3.5 text-base font-bold text-white shadow-[0_2px_8px_rgba(38,59,83,0.16)] transition-colors hover:bg-[#1D2E42] whitespace-nowrap"
          >
            <Calculator className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>계산하기</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title="원리금균등 · 원금균등 비교 결과"
          primaryLabel="원금균등 선택 시 총 이자 절감액"
          primaryValue={formatWon(result.interestSavingsWithEqualPrincipal)}
          primarySubText={`원리금균등 총 이자 ${formatWon(
            result.equalPayment.totalInterest
          )} vs 원금균등 총 이자 ${formatWon(
            result.equalPrincipal.totalInterest
          )} · 대신 원금균등은 초기 월 상환액이 ${formatWon(
            result.firstMonthDifference
          )} 더 높습니다`}
          isStale={isStale}
          metrics={[
            {
              label: '원리금균등 월 상환액 (균등)',
              value: formatWon(result.equalPayment.afterGraceFirstPayment),
              subText: `총 상환 ${formatWon(result.equalPayment.totalRepayment)}`,
            },
            {
              label: '원금균등 초기 → 마지막 월 상환액',
              value: `${formatWon(result.equalPrincipal.afterGraceFirstPayment)} → ${formatWon(
                result.equalPrincipal.lastMonthPayment
              )}`,
              subText: `총 상환 ${formatWon(result.equalPrincipal.totalRepayment)}`,
            },
            {
              label: '두 방식 총 이자 차이',
              value: formatWon(result.interestSavingsWithEqualPrincipal),
              subText: '원금균등이 항상 총 이자 유리',
            },
          ]}
          middleSlot={
            <div className="mt-6 space-y-6">
              {/* 상환액 추이 비교 그래프 + 장단점 */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#273444]">회차별 월 상환액 비교 그래프</h4>
                  <div className="flex items-center gap-4 text-xs text-[#718096]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#263B53]" aria-hidden="true" />
                      <span>원리금균등</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#8064C8]" aria-hidden="true" />
                      <span>원금균등</span>
                    </span>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10">
                  {chartSampleRows.map((row) => (
                    <div
                      key={row.month}
                      className="flex flex-col items-center gap-1.5"
                      title={`${row.month}회차: 원리금균등 ${formatWon(row.epiPayment)} / 원금균등 ${formatWon(row.epPayment)}`}
                    >
                      <div className="flex h-28 w-full items-end justify-center gap-1 rounded-md bg-[#F4F6F8] p-1">
                        <div
                          className="w-2.5 rounded-t-xs bg-[#263B53]"
                          style={{height: `${Math.max(4, Math.round((row.epiPayment / maxChartVal) * 100))}%`}}
                        />
                        <div
                          className="w-2.5 rounded-t-xs bg-[#8064C8]"
                          style={{height: `${Math.max(4, Math.round((row.epPayment / maxChartVal) * 100))}%`}}
                        />
                      </div>
                      <span className="font-mono-num text-[11px] text-[#718096]">{row.month}회</span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-5 md:grid-cols-2">
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-4">
                    <p className="text-sm font-bold text-[#263B53]">원리금균등상환 장·단점</p>
                    <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#718096]">
                      <li>• 장점: 매달 내는 금액이 동일해 현금흐름 관리가 쉽고 초기 부담이 낮음</li>
                      <li>• 단점: 초반 원금 상환 속도가 느려 원금균등보다 총 이자가 더 큼</li>
                    </ul>
                  </div>
                  <div className="rounded-xl border border-[#DFD7F4] bg-[#F3F0FA]/60 p-4">
                    <p className="text-sm font-bold text-[#8064C8]">원금균등상환 장·단점</p>
                    <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[#718096]">
                      <li>• 장점: 매월 원금을 더 빨리 줄여 총 이자가 가장 적고 시간이 갈수록 부담 감소</li>
                      <li>• 단점: 초기 월 상환액이 가장 높아 초반 여유 자금이 필요함</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* 월별 비교 표 */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#273444]">월별 상환액 비교표</h4>
                  {result.monthlyComparisonRows.length > 12 && (
                    <button
                      type="button"
                      onClick={() => setShowAllRows((p) => !p)}
                      className="rounded-lg border border-[#CBD5E1] bg-[#F4F6F8] px-3 py-1.5 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5] print:hidden"
                    >
                      {showAllRows
                        ? '처음 12회차만 보기'
                        : `전체 ${result.monthlyComparisonRows.length}회차 모두 보기`}
                    </button>
                  )}
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-right text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-[#273444]">
                        <th className="px-3 py-2.5 text-left font-bold">회차</th>
                        <th className="px-3 py-2.5 font-bold">원리금균등 월 납입</th>
                        <th className="px-3 py-2.5 font-bold">원금균등 월 납입</th>
                        <th className="px-3 py-2.5 font-bold">월 납입 차액</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {visibleTableRows.map((row) => (
                        <tr key={row.month} className="hover:bg-[#F4F6F8]/60">
                          <td className="px-3 py-2 text-left font-semibold text-[#273444] tabular-nums">
                            {row.month}회차
                          </td>
                          <td className="px-3 py-2 font-mono-num text-[#273444]">
                            {formatWon(row.epiPayment)}
                          </td>
                          <td className="px-3 py-2 font-mono-num font-semibold text-[#8064C8]">
                            {formatWon(row.epPayment)}
                          </td>
                          <td className="px-3 py-2 font-mono-num text-[#718096]">
                            {row.epPayment >= row.epiPayment ? '+' : ''}
                            {formatWon(row.epPayment - row.epiPayment)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          basisInfo="원리금균등 vs 원금균등 동일 조건 비교"
          inputSummary={[
            {label: '대출 원금', value: formatWon(result.principal)},
            {label: '연 이자율', value: `${formatNumber(result.annualRatePercent, 2)}%`},
            {label: '대출 기간', value: `${result.termMonths}개월 (거치 ${result.graceMonths}개월)`},
          ]}
        />
      )}
    </div>
  );
}
