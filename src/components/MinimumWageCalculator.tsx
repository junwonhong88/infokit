import React, {useState} from 'react';
import {Calculator, Info, RotateCcw} from 'lucide-react';
import type {
  MinimumWagePayType,
  MinimumWageResult,
  MinimumWageYear,
  WorkPatternOption,
} from '../types/calculator';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {
  calculateMinimumWageCheck,
  getMonthlyHoursForMinimumWage,
  MINIMUM_WAGE_BY_YEAR,
} from '../utils/laborCalculations';
import {NumberInputField} from './NumberInputField';
import {CalculationResultSection} from './CalculationResultSection';

interface MinimumWageErrors {
  basePayAmount?: string;
  dailyHours?: string;
  weeklyHours?: string;
  weeklyHolidayHours?: string;
  regularBonus?: string;
  welfareAllowance?: string;
  excludedOvertimePay?: string;
  excludedOtherPay?: string;
  form?: string;
}

const YEAR_OPTIONS: MinimumWageYear[] = ['2027', '2026', '2025', '2024'];

const WORK_PATTERN_OPTIONS: {
  id: WorkPatternOption;
  label: string;
  subLabel: string;
}[] = [
  {id: '5_days', label: '주 5일 · 40시간', subLabel: '1일 8h · 주휴 8h (월 209h)'},
  {id: '6_days', label: '주 6일 · 48시간', subLabel: '1일 8h · 주휴 8h (월 243h)'},
  {id: 'custom', label: '직접 입력 (단시간 등)', subLabel: '주 근무·주휴시간 직접 설정'},
];

