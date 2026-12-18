import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {JeonseLoanResult} from '../types/expandedCalculators';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateJeonseLoan} from '../utils/realEstateCalculations';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function JeonseLoanCalculator() {
  const [depositStr, setDepositStr] = useState('300,000,000');
  const [loanStr, setLoanStr] = useState('240,000,000');
  const [ownStr, setOwnStr] = useState('60,000,000');
  const [rateStr, setRateStr] = useState('3.6');
  const [termMonthsStr, setTermMonthsStr] = useState('24');
  const [method, setMethod] = useState<'bullet' | 'equal-principal-interest' | 'equal-principal'>('bullet');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<JeonseLoanResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const jeonseDeposit = parseNumberInput(depositStr);
    const loanAmount = parseNumberInput(loanStr);
    const ownCapital = ownStr.trim() === '' ? 0 : parseNumberInput(ownStr);
    const annualRatePercent = parseNumberInput(rateStr);
    const termMonths = Math.round(parseNumberInput(termMonthsStr));

    if (!Number.isFinite(jeonseDeposit) || jeonseDeposit <= 0) {
      setErrorMsg('전세 보증금을 1원 이상 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(loanAmount) || loanAmount <= 0) {
      setErrorMsg('전세대출 희망 금액을 1원 이상 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 30) {
      setErrorMsg('대출 금리는 0% ~ 30% 범위로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(termMonths) || termMonths < 1 || termMonths > 120) {
      setErrorMsg('대출 기간은 1개월 ~ 120개월 범위로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateJeonseLoan({
        jeonseDeposit,
        loanAmount,
        ownCapital: Number.isFinite(ownCapital) ? ownCapital : 0,
        annualRatePercent,
        termMonths,
        repaymentMethod: method,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setDepositStr('300,000,000');
    setLoanStr('240,000,000');
    setOwnStr('60,000,000');
    setRateStr('3.6');
    setTermMonthsStr('24');
    setMethod('bullet');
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
          <h2 className="text-xl font-bold text-[#273444]">전세자금대출 이자 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            전세 보증금, 대출금, 자기자본과 금리를 입력해 월 이자 부담과 계약 기간 총 이자, 대출금액별 이자 비교표를 확인합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="jeonse-deposit"
            label="전세 보증금"
            unit="원"
            value={depositStr}
            onChange={(v) => {
              setDepositStr(v);
              markDirty();
            }}
            presets={[
              {label: '2억', value: '200,000,000'},
              {label: '3억', value: '300,000,000'},
              {label: '5억', value: '500,000,000'},
            ]}
          />
          <NumberInputField
            id="jeonse-loan-amt"
            label="전세대출 희망 금액"
            unit="원"
            value={loanStr}
            onChange={(v) => {
              setLoanStr(v);
              markDirty();
            }}
            presets={[
              {label: '1.6억', value: '160,000,000'},
              {label: '2.4억', value: '240,000,000'},
              {label: '4억', value: '400,000,000'},
            ]}
          />
          <NumberInputField
            id="jeonse-own"
            label="자기자본 (보유 현금)"
            unit="원"
            value={ownStr}
            onChange={(v) => {
              setOwnStr(v);
              markDirty();
            }}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <NumberInputField
              id="jeonse-rate"
              label="연 이자율"
              unit="%"
              allowDecimal
              value={rateStr}
              onChange={(v) => {
                setRateStr(v);
                markDirty();
              }}
              presets={[
                {label: '2.8%(버팀목)', value: '2.8'},
                {label: '3.6%', value: '3.6'},
                {label: '4.2%', value: '4.2'},
              ]}
            />
            <NumberInputField
              id="jeonse-term"
              label="대출 기간"
              unit="개월"
              value={termMonthsStr}
              onChange={(v) => {
                setTermMonthsStr(v);
                markDirty();
              }}
              presets={[
                {label: '24개월(2년)', value: '24'},
                {label: '48개월(4년)', value: '48'},
              ]}
            />
          </div>
        </div>

        <div className="mt-6">
          <span className="block text-sm font-semibold text-[#273444]">상환 방식</span>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              {id: 'bullet' as const, label: '만기일시상환 (표준 · 이자만 납부)'},
              {id: 'equal-principal-interest' as const, label: '원리금균등상환 (일부 분할상환)'},
              {id: 'equal-principal' as const, label: '원금균등상환'},
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMethod(opt.id);
                  markDirty();
                }}
                className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  method === opt.id
                    ? 'border-[#438B96] bg-[#EDF6F7] text-[#285E67] ring-1 ring-[#438B96]'
                    : 'border-[#CBD5E1] bg-white text-[#273444]'
                }`}
              >
                {opt.label}
              </button>
            ))}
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
          title="전세자금대출 이자 계산 결과"
          primaryLabel="월 예상 이자 (첫 달 기준)"
          primaryValue={formatWon(result.firstMonthInterest)}
          primarySubText={`월 납부 총액 ${formatWon(
            result.firstMonthTotalPayment
          )} · 보증금 대비 대출비율 ${formatNumber(result.loanRatioPercent, 1)}% · 총 이자 ${formatWon(
            result.totalInterest
          )}`}
          isStale={isStale}
          notice={{
            tone: result.depositShortfallOrSurplus >= 0 ? 'info' : 'warning',
            title:
              result.depositShortfallOrSurplus >= 0
                ? `보증금 충당 완료 (자기자본+대출 합계 ${formatWon(
                    result.ownCapital + result.loanAmount
                  )})`
                : `보증금 대비 자금 ${formatWon(Math.abs(result.depositShortfallOrSurplus))} 부족`,
            description:
              result.depositShortfallOrSurplus >= 0
                ? `전세보증금 대비 대출 비율은 ${formatNumber(
                    result.loanRatioPercent,
                    1
                  )}%입니다(보증기관 일반 한도 80% 참고).`
                : '전세보증금에 비해 대출 희망액과 자기자본 합계가 부족하므로 자금 계획을 추가 점검하세요.',
          }}
          metrics={[
            {
              label: '연간 예상 이자',
              value: formatWon(result.annualInterest),
              subText: `대출 ${formatWon(result.loanAmount)} 기준`,
            },
            {
              label: '계약 기간 총 이자',
              value: formatWon(result.totalInterest),
              subText: `총 상환원리금 ${formatWon(result.totalRepayment)}`,
            },
            {
              label: '자기자본 대비 대출 비율',
              value: `${formatNumber(result.loanRatioPercent, 1)}%`,
              subText: `자기자본 ${formatWon(result.ownCapital)}`,
            },
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
              <h4 className="text-sm font-bold text-[#273444]">대출금 구간별 이자 비교</h4>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[460px] border-collapse text-right text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-[#273444]">
                      <th className="px-3 py-2.5 text-left font-bold">전세대출 원금</th>
                      <th className="px-3 py-2.5 font-bold">월 이자</th>
                      <th className="px-3 py-2.5 font-bold">연간 이자</th>
                      <th className="px-3 py-2.5 font-bold">계약기간 총 이자</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {result.rangeComparisons.map((row) => (
                      <tr key={row.loanAmount} className="hover:bg-[#F4F6F8]/60">
                        <td className="px-3 py-2 text-left font-semibold text-[#273444] font-mono-num">
                          {formatWon(row.loanAmount)}
                        </td>
                        <td className="px-3 py-2 font-mono-num font-bold text-[#263B53]">
                          {formatWon(row.monthlyInterest)}
                        </td>
                        <td className="px-3 py-2 font-mono-num text-[#273444]">
                          {formatWon(row.annualInterest)}
                        </td>
                        <td className="px-3 py-2 font-mono-num text-[#718096]">
                          {formatWon(row.totalInterest)}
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
          basisInfo="전세자금대출 금리·상환방식 기준 (보증료 별도)"
          inputSummary={[
            {label: '전세보증금', value: formatWon(result.jeonseDeposit)},
            {label: '대출금 / 자기자본', value: `${formatWon(result.loanAmount)} / ${formatWon(result.ownCapital)}`},
            {label: '월 이자', value: formatWon(result.firstMonthInterest)},
          ]}
        />
      )}
    </div>
  );
}
