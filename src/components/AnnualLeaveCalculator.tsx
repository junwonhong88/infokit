import React, {useState} from 'react';
import {AlertCircle, Calculator, RotateCcw} from 'lucide-react';
import type {AnnualLeaveResult, CompanySizeOption} from '../types/calculator';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateAnnualLeaveAllowance} from '../utils/laborCalculations';
import {parseIsoDateParts} from '../utils/severanceCalculations';
import {isValidIsoDate} from '../utils/security';
import {NumberInputField} from './NumberInputField';
import {CalculationResultSection} from './CalculationResultSection';

interface AnnualLeaveErrors {
  startDate?: string;
  referenceDate?: string;
  retireDate?: string;
  attendanceRate?: string;
  customGrantedDays?: string;
  usedDays?: string;
  wageAmount?: string;
  dailyHours?: string;
  form?: string;
}

function getTodayIsoString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const COMPANY_SIZE_OPTIONS: {
  id: CompanySizeOption;
  label: string;
  description: string;
}[] = [
  {
    id: '5_or_more',
    label: '5인 이상 사업장',
    description: '근로기준법 제60조 연차유급휴가 적용',
  },
  {
    id: 'under_5',
    label: '5인 미만 사업장',
    description: '법정 연차 적용 제외 (회사 별도 약정 시 직접 입력)',
  },
  {
    id: 'unknown',
    label: '잘 모르겠음 (확인 필요)',
    description: '5인 이상 기준 참고치 계산 및 적용 조건 안내',
  },
];

