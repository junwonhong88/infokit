import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {CardInstallmentResult} from '../types/expandedCalculators';
import {calculateCardInstallment} from '../utils/financeCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function CardInstallmentCalculator() {
  const [amountStr, setAmountStr] = useState('1,200,000');
  const [monthsStr, setMonthsStr] = useState('6');
  const [feeRateStr, setFeeRateStr] = useState('14.5');
  const [isInterestFree, setIsInterestFree] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CardInstallmentResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const paymentAmount = parseNumberInput(amountStr);
    const installmentMonths = Math.round(parseNumberInput(monthsStr));
    const annualFeeRatePercent = parseNumberInput(feeRateStr);

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      setErrorMsg('결제 금액을 1원 이상 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(installmentMonths) || installmentMonths < 2 || installmentMonths > 36) {
      setErrorMsg('할부 개월 수는 2개월 ~ 36개월 범위로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(annualFeeRatePercent) || annualFeeRatePercent < 0 || annualFeeRatePercent > 25) {
      setErrorMsg('연 할부 수수료율은 0% ~ 25% 범위로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateCardInstallment({
        paymentAmount,
        installmentMonths,
        annualFeeRatePercent,
        isInterestFree,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setAmountStr('1,200,000');
    setMonthsStr('6');
    setFeeRateStr('14.5');
    setIsInterestFree(false);
    setErrorMsg(null);
    setResult(null);
    setIsStale(false);
  };

  return (
    <div>
      <form
        onSubmit={handleCalculate}
        noValidate
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">카드 할부 수수료 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            신용카드 결제 금액과 할부 개월 수, 수수료율을 입력해 월별 청구 금액과 총 할부 수수료, 무이자·유이자 차이를 확인합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="card-amount"
            label="카드 결제 금액"
            unit="원"
            value={amountStr}
            onChange={(v) => {
              setAmountStr(v);
              markDirty();
            }}
            presets={[
              {label: '50만', value: '500,000'},
              {label: '120만', value: '1,200,000'},
              {label: '300만', value: '3,000,000'},
            ]}
          />

          <NumberInputField
            id="card-months"
            label="할부 개월 수"
            unit="개월"
            value={monthsStr}
            onChange={(v) => {
              setMonthsStr(v);
              markDirty();
            }}
            presets={[
              {label: '3개월', value: '3'},
              {label: '6개월', value: '6'},
              {label: '10개월', value: '10'},
              {label: '12개월', value: '12'},
            ]}
          />

          <NumberInputField
            id="card-fee-rate"
            label="연 할부 수수료율"
            unit="%"
            allowDecimal
            value={feeRateStr}
            onChange={(v) => {
              setFeeRateStr(v);
              markDirty();
            }}
            helperText="카드사·회원 등급·개월 구간별 연 수수료율(일반 10%~19%대)을 입력하세요."
            presets={[
              {label: '12.0%', value: '12'},
              {label: '14.5%', value: '14.5'},
              {label: '17.9%', value: '17.9'},
            ]}
          />

          <div>
            <span className="block text-sm font-semibold text-[#273444]">무이자 할부 여부</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsInterestFree(false);
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  !isInterestFree
                    ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429E] ring-1 ring-[#8064C8]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                유이자 할부
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsInterestFree(true);
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  isInterestFree
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                무이자 할부
              </button>
            </div>
          </div>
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
          title={`카드 할부 수수료 계산 결과 (${result.isInterestFree ? '무이자' : '유이자'})`}
          primaryLabel="총 할부 수수료"
          primaryValue={formatWon(result.totalFee)}
          primarySubText={`결제 원금 ${formatWon(result.paymentAmount)} · 총 납부금액 ${formatWon(
            result.totalPayable
          )} (월 평균 ${formatWon(result.averageMonthlyTotal)})`}
          isStale={isStale}
          metrics={[
            {
              label: '첫 달 청구 금액',
              value: formatWon(result.firstMonthTotal),
              subText: `월 기본 원금 ${formatWon(result.monthlyPrincipalBase)}`,
            },
            {
              label: '무이자 vs 유이자 총 수수료 비교',
              value: `무이자 0원 / 유이자 ${formatWon(result.interestBearingTotalFeeForComparison)}`,
              subText: `연 ${formatNumber(result.annualFeeRatePercent, 2)}% 기준`,
            },
            {
              label: '총 결제 금액',
              value: formatWon(result.totalPayable),
              subText: `${result.installmentMonths}개월 분할`,
            },
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
              <h4 className="text-sm font-bold text-[#273444]">회차별 청구 예정 명세</h4>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[480px] border-collapse text-right text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-[#273444]">
                      <th className="px-3 py-2.5 text-left font-bold">회차</th>
                      <th className="px-3 py-2.5 font-bold">청구 원금</th>
                      <th className="px-3 py-2.5 font-bold">할부 수수료</th>
                      <th className="px-3 py-2.5 font-bold">월 납부액</th>
                      <th className="px-3 py-2.5 font-bold">잔여 원금</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {result.schedule.map((row) => (
                      <tr key={row.month} className="hover:bg-[#F4F6F8]/60">
                        <td className="px-3 py-2 text-left font-semibold text-[#273444] tabular-nums">
                          {row.month}회차
                        </td>
                        <td className="px-3 py-2 font-mono-num text-[#273444]">
                          {formatWon(row.principalPayment)}
                        </td>
                        <td className="px-3 py-2 font-mono-num text-[#718096]">
                          {formatWon(row.feePayment)}
                        </td>
                        <td className="px-3 py-2 font-mono-num font-bold text-[#263B53]">
                          {formatWon(row.totalPayment)}
                        </td>
                        <td className="px-3 py-2 font-mono-num text-[#718096]">
                          {formatWon(row.remainingBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          basisInfo="잔여 원금 기준 월 수수료 산정 (카드사·회원 등급별 상이)"
          inputSummary={[
            {label: '결제 금액', value: formatWon(result.paymentAmount)},
            {label: '할부 개월', value: `${result.installmentMonths}개월`},
            {
              label: '할부 조건',
              value: result.isInterestFree
                ? '무이자 할부'
                : `유이자 (연 ${formatNumber(result.annualFeeRatePercent, 2)}%)`,
            },
          ]}
        />
      )}
    </div>
  );
}
