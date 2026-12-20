import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {DiscountCalcMode, DiscountCalcResult} from '../types/lifeUtilityCalculators';
import {calculateDiscount} from '../utils/lifeUtilityCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function DiscountCalculator() {
  const [mode, setMode] = useState<DiscountCalcMode>('rate_to_price');
  const [originalPriceStr, setOriginalPriceStr] = useState('120,000');
  const [discountPercentStr, setDiscountPercentStr] = useState('25');
  const [extraCouponStr, setExtraCouponStr] = useState('10');
  const [salePriceStr, setSalePriceStr] = useState('81,000');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<DiscountCalcResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const originalPrice = parseNumberInput(originalPriceStr);
    const discountPercent = parseNumberInput(discountPercentStr);
    const extraCouponPercent =
      extraCouponStr.trim() === '' ? 0 : parseNumberInput(extraCouponStr);
    const salePrice = parseNumberInput(salePriceStr);

    if (!Number.isFinite(originalPrice) || originalPrice <= 0) {
      setErrorMsg('원래 가격(정가)을 1원 이상 입력해 주세요.');
      return;
    }

    if (mode === 'rate_to_price') {
      if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) {
        setErrorMsg('기본 할인율은 0% ~ 100% 범위로 입력해 주세요.');
        return;
      }
      if (
        !Number.isFinite(extraCouponPercent) ||
        extraCouponPercent < 0 ||
        extraCouponPercent > 100
      ) {
        setErrorMsg('추가 쿠폰 할인율은 0% ~ 100% 범위로 입력해 주세요.');
        return;
      }
    } else if (!Number.isFinite(salePrice) || salePrice < 0) {
      setErrorMsg('실제 판매 가격을 0원 이상 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateDiscount({
        mode,
        originalPrice,
        discountPercent: Number.isFinite(discountPercent) ? discountPercent : 0,
        extraCouponPercent: Number.isFinite(extraCouponPercent) ? extraCouponPercent : 0,
        salePrice: Number.isFinite(salePrice) ? salePrice : 0,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setMode('rate_to_price');
    setOriginalPriceStr('120,000');
    setDiscountPercentStr('25');
    setExtraCouponStr('10');
    setSalePriceStr('81,000');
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
          <h2 className="text-xl font-bold text-[#273444]">할인율·최종가격 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            할인율(중복 쿠폰 포함) 적용 후 최종 결제 금액을 구하거나, 정가와 판매가로 실제 할인율을 역산합니다.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 max-w-md">
          <button
            type="button"
            onClick={() => {
              setMode('rate_to_price');
              setResult(null);
              setErrorMsg(null);
            }}
            className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'rate_to_price'
                ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            할인율 → 최종가격
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('price_to_rate');
              setResult(null);
              setErrorMsg(null);
            }}
            className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'price_to_rate'
                ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            판매가 → 할인율 역산
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="discount-original"
            label="정가 (원래 가격)"
            unit="원"
            value={originalPriceStr}
            onChange={(v) => {
              setOriginalPriceStr(v);
              markDirty();
            }}
            presets={[
              {label: '5만', value: '50,000'},
              {label: '10만', value: '100,000'},
              {label: '30만', value: '300,000'},
            ]}
          />

          {mode === 'rate_to_price' ? (
            <>
              <NumberInputField
                id="discount-rate"
                label="기본 할인율"
                unit="%"
                allowDecimal
                value={discountPercentStr}
                onChange={(v) => {
                  setDiscountPercentStr(v);
                  markDirty();
                }}
                presets={[
                  {label: '10%', value: '10'},
                  {label: '20%', value: '20'},
                  {label: '30%', value: '30'},
                  {label: '50%', value: '50'},
                ]}
              />

              <NumberInputField
                id="discount-extra"
                label="추가 쿠폰 할인율 (선택)"
                unit="%"
                allowDecimal
                value={extraCouponStr}
                onChange={(v) => {
                  setExtraCouponStr(v);
                  markDirty();
                }}
                helperText="중복 쿠폰이 없으면 0을 입력하거나 비워두세요. 1차 할인가에 순차 적용됩니다."
                presets={[
                  {label: '없음 (0%)', value: '0'},
                  {label: '5%', value: '5'},
                  {label: '10%', value: '10'},
                ]}
              />
            </>
          ) : (
            <NumberInputField
              id="discount-sale-price"
              label="실제 판매 가격"
              unit="원"
              value={salePriceStr}
              onChange={(v) => {
                setSalePriceStr(v);
                markDirty();
              }}
            />
          )}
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
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title="할인율·최종가격 계산 결과"
          primaryLabel={result.mode === 'rate_to_price' ? '최종 결제 금액' : '실제 적용 할인율'}
          primaryValue={
            result.mode === 'rate_to_price'
              ? formatWon(result.finalPrice)
              : `${formatNumber(result.effectiveDiscountPercent, 2)}%`
          }
          primarySubText={
            result.mode === 'rate_to_price'
              ? `정가 ${formatWon(result.originalPrice)}에서 총 ${formatWon(result.totalSavedAmount)} (${formatNumber(result.effectiveDiscountPercent, 2)}%) 할인`
              : `정가 ${formatWon(result.originalPrice)} 대비 ${formatWon(result.totalSavedAmount)} 절약`
          }
          metrics={[
            {label: '원래 가격(정가)', value: formatWon(result.originalPrice)},
            {label: '총 할인 금액', value: formatWon(result.totalSavedAmount)},
            {
              label: '체감 할인율',
              value: `${formatNumber(result.effectiveDiscountPercent, 2)}%`,
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {label: '정가', value: formatWon(result.originalPrice)},
            ...(result.mode === 'rate_to_price'
              ? [
                  {label: '기본 할인율', value: `${discountPercentStr}%`},
                  {label: '추가 쿠폰', value: `${extraCouponStr || '0'}%`},
                ]
              : [{label: '판매가', value: formatWon(result.finalPrice)}]),
          ]}
          basisInfo="순차 중복 할인 산식 (정가 × (1 - r1) × (1 - r2))"
          isStale={isStale}
        />
      )}
    </div>
  );
}
