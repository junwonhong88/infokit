import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {JeonseVsRentResult} from '../types/expandedCalculators';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateJeonseVsRent} from '../utils/realEstateCalculations';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function JeonseVsRentCalculator() {
  const [jeonseDepositStr, setJeonseDepositStr] = useState('350,000,000');
  const [jeonseLoanStr, setJeonseLoanStr] = useState('250,000,000');
  const [jeonseRateStr, setJeonseRateStr] = useState('3.8');
  const [rentDepositStr, setRentDepositStr] = useState('50,000,000');
  const [monthlyRentStr, setMonthlyRentStr] = useState('1,100,000');
  const [rentLoanStr, setRentLoanStr] = useState('0');
  const [rentRateStr, setRentRateStr] = useState('4.0');
  const [opportunityRateStr, setOpportunityRateStr] = useState('3.0');
  const [monthsStr, setMonthsStr] = useState('24');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<JeonseVsRentResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const jeonseDeposit = parseNumberInput(jeonseDepositStr);
    const jeonseLoanAmount = jeonseLoanStr.trim() === '' ? 0 : parseNumberInput(jeonseLoanStr);
    const jeonseLoanRatePercent = parseNumberInput(jeonseRateStr);
    const monthlyRentDeposit = rentDepositStr.trim() === '' ? 0 : parseNumberInput(rentDepositStr);
    const monthlyRentAmount = parseNumberInput(monthlyRentStr);
    const monthlyRentLoanAmount = rentLoanStr.trim() === '' ? 0 : parseNumberInput(rentLoanStr);
    const monthlyRentLoanRatePercent = rentRateStr.trim() === '' ? 0 : parseNumberInput(rentRateStr);
    const opportunityCostRatePercent = parseNumberInput(opportunityRateStr);
    const residenceMonths = Math.round(parseNumberInput(monthsStr));

    if (!Number.isFinite(jeonseDeposit) || jeonseDeposit < 0 || !Number.isFinite(monthlyRentAmount) || monthlyRentAmount < 0) {
      setErrorMsg('전세보증금과 월세 금액을 0원 이상 올바르게 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(residenceMonths) || residenceMonths < 1 || residenceMonths > 120) {
      setErrorMsg('예상 거주 기간은 1개월 ~ 120개월 범위로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateJeonseVsRent({
        jeonseDeposit,
        jeonseLoanAmount: Number.isFinite(jeonseLoanAmount) ? jeonseLoanAmount : 0,
        jeonseLoanRatePercent: Number.isFinite(jeonseLoanRatePercent) ? jeonseLoanRatePercent : 0,
        monthlyRentDeposit: Number.isFinite(monthlyRentDeposit) ? monthlyRentDeposit : 0,
        monthlyRentAmount,
        monthlyRentLoanAmount: Number.isFinite(monthlyRentLoanAmount) ? monthlyRentLoanAmount : 0,
        monthlyRentLoanRatePercent: Number.isFinite(monthlyRentLoanRatePercent) ? monthlyRentLoanRatePercent : 0,
        opportunityCostRatePercent: Number.isFinite(opportunityCostRatePercent) ? opportunityCostRatePercent : 0,
        residenceMonths,
        monthlyManagementFeeDiff: 0,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setJeonseDepositStr('350,000,000');
    setJeonseLoanStr('250,000,000');
    setJeonseRateStr('3.8');
    setRentDepositStr('50,000,000');
    setMonthlyRentStr('1,100,000');
    setRentLoanStr('0');
    setRentRateStr('4.0');
    setOpportunityRateStr('3.0');
    setMonthsStr('24');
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
          <h2 className="text-xl font-bold text-[#273444]">전세 vs 월세 비교 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            전세 대출 이자뿐만 아니라 보증금에 묶이는 자기자본 기회비용까지 함께 반영해 전세와 월세의 실질 월 주거비용과 기간별 총비용을 비교합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 전세 조건 */}
          <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/60 p-4 sm:p-5">
            <h3 className="text-sm font-bold text-[#263B53]">전세 조건</h3>
            <NumberInputField
              id="jvr-j-deposit"
              label="전세 보증금"
              unit="원"
              value={jeonseDepositStr}
              onChange={(v) => {
                setJeonseDepositStr(v);
                markDirty();
              }}
            />
            <NumberInputField
              id="jvr-j-loan"
              label="전세 대출금"
              unit="원"
              value={jeonseLoanStr}
              onChange={(v) => {
                setJeonseLoanStr(v);
                markDirty();
              }}
            />
            <NumberInputField
              id="jvr-j-rate"
              label="전세대출 금리"
              unit="%"
              allowDecimal
              value={jeonseRateStr}
              onChange={(v) => {
                setJeonseRateStr(v);
                markDirty();
              }}
            />
          </div>

          {/* 월세 조건 */}
          <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/60 p-4 sm:p-5">
            <h3 className="text-sm font-bold text-[#438B96]">월세 조건</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberInputField
                id="jvr-r-deposit"
                label="월세 보증금"
                unit="원"
                value={rentDepositStr}
                onChange={(v) => {
                  setRentDepositStr(v);
                  markDirty();
                }}
              />
              <NumberInputField
                id="jvr-r-monthly"
                label="월세"
                unit="원"
                value={monthlyRentStr}
                onChange={(v) => {
                  setMonthlyRentStr(v);
                  markDirty();
                }}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberInputField
                id="jvr-r-loan"
                label="월세 보증금 대출금"
                unit="원"
                value={rentLoanStr}
                onChange={(v) => {
                  setRentLoanStr(v);
                  markDirty();
                }}
              />
              <NumberInputField
                id="jvr-r-rate"
                label="월세 보증금 대출 금리"
                unit="%"
                allowDecimal
                value={rentRateStr}
                onChange={(v) => {
                  setRentRateStr(v);
                  markDirty();
                }}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="jvr-opp-rate"
            label="자기자본 기회비용 기준 금리 (예금 등)"
            unit="%"
            allowDecimal
            value={opportunityRateStr}
            onChange={(v) => {
              setOpportunityRateStr(v);
              markDirty();
            }}
            helperText="보증금에 묶이지 않았다면 예금·투자 등으로 얻을 수 있는 연 수익률을 입력하세요(0% 가능)."
            presets={[
              {label: '0%(미반영)', value: '0'},
              {label: '2.5%', value: '2.5'},
              {label: '3.0%', value: '3'},
            ]}
          />
          <NumberInputField
            id="jvr-months"
            label="예상 거주 기간"
            unit="개월"
            value={monthsStr}
            onChange={(v) => {
              setMonthsStr(v);
              markDirty();
            }}
            presets={[
              {label: '12개월(1년)', value: '12'},
              {label: '24개월(2년)', value: '24'},
              {label: '48개월(4년)', value: '48'},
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
          title="전세 vs 월세 실질 주거비용 비교 결과"
          primaryLabel="유리한 주거 방식 (기회비용 포함)"
          primaryValue={
            result.cheaperOption === 'equal'
              ? '전세·월세 비용 동일'
              : result.cheaperOption === 'jeonse'
                ? `전세 유리 (월 ${formatWon(result.monthlyCostDifference)} 절감)`
                : `월세 유리 (월 ${formatWon(result.monthlyCostDifference)} 절감)`
          }
          primarySubText={`전세 월 환산 ${formatWon(
            result.jeonseMonthlyTotalCost
          )} vs 월세 월 총비용 ${formatWon(
            result.rentMonthlyTotalCost
          )} · 거주기간 총 비용 차이 ${formatWon(result.totalPeriodCostDifference)}`}
          isStale={isStale}
          metrics={[
            {
              label: '전세 월 실질 비용 (이자+기회비용)',
              value: formatWon(result.jeonseMonthlyTotalCost),
              subText: `대출이자 ${formatWon(result.jeonseMonthlyLoanInterest)} + 기회비용 ${formatWon(
                result.jeonseMonthlyOpportunityCost
              )}`,
            },
            {
              label: '월세 월 실질 비용 (월세+이자+기회비용)',
              value: formatWon(result.rentMonthlyTotalCost),
              subText: `월세 ${formatWon(result.rentMonthlyRent)} + 이자·기회비용 ${formatWon(
                result.rentMonthlyLoanInterest + result.rentMonthlyOpportunityCost
              )}`,
            },
            {
              label: '기간별 총 주거비용 차이',
              value: formatWon(result.totalPeriodCostDifference),
              subText: `전세 ${formatWon(result.jeonsePeriodTotalCost)} vs 월세 ${formatWon(
                result.rentPeriodTotalCost
              )}`,
            },
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
              <h4 className="text-sm font-bold text-[#273444]">
                금리 변화에 따른 전세 vs 월세 민감도 비교
              </h4>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[460px] border-collapse text-right text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-[#273444]">
                      <th className="px-3 py-2.5 text-left font-bold">적용 대출금리</th>
                      <th className="px-3 py-2.5 font-bold">전세 월 환산비용</th>
                      <th className="px-3 py-2.5 font-bold">월세 월 총비용</th>
                      <th className="px-3 py-2.5 font-bold">유리한 선택</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {result.rateSensitivityRows.map((row) => (
                      <tr key={row.ratePercent} className="hover:bg-[#F4F6F8]/60">
                        <td className="px-3 py-2 text-left font-semibold text-[#273444] tabular-nums">
                          연 {formatNumber(row.ratePercent, 2)}%
                        </td>
                        <td className="px-3 py-2 font-mono-num text-[#273444]">
                          {formatWon(row.jeonseMonthly)}
                        </td>
                        <td className="px-3 py-2 font-mono-num text-[#273444]">
                          {formatWon(row.rentMonthly)}
                        </td>
                        <td className="px-3 py-2 font-mono-num font-bold text-[#263B53]">
                          {row.winnerLabel}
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
          basisInfo="대출이자 + 자기자본 기회비용 합산 기준 (월세 세액공제 별도)"
          inputSummary={[
            {label: '전세 월 환산비용', value: formatWon(result.jeonseMonthlyTotalCost)},
            {label: '월세 월 총비용', value: formatWon(result.rentMonthlyTotalCost)},
            {label: '월 비용 차이', value: formatWon(result.monthlyCostDifference)},
          ]}
        />
      )}
    </div>
  );
}
