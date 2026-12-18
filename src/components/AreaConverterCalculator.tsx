import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {AreaConverterResult, AreaUnit} from '../types/expandedCalculators';
import {formatNumber, parseNumberInput} from '../utils/formatters';
import {calculateAreaConversion} from '../utils/realEstateCalculations';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function AreaConverterCalculator() {
  const [sourceUnit, setSourceUnit] = useState<AreaUnit>('sqm');
  const [valueStr, setValueStr] = useState('84');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AreaConverterResult | null>(() =>
    calculateAreaConversion({sourceUnit: 'sqm', value: 84})
  );
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseNumberInput(valueStr);
    if (!Number.isFinite(val) || val <= 0) {
      setErrorMsg('변환할 면적을 0보다 큰 숫자로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(calculateAreaConversion({sourceUnit, value: val}));
    setIsStale(false);
  };

  const handleReset = () => {
    setSourceUnit('sqm');
    setValueStr('84');
    setErrorMsg(null);
    setResult(calculateAreaConversion({sourceUnit: 'sqm', value: 84}));
    setIsStale(false);
  };

  const unitLabel = sourceUnit === 'sqm' ? '㎡' : sourceUnit === 'pyeong' ? '평' : 'ft²';

  return (
    <div>
      <form
        onSubmit={handleCalculate}
        noValidate
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">평수 · 면적 변환 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            제곱미터(㎡), 평(坪), 제곱피트(ft²) 단위를 대한민국 법정 계량 기준(1평 = 400÷121㎡)에 따라 정확히 상호 변환합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <span className="block text-sm font-semibold text-[#273444]">입력 단위 선택</span>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {[
                {id: 'sqm' as const, label: '제곱미터 (㎡)'},
                {id: 'pyeong' as const, label: '평 (坪)'},
                {id: 'sqft' as const, label: '제곱피트 (ft²)'},
              ].map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setSourceUnit(u.id);
                    if (u.id === 'sqm') setValueStr('84');
                    if (u.id === 'pyeong') setValueStr('34');
                    if (u.id === 'sqft') setValueStr('1000');
                    markDirty();
                  }}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    sourceUnit === u.id
                      ? 'border-[#438B96] bg-[#EDF6F7] text-[#285E67] ring-1 ring-[#438B96]'
                      : 'border-[#CBD5E1] bg-white text-[#273444]'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          <NumberInputField
            id="area-value"
            label="변환할 면적 값"
            unit={unitLabel}
            allowDecimal
            value={valueStr}
            onChange={(v) => {
              setValueStr(v);
              markDirty();
            }}
            presets={
              sourceUnit === 'sqm'
                ? [
                    {label: '59㎡(국민소형)', value: '59'},
                    {label: '84㎡(국민평형)', value: '84'},
                    {label: '112㎡(공급34평)', value: '112'},
                  ]
                : sourceUnit === 'pyeong'
                  ? [
                      {label: '18평', value: '18'},
                      {label: '24평', value: '24'},
                      {label: '34평', value: '34'},
                    ]
                  : [
                      {label: '500ft²', value: '500'},
                      {label: '1,000ft²', value: '1,000'},
                    ]
            }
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
            <span>변환하기</span>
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
          title="평수 · 면적 변환 결과"
          primaryLabel={
            result.sourceUnit === 'pyeong' ? '제곱미터 (㎡) 환산' : '평 (坪) 환산'
          }
          primaryValue={
            result.sourceUnit === 'pyeong'
              ? `${formatNumber(result.sqm, 2)} ㎡`
              : `${formatNumber(result.pyeong, 2)} 평`
          }
          primarySubText={`${formatNumber(result.sqm, 2)} ㎡ = ${formatNumber(
            result.pyeong,
            2
          )} 평 = ${formatNumber(result.sqft, 1)} ft²`}
          isStale={isStale}
          metrics={[
            {label: '제곱미터 (㎡)', value: `${formatNumber(result.sqm, 2)} ㎡`},
            {label: '평 (坪 · 1평=3.3058㎡)', value: `${formatNumber(result.pyeong, 2)} 평`},
            {label: '제곱피트 (ft²)', value: `${formatNumber(result.sqft, 1)} ft²`},
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
              <h4 className="text-sm font-bold text-[#273444]">주요 평형 빠른 비교표</h4>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[360px] border-collapse text-right text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-[#273444]">
                      <th className="px-3 py-2 text-left font-bold">평수 (평)</th>
                      <th className="px-3 py-2 font-bold">제곱미터 (㎡)</th>
                      <th className="px-3 py-2 font-bold">제곱피트 (ft²)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {result.quickComparisonRows.map((row) => (
                      <tr key={row.pyeong} className="hover:bg-[#F4F6F8]/60">
                        <td className="px-3 py-2 text-left font-semibold text-[#273444] font-mono-num">
                          {row.pyeong}평
                        </td>
                        <td className="px-3 py-2 font-mono-num font-bold text-[#263B53]">
                          {formatNumber(row.sqm, 2)} ㎡
                        </td>
                        <td className="px-3 py-2 font-mono-num text-[#718096]">
                          {formatNumber(row.sqft, 1)} ft²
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
          basisInfo="법정 계량단위 환산 (1평 = 400 ÷ 121 ㎡)"
          inputSummary={[
            {label: '제곱미터 (㎡)', value: `${formatNumber(result.sqm, 2)} ㎡`},
            {label: '평 (坪)', value: `${formatNumber(result.pyeong, 2)} 평`},
            {label: '제곱피트 (ft²)', value: `${formatNumber(result.sqft, 1)} ft²`},
          ]}
        />
      )}
    </div>
  );
}
