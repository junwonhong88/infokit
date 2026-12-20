import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {RunningPaceMode, RunningPaceResult} from '../types/stage1LifeHealth';
import {calculateRunningPace} from '../utils/lifeHealthCalculations';
import {formatNumber, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function RunningPaceCalculator() {
  const [mode, setMode] = useState<RunningPaceMode>('pace-from-time');
  const [distanceStr, setDistanceStr] = useState('10');
  const [hoursStr, setHoursStr] = useState('0');
  const [minutesStr, setMinutesStr] = useState('50');
  const [secondsStr, setSecondsStr] = useState('0');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<RunningPaceResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const distanceKm = parseNumberInput(distanceStr);
    const hours = parseNumberInput(hoursStr || '0');
    const minutes = parseNumberInput(minutesStr || '0');
    const seconds = parseNumberInput(secondsStr || '0');

    if (!Number.isFinite(distanceKm) || distanceKm <= 0 || distanceKm > 1000) {
      setErrorMsg('거리는 0km 초과 ~ 1,000km 이하 숫자로 입력해 주세요.');
      return;
    }
    if (
      !Number.isFinite(hours) ||
      !Number.isFinite(minutes) ||
      !Number.isFinite(seconds) ||
      hours < 0 ||
      minutes < 0 ||
      seconds < 0
    ) {
      setErrorMsg('시간(시·분·초)은 0 이상의 숫자로 입력해 주세요.');
      return;
    }

    try {
      setErrorMsg(null);
      setResult(
        calculateRunningPace({
          mode,
          distanceKm,
          hours,
          minutes,
          seconds,
        })
      );
      setIsStale(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '입력값을 다시 확인해 주세요.');
    }
  };

  const handleReset = () => {
    setMode('pace-from-time');
    setDistanceStr('10');
    setHoursStr('0');
    setMinutesStr('50');
    setSecondsStr('0');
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
          <h2 className="text-xl font-bold text-[#273444]">러닝 페이스 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            달린 거리와 소요 시간(또는 목표 완주 시간)으로 1km당 평균 페이스(분/km), 평균 시속(km/h), 5K·10K·하프·풀코스 예상 완주 기록을 계산합니다.
          </p>
        </div>

        <div className="mt-5 grid max-w-lg grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setMode('pace-from-time');
              setResult(null);
              setErrorMsg(null);
            }}
            className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'pace-from-time'
                ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            기록으로 내 페이스 계산
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('target-time');
              setResult(null);
              setErrorMsg(null);
            }}
            className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'target-time'
                ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            목표 완주 시간 → 필요 페이스
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="running-distance"
            label={mode === 'pace-from-time' ? '달린 거리' : '목표 대회 거리'}
            unit="km"
            allowDecimal
            value={distanceStr}
            onChange={(v) => {
              setDistanceStr(v);
              markDirty();
            }}
            presets={[
              {label: '5km', value: '5'},
              {label: '10km', value: '10'},
              {label: '하프 (21.1km)', value: '21.0975'},
              {label: '풀코스 (42.195km)', value: '42.195'},
            ]}
          />

          <div>
            <span className="block text-sm font-semibold text-[#273444]">
              {mode === 'pace-from-time' ? '총 달린 시간 (시·분·초)' : '목표 완주 시간 (시·분·초)'}
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="run-hours" className="text-xs font-semibold text-[#718096]">
                  시간
                </label>
                <input
                  id="run-hours"
                  type="number"
                  min={0}
                  max={200}
                  value={hoursStr}
                  onChange={(e) => {
                    setHoursStr(e.target.value);
                    markDirty();
                  }}
                  className="mt-1 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 font-mono-num text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
                />
              </div>
              <div>
                <label htmlFor="run-minutes" className="text-xs font-semibold text-[#718096]">
                  분
                </label>
                <input
                  id="run-minutes"
                  type="number"
                  min={0}
                  max={999}
                  value={minutesStr}
                  onChange={(e) => {
                    setMinutesStr(e.target.value);
                    markDirty();
                  }}
                  className="mt-1 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 font-mono-num text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
                />
              </div>
              <div>
                <label htmlFor="run-seconds" className="text-xs font-semibold text-[#718096]">
                  초
                </label>
                <input
                  id="run-seconds"
                  type="number"
                  min={0}
                  max={999}
                  value={secondsStr}
                  onChange={(e) => {
                    setSecondsStr(e.target.value);
                    markDirty();
                  }}
                  className="mt-1 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 font-mono-num text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
                />
              </div>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {[
                {label: '25분 (5K)', h: '0', m: '25', s: '0'},
                {label: '50분 (10K)', h: '0', m: '50', s: '0'},
                {label: '1시간 55분 (하프)', h: '1', m: '55', s: '0'},
                {label: '3시간 59분 (Sub-4)', h: '3', m: '59', s: '0'},
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setHoursStr(p.h);
                    setMinutesStr(p.m);
                    setSecondsStr(p.s);
                    markDirty();
                  }}
                  className="min-h-[34px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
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
          title="러닝 페이스 계산 결과"
          primaryLabel={result.mode === 'pace-from-time' ? '1km 평균 페이스' : '목표 달성에 필요한 평균 페이스'}
          primaryValue={result.formattedPace}
          primarySubText={`평균 시속 ${formatNumber(result.speedKmh, 2)} km/h · 트랙 400m 약 ${result.lap400mLabel} (${formatNumber(result.distanceKm, 4)}km · ${result.formattedTotalTime})`}
          metrics={[
            {label: '평균 시속', value: `${formatNumber(result.speedKmh, 2)} km/h`},
            {label: '400m 랩타임', value: result.lap400mLabel},
            {label: '1km 환산 초', value: `${formatNumber(result.paceSecondsPerKm, 1)}초`},
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h4 className="text-sm font-bold text-[#273444]">
                동일 페이스({result.formattedPace}) 유지 시 거리별 예상 기록
              </h4>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {result.predictions.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-3"
                  >
                    <p className="text-xs font-semibold text-[#718096]">{item.label}</p>
                    <p className="mt-1 font-mono-num text-sm font-bold text-[#263B53]">
                      {item.formattedTime}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {label: '거리', value: `${formatNumber(result.distanceKm, 4)} km`},
            {label: '총 시간', value: result.formattedTotalTime},
            {label: '모드', value: result.mode === 'pace-from-time' ? '현재 페이스 계산' : '목표 페이스 산정'},
          ]}
          basisInfo="등속 주행 비례 계산 (총 초 ÷ 거리 km)"
          isStale={isStale}
        />
      )}
    </div>
  );
}
