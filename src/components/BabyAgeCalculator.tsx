import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {BabyAgeResult} from '../types/stage1LifeHealth';
import {calculateBabyAge} from '../utils/lifeHealthCalculations';
import {formatNumber} from '../utils/formatters';
import {isValidIsoDate} from '../utils/security';
import {CalculationResultSection} from './CalculationResultSection';

function getDefaultTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function BabyAgeCalculator() {
  const [birthDate, setBirthDate] = useState('2026-01-15');
  const [referenceDate, setReferenceDate] = useState(getDefaultTodayIso);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<BabyAgeResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidIsoDate(birthDate)) {
      setErrorMsg('아기 출생일을 올바른 날짜(YYYY-MM-DD)로 입력해 주세요.');
      return;
    }
    if (!isValidIsoDate(referenceDate)) {
      setErrorMsg('기준일을 올바른 날짜(YYYY-MM-DD)로 입력해 주세요.');
      return;
    }

    try {
      setErrorMsg(null);
      setResult(calculateBabyAge({birthDate, referenceDate}));
      setIsStale(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '날짜를 다시 확인해 주세요.');
    }
  };

  const handleReset = () => {
    setBirthDate('2026-01-15');
    setReferenceDate(getDefaultTodayIso());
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
            아기 개월 수·백일·돌 계산기
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            아기 출생일과 기준일을 입력하면 만 개월 수, 생후 일수(출생 당일 1일 기준), 50일·백일(100일)·200일·첫돌·두돌·세돌 날짜를 윤년까지 정확하게 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="baby-birth-date" className="block text-sm font-semibold text-[#273444]">
              아기 출생일
            </label>
            <input
              id="baby-birth-date"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={birthDate}
              onChange={(e) => {
                setBirthDate(e.target.value);
                markDirty();
              }}
              className="mt-2 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 font-mono-num text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="baby-ref-date" className="block text-sm font-semibold text-[#273444]">
                기준일 (확인 날짜)
              </label>
              <button
                type="button"
                onClick={() => {
                  setReferenceDate(getDefaultTodayIso());
                  markDirty();
                }}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
              >
                오늘 날짜 적용
              </button>
            </div>
            <input
              id="baby-ref-date"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={referenceDate}
              onChange={(e) => {
                setReferenceDate(e.target.value);
                markDirty();
              }}
              className="mt-2 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 font-mono-num text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
            />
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
          title="아기 개월 수·기념일 계산 결과"
          primaryLabel="현재 아기 월령 (만 개월 수)"
          primaryValue={result.monthlyAgeLabel}
          primarySubText={`생후 ${formatNumber(result.koreanDaysIncludingBirth)}일째 (${result.weeksLabel} · 출생 당일 1일 기준 / 순수 경과 ${formatNumber(result.elapsedDaysExclusive)}일)`}
          metrics={[
            {label: '생후 일수 (초일 포함)', value: `${formatNumber(result.koreanDaysIncludingBirth)}일째`},
            {label: '백일 (100일)', value: result.anniversaries[1].date},
            {label: '첫돌 (1세 생일)', value: result.anniversaries[4].date},
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h4 className="text-sm font-bold text-[#273444]">
                아기 주요 기념일 일정표 (출생 {result.birthDate} {result.birthDayOfWeek})
              </h4>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#718096]">
                      <th className="py-2 pr-3">기념일</th>
                      <th className="py-2 px-3">날짜</th>
                      <th className="py-2 px-3">요일</th>
                      <th className="py-2 pl-3 text-right">기준일 대비</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {result.anniversaries.map((item) => (
                      <tr key={item.label}>
                        <td className="py-2.5 pr-3 font-semibold text-[#273444]">
                          {item.label}
                          {item.leapNote && (
                            <p className="mt-0.5 text-xs font-normal text-[#718096]">
                              {item.leapNote}
                            </p>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono-num font-bold text-[#263B53]">
                          {item.date}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-[#718096]">{item.dayOfWeek}</td>
                        <td
                          className={`py-2.5 pl-3 text-right text-xs font-semibold ${
                            item.isPassed ? 'text-[#718096]' : 'text-[#2563EB]'
                          }`}
                        >
                          {item.ddayLabel}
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
            {label: '출생일', value: `${result.birthDate} (${result.birthDayOfWeek})`},
            {label: '기준일', value: result.referenceDate},
          ]}
          basisInfo="한국식 생후 일수(초일 산입) 및 달력 월·윤년 기준 만 월령 산정"
          isStale={isStale}
        />
      )}
    </div>
  );
}
