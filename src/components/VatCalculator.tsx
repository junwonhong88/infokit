import React, {useState} from 'react';
import {ArrowLeftRight, Calculator, Info, RotateCcw} from 'lucide-react';
import {VAT_TAX_CONFIG} from '../config/taxInsuranceRates';
import type {VatCalcMode, VatResult, VatRoundingMode} from '../types/calculator';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateVat} from '../utils/taxInsuranceCalculations';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

interface VatErrors {
  amount?: string;
  vatRatePercent?: string;
  form?: string;
}

export function VatCalculator() {
  const [mode, setMode] = useState<VatCalcMode>('supply_to_total');
  const [amountStr, setAmountStr] = useState<string>('');
  const [vatRateStr, setVatRateStr] = useState<string>('10');
  const [roundingMode, setRoundingMode] = useState<VatRoundingMode>('round');

  const [errors, setErrors] = useState<VatErrors>({});
  const [result, setResult] = useState<VatResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleToggleMode = () => {
    const nextMode: VatCalcMode =
      mode === 'supply_to_total' ? 'total_to_supply' : 'supply_to_total';
    setMode(nextMode);
    setErrors((prev) => ({...prev, amount: undefined, form: undefined}));
    markDirty();
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const amount = parseNumberInput(amountStr);
    const vatRatePercent = vatRateStr.trim() === '' ? 10 : parseNumberInput(vatRateStr);
    const nextErrors: VatErrors = {};

    if (!Number.isFinite(amount) || amount <= 0) {
      nextErrors.amount =
        mode === 'supply_to_total'
          ? '공급가액(부가세 별도 금액)을 1원 이상 숫자로 입력해 주세요.'
          : '합계금액(부가세 포함 금액)을 1원 이상 숫자로 입력해 주세요.';
    }
    if (!Number.isFinite(vatRatePercent) || vatRatePercent < 0 || vatRatePercent > 100) {
      nextErrors.vatRatePercent = '부가세율은 0~100% 범위로 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateVat({
      mode,
      amount,
      vatRatePercent,
      roundingMode,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setMode('supply_to_total');
    setAmountStr('');
    setVatRateStr('10');
    setRoundingMode('round');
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
          <h2 className="text-xl font-bold text-[#273444]">부가가치세 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            공급가액 기준 부가세·합계 계산과 부가세 포함 합계금액 기준 공급가액·부가세 역산을 간편하게 전환해 계산합니다.
          </p>
        </div>

        {/* 계산 방식 전환 (부가세 별도 ↔ 부가세 포함) */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#273444]">
              계산 기준 (부가세 별도 · 포함 전환)
            </span>
            <button
              type="button"
              onClick={handleToggleMode}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F4F6F8] px-3 py-1.5 text-xs font-semibold text-[#263B53] transition-colors hover:bg-[#E8EFF5]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>방향 전환</span>
            </button>
          </div>

          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode('supply_to_total');
                setErrors((prev) => ({...prev, amount: undefined, form: undefined}));
                markDirty();
              }}
              className={`flex flex-col items-start rounded-xl border px-4 py-3 text-left transition-colors ${
                mode === 'supply_to_total'
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
              }`}
            >
              <span className="text-sm font-bold">공급가액 입력 → 부가세·합계 계산</span>
              <span
                className={`mt-0.5 text-xs ${
                  mode === 'supply_to_total' ? 'text-white/80' : 'text-[#718096]'
                }`}
              >
                부가세 별도(VAT 별도) 견적·세금계산서 발행 시
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('total_to_supply');
                setErrors((prev) => ({...prev, amount: undefined, form: undefined}));
                markDirty();
              }}
              className={`flex flex-col items-start rounded-xl border px-4 py-3 text-left transition-colors ${
                mode === 'total_to_supply'
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
              }`}
            >
              <span className="text-sm font-bold">합계금액 입력 → 공급가액·부가세 역산</span>
              <span
                className={`mt-0.5 text-xs ${
                  mode === 'total_to_supply' ? 'text-white/80' : 'text-[#718096]'
                }`}
              >
                부가세 포함(VAT 포함) 결제·영수증 역산 시
              </span>
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="vat-amount"
            label={
              mode === 'supply_to_total'
                ? '공급가액 (부가세 별도 금액)'
                : '합계금액 (부가세 포함 금액)'
            }
            value={amountStr}
            onChange={(val) => {
              setAmountStr(val);
              setErrors((prev) => ({...prev, amount: undefined, form: undefined}));
              markDirty();
            }}
            unit="원"
            placeholder={mode === 'supply_to_total' ? '예: 1,000,000' : '예: 1,100,000'}
            error={errors.amount}
            presets={
              mode === 'supply_to_total'
                ? [
                    {label: '10만원', value: '100,000'},
                    {label: '50만원', value: '500,000'},
                    {label: '100만원', value: '1,000,000'},
                    {label: '500만원', value: '5,000,000'},
                  ]
                : [
                    {label: '11만원', value: '110,000'},
                    {label: '55만원', value: '550,000'},
                    {label: '110만원', value: '1,100,000'},
                    {label: '550만원', value: '5,500,000'},
                  ]
            }
          />

          <div className="space-y-4">
            <NumberInputField
              id="vat-rate"
              label="부가세율 (일반과세자 기본 10%)"
              value={vatRateStr}
              onChange={(val) => {
                setVatRateStr(val);
                setErrors((prev) => ({...prev, vatRatePercent: undefined, form: undefined}));
                markDirty();
              }}
              unit="%"
              allowDecimal
              placeholder="10"
              error={errors.vatRatePercent}
              helperText="국내 일반과세자 표준세율은 10%이며, 영세율 거래 등은 0%를 입력할 수 있습니다."
            />

            <div>
              <span className="block text-xs font-semibold text-[#273444]">
                1원 미만 단수 처리 기준
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRoundingMode('round');
                    markDirty();
                  }}
                  className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    roundingMode === 'round'
                      ? 'border-[#31966B] bg-[#ECF7F2] text-[#1D4B43] ring-1 ring-[#31966B]'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  원 단위 반올림 (표준)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRoundingMode('floor');
                    markDirty();
                  }}
                  className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    roundingMode === 'floor'
                      ? 'border-[#31966B] bg-[#ECF7F2] text-[#1D4B43] ring-1 ring-[#31966B]'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  원 단위 버림 (절사)
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] p-4 text-xs leading-relaxed text-[#718096]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#31966B]" aria-hidden="true" />
          <p>
            <strong>안내:</strong> 기본 세율 10%는 일반과세자 기준입니다.{' '}
            <strong className="text-[#273444]">면세사업자</strong>(부가세 없음) 및{' '}
            <strong className="text-[#273444]">간이과세자</strong>(업종별 부가가치율 15%~40% 적용)는 별도 과세 기준이 적용됩니다.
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
          title="부가가치세 계산 결과"
          primaryLabel={
            result.mode === 'supply_to_total'
              ? '합계금액 (부가세 포함)'
              : '공급가액 (부가세 제외)'
          }
          primaryValue={
            result.mode === 'supply_to_total'
              ? formatWon(result.totalAmount)
              : formatWon(result.supplyAmount)
          }
          primarySubText={`공급가액 ${formatWon(result.supplyAmount)} + 부가가치세(${formatNumber(
            result.vatRatePercent,
            1
          )}%) ${formatWon(result.vatAmount)} = 합계 ${formatWon(result.totalAmount)}`}
          isStale={isStale}
          notice={{
            tone: 'info',
            title: '일반과세자 10% 기준 · 면세 및 간이과세 별도 안내',
            description:
              '면세 재화·용역에는 부가가치세가 부과되지 않으며, 간이과세자는 세금계산서 발급 대상 여부 및 업종별 부가가치율에 따라 실제 납부 세액이 달라집니다.',
          }}
          metrics={[
            {
              label: '공급가액 (VAT 제외)',
              value: formatWon(result.supplyAmount),
              subText: '세금계산서 공급가액 항목',
            },
            {
              label: `부가가치세 (${formatNumber(result.vatRatePercent, 1)}%)`,
              value: formatWon(result.vatAmount),
              subText: result.roundingMode === 'floor' ? '원 단위 버림 기준' : '원 단위 반올림 기준',
            },
            {
              label: '합계금액 (VAT 포함)',
              value: formatWon(result.totalAmount),
              subText: '공급가액 + 부가가치세',
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo={VAT_TAX_CONFIG.referenceNote}
          inputSummary={[
            {
              label: '계산 방식',
              value:
                result.mode === 'supply_to_total'
                  ? '공급가액 → 합계금액'
                  : '합계금액 → 공급가액 역산',
            },
            {label: '입력 금액', value: formatWon(result.inputAmount)},
            {label: '적용 세율', value: `${formatNumber(result.vatRatePercent, 1)}%`},
            {
              label: '단수 처리',
              value: result.roundingMode === 'floor' ? '원 단위 버림' : '원 단위 반올림',
            },
          ]}
        />
      )}
    </div>
  );
}
