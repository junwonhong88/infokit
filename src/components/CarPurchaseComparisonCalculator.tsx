import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {
  CarConditionType,
  CarPurchaseComparisonResult,
} from '../types/expandedCalculators';
import {calculateCarPurchaseComparison} from '../utils/automotiveCalculations';
import {formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function CarPurchaseComparisonCalculator() {
  const [conditionType, setConditionType] = useState<CarConditionType>('new');
  const [vehiclePriceStr, setVehiclePriceStr] = useState('42,000,000');
  const [holdingMonthsStr, setHoldingMonthsStr] = useState('48');
  const [expectedResaleStr, setExpectedResaleStr] = useState('22,000,000');

  const [cashTaxStr, setCashTaxStr] = useState('2,670,000');
  const [instDownStr, setInstDownStr] = useState('10,000,000');
  const [instRateStr, setInstRateStr] = useState('5.5');
  const [instMonthsStr, setInstMonthsStr] = useState('48');
  const [instTaxStr, setInstTaxStr] = useState('2,670,000');

  const [leasePrepayStr, setLeasePrepayStr] = useState('5,000,000');
  const [leaseMonthlyStr, setLeaseMonthlyStr] = useState('620,000');
  const [leaseResidualEndStr, setLeaseResidualEndStr] = useState('0');
  const [leaseIncludesInsurance, setLeaseIncludesInsurance] = useState(false);
  const [leaseIncludesTax, setLeaseIncludesTax] = useState(true);

  const [rentPrepayStr, setRentPrepayStr] = useState('5,000,000');
  const [rentMonthlyStr, setRentMonthlyStr] = useState('680,000');

  const [annualInsuranceStr, setAnnualInsuranceStr] = useState('1,000,000');
  const [annualTaxStr, setAnnualTaxStr] = useState('520,000');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CarPurchaseComparisonResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const vehiclePrice = parseNumberInput(vehiclePriceStr);
    const holdingMonths = Math.round(parseNumberInput(holdingMonthsStr));
    const expectedResaleValue = parseNumberInput(expectedResaleStr);
    const cashPurchaseTax = parseNumberInput(cashTaxStr);
    const installmentDownPayment = parseNumberInput(instDownStr);
    const installmentRatePercent = parseNumberInput(instRateStr);
    const installmentMonths = Math.round(parseNumberInput(instMonthsStr));
    const installmentPurchaseTax = parseNumberInput(instTaxStr);
    const leaseDepositOrPrepay = parseNumberInput(leasePrepayStr);
    const leaseMonthlyFee = parseNumberInput(leaseMonthlyStr);
    const leaseResidualBuyoutOrEnd = parseNumberInput(leaseResidualEndStr);
    const rentDepositOrPrepay = parseNumberInput(rentPrepayStr);
    const rentMonthlyFee = parseNumberInput(rentMonthlyStr);

    const parsedIns = annualInsuranceStr.trim() ? parseNumberInput(annualInsuranceStr) : NaN;
    const parsedTax = annualTaxStr.trim() ? parseNumberInput(annualTaxStr) : NaN;

    if (!Number.isFinite(vehiclePrice) || vehiclePrice <= 0) {
      setErrorMsg('차량 가격을 1원 이상 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(holdingMonths) || holdingMonths < 12 || holdingMonths > 120) {
      setErrorMsg('비교 보유 기간을 12 ~ 120개월 사이로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(installmentMonths) || installmentMonths <= 0) {
      setErrorMsg('할부 개월 수를 1개월 이상 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateCarPurchaseComparison({
        vehiclePrice,
        conditionType,
        holdingMonths,
        expectedResaleValue:
          Number.isFinite(expectedResaleValue) && expectedResaleValue >= 0
            ? expectedResaleValue
            : 0,
        cashPurchaseTax:
          Number.isFinite(cashPurchaseTax) && cashPurchaseTax >= 0 ? cashPurchaseTax : 0,
        installmentDownPayment:
          Number.isFinite(installmentDownPayment) && installmentDownPayment >= 0
            ? installmentDownPayment
            : 0,
        installmentRatePercent:
          Number.isFinite(installmentRatePercent) && installmentRatePercent >= 0
            ? installmentRatePercent
            : 0,
        installmentMonths,
        installmentPurchaseTax:
          Number.isFinite(installmentPurchaseTax) && installmentPurchaseTax >= 0
            ? installmentPurchaseTax
            : 0,
        leaseDepositOrPrepay:
          Number.isFinite(leaseDepositOrPrepay) && leaseDepositOrPrepay >= 0
            ? leaseDepositOrPrepay
            : 0,
        leaseMonthlyFee:
          Number.isFinite(leaseMonthlyFee) && leaseMonthlyFee >= 0 ? leaseMonthlyFee : 0,
        leaseResidualBuyoutOrEnd:
          Number.isFinite(leaseResidualBuyoutOrEnd) && leaseResidualBuyoutOrEnd >= 0
            ? leaseResidualBuyoutOrEnd
            : 0,
        rentDepositOrPrepay:
          Number.isFinite(rentDepositOrPrepay) && rentDepositOrPrepay >= 0
            ? rentDepositOrPrepay
            : 0,
        rentMonthlyFee:
          Number.isFinite(rentMonthlyFee) && rentMonthlyFee >= 0 ? rentMonthlyFee : 0,
        annualInsuranceOwned: Number.isFinite(parsedIns) && parsedIns > 0 ? parsedIns : null,
        annualTaxOwned: Number.isFinite(parsedTax) && parsedTax > 0 ? parsedTax : null,
        leaseIncludesInsurance,
        leaseIncludesTax,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setConditionType('new');
    setVehiclePriceStr('42,000,000');
    setHoldingMonthsStr('48');
    setExpectedResaleStr('22,000,000');
    setCashTaxStr('2,670,000');
    setInstDownStr('10,000,000');
    setInstRateStr('5.5');
    setInstMonthsStr('48');
    setInstTaxStr('2,670,000');
    setLeasePrepayStr('5,000,000');
    setLeaseMonthlyStr('620,000');
    setLeaseResidualEndStr('0');
    setLeaseIncludesInsurance(false);
    setLeaseIncludesTax(true);
    setRentPrepayStr('5,000,000');
    setRentMonthlyStr('680,000');
    setAnnualInsuranceStr('1,000,000');
    setAnnualTaxStr('520,000');
    setErrorMsg(null);
    setResult(null);
    setIsStale(false);
  };

  const bestOption = result?.options.find((o) => o.key === result.lowestNetCostOptionKey);

  return (
    <div>
      <form
        onSubmit={handleCalculate}
        noValidate
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">
            신차·중고차 구매방식 비교 계산기 (현금·할부·리스·장기렌트)
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            동일한 보유 기간 동안 현금 일시불, 할부, 리스, 장기렌트의 총 지출과 만기 예상 매각가를 반영한 순비용을 비교합니다. 미입력 항목은 임의 추정 없이 제외 내역으로 투명하게 안내합니다.
          </p>
        </div>

        {/* 공통 기본 조건 */}
        <div className="mt-6">
          <h3 className="text-sm font-bold text-[#273444]">1. 공통 차량 및 보유 조건</h3>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:max-w-xs">
            {(
              [
                {id: 'new', label: '신차 비교'},
                {id: 'used', label: '중고차 비교'},
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setConditionType(opt.id);
                  markDirty();
                }}
                className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  conditionType === opt.id
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
            <NumberInputField
              id="car-comp-price"
              label="차량 가격"
              unit="원"
              value={vehiclePriceStr}
              onChange={(v) => {
                setVehiclePriceStr(v);
                markDirty();
              }}
            />
            <NumberInputField
              id="car-comp-months"
              label="비교 보유 기간"
              unit="개월"
              value={holdingMonthsStr}
              onChange={(v) => {
                setHoldingMonthsStr(v);
                markDirty();
              }}
              presets={[
                {label: '36개월', value: '36'},
                {label: '48개월', value: '48'},
                {label: '60개월', value: '60'},
              ]}
            />
            <NumberInputField
              id="car-comp-resale"
              label="보유 종료 시 예상 매각가 (현금·할부)"
              unit="원"
              value={expectedResaleStr}
              onChange={(v) => {
                setExpectedResaleStr(v);
                markDirty();
              }}
              helperText="반납형 리스·렌트는 0원 차감, 현금·할부는 매각 회수가로 차감"
            />
            <NumberInputField
              id="car-comp-ins"
              label="연간 자동차보험료 (선택)"
              unit="원"
              value={annualInsuranceStr}
              onChange={(v) => {
                setAnnualInsuranceStr(v);
                markDirty();
              }}
              helperText="0 또는 비우면 현금·할부·보험별도 리스에서 제외 항목으로 표시됩니다."
            />
            <NumberInputField
              id="car-comp-tax"
              label="연간 자동차세 (선택)"
              unit="원"
              value={annualTaxStr}
              onChange={(v) => {
                setAnnualTaxStr(v);
                markDirty();
              }}
              helperText="0 또는 비우면 해당 계산에서 제외 처리됩니다."
            />
          </div>
        </div>

        {/* 방식별 세부 조건 */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/55 p-5">
            <h3 className="text-sm font-bold text-[#273444]">2. 현금 &amp; 할부 구매 조건</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberInputField
                id="car-comp-cash-tax"
                label="현금 취등록세"
                unit="원"
                value={cashTaxStr}
                onChange={(v) => {
                  setCashTaxStr(v);
                  markDirty();
                }}
              />
              <NumberInputField
                id="car-comp-inst-tax"
                label="할부 취등록세"
                unit="원"
                value={instTaxStr}
                onChange={(v) => {
                  setInstTaxStr(v);
                  markDirty();
                }}
              />
              <NumberInputField
                id="car-comp-inst-down"
                label="할부 선수금"
                unit="원"
                value={instDownStr}
                onChange={(v) => {
                  setInstDownStr(v);
                  markDirty();
                }}
              />
              <NumberInputField
                id="car-comp-inst-rate"
                label="할부 연 금리"
                unit="%"
                allowDecimal
                value={instRateStr}
                onChange={(v) => {
                  setInstRateStr(v);
                  markDirty();
                }}
              />
              <NumberInputField
                id="car-comp-inst-months"
                label="할부 상환 기간"
                unit="개월"
                value={instMonthsStr}
                onChange={(v) => {
                  setInstMonthsStr(v);
                  markDirty();
                }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/55 p-5">
            <h3 className="text-sm font-bold text-[#273444]">3. 리스 &amp; 장기렌트 견적 조건</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberInputField
                id="car-comp-lease-prepay"
                label="리스 선납금·초기비용"
                unit="원"
                value={leasePrepayStr}
                onChange={(v) => {
                  setLeasePrepayStr(v);
                  markDirty();
                }}
              />
              <NumberInputField
                id="car-comp-lease-monthly"
                label="월 리스료"
                unit="원"
                value={leaseMonthlyStr}
                onChange={(v) => {
                  setLeaseMonthlyStr(v);
                  markDirty();
                }}
              />
              <NumberInputField
                id="car-comp-lease-end"
                label="리스 반납·정산 추가비용"
                unit="원"
                value={leaseResidualEndStr}
                onChange={(v) => {
                  setLeaseResidualEndStr(v);
                  markDirty();
                }}
              />
              <NumberInputField
                id="car-comp-rent-prepay"
                label="장기렌트 선납금·초기비용"
                unit="원"
                value={rentPrepayStr}
                onChange={(v) => {
                  setRentPrepayStr(v);
                  markDirty();
                }}
              />
              <NumberInputField
                id="car-comp-rent-monthly"
                label="월 장기렌트료 (보험·세금 포함)"
                unit="원"
                value={rentMonthlyStr}
                onChange={(v) => {
                  setRentMonthlyStr(v);
                  markDirty();
                }}
              />
              <div className="space-y-2 pt-1 text-xs font-medium text-[#273444]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={leaseIncludesInsurance}
                    onChange={(e) => {
                      setLeaseIncludesInsurance(e.target.checked);
                      markDirty();
                    }}
                    className="h-4 w-4 accent-[#263B53]"
                  />
                  <span>리스료에 보험료 포함</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={leaseIncludesTax}
                    onChange={(e) => {
                      setLeaseIncludesTax(e.target.checked);
                      markDirty();
                    }}
                    className="h-4 w-4 accent-[#263B53]"
                  />
                  <span>리스료에 자동차세 포함</span>
                </label>
              </div>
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
            <span>4가지 방식 비교하기</span>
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

      {result && bestOption && (
        <CalculationResultSection
          title={`차량 구매방식 비교 결과 (${result.holdingMonths}개월 보유)`}
          primaryLabel={`${result.holdingMonths}개월 순비용 기준 가장 유리한 방식`}
          primaryValue={`${bestOption.label} (${formatWon(bestOption.netHoldingCost)})`}
          primarySubText={result.excludedItemsNotice}
          isStale={isStale}
          metrics={result.options.slice(0, 3).map((opt) => ({
            label: opt.label,
            value: formatWon(opt.netHoldingCost),
            subText: `총 지출 ${formatWon(opt.grossTotalSpend)}${
              opt.resaleCredit > 0 ? ` · 매각가 -${formatWon(opt.resaleCredit)}` : ''
            }`,
          }))}
          steps={result.steps}
          notes={result.notes}
          basisInfo="보유 기간 총 지출 및 만기 매각 회수금 기준 비교 (세무·경비처리 별도)"
          inputSummary={[
            {label: '차량구분 / 가격', value: `${conditionType === 'new' ? '신차' : '중고차'} · ${vehiclePriceStr}원`},
            {label: '보유기간 / 잔존가', value: `${result.holdingMonths}개월 · 매각가 ${expectedResaleStr}원`},
            {label: '최저 순비용 방식', value: bestOption.label},
          ]}
          middleSlot={
            <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
              <div className="border-b border-[#E2E8F0] px-4 py-3 text-sm font-bold text-[#273444]">
                구매방식별 비용 및 포함·제외 항목 상세 비교
              </div>
              <table className="min-w-full divide-y divide-[#E2E8F0] text-xs sm:text-sm">
                <thead className="bg-[#F4F6F8] text-[#718096]">
                  <tr>
                    <th className="px-3.5 py-2.5 text-left font-semibold">구매 방식</th>
                    <th className="px-3.5 py-2.5 text-right font-semibold">월 지출(참고)</th>
                    <th className="px-3.5 py-2.5 text-right font-semibold">총 지출</th>
                    <th className="px-3.5 py-2.5 text-right font-semibold">예상 매각가</th>
                    <th className="px-3.5 py-2.5 text-right font-semibold">보유 순비용</th>
                    <th className="px-3.5 py-2.5 text-left font-semibold">미입력 제외 항목</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {result.options.map((opt) => {
                    const isWinner = opt.key === result.lowestNetCostOptionKey;
                    return (
                      <tr key={opt.key} className={isWinner ? 'bg-[#ECF7F2]/60' : undefined}>
                        <td className="px-3.5 py-2.5 font-bold text-[#273444]">
                          {opt.label}
                          {isWinner && (
                            <span className="ml-2 text-xs font-bold text-[#31966B]">(최저)</span>
                          )}
                          <p className="mt-0.5 text-xs font-normal text-[#718096]">
                            {opt.includedSummary}
                          </p>
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono-num text-[#273444]">
                          {formatWon(opt.monthlyOutflow)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono-num text-[#273444]">
                          {formatWon(opt.grossTotalSpend)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono-num text-[#31966B]">
                          {opt.resaleCredit > 0 ? `-${formatWon(opt.resaleCredit)}` : '없음(반납)'}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-mono-num font-bold text-[#263B53]">
                          {formatWon(opt.netHoldingCost)}
                        </td>
                        <td className="px-3.5 py-2.5 text-xs text-[#718096]">
                          {opt.excludedItems.length > 0 ? opt.excludedItems.join(', ') : '없음 (모두 반영)'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          }
        />
      )}
    </div>
  );
}