export function AnnualLeaveCalculator() {
  const [startDate, setStartDate] = useState<string>('');
  const [referenceDate, setReferenceDate] = useState<string>(() => getTodayIsoString());
  const [isRetired, setIsRetired] = useState<boolean>(false);
  const [retireDate, setRetireDate] = useState<string>('');
  const [companySize, setCompanySize] = useState<CompanySizeOption>('5_or_more');
  const [attendanceRateStr, setAttendanceRateStr] = useState<string>('');
  const [customGrantedDaysStr, setCustomGrantedDaysStr] = useState<string>('');
  const [usedDaysStr, setUsedDaysStr] = useState<string>('0');
  const [wageInputMode, setWageInputMode] = useState<'daily' | 'hourly'>('hourly');
  const [wageAmountStr, setWageAmountStr] = useState<string>('');
  const [dailyHoursStr, setDailyHoursStr] = useState<string>('8');

  const [errors, setErrors] = useState<AnnualLeaveErrors>({});
  const [result, setResult] = useState<AnnualLeaveResult | null>(null);
  const [isStale, setIsStale] = useState<boolean>(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const parsedStart = parseIsoDateParts(startDate);
    const effectiveEndStr = isRetired ? retireDate : referenceDate;
    const parsedEnd = parseIsoDateParts(effectiveEndStr);

    const trimmedAttendance = attendanceRateStr.trim();
    const attendanceRate =
      trimmedAttendance === '' ? null : parseNumberInput(trimmedAttendance);

    const trimmedCustomGranted = customGrantedDaysStr.trim();
    const customGrantedDays =
      trimmedCustomGranted === '' ? null : parseNumberInput(trimmedCustomGranted);

    const trimmedUsed = usedDaysStr.trim();
    const usedDays = trimmedUsed === '' ? 0 : parseNumberInput(trimmedUsed);

    const wageAmount = parseNumberInput(wageAmountStr);
    const dailyHours = parseNumberInput(dailyHoursStr);

    const nextErrors: AnnualLeaveErrors = {};

    if (!parsedStart || !isValidIsoDate(startDate)) {
      nextErrors.startDate = '입사일을 1900~2100년 범위의 올바른 날짜로 선택해 주세요.';
    }
    if (!isRetired && (!parsedEnd || !isValidIsoDate(referenceDate))) {
      nextErrors.referenceDate = '계산 기준일을 1900~2100년 범위의 올바른 날짜로 선택해 주세요.';
    }
    if (isRetired && (!parsedEnd || !isValidIsoDate(retireDate))) {
      nextErrors.retireDate = '퇴직일을 1900~2100년 범위의 올바른 날짜로 선택해 주세요.';
    }

    if (parsedStart && parsedEnd) {
      const startMs = Date.UTC(parsedStart.year, parsedStart.month - 1, parsedStart.day);
      const endMs = Date.UTC(parsedEnd.year, parsedEnd.month - 1, parsedEnd.day);
      if (endMs <= startMs) {
        const msg = isRetired
          ? '퇴직일은 입사일보다 이후 날짜여야 합니다.'
          : '계산 기준일은 입사일보다 이후 날짜여야 합니다.';
        if (isRetired) nextErrors.retireDate = msg;
        else nextErrors.referenceDate = msg;
      }
    }

    if (
      attendanceRate !== null &&
      (!Number.isFinite(attendanceRate) || attendanceRate < 0 || attendanceRate > 100)
    ) {
      nextErrors.attendanceRate = '출근율은 0% ~ 100% 사이 숫자로 입력해 주세요.';
    }

    if (
      customGrantedDays !== null &&
      (!Number.isFinite(customGrantedDays) || customGrantedDays < 0 || customGrantedDays > 100)
    ) {
      nextErrors.customGrantedDays = '발생 연차 일수는 0일 ~ 100일 이하로 입력해 주세요.';
    }

    if (!Number.isFinite(usedDays) || usedDays < 0 || usedDays > 100) {
      nextErrors.usedDays = '사용한 연차 일수는 0일 이상 숫자로 입력해 주세요.';
    }

    if (!Number.isFinite(wageAmount) || wageAmount <= 0) {
      nextErrors.wageAmount =
        wageInputMode === 'daily'
          ? '1일 통상임금을 1원 이상 숫자로 입력해 주세요.'
          : '시간급 통상임금을 1원 이상 숫자로 입력해 주세요.';
    }

    if (!Number.isFinite(dailyHours) || dailyHours <= 0 || dailyHours > 24) {
      nextErrors.dailyHours = '1일 소정근로시간은 0 초과 ~ 24시간 이하로 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      nextErrors.form = '입력값을 확인한 뒤 다시 계산하기 버튼을 눌러 주세요.';
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const computed = calculateAnnualLeaveAllowance({
      startDate,
      referenceDate,
      isRetired,
      retireDate,
      companySize,
      attendanceRate,
      customGrantedDays,
      usedDays,
      wageInputMode,
      wageAmount,
      dailyHours,
    });
    setResult(computed);
    setIsStale(false);
  };

  const handleReset = () => {
    setStartDate('');
    setReferenceDate(getTodayIsoString());
    setIsRetired(false);
    setRetireDate('');
    setCompanySize('5_or_more');
    setAttendanceRateStr('');
    setCustomGrantedDaysStr('');
    setUsedDaysStr('0');
    setWageInputMode('hourly');
    setWageAmountStr('');
    setDailyHoursStr('8');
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
          <h2 className="text-xl font-bold text-[#273444]">연차수당 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            입사일과 기준일(또는 퇴직일), 연차 사용 일수와 통상임금을 입력하면 미사용 연차수당 예상 금액을 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* 입사일 */}
          <div className="space-y-2">
            <label htmlFor="annual-start-date" className="block text-sm font-semibold text-[#273444]">
              입사일
            </label>
            <input
              id="annual-start-date"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setErrors((prev) => ({...prev, startDate: undefined, form: undefined}));
                markDirty();
              }}
              aria-invalid={Boolean(errors.startDate)}
              className={`h-12 w-full rounded-xl border bg-white px-4 text-base font-medium text-[#273444] tabular-nums transition-colors focus:outline-none focus:ring-4 ${
                errors.startDate
                  ? 'border-red-500 focus:border-red-600 focus:ring-red-100'
                  : 'border-[#CBD5E1] focus:border-[#263B53] focus:ring-[#E8EFF5]'
              }`}
            />
            {errors.startDate ? (
              <p className="flex items-center gap-1.5 text-sm font-medium text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errors.startDate}</span>
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-[#718096]">
                근로계약상 입사일을 선택하세요. 1년 미만과 1년 이상 기준이 자동 구분됩니다.
              </p>
            )}
          </div>

          {/* 퇴직 여부 & 기준일 / 퇴직일 */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={isRetired ? 'annual-retire-date' : 'annual-reference-date'}
                className="block text-sm font-semibold text-[#273444]"
              >
                {isRetired ? '퇴직일 (마지막 근무일 다음 날 권장)' : '계산 기준일'}
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#273444]">
                <input
                  type="checkbox"
                  checked={isRetired}
                  onChange={(e) => {
                    setIsRetired(e.target.checked);
                    setErrors((prev) => ({
                      ...prev,
                      referenceDate: undefined,
                      retireDate: undefined,
                      form: undefined,
                    }));
                    markDirty();
                  }}
                  className="h-4 w-4 rounded border-[#CBD5E1] text-[#263B53] accent-[#263B53] focus:ring-[#263B53]"
                />
                <span>퇴직 정산 계산</span>
              </label>
            </div>

            {isRetired ? (
              <>
                <input
                  id="annual-retire-date"
                  type="date"
                  min="1900-01-01"
                  max="2100-12-31"
                  value={retireDate}
                  onChange={(e) => {
                    setRetireDate(e.target.value);
                    setErrors((prev) => ({...prev, retireDate: undefined, form: undefined}));
                    markDirty();
                  }}
                  aria-invalid={Boolean(errors.retireDate)}
                  className={`h-12 w-full rounded-xl border bg-white px-4 text-base font-medium text-[#273444] tabular-nums transition-colors focus:outline-none focus:ring-4 ${
                    errors.retireDate
                      ? 'border-red-500 focus:border-red-600 focus:ring-red-100'
                      : 'border-[#CBD5E1] focus:border-[#263B53] focus:ring-[#E8EFF5]'
                  }`}
                />
                {errors.retireDate ? (
                  <p className="flex items-center gap-1.5 text-sm font-medium text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errors.retireDate}</span>
                  </p>
                ) : (
                  <p className="text-xs leading-relaxed text-[#718096]">
                    퇴직으로 미사용한 연차는 사용촉진 대상 기간이 지났더라도 정산 대상이 될 수 있습니다.
                  </p>
                )}
              </>
            ) : (
              <>
                <div className="flex gap-2">
                  <input
                    id="annual-reference-date"
                    type="date"
                    min="1900-01-01"
                    max="2100-12-31"
                    value={referenceDate}
                    onChange={(e) => {
                      setReferenceDate(e.target.value);
                      setErrors((prev) => ({...prev, referenceDate: undefined, form: undefined}));
                      markDirty();
                    }}
                    aria-invalid={Boolean(errors.referenceDate)}
                    className={`h-12 w-full rounded-xl border bg-white px-4 text-base font-medium text-[#273444] tabular-nums transition-colors focus:outline-none focus:ring-4 ${
                      errors.referenceDate
                        ? 'border-red-500 focus:border-red-600 focus:ring-red-100'
                        : 'border-[#CBD5E1] focus:border-[#263B53] focus:ring-[#E8EFF5]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceDate(getTodayIsoString());
                      setErrors((prev) => ({...prev, referenceDate: undefined, form: undefined}));
                      markDirty();
                    }}
                    className="h-12 rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] px-3.5 text-xs font-semibold text-[#273444] transition-colors hover:bg-[#E8EFF5] whitespace-nowrap shrink-0"
                  >
                    오늘
                  </button>
                </div>
                {errors.referenceDate ? (
                  <p className="flex items-center gap-1.5 text-sm font-medium text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errors.referenceDate}</span>
                  </p>
                ) : (
                  <p className="text-xs leading-relaxed text-[#718096]">
                    연차 발생·정산 기준이 되는 날짜를 선택하세요.
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* 상시근로자 수 */}
        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-[#273444]">상시근로자 수</legend>
          <p className="mt-1 text-xs text-[#718096]">
            연차유급휴가(근로기준법 제60조)는 상시근로자 5인 이상 사업장에 적용됩니다.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {COMPANY_SIZE_OPTIONS.map((option) => {
              const isSelected = companySize === option.id;
              return (
                <label
                  key={option.id}
                  className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition-colors ${
                    isSelected
                      ? 'border-[#263B53] bg-[#E8EFF5]/70 ring-1 ring-[#263B53]'
                      : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F4F6F8]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="annual-company-size"
                      value={option.id}
                      checked={isSelected}
                      onChange={() => {
                        setCompanySize(option.id);
                        markDirty();
                      }}
                      className="h-4 w-4 border-[#CBD5E1] text-[#263B53] accent-[#263B53] focus:ring-[#263B53]"
                    />
                    <span className="text-sm font-bold text-[#273444]">{option.label}</span>
                  </div>
                  <p className="mt-2 pl-6 text-xs leading-relaxed text-[#718096]">
                    {option.description}
                  </p>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* 연차 일수 & 출근율 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <NumberInputField
            id="annual-attendance-rate"
            label="전년도 출근율 (선택)"
            value={attendanceRateStr}
            onChange={(val) => {
              setAttendanceRateStr(val);
              setErrors((prev) => ({...prev, attendanceRate: undefined, form: undefined}));
              markDirty();
            }}
            unit="%"
            allowDecimal
            placeholder="미입력 시 80% 이상 가정"
            error={errors.attendanceRate}
            helperText="1년 이상 근속 시 출근율 80% 이상이면 기본 15일(3년 이상 가산)이 발생합니다."
            presets={[
              {label: '100%', value: '100'},
              {label: '80%', value: '80'},
              {label: '75%', value: '75'},
            ]}
          />

          <NumberInputField
            id="annual-custom-granted"
            label="발생 연차 일수 (직접 입력·선택)"
            value={customGrantedDaysStr}
            onChange={(val) => {
              setCustomGrantedDaysStr(val);
              setErrors((prev) => ({...prev, customGrantedDays: undefined, form: undefined}));
              markDirty();
            }}
            unit="일"
            allowDecimal
            placeholder="미입력 시 자동 산정"
            error={errors.customGrantedDays}
            helperText="사내 시스템상 부여된 연차 일수(반차 포함)를 직접 알고 있다면 입력하세요."
          />

          <NumberInputField
            id="annual-used-days"
            label="사용한 연차 일수"
            value={usedDaysStr}
            onChange={(val) => {
              setUsedDaysStr(val);
              setErrors((prev) => ({...prev, usedDays: undefined, form: undefined}));
              markDirty();
            }}
            unit="일"
            allowDecimal
            placeholder="0"
            error={errors.usedDays}
            helperText="반차(0.5일), 반반차(0.25일) 등 소수점 단위로도 입력할 수 있습니다."
            presets={[
              {label: '0일', value: '0'},
              {label: '5일', value: '5'},
              {label: '10일', value: '10'},
            ]}
          />
        </div>

        {/* 통상임금 입력 기준 & 근로시간 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#273444]">통상임금 입력 기준</span>
              <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setWageInputMode('hourly');
                    setErrors((prev) => ({...prev, wageAmount: undefined, form: undefined}));
                    markDirty();
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    wageInputMode === 'hourly'
                      ? 'bg-[#263B53] text-white shadow-xs'
                      : 'text-[#718096] hover:text-[#273444]'
                  }`}
                >
                  시간급 통상임금
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWageInputMode('daily');
                    setErrors((prev) => ({...prev, wageAmount: undefined, form: undefined}));
                    markDirty();
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    wageInputMode === 'daily'
                      ? 'bg-[#263B53] text-white shadow-xs'
                      : 'text-[#718096] hover:text-[#273444]'
                  }`}
                >
                  1일 통상임금
                </button>
              </div>
            </div>

            <NumberInputField
              id="annual-wage-amount"
              label={wageInputMode === 'hourly' ? '시간급 통상임금' : '1일 통상임금'}
              value={wageAmountStr}
              onChange={(val) => {
                setWageAmountStr(val);
                setErrors((prev) => ({...prev, wageAmount: undefined, form: undefined}));
                markDirty();
              }}
              unit="원"
              placeholder={wageInputMode === 'hourly' ? '예: 15,000' : '예: 120,000'}
              error={errors.wageAmount}
              helperText={
                wageInputMode === 'hourly'
                  ? '시간급 통상임금 × 1일 소정근로시간으로 1일 통상임금을 계산합니다.'
                  : '1일 통상임금을 직접 입력하면 미사용 연차 일수를 바로 곱해 계산합니다.'
              }
              presets={
                wageInputMode === 'hourly'
                  ? [
                      {label: '10,320원', value: '10,320'},
                      {label: '12,000원', value: '12,000'},
                      {label: '15,000원', value: '15,000'},
                    ]
                  : [
                      {label: '10만원', value: '100,000'},
                      {label: '12만원', value: '120,000'},
                      {label: '15만원', value: '150,000'},
                    ]
              }
            />
          </div>

          <NumberInputField
            id="annual-daily-hours"
            label="1일 소정근로시간"
            value={dailyHoursStr}
            onChange={(val) => {
              setDailyHoursStr(val);
              setErrors((prev) => ({...prev, dailyHours: undefined, form: undefined}));
              markDirty();
            }}
            unit="시간"
            allowDecimal
            placeholder="8"
            error={errors.dailyHours}
            helperText="시간급 통상임금 입력 시 1일 통상임금 환산에 적용됩니다. (통상 8시간)"
            presets={[
              {label: '8시간', value: '8'},
              {label: '7시간', value: '7'},
              {label: '4시간', value: '4'},
            ]}
          />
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
          title="연차수당 계산 결과"
          primaryLabel={
            result.isStatutoryEligible
              ? `예상 미사용 연차수당 (미사용 ${formatNumber(result.unusedDays, 2)}일 기준)`
              : '예상 미사용 연차수당 (5인 미만 사업장 · 법정 미발생)'
          }
          primaryValue={formatWon(result.estimatedAllowance)}
          primarySubText={`계속근로기간 ${result.serviceDuration.formattedLabel} · 발생 ${formatNumber(result.grantedDays, 2)}일 - 사용 ${formatNumber(result.usedDays, 2)}일 = 미사용 ${formatNumber(result.unusedDays, 2)}일`}
          isStale={isStale}
          notice={
            !result.isStatutoryEligible
              ? {
                  tone: 'warning',
                  title: '상시근로자 5인 미만 사업장은 법정 연차휴가 의무가 적용되지 않습니다',
                  description:
                    '근로기준법 제60조는 상시 5인 이상 사업장에 적용됩니다. 다만 회사 취업규칙이나 근로계약으로 별도 유급연차를 약정한 경우 "발생 연차 일수(직접 입력)"에 입력해 참고 금액을 계산해 볼 수 있습니다.',
                }
              : result.needsConfirmation
                ? {
                    tone: 'warning',
                    title: '사업장 규모 또는 출근율 80% 미만 기준 확인이 필요합니다',
                    description:
                      result.companySize === 'unknown'
                        ? '상시근로자 수 확인 필요 상태로 5인 이상 법정 기준을 적용해 산정했습니다. 실제 상시근로자 수(5인 이상 여부)와 주 15시간 이상 근로 여부를 확인하세요.'
                        : '전년도 출근율이 80% 미만인 경우 1년간 개근한 달에 대해 1개월당 1일의 연차가 발생합니다. 실제 개근 월수를 "발생 연차 일수(직접 입력)"에 입력해 확인해 주세요.',
                  }
                : {
                    tone: 'info',
                    title: result.isRetired
                      ? '퇴직 정산 시 연차 사용촉진 예외를 함께 확인하세요'
                      : '연차 사용촉진 절차 진행 여부에 따라 지급 의무가 달라질 수 있습니다',
                    description: result.isRetired
                      ? '퇴직으로 인해 연차휴가를 사용할 수 없게 된 미사용 연차는 원칙적으로 수당으로 청구할 수 있습니다. 다만 입사 1년 미만 월차와 1년차 연차의 합산 여부는 회사 회계연도 정산 기준에 따라 달라질 수 있습니다.'
                      : '회사가 근로기준법 제61조에 따른 서면 사용촉진 절차를 적법하게 이행한 경우 미사용 연차수당 지급 의무가 면제될 수 있습니다.',
                  }
          }
          metrics={[
            {
              label: '미사용 연차 일수',
              value: `${formatNumber(result.unusedDays, 2)}일`,
              subText: `발생 ${formatNumber(result.grantedDays, 2)}일 중 ${formatNumber(result.usedDays, 2)}일 사용`,
            },
            {
              label: '적용 1일 통상임금',
              value: formatWon(result.dailyWage),
              subText: `정확값 ${formatNumber(result.exactDailyWage, 2)}원/일`,
            },
            {
              label: '계속근로기간',
              value: result.serviceDuration.formattedLabel,
              subText: `총 ${formatNumber(result.serviceDuration.totalDays)}일 (${
                result.grantedDaysSource === 'custom' ? '발생일수 직접 입력' : '법정 기준 자동 산정'
              })`,
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="근로기준법 제60조 · 제61조 기준 (상시 5인 이상 · 주 15시간 이상)"
          inputSummary={[
            {
              label: '근로 기간 기준',
              value: `${result.startDate} ~ ${result.effectiveEndDate}${result.isRetired ? ' (퇴직)' : ''}`,
            },
            {
              label: '상시근로자 수',
              value:
                result.companySize === '5_or_more'
                  ? '5인 이상'
                  : result.companySize === 'under_5'
                    ? '5인 미만'
                    : '확인 필요',
            },
            {
              label: '발생 / 사용 연차',
              value: `${formatNumber(result.grantedDays, 2)}일 / ${formatNumber(result.usedDays, 2)}일`,
            },
            {
              label: '1일 통상임금',
              value: formatWon(result.dailyWage),
            },
          ]}
        />
      )}
    </div>
  );
}
