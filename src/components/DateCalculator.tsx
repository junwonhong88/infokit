import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {DateCalcMode, DateCalcResult} from '../types/lifeUtilityCalculators';
import {calculateDateDiffOrAdd} from '../utils/lifeUtilityCalculations';
import {parseNumberInput} from '../utils/formatters';
import {isValidIsoDate} from '../utils/security';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function DateCalculator() {
  const [mode, setMode] = useState<DateCalcMode>('diff_days');
  const [baseDate, setBaseDate] = useState('2026-01-01');
  const [targetDate, setTargetDate] = useState('2026-12-31');
  const [includeStartDay, setIncludeStartDay] = useState(true);
  const [offsetDaysStr, setOffsetDaysStr] = useState('100');
  const [offsetDirection, setOffsetDirection] = useState<'after' | 'before'>('after');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<DateCalcResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidIsoDate(baseDate)) {
      setErrorMsg('기준 날짜를 올바른 형식(1900~2100년)으로 선택해 주세요.');
      return;
    }

    if (mode === 'diff_days') {
      if (!isValidIsoDate(targetDate)) {
        setErrorMsg('목표 날짜를 올바른 형식(1900~2100년)으로 선택해 주세요.');
        return;
      }
    } else {
      const offsetDays = Math.round(parseNumberInput(offsetDaysStr));
      if (!Number.isFinite(offsetDays) || offsetDays < 1 || offsetDays > 36500) {
        setErrorMsg('이동할 일수는 1일 ~ 36,500일 범위로 입력해 주세요.');
        return;
      }
    }

    const offsetDays = Math.round(parseNumberInput(offsetDaysStr));
    setErrorMsg(null);
    setResult(
      calculateDateDiffOrAdd({
        mode,
        baseDate,
        targetDate,
        includeStartDay,
        offsetDays: Number.isFinite(offsetDays) ? offsetDays : 100,
        offsetDirection,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setMode('diff_days');
    setBaseDate('2026-01-01');
    setTargetDate('2026-12-31');
    setIncludeStartDay(true);
    setOffsetDaysStr('100');
    setOffsetDirection('after');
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
          <h2 className="text-xl font-bold text-[#273444]">날짜 차이·디데이 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            두 날짜 사이의 경과 일수와 D-Day를 계산하거나, 기준일로부터 N일 전·후 날짜와 100일·1년 기념일을 한눈에 확인합니다.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 max-w-md">
          <button
            type="button"
            onClick={() => {
              setMode('diff_days');
              setResult(null);
              setErrorMsg(null);
            }}
            className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'diff_days'
                ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            두 날짜 일수 · 디데이
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('add_days');
              setResult(null);
              setErrorMsg(null);
            }}
            className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'add_days'
                ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            N일 전 · 후 날짜 찾기
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="date-base" className="block text-sm font-semibold text-[#273444]">
              기준 날짜
            </label>
            <input
              id="date-base"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={baseDate}
              onChange={(e) => {
                setBaseDate(e.target.value);
                markDirty();
              }}
              className="mt-2 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
            />
          </div>

          {mode === 'diff_days' ? (
            <div>
              <label htmlFor="date-target" className="block text-sm font-semibold text-[#273444]">
                비교할 날짜 (목표일)
              </label>
              <input
                id="date-target"
                type="date"
                min="1900-01-01"
                max="2100-12-31"
                value={targetDate}
                onChange={(e) => {
                  setTargetDate(e.target.value);
                  markDirty();
                }}
                className="mt-2 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
              />
            </div>
          ) : (
            <NumberInputField
              id="date-offset-days"
              label="계산할 일수 (N일)"
              unit="일"
              value={offsetDaysStr}
              onChange={(v) => {
                setOffsetDaysStr(v);
                markDirty();
              }}
              presets={[
                {label: '30일', value: '30'},
                {label: '100일', value: '100'},
                {label: '180일', value: '180'},
                {label: '365일', value: '365'},
              ]}
            />
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-6">
          {mode === 'add_days' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setOffsetDirection('after');
                  markDirty();
                }}
                className={`min-h-[40px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  offsetDirection === 'after'
                    ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                기준일로부터 이후 (+)
              </button>
              <button
                type="button"
                onClick={() => {
                  setOffsetDirection('before');
                  markDirty();
                }}
                className={`min-h-[40px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  offsetDirection === 'before'
                    ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                기준일로부터 이전 (-)
              </button>
            </div>
          )}

          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#273444]">
            <input
              type="checkbox"
              checked={includeStartDay}
              onChange={(e) => {
                setIncludeStartDay(e.target.checked);
                markDirty();
              }}
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#263B53]"
            />
            <span>초일 포함 (첫날을 1일로 계산 · 기념일 기준)</span>
          </label>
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
          title="날짜 차이·디데이 계산 결과"
          primaryLabel={result.mode === 'diff_days' ? '총 일수 차이' : '계산된 날짜'}
          primaryValue={
            result.mode === 'diff_days'
              ? `${result.totalDays.toLocaleString('ko-KR')}일`
              : `${result.resolvedDate} (${result.dayOfWeekLabel})`
          }
          primarySubText={
            result.mode === 'diff_days'
              ? `${result.ddayBadgeLabel} · ${result.weeksAndDaysLabel} (${result.approxMonthsLabel})`
              : `${result.baseDate} 기준 ${result.ddayBadgeLabel} (${result.weeksAndDaysLabel})`
          }
          metrics={[
            {label: '기준 표기', value: result.ddayBadgeLabel},
            {label: '주 · 일 환산', value: result.weeksAndDaysLabel},
            {
              label: result.mode === 'diff_days' ? '목표일 요일' : '개월 환산',
              value:
                result.mode === 'diff_days' ? result.dayOfWeekLabel : result.approxMonthsLabel,
            },
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h4 className="text-sm font-bold text-[#273444]">
                기준일({result.baseDate}) 주요 기념일 참고표
              </h4>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {result.anniversaries.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-[#E2E8F0] bg-[#F4F6F8]/70 px-3 py-2.5"
                  >
                    <p className="text-xs font-semibold text-[#718096]">{item.label}</p>
                    <p className="mt-0.5 font-mono-num text-sm font-bold text-[#263B53]">
                      {item.date}
                    </p>
                    <p className="text-xs text-[#718096]">{item.dayOfWeek}</p>
                  </div>
                ))}
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {label: '기준 날짜', value: result.baseDate},
            {
              label: result.mode === 'diff_days' ? '목표 날짜' : '이동 일수',
              value:
                result.mode === 'diff_days' ? result.resolvedDate : result.ddayBadgeLabel,
            },
            {label: '초일 포함', value: includeStartDay ? '포함' : '미포함'},
          ]}
          basisInfo="그레고리력 UTC 일수 기준 (윤년 자동 반영)"
          isStale={isStale}
        />
      )}
    </div>
  );
}
