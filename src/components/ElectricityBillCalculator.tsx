import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {
  ElectricityBillResult,
  ElectricityContractType,
  ElectricitySeasonType,
  ElectricityWelfareType,
} from '../types/lifeUtilityCalculators';
import {calculateElectricityBill} from '../utils/lifeUtilityCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function ElectricityBillCalculator() {
  const [contractType, setContractType] = useState<ElectricityContractType>('low_voltage');
  const [season, setSeason] = useState<ElectricitySeasonType>('other');
  const [usageKwhStr, setUsageKwhStr] = useState('350');
  const [welfareType, setWelfareType] = useState<ElectricityWelfareType>('none');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ElectricityBillResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const usageKwh = parseNumberInput(usageKwhStr);
    if (!Number.isFinite(usageKwh) || usageKwh < 0 || usageKwh > 50000) {
      setErrorMsg('월 전력 사용량은 0 ~ 50,000 kWh 범위로 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    setResult(
      calculateElectricityBill({
        contractType,
        season,
        usageKwh,
        welfareType,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setContractType('low_voltage');
    setSeason('other');
    setUsageKwhStr('350');
    setWelfareType('none');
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
          <h2 className="text-xl font-bold text-[#273444]">전기요금 예상 계산기 (주택용)</h2>
          <p className="mt-1 text-sm text-[#718096]">
            주택용 저압·고압 계약과 계절별 누진 구간, 기후환경·연료비조정액, 복지할인, 부가세(10%)·전력산업기반기금(2.7%)을 반영해 월 전기요금을 계산합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <span className="block text-sm font-semibold text-[#273444]">전압 계약 구분</span>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setContractType('low_voltage');
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  contractType === 'low_voltage'
                    ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                주택용 저압 (일반·빌라)
              </button>
              <button
                type="button"
                onClick={() => {
                  setContractType('high_voltage');
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  contractType === 'high_voltage'
                    ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                주택용 고압 (아파트)
              </button>
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#273444]">적용 계절 구간</span>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {[
                {id: 'other' as const, label: '춘추계 (기타)'},
                {id: 'summer' as const, label: '하계 (7~8월)'},
                {id: 'winter' as const, label: '동계 (12~2월)'},
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSeason(item.id);
                    markDirty();
                  }}
                  className={`min-h-[46px] rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors ${
                    season === item.id
                      ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <NumberInputField
            id="elec-kwh"
            label="월 전력 사용량"
            unit="kWh"
            value={usageKwhStr}
            onChange={(v) => {
              setUsageKwhStr(v);
              markDirty();
            }}
            presets={[
              {label: '200 kWh', value: '200'},
              {label: '350 kWh', value: '350'},
              {label: '500 kWh', value: '500'},
              {label: '800 kWh', value: '800'},
            ]}
          />

          <div>
            <label htmlFor="elec-welfare" className="block text-sm font-semibold text-[#273444]">
              복지할인 적용 (선택)
            </label>
            <select
              id="elec-welfare"
              value={welfareType}
              onChange={(e) => {
                setWelfareType(e.target.value as ElectricityWelfareType);
                markDirty();
              }}
              className="mt-2 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
            >
              <option value="none">해당 없음 (일반 가구)</option>
              <option value="large_family_30">대가족·다자녀·출산가구 30% 할인 (월 1.6만 한도)</option>
              <option value="basic_living_16000">기초생활수급자 정액 할인 (최대 1.6만 / 하계 2만)</option>
              <option value="disabled_16000">장애인·국가유공자 등 할인 (최대 1.6만 / 하계 2만)</option>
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
            <span>전기요금 계산하기</span>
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
          title="예상 전기요금 계산 결과"
          primaryLabel={`예상 월 청구 금액 (누진 ${result.appliedTier}단계)`}
          primaryValue={formatWon(result.finalBillAmount)}
          primarySubText={`${result.contractTypeLabel} · ${result.seasonLabel} · ${formatNumber(result.usageKwh, 0)} kWh 기준`}
          metrics={[
            {label: '기본 + 전력량요금', value: formatWon(result.baseCharge + result.energyCharge)},
            {label: '기후·연료비조정액', value: formatWon(result.climateCharge + result.fuelAdjustmentCharge)},
            {label: '부가세 + 전력기금(2.7%)', value: formatWon(result.vatAmount + result.powerFundAmount)},
          ]}
          notice={
            result.superuserAppliedKwh > 0
              ? {
                  tone: 'warning',
                  title: `1,000kWh 초과 슈퍼유저 단가 적용 (${formatNumber(result.superuserAppliedKwh, 0)}kWh)`,
                  description:
                    '하계·동계에 월 사용량이 1,000kWh를 초과한 구간에는 일반 3단계보다 높은 슈퍼유저 단가가 적용됩니다.',
                }
              : undefined
          }
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h4 className="text-sm font-bold text-[#273444]">누진 구간별 전력량요금 내역</h4>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[400px] border-collapse text-right text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-[#273444]">
                      <th className="px-3 py-2 text-left font-bold">구간</th>
                      <th className="px-3 py-2 font-bold">사용량</th>
                      <th className="px-3 py-2 font-bold">단가</th>
                      <th className="px-3 py-2 font-bold">금액</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {result.tierBreakdown.map((row) => (
                      <tr key={row.tierLabel} className="hover:bg-[#F4F6F8]/60">
                        <td className="px-3 py-2 text-left font-semibold text-[#273444]">
                          {row.tierLabel}
                        </td>
                        <td className="px-3 py-2 font-mono-num text-[#718096]">
                          {formatNumber(row.kwhUsed, 0)} kWh
                        </td>
                        <td className="px-3 py-2 font-mono-num text-[#718096]">
                          {formatNumber(row.unitRate, 1)}원
                        </td>
                        <td className="px-3 py-2 font-mono-num font-bold text-[#263B53]">
                          {formatWon(row.amount)}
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
            {label: '전압 구분', value: result.contractTypeLabel},
            {label: '계절 구간', value: result.seasonLabel},
            {label: '사용량', value: `${formatNumber(result.usageKwh, 0)} kWh`},
          ]}
          basisInfo="한국전력공사 주택용 전력 요금표 · 전력산업기반기금 2.7%"
          isStale={isStale}
        />
      )}
    </div>
  );
}
