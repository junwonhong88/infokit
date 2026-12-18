import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {CarLoanResult} from '../types/expandedCalculators';
import {calculateCarLoan} from '../utils/automotiveCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {LoanAmortizationChart} from './LoanAmortizationChart';
import {NumberInputField} from './NumberInputField';

export function CarLoanCalculator() {
  const [vehiclePriceStr, setVehiclePriceStr] = useState('40,000,000');
  const [downPaymentStr, setDownPaymentStr] = useState('10,000,000');
  const [rateStr, setRateStr] = useState('4.9');
  const [termMonthsStr, setTermMonthsStr] = useState('48');
  const [method, setMethod] = useState<'equal-principal-interest' | 'equal-principal'>('equal-principal-interest');
  const [includeAcqTax, setIncludeAcqTax] = useState(false);
  const [acqTaxStr, setAcqTaxStr] = useState('2,545,000');
  const [showAllSchedule, setShowAllSchedule] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CarLoanResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const vehiclePrice = parseNumberInput(vehiclePriceStr);
    const downPayment = downPaymentStr.trim() === '' ? 0 : parseNumberInput(downPaymentStr);
    const annualRatePercent = parseNumberInput(rateStr);
    const termMonths = Math.round(parseNumberInput(termMonthsStr));
    const acquisitionTaxAmount = acqTaxStr.trim() === '' ? 0 : parseNumberInput(acqTaxStr);

    if (!Number.isFinite(vehiclePrice) || vehiclePrice <= 0) {
      setErrorMsg('차량 가격을 1원 이상 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(downPayment) || downPayment < 0 || downPayment >= vehiclePrice) {
      setErrorMsg('선수금은 0원 이상, 차량 가격 미만으로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 30) {
      setErrorMsg('할부 금리는 0% ~ 30% 범위로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(termMonths) || termMonths < 3 || termMonths > 120) {
      setErrorMsg('할부 기간은 3개월 ~ 120개월 범위로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setShowAllSchedule(false);
    setResult(
      calculateCarLoan({
        vehiclePrice,
        downPayment,
        annualRatePercent,
        termMonths,
        repaymentMethod: method,
        includeAcquisitionTaxRef: includeAcqTax,
        acquisitionTaxAmount: Number.isFinite(acquisitionTaxAmount) ? acquisitionTaxAmount : 0,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setVehiclePriceStr('40,000,000');
    setDownPaymentStr('10,000,000');
    setRateStr('4.9');
    setTermMonthsStr('48');
    setMethod('equal-principal-interest');
    setIncludeAcqTax(false);
    setAcqTaxStr('2,545,000');
    setShowAllSchedule(false);
    setErrorMsg(null);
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
          <h2 className="text-xl font-bold text-[#273444]">자동차 할부 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            차량 가격과 선수금, 할부 금리·기간을 입력해 월 납입금, 총 이자, 상환 스케줄을 확인합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="car-loan-price"
            label="차량 가격"
            unit="원"
            value={vehiclePriceStr}
            onChange={(v) => {
              setVehiclePriceStr(v);
              markDirty();
            }}
            presets={[
              {label: '2,500만', value: '25,000,000'},
              {label: '4,000만', value: '40,000,000'},
              {label: '6,000만', value: '60,000,000'},
            ]}
          />
          <NumberInputField
            id="car-loan-down"
            label="선수금 (초기 현금 납입)"
            unit="원"
            value={downPaymentStr}
            onChange={(v) => {
              setDownPaymentStr(v);
              markDirty();
            }}
            presets={[
              {label: '0원(전액할부)', value: '0'},
              {label: '500만', value: '5,000,000'},
              {label: '1,000만', value: '10,000,000'},
            ]}
          />
          <NumberInputField
            id="car-loan-rate"
            label="할부 연 금리"
            unit="%"
            allowDecimal
            value={rateStr}
            onChange={(v) => {
              setRateStr(v);
              markDirty();
            }}
            presets={[
              {label: '3.9%', value: '3.9'},
              {label: '4.9%', value: '4.9'},
              {label: '6.5%', value: '6.5'},
            ]}
          />
          <NumberInputField
            id="car-loan-months"
            label="할부 기간"
            unit="개월"
            value={termMonthsStr}
            onChange={(v) => {
              setTermMonthsStr(v);
              markDirty();
            }}
            presets={[
              {label: '24개월', value: '24'},
              {label: '36개월', value: '36'},
              {label: '48개월', value: '48'},
              {label: '60개월', value: '60'},
            ]}
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <span className="block text-sm font-semibold text-[#273444]">상환 방식</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMethod('equal-principal-interest');
                  markDirty();
                }}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold ${
                  method === 'equal-principal-interest'
                    ? 'border-[#D88942] bg-[#FBF4ED] text-[#8E531A] ring-1 ring-[#D88942]'
                    : 'border-[#CBD5E1] bg-white text-[#273444]'
                }`}
              >
                원리금균등상환
              </button>
              <button
                type="button"
                onClick={() => {
                  setMethod('equal-principal');
                  markDirty();
                }}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold ${
                  method === 'equal-principal'
                    ? 'border-[#D88942] bg-[#FBF4ED] text-[#8E531A] ring-1 ring-[#D88942]'
                    : 'border-[#CBD5E1] bg-white text-[#273444]'
                }`}
              >
                원금균등상환
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#273444]">
              <input
                type="checkbox"
                checked={includeAcqTax}
                onChange={(e) => {
                  setIncludeAcqTax(e.target.checked);
                  markDirty();
                }}
                className="h-4 w-4 accent-[#D88942]"
              />
              <span>취득세 등 초기 필요 현금 합산 표시 (선택)</span>
            </label>
            {includeAcqTax && (
              <NumberInputField
                id="car-loan-acq-tax"
                label=""
                unit="원"
                value={acqTaxStr}
                onChange={(v) => {
                  setAcqTaxStr(v);
                  markDirty();
                }}
              />
            )}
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
          title="자동차 할부 계산 결과"
          primaryLabel="월 할부 납입금 (첫 달)"
          primaryValue={formatWon(result.firstMonthPayment)}
          primarySubText={`할부 원금 ${formatWon(result.loanPrincipal)} · 총 이자 ${formatWon(
            result.totalInterest
          )} · 할부 총 납부액 ${formatWon(result.totalInstallmentCost)}`}
          isStale={isStale}
          metrics={[
            {
              label: '할부 원금 (차량가 - 선수금)',
              value: formatWon(result.loanPrincipal),
              subText: `선수금 ${formatWon(result.downPayment)}`,
            },
            {
              label: '총 할부 이자',
              value: formatWon(result.totalInterest),
              subText: `연 ${formatNumber(result.annualRatePercent, 2)}% · ${result.termMonths}개월`,
            },
            {
              label: includeAcqTax ? '초기 필요 현금(선수금+취득세)' : '마지막 달 납입금',
              value: includeAcqTax
                ? formatWon(result.totalInitialCashNeeded)
                : formatWon(result.lastMonthPayment),
              subText: includeAcqTax ? '취등록세 별도 현금 기준' : '만기 회차 납부액',
            },
          ]}
          middleSlot={
            <>
              <LoanAmortizationChart schedule={result.schedule} accentColor="#D88942" />
              <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#273444]">
                    월별 할부 상환 스케줄 ({result.schedule.length}개월)
                  </h4>
                  {result.schedule.length > 12 && (
                    <button
                      type="button"
                      onClick={() => setShowAllSchedule((p) => !p)}
                      className="rounded-lg border border-[#CBD5E1] bg-[#F4F6F8] px-3 py-1.5 text-xs font-semibold text-[#263B53] print:hidden"
                    >
                      {showAllSchedule ? '처음 12개월만 보기' : `전체 ${result.schedule.length}개월 보기`}
                    </button>
                  )}
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[480px] border-collapse text-right text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-[#273444]">
                        <th className="px-3 py-2 text-left font-bold">회차</th>
                        <th className="px-3 py-2 font-bold">원금</th>
                        <th className="px-3 py-2 font-bold">이자</th>
                        <th className="px-3 py-2 font-bold">월 납입금</th>
                        <th className="px-3 py-2 font-bold">남은 원금</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {visibleSchedule.map((row) => (
                        <tr key={row.month} className="hover:bg-[#F4F6F8]/60">
                          <td className="px-3 py-2 text-left font-semibold text-[#273444]">
                            {row.month}회차
                          </td>
                          <td className="px-3 py-2 font-mono-num">{formatWon(row.principalPayment)}</td>
                          <td className="px-3 py-2 font-mono-num text-[#718096]">
                            {formatWon(row.interestPayment)}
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
            </>
          }
          steps={result.steps}
          notes={result.notes}
          basisInfo="자동차 할부 원리금 산정 기준"
          inputSummary={[
            {label: '차량가격 / 선수금', value: `${formatWon(result.vehiclePrice)} / ${formatWon(result.downPayment)}`},
            {label: '할부원금', value: formatWon(result.loanPrincipal)},
            {label: '월 납입금(첫달)', value: formatWon(result.firstMonthPayment)},
          ]}
        />
      )}
    </div>
  );
}
