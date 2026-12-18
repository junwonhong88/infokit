import React, {useState} from 'react';
import {Calculator, Info, RotateCcw} from 'lucide-react';
import {FREELANCER_WITHHOLDING_CONFIG} from '../config/taxInsuranceRates';
import type {FreelancerTaxResult} from '../types/calculator';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateFreelancerTax} from '../utils/taxInsuranceCalculations';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

interface FreelancerTaxErrors {
  paymentAmount?: string;
  form?: string;
}

export function FreelancerTaxCalculator() {
  const [paymentAmountStr, setPaymentAmountStr] = useState<string>('');
  const [applyWithholding, setApplyWithholding] = useState<boolean>(true);
  const [truncateBelow10Won, setTruncateBelow10Won] = useState<boolean>(true);

  const [errors, setErrors] = useState<FreelancerTaxErrors>({});
  const [result, setResult] = useState<FreelancerTaxResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const paymentAmount = parseNumberInput(paymentAmountStr);
    const nextErrors: FreelancerTaxErrors = {};

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      nextErrors.paymentAmount = '지급 금액(세전 계약 금액)을 1원 이상 숫자로 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateFreelancerTax({
      paymentAmount,
      applyWithholding,
      truncateBelow10Won,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setPaymentAmountStr('');
    setApplyWithholding(true);
    setTruncateBelow10Won(true);
    setErrors({});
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
          <h2 className="text-xl font-bold text-[#273444]">프리랜서 3.3% 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            외주·강연·자문·용역 등 인적용역 지급 금액을 입력해 소득세 3%와 지방소득세 0.3%(총 3.3%) 원천징수액과 실제 수령액을 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="freelancer-payment-amount"
            label="지급 금액 (계약·세전 금액)"
            value={paymentAmountStr}
            onChange={(val) => {
              setPaymentAmountStr(val);
              setErrors((prev) => ({...prev, paymentAmount: undefined, form: undefined}));
              markDirty();
            }}
            unit="원"
            placeholder="예: 2,000,000"
            error={errors.paymentAmount}
            helperText="원천징수 전 약정된 총 용역비(지급액)를 원 단위로 입력하세요."
            presets={[
              {label: '50만원', value: '500,000'},
              {label: '100만원', value: '1,000,000'},
              {label: '200만원', value: '2,000,000'},
              {label: '350만원', value: '3,500,000'},
            ]}
          />

          <div className="space-y-4">
            <div>
              <span className="block text-sm font-semibold text-[#273444]">
                원천징수 적용 여부 (3.3%)
              </span>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setApplyWithholding(true);
                    markDirty();
                  }}
                  className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                    applyWithholding
                      ? 'border-[#263B53] bg-[#263B53] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  3.3% 원천징수 적용
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setApplyWithholding(false);
                    markDirty();
                  }}
                  className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                    !applyWithholding
                      ? 'border-[#263B53] bg-[#263B53] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  원천징수 미적용
                </button>
              </div>
              <p className="mt-2 text-xs text-[#718096]">
                개인사업자 간 세금계산서 발행 등 원천징수 대상이 아닌 경우에는 미적용을 선택하세요.
              </p>
            </div>

            {applyWithholding && (
              <div className="rounded-xl border border-[#CFEAD9] bg-[#ECF7F2]/60 px-4 py-3">
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={truncateBelow10Won}
                    onChange={(e) => {
                      setTruncateBelow10Won(e.target.checked);
                      markDirty();
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#31966B]"
                  />
                  <span className="text-xs leading-relaxed text-[#273444]">
                    <strong>원천세 10원 미만 절사 적용</strong> (국세청 홈택스 원천세 신고·납부 실무 기준 · 해제 시 1원 미만 버림 계산)
                  </span>
                </label>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] p-4 text-xs leading-relaxed text-[#718096]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#31966B]" aria-hidden="true" />
          <p>
            <strong>안내:</strong> 3.3% 원천징수(소득세 3% + 지방소득세 0.3%)는 인적용역 사업소득 지급 시 적용되는 일반적인 원천징수 방식입니다. 실제 최종 세액은 연간 소득·경비·공제에 따라 다음 해 5월{' '}
            <strong className="text-[#273444]">종합소득세 확정신고 결과와 다를 수 있습니다.</strong>
          </p>
        </div>

        {errors.form && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            {errors.form}
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#263B53] px-6 py-3.5 text-base font-bold text-white shadow-[0_2px_8px_rgba(38,59,83,0.16)] transition-colors hover:bg-[#1D2E42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/50 focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <Calculator className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>계산하기</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title="프리랜서 3.3% 원천징수 계산 결과"
          primaryLabel="실제 수령액 (원천징수 후 입금액)"
          primaryValue={formatWon(result.netPaymentAmount)}
          primarySubText={
            result.applyWithholding
              ? `지급 총액 ${formatWon(result.paymentAmount)}에서 원천징수 합계 ${formatWon(
                  result.totalWithholdingTax
                )}(약 ${formatNumber(result.effectiveWithholdingRatePercent, 2)}%) 공제 후 금액입니다.`
              : `원천징수 미적용으로 지급 총액 ${formatWon(result.paymentAmount)} 전액 수령 기준입니다.`
          }
          isStale={isStale}
          notice={{
            tone: result.below1000Notice ? 'warning' : 'info',
            title: result.below1000Notice
              ? '소득세 1,000원 미만 소액이지만 사업소득은 원천징수 대상입니다'
              : '3.3%는 예납적 원천징수이며 5월 종합소득세 정산과 다를 수 있습니다',
            description: result.below1000Notice
              ? '소득세법 제86조 소액부징수(세액 1,000원 미만 면제) 특례는 인적용역 사업소득(3.3%)에 적용되지 않으므로 소액이라도 원천징수하는 것이 원칙입니다.'
              : '지급처가 대신 납부한 3.3%는 기납부세액으로 반영되며, 다음 해 5월 종합소득세 신고 시 필요경비·인적공제를 반영한 결정세액과 비교해 환급 또는 추가 납부가 결정됩니다.',
          }}
          metrics={[
            {
              label: '소득세 (3%)',
              value: formatWon(result.incomeTax),
              subText: result.applyWithholding ? '지급액 × 3%' : '미적용',
            },
            {
              label: '지방소득세 (0.3%)',
              value: formatWon(result.localIncomeTax),
              subText: result.applyWithholding ? '소득세의 10%' : '미적용',
            },
            {
              label: '총 원천징수액 (3.3%)',
              value: formatWon(result.totalWithholdingTax),
              subText: result.applyWithholding
                ? `실효 공제율 ${formatNumber(result.effectiveWithholdingRatePercent, 2)}%`
                : '원천징수 0원',
            },
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
              <h4 className="text-sm font-bold text-[#273444]">지급 · 원천징수 상세 내역</h4>
              <div className="mt-3.5 divide-y divide-[#E2E8F0]/80 text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[#718096]">지급 금액 (세전 총액)</span>
                  <span className="font-mono-num font-bold text-[#273444]">
                    {formatWon(result.paymentAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[#718096]">사업소득세 (3.0%)</span>
                  <span className="font-mono-num font-semibold text-[#273444]">
                    -{formatWon(result.incomeTax)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[#718096]">지방소득세 (0.3%)</span>
                  <span className="font-mono-num font-semibold text-[#273444]">
                    -{formatWon(result.localIncomeTax)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="font-semibold text-[#273444]">총 원천징수액 (3.3%)</span>
                  <span className="font-mono-num font-bold text-[#B46917]">
                    -{formatWon(result.totalWithholdingTax)}
                  </span>
                </div>
                <div className="flex items-center justify-between bg-[#ECF7F2]/60 px-2 py-3 rounded-lg">
                  <span className="font-bold text-[#273444]">실제 수령액 (차감 후 지급액)</span>
                  <span className="font-mono-num text-base font-bold text-[#31966B]">
                    {formatWon(result.netPaymentAmount)}
                  </span>
                </div>
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          basisInfo={FREELANCER_WITHHOLDING_CONFIG.referenceNote}
          inputSummary={[
            {label: '지급 금액', value: formatWon(result.paymentAmount)},
            {
              label: '원천징수 여부',
              value: result.applyWithholding ? '3.3% 적용' : '미적용',
            },
            {
              label: '원단위 처리',
              value: result.truncateBelow10Won ? '10원 미만 절사' : '1원 미만 버림',
            },
          ]}
        />
      )}
    </div>
  );
}
