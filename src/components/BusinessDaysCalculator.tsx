import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {BusinessDaysMode, BusinessDaysResult} from '../types/lifeUtilityCalculators';
import {calculateBusinessDays} from '../utils/lifeUtilityCalculations';
import {parseNumberInput} from '../utils/formatters';
import {isValidIsoDate} from '../utils/security';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function BusinessDaysCalculator() {
  const [mode, setMode] = useState<BusinessDaysMode>('count_between');
  const [startDate, setStartDate] = useState('2026-05-01');
  const [endDate, setEndDate] = useState('2026-05-31');
  const [daysToAddStr, setDaysToAddStr] = useState('10');
  const [excludeWeekends, setExcludeWeekends] = useState(true);
  const [excludeStatutoryHolidays, setExcludeStatutoryHolidays] = useState(true);
  const [includeLaborDay, setIncludeLaborDay] = useState(false);
  const [includeStartDate, setIncludeStartDate] = useState(true);
  const [customHolidaysRaw, setCustomHolidaysRaw] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<BusinessDaysResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidIsoDate(startDate)) {
      setErrorMsg('시작 날짜를 올바른 형식(1900~2100년)으로 입력해 주세요.');
      return;
    }

    if (mode === 'count_between') {
      if (!isValidIsoDate(endDate)) {
        setErrorMsg('종료 날짜를 올바른 형식(1900~2100년)으로 입력해 주세요.');
        return;
      }
    } else {
      const days = Math.round(parseNumberInput(daysToAddStr));
      if (!Number.isFinite(days) || days < 1 || days > 2000) {
        setErrorMsg('계산할 영업일은 1일 ~ 2,000일 범위로 입력해 주세요.');
        return;
      }
    }

    const customTokens = customHolidaysRaw
      .split(/[,\n\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const token of customTokens) {
      if (!isValidIsoDate(token)) {
        setErrorMsg(`추가 휴무일 형식 오류: "${token}" (YYYY-MM-DD 형식으로 입력하세요)`);
        return;
      }
    }

    const daysToAdd = Math.round(parseNumberInput(daysToAddStr));
    setErrorMsg(null);
    setResult(
      calculateBusinessDays({
        mode,
        startDate,
        endDate,
        businessDaysToAdd: Number.isFinite(daysToAdd) ? daysToAdd : 10,
        excludeWeekends,
        excludeStatutoryHolidays,
        includeLaborDay,
        includeStartDate,
        customHolidayDates: customTokens,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setMode('count_between');
    setStartDate('2026-05-01');
    setEndDate('2026-05-31');
    setDaysToAddStr('10');
    setExcludeWeekends(true);
    setExcludeStatutoryHolidays(true);
    setIncludeLaborDay(false);
    setIncludeStartDate(true);
    setCustomHolidaysRaw('');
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
          <h2 className="text-xl font-bold text-[#273444]">근무일·영업일 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            주말(토·일)과 2025~2026년 대한민국 법정공휴일·대체공휴일을 제외하고 기간 내 실제 근무일수 또는 N영업일 후 날짜를 계산합니다.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 max-w-md">
          <button
            type="button"
            onClick={() => {
              setMode('count_between');
              setResult(null);
              setErrorMsg(null);
            }}
            className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'count_between'
                ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            기간 내 영업일 수
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('add_business_days');
              setResult(null);
              setErrorMsg(null);
            }}
            className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              mode === 'add_business_days'
                ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
            }`}
          >
            N영업일 후 날짜
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="biz-start-date" className="block text-sm font-semibold text-[#273444]">
              시작일 (기준일)
            </label>
            <input
              id="biz-start-date"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                markDirty();
              }}
              className="mt-2 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
            />
          </div>

          {mode === 'count_between' ? (
            <div>
              <label htmlFor="biz-end-date" className="block text-sm font-semibold text-[#273444]">
                종료일
              </label>
              <input
                id="biz-end-date"
                type="date"
                min="1900-01-01"
                max="2100-12-31"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  markDirty();
                }}
                className="mt-2 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
              />
            </div>
          ) : (
            <NumberInputField
              id="biz-add-days"
              label="경과할 영업일 수"
              unit="일"
              value={daysToAddStr}
              onChange={(v) => {
                setDaysToAddStr(v);
                markDirty();
              }}
              presets={[
                {label: '5영업일', value: '5'},
                {label: '10영업일', value: '10'},
                {label: '14영업일', value: '14'},
                {label: '20영업일', value: '20'},
              ]}
            />
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-4 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#273444]">
            <input
              type="checkbox"
              checked={excludeWeekends}
              onChange={(e) => {
                setExcludeWeekends(e.target.checked);
                markDirty();
              }}
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#263B53]"
            />
            <span>주말(토·일요일) 제외</span>
          </label>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#273444]">
            <input
              type="checkbox"
              checked={excludeStatutoryHolidays}
              onChange={(e) => {
                setExcludeStatutoryHolidays(e.target.checked);
                markDirty();
              }}
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#263B53]"
            />
            <span>2025~2026년 법정공휴일·대체공휴일 제외</span>
          </label>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#273444]">
            <input
              type="checkbox"
              checked={includeLaborDay}
              onChange={(e) => {
                setIncludeLaborDay(e.target.checked);
                markDirty();
              }}
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#263B53]"
            />
            <span>근로자의 날(5월 1일) 휴무 포함 (민간 기업)</span>
          </label>

          {mode === 'count_between' && (
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#273444]">
              <input
                type="checkbox"
                checked={includeStartDate}
                onChange={(e) => {
                  setIncludeStartDate(e.target.checked);
                  markDirty();
                }}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#263B53]"
              />
              <span>시작일 포함하여 카운트</span>
            </label>
          )}
        </div>

        <div className="mt-4">
          <label htmlFor="biz-custom-holidays" className="block text-xs font-semibold text-[#718096]">
            추가 회사 휴무일·창립기념일 직접 입력 (선택, YYYY-MM-DD 쉼표 구분)
          </label>
          <input
            id="biz-custom-holidays"
            type="text"
            maxLength={300}
            value={customHolidaysRaw}
            onChange={(e) => {
              setCustomHolidaysRaw(e.target.value);
              markDirty();
            }}
            placeholder="예: 2026-05-04, 2026-08-14"
            className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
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
            <span>영업일 계산하기</span>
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
          title="근무일·영업일 계산 결과"
          primaryLabel={result.mode === 'count_between' ? '실제 근무일(영업일)' : `${result.businessDaysCount}영업일 후 날짜`}
          primaryValue={
            result.mode === 'count_between'
              ? `${result.businessDaysCount}일`
              : result.resolvedEndDate
          }
          primarySubText={`전체 달력 일수 ${result.totalCalendarDays}일 중 주말 ${result.weekendDaysExcluded}일 · 평일 공휴일 ${result.holidayDaysExcluded}일 제외`}
          metrics={[
            {label: '전체 달력 일수', value: `${result.totalCalendarDays}일`},
            {label: '제외된 주말', value: `${result.weekendDaysExcluded}일`},
            {label: '제외된 평일 공휴·휴무', value: `${result.holidayDaysExcluded}일`},
          ]}
          notice={
            result.unsupportedYearsWarning
              ? {
                  tone: 'warning',
                  title: '2025~2026년 외 연도 공휴일 확인 필요',
                  description:
                    '내장된 대한민국 법정공휴일 표는 2025년·2026년 기준입니다. 다른 연도의 주말은 정상 제외되지만 해당 연도의 공휴일은 추가 휴무일 입력란에 넣어 확인하세요.',
                }
              : undefined
          }
          middleSlot={
            result.matchedHolidays.length > 0 ? (
              <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
                <h4 className="text-sm font-bold text-[#273444]">
                  기간 내 반영된 공휴일·휴무일 목록 ({result.matchedHolidays.length}건)
                </h4>
                <ul className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                  {result.matchedHolidays.map((h) => (
                    <li
                      key={h.date}
                      className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F4F6F8]/70 px-3 py-2"
                    >
                      <span className="font-mono-num font-semibold text-[#263B53]">{h.date}</span>
                      <span className="font-medium text-[#273444]">{h.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : undefined
          }
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {label: '시작일', value: result.startDate},
            {label: '도달/종료일', value: result.resolvedEndDate},
            {label: '근로자의 날 포함', value: includeLaborDay ? '포함(휴무)' : '제외'},
          ]}
          basisInfo="관공서의 공휴일에 관한 규정 (2025~2026년 법정공휴일·대체공휴일 내장)"
          isStale={isStale}
        />
      )}
    </div>
  );
}