export function MinimumWageCalculator() {
  const [year, setYear] = useState<MinimumWageYear>('2027');
  const [workPattern, setWorkPattern] = useState<WorkPatternOption>('5_days');
  const [payType, setPayType] = useState<MinimumWagePayType>('monthly');
  const [basePayAmountStr, setBasePayAmountStr] = useState<string>('');
  const [dailyHoursStr, setDailyHoursStr] = useState<string>('8');
  const [weeklyHoursStr, setWeeklyHoursStr] = useState<string>('40');
  const [weeklyHolidayHoursStr, setWeeklyHolidayHoursStr] = useState<string>('8');
  const [includeWeeklyHoliday, setIncludeWeeklyHoliday] = useState<boolean>(true);
  const [regularBonusStr, setRegularBonusStr] = useState<string>('');
  const [welfareAllowanceStr, setWelfareAllowanceStr] = useState<string>('');
  const [excludedOvertimePayStr, setExcludedOvertimePayStr] = useState<string>('');
  const [excludedOtherPayStr, setExcludedOtherPayStr] = useState<string>('');

  const [errors, setErrors] = useState<MinimumWageErrors>({});
  const [result, setResult] = useState<MinimumWageResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);

  const selectedSpec = MINIMUM_WAGE_BY_YEAR[year];

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleSelectWorkPattern = (pattern: WorkPatternOption) => {
    setWorkPattern(pattern);
    if (pattern === '5_days') {
      setDailyHoursStr('8');
      setWeeklyHoursStr('40');
      setWeeklyHolidayHoursStr('8');
      setIncludeWeeklyHoliday(true);
    } else if (pattern === '6_days') {
      setDailyHoursStr('8');
      setWeeklyHoursStr('48');
      setWeeklyHolidayHoursStr('8');
      setIncludeWeeklyHoliday(true);
    }
    setErrors((prev) => ({
      ...prev,
      dailyHours: undefined,
      weeklyHours: undefined,
      weeklyHolidayHours: undefined,
      form: undefined,
    }));
    markDirty();
  };

  const previewWeekly = parseNumberInput(weeklyHoursStr);
  const previewHoliday = parseNumberInput(weeklyHolidayHoursStr);
  const previewMonthlyHours =
    Number.isFinite(previewWeekly) && previewWeekly > 0 && Number.isFinite(previewHoliday) && previewHoliday >= 0
      ? getMonthlyHoursForMinimumWage(previewWeekly, previewHoliday, includeWeeklyHoliday)
      : 209;

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const basePayAmount = parseNumberInput(basePayAmountStr);
    const dailyHours = parseNumberInput(dailyHoursStr);
    const weeklyHours = parseNumberInput(weeklyHoursStr);
    const weeklyHolidayHours =
      weeklyHolidayHoursStr.trim() === '' ? 0 : parseNumberInput(weeklyHolidayHoursStr);
    const regularBonus =
      regularBonusStr.trim() === '' ? 0 : parseNumberInput(regularBonusStr);
    const welfareAllowance =
      welfareAllowanceStr.trim() === '' ? 0 : parseNumberInput(welfareAllowanceStr);
    const excludedOvertimePay =
      excludedOvertimePayStr.trim() === '' ? 0 : parseNumberInput(excludedOvertimePayStr);
    const excludedOtherPay =
      excludedOtherPayStr.trim() === '' ? 0 : parseNumberInput(excludedOtherPayStr);

    const nextErrors: MinimumWageErrors = {};

    if (!Number.isFinite(basePayAmount) || basePayAmount <= 0) {
      nextErrors.basePayAmount =
        payType === 'hourly'
          ? '지급 시급을 1원 이상 숫자로 입력해 주세요.'
          : '기본급(월급)을 1원 이상 숫자로 입력해 주세요.';
    }
    if (!Number.isFinite(dailyHours) || dailyHours <= 0 || dailyHours > 24) {
      nextErrors.dailyHours = '1일 근로시간은 0 초과 ~ 24시간 이하로 입력해 주세요.';
    }
    if (!Number.isFinite(weeklyHours) || weeklyHours <= 0 || weeklyHours > 168) {
      nextErrors.weeklyHours = '주 소정근로시간은 0 초과 ~ 168시간 이하로 입력해 주세요.';
    }
    if (
      !Number.isFinite(weeklyHolidayHours) ||
      weeklyHolidayHours < 0 ||
      weeklyHolidayHours > 24
    ) {
      nextErrors.weeklyHolidayHours = '주휴시간은 0 ~ 24시간 이하로 입력해 주세요.';
    }
    if (!Number.isFinite(regularBonus) || regularBonus < 0) {
      nextErrors.regularBonus = '정기상여금은 0원 이상 숫자로 입력해 주세요.';
    }
    if (!Number.isFinite(welfareAllowance) || welfareAllowance < 0) {
      nextErrors.welfareAllowance = '복리후생비는 0원 이상 숫자로 입력해 주세요.';
    }
    if (!Number.isFinite(excludedOvertimePay) || excludedOvertimePay < 0) {
      nextErrors.excludedOvertimePay = '연장·야간·휴일수당은 0원 이상 숫자로 입력해 주세요.';
    }
    if (!Number.isFinite(excludedOtherPay) || excludedOtherPay < 0) {
      nextErrors.excludedOtherPay = '기타 제외 수당은 0원 이상 숫자로 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateMinimumWageCheck({
      year,
      workPattern,
      payType,
      basePayAmount,
      dailyHours,
      weeklyHours,
      weeklyHolidayHours,
      includeWeeklyHoliday,
      regularBonus,
      welfareAllowance,
      excludedOvertimePay,
      excludedOtherPay,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setYear('2027');
    setWorkPattern('5_days');
    setPayType('monthly');
    setBasePayAmountStr('');
    setDailyHoursStr('8');
    setWeeklyHoursStr('40');
    setWeeklyHolidayHoursStr('8');
    setIncludeWeeklyHoliday(true);
    setRegularBonusStr('');
    setWelfareAllowanceStr('');
    setExcludedOvertimePayStr('');
    setExcludedOtherPayStr('');
    setErrors({});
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
          <h2 className="text-xl font-bold text-[#273444]">최저임금 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            적용 연도와 급여 방식(시급·월급), 근무형태와 수당을 입력하면 법정 최저임금 충족 여부와 차액을 계산합니다.
          </p>
        </div>

        {/* 연도 선택 및 2027 기준 안내 */}
        <div className="mt-6">
          <span className="block text-sm font-semibold text-[#273444]">적용 연도 선택</span>
          <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {YEAR_OPTIONS.map((yr) => {
              const spec = MINIMUM_WAGE_BY_YEAR[yr];
              const isSelected = year === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setYear(yr);
                    markDirty();
                  }}
                  className={`flex flex-col items-start rounded-xl border px-4 py-3 text-left transition-colors ${
                    isSelected
                      ? 'border-[#263B53] bg-[#E8EFF5]/70 ring-1 ring-[#263B53]'
                      : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F4F6F8]'
                  }`}
                >
                  <span className="text-sm font-bold text-[#273444]">
                    {spec.label} ({formatWon(spec.hourlyWage)}/시)
                  </span>
                  <span className="mt-0.5 text-xs text-[#718096]">
                    주 40h·209h 기준 월 {formatWon(spec.monthly209Wage)}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-[#718096]">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#638F8A]" aria-hidden="true" />
            <span>{selectedSpec.noticeRef}</span>
          </p>
        </div>

        {/* 급여 방식 & 근무 형태 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <span className="block text-sm font-semibold text-[#273444]">급여 지급 형태</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPayType('monthly');
                  setBasePayAmountStr('');
                  setErrors((prev) => ({...prev, basePayAmount: undefined, form: undefined}));
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  payType === 'monthly'
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                월급 기준 비교
              </button>
              <button
                type="button"
                onClick={() => {
                  setPayType('hourly');
                  setBasePayAmountStr('');
                  setErrors((prev) => ({...prev, basePayAmount: undefined, form: undefined}));
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  payType === 'hourly'
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                시급 기준 비교
              </button>
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#273444]">근무 형태</span>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {WORK_PATTERN_OPTIONS.map((opt) => {
                const isSelected = workPattern === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectWorkPattern(opt.id)}
                    className={`rounded-xl border px-2.5 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-[#263B53] bg-[#E8EFF5]/70 text-[#263B53] ring-1 ring-[#263B53]'
                        : 'border-[#E2E8F0] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                    }`}
                  >
                    <p className="text-xs font-bold">{opt.label}</p>
                    <p className="mt-0.5 text-xs leading-tight text-[#718096]">
                      {opt.subLabel}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 기본급 / 시급 + 근로시간 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="minwage-base-pay"
            label={payType === 'monthly' ? '월 기본급 (세전)' : '약정 시급 (세전)'}
            value={basePayAmountStr}
            onChange={(val) => {
              setBasePayAmountStr(val);
              setErrors((prev) => ({...prev, basePayAmount: undefined, form: undefined}));
              markDirty();
            }}
            unit="원"
            placeholder={payType === 'monthly' ? '예: 2,236,300' : '예: 10,700'}
            error={errors.basePayAmount}
            helperText={
              payType === 'monthly'
                ? '매월 고정으로 받는 기본급을 입력하세요. 상여금·식대는 아래 산입 항목에 입력할 수 있습니다.'
                : '근로계약서상 약정한 시간당 임금을 입력하세요.'
            }
            presets={
              payType === 'monthly'
                ? [
                    {label: '2027 기준 (2,236,300)', value: '2,236,300'},
                    {label: '2026 기준 (2,156,880)', value: '2,156,880'},
                    {label: '250만원', value: '2,500,000'},
                  ]
                : [
                    {label: '2027 기준 (10,700원)', value: '10,700'},
                    {label: '2026 기준 (10,320원)', value: '10,320'},
                    {label: '12,000원', value: '12,000'},
                  ]
            }
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <NumberInputField
              id="minwage-daily-hours"
              label="1일 시간"
              value={dailyHoursStr}
              onChange={(val) => {
                setDailyHoursStr(val);
                setWorkPattern('custom');
                setErrors((prev) => ({...prev, dailyHours: undefined, form: undefined}));
                markDirty();
              }}
              unit="h"
              allowDecimal
              placeholder="8"
              error={errors.dailyHours}
            />

            <NumberInputField
              id="minwage-weekly-hours"
              label="주 근로"
              value={weeklyHoursStr}
              onChange={(val) => {
                setWeeklyHoursStr(val);
                setWorkPattern('custom');
                const w = parseNumberInput(val);
                if (Number.isFinite(w) && w >= 0) {
                  setWeeklyHolidayHoursStr(w >= 15 ? formatNumber(Math.min(8, w / 5), 2) : '0');
                }
                setErrors((prev) => ({...prev, weeklyHours: undefined, form: undefined}));
                markDirty();
              }}
              unit="h"
              allowDecimal
              placeholder="40"
              error={errors.weeklyHours}
            />

            <NumberInputField
              id="minwage-holiday-hours"
              label="주휴시간"
              value={weeklyHolidayHoursStr}
              onChange={(val) => {
                setWeeklyHolidayHoursStr(val);
                setWorkPattern('custom');
                setErrors((prev) => ({...prev, weeklyHolidayHours: undefined, form: undefined}));
                markDirty();
              }}
              unit="h"
              allowDecimal
              placeholder="8"
              error={errors.weeklyHolidayHours}
            />
          </div>
        </div>

        {/* 주휴수당 포함 여부 */}
        <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] px-4 py-3.5">
          <label className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={includeWeeklyHoliday}
                onChange={(e) => {
                  setIncludeWeeklyHoliday(e.target.checked);
                  markDirty();
                }}
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#263B53] accent-[#263B53] focus:ring-[#263B53]"
              />
              <span className="text-sm font-semibold text-[#273444]">
                주휴수당 포함 기준 적용 (월 환산 {formatNumber(previewMonthlyHours)}시간)
              </span>
            </div>
            <span className="text-xs text-[#718096]">
              주 15시간 이상 근로 시 주휴시간을 합산해 비교해야 법정 최저월급과 정확히 비교됩니다.
            </span>
          </label>
        </div>

        {/* 산입 항목 vs 제외 항목 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-[#C3E2DA] bg-[#EFF5F4]/60 p-5">
            <div>
              <h3 className="text-sm font-bold text-[#273444]">
                최저임금 산입 수당 (월 환산액 · 선택)
              </h3>
              <p className="mt-1 text-xs text-[#718096]">
                2024년부터 매월 1회 이상 정기 지급되는 상여금과 현금성 복리후생비는 전액 최저임금에 산입됩니다.
              </p>
            </div>
            <NumberInputField
              id="minwage-regular-bonus"
              label="매월 정기상여금"
              value={regularBonusStr}
              onChange={(val) => {
                setRegularBonusStr(val);
                setErrors((prev) => ({...prev, regularBonus: undefined, form: undefined}));
                markDirty();
              }}
              unit="원"
              placeholder="미입력 시 0원"
              error={errors.regularBonus}
            />
            <NumberInputField
              id="minwage-welfare"
              label="현금성 복리후생비 (식대·교통비 등)"
              value={welfareAllowanceStr}
              onChange={(val) => {
                setWelfareAllowanceStr(val);
                setErrors((prev) => ({...prev, welfareAllowance: undefined, form: undefined}));
                markDirty();
              }}
              unit="원"
              placeholder="미입력 시 0원"
              error={errors.welfareAllowance}
            />
          </div>

          <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8] p-5">
            <div>
              <h3 className="text-sm font-bold text-[#273444]">
                최저임금 산입 제외 수당 (비교 대상 제외 · 선택)
              </h3>
              <p className="mt-1 text-xs text-[#718096]">
                연장·야간·휴일 가산수당, 연차수당, 실비변상·일시적 금품은 법정 최저임금 계산 시 포함되지 않습니다.
              </p>
            </div>
            <NumberInputField
              id="minwage-excluded-overtime"
              label="연장·야간·휴일근로수당"
              value={excludedOvertimePayStr}
              onChange={(val) => {
                setExcludedOvertimePayStr(val);
                setErrors((prev) => ({...prev, excludedOvertimePay: undefined, form: undefined}));
                markDirty();
              }}
              unit="원"
              placeholder="미입력 시 0원"
              error={errors.excludedOvertimePay}
            />
            <NumberInputField
              id="minwage-excluded-other"
              label="기타 제외 금품 (실비변상·일시금 등)"
              value={excludedOtherPayStr}
              onChange={(val) => {
                setExcludedOtherPayStr(val);
                setErrors((prev) => ({...prev, excludedOtherPay: undefined, form: undefined}));
                markDirty();
              }}
              unit="원"
              placeholder="미입력 시 0원"
              error={errors.excludedOtherPay}
            />
          </div>
        </div>

        {errors.form && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            {errors.form}
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#263B53] px-6 py-3.5 text-base font-bold text-white shadow-[0_2px_8px_rgba(38,59,83,0.16)] transition-colors hover:bg-[#1D2E42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/50 focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <Calculator className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>계산하기</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title={`${result.year}년 최저임금 비교 결과`}
          primaryLabel={
            result.isCompliant
              ? `${result.year}년 법정 최저임금(${formatWon(result.statutoryHourlyWage)}) 이상 충족`
              : `${result.year}년 법정 최저임금(${formatWon(result.statutoryHourlyWage)}) 대비 미달 예상`
          }
          primaryValue={`환산 시급 ${formatWon(result.actualHourlyWage)}`}
          primarySubText={
            result.isCompliant
              ? `법정 최저시급보다 시간당 +${formatWon(Math.abs(result.hourlyDifference))} · 월 기준 +${formatWon(Math.abs(result.monthlyDifference))} 여유가 있습니다.`
              : `법정 최저시급보다 시간당 -${formatWon(result.hourlyShortfall)} · 월 기준 -${formatWon(result.monthlyShortfall)} 부족합니다.`
          }
          isStale={isStale}
          notice={
            result.isCompliant
              ? {
                  tone: 'success',
                  title: `${result.year}년 최저임금 기준 충족 (환산 시급 ${formatWon(result.actualHourlyWage)})`,
                  description: `월 환산 ${formatNumber(result.monthlyPaidHours)}시간 기준 법정 필요 임금(${formatWon(result.requiredMonthlyWage)}) 이상입니다. 다만 제외 수당(${formatWon(result.excludedMonthlyPay)})은 산입에서 제외된 점과 주 40시간 초과 근무 시 별도 연장수당 발생 여부를 함께 확인하세요.`,
                }
              : {
                  tone: 'warning',
                  title: `최저임금 미달 예상 · 월 약 ${formatWon(result.monthlyShortfall)} 추가 인상 필요`,
                  description: `산입 대상 월 임금(${formatWon(result.actualMonthlyEquivalent)})을 월 기준시간(${formatNumber(result.monthlyPaidHours)}시간)으로 나눈 환산 시급이 ${result.year}년 법정 최저시급(${formatWon(result.statutoryHourlyWage)})보다 낮습니다. 비과세 식대·정기상여금 외 제외 수당이 섞여 있는지도 점검해 보세요.`,
                }
          }
          metrics={[
            {
              label: `${result.year}년 법정 기준 (입력시간 기준)`,
              value: `월 ${formatWon(result.requiredMonthlyWage)}`,
              subText: `시급 ${formatWon(result.statutoryHourlyWage)} · 월 ${formatNumber(result.monthlyPaidHours)}시간`,
            },
            {
              label: '산입 월 환산 임금',
              value: formatWon(result.actualMonthlyEquivalent),
              subText:
                result.excludedMonthlyPay > 0
                  ? `산입 제외 수당 ${formatWon(result.excludedMonthlyPay)} 별도`
                  : '최저임금 산입 항목 합계',
            },
            {
              label: result.isCompliant ? '최저임금 초과분' : '최저임금 부족분',
              value: result.isCompliant
                ? `+${formatWon(Math.abs(result.monthlyDifference))}/월`
                : `-${formatWon(result.monthlyShortfall)}/월`,
              subText: result.isCompliant
                ? `시간당 +${formatWon(Math.abs(result.hourlyDifference))}`
                : `시간당 -${formatWon(result.hourlyShortfall)}`,
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo={`최저임금법 · ${MINIMUM_WAGE_BY_YEAR[result.year].noticeRef}`}
          inputSummary={[
            {label: '적용 연도', value: `${result.year}년 (${formatWon(result.statutoryHourlyWage)})`},
            {
              label: '급여 방식',
              value: result.payType === 'hourly' ? '시급 기준' : '월급 기준',
            },
            {
              label: '월 환산 기준시간',
              value: `${formatNumber(result.monthlyPaidHours)}시간 (${
                result.includeWeeklyHoliday ? '주휴 포함' : '주휴 미포함'
              })`,
            },
            {
              label: '산입 / 제외 월 급여',
              value: `${formatWon(result.actualMonthlyEquivalent)} / ${formatWon(result.excludedMonthlyPay)}`,
            },
          ]}
        />
      )}

      {/* 2027년 적용 기준 및 연도별 최저임금 비교표 */}
      <section
        aria-labelledby="minwage-table-heading"
        className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3">
          <h3 id="minwage-table-heading" className="text-base font-bold text-[#273444] sm:text-lg">
            2027년 최저임금 및 연도별 비교표 (2024~2027년)
          </h3>
          <span className="text-xs text-[#64748B]">
            근거: 고용노동부 고시 제2026-60호(2026-08-05)
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#475569]">
          2027년 최저임금은 2027년 1월 1일부터 12월 31일까지 적용되며 시간급 <strong className="text-[#273444]">10,700원</strong>, 일급(8시간) <strong className="text-[#273444]">85,600원</strong>, 월 환산액(209시간) <strong className="text-[#273444]">2,236,300원</strong>입니다. 전년(2026년 10,320원) 대비 <strong className="text-[#273444]">3.7%(+380원)</strong> 인상되었습니다.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F4F6F8] text-xs font-bold text-[#273444]">
                <th className="px-3 py-2.5">적용 연도</th>
                <th className="px-3 py-2.5 text-right">시간급</th>
                <th className="px-3 py-2.5 text-right">일급 (8시간)</th>
                <th className="px-3 py-2.5 text-right">월 환산 (209시간)</th>
                <th className="px-3 py-2.5 text-right">전년 대비</th>
                <th className="px-3 py-2.5">적용 기간 · 비고</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {YEAR_OPTIONS.map((yr) => {
                const spec = MINIMUM_WAGE_BY_YEAR[yr];
                const isCurrent = yr === '2027';
                return (
                  <tr
                    key={yr}
                    className={isCurrent ? 'bg-[#EEF4FC]/60 font-semibold text-[#1E334A]' : 'text-[#334155]'}
                  >
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {spec.label}
                      {isCurrent && (
                        <span className="ml-1.5 inline-block rounded bg-[#263B53] px-1.5 py-0.5 text-xs font-semibold text-white">
                          현행
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                      {formatWon(spec.hourlyWage)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                      {formatWon(spec.daily8Wage)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">
                      {formatWon(spec.monthly209Wage)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-xs">
                      {spec.yoyChangeLabel}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#64748B]">
                      {spec.effectivePeriod} ({spec.noticeShort})
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
