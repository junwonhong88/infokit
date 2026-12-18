import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import {DEPOSIT_TAX_CONFIGS} from '../config/financeRates';
import type {
  DepositInterestResult,
  DepositProductType,
  DepositTaxType,
  InterestCompoundingType,
} from '../types/expandedCalculators';
import {calculateDepositInterest} from '../utils/financeCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function DepositInterestCalculator() {
  const [productType, setProductType] = useState<DepositProductType>('deposit');
  const [amountStr, setAmountStr] = useState('10,000,000');
  const [termStr, setTermStr] = useState('12');
  const [rateStr, setRateStr] = useState('3.2');
  const [compoundingType, setCompoundingType] = useState<InterestCompoundingType>('simple');
  const [taxType, setTaxType] = useState<DepositTaxType>('normal_154');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<DepositInterestResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseNumberInput(amountStr);
    const termMonths = Math.round(parseNumberInput(termStr));
    const annualRatePercent = parseNumberInput(rateStr);

    if (!Number.isFinite(amount) || amount <= 0) {
      setErrorMsg(
        productType === 'deposit'
          ? '예치 금액을 1원 이상 입력해 주세요.'
          : '월 납입 금액을 1원 이상 입력해 주세요.'
      );
      return;
    }
    if (!Number.isFinite(termMonths) || termMonths < 1 || termMonths > 120) {
      setErrorMsg('가입 기간은 1개월 ~ 120개월 범위로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0 || annualRatePercent > 30) {
      setErrorMsg('연 이자율은 0% ~ 30% 범위로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateDepositInterest({
        productType,
        amount,
        termMonths,
        annualRatePercent,
        compoundingType,
        taxType,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setProductType('deposit');
    setAmountStr('10,000,000');
    setTermStr('12');
    setRateStr('3.2');
    setCompoundingType('simple');
    setTaxType('normal_154');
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
          <h2 className="text-xl font-bold text-[#273444]">예금·적금 이자 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            정기예금·정기적금의 단리·월복리 계산과 일반과세(15.4%)·2026년 세금우대·비과세(0%)별 세후 만기 수령액을 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <span className="block text-sm font-semibold text-[#273444]">상품 구분</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setProductType('deposit');
                  setAmountStr('10,000,000');
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  productType === 'deposit'
                    ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429E] ring-1 ring-[#8064C8]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                정기예금 (목돈 거치)
              </button>
              <button
                type="button"
                onClick={() => {
                  setProductType('installment');
                  setAmountStr('500,000');
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  productType === 'installment'
                    ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429E] ring-1 ring-[#8064C8]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                정기적금 (월 적립)
              </button>
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#273444]">이자 계산 방식</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCompoundingType('simple');
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  compoundingType === 'simple'
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                단리 (시중 표준)
              </button>
              <button
                type="button"
                onClick={() => {
                  setCompoundingType('compound');
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  compoundingType === 'compound'
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                월복리
              </button>
            </div>
          </div>

          <NumberInputField
            id="deposit-amount"
            label={productType === 'deposit' ? '예치 금액' : '월 납입 금액'}
            unit="원"
            value={amountStr}
            onChange={(v) => {
              setAmountStr(v);
              markDirty();
            }}
            presets={
              productType === 'deposit'
                ? [
                    {label: '500만', value: '5,000,000'},
                    {label: '1,000만', value: '10,000,000'},
                    {label: '3,000만', value: '30,000,000'},
                    {label: '5,000만', value: '50,000,000'},
                  ]
                : [
                    {label: '30만', value: '300,000'},
                    {label: '50만', value: '500,000'},
                    {label: '100만', value: '1,000,000'},
                    {label: '200만', value: '2,000,000'},
                  ]
            }
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <NumberInputField
              id="deposit-term"
              label="가입 기간"
              unit="개월"
              value={termStr}
              onChange={(v) => {
                setTermStr(v);
                markDirty();
              }}
              presets={[
                {label: '6개월', value: '6'},
                {label: '12개월', value: '12'},
                {label: '24개월', value: '24'},
              ]}
            />
            <NumberInputField
              id="deposit-rate"
              label="연 이자율"
              unit="%"
              allowDecimal
              value={rateStr}
              onChange={(v) => {
                setRateStr(v);
                markDirty();
              }}
              presets={[
                {label: '2.8%', value: '2.8'},
                {label: '3.2%', value: '3.2'},
                {label: '4.0%', value: '4'},
              ]}
            />
          </div>
        </div>

        <div className="mt-6">
          <span className="block text-sm font-semibold text-[#273444]">
            이자 과세 구분 (2026년 세제 기준 반영)
          </span>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(Object.keys(DEPOSIT_TAX_CONFIGS) as DepositTaxType[]).map((key) => {
              const spec = DEPOSIT_TAX_CONFIGS[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setTaxType(key);
                    markDirty();
                  }}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${
                    taxType === key
                      ? 'border-[#8064C8] bg-[#F3F0FA] ring-1 ring-[#8064C8]'
                      : 'border-[#CBD5E1] bg-white hover:bg-[#F4F6F8]'
                  }`}
                >
                  <p className="text-sm font-bold text-[#273444]">{spec.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#718096]">
                    {spec.description}
                  </p>
                </button>
              );
            })}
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
          title={`${result.productType === 'deposit' ? '정기예금' : '정기적금'} 이자 계산 결과`}
          primaryLabel="세후 만기 수령액"
          primaryValue={formatWon(result.maturityAmount)}
          primarySubText={`원금 합계 ${formatWon(result.totalPrincipal)} + 세후 이자 ${formatWon(
            result.afterTaxInterest
          )} (실질 세후 연 수익률 약 ${formatNumber(result.effectiveAfterTaxYieldPercent, 2)}%)`}
          isStale={isStale}
          metrics={[
            {
              label: '원금 합계',
              value: formatWon(result.totalPrincipal),
              subText:
                result.productType === 'deposit'
                  ? '일시 예치'
                  : `월 ${formatWon(result.amount)} × ${result.termMonths}개월`,
            },
            {
              label: '세전 이자 / 이자 세금',
              value: `${formatWon(result.preTaxInterest)} / -${formatWon(result.totalTax)}`,
              subText: `${result.taxLabel}`,
            },
            {
              label: '세후 실수령 이자',
              value: formatWon(result.afterTaxInterest),
              subText: `${result.compoundingType === 'simple' ? '단리' : '월복리'} · 연 ${formatNumber(result.annualRatePercent, 2)}%`,
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="이자소득 원천징수(10원 미만 절사) 및 2026년 조세특례제한법 반영"
          inputSummary={[
            {
              label: '상품 / 방식',
              value: `${result.productType === 'deposit' ? '정기예금' : '정기적금'} · ${
                result.compoundingType === 'simple' ? '단리' : '월복리'
              }`,
            },
            {label: '납입 원금', value: formatWon(result.totalPrincipal)},
            {label: '금리 / 기간', value: `연 ${formatNumber(result.annualRatePercent, 2)}% / ${result.termMonths}개월`},
            {label: '세금 구분', value: result.taxLabel},
          ]}
        />
      )}
    </div>
  );
}
