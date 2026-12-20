import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {
  CarInstallmentExtendedResult,
  CarInstallmentRepaymentType,
} from '../types/stage2FinanceAuto';
import {calculateCarInstallmentExtended} from '../utils/financeConsumerCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function CarInstallmentExtendedCalculator() {
  const [vehiclePriceStr, setVehiclePriceStr] = useState('35,000,000');
  const [downPaymentStr, setDownPaymentStr] = useState('7,000,000');
  const [termMonthsStr, setTermMonthsStr] = useState('48');
  const [annualRateStr, setAnnualRateStr] = useState('4.5');
  const [repaymentType, setRepaymentType] =
    useState<CarInstallmentRepaymentType>('equal-principal-interest');
  const [includeInitialFees, setIncludeInitialFees] = useState(false);
  const [feesStr, setFeesStr] = useState('2,800,000');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CarInstallmentExtendedResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const applyDownPaymentRatio = (percent: number) => {
    const vehicle = parseNumberInput(vehiclePriceStr);
    if (!Number.isFinite(vehicle) || vehicle <= 0) return;
    setDownPaymentStr(Math.round(vehicle * (percent / 100)).toLocaleString('ko-KR'));
    markDirty();
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const vehiclePriceWon = parseNumberInput(vehiclePriceStr);
    const downPaymentWon = parseNumberInput(downPaymentStr || '0');
    const termMonths = Math.round(parseNumberInput(termMonthsStr));
    const annualRatePercent = parseNumberInput(annualRateStr || '0');
    const acquisitionTaxAndFeesWon = parseNumberInput(feesStr || '0');

    if (!Number.isFinite(vehiclePriceWon) || vehiclePriceWon <= 0) {
      setErrorMsg('차량 가격은 0원보다 큰 금액으로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(downPaymentWon) || downPaymentWon < 0 || downPaymentWon > vehiclePriceWon) {
      setErrorMsg('선수금은 0원 이상 ~ 차량 가격 이하로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(termMonths) || termMonths < 1 || termMonths > 120) {
      setErrorMsg('할부 기간은 1개월 ~ 120개월 사이로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 40) {
      setErrorMsg('연 할부 금리는 0%(무이자) ~ 40% 범위로 입력해 주세요.');
      return;
    }
    if (includeInitialFees && (!Number.isFinite(acquisitionTaxAndFeesWon) || acquisitionTaxAndFeesWon < 0)) {
      setErrorMsg('취등록세·부대비용은 0원 이상으로 입력해 주세요.');
      return;
    }

    try {
      setErrorMsg(null);
      setResult(
        calculateCarInstallmentExtended({
          vehiclePriceWon,
          downPaymentWon,
          termMonths,
          annualRatePercent,
          repaymentType,
          includeInitialFeesInPurchaseCost: includeInitialFees,
          acquisitionTaxAndFeesWon: Number.isFinite(acquisitionTaxAndFeesWon)
            ? acquisitionTaxAndFeesWon
            : 0,
        })
      );
      setIsStale(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '입력값을 다시 확인해 주세요.');
    }
  };

  const handleReset = () => {
    setVehiclePriceStr('35,000,000');
    setDownPaymentStr('7,000,000');
    setTermMonthsStr('48');
    setAnnualRateStr('4.5');
    setRepaymentType('equal-principal-interest');
    setIncludeInitialFees(false);
    setFeesStr('2,800,000');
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
          <h2 className="text-xl font-bold text-[#273444]">
            자동차 할부·선수금 비교 계산기
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            차량 가격과 선수금, 할부 기간, 연 금리(0% 무이자 포함)를 입력해 월 납입액과 총 이자, 그리고 선수금 비율(0%~40%)별 총 부담금 차이를 한눈에 비교합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="carinst-vehicle-price"
            label="차량 가격 (출고가·옵션 포함)"
            unit="원"
            value={vehiclePriceStr}
            onChange={(v) => {
              setVehiclePriceStr(v);
              markDirty();
            }}
            presets={[
              {label: '2,500만', value: '25,000,000'},
              {label: '3,500만', value: '35,000,000'},
              {label: '5,000만', value: '50,000,000'},
            ]}
          />

          <div>
            <NumberInputField
              id="carinst-down-payment"
              label="선수금 (초기 현금 납부액)"
              unit="원"
              value={downPaymentStr}
              onChange={(v) => {
                setDownPaymentStr(v);
                markDirty();
              }}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[0, 10, 20, 30, 40].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => applyDownPaymentRatio(pct)}
                  className="min-h-[34px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
                >
                  선수금 {pct}%
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <NumberInputField
            id="carinst-term-months"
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
          <NumberInputField
            id="carinst-rate"
            label="연 할부 금리 (0% 무이자 지원)"
            unit="%"
            allowDecimal
            value={annualRateStr}
            onChange={(v) => {
              setAnnualRateStr(v);
              markDirty();
            }}
            presets={[
              {label: '0% (무이자)', value: '0'},
              {label: '3.9%', value: '3.9'},
              {label: '4.9%', value: '4.9'},
              {label: '6.5%', value: '6.5'},
            ]}
          />
          <div>
            <span className="block text-sm font-semibold text-[#273444]">상환 방식</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setRepaymentType('equal-principal-interest');
                  markDirty();
                }}
                className={`min-h-[48px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  repaymentType === 'equal-principal-interest'
                    ? 'border-[#D88942] bg-[#FBF4ED] text-[#9A5B22]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                원리금균등 (기본)
              </button>
              <button
                type="button"
                onClick={() => {
                  setRepaymentType('equal-principal');
                  markDirty();
                }}
                className={`min-h-[48px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  repaymentType === 'equal-principal'
                    ? 'border-[#D88942] bg-[#FBF4ED] text-[#9A5B22]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                원금균등
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#273444]">
            <input
              type="checkbox"
              checked={includeInitialFees}
              onChange={(e) => {
                setIncludeInitialFees(e.target.checked);
                markDirty();
              }}
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#263B53]"
            />
            <span>총 차량 구입 비용에 취등록세·보험·공채 등 초기 부대비용 포함</span>
          </label>
          {includeInitialFees && (
            <div className="mt-3 max-w-xs">
              <NumberInputField
                id="carinst-initial-fees"
                label="예상 취등록세·보험·부대비용 합계"
                unit="원"
                value={feesStr}
                onChange={(v) => {
                  setFeesStr(v);
                  markDirty();
                }}
              />
            </div>
          )}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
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
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title="자동차 할부·선수금 비교 결과"
          primaryLabel={
            result.repaymentType === 'equal-principal-interest'
              ? '매월 할부 납입금 (원리금균등)'
              : '첫 달 할부 납입금 (원금균등)'
          }
          primaryValue={formatWon(result.firstMonthPaymentWon)}
          primarySubText={`할부 원금 ${formatWon(result.loanPrincipalWon)} · 총 이자 ${formatWon(result.totalInterestWon)} · 총 차량 구입비 ${formatWon(result.totalVehiclePurchaseCostWon)} (${
            result.includeInitialFeesInPurchaseCost ? '부대비용 포함' : '취등록세·보험 별도'
          })`}
          metrics={[
            {label: '할부 원금', value: formatWon(result.loanPrincipalWon)},
            {label: '할부 총 이자', value: formatWon(result.totalInterestWon)},
            {
              label: result.includeInitialFeesInPurchaseCost ? '총 구입비(부대비 포함)' : '총 구입비(세금·보험 별도)',
              value: formatWon(result.totalVehiclePurchaseCostWon),
            },
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#273444]">
                  선수금 비율별 할부 부담 비교표 ({result.termMonths}개월 · 연 {formatNumber(result.annualRatePercent, 2)}%)
                </h4>
                <span className="text-xs text-[#718096]">
                  {result.includeInitialFeesInPurchaseCost
                    ? `부대비용 ${formatWon(result.acquisitionTaxAndFeesWon)} 포함`
                    : '취등록세·보험료 별도'}
                </span>
              </div>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#718096]">
                      <th className="py-2 pr-3">선수금 (%)</th>
                      <th className="py-2 px-3 text-right">할부 원금</th>
                      <th className="py-2 px-3 text-right">월 납입금</th>
                      <th className="py-2 px-3 text-right">총 이자</th>
                      <th className="py-2 pl-3 text-right">총 구입비</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {result.scenarios.map((row) => (
                      <tr
                        key={`${row.downPaymentPercent}-${row.downPaymentWon}`}
                        className={row.isUserSelection ? 'bg-[#FBF4ED]/70' : ''}
                      >
                        <td className="py-2.5 pr-3 font-semibold text-[#273444]">
                          {row.downPaymentPercent}% ({formatWon(row.downPaymentWon)})
                          {row.isUserSelection && (
                            <span className="ml-1.5 text-xs font-bold text-[#9A5B22]">· 내 조건</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-[#273444]">
                          {formatWon(row.loanPrincipalWon)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num font-bold text-[#263B53]">
                          {formatWon(row.monthlyPaymentFirstWon)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-[#718096]">
                          {formatWon(row.totalInterestWon)}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono-num font-bold text-[#273444]">
                          {formatWon(row.totalVehiclePurchaseCostWon)}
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
          inputSummary={[
            {label: '차량 가격', value: formatWon(result.vehiclePriceWon)},
            {label: '선수금', value: `${formatWon(result.downPaymentWon)} (${result.downPaymentPercent}%)`},
            {label: '할부 조건', value: `${result.termMonths}개월 · 연 ${formatNumber(result.annualRatePercent, 2)}%`},
          ]}
          basisInfo={
            result.includeInitialFeesInPurchaseCost
              ? '오토할부 상환 계산 (취등록세·부대비용 합산)'
              : '오토할부 상환 계산 (취등록세·보험료 별도)'
          }
          isStale={isStale}
        />
      )}
    </div>
  );
}
