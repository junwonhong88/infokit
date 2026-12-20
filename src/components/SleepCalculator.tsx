import React, {useState} from 'react';
import {Calculator, Moon, RotateCcw} from 'lucide-react';
import type {SleepCalcMode, SleepCalculatorResult} from '../types/stage1LifeHealth';
import {calculateSleepSchedule} from '../utils/lifeHealthCalculations';
import {parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function SleepCalculator() {
  const [mode, setMode] = useState<SleepCalcMode>('wake-to-bed');
  const [hourStr, setHourStr] = useState('7');
  const [minuteStr, setMinuteStr] = useState('0');
  const [fallAsleepStr, setFallAsleepStr] = useState('15');
  const [cycleMinutesStr, setCycleMinutesStr] = useState('90');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SleepCalculatorResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const applyTimePreset = (h: number, m: number) => {
    setHourStr(String(h));
    setMinuteStr(String(m));
    markDirty();
  };

  const applyNowBedTime = () => {
    const now = new Date();
    setMode('bed-to-wake');
    setHourStr(String(now.getHours()));
    setMinuteStr(String(now.getMinutes()));
    setErrorMsg(null);
    markDirty();
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const hour = Math.trunc(parseNumberInput(hourStr));
    const minute = Math.trunc(parseNumberInput(minuteStr));
    const fallAsleep = Math.round(parseNumberInput(fallAsleepStr));
    const cycleMinutes = Math.round(parseNumberInput(cycleMinutesStr));

    if (!Number.isFinite(hour) || hour < 0 || hour > 23) {
      setErrorMsg('시(0~23시)를 올바르게 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(minute) || minute < 0 || minute > 59) {
      setErrorMsg('분(0~59분)을 올바르게 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(fallAsleep) || fallAsleep < 0 || fallAsleep > 120) {
      setErrorMsg('잠드는 데 걸리는 시간은 0분~120분 사이로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(cycleMinutes) || cycleMinutes < 60 || cycleMinutes > 120) {
      setErrorMsg('1수면 사이클 길이는 60분~120분 범위로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateSleepSchedule({
        mode,
        hour,
        minute,
        fallAsleepMinutes: fallAsleep,
        cycleMinutes,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setMode('wake-to-bed');
    setHourStr('7');
    setMinuteStr('0');
    setFallAsleepStr('15');
    setCycleMinutesStr('90');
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
          <h2 className="text-xl font-bold text-[#273444]">수면시간 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            목표 기상 시각이나 취침 예정 시각을 입력하면 90분 수면 사이클과 잠드는 시간(입면 시간)을 반영한 권장 취침·기상 시각을 계산합니다.
          </p>
        </div>

        <div className="mt-5 grid max-w-lg grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setMode('wake-to-bed');
              setResult(null);
              setErrorMsg(null);
            }}
            className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'wake-to-bed'
                ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            기상 시각 기준 → 취침 추천
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('bed-to-wake');
              setResult(null);
              setErrorMsg(null);
            }}
            className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'bed-to-wake'
                ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            취침 시각 기준 → 기상 추천
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#273444]">
                {mode === 'wake-to-bed' ? '목표 기상 시각 (24시간 기준)' : '취침 예정 시각 (24시간 기준)'}
              </span>
              <button
                type="button"
                onClick={applyNowBedTime}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>지금 자면? (현재 시각 적용)</span>
              </button>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sleep-hour" className="text-xs font-semibold text-[#718096]">
                  시 (0~23)
                </label>
                <input
                  id="sleep-hour"
                  type="number"
                  min={0}
                  max={23}
                  value={hourStr}
                  onChange={(e) => {
                    setHourStr(e.target.value);
                    markDirty();
                  }}
                  className="mt-1 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 font-mono-num text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
                />
              </div>
              <div>
                <label htmlFor="sleep-minute" className="text-xs font-semibold text-[#718096]">
                  분 (0~59)
                </label>
                <input
                  id="sleep-minute"
                  type="number"
                  min={0}
                  max={59}
                  value={minuteStr}
                  onChange={(e) => {
                    setMinuteStr(e.target.value);
                    markDirty();
                  }}
                  className="mt-1 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 font-mono-num text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
                />
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(mode === 'wake-to-bed'
                ? [
                    {label: '06:00', h: 6, m: 0},
                    {label: '06:30', h: 6, m: 30},
                    {label: '07:00', h: 7, m: 0},
                    {label: '08:00', h: 8, m: 0},
                  ]
                : [
                    {label: '22:30', h: 22, m: 30},
                    {label: '23:00', h: 23, m: 0},
                    {label: '23:30', h: 23, m: 30},
                    {label: '00:30', h: 0, m: 30},
                  ]
              ).map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyTimePreset(preset.h, preset.m)}
                  className="min-h-[34px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1">
            <NumberInputField
              id="sleep-fall-asleep"
              label="잠드는 데 걸리는 시간 (입면 시간)"
              unit="분"
              value={fallAsleepStr}
              onChange={(v) => {
                setFallAsleepStr(v);
                markDirty();
              }}
              presets={[
                {label: '0분 (즉시)', value: '0'},
                {label: '10분', value: '10'},
                {label: '15분 (평균)', value: '15'},
                {label: '30분', value: '30'},
              ]}
            />
            <NumberInputField
              id="sleep-cycle-minutes"
              label="1수면 사이클 길이"
              unit="분"
              value={cycleMinutesStr}
              onChange={(v) => {
                setCycleMinutesStr(v);
                markDirty();
              }}
              presets={[
                {label: '85분', value: '85'},
                {label: '90분 (표준)', value: '90'},
                {label: '95분', value: '95'},
              ]}
            />
          </div>
        </div>

        <p className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs leading-relaxed text-[#718096]">
          참고 안내: 90분 수면 사이클은 평균적인 수면 주기 추정치이며 개인에 따라 차이가 있습니다. 성인 기준 권장 수면시간(7~9시간)을 확보하는 것이 건강 관리에 유리합니다.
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
          title="수면 사이클 추천 시각 결과"
          primaryLabel={
            result.mode === 'wake-to-bed'
              ? '성인 권장 5사이클 기준 취침 시각'
              : '성인 권장 5사이클 기준 기상 시각'
          }
          primaryValue={result.primaryOption.recommendedTimeLabel}
          primarySubText={`순수 수면 ${result.primaryOption.sleepHoursLabel} (입면 ${result.fallAsleepMinutes}분 별도 반영 · 기준 ${result.anchorTimeLabel})`}
          metrics={[
            {label: '6사이클 (9시간)', value: result.options[0].recommendedTimeLabel},
            {label: '5사이클 (7.5시간 · 권장)', value: result.options[1].recommendedTimeLabel},
            {label: '4사이클 (6시간)', value: result.options[2].recommendedTimeLabel},
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h4 className="text-sm font-bold text-[#273444]">수면 사이클별 전체 추천 시각표</h4>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {result.options.map((opt) => (
                  <div
                    key={opt.cycles}
                    className={`rounded-xl border px-4 py-3 ${
                      opt.isOptimal
                        ? 'border-[#F59E0B] bg-[#FFFBEB]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#273444]">
                        {opt.cycles}사이클 · 순수 수면 {opt.sleepHoursLabel}
                      </span>
                      <span className="font-semibold text-[#B45309]">{opt.badgeLabel}</span>
                    </div>
                    <p className="mt-1.5 font-mono-num text-base font-bold text-[#263B53]">
                      {opt.recommendedTimeLabel}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {
              label: result.mode === 'wake-to-bed' ? '목표 기상 시각' : '취침 예정 시각',
              value: result.anchorTimeLabel,
            },
            {label: '입면 시간', value: `${result.fallAsleepMinutes}분`},
            {label: '1수면 사이클', value: `${result.cycleMinutes}분`},
          ]}
          basisInfo="평균 90분 수면 사이클 및 입면 시간 가감 기준 (성인 권장 7~9시간)"
          isStale={isStale}
        />
      )}
    </div>
  );
}
