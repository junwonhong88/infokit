import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {
  DividendCalculatorResult,
  DividendFrequency,
  DividendTaxPreset,
} from '../types/stage2FinanceAuto';
import {calculateDividend} from '../utils/financeConsumerCalculations';
import {formatNumber, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function DividendCalculator() {
  const [currency, setCurrency] = useState<'KRW' | 'USD'>('KRW');
  const [shareCountStr, setShareCountStr] = useState('500');
  const [dividendPerShareStr, setDividendPerShareStr] = useState('1,800');
  const [sharePriceStr, setSharePriceStr] = useState('45,000');
  const [payoutFrequency, setPayoutFrequency] = useState<DividendFrequency>('4');
  const [taxPreset, setTaxPreset] = useState<DividendTaxPreset>('standard_154');
  const [customTaxRateStr, setCustomTaxRateStr] = useState('15.4');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<DividendCalculatorResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const unitLabel = currency === 'USD' ? '$' : '원';

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const formatMoney = (val: number, forceDigits?: number) => {
    const digits = forceDigits ?? (currency === 'USD' ? 2 : 0);
    if (currency === 'USD') {
      return `$${val.toLocaleString('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })}`;
    }
    return `${Math.round(val).toLocaleString('ko-KR')}원`;
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const shareCount = parseNumberInput(shareCountStr);
    const dividendPerShareAnnual = parseNumberInput(dividendPerShareStr);
    const sharePrice = sharePriceStr.trim() ? parseNumberInput(sharePriceStr) : null;
    const customTaxRatePercent = parseNumberInput(customTaxRateStr || '0');

    if (!Number.isFinite(shareCount) || shareCount <= 0) {
      setErrorMsg('보유 주식 수는 0보다 큰 수량으로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(dividendPerShareAnnual) || dividendPerShareAnnual < 0) {
      setErrorMsg('주당 연간 배당금은 0 이상의 숫자로 입력해 주세요.');
      return;
    }
    if (sharePrice !== null && (!Number.isFinite(sharePrice) || sharePrice <= 0)) {
      setErrorMsg('주당 매입단가(현재가)는 비워 두거나 0보다 큰 금액을 입력해 주세요.');
      return;
    }
    if (
      taxPreset === 'custom' &&
      (!Number.isFinite(customTaxRatePercent) || customTaxRatePercent < 0 || customTaxRatePercent > 100)
    ) {
      setErrorMsg('직접 입력 세율은 0% ~ 100% 범위로 입력해 주세요.');
      return;
    }

    try {
      setErrorMsg(null);
      setResult(
        calculateDividend({
          currency,
          shareCount,
          dividendPerShareAnnual,
          sharePrice,
          payoutFrequency,
          taxPreset,
          customTaxRatePercent,
        })
      );
      setIsStale(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '입력값을 다시 확인해 주세요.');
    }
  };

  const handleReset = () => {
    setCurrency('KRW');
    setShareCountStr('500');
    setDividendPerShareStr('1,800');
    setSharePriceStr('45,000');
    setPayoutFrequency('4');
    setTaxPreset('standard_154');
    setCustomTaxRateStr('15.4');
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
            배당금·배당수익률 계산기
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            보유 수량과 주당 연간 배당금, 적용 세율 가정을 입력해 세전·세후 예상 배당금, 월 평균·분기별 배당 수령액과 세후 배당수익률을 계산합니다.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-[#718096]">통화 단위:</span>
          {(['KRW', 'USD'] as const).map((cur) => (
            <button
              key={cur}
              type="button"
              onClick={() => {
                setCurrency(cur);
                if (cur === 'USD' && dividendPerShareStr === '1,800') {
                  setShareCountStr('200');
                  setDividendPerShareStr('3.2');
                  setSharePriceStr('80');
                  setTaxPreset('us_150');
                } else if (cur === 'KRW' && dividendPerShareStr === '3.2') {
                  setShareCountStr('500');
                  setDividendPerShareStr('1,800');
                  setSharePriceStr('45,000');
                  setTaxPreset('standard_154');
                }
                markDirty();
              }}
              className={`min-h-[36px] rounded-xl border px-3 py-1 text-xs font-semibold transition-colors ${
                currency === cur
                  ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429D]'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
              }`}
            >
              {cur === 'KRW' ? '원화 배당 (원)' : '달러 배당 ($)'}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <NumberInputField
            id="div-share-count"
            label="보유 주식 수량"
            unit="주"
            allowDecimal
            value={shareCountStr}
            onChange={(v) => {
              setShareCountStr(v);
              markDirty();
            }}
            presets={[
              {label: '100주', value: '100'},
              {label: '500주', value: '500'},
              {label: '1,000주', value: '1,000'},
            ]}
          />
          <NumberInputField
            id="div-per-share"
            label="1주당 연간 배당금 (세전)"
            unit={unitLabel}
            allowDecimal
            value={dividendPerShareStr}
            onChange={(v) => {
              setDividendPerShareStr(v);
              markDirty();
            }}
          />
          <NumberInputField
            id="div-share-price"
            label="주당 매입가·현재가 (수익률 계산 · 선택)"
            unit={unitLabel}
            allowDecimal
            value={sharePriceStr}
            onChange={(v) => {
              setSharePriceStr(v);
              markDirty();
            }}
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <span className="block text-sm font-semibold text-[#273444]">배당 지급 주기</span>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(
                [
                  {id: '1', label: '연 1회'},
                  {id: '2', label: '연 2회(반기)'},
                  {id: '4', label: '연 4회(분기)'},
                  {id: '12', label: '연 12회(월)'},
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPayoutFrequency(item.id);
                    markDirty();
                  }}
                  className={`min-h-[42px] rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors ${
                    payoutFrequency === item.id
                      ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429D]'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#273444]">배당소득세율 가정 선택</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(
                [
                  {id: 'standard_154', label: '국내 일반 과세 (15.4%)'},
                  {id: 'us_150', label: '미국 현지 원천징수 (15%)'},
                  {id: 'tax_free_0', label: '비과세·ISA 한도 등 (0%)'},
                  {id: 'custom', label: '직접 세율 입력 (%)'},
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTaxPreset(item.id);
                    markDirty();
                  }}
                  className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    taxPreset === item.id
                      ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429D]'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {taxPreset === 'custom' && (
              <div className="mt-3 max-w-xs">
                <NumberInputField
                  id="div-custom-tax"
                  label="적용 세율 직접 입력"
                  unit="%"
                  allowDecimal
                  value={customTaxRateStr}
                  onChange={(v) => {
                    setCustomTaxRateStr(v);
                    markDirty();
                  }}
                />
              </div>
            )}
          </div>
        </div>

        <p className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs leading-relaxed text-[#718096]">
          안내: 선택한 세율 가정(15.4% · 15% · 비과세 등)에 기반한 참고용 시뮬레이션이며, 기업의 실제 배당 지급 여부나 미래 수익률을 보장하지 않습니다.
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
          title="배당금·배당수익률 계산 결과"
          primaryLabel={`연간 세후 예상 배당금 (${result.appliedTaxLabel})`}
          primaryValue={formatMoney(result.annualAfterTaxDividend)}
          primarySubText={`세전 연 ${formatMoney(result.annualGrossDividend)} - 세금 ${formatMoney(result.annualTaxAmount)} · 월 평균 약 ${formatMoney(result.monthlyAverageAfterTax)}`}
          metrics={[
            {label: '1회 지급 시 세후 수령액', value: `${formatMoney(result.perPayoutAfterTax)} (${result.payoutFrequencyLabel.split(' ')[1] ?? ''})`},
            {label: '월 평균 세후 환산', value: formatMoney(result.monthlyAverageAfterTax)},
            {
              label: '세후 배당수익률',
              value:
                result.afterTaxYieldPercent !== null
                  ? `${formatNumber(result.afterTaxYieldPercent, 2)}% (세전 ${formatNumber(result.grossYieldPercent ?? 0, 2)}%)`
                  : '주가 미입력',
            },
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h4 className="text-sm font-bold text-[#273444]">기간별 예상 배당금 (세후 기준)</h4>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="text-xs text-[#718096]">월 평균 (÷12)</p>
                  <p className="mt-1 font-mono-num text-sm font-bold text-[#263B53]">
                    {formatMoney(result.monthlyAverageAfterTax)}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="text-xs text-[#718096]">분기 평균 (÷4)</p>
                  <p className="mt-1 font-mono-num text-sm font-bold text-[#263B53]">
                    {formatMoney(result.quarterlyAverageAfterTax)}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="text-xs text-[#718096]">회당 수령액 ({result.payoutFrequencyLabel})</p>
                  <p className="mt-1 font-mono-num text-sm font-bold text-[#263B53]">
                    {formatMoney(result.perPayoutAfterTax)}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="text-xs text-[#718096]">연간 총 세후</p>
                  <p className="mt-1 font-mono-num text-sm font-bold text-[#5B429D]">
                    {formatMoney(result.annualAfterTaxDividend)}
                  </p>
                </div>
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {label: '보유 수량', value: `${formatNumber(result.shareCount, 4)}주`},
            {label: '주당 연 배당금', value: formatMoney(result.dividendPerShareAnnual, 2)},
            {label: '적용 세율 가정', value: result.appliedTaxLabel},
          ]}
          basisInfo="선택 세율 가정 기반 참고용 계산 (미래 배당 미보장)"
          isStale={isStale}
        />
      )}
    </div>
  );
}
