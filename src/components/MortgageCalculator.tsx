import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {
  HousingCountStatus,
  HousingRegionRegulation,
  MortgageResult,
} from '../types/expandedCalculators';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateMortgage} from '../utils/realEstateCalculations';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function MortgageCalculator() {
  const [priceStr, setPriceStr] = useState('700,000,000');
  const [ownCashStr, setOwnCashStr] = useState('300,000,000');
  const [desiredLoanStr, setDesiredLoanStr] = useState('400,000,000');
  const [annualIncomeStr, setAnnualIncomeStr] = useState('80,000,000');
  const [existingDebtStr, setExistingDebtStr] = useState('0');
  const [rateStr, setRateStr] = useState('4.1');
  const [termYearsStr, setTermYearsStr] = useState('30');
  const [repaymentMethod, setRepaymentMethod] = useState<'equal-principal-interest' | 'equal-principal'>('equal-principal-interest');
  const [regionType, setRegionType] = useState<HousingRegionRegulation>('non_regulated');
  const [housingCount, setHousingCount] = useState<HousingCountStatus>('none');
  const [isFirstTimeBuyer, setIsFirstTimeBuyer] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<MortgageResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const propertyPrice = parseNumberInput(priceStr);
    const ownCash = ownCashStr.trim() === '' ? 0 : parseNumberInput(ownCashStr);
    const desiredLoanAmount = desiredLoanStr.trim() === '' ? 0 : parseNumberInput(desiredLoanStr);
    const annualIncome = annualIncomeStr.trim() === '' ? 0 : parseNumberInput(annualIncomeStr);
    const existingAnnualDebtService = existingDebtStr.trim() === '' ? 0 : parseNumberInput(existingDebtStr);
    const annualRatePercent = parseNumberInput(rateStr);
    const termYears = Math.round(parseNumberInput(termYearsStr));

    if (!Number.isFinite(propertyPrice) || propertyPrice <= 0) {
      setErrorMsg('주택 매매가를 1원 이상 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 30) {
      setErrorMsg('대출 금리는 0% ~ 30% 범위로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(termYears) || termYears < 1 || termYears > 50) {
      setErrorMsg('대출 기간은 1년 ~ 50년 범위로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateMortgage({
        propertyPrice,
        ownCash: Number.isFinite(ownCash) ? ownCash : 0,
        desiredLoanAmount: Number.isFinite(desiredLoanAmount) ? desiredLoanAmount : 0,
        annualIncome: Number.isFinite(annualIncome) ? annualIncome : 0,
        existingAnnualDebtService: Number.isFinite(existingAnnualDebtService) ? existingAnnualDebtService : 0,
        annualRatePercent,
        termYears,
        repaymentMethod,
        regionType,
        housingCount,
        isFirstTimeBuyer: housingCount === 'none' && isFirstTimeBuyer,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setPriceStr('700,000,000');
    setOwnCashStr('300,000,000');
    setDesiredLoanStr('400,000,000');
    setAnnualIncomeStr('80,000,000');
    setExistingDebtStr('0');
    setRateStr('4.1');
    setTermYearsStr('30');
    setRepaymentMethod('equal-principal-interest');
    setRegionType('non_regulated');
    setHousingCount('none');
    setIsFirstTimeBuyer(false);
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
          <h2 className="text-xl font-bold text-[#273444]">주택담보대출 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            매매가·소재지·보유 주택수·생애최초 여부에 따른 LTV 한도와 연소득 기준 DSR 한도를 분리 산출하고 월 상환액과 필요 자기자본을 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="mortgage-price"
            label="주택 매매가"
            unit="원"
            value={priceStr}
            onChange={(v) => {
              setPriceStr(v);
              markDirty();
            }}
            presets={[
              {label: '5억', value: '500,000,000'},
              {label: '7억', value: '700,000,000'},
              {label: '10억', value: '1,000,000,000'},
              {label: '15억', value: '1,500,000,000'},
            ]}
          />
          <NumberInputField
            id="mortgage-desired"
            label="대출 희망 금액 (비워두면 최대 한도 적용)"
            unit="원"
            value={desiredLoanStr}
            onChange={(v) => {
              setDesiredLoanStr(v);
              markDirty();
            }}
            presets={[
              {label: '3억', value: '300,000,000'},
              {label: '4억', value: '400,000,000'},
              {label: '5억', value: '500,000,000'},
            ]}
          />
          <NumberInputField
            id="mortgage-cash"
            label="보유 현금 (자기자본)"
            unit="원"
            value={ownCashStr}
            onChange={(v) => {
              setOwnCashStr(v);
              markDirty();
            }}
          />
          <NumberInputField
            id="mortgage-income"
            label="부부/차주 세전 연소득 (DSR 산정용)"
            unit="원"
            value={annualIncomeStr}
            onChange={(v) => {
              setAnnualIncomeStr(v);
              markDirty();
            }}
          />
          <NumberInputField
            id="mortgage-existing-debt"
            label="기존 대출 연간 원리금 상환액 (선택)"
            unit="원"
            value={existingDebtStr}
            onChange={(v) => {
              setExistingDebtStr(v);
              markDirty();
            }}
            helperText="기존 신용·자동차 대출 등의 연간 원리금이 있으면 입력하세요."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <NumberInputField
              id="mortgage-rate"
              label="예상 대출 금리"
              unit="%"
              allowDecimal
              value={rateStr}
              onChange={(v) => {
                setRateStr(v);
                markDirty();
              }}
            />
            <NumberInputField
              id="mortgage-years"
              label="대출 기간"
              unit="년"
              value={termYearsStr}
              onChange={(v) => {
                setTermYearsStr(v);
                markDirty();
              }}
              presets={[
                {label: '20년', value: '20'},
                {label: '30년', value: '30'},
                {label: '40년', value: '40'},
              ]}
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <span className="block text-sm font-semibold text-[#273444]">소재지 규제 구분</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setRegionType('non_regulated');
                  markDirty();
                }}
                className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold ${
                  regionType === 'non_regulated'
                    ? 'border-[#438B96] bg-[#EDF6F7] text-[#285E67] ring-1 ring-[#438B96]'
                    : 'border-[#CBD5E1] bg-white text-[#273444]'
                }`}
              >
                비규제지역
              </button>
              <button
                type="button"
                onClick={() => {
                  setRegionType('regulated');
                  markDirty();
                }}
                className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold ${
                  regionType === 'regulated'
                    ? 'border-[#438B96] bg-[#EDF6F7] text-[#285E67] ring-1 ring-[#438B96]'
                    : 'border-[#CBD5E1] bg-white text-[#273444]'
                }`}
              >
                규제지역(투기·조정)
              </button>
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#273444]">보유 주택 수</span>
            <select
              value={housingCount}
              onChange={(e) => {
                setHousingCount(e.target.value as HousingCountStatus);
                markDirty();
              }}
              className="mt-2 h-[42px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#273444]"
            >
              <option value="none">무주택 세대</option>
              <option value="one_dispose">1주택 (기존 주택 처분 조건)</option>
              <option value="one_keep">1주택 유지 추가 매수</option>
              <option value="multi">2주택 이상 다주택자</option>
            </select>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#273444]">상환 방식 · 생애최초</span>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setRepaymentMethod((p) =>
                    p === 'equal-principal-interest' ? 'equal-principal' : 'equal-principal-interest'
                  );
                  markDirty();
                }}
                className="min-h-[42px] flex-1 rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] px-3 py-2 text-xs font-semibold text-[#263B53]"
              >
                {repaymentMethod === 'equal-principal-interest' ? '원리금균등' : '원금균등'}
              </button>
              {housingCount === 'none' && (
                <label className="flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#273444]">
                  <input
                    type="checkbox"
                    checked={isFirstTimeBuyer}
                    onChange={(e) => {
                      setIsFirstTimeBuyer(e.target.checked);
                      markDirty();
                    }}
                    className="h-4 w-4 accent-[#438B96]"
                  />
                  <span>생애최초</span>
                </label>
              )}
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
          title="주택담보대출 한도·상환 계산 결과"
          primaryLabel="예상 첫 달 월 상환액"
          primaryValue={formatWon(result.firstMonthPayment)}
          primarySubText={`적용 대출금 ${formatWon(
            result.appliedLoanForRepayment
          )} 기준 · 총 이자 ${formatWon(result.totalInterest)} · LTV와 DSR 중 낮은 한도는 ${formatWon(
            result.recommendedMaxLoanAmount
          )}`}
          isStale={isStale}
          notice={{
            tone: result.cashShortfallOrSurplus >= 0 ? 'success' : 'warning',
            title:
              result.cashShortfallOrSurplus >= 0
                ? `보유 현금으로 자기자본 및 참고 취득세 충당 가능 (+${formatWon(
                    result.cashShortfallOrSurplus
                  )} 여유)`
                : `자기자본(취득세 참고액 포함) 약 ${formatWon(
                    Math.abs(result.cashShortfallOrSurplus)
                  )} 부족`,
            description: `매매가 ${formatWon(result.propertyPrice)} 기준 LTV 최대 ${formatWon(
              result.ltvMaxLoanAmount
            )}(${result.ltvMaxPercent}%)${
              result.dsrMaxLoanAmount !== null
                ? `, 스트레스 DSR(40%) 최대 ${formatWon(result.dsrMaxLoanAmount)}`
                : ''
            }로 분리 산출되었습니다.`,
          }}
          metrics={[
            {
              label: `LTV 한도 (${result.ltvMaxPercent}%)`,
              value: formatWon(result.ltvMaxLoanAmount),
              subText: result.ltvCapWon ? `정책 상한 ${formatWon(result.ltvCapWon)}` : '주택가격 기준',
            },
            {
              label: `DSR 한도 (${result.dsrLimitPercent}% · 스트레스 +${result.stressAddonPercent}%p)`,
              value:
                result.dsrMaxLoanAmount !== null
                  ? formatWon(result.dsrMaxLoanAmount)
                  : '연소득 미입력',
              subText: '연소득 기준 상환능력 한도',
            },
            {
              label: '총 필요 자기자본 (참고 취득세 포함)',
              value: formatWon(result.totalRequiredCashWithPurchase),
              subText: `참고 취득세 약 ${formatWon(result.estimatedAcquisitionTaxRef)} 포함`,
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="LTV·스트레스 DSR 분리 산출 및 1주택 참고 취득세 반영"
          inputSummary={[
            {label: '주택 매매가', value: formatWon(result.propertyPrice)},
            {label: 'LTV / DSR 한도', value: `${formatWon(result.ltvMaxLoanAmount)} / ${result.dsrMaxLoanAmount !== null ? formatWon(result.dsrMaxLoanAmount) : '-'}`},
            {label: '실행 대출금', value: formatWon(result.appliedLoanForRepayment)},
            {label: '대출 금리', value: `연 ${formatNumber(rateStr ? Number(rateStr) : 0, 2)}%`},
          ]}
        />
      )}
    </div>
  );
}
