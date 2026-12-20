import React, {useState} from 'react';
import {ArrowLeftRight, Calculator, RotateCcw} from 'lucide-react';
import {UNIT_CATEGORY_META} from '../config/lifeUtilityRates';
import type {UnitCategory, UnitConverterResult} from '../types/lifeUtilityCalculators';
import {calculateUnitConversion} from '../utils/lifeUtilityCalculations';
import {parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

const UNIT_CATEGORIES: UnitCategory[] = [
  'length',
  'weight',
  'temperature',
  'data',
  'speed',
  'volume',
];

const DEFAULT_PAIRS: Record<UnitCategory, {from: string; to: string; val: string}> = {
  length: {from: 'km', to: 'mile', val: '10'},
  weight: {from: 'kg', to: 'lb', val: '70'},
  temperature: {from: 'C', to: 'F', val: '25'},
  data: {from: 'GB', to: 'MB', val: '128'},
  speed: {from: 'kmh', to: 'mps', val: '100'},
  volume: {from: 'L', to: 'gal', val: '20'},
};

export function UnitConverterCalculator() {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mile');
  const [valueStr, setValueStr] = useState('10');
  const [binaryDataBasis, setBinaryDataBasis] = useState(true);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<UnitConverterResult | null>(() =>
    calculateUnitConversion({
      category: 'length',
      fromUnit: 'km',
      toUnit: 'mile',
      value: 10,
      binaryDataBasis: true,
    })
  );
  const [isStale, setIsStale] = useState(false);

  const currentUnits = UNIT_CATEGORY_META[category].units;
  const fromMeta = currentUnits.find((u) => u.id === fromUnit) ?? currentUnits[0];

  const handleCategoryChange = (nextCategory: UnitCategory) => {
    const defaults = DEFAULT_PAIRS[nextCategory];
    setCategory(nextCategory);
    setFromUnit(defaults.from);
    setToUnit(defaults.to);
    setValueStr(defaults.val);
    setErrorMsg(null);
    setResult(
      calculateUnitConversion({
        category: nextCategory,
        fromUnit: defaults.from,
        toUnit: defaults.to,
        value: parseNumberInput(defaults.val),
        binaryDataBasis,
      })
    );
    setIsStale(false);
  };

  const handleSwap = () => {
    const nextFrom = toUnit;
    const nextTo = fromUnit;
    setFromUnit(nextFrom);
    setToUnit(nextTo);
    const numVal = parseNumberInput(valueStr);
    if (Number.isFinite(numVal)) {
      setResult(
        calculateUnitConversion({
          category,
          fromUnit: nextFrom,
          toUnit: nextTo,
          value: numVal,
          binaryDataBasis,
        })
      );
      setIsStale(false);
    }
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const numVal = parseNumberInput(valueStr);
    if (!Number.isFinite(numVal)) {
      setErrorMsg('변환할 수치를 올바르게 입력해 주세요.');
      return;
    }
    if (category !== 'temperature' && numVal < 0) {
      setErrorMsg('길이·무게·데이터·속도·부피는 0 이상의 값을 입력해 주세요.');
      return;
    }
    if (Math.abs(numVal) > 1e12) {
      setErrorMsg('입력 가능한 범위(±1조)를 초과했습니다.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateUnitConversion({
        category,
        fromUnit,
        toUnit,
        value: numVal,
        binaryDataBasis,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setBinaryDataBasis(true);
    handleCategoryChange('length');
  };

  return (
    <div>
      <form
        onSubmit={handleCalculate}
        noValidate
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">생활 단위 변환기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            길이·무게·온도·데이터 용량·속도·부피를 국제 표준 계수로 즉시 변환하고 전체 단위 비교표를 함께 확인합니다.
          </p>
        </div>

        <div className="mt-5">
          <span className="block text-sm font-semibold text-[#273444]">변환 분야 선택</span>
          <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {UNIT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                {UNIT_CATEGORY_META[cat].label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          <NumberInputField
            id="unit-input-value"
            label="변환할 값"
            unit={fromMeta.symbol}
            allowDecimal
            allowNegative={category === 'temperature'}
            value={valueStr}
            onChange={(v) => {
              setValueStr(v);
              setIsStale(true);
            }}
          />

          <div>
            <label htmlFor="unit-from" className="block text-sm font-semibold text-[#273444]">
              기준 단위 (From)
            </label>
            <select
              id="unit-from"
              value={fromUnit}
              onChange={(e) => {
                setFromUnit(e.target.value);
                setIsStale(true);
              }}
              className="mt-2 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
            >
              {currentUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="unit-to" className="block text-sm font-semibold text-[#273444]">
                변환 단위 (To)
              </label>
              <button
                type="button"
                onClick={handleSwap}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span>단위 바꾸기</span>
              </button>
            </div>
            <select
              id="unit-to"
              value={toUnit}
              onChange={(e) => {
                setToUnit(e.target.value);
                setIsStale(true);
              }}
              className="mt-2 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
            >
              {currentUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {category === 'data' && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 px-4 py-3">
            <span className="text-xs font-semibold text-[#273444]">데이터 배수 기준:</span>
            <button
              type="button"
              onClick={() => {
                setBinaryDataBasis(true);
                setIsStale(true);
              }}
              className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                binaryDataBasis
                  ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E]'
                  : 'border-[#CBD5E1] bg-white text-[#273444]'
              }`}
            >
              이진수 1,024 (OS·실사용 기준)
            </button>
            <button
              type="button"
              onClick={() => {
                setBinaryDataBasis(false);
                setIsStale(true);
              }}
              className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                !binaryDataBasis
                  ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E]'
                  : 'border-[#CBD5E1] bg-white text-[#273444]'
              }`}
            >
              십진수 1,000 (저장장치 표기 기준)
            </button>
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
            <span>변환하기</span>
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
          title={`${UNIT_CATEGORY_META[result.category].label} 단위 변환 결과`}
          primaryLabel={`${result.fromUnit} → ${result.toUnit} 변환 값`}
          primaryValue={result.formattedOutput}
          primarySubText={`입력 ${result.inputValue.toLocaleString('ko-KR')} ${result.fromUnit} 기준`}
          metrics={result.comparisonRows.slice(0, 3).map((row) => ({
            label: row.label,
            value: row.valueText,
          }))}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h4 className="text-sm font-bold text-[#273444]">
                {UNIT_CATEGORY_META[result.category].label} 전체 단위 동시 비교표
              </h4>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[340px] border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-left text-[#273444]">
                      <th className="px-3 py-2 font-bold">단위 명칭</th>
                      <th className="px-3 py-2 text-right font-bold">변환 수치</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {result.comparisonRows.map((row) => (
                      <tr
                        key={row.unit}
                        className={row.unit === result.toUnit ? 'bg-[#FEF8E7]/60' : 'hover:bg-[#F4F6F8]/60'}
                      >
                        <td className="px-3 py-2 font-semibold text-[#273444]">{row.label}</td>
                        <td className="px-3 py-2 text-right font-mono-num font-bold text-[#263B53]">
                          {row.valueText}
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
            {label: '변환 분야', value: UNIT_CATEGORY_META[result.category].label},
            {label: '입력 값', value: `${result.inputValue} ${result.fromUnit}`},
            {label: '목표 단위', value: result.toUnit},
          ]}
          basisInfo="국제단위계(SI) 및 표준 환산 계수 적용"
          isStale={isStale}
        />
      )}
    </div>
  );
}
