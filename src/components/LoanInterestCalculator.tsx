import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {LoanInterestResult, LoanRepaymentMethod} from '../types/expandedCalculators';
import {calculateLoanInterest} from '../utils/financeCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {LoanAmortizationChart} from './LoanAmortizationChart';
import {NumberInputField} from './NumberInputField';
import {ScenarioComparisonCard} from './ScenarioComparisonCard';

interface LoanInterestErrors {
  principal?: string;
  rate?: string;
  termMonths?: string;
  graceMonths?: string;
  form?: string;
}

export function LoanInterestCalculator() {
  const [principalStr, setPrincipalStr] = useState('100,000,000');
  const [rateStr, setRateStr] = useState('4.2');
  const [termUnit, setTermUnit] = useState<'months' | 'years'>('years');
  const [termStr, setTermStr] = useState('10');
  const [graceStr, setGraceStr] = useState('0');
  const [method, setMethod] = useState<LoanRepaymentMethod>('equal-principal-interest');
  const [showAllSchedule, setShowAllSchedule] = useState(false);

  const [errors, setErrors] = useState<LoanInterestErrors>({});
  const [result, setResult] = useState<LoanInterestResult | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [compareMode, setCompareMode] = useState<'rate_up' | 'rate_down' | 'term_long'>('rate_up');

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const principal = parseNumberInput(principalStr);
    const annualRatePercent = parseNumberInput(rateStr);
    const rawTerm = parseNumberInput(termStr);
    const termMonths = termUnit === 'years' ? Math.round(rawTerm * 12) : Math.round(rawTerm);
    const graceMonths = graceStr.trim() === '' ? 0 : Math.round(parseNumberInput(graceStr));

    const nextErrors: LoanInterestErrors = {};
    if (!Number.isFinite(principal) || principal <= 0) {
      nextErrors.principal = '대출 원금을 1원 이상 입력해 주세요.';
    }
    if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 50) {
      nextErrors.rate = '연 이자율은 0% ~ 50% 범위로 입력해 주세요.';
    }
    if (!Number.isFinite(termMonths) || termMonths < 1 || termMonths > 600) {
      nextErrors.termMonths = '대출 기간은 1개월 ~ 600개월(50년) 범위로 입력해 주세요.';
    }
    if (!Number.isFinite(graceMonths) || graceMonths < 0 || (Number.isFinite(termMonths) && graceMonths >= termMonths)) {
      nextErrors.graceMonths = '거치기간은 전체 대출 기간보다 작게 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력 조건을 확인한 뒤 다시 계산하기를 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setShowAllSchedule(false);
    setResult(
      calculateLoanInterest({
        principal,
        annualRatePercent,
        termMonths,
        graceMonths: method === 'bullet' ? 0 : graceMonths,
        repaymentMethod: method,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setPrincipalStr('100,000,000');
    setRateStr('4.2');
    setTermUnit('years');
    setTermStr('10');
    setGraceStr('0');
    setMethod('equal-principal-interest');
    setShowAllSchedule(false);
    setErrors({});
    setResult(null);
    setIsStale(false);
  };

  const visibleSchedule = result
    ? showAllSchedule
      ? result.schedule
      : result.schedule.slice(0, 12)
    : [];

  return (
    <div>
      <form
        onSubmit={handleCalculate}
        noValidate
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">대출이자 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            원리금균등·원금균등·만기일시 상환방식과 거치기간에 따른 월 상환액, 총 이자, 월별 상환 스케줄을 확인합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="loan-principal"
            label="대출 원금"
            unit="원"
            value={principalStr}
            onChange={(v) => {
              setPrincipalStr(v);
              setErrors((p) => ({...p, principal: undefined, form: undefined}));
              markDirty();
            }}
            placeholder="예: 100,000,000"
            error={errors.principal}
            presets={[
              {label: '3,000만', value: '30,000,000'},
              {label: '5,000만', value: '50,000,000'},
              {label: '1억', value: '100,000,000'},
              {label: '3억', value: '300,000,000'},
            ]}
          />

          <NumberInputField
            id="loan-rate"
            label="연 이자율 (금리)"
            unit="%"
            allowDecimal
            value={rateStr}
            onChange={(v) => {
              setRateStr(v);
              setErrors((p) => ({...p, rate: undefined, form: undefined}));
              markDirty();
            }}
            placeholder="예: 4.2"
            error={errors.rate}
            presets={[
              {label: '3.5%', value: '3.5'},
              {label: '4.2%', value: '4.2'},
              {label: '5.0%', value: '5'},
              {label: '6.5%', value: '6.5'},
            ]}
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="loan-term" className="text-sm font-semibold text-[#273444]">
                대출 기간
              </label>
              <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F4F6F8] p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setTermUnit('years');
                    setTermStr('10');
                    markDirty();
                  }}
                  className={`rounded-md px-2.5 py-1 ${
                    termUnit === 'years' ? 'bg-white text-[#263B53] shadow-xs' : 'text-[#718096]'
                  }`}
                >
                  년 단위
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTermUnit('months');
                    setTermStr('36');
                    markDirty();
                  }}
                  className={`rounded-md px-2.5 py-1 ${
                    termUnit === 'months' ? 'bg-white text-[#263B53] shadow-xs' : 'text-[#718096]'
                  }`}
                >
                  개월 단위
                </button>
              </div>
            </div>
            <NumberInputField
              id="loan-term"
              label=""
              unit={termUnit === 'years' ? '년' : '개월'}
              value={termStr}
              onChange={(v) => {
                setTermStr(v);
                setErrors((p) => ({...p, termMonths: undefined, form: undefined}));
                markDirty();
              }}
              error={errors.termMonths}
              presets={
                termUnit === 'years'
                  ? [
                      {label: '3년', value: '3'},
                      {label: '5년', value: '5'},
                      {label: '10년', value: '10'},
                      {label: '30년', value: '30'},
                    ]
                  : [
                      {label: '12개월', value: '12'},
                      {label: '24개월', value: '24'},
                      {label: '36개월', value: '36'},
                      {label: '60개월', value: '60'},
                    ]
              }
            />
          </div>

          <NumberInputField
            id="loan-grace"
            label="거치기간 (이자만 납부)"
            unit="개월"
            value={graceStr}
            onChange={(v) => {
              setGraceStr(v);
              setErrors((p) => ({...p, graceMonths: undefined, form: undefined}));
              markDirty();
            }}
            placeholder="0"
            helperText={
              method === 'bullet'
                ? '만기일시상환은 전체 기간 동안 이자만 납부하므로 거치기간이 별도 적용되지 않습니다.'
                : '거치기간을 두면 해당 기간 동안은 원금을 갚지 않고 이자만 납부합니다.'
            }
            error={errors.graceMonths}
            presets={[
              {label: '거치 없음', value: '0'},
              {label: '6개월', value: '6'},
              {label: '12개월', value: '12'},
            ]}
          />
        </div>

        <div className="mt-6">
          <span className="block text-sm font-semibold text-[#273444]">상환 방식</span>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              {
                id: 'equal-principal-interest' as const,
                title: '원리금균등상환',
                desc: '매월 동일한 금액(원금+이자) 상환',
              },
              {
                id: 'equal-principal' as const,
                title: '원금균등상환',
                desc: '매월 원금 동일, 이자 점진 감소',
              },
              {
                id: 'bullet' as const,
                title: '만기일시상환',
                desc: '매월 이자만 납부 후 만기 원금 상환',
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMethod(item.id);
                  markDirty();
                }}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  method === item.id
                    ? 'border-[#8064C8] bg-[#F3F0FA] text-[#273444] ring-1 ring-[#8064C8]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                <p className="text-sm font-bold">{item.title}</p>
                <p className="mt-1 text-xs text-[#718096]">{item.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {errors.form && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            {errors.form}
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
          title={`대출이자 계산 결과 (${result.repaymentMethodLabel})`}
          primaryLabel="첫 달 월 상환액"
          primaryValue={formatWon(result.firstMonthPayment)}
          primarySubText={`대출 원금 ${formatWon(result.principal)} · 총 이자 ${formatWon(
            result.totalInterest
          )} · 총 상환액 ${formatWon(result.totalRepayment)}`}
          isStale={isStale}
          metrics={[
            {
              label: '총 발생 이자',
              value: formatWon(result.totalInterest),
              subText: `원금 대비 이자 비중 ${formatNumber(result.interestToPrincipalPercent, 2)}%`,
            },
            {
              label: '총 상환 금액 (원금+이자)',
              value: formatWon(result.totalRepayment),
              subText: `${result.termMonths}개월 (거치 ${result.graceMonths}개월)`,
            },
            {
              label: '마지막 달 납부액',
              value: formatWon(result.lastRepaymentMonthPayment),
              subText: `월 평균 납입 ${formatWon(result.averageMonthlyPayment)}`,
            },
          ]}
          middleSlot={
            <>
              <LoanAmortizationChart schedule={result.schedule} accentColor="#8064C8" />
              <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#273444]">
                    월별 상환 스케줄 표 ({result.schedule.length}회차)
                  </h4>
                  {result.schedule.length > 12 && (
                    <button
                      type="button"
                      onClick={() => setShowAllSchedule((p) => !p)}
                      className="rounded-lg border border-[#CBD5E1] bg-[#F4F6F8] px-3 py-1.5 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5] print:hidden"
                    >
                      {showAllSchedule
                        ? '처음 12회차만 보기'
                        : `전체 ${result.schedule.length}회차 모두 보기`}
                    </button>
                  )}
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-right text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-[#273444]">
                        <th className="px-3 py-2.5 text-left font-bold">회차</th>
                        <th className="px-3 py-2.5 font-bold">납입 원금</th>
                        <th className="px-3 py-2.5 font-bold">납입 이자</th>
                        <th className="px-3 py-2.5 font-bold">월 상환액</th>
                        <th className="px-3 py-2.5 font-bold">남은 원금</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {visibleSchedule.map((row) => (
                        <tr key={row.month} className="hover:bg-[#F4F6F8]/60">
                          <td className="px-3 py-2.5 text-left font-semibold text-[#273444] tabular-nums">
                            {row.month}회차{row.isGracePeriod ? ' (거치)' : ''}
                          </td>
                          <td className="px-3 py-2.5 font-mono-num text-[#273444]">
                            {formatWon(row.principalPayment)}
                          </td>
                          <td className="px-3 py-2.5 font-mono-num text-[#718096]">
                            {formatWon(row.interestPayment)}
                          </td>
                          <td className="px-3 py-2.5 font-mono-num font-bold text-[#263B53]">
                            {formatWon(row.totalPayment)}
                          </td>
                          <td className="px-3 py-2.5 font-mono-num text-[#718096]">
                            {formatWon(row.remainingBalance)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          }
          steps={result.steps}
          notes={result.notes}
          basisInfo="금융기관 표준 월할 이자 계산(연이율 ÷ 12) 기준 참고값"
          inputSummary={[
            {label: '대출 원금', value: formatWon(result.principal)},
            {label: '연 이자율', value: `${formatNumber(result.annualRatePercent, 2)}%`},
            {label: '대출 기간', value: `${result.termMonths}개월 (거치 ${result.graceMonths}개월)`},
            {label: '상환 방식', value: result.repaymentMethodLabel},
          ]}
        />
      )}

      {result && (() => {
        const altRate =
          compareMode === 'rate_up'
            ? Math.min(50, Math.round((result.annualRatePercent + 1) * 100) / 100)
            : compareMode === 'rate_down'
              ? Math.max(0, Math.round((result.annualRatePercent - 1) * 100) / 100)
              : result.annualRatePercent;
        const altTermMonths =
          compareMode === 'term_long'
            ? Math.min(600, result.termMonths + 120)
            : result.termMonths;
        const alt = calculateLoanInterest({
          principal: result.principal,
          annualRatePercent: altRate,
          termMonths: altTermMonths,
          graceMonths:
            result.repaymentMethod === 'bullet'
              ? 0
              : Math.min(result.graceMonths, Math.max(0, altTermMonths - 1)),
          repaymentMethod: result.repaymentMethod,
        });
        const monthlyDiff = alt.averageMonthlyPayment - result.averageMonthlyPayment;
        const interestDiff = alt.totalInterest - result.totalInterest;
        const totalDiff = alt.totalRepayment - result.totalRepayment;
        const altLabel =
          compareMode === 'rate_up'
            ? `금리 +1.0%p (${formatNumber(altRate, 2)}%)`
            : compareMode === 'rate_down'
              ? `금리 -1.0%p (${formatNumber(altRate, 2)}%)`
              : `기간 +10년 (${Math.round(altTermMonths / 12 * 10) / 10}년)`;
        return (
          <ScenarioComparisonCard
            title="금리 · 상환기간 조건별 비교"
            subtitle="동일 원금·상환방식에서 금리가 1%p 달라지거나 상환기간을 10년 늘렸을 때 월 납입액과 총 이자 차이를 비교합니다."
            presets={[
              {id: 'rate_up', label: '금리 +1.0%p'},
              {id: 'rate_down', label: '금리 -1.0%p'},
              {id: 'term_long', label: '상환기간 +10년'},
            ]}
            activePresetId={compareMode}
            onSelectPreset={(id) => setCompareMode(id as 'rate_up' | 'rate_down' | 'term_long')}
            baseLabel={`현재 조건 (${formatNumber(result.annualRatePercent, 2)}% · ${result.termMonths}개월)`}
            basePrimary={`월 평균 ${formatWon(result.averageMonthlyPayment)}`}
            baseSub={`총 이자 ${formatWon(result.totalInterest)}`}
            altLabel={altLabel}
            altPrimary={`월 평균 ${formatWon(alt.averageMonthlyPayment)}`}
            altSub={`총 이자 ${formatWon(alt.totalInterest)}`}
            deltaSummary={`비교 조건 선택 시 월 평균 상환액은 ${monthlyDiff >= 0 ? '+' : ''}${formatWon(monthlyDiff)}, 총 이자는 ${interestDiff >= 0 ? '+' : ''}${formatWon(interestDiff)} 차이납니다.`}
            rows={[
              {
                label: '첫 회차 상환액',
                baseValue: formatWon(result.firstMonthPayment),
                altValue: formatWon(alt.firstMonthPayment),
                deltaText: `${alt.firstMonthPayment - result.firstMonthPayment >= 0 ? '+' : ''}${formatWon(alt.firstMonthPayment - result.firstMonthPayment)}`,
                tone: alt.firstMonthPayment > result.firstMonthPayment ? 'negative' : 'positive',
              },
              {
                label: '평균 월 상환액',
                baseValue: formatWon(result.averageMonthlyPayment),
                altValue: formatWon(alt.averageMonthlyPayment),
                deltaText: `${monthlyDiff >= 0 ? '+' : ''}${formatWon(monthlyDiff)}`,
                tone: monthlyDiff > 0 ? 'negative' : monthlyDiff < 0 ? 'positive' : 'neutral',
              },
              {
                label: '총 이자 합계',
                baseValue: formatWon(result.totalInterest),
                altValue: formatWon(alt.totalInterest),
                deltaText: `${interestDiff >= 0 ? '+' : ''}${formatWon(interestDiff)}`,
                tone: interestDiff > 0 ? 'negative' : interestDiff < 0 ? 'positive' : 'neutral',
              },
              {
                label: '총 상환액 (원금+이자)',
                baseValue: formatWon(result.totalRepayment),
                altValue: formatWon(alt.totalRepayment),
                deltaText: `${totalDiff >= 0 ? '+' : ''}${formatWon(totalDiff)}`,
                tone: totalDiff > 0 ? 'negative' : totalDiff < 0 ? 'positive' : 'neutral',
              },
            ]}
            explanations={[
              compareMode === 'term_long'
                ? '상환기간을 늘리면 매월 내는 원금 부담은 줄어들지만, 원금을 천천히 갚는 만큼 전체 기간 누적 이자는 크게 늘어납니다.'
                : '변동금리 대출에서는 금리가 1%p만 움직여도 장기간 누적되는 이자 총액 차이가 커집니다.',
              '중도상환수수료 조건이 유리하다면 기간을 길게 잡아 현금흐름 여유를 확보한 뒤 여윳돈으로 조기 상환하는 전략을 검토할 수 있습니다.',
            ]}
          />
        );
      })()}
    </div>
  );
}
