import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {CarMaintenanceResult, FuelTypeOption} from '../types/expandedCalculators';
import {calculateCarMaintenance} from '../utils/automotiveCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

const FUEL_PRESETS: Record<
  FuelTypeOption,
  {label: string; efficiency: string; unitPrice: string; efficiencyUnit: string; priceUnit: string}
> = {
  gasoline: {
    label: '휘발유 (가솔린)',
    efficiency: '12.5',
    unitPrice: '1,680',
    efficiencyUnit: 'km/L',
    priceUnit: '원/L',
  },
  diesel: {
    label: '경유 (디젤)',
    efficiency: '14.5',
    unitPrice: '1,560',
    efficiencyUnit: 'km/L',
    priceUnit: '원/L',
  },
  hybrid: {
    label: '하이브리드 (HEV)',
    efficiency: '18.5',
    unitPrice: '1,680',
    efficiencyUnit: 'km/L',
    priceUnit: '원/L',
  },
  lpg: {
    label: 'LPG',
    efficiency: '9.5',
    unitPrice: '1,030',
    efficiencyUnit: 'km/L',
    priceUnit: '원/L',
  },
  electric: {
    label: '전기차 (EV)',
    efficiency: '5.5',
    unitPrice: '340',
    efficiencyUnit: 'km/kWh',
    priceUnit: '원/kWh',
  },
};

