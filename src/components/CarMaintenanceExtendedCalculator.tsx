import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {
  CarMaintenanceExtendedResult,
  MaintenanceDistanceMode,
} from '../types/stage2FinanceAuto';
import {calculateCarMaintenanceExtended} from '../utils/financeConsumerCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function CarMaintenanceExtendedCalculator() {
  const [distanceMode, setDistanceMode] = useState<MaintenanceDistanceMode>('annual');
  const [distanceStr, setDistanceStr] = useState('15,000');
  const [efficiencyStr, setEfficiencyStr] = useState('12');
  const [fuelPriceStr, setFuelPriceStr] = useState('1,680');
  const [insuranceStr, setInsuranceStr] = useState('900,000');
  const [carTaxStr, setCarTaxStr] = useState('450,000');
  const [repairStr, setRepairStr] = useState('400,000');
  const [parkingStr, setParkingStr] = useState('100,000');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CarMaintenanceExtendedResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const parseOptionalNonNegative = (raw: string, label: string): number | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null; // 빈칸은 미입력으로 구분
    const parsed = parseNumberInput(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0) {
      throw new Error(`${label} 항목은 0원 이상의 숫자로 입력하거나 비워 두세요.`);
    }
    return parsed;
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const distanceKm = parseNumberInput(distanceStr || '0');
    const efficiencyKmPerUnit = parseNumberInput(efficiencyStr);
    const fuelPricePerUnit = parseNumberInput(fuelPriceStr || '0');

    if (!Number.isFinite(distanceKm) || distanceKm < 0) {
      setErrorMsg('주행거리는 0km 이상의 숫자로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(efficiencyKmPerUnit) || efficiencyKmPerUnit <= 0) {
      setErrorMsg('평균 연비(전비)는 0보다 큰 숫자로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(fuelPricePerUnit) || fuelPricePerUnit < 0) {
      setErrorMsg('유가(또는 충전 단가)는 0원 이상으로 입력해 주세요.');
      return;
    }

    try {
      const annualInsuranceWon = parseOptionalNonNegative(insuranceStr, '연간 자동차 보험료');
      const annualCarTaxWon = parseOptionalNonNegative(carTaxStr, '연간 자동차세');
      const annualRepairMaintenanceWon = parseOptionalNonNegative(repairStr, '연간 정비·소모품비');
      const monthlyParkingTollOtherWon = parseOptionalNonNegative(parkingStr, '월 주차·통행·기타비');

      setErrorMsg(null);
      setResult(
        calculateCarMaintenanceExtended({
          distanceMode,
          distanceKm,
          efficiencyKmPerUnit,
          fuelPricePerUnit,
          annualInsuranceWon,
          annualCarTaxWon,
          annualRepairMaintenanceWon,
          monthlyParkingTollOtherWon,
        })
      );
      setIsStale(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '입력값을 다시 확인해 주세요.');
    }
  };

  const handleReset = () => {
    setDistanceMode('annual');
    setDistanceStr('15,000');
    setEfficiencyStr('12');
    setFuelPriceStr('1,680');
    setInsuranceStr('900,000');
    setCarTaxStr('450,000');
    setRepairStr('400,000');
    setParkingStr('100,000');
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
            자동차 유지비 상세 계산기 (월·연간 전환 및 비중 분석)
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            월간 또는 연간 주행거리를 기준으로 유류비, 보험료, 자동차세, 정비·소모품, 주차·통행료를 합산하고 항목별 비중과 1km당 비용을 계산합니다.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold text-[#718096]">주행거리 입력 기준:</span>
          <button
            type="button"
            onClick={() => {
              if (distanceMode !== 'monthly') {
                const cur = parseNumberInput(distanceStr || '0');
                if (Number.isFinite(cur) && cur > 0) {
                  setDistanceStr(Math.round(cur / 12).toLocaleString('ko-KR'));
                }
                setDistanceMode('monthly');
                markDirty();
              }
            }}
            className={`min-h-[40px] rounded-xl border px-4 py-1.5 text-xs font-semibold transition-colors ${
              distanceMode === 'monthly'
                ? 'border-[#D88942] bg-[#FBF4ED] text-[#9A5B22] ring-1 ring-[#D88942]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            월간 주행거리 기준 (km/월)
          </button>
          <button
            type="button"
            onClick={() => {
              if (distanceMode !== 'annual') {
                const cur = parseNumberInput(distanceStr || '0');
                if (Number.isFinite(cur) && cur > 0) {
                  setDistanceStr(Math.round(cur * 12).toLocaleString('ko-KR'));
                }
                setDistanceMode('annual');
                markDirty();
              }
            }}
            className={`min-h-[40px] rounded-xl border px-4 py-1.5 text-xs font-semibold transition-colors ${
              distanceMode === 'annual'
                ? 'border-[#D88942] bg-[#FBF4ED] text-[#9A5B22] ring-1 ring-[#D88942]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            연간 주행거리 기준 (km/년)
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          <NumberInputField
            id="carmaint-ext-distance"
            label={distanceMode === 'monthly' ? '월간 주행거리' : '연간 주행거리'}
            unit="km"
            value={distanceStr}
            onChange={(v) => {
              setDistanceStr(v);
              markDirty();
            }}
            presets={
              distanceMode === 'monthly'
                ? [
                    {label: '800km', value: '800'},
                    {label: '1,250km', value: '1,250'},
                    {label: '2,000km', value: '2,000'},
                  ]
                : [
                    {label: '10,000km', value: '10,000'},
                    {label: '15,000km', value: '15,000'},
                    {label: '20,000km', value: '20,000'},
                  ]
            }
          />
          <NumberInputField
            id="carmaint-ext-eff"
            label="평균 연비 (또는 전비)"
            unit="km/단위"
            allowDecimal
            value={efficiencyStr}
            onChange={(v) => {
              setEfficiencyStr(v);
              markDirty();
            }}
            presets={[
              {label: '10km/L', value: '10'},
              {label: '15km/L', value: '15'},
              {label: '5.5km/kWh', value: '5.5'},
            ]}
          />
          <NumberInputField
            id="carmaint-ext-fuelprice"
            label="유가 (리터당 또는 kWh당)"
            unit="원"
            value={fuelPriceStr}
            onChange={(v) => {
              setFuelPriceStr(v);
              markDirty();
            }}
            presets={[
              {label: '1,650원', value: '1,650'},
              {label: '1,750원', value: '1,750'},
              {label: '350원(전기)', value: '350'},
            ]}
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <NumberInputField
            id="carmaint-ext-ins"
            label="자동차 보험료 (연간 · 비우면 미입력)"
            unit="원"
            value={insuranceStr}
            onChange={(v) => {
              setInsuranceStr(v);
              markDirty();
            }}
          />
          <NumberInputField
            id="carmaint-ext-tax"
            label="자동차세 (연간 · 비우면 미입력)"
            unit="원"
            value={carTaxStr}
            onChange={(v) => {
              setCarTaxStr(v);
              markDirty();
            }}
          />
          <NumberInputField
            id="carmaint-ext-repair"
            label="정비·소모품비 (연간 · 비우면 미입력)"
            unit="원"
            value={repairStr}
            onChange={(v) => {
              setRepairStr(v);
              markDirty();
            }}
          />
          <NumberInputField
            id="carmaint-ext-parking"
            label="주차·통행·기타 (월간 · 비우면 미입력)"
            unit="원"
            value={parkingStr}
            onChange={(v) => {
              setParkingStr(v);
              markDirty();
            }}
          />
        </div>

        <p className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs leading-relaxed text-[#718096]">
          입력 구분 안내: 입력칸을 비워 두면 임의 추정하지 않고 &ldquo;미입력(합계 제외)&rdquo;으로 표시하며, 지출이 없는 항목은 0을 입력하면 &ldquo;0원&rdquo;으로 명확히 구분됩니다.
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
          title="자동차 유지비 상세 계산 결과"
          primaryLabel="월 평균 총 차량 유지비"
          primaryValue={formatWon(result.monthlyTotalWon)}
          primarySubText={`연간 합계 ${formatWon(result.annualTotalWon)} · 연 ${formatNumber(result.annualDistanceKm)}km 기준 km당 약 ${formatWon(result.costPerKmWon)}`}
          metrics={[
            {label: '연간 총 유지비', value: formatWon(result.annualTotalWon)},
            {label: '1km당 운행 원가', value: `${formatWon(result.costPerKmWon)}/km`},
            {label: '미입력 제외 항목', value: `${result.unenteredLabels.length}건`},
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h4 className="text-sm font-bold text-[#273444]">항목별 유지비 내역 및 비중</h4>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#718096]">
                      <th className="py-2 pr-3">항목</th>
                      <th className="py-2 px-3 text-right">월 평균</th>
                      <th className="py-2 px-3 text-right">연간 합계</th>
                      <th className="py-2 pl-3 text-right">비중</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {result.breakdown.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2.5 pr-3 font-semibold text-[#273444]">{row.label}</td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-[#273444]">
                          {row.status === 'unentered' ? (
                            <span className="text-xs font-medium text-[#718096]">미입력</span>
                          ) : (
                            formatWon(row.monthlyAmount ?? 0)
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num font-bold text-[#263B53]">
                          {row.status === 'unentered' ? (
                            <span className="text-xs font-normal text-[#718096]">미입력 (제외)</span>
                          ) : (
                            formatWon(row.annualAmount ?? 0)
                          )}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono-num text-xs font-semibold text-[#718096]">
                          {row.sharePercent === null ? '-' : `${formatNumber(row.sharePercent, 1)}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {
              label: '주행거리',
              value: `월 ${formatNumber(result.monthlyDistanceKm)}km (연 ${formatNumber(result.annualDistanceKm)}km)`,
            },
            {label: '미입력 항목', value: result.unenteredLabels.length > 0 ? result.unenteredLabels.join(', ') : '없음'},
          ]}
          basisInfo="실제 입력 항목 기준 월·연간 환산 (미입력 항목 임의 추정 제외)"
          isStale={isStale}
        />
      )}
    </div>
  );
}
