import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import {CAR_ACQUISITION_TAX_RATES} from '../config/automotiveRates';
import type {
  CarAcquisitionTaxResult,
  CarConditionType,
  CarReductionType,
  CarVehicleCategory,
} from '../types/expandedCalculators';
import {calculateCarAcquisitionTax} from '../utils/automotiveCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function CarAcquisitionTaxCalculator() {
  const [conditionType, setConditionType] = useState<CarConditionType>('new');
  const [priceStr, setPriceStr] = useState('35,000,000');
  const [vehicleCategory, setVehicleCategory] = useState<CarVehicleCategory>('non_biz_passenger');
  const [reductionType, setReductionType] = useState<CarReductionType>('none');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CarAcquisitionTaxResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const vehiclePrice = parseNumberInput(priceStr);
    if (!Number.isFinite(vehiclePrice) || vehiclePrice <= 0) {
      setErrorMsg('차량 과세표준 가격(공급가액/매매가)을 1원 이상 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateCarAcquisitionTax({
        conditionType,
        vehiclePrice,
        vehicleCategory,
        reductionType,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setConditionType('new');
    setPriceStr('35,000,000');
    setVehicleCategory('non_biz_passenger');
    setReductionType('none');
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
          <h2 className="text-xl font-bold text-[#273444]">자동차 취득세 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            신차·중고차와 차종별 세율(승용 7%·경차 4%·화물 5%·영업용 4%) 및 경차·전기차(2026년 140만 원)·다자녀 감면을 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <span className="block text-sm font-semibold text-[#273444]">신차 / 중고차 구분</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setConditionType('new');
                  markDirty();
                }}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-semibold ${
                  conditionType === 'new'
                    ? 'border-[#D88942] bg-[#FBF4ED] text-[#8E531A] ring-1 ring-[#D88942]'
                    : 'border-[#CBD5E1] bg-white text-[#273444]'
                }`}
              >
                신차 (공급가액 기준)
              </button>
              <button
                type="button"
                onClick={() => {
                  setConditionType('used');
                  markDirty();
                }}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-semibold ${
                  conditionType === 'used'
                    ? 'border-[#D88942] bg-[#FBF4ED] text-[#8E531A] ring-1 ring-[#D88942]'
                    : 'border-[#CBD5E1] bg-white text-[#273444]'
                }`}
              >
                중고차 (매매·시가표준)
              </button>
            </div>
          </div>

          <NumberInputField
            id="car-acq-price"
            label={
              conditionType === 'new'
                ? '차량 공급가액 (부가세 제외)'
                : '중고차 과세표준 (매매가와 시가표준 중 큰 금액)'
            }
            unit="원"
            value={priceStr}
            onChange={(v) => {
              setPriceStr(v);
              markDirty();
            }}
            helperText={
              conditionType === 'new'
                ? '차량 소비자가(VAT 포함)를 아실 경우 [소비자가 ÷ 1.1] 금액이 과세표준 공급가액입니다.'
                : '중고차는 실제 신고 매매가와 시가표준액 중 높은 금액에 세율이 적용됩니다.'
            }
            presets={[
              {label: '1,800만', value: '18,000,000'},
              {label: '3,500만', value: '35,000,000'},
              {label: '5,000만', value: '50,000,000'},
            ]}
          />
        </div>

        <div className="mt-6">
          <span className="block text-sm font-semibold text-[#273444]">차종 및 용도 선택</span>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(Object.keys(CAR_ACQUISITION_TAX_RATES) as CarVehicleCategory[]).map((key) => {
              const spec = CAR_ACQUISITION_TAX_RATES[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setVehicleCategory(key);
                    if (key === 'compact_passenger') {
                      setReductionType('compact');
                    } else if (reductionType === 'compact') {
                      setReductionType('none');
                    }
                    markDirty();
                  }}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${
                    vehicleCategory === key
                      ? 'border-[#D88942] bg-[#FBF4ED] ring-1 ring-[#D88942]'
                      : 'border-[#CBD5E1] bg-white hover:bg-[#F4F6F8]'
                  }`}
                >
                  <p className="text-sm font-bold text-[#273444]">{spec.label}</p>
                  <p className="mt-1 text-xs text-[#718096]">{spec.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <label htmlFor="car-acq-reduction" className="block text-sm font-semibold text-[#273444]">
            취득세 감면 대상 선택 (중복 시 가장 유리한 1개만 적용)
          </label>
          <select
            id="car-acq-reduction"
            value={reductionType}
            onChange={(e) => {
              setReductionType(e.target.value as CarReductionType);
              markDirty();
            }}
            className="mt-2 h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm font-semibold text-[#273444]"
          >
            <option value="none">감면 해당 없음 (일반 과세)</option>
            {vehicleCategory === 'compact_passenger' && (
              <option value="compact">경차 감면 (최대 75만 원 한도)</option>
            )}
            <option value="ev_hydrogen">
              전기차·수소차 감면 (최대 140만 원 · 2026.12.31까지)
            </option>
            <option value="multi_child_2">
              다자녀 가구 (18세 미만 2자녀 · 50% 감면, 일반 승용 최대 70만 원)
            </option>
            <option value="multi_child_3_passenger">
              다자녀 가구 (18세 미만 3자녀+ · 일반 승용 최대 140만 원)
            </option>
            <option value="multi_child_3_7plus">
              다자녀 가구 (18세 미만 3자녀+ · 7인승 이상 승용·15인승 이하 승합 전액/85%)
            </option>
          </select>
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
          title="자동차 취득세 계산 결과"
          primaryLabel="최종 예상 자동차 취득세"
          primaryValue={formatWon(result.finalAcquisitionTax)}
          primarySubText={`과세표준 ${formatWon(result.vehiclePrice)} · 산출세액 ${formatWon(
            result.rawTax
          )} - 감면 ${formatWon(result.reductionAmount)} (실효 세율 약 ${formatNumber(
            result.effectiveRatePercent,
            2
          )}%)`}
          isStale={isStale}
          metrics={[
            {
              label: `감면 전 산출세액 (${result.baseRatePercent}%)`,
              value: formatWon(result.rawTax),
              subText: '차종별 기본 세율',
            },
            {
              label: '적용 감면 금액',
              value: `-${formatWon(result.reductionAmount)}`,
              subText: result.reductionLabel,
            },
            {
              label: '최종 취득세',
              value: formatWon(result.finalAcquisitionTax),
              subText: '지자체 공채 할인 별도',
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="2026년 지방세법·지방세특례제한법 제22조의2 기준"
          inputSummary={[
            {label: '과세표준 가격', value: formatWon(result.vehiclePrice)},
            {label: '적용 감면', value: result.reductionLabel},
            {label: '최종 취득세', value: formatWon(result.finalAcquisitionTax)},
          ]}
        />
      )}
    </div>
  );
}
