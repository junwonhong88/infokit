import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {PercentCalcMode, PercentCalcResult} from '../types/lifeUtilityCalculators';
import {calculatePercent} from '../utils/lifeUtilityCalculations';
import {formatNumber, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

const MODE_OPTIONS: Array<{id: PercentCalcMode; label: string; desc: string}> = [
  {id: 'percent_of', label: 'A의 B% 구하기', desc: '전체 값의 일정 비율 금액·수치를 구합니다.'},
  {id: 'what_percent', label: 'A는 B의 몇 %', desc: '전체 중 특정 값이 차지하는 비중(%)을 구합니다.'},
  {id: 'change_rate', label: '증감률 계산', desc: '기존 값에서 새 값으로 변할 때 상승·하락률을 구합니다.'},
  {id: 'adjust_by_percent', label: '비율 증감 적용', desc: '기준값에서 특정 %를 더하거나 뺀 결과를 구합니다.'},
];

export function PercentCalculator() {
  const [mode, setMode] = useState<PercentCalcMode>('percent_of');
  const [valAStr, setValAStr] = useState('1,000,000');
  const [valBStr, setValBStr] = useState('15');
  const [adjustDirection, setAdjustDirection] = useState<'increase' | 'decrease'>('increase');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<PercentCalcResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleModeChange = (nextMode: PercentCalcMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setResult(null);
    setIsStale(false);
    if (nextMode === 'percent_of') {
      setValAStr('1,000,000');
      setValBStr('15');
    } else if (nextMode === 'what_percent') {
      setValAStr('250,000');
      setValBStr('1,000,000');
    } else if (nextMode === 'change_rate') {
      setValAStr('100,000');
      setValBStr('125,000');
    } else {
      setValAStr('100,000');
      setValBStr('10');
    }
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const valueA = parseNumberInput(valAStr);
    const valueB = parseNumberInput(valBStr);

    if (!Number.isFinite(valueA) || valueA < 0) {
      setErrorMsg('첫 번째 값을 0 이상의 유효한 숫자로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(valueB) || valueB < 0) {
      setErrorMsg('두 번째 값을 0 이상의 유효한 숫자로 입력해 주세요.');
      return;
    }
    if ((mode === 'what_percent' && valueB === 0) || (mode === 'change_rate' && valueA === 0)) {
      setErrorMsg('비율의 기준(분모)이 되는 값은 0보다 커야 합니다.');
      return;
    }
    if (
      (mode === 'percent_of' || mode === 'adjust_by_percent') &&
      valueB > 10000
    ) {
      setErrorMsg('비율(%)은 10,000% 이하로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(calculatePercent({mode, valueA, valueB, adjustDirection}));
    setIsStale(false);
  };

  const handleReset = () => {
    handleModeChange('percent_of');
  };

  const labels =
    mode === 'percent_of'
      ? {a: '기준 값 (A)', unitA: '원/개', b: '적용 비율 (B)', unitB: '%'}
      : mode === 'what_percent'
        ? {a: '일부 값 (A)', unitA: '원/개', b: '전체 기준 값 (B)', unitB: '원/개'}
        : mode === 'change_rate'
          ? {a: '변경 전 값 (A)', unitA: '원/개', b: '변경 후 값 (B)', unitB: '원/개'}
          : {a: '기준 값 (A)', unitA: '원/개', b: '증감 비율 (B)', unitB: '%'};

  return (
    <div>
      <form
        onSubmit={handleCalculate}
        noValidate
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden"
      >
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">퍼센트·증감률 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            원하는 계산 유형을 선택하고 값을 입력하면 비율, 비중(%), 변화율(증감률), 증감 적용 결과를 바로 계산합니다.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {MODE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleModeChange(opt.id)}
              className={`min-h-[46px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                mode === opt.id
                  ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="percent-val-a"
            label={labels.a}
            unit={labels.unitA}
            allowDecimal
            value={valAStr}
            onChange={(v) => {
              setValAStr(v);
              markDirty();
            }}
          />

          <NumberInputField
            id="percent-val-b"
            label={labels.b}
            unit={labels.unitB}
            allowDecimal
            value={valBStr}
            onChange={(v) => {
              setValBStr(v);
              markDirty();
            }}
          />
        </div>

        {mode === 'adjust_by_percent' && (
          <div className="mt-5">
            <span className="block text-sm font-semibold text-[#273444]">증감 방향</span>
            <div className="mt-2 grid grid-cols-2 gap-2.5 max-w-sm">
              <button
                type="button"
                onClick={() => {
                  setAdjustDirection('increase');
                  markDirty();
                }}
                className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                  adjustDirection === 'increase'
                    ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                +{valBStr || '0'}% 증가
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdjustDirection('decrease');
                  markDirty();
                }}
                className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                  adjustDirection === 'decrease'
                    ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                -{valBStr || '0'}% 감소
              </button>
            </div>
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
          title="퍼센트·증감률 계산 결과"
          primaryLabel={result.primaryLabel}
          primaryValue={result.primaryValue}
          primarySubText={result.primarySubText}
          metrics={[
            {label: labels.a, value: `${valAStr}`},
            {label: labels.b, value: `${valBStr}${labels.unitB === '%' ? '%' : ''}`},
            {
              label: result.differenceAmount !== undefined ? '증감 차이' : '계산 결과 값',
              value:
                result.differenceAmount !== undefined
                  ? `${result.differenceAmount >= 0 ? '+' : ''}${formatNumber(result.differenceAmount, 2)}`
                  : result.primaryValue,
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {label: '계산 유형', value: MODE_OPTIONS.find((m) => m.id === result.mode)?.label ?? ''},
            {label: labels.a, value: valAStr},
            {label: labels.b, value: `${valBStr}${labels.unitB === '%' ? '%' : ''}`},
          ]}
          basisInfo="표준 백분율·증감률 산식 (소수 둘째 자리 반올림)"
          isStale={isStale}
        />
      )}
    </div>
  );
}