export function CarMaintenanceCalculator() {
  const [fuelType, setFuelType] = useState<FuelTypeOption>('gasoline');
  const [monthlyDistanceStr, setMonthlyDistanceStr] = useState('1,200');
  const [efficiencyStr, setEfficiencyStr] = useState('12.5');
  const [unitPriceStr, setUnitPriceStr] = useState('1,680');
  const [annualInsuranceStr, setAnnualInsuranceStr] = useState('900,000');
  const [annualCarTaxStr, setAnnualCarTaxStr] = useState('520,000');
  const [monthlyMaintenanceStr, setMonthlyMaintenanceStr] = useState('50,000');
  const [monthlyParkingStr, setMonthlyParkingStr] = useState('100,000');
  const [monthlyOtherStr, setMonthlyOtherStr] = useState('30,000');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CarMaintenanceResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const preset = FUEL_PRESETS[fuelType];

  const handleFuelTypeChange = (nextFuel: FuelTypeOption) => {
    setFuelType(nextFuel);
    setEfficiencyStr(FUEL_PRESETS[nextFuel].efficiency);
    setUnitPriceStr(FUEL_PRESETS[nextFuel].unitPrice);
    markDirty();
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const monthlyDistanceKm = parseNumberInput(monthlyDistanceStr);
    const fuelEfficiency = parseNumberInput(efficiencyStr);
    const fuelPricePerUnit = parseNumberInput(unitPriceStr);
    const annualInsurance = parseNumberInput(annualInsuranceStr);
    const annualCarTax = parseNumberInput(annualCarTaxStr);
    const monthlyMaintenance = parseNumberInput(monthlyMaintenanceStr);
    const monthlyParking = parseNumberInput(monthlyParkingStr);
    const monthlyOther = parseNumberInput(monthlyOtherStr);

    if (!Number.isFinite(monthlyDistanceKm) || monthlyDistanceKm < 0) {
      setErrorMsg('월 주행거리를 0km 이상으로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(fuelEfficiency) || fuelEfficiency <= 0) {
      setErrorMsg('차량 연비(전비)를 0보다 큰 값으로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(fuelPricePerUnit) || fuelPricePerUnit < 0) {
      setErrorMsg('연료 단가를 0원 이상으로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateCarMaintenance({
        fuelType,
        monthlyDistanceKm,
        fuelEfficiency,
        fuelPricePerUnit,
        annualInsurance: Number.isFinite(annualInsurance) && annualInsurance >= 0 ? annualInsurance : 0,
        annualCarTax: Number.isFinite(annualCarTax) && annualCarTax >= 0 ? annualCarTax : 0,
        monthlyMaintenance:
          Number.isFinite(monthlyMaintenance) && monthlyMaintenance >= 0 ? monthlyMaintenance : 0,
        monthlyParking: Number.isFinite(monthlyParking) && monthlyParking >= 0 ? monthlyParking : 0,
        monthlyOther: Number.isFinite(monthlyOther) && monthlyOther >= 0 ? monthlyOther : 0,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setFuelType('gasoline');
    setMonthlyDistanceStr('1,200');
    setEfficiencyStr('12.5');
    setUnitPriceStr('1,680');
    setAnnualInsuranceStr('900,000');
    setAnnualCarTaxStr('520,000');
    setMonthlyMaintenanceStr('50,000');
    setMonthlyParkingStr('100,000');
    setMonthlyOtherStr('30,000');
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
          <h2 className="text-xl font-bold text-[#273444]">자동차 유지비 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            월 주행거리, 연비·유가(전기 충전단가)와 연간 자동차보험료·자동차세, 월 정비·주차·통행료를 합산해 월간·연간 총 유지비와 1km당 주행 비용을 계산합니다.
          </p>
        </div>

        <div className="mt-6">
          <span className="block text-sm font-semibold text-[#273444]">연료 종류 선택</span>
          <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {(Object.keys(FUEL_PRESETS) as FuelTypeOption[]).map((key) => {
              const active = fuelType === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleFuelTypeChange(key)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#263B53] bg-[#263B53] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  {FUEL_PRESETS[key].label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <NumberInputField
            id="car-maint-distance"
            label="월 평균 주행거리"
            unit="km"
            value={monthlyDistanceStr}
            onChange={(v) => {
              setMonthlyDistanceStr(v);
              markDirty();
            }}
            presets={[
              {label: '800km', value: '800'},
              {label: '1,200km', value: '1,200'},
              {label: '2,000km', value: '2,000'},
            ]}
          />

          <NumberInputField
            id="car-maint-efficiency"
            label={fuelType === 'electric' ? '복합 전비' : '평균 연비'}
            unit={preset.efficiencyUnit}
            allowDecimal
            value={efficiencyStr}
            onChange={(v) => {
              setEfficiencyStr(v);
              markDirty();
            }}
          />

          <NumberInputField
            id="car-maint-price"
            label={fuelType === 'electric' ? '평균 충전 단가' : '평균 유가'}
            unit={preset.priceUnit}
            value={unitPriceStr}
            onChange={(v) => {
              setUnitPriceStr(v);
              markDirty();
            }}
          />

          <NumberInputField
            id="car-maint-insurance"
            label="연간 자동차보험료"
            unit="원"
            value={annualInsuranceStr}
            onChange={(v) => {
              setAnnualInsuranceStr(v);
              markDirty();
            }}
            helperText="미포함 계산을 원하면 0으로 입력하세요."
          />

          <NumberInputField
            id="car-maint-tax"
            label="연간 자동차세"
            unit="원"
            value={annualCarTaxStr}
            onChange={(v) => {
              setAnnualCarTaxStr(v);
              markDirty();
            }}
            helperText="자동차세 계산기 결과를 입력하면 더욱 정확합니다."
          />

          <NumberInputField
            id="car-maint-service"
            label="월 평균 정비·소모품비"
            unit="원"
            value={monthlyMaintenanceStr}
            onChange={(v) => {
              setMonthlyMaintenanceStr(v);
              markDirty();
            }}
            helperText="엔진오일·타이어 적립 등 월 평균"
          />

          <NumberInputField
            id="car-maint-parking"
            label="월 주차비"
            unit="원"
            value={monthlyParkingStr}
            onChange={(v) => {
              setMonthlyParkingStr(v);
              markDirty();
            }}
          />

          <NumberInputField
            id="car-maint-other"
            label="월 통행료·세차·기타"
            unit="원"
            value={monthlyOtherStr}
            onChange={(v) => {
              setMonthlyOtherStr(v);
              markDirty();
            }}
          />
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
            <span>유지비 계산하기</span>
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
          title={`자동차 유지비 계산 결과 (${preset.label})`}
          primaryLabel="월 평균 예상 총 유지비"
          primaryValue={formatWon(result.monthlyTotalCost)}
          primarySubText={`연간 합계 ${formatWon(result.annualTotalCost)} · 1km 주행당 약 ${formatWon(
            result.costPerKm
          )}`}
          isStale={isStale}
          metrics={[
            {
              label: '월 예상 연료비 (주유·충전)',
              value: formatWon(result.monthlyFuelCost),
              subText: `연 ${formatWon(result.annualFuelCost)} (${formatNumber(
                result.fuelSharePercent,
                1
              )}%)`,
            },
            {
              label: '월 환산 고정·관리비',
              value: formatWon(result.monthlyFixedAndOtherCost),
              subText: `연 ${formatWon(result.annualFixedAndOtherCost)} (${formatNumber(
                result.fixedSharePercent,
                1
              )}%)`,
            },
            {
              label: '1km당 주행 유지비',
              value: formatWon(result.costPerKm),
              subText: `연간 유지비 ÷ (월 ${formatNumber(parseNumberInput(monthlyDistanceStr))}km × 12)`,
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="입력한 유류·충전 단가, 보험료, 자동차세 및 월 고정 관리비 기준"
          inputSummary={[
            {label: '연료 / 주행거리', value: `${preset.label} · 월 ${monthlyDistanceStr}km`},
            {label: '연비 / 단가', value: `${efficiencyStr}${preset.efficiencyUnit} · ${unitPriceStr}${preset.priceUnit}`},
            {label: '연 보험 / 자동차세', value: `${annualInsuranceStr}원 / ${annualCarTaxStr}원`},
          ]}
          middleSlot={
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-[#273444]">
                <span>유지비 구성 비중 (연료비 vs 고정·관리비)</span>
                <span className="font-mono-num text-xs text-[#718096]">
                  연료비 {formatNumber(result.fuelSharePercent, 1)}% · 고정/관리{' '}
                  {formatNumber(result.fixedSharePercent, 1)}%
                </span>
              </div>
              <div className="mt-3 flex h-3.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full bg-[#D88942]"
                  style={{width: `${result.fuelSharePercent}%`}}
                  title={`연료비 ${result.fuelSharePercent}%`}
                />
                <div
                  className="h-full bg-[#263B53]"
                  style={{width: `${result.fixedSharePercent}%`}}
                  title={`고정·관리비 ${result.fixedSharePercent}%`}
                />
              </div>
              <div className="mt-2.5 flex flex-wrap gap-4 text-xs text-[#718096]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#D88942]" aria-hidden="true" />
                  연료비 (월 {formatWon(result.monthlyFuelCost)})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#263B53]" aria-hidden="true" />
                  보험·세금·주차·정비 (월 {formatWon(result.monthlyFixedAndOtherCost)})
                </span>
              </div>
            </div>
          }
        />
      )}
    </div>
  );
}
