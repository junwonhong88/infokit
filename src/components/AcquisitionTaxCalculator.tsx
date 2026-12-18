import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {
  AcquisitionAreaTier,
  AcquisitionBuyerType,
  AcquisitionHousingCount,
  AcquisitionPropertyType,
  AcquisitionTaxResult,
} from '../types/expandedCalculators';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {calculateAcquisitionTax} from '../utils/realEstateCalculations';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function AcquisitionTaxCalculator() {
  const [propertyType, setPropertyType] = useState<AcquisitionPropertyType>('housing');
  const [buyerType, setBuyerType] = useState<AcquisitionBuyerType>('individual');
  const [housingCount, setHousingCount] = useState<AcquisitionHousingCount>('1');
  const [isRegulatedArea, setIsRegulatedArea] = useState(false);
  const [isFirstTimeBuyer, setIsFirstTimeBuyer] = useState(false);
  const [isYoungOrDepop, setIsYoungOrDepop] = useState(false);
  const [areaTier, setAreaTier] = useState<AcquisitionAreaTier>('under_85');
  const [priceStr, setPriceStr] = useState('600,000,000');
  const [hasSpecialExemption, setHasSpecialExemption] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AcquisitionTaxResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const purchasePrice = parseNumberInput(priceStr);
    if (!Number.isFinite(purchasePrice) || purchasePrice <= 0) {
      setErrorMsg('매매(취득) 가액을 1원 이상 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateAcquisitionTax({
        propertyType,
        buyerType,
        housingCount,
        isRegulatedArea,
        isFirstTimeBuyer,
        isYoungFirstTimeOrDepopulation: isYoungOrDepop,
        areaTier,
        purchasePrice,
        hasSpecialExemptionPossibility: hasSpecialExemption,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setPropertyType('housing');
    setBuyerType('individual');
    setHousingCount('1');
    setIsRegulatedArea(false);
    setIsFirstTimeBuyer(false);
    setIsYoungOrDepop(false);
    setAreaTier('under_85');
    setPriceStr('600,000,000');
    setHasSpecialExemption(false);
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
          <h2 className="text-xl font-bold text-[#273444]">부동산 취득세 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            매매가, 주택·오피스텔·상가·토지 유형, 보유 주택수, 규제지역, 생애최초 및 전용면적(85㎡)에 따른 취득세·지방교육세·농어촌특별세를 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="acq-price"
            label="취득(매매) 가액"
            unit="원"
            value={priceStr}
            onChange={(v) => {
              setPriceStr(v);
              markDirty();
            }}
            presets={[
              {label: '4억', value: '400,000,000'},
              {label: '6억', value: '600,000,000'},
              {label: '8억', value: '800,000,000'},
              {label: '12억', value: '1,200,000,000'},
            ]}
          />

          <div>
            <span className="block text-sm font-semibold text-[#273444]">부동산 유형</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                {id: 'housing' as const, label: '주택'},
                {id: 'officetel' as const, label: '오피스텔'},
                {id: 'commercial' as const, label: '상가'},
                {id: 'land' as const, label: '토지'},
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPropertyType(opt.id);
                    markDirty();
                  }}
                  className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold ${
                    propertyType === opt.id
                      ? 'border-[#438B96] bg-[#EDF6F7] text-[#285E67] ring-1 ring-[#438B96]'
                      : 'border-[#CBD5E1] bg-white text-[#273444]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {propertyType === 'housing' && (
            <>
              <div>
                <span className="block text-sm font-semibold text-[#273444]">취득자 및 주택 수</span>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  <select
                    value={buyerType}
                    onChange={(e) => {
                      setBuyerType(e.target.value as AcquisitionBuyerType);
                      markDirty();
                    }}
                    className="h-11 rounded-xl border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#273444]"
                  >
                    <option value="individual">개인 취득</option>
                    <option value="corporate">법인 취득 (12% 중과)</option>
                  </select>
                  <select
                    value={housingCount}
                    disabled={buyerType === 'corporate'}
                    onChange={(e) => {
                      setHousingCount(e.target.value as AcquisitionHousingCount);
                      markDirty();
                    }}
                    className="h-11 rounded-xl border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#273444] disabled:bg-[#F4F6F8]"
                  >
                    <option value="1">1주택 (취득 후 1주택)</option>
                    <option value="2">2주택 (취득 후 2주택)</option>
                    <option value="3">3주택</option>
                    <option value="4_or_more">4주택 이상</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#273444]">
                  소재지 · 전용면적 구분
                </span>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegulatedArea((p) => !p);
                      markDirty();
                    }}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold ${
                      isRegulatedArea
                        ? 'border-[#263B53] bg-[#263B53] text-white'
                        : 'border-[#CBD5E1] bg-white text-[#273444]'
                    }`}
                  >
                    {isRegulatedArea ? '조정대상지역 (규제)' : '비조정지역'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAreaTier((p) => (p === 'under_85' ? 'over_85' : 'under_85'));
                      markDirty();
                    }}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold ${
                      areaTier === 'over_85'
                        ? 'border-[#438B96] bg-[#EDF6F7] text-[#285E67] ring-1 ring-[#438B96]'
                        : 'border-[#CBD5E1] bg-white text-[#273444]'
                    }`}
                  >
                    {areaTier === 'under_85'
                      ? '전용 85㎡ 이하 (농특세 0%)'
                      : '전용 85㎡ 초과 (농특세 부과)'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* 감면·예외 체크박스 */}
        <div className="mt-6 flex flex-wrap gap-3">
          {propertyType === 'housing' && buyerType === 'individual' && housingCount === '1' && (
            <>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] px-4 py-2.5 text-xs font-semibold text-[#273444]">
                <input
                  type="checkbox"
                  checked={isFirstTimeBuyer}
                  onChange={(e) => {
                    setIsFirstTimeBuyer(e.target.checked);
                    markDirty();
                  }}
                  className="h-4 w-4 accent-[#438B96]"
                />
                <span>생애최초 주택 구입 감면 (12억 이하 · 최대 200만 원)</span>
              </label>

              {isFirstTimeBuyer && (
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] px-4 py-2.5 text-xs font-semibold text-[#273444]">
                  <input
                    type="checkbox"
                    checked={isYoungOrDepop}
                    onChange={(e) => {
                      setIsYoungOrDepop(e.target.checked);
                      markDirty();
                    }}
                    className="h-4 w-4 accent-[#438B96]"
                  />
                  <span>인구감소지역 등 추가 상향 요건 (최대 300만 원)</span>
                </label>
              )}
            </>
          )}

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] px-4 py-2.5 text-xs font-semibold text-[#273444]">
            <input
              type="checkbox"
              checked={hasSpecialExemption}
              onChange={(e) => {
                setHasSpecialExemption(e.target.checked);
                markDirty();
              }}
              className="h-4 w-4 accent-[#263B53]"
            />
            <span>일시적 2주택·지방 저가주택 등 특수 감면·비과세 검토 여부 있음</span>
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
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title="부동산 취득세 계산 결과"
          primaryLabel="총 예상 납부 세액 (취득세+교육세+농특세)"
          primaryValue={formatWon(result.totalTax)}
          primarySubText={`취득가액 대비 실효 세율 약 ${formatNumber(
            result.effectiveTotalRatePercent,
            2
          )}% · 생애최초 감면 ${formatWon(result.firstTimeReductionAmount)} 반영`}
          isStale={isStale}
          notice={
            result.needsLocalConfirmation && result.confirmationNotice
              ? {
                  tone: 'warning',
                  title: '개별 특례·감면 요건 지자체/위택스 확인 필요',
                  description: result.confirmationNotice,
                }
              : undefined
          }
          metrics={[
            {
              label: `취득세 (${formatNumber(result.acquisitionRatePercent, 2)}%)`,
              value: formatWon(result.acquisitionTax),
              subText:
                result.firstTimeReductionAmount > 0
                  ? `감면 전 ${formatWon(result.rawAcquisitionTax)}`
                  : '본세',
            },
            {
              label: `지방교육세 (${formatNumber(result.localEducationRatePercent, 3)}%)`,
              value: formatWon(result.localEducationTax),
              subText: '취득세 부가세',
            },
            {
              label: `농어촌특별세 (${formatNumber(result.ruralSpecialRatePercent, 2)}%)`,
              value: formatWon(result.ruralSpecialTax),
              subText: result.ruralSpecialRatePercent === 0 ? '85㎡ 이하 비과세' : '85㎡ 초과 또는 비주택',
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="지방세법 유상거래 취득세율 및 2026년 감면 기준 참고"
          inputSummary={[
            {label: '취득가액', value: formatWon(result.purchasePrice)},
            {label: '적용 세율 합계', value: `${formatNumber(result.effectiveTotalRatePercent, 2)}%`},
            {label: '총 예상 세액', value: formatWon(result.totalTax)},
          ]}
        />
      )}
    </div>
  );
}
