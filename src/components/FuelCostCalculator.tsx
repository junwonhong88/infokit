import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {FuelCostCalcMode, FuelCostResult} from '../types/lifeUtilityCalculators';
import {calculateFuelCost} from '../utils/lifeUtilityCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function FuelCostCalculator() {
  const [mode, setMode] = useState<FuelCostCalcMode>('trip_cost');
  const [isElectric, setIsElectric] = useState(false);
  const [distanceStr, setDistanceStr] = useState('120');
  const [efficiencyStr, setEfficiencyStr] = useState('13.5');
  const [usedFuelStr, setUsedFuelStr] = useState('35');
  const [fuelPriceStr, setFuelPriceStr] = useState('1,680');
  const [isRoundTrip, setIsRoundTrip] = useState(true);
  const [passengersStr, setPassengersStr] = useState('1');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<FuelCostResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const unitLabel = isElectric ? 'kWh' : 'L';

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleToggleElectric = (electric: boolean) => {
    setIsElectric(electric);
    if (electric) {
      setEfficiencyStr('5.5');
      setFuelPriceStr('340');
      setUsedFuelStr('40');
    } else {
      setEfficiencyStr('13.5');
      setFuelPriceStr('1,680');
      setUsedFuelStr('35');
    }
    setResult(null);
    setErrorMsg(null);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const distanceKm = parseNumberInput(distanceStr);
    const efficiencyKmPerUnit = parseNumberInput(efficiencyStr);
    const usedFuelUnits = parseNumberInput(usedFuelStr);
    const fuelPricePerUnit = parseNumberInput(fuelPriceStr);
    const passengers = Math.max(1, Math.round(parseNumberInput(passengersStr) || 1));

    if (!Number.isFinite(distanceKm) || distanceKm <= 0 || distanceKm > 1_000_000) {
      setErrorMsg('주행 거리를 0보다 큰 숫자로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(fuelPricePerUnit) || fuelPricePerUnit < 0 || fuelPricePerUnit > 100_000) {
      setErrorMsg('유가 또는 충전 단가를 올바르게 입력해 주세요.');
      return;
    }
    if (mode === 'trip_cost') {
      if (!Number.isFinite(efficiencyKmPerUnit) || efficiencyKmPerUnit <= 0 || efficiencyKmPerUnit > 100) {
        setErrorMsg('차량 연비(전비)를 0보다 큰 값으로 입력해 주세요.');
        return;
      }
    } else {
      if (!Number.isFinite(usedFuelUnits) || usedFuelUnits <= 0 || usedFuelUnits > 10000) {
        setErrorMsg('주유량 또는 충전량을 0보다 큰 값으로 입력해 주세요.');
        return;
      }
    }

    setErrorMsg(null);
    setResult(
      calculateFuelCost({
        mode,
        distanceKm,
        efficiencyKmPerUnit: Number.isFinite(efficiencyKmPerUnit) ? efficiencyKmPerUnit : 13.5,
        fuelPricePerUnit,
        usedFuelUnits: Number.isFinite(usedFuelUnits) ? usedFuelUnits : 35,
        isRoundTrip,
        passengers,
        isElectric,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setMode('trip_cost');
    setIsElectric(false);
    setDistanceStr('120');
    setEfficiencyStr('13.5');
    setUsedFuelStr('35');
    setFuelPriceStr('1,680');
    setIsRoundTrip(true);
    setPassengersStr('1');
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
          <h2 className="text-xl font-bold text-[#273444]">연비·주유비 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            목적지까지 필요한 주유비·전기충전비(왕복·N명 분담 포함)를 예상하거나, 주행거리와 주유량으로 내 차의 실제 연비를 계산합니다.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('trip_cost');
                setResult(null);
                setErrorMsg(null);
              }}
              className={`min-h-[44px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                mode === 'trip_cost'
                  ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
              }`}
            >
              주행 예상 주유비 계산
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('fuel_efficiency');
                setResult(null);
                setErrorMsg(null);
              }}
              className={`min-h-[44px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                mode === 'fuel_efficiency'
                  ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
              }`}
            >
              내 차 실제 연비 측정
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleToggleElectric(false)}
              className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                !isElectric
                  ? 'border-[#263B53] bg-[#E8EFF5] text-[#263B53]'
                  : 'border-[#CBD5E1] bg-white text-[#718096]'
              }`}
            >
              내연기관 (L)
            </button>
            <button
              type="button"
              onClick={() => handleToggleElectric(true)}
              className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                isElectric
                  ? 'border-[#263B53] bg-[#E8EFF5] text-[#263B53]'
                  : 'border-[#CBD5E1] bg-white text-[#718096]'
              }`}
            >
              전기차 (kWh)
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="fuel-distance"
            label={mode === 'trip_cost' && isRoundTrip ? '편도 주행 거리 (왕복 자동 ×2)' : '총 주행 거리'}
            unit="km"
            allowDecimal
            value={distanceStr}
            onChange={(v) => {
              setDistanceStr(v);
              markDirty();
            }}
            presets={[
              {label: '50km', value: '50'},
              {label: '120km', value: '120'},
              {label: '400km', value: '400'},
            ]}
          />

          {mode === 'trip_cost' ? (
            <NumberInputField
              id="fuel-efficiency"
              label={isElectric ? '복합·예상 전비' : '복합·예상 연비'}
              unit={`km/${unitLabel}`}
              allowDecimal
              value={efficiencyStr}
              onChange={(v) => {
                setEfficiencyStr(v);
                markDirty();
              }}
              presets={
                isElectric
                  ? [
                      {label: '4.5km/kWh', value: '4.5'},
                      {label: '5.5km/kWh', value: '5.5'},
                      {label: '6.5km/kWh', value: '6.5'},
                    ]
                  : [
                      {label: '10km/L', value: '10'},
                      {label: '13.5km/L', value: '13.5'},
                      {label: '18km/L', value: '18'},
                    ]
              }
            />
          ) : (
            <NumberInputField
              id="fuel-used"
              label={isElectric ? '실제 충전 전력량' : '실제 주유량'}
              unit={unitLabel}
              allowDecimal
              value={usedFuelStr}
              onChange={(v) => {
                setUsedFuelStr(v);
                markDirty();
              }}
            />
          )}

          <NumberInputField
            id="fuel-price"
            label={isElectric ? '충전 단가 (1kWh당)' : '유가 (1L당)'}
            unit="원"
            value={fuelPriceStr}
            onChange={(v) => {
              setFuelPriceStr(v);
              markDirty();
            }}
            presets={
              isElectric
                ? [
                    {label: '완속 250원', value: '250'},
                    {label: '급속 340원', value: '340'},
                  ]
                : [
                    {label: '경유 1,550원', value: '1,550'},
                    {label: '휘발유 1,680원', value: '1,680'},
                  ]
            }
          />

          <NumberInputField
            id="fuel-passengers"
            label="동승 인원 (1/N 분담 계산)"
            unit="명"
            value={passengersStr}
            onChange={(v) => {
              setPassengersStr(v);
              markDirty();
            }}
            presets={[
              {label: '1명', value: '1'},
              {label: '2명', value: '2'},
              {label: '4명', value: '4'},
            ]}
          />
        </div>

        {mode === 'trip_cost' && (
          <div className="mt-4">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#273444]">
              <input
                type="checkbox"
                checked={isRoundTrip}
                onChange={(e) => {
                  setIsRoundTrip(e.target.checked);
                  markDirty();
                }}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#263B53]"
              />
              <span>왕복 주행 기준 (편도 거리 × 2배 적용)</span>
            </label>
          </div>
        )}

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
          title="연비·주유비 계산 결과"
          primaryLabel={
            result.mode === 'trip_cost' ? '예상 총 주유·충전비' : `측정된 실제 연비 (km/${result.unitSymbol})`
          }
          primaryValue={
            result.mode === 'trip_cost'
              ? formatWon(result.totalFuelCost)
              : `${formatNumber(result.calculatedEfficiency, 2)} km/${result.unitSymbol}`
          }
          primarySubText={`총 주행 ${formatNumber(result.totalDistanceKm, 1)}km · 필요 연료 ${formatNumber(result.requiredFuelUnits, 2)}${result.unitSymbol} · 1km당 ${formatWon(result.costPerKm)}`}
          metrics={[
            {
              label: result.mode === 'trip_cost' ? '필요 연료·전력량' : '총 주유·충전 금액',
              value:
                result.mode === 'trip_cost'
                  ? `${formatNumber(result.requiredFuelUnits, 2)} ${result.unitSymbol}`
                  : formatWon(result.totalFuelCost),
            },
            {label: '1인당 부담 비용 (1/N)', value: formatWon(result.costPerPerson)},
            {label: '1km당 연료비', value: formatWon(result.costPerKm)},
          ]}
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {label: '총 주행거리', value: `${formatNumber(result.totalDistanceKm, 1)} km`},
            {label: '연비·전비', value: `${formatNumber(result.calculatedEfficiency, 2)} km/${result.unitSymbol}`},
            {label: '총 비용', value: formatWon(result.totalFuelCost)},
          ]}
          basisInfo="실주행 거리 및 유가·충전 단가 기준 단순 계산"
          isStale={isStale}
        />
      )}
    </div>
  );
}
