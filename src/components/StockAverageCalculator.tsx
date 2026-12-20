import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {
  StockAddMode,
  StockAverageResult,
  StockCurrency,
} from '../types/stage2FinanceAuto';
import {calculateStockAverage} from '../utils/financeConsumerCalculations';
import {formatNumber, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function StockAverageCalculator() {
  const [currency, setCurrency] = useState<StockCurrency>('KRW');
  const [existingPriceStr, setExistingPriceStr] = useState('75,000');
  const [existingSharesStr, setExistingSharesStr] = useState('100');
  const [addMode, setAddMode] = useState<StockAddMode>('by-shares');
  const [additionalPriceStr, setAdditionalPriceStr] = useState('55,000');
  const [additionalSharesStr, setAdditionalSharesStr] = useState('100');
  const [additionalBudgetStr, setAdditionalBudgetStr] = useState('5,500,000');
  const [currentPriceStr, setCurrentPriceStr] = useState('60,000');
  const [buyFeeStr, setBuyFeeStr] = useState('0.015');
  const [sellFeeTaxStr, setSellFeeTaxStr] = useState('0.165');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<StockAverageResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const unitLabel = currency === 'USD' ? '$' : '원';

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const formatMoney = (val: number, maxFrac = currency === 'USD' ? 2 : 0) => {
    if (currency === 'USD') {
      return `$${val.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: Math.max(2, maxFrac),
      })}`;
    }
    return `${val.toLocaleString('ko-KR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: maxFrac,
    })}원`;
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const existingAvgPrice = parseNumberInput(existingPriceStr || '0');
    const existingShares = parseNumberInput(existingSharesStr || '0');
    const additionalPrice = parseNumberInput(additionalPriceStr);
    const additionalShares = parseNumberInput(additionalSharesStr || '0');
    const additionalBudget = parseNumberInput(additionalBudgetStr || '0');
    const currentPrice = currentPriceStr.trim()
      ? parseNumberInput(currentPriceStr)
      : null;
    const buyFeePercent = parseNumberInput(buyFeeStr || '0');
    const sellFeeTaxPercent = parseNumberInput(sellFeeTaxStr || '0');

    if (!Number.isFinite(existingAvgPrice) || existingAvgPrice < 0) {
      setErrorMsg('기존 평균 매입단가는 0 이상 숫자로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(existingShares) || existingShares < 0) {
      setErrorMsg('기존 보유 수량은 0 이상 숫자로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(additionalPrice) || additionalPrice <= 0) {
      setErrorMsg('추가 매수 단가는 0보다 큰 숫자로 입력해 주세요.');
      return;
    }
    if (addMode === 'by-shares' && (!Number.isFinite(additionalShares) || additionalShares < 0)) {
      setErrorMsg('추가 매수 수량은 0 이상 숫자로 입력해 주세요.');
      return;
    }
    if (addMode === 'by-budget' && (!Number.isFinite(additionalBudget) || additionalBudget < 0)) {
      setErrorMsg('추가 투자 금액은 0 이상 숫자로 입력해 주세요.');
      return;
    }
    if (currentPrice !== null && (!Number.isFinite(currentPrice) || currentPrice <= 0)) {
      setErrorMsg('현재 주가는 비워 두거나 0보다 큰 금액을 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(buyFeePercent) || buyFeePercent < 0 || !Number.isFinite(sellFeeTaxPercent) || sellFeeTaxPercent < 0) {
      setErrorMsg('수수료 및 세율은 0% 이상 숫자로 입력해 주세요.');
      return;
    }

    try {
      setErrorMsg(null);
      setResult(
        calculateStockAverage({
          currency,
          existingAvgPrice,
          existingShares,
          addMode,
          additionalPrice,
          additionalShares,
          additionalBudget,
          currentPrice,
          buyFeePercent,
          sellFeeTaxPercent,
        })
      );
      setIsStale(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '입력값을 다시 확인해 주세요.');
    }
  };

  const handleReset = () => {
    setCurrency('KRW');
    setExistingPriceStr('75,000');
    setExistingSharesStr('100');
    setAddMode('by-shares');
    setAdditionalPriceStr('55,000');
    setAdditionalSharesStr('100');
    setAdditionalBudgetStr('5,500,000');
    setCurrentPriceStr('60,000');
    setBuyFeeStr('0.015');
    setSellFeeTaxStr('0.165');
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
            주식 물타기·평균 매입단가 계산기
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            기존 보유 주식과 추가 매수(수량 또는 투자 예산)를 합산해 새 평균 매입단가, 총 매입원금, 현재 주가 기준 평가손익과 수수료 반영 손익분기 단가를 계산합니다.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#718096]">통화 단위:</span>
            {(['KRW', 'USD'] as const).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => {
                  setCurrency(cur);
                  if (cur === 'USD' && existingPriceStr === '75,000') {
                    setExistingPriceStr('150');
                    setExistingSharesStr('20');
                    setAdditionalPriceStr('120');
                    setAdditionalSharesStr('20');
                    setAdditionalBudgetStr('2,400');
                    setCurrentPriceStr('130');
                    setBuyFeeStr('0.25');
                    setSellFeeTaxStr('0.25');
                  } else if (cur === 'KRW' && existingPriceStr === '150') {
                    setExistingPriceStr('75,000');
                    setExistingSharesStr('100');
                    setAdditionalPriceStr('55,000');
                    setAdditionalSharesStr('100');
                    setAdditionalBudgetStr('5,500,000');
                    setCurrentPriceStr('60,000');
                    setBuyFeeStr('0.015');
                    setSellFeeTaxStr('0.165');
                  }
                  markDirty();
                }}
                className={`min-h-[36px] rounded-xl border px-3 py-1 text-xs font-semibold transition-colors ${
                  currency === cur
                    ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429D]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                {cur === 'KRW' ? '국내 주식 (원)' : '해외 주식 ($)'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAddMode('by-shares');
                markDirty();
              }}
              className={`min-h-[36px] rounded-xl border px-3 py-1 text-xs font-semibold transition-colors ${
                addMode === 'by-shares'
                  ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429D]'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
              }`}
            >
              추가 수량(주) 입력
            </button>
            <button
              type="button"
              onClick={() => {
                setAddMode('by-budget');
                markDirty();
              }}
              className={`min-h-[36px] rounded-xl border px-3 py-1 text-xs font-semibold transition-colors ${
                addMode === 'by-budget'
                  ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429D]'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
              }`}
            >
              추가 투자금액 입력
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="text-sm font-bold text-[#263B53]">1. 현재 보유 내역</p>
            <NumberInputField
              id="stock-existing-price"
              label="기존 평균 매입단가"
              unit={unitLabel}
              allowDecimal
              value={existingPriceStr}
              onChange={(v) => {
                setExistingPriceStr(v);
                markDirty();
              }}
            />
            <NumberInputField
              id="stock-existing-shares"
              label="기존 보유 수량"
              unit="주"
              allowDecimal
              value={existingSharesStr}
              onChange={(v) => {
                setExistingSharesStr(v);
                markDirty();
              }}
            />
          </div>

          <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="text-sm font-bold text-[#263B53]">2. 추가 매수 계획</p>
            <NumberInputField
              id="stock-add-price"
              label="추가 매수 예정 단가"
              unit={unitLabel}
              allowDecimal
              value={additionalPriceStr}
              onChange={(v) => {
                setAdditionalPriceStr(v);
                markDirty();
              }}
            />
            {addMode === 'by-shares' ? (
              <NumberInputField
                id="stock-add-shares"
                label="추가 매수 수량"
                unit="주"
                allowDecimal
                value={additionalSharesStr}
                onChange={(v) => {
                  setAdditionalSharesStr(v);
                  markDirty();
                }}
              />
            ) : (
              <NumberInputField
                id="stock-add-budget"
                label="추가 투자 예산 금액"
                unit={unitLabel}
                allowDecimal
                value={additionalBudgetStr}
                onChange={(v) => {
                  setAdditionalBudgetStr(v);
                  markDirty();
                }}
              />
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          <NumberInputField
            id="stock-current-price"
            label="현재 주가 (평가손익 계산 · 선택)"
            unit={unitLabel}
            allowDecimal
            value={currentPriceStr}
            onChange={(v) => {
              setCurrentPriceStr(v);
              markDirty();
            }}
          />
          <NumberInputField
            id="stock-buy-fee"
            label="매수 수수료율 (%)"
            unit="%"
            allowDecimal
            value={buyFeeStr}
            onChange={(v) => {
              setBuyFeeStr(v);
              markDirty();
            }}
          />
          <NumberInputField
            id="stock-sell-tax"
            label="매도 수수료 + 거래세 (%)"
            unit="%"
            allowDecimal
            value={sellFeeTaxStr}
            onChange={(v) => {
              setSellFeeTaxStr(v);
              markDirty();
            }}
          />
        </div>

        <p className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs leading-relaxed text-[#718096]">
          투자 유의 안내: 본 계산기는 가중평균 매입단가를 계산하는 단순 산술 도구이며, 특정 종목에 대한 매수·추가 매수·보유 권유나 투자 자문을 제공하지 않습니다.
        </p>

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
          title="주식 물타기·평균 매입단가 계산 결과"
          primaryLabel="물타기 후 평균 매입단가 (순수 매입 기준)"
          primaryValue={formatMoney(result.newAvgPriceWithoutFee, 2)}
          primarySubText={`총 ${formatNumber(result.totalShares, 4)}주 보유 · 총 매입원금 ${formatMoney(result.totalPrincipalWithoutFee)} (수수료·세금 포함 손익분기 약 ${formatMoney(result.breakEvenSellPrice, 2)})`}
          metrics={[
            {label: '총 보유 수량', value: `${formatNumber(result.totalShares, 4)}주`},
            {label: '총 매입원금', value: formatMoney(result.totalPrincipalWithoutFee)},
            {
              label: '단가 변화',
              value: `${result.avgPriceDropAmount > 0 ? '+' : ''}${formatMoney(result.avgPriceDropAmount, 2)} (${result.avgPriceDropPercent}%)`,
            },
          ]}
          middleSlot={
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                <h4 className="text-sm font-bold text-[#273444]">매입원금 및 손익분기 요약</h4>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#718096]">기존 보유 금액 ({formatNumber(result.existingShares, 4)}주)</dt>
                    <dd className="font-mono-num font-semibold text-[#273444]">
                      {formatMoney(result.existingPrincipal)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#718096]">추가 매수 금액 ({formatNumber(result.additionalShares, 4)}주)</dt>
                    <dd className="font-mono-num font-semibold text-[#273444]">
                      {formatMoney(result.additionalPrincipal)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#718096]">추정 매수 수수료</dt>
                    <dd className="font-mono-num text-[#718096]">
                      {formatMoney(result.additionalBuyFee, 2)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-[#E2E8F0] pt-2">
                    <dt className="font-semibold text-[#273444]">수수료·세금 포함 손익분기 단가</dt>
                    <dd className="font-mono-num font-bold text-[#263B53]">
                      약 {formatMoney(result.breakEvenSellPrice, 2)}
                    </dd>
                  </div>
                </dl>
              </div>

              {result.currentPrice !== null &&
                result.currentValuation !== null &&
                result.unrealizedPnl !== null &&
                result.unrealizedReturnPercent !== null && (
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                    <h4 className="text-sm font-bold text-[#273444]">
                      현재 주가({formatMoney(result.currentPrice, 2)}) 기준 평가손익
                    </h4>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#718096]">총 평가금액</dt>
                        <dd className="font-mono-num font-semibold text-[#273444]">
                          {formatMoney(result.currentValuation)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#718096]">예상 평가손익 (원금 대비)</dt>
                        <dd
                          className={`font-mono-num font-bold ${
                            result.unrealizedPnl >= 0 ? 'text-[#2563EB]' : 'text-[#DC2626]'
                          }`}
                        >
                          {result.unrealizedPnl >= 0 ? '+' : ''}
                          {formatMoney(result.unrealizedPnl)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-t border-[#E2E8F0] pt-2">
                        <dt className="font-semibold text-[#273444]">물타기 후 수익률</dt>
                        <dd
                          className={`font-mono-num font-bold ${
                            result.unrealizedReturnPercent >= 0 ? 'text-[#2563EB]' : 'text-[#DC2626]'
                          }`}
                        >
                          {result.unrealizedReturnPercent >= 0 ? '+' : ''}
                          {formatNumber(result.unrealizedReturnPercent, 2)}%
                          {result.previousLossPercentAtCurrent !== null
                            ? ` (기존 ${formatNumber(result.previousLossPercentAtCurrent, 2)}%)`
                            : ''}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {label: '기존 보유', value: `${formatMoney(result.existingAvgPrice, 2)} × ${formatNumber(result.existingShares, 4)}주`},
            {label: '추가 매수', value: `${formatMoney(result.additionalPrice, 2)} × ${formatNumber(result.additionalShares, 4)}주`},
          ]}
          basisInfo="가중평균 매입단가 산술 공식 (투자 자문 아님)"
          isStale={isStale}
        />
      )}
    </div>
  );
}
