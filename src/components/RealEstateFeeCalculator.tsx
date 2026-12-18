import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {
  RealEstateFeeResult,
  RealEstatePropertyType,
  RealEstateTransactionType,
} from '../types/expandedCalculators';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateRealEstateFee} from '../utils/realEstateCalculations';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function RealEstateFeeCalculator() {
  const [propertyType, setPropertyType] = useState<RealEstatePropertyType>('housing');
  const [transactionType, setTransactionType] = useState<RealEstateTransactionType>('sale');
  const [amountStr, setAmountStr] = useState('500,000,000');
  const [monthlyRentStr, setMonthlyRentStr] = useState('800,000');
  const [agreedRateStr, setAgreedRateStr] = useState('');
  const [includeVat, setIncludeVat] = useState(true);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<RealEstateFeeResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const transactionAmount = parseNumberInput(amountStr);
    const monthlyRent =
      transactionType === 'monthly'
        ? monthlyRentStr.trim() === ''
          ? 0
          : parseNumberInput(monthlyRentStr)
        : 0;
    const agreedRatePercent =
      agreedRateStr.trim() === '' ? null : parseNumberInput(agreedRateStr);

    if (!Number.isFinite(transactionAmount) || transactionAmount < 0) {
      setErrorMsg('거래 금액(또는 보증금)을 0원 이상 입력해 주세요.');
      return;
    }
    if (transactionType === 'monthly' && (!Number.isFinite(monthlyRent) || monthlyRent <= 0)) {
      setErrorMsg('월세 금액을 1원 이상 입력해 주세요.');
      return;
    }
    if (agreedRatePercent !== null && (!Number.isFinite(agreedRatePercent) || agreedRatePercent < 0)) {
      setErrorMsg('협의 요율은 0% 이상 숫자로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateRealEstateFee({
        propertyType,
        transactionType,
        transactionAmount,
        monthlyRent,
        agreedRatePercent,
        includeVat,
        vatRatePercent: 10,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setPropertyType('housing');
    setTransactionType('sale');
    setAmountStr('500,000,000');
    setMonthlyRentStr('800,000');
    setAgreedRateStr('');
    setIncludeVat(true);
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
          <h2 className="text-xl font-bold text-[#273444]">부동산 중개보수 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            매매·전세·월세와 주택·주거용 오피스텔·상가·토지 유형에 따른 법정 상한요율·상한액, 협의 보수 및 부가가치세(10%)를 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <span className="block text-sm font-semibold text-[#273444]">부동산 유형</span>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                {id: 'housing' as const, label: '주택 (아파트·빌라)'},
                {id: 'officetel_residential' as const, label: '주거용 오피스텔'},
                {id: 'commercial_land' as const, label: '상가·토지 (0.9%)'},
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPropertyType(item.id);
                    markDirty();
                  }}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    propertyType === item.id
                      ? 'border-[#438B96] bg-[#EDF6F7] text-[#285E67] ring-1 ring-[#438B96]'
                      : 'border-[#CBD5E1] bg-white text-[#273444]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#273444]">거래 유형</span>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {[
                {id: 'sale' as const, label: '매매'},
                {id: 'jeonse' as const, label: '전세'},
                {id: 'monthly' as const, label: '월세'},
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTransactionType(item.id);
                    if (item.id === 'sale') setAmountStr('500,000,000');
                    if (item.id === 'jeonse') setAmountStr('300,000,000');
                    if (item.id === 'monthly') setAmountStr('20,000,000');
                    markDirty();
                  }}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    transactionType === item.id
                      ? 'border-[#263B53] bg-[#263B53] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#273444]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <NumberInputField
            id="re-fee-amount"
            label={
              transactionType === 'sale'
                ? '매매 거래 금액'
                : transactionType === 'jeonse'
                  ? '전세 보증금'
                  : '월세 보증금'
            }
            unit="원"
            value={amountStr}
            onChange={(v) => {
              setAmountStr(v);
              markDirty();
            }}
            presets={
              transactionType === 'sale'
                ? [
                    {label: '3억', value: '300,000,000'},
                    {label: '5억', value: '500,000,000'},
                    {label: '9억', value: '900,000,000'},
                    {label: '12억', value: '1,200,000,000'},
                  ]
                : transactionType === 'jeonse'
                  ? [
                      {label: '2억', value: '200,000,000'},
                      {label: '3억', value: '300,000,000'},
                      {label: '6억', value: '600,000,000'},
                    ]
                  : [
                      {label: '1,000만', value: '10,000,000'},
                      {label: '3,000만', value: '30,000,000'},
                      {label: '5,000만', value: '50,000,000'},
                    ]
            }
          />

          {transactionType === 'monthly' && (
            <NumberInputField
              id="re-fee-rent"
              label="월세 금액"
              unit="원"
              value={monthlyRentStr}
              onChange={(v) => {
                setMonthlyRentStr(v);
                markDirty();
              }}
              helperText="환산보증금(보증금+월세×100)이 5천만 원 미만이면 월세×70을 적용합니다."
            />
          )}

          <NumberInputField
            id="re-fee-agreed-rate"
            label="협의 요율 직접 입력 (비워두면 법정 상한요율)"
            unit="%"
            allowDecimal
            value={agreedRateStr}
            onChange={(v) => {
              setAgreedRateStr(v);
              markDirty();
            }}
            placeholder="자동 (법정 상한)"
            helperText="상한요율 이내에서 공인중개사와 협의한 요율이 있다면 입력하세요."
          />

          <div className="flex items-center pt-6">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] px-4 py-3 text-sm font-semibold text-[#273444]">
              <input
                type="checkbox"
                checked={includeVat}
                onChange={(e) => {
                  setIncludeVat(e.target.checked);
                  markDirty();
                }}
                className="h-4 w-4 accent-[#263B53]"
              />
              <span>일반과세자 부가가치세(10%) 별도 합산 표시</span>
            </label>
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
          title="부동산 중개보수 계산 결과"
          primaryLabel={includeVat ? '예상 총 지불액 (부가세 포함)' : '중개보수 (부가세 별도)'}
          primaryValue={formatWon(includeVat ? result.totalFeeWithVat : result.baseBrokerageFee)}
          primarySubText={`중개보수 ${formatWon(result.baseBrokerageFee)} (${formatNumber(
            result.appliedRatePercent,
            2
          )}%) + 부가세 ${formatWon(result.vatAmount)} · 법정 상한보수 ${formatWon(
            result.statutoryMaxFee
          )}`}
          isStale={isStale}
          metrics={[
            {
              label: '계산 기준 거래금액',
              value: formatWon(result.calculatedBaseAmount),
              subText:
                result.conversionUsed100vs70 === 'x70'
                  ? '월세 5천만 미만 (×70 적용)'
                  : result.conversionUsed100vs70 === 'x100'
                    ? '월세 환산보증금 (×100 적용)'
                    : '거래가액 기준',
            },
            {
              label: '법정 상한요율 / 상한보수',
              value: `${formatNumber(result.maxRatePercent, 2)}% / ${formatWon(result.statutoryMaxFee)}`,
              subText: result.capLimitAmount
                ? `법정 한도액 ${formatWon(result.capLimitAmount)}`
                : '상한요율 이내 협의 가능',
            },
            {
              label: '부가가치세 (10% 별도)',
              value: formatWon(result.vatAmount),
              subText: includeVat ? '일반과세 중개업소 기준 합산' : '미포함 선택',
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="공인중개사법 시행규칙 및 시·도 조례 상한요율 기준 (일반과세 10% 부가세 별도)"
          inputSummary={[
            {label: '거래 기준금액', value: formatWon(result.calculatedBaseAmount)},
            {label: '적용 요율', value: `${formatNumber(result.appliedRatePercent, 2)}% (상한 ${formatNumber(result.maxRatePercent, 2)}%)`},
            {label: '중개보수 / 부가세', value: `${formatWon(result.baseBrokerageFee)} / ${formatWon(result.vatAmount)}`},
          ]}
        />
      )}
    </div>
  );
}
