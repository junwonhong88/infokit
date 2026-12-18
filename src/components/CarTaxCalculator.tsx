import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import {CAR_TAX_PREPAY_CONFIG} from '../config/automotiveRates';
import type {
  CarAnnualPrepayMonth,
  CarTaxResult,
  CarTaxVehicleType,
} from '../types/expandedCalculators';
import {calculateCarTax} from '../utils/automotiveCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function CarTaxCalculator() {
  const [vehicleType, setVehicleType] = useState<CarTaxVehicleType>('non_biz_passenger');
  const [ccStr, setCcStr] = useState('1,999');
  const [regYearStr, setRegYearStr] = useState('2024');
  const [taxYearStr, setTaxYearStr] = useState('2026');
  const [prepayMonth, setPrepayMonth] = useState<CarAnnualPrepayMonth>('jan');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CarTaxResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const needsDisplacement =
    vehicleType === 'non_biz_passenger' || vehicleType === 'biz_passenger';

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const displacementCc = needsDisplacement ? Math.round(parseNumberInput(ccStr)) : 0;
    const registrationYear = Math.round(parseNumberInput(regYearStr));
    const taxYear = Math.round(parseNumberInput(taxYearStr));

    if (needsDisplacement && (!Number.isFinite(displacementCc) || displacementCc <= 0)) {
      setErrorMsg('배기량(cc)을 1cc 이상 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(registrationYear) || registrationYear < 1990 || registrationYear > 2030) {
      setErrorMsg('최초 등록연도를 1990 ~ 2030 사이로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(taxYear) || taxYear < 2020 || taxYear > 2030) {
      setErrorMsg('과세 기준 연도를 2020 ~ 2030 사이로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateCarTax({
        vehicleType,
        displacementCc,
        registrationYear,
        taxYear,
        prepayMonth,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setVehicleType('non_biz_passenger');
    setCcStr('1,999');
    setRegYearStr('2024');
    setTaxYearStr('2026');
    setPrepayMonth('jan');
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
          <h2 className="text-xl font-bold text-[#273444]">자동차세 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            차종(승용·전기·승합·화물), 배기량, 최초 등록연도에 따른 차령 경감(최대 50%)과 지방교육세(30%), 2026년 연납 할인 금액을 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="car-tax-type" className="block text-sm font-semibold text-[#273444]">
              차종 및 용도
            </label>
            <select
              id="car-tax-type"
              value={vehicleType}
              onChange={(e) => {
                setVehicleType(e.target.value as CarTaxVehicleType);
                markDirty();
              }}
              className="mt-2 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm font-semibold text-[#273444]"
            >
              <option value="non_biz_passenger">비영업용 승용차 (자가용)</option>
              <option value="ev_non_biz">비영업용 전기차 (기본 10만 + 지교세 3만)</option>
              <option value="biz_passenger">영업용 승용차</option>
              <option value="ev_biz">영업용 전기차 (연 2만 원)</option>
              <option value="non_biz_van">비영업용 소형 승합차 (정액 65,000원)</option>
              <option value="non_biz_truck_small">비영업용 1톤 이하 화물차 (정액 28,500원)</option>
            </select>
          </div>

          {needsDisplacement && (
            <NumberInputField
              id="car-tax-cc"
              label="배기량"
              unit="cc"
              value={ccStr}
              onChange={(v) => {
                setCcStr(v);
                markDirty();
              }}
              presets={[
                {label: '998cc(경차)', value: '998'},
                {label: '1,598cc(준중형)', value: '1,598'},
                {label: '1,999cc(중형)', value: '1,999'},
                {label: '2,497cc(준대형)', value: '2,497'},
              ]}
            />
          )}

          <NumberInputField
            id="car-tax-reg-year"
            label="최초 등록 연도 (차령 경감 기준)"
            unit="년"
            value={regYearStr}
            onChange={(v) => {
              setRegYearStr(v);
              markDirty();
            }}
            helperText="비영업 승용차·비영업 전기차는 등록 3년차부터 매년 5%씩 최대 50%(12년차+) 경감됩니다."
            presets={[
              {label: '2026년', value: '2026'},
              {label: '2024년', value: '2024'},
              {label: '2021년', value: '2021'},
              {label: '2016년', value: '2016'},
            ]}
          />

          <div>
            <label htmlFor="car-tax-prepay" className="block text-sm font-semibold text-[#273444]">
              연납 신청 시기 (2026년 잔여기간 5% 공제 기준)
            </label>
            <select
              id="car-tax-prepay"
              value={prepayMonth}
              onChange={(e) => {
                setPrepayMonth(e.target.value as CarAnnualPrepayMonth);
                markDirty();
              }}
              className="mt-2 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm font-semibold text-[#273444]"
            >
              {(Object.keys(CAR_TAX_PREPAY_CONFIG) as CarAnnualPrepayMonth[]).map((key) => (
                <option key={key} value={key}>
                  {CAR_TAX_PREPAY_CONFIG[key].label}
                </option>
              ))}
            </select>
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
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title={`자동차세 계산 결과 (${result.vehicleTypeLabel})`}
          primaryLabel={
            result.prepayMonth === 'none'
              ? '연간 예상 자동차세 합계 (지방교육세 포함)'
              : '연납 신청 시 예상 납부액'
          }
          primaryValue={formatWon(
            result.prepayMonth === 'none' ? result.annualTaxTotal : result.prepayPayableAmount
          )}
          primarySubText={`본세 ${formatWon(result.baseTaxAfterAge)} + 지방교육세 ${formatWon(
            result.localEducationTax
          )} = 연세액 ${formatWon(result.annualTaxTotal)}${
            result.prepayDiscountAmount > 0
              ? ` · 연납 할인 -${formatWon(result.prepayDiscountAmount)} (약 ${formatNumber(
                  result.prepayEffectiveDiscountPercent,
                  2
                )}%)`
              : ''
          }`}
          isStale={isStale}
          metrics={[
            {
              label: '자동차세 본세',
              value: formatWon(result.baseTaxAfterAge),
              subText:
                result.ageReductionRatePercent > 0
                  ? `${result.vehicleAgeYears}년차 (${result.ageReductionRatePercent}% 차령 경감 적용)`
                  : `${result.vehicleAgeYears}년차 (차령 경감 전)`,
            },
            {
              label: '지방교육세 (본세의 30%)',
              value: formatWon(result.localEducationTax),
              subText: result.localEducationTax > 0 ? '비영업 승용·비영업 전기차 부과' : '비과세 차종',
            },
            {
              label: '정기분 분납 (6월 / 12월)',
              value:
                result.secondHalfBill === 0
                  ? `6월 일괄 ${formatWon(result.firstHalfBill)}`
                  : `${formatWon(result.firstHalfBill)} / ${formatWon(result.secondHalfBill)}`,
              subText: `연납 절감액 ${formatWon(result.prepayDiscountAmount)}`,
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="지방세법 자동차세 세율표 및 2026년 연납 5% 공제율 기준"
          inputSummary={[
            {label: '차종 / 차령', value: `${result.vehicleTypeLabel} (${result.vehicleAgeYears}년차)`},
            {label: '연간 자동차세', value: formatWon(result.annualTaxTotal)},
            {label: '연납 예상 납부액', value: formatWon(result.prepayPayableAmount)},
          ]}
        />
      )}
    </div>
  );
}
