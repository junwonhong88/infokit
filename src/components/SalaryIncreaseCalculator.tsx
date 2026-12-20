import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {
  SalaryIncreaseInputMode,
  SalaryIncreaseResult,
} from '../types/stage2FinanceAuto';
import {calculateSalaryIncrease} from '../utils/financeConsumerCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function SalaryIncreaseCalculator() {
  const [mode, setMode] = useState<SalaryIncreaseInputMode>('by-new-salary');
  const [prevSalaryStr, setPrevSalaryStr] = useState('45,000,000');
  const [newSalaryStr, setNewSalaryStr] = useState('50,000,000');
  const [raiseRateStr, setRaiseRateStr] = useState('10');
  const [includeNetEstimate, setIncludeNetEstimate] = useState(true);
  const [nonTaxableStr, setNonTaxableStr] = useState('200,000');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SalaryIncreaseResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const prevAnnual = parseNumberInput(prevSalaryStr);
    const newAnnual = parseNumberInput(newSalaryStr || '0');
    const raiseRate = parseNumberInput(raiseRateStr || '0');
    const nonTaxable = parseNumberInput(nonTaxableStr || '0');

    if (!Number.isFinite(prevAnnual) || prevAnnual <= 0) {
      setErrorMsg('이전 연봉(세전)은 0원보다 큰 금액으로 입력해 주세요.');
      return;
    }
    if (mode === 'by-new-salary' && (!Number.isFinite(newAnnual) || newAnnual < 0)) {
      setErrorMsg('변경 후 연봉(세전)은 0원 이상으로 입력해 주세요.');
      return;
    }
    if (mode === 'by-rate' && (!Number.isFinite(raiseRate) || raiseRate < -100 || raiseRate > 1000)) {
      setErrorMsg('연봉 인상률은 -100% ~ 1,000% 범위로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(nonTaxable) || nonTaxable < 0) {
      setErrorMsg('월 비과세 급여 추정치는 0원 이상으로 입력해 주세요.');
      return;
    }

    try {
      setErrorMsg(null);
      setResult(
        calculateSalaryIncrease({
          mode,
          previousAnnualSalary: prevAnnual,
          newAnnualSalary: newAnnual,
          raiseRatePercent: raiseRate,
          includeNetEstimate,
          nonTaxableMonthly: nonTaxable,
        })
      );
      setIsStale(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '입력값을 다시 확인해 주세요.');
    }
  };

  const handleReset = () => {
    setMode('by-new-salary');
    setPrevSalaryStr('45,000,000');
    setNewSalaryStr('50,000,000');
    setRaiseRateStr('10');
    setIncludeNetEstimate(true);
    setNonTaxableStr('200,000');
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
            연봉 인상률·연봉 비교 계산기
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            이전 연봉과 새 연봉(또는 인상률 %)을 입력해 연봉 인상률, 세전 연간·월간 급여 차액을 계산하고 선택적으로 추정 실수령액 변화까지 비교합니다.
          </p>
        </div>

        <div className="mt-5 grid max-w-lg grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setMode('by-new-salary');
              setResult(null);
              setErrorMsg(null);
            }}
            className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'by-new-salary'
                ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429D] ring-1 ring-[#8064C8]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            새 연봉 입력 → 인상률 계산
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('by-rate');
              setResult(null);
              setErrorMsg(null);
            }}
            className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'by-rate'
                ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429D] ring-1 ring-[#8064C8]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            인상률(%) 입력 → 새 연봉 계산
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="salary-prev-annual"
            label="이전 계약 연봉 (세전)"
            unit="원"
            value={prevSalaryStr}
            onChange={(v) => {
              setPrevSalaryStr(v);
              markDirty();
            }}
            presets={[
              {label: '3,500만', value: '35,000,000'},
              {label: '4,500만', value: '45,000,000'},
              {label: '6,000만', value: '60,000,000'},
            ]}
          />

          {mode === 'by-new-salary' ? (
            <NumberInputField
              id="salary-new-annual"
              label="변경 후 계약 연봉 (세전)"
              unit="원"
              value={newSalaryStr}
              onChange={(v) => {
                setNewSalaryStr(v);
                markDirty();
              }}
              presets={[
                {label: '4,000만', value: '40,000,000'},
                {label: '5,000만', value: '50,000,000'},
                {label: '7,000만', value: '70,000,000'},
              ]}
            />
          ) : (
            <NumberInputField
              id="salary-raise-rate"
              label="연봉 인상률"
              unit="%"
              allowDecimal
              value={raiseRateStr}
              onChange={(v) => {
                setRaiseRateStr(v);
                markDirty();
              }}
              presets={[
                {label: '3%', value: '3'},
                {label: '5%', value: '5'},
                {label: '10%', value: '10'},
                {label: '15%', value: '15'},
              ]}
            />
          )}
        </div>

        <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#273444]">
            <input
              type="checkbox"
              checked={includeNetEstimate}
              onChange={(e) => {
                setIncludeNetEstimate(e.target.checked);
                markDirty();
              }}
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#263B53]"
            />
            <span>세후 예상 실수령액 비교 함께 보기 (2026년 4대보험·부양가족 1인 추정치)</span>
          </label>

          {includeNetEstimate && (
            <div className="mt-3 max-w-xs">
              <NumberInputField
                id="salary-inc-nontaxable"
                label="월 비과세 수당 참고치 (식대 등)"
                unit="원"
                value={nonTaxableStr}
                onChange={(v) => {
                  setNonTaxableStr(v);
                  markDirty();
                }}
                presets={[
                  {label: '0원', value: '0'},
                  {label: '20만 원', value: '200,000'},
                ]}
              />
            </div>
          )}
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
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title="연봉 인상률·연봉 비교 결과"
          primaryLabel="계약 연봉 인상률 (세전 기준)"
          primaryValue={`${result.raiseRatePercent >= 0 ? '+' : ''}${formatNumber(result.raiseRatePercent, 2)}%`}
          primarySubText={`세전 연봉 ${result.annualGrossDelta >= 0 ? '+' : ''}${formatWon(result.annualGrossDelta)} (${formatWon(result.previousAnnualSalary)} → ${formatWon(result.newAnnualSalary)})`}
          metrics={[
            {label: '이전 월 세전 (÷12)', value: formatWon(result.previousMonthlyGross)},
            {label: '변경 후 월 세전 (÷12)', value: formatWon(result.newMonthlyGross)},
            {
              label: '월 세전 차액',
              value: `${result.monthlyGrossDelta >= 0 ? '+' : ''}${formatWon(result.monthlyGrossDelta)}`,
            },
          ]}
          middleSlot={
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                <p className="text-xs font-bold text-[#263B53]">계약 기준 · 세전 급여 비교</p>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#718096]">이전 세전 연봉 / 월급</dt>
                    <dd className="font-mono-num font-semibold text-[#273444]">
                      {formatWon(result.previousAnnualSalary)} / {formatWon(result.previousMonthlyGross)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#718096]">새 세전 연봉 / 월급</dt>
                    <dd className="font-mono-num font-bold text-[#263B53]">
                      {formatWon(result.newAnnualSalary)} / {formatWon(result.newMonthlyGross)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-[#E2E8F0] pt-2">
                    <dt className="font-semibold text-[#273444]">세전 연간 증감액</dt>
                    <dd className="font-mono-num font-bold text-[#2563EB]">
                      {result.annualGrossDelta >= 0 ? '+' : ''}
                      {formatWon(result.annualGrossDelta)}
                    </dd>
                  </div>
                </dl>
              </div>

              {result.includeNetEstimate &&
                result.previousMonthlyNetEstimate !== null &&
                result.newMonthlyNetEstimate !== null &&
                result.monthlyNetDeltaEstimate !== null && (
                  <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-5">
                    <p className="text-xs font-bold text-[#5B429D]">
                      참고 추정치 · 예상 월 실수령액 비교 (세전과 별도)
                    </p>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#718096]">이전 추정 월 실수령</dt>
                        <dd className="font-mono-num font-semibold text-[#273444]">
                          약 {formatWon(result.previousMonthlyNetEstimate)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#718096]">변경 후 추정 월 실수령</dt>
                        <dd className="font-mono-num font-bold text-[#263B53]">
                          약 {formatWon(result.newMonthlyNetEstimate)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-t border-[#E2E8F0] pt-2">
                        <dt className="font-semibold text-[#273444]">추정 월 실수령 증가폭</dt>
                        <dd className="font-mono-num font-bold text-[#5B429D]">
                          {result.monthlyNetDeltaEstimate >= 0 ? '+' : ''}
                          {formatWon(result.monthlyNetDeltaEstimate)} (
                          {result.netRaiseRatePercentEstimate !== null && result.netRaiseRatePercentEstimate >= 0
                            ? '+'
                            : ''}
                          {formatNumber(result.netRaiseRatePercentEstimate ?? 0, 2)}%)
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-2 text-xs text-[#718096]">
                      2026년 4대보험·본인 1인·비과세 월 {formatWon(result.nonTaxableMonthly)} 기준 추정치입니다.
                    </p>
                  </div>
                )}
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {label: '이전 연봉', value: formatWon(result.previousAnnualSalary)},
            {label: '변경 후 연봉', value: formatWon(result.newAnnualSalary)},
            {label: '실수령 추정 비교', value: result.includeNetEstimate ? '포함 (추정치)' : '미포함'},
          ]}
          basisInfo="세전 연봉 12분할 기준 및 2026년 하반기 간이세액·4대보험 참고 추정"
          isStale={isStale}
        />
      )}
    </div>
  );
}
