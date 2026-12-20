import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {DogSizeCategory, PetAgeResult, PetSpecies} from '../types/stage1LifeHealth';
import {calculatePetAge} from '../utils/lifeHealthCalculations';
import {formatNumber, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';

export function PetAgeCalculator() {
  const [species, setSpecies] = useState<PetSpecies>('dog');
  const [dogSize, setDogSize] = useState<DogSizeCategory>('small');
  const [yearsStr, setYearsStr] = useState('3');
  const [monthsStr, setMonthsStr] = useState('0');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<PetAgeResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const years = Math.trunc(parseNumberInput(yearsStr || '0'));
    const months = Math.trunc(parseNumberInput(monthsStr || '0'));

    if (!Number.isFinite(years) || years < 0 || years > 35) {
      setErrorMsg('나이(년)는 0년 ~ 35년 사이로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(months) || months < 0 || months > 11) {
      setErrorMsg('개월 수는 0개월 ~ 11개월 사이로 입력해 주세요.');
      return;
    }
    if (years === 0 && months === 0) {
      setErrorMsg('반려동물 나이는 1개월 이상으로 입력해 주세요.');
      return;
    }

    try {
      setErrorMsg(null);
      setResult(
        calculatePetAge({
          species,
          dogSize,
          years,
          months,
        })
      );
      setIsStale(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '입력값을 다시 확인해 주세요.');
    }
  };

  const handleReset = () => {
    setSpecies('dog');
    setDogSize('small');
    setYearsStr('3');
    setMonthsStr('0');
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
            강아지·고양이 나이 계산기
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            반려동물의 종과 나이, 강아지 체구(소형·중형·대형)에 따른 초기 급성장 구간과 노화 속도를 반영해 사람 나이로 환산합니다.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <span className="block text-sm font-semibold text-[#273444]">반려동물 종류</span>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSpecies('dog');
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                  species === 'dog'
                    ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                강아지 (반려견)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSpecies('cat');
                  markDirty();
                }}
                className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                  species === 'cat'
                    ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                고양이 (반려묘)
              </button>
            </div>
          </div>

          {species === 'dog' && (
            <div>
              <span className="block text-sm font-semibold text-[#273444]">강아지 체구 구분</span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    {id: 'small', label: '소형 (~10kg)'},
                    {id: 'medium', label: '중형 (10~25kg)'},
                    {id: 'large', label: '대형 (25kg+)'},
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDogSize(item.id);
                      markDirty();
                    }}
                    className={`min-h-[46px] rounded-xl border px-2 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                      dogSize === item.id
                        ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                        : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 max-w-md">
          <span className="block text-sm font-semibold text-[#273444]">현재 나이 (년 · 개월)</span>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pet-years" className="text-xs font-semibold text-[#718096]">
                년 (세)
              </label>
              <input
                id="pet-years"
                type="number"
                min={0}
                max={35}
                value={yearsStr}
                onChange={(e) => {
                  setYearsStr(e.target.value);
                  markDirty();
                }}
                className="mt-1 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 font-mono-num text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
              />
            </div>
            <div>
              <label htmlFor="pet-months" className="text-xs font-semibold text-[#718096]">
                개월 (0~11)
              </label>
              <input
                id="pet-months"
                type="number"
                min={0}
                max={11}
                value={monthsStr}
                onChange={(e) => {
                  setMonthsStr(e.target.value);
                  markDirty();
                }}
                className="mt-1 h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 font-mono-num text-base font-semibold text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
              />
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {[
              {label: '6개월', y: '0', m: '6'},
              {label: '1살', y: '1', m: '0'},
              {label: '3살', y: '3', m: '0'},
              {label: '7살', y: '7', m: '0'},
              {label: '12살', y: '12', m: '0'},
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setYearsStr(p.y);
                  setMonthsStr(p.m);
                  markDirty();
                }}
                className="min-h-[34px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs leading-relaxed text-[#718096]">
          안내: 본 결과는 수의학 생애주기 기준(초기 1~2년 급성장 + 종·체구별 노화 차이)을 반영한 참고용 추정치이며, 개별 품종의 건강 상태나 기대 수명을 예측하지 않습니다.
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
          title="반려동물 사람 나이 환산 결과"
          primaryLabel={`사람 나이 환산 (${result.speciesLabel} · ${result.petYears}년 ${result.petMonths}개월)`}
          primaryValue={`약 ${formatNumber(result.humanAgeRounded)}세`}
          primarySubText={`생애 주기: ${result.lifeStageLabel} (세부 보간 약 ${formatNumber(result.humanAgeExact, 1)}세 · ${result.dogSizeLabel})`}
          metrics={[
            {label: '생애 주기 단계', value: result.lifeStageLabel},
            {label: '구분 기준', value: result.dogSizeLabel},
            {label: '반려동물 연령', value: `${result.petYears}년 ${result.petMonths}개월`},
          ]}
          middleSlot={
            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs font-bold text-[#263B53]">생애 주기 해설 · {result.lifeStageLabel}</p>
                <p className="mt-1 text-sm leading-relaxed text-[#273444]">
                  {result.lifeStageDescription}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                <h4 className="text-sm font-bold text-[#273444]">
                  {result.species === 'dog' ? '강아지 체구별 연령 환산 참고표' : '고양이 연령 환산 참고표'}
                </h4>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#718096]">
                        <th className="py-2 pr-3">반려동물 나이</th>
                        {result.species === 'cat' ? (
                          <th className="py-2 pl-3 text-right">고양이 사람 나이</th>
                        ) : (
                          <>
                            <th className="py-2 px-3 text-right">소형견</th>
                            <th className="py-2 px-3 text-right">중형견</th>
                            <th className="py-2 pl-3 text-right">대형견</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {result.comparisonRows.map((row) => (
                        <tr key={row.petYears}>
                          <td className="py-2 pr-3 font-semibold text-[#273444]">
                            {row.petYears}년
                          </td>
                          {result.species === 'cat' ? (
                            <td className="py-2 pl-3 text-right font-mono-num font-bold text-[#263B53]">
                              약 {row.smallDogOrCatAge}세
                            </td>
                          ) : (
                            <>
                              <td className="py-2 px-3 text-right font-mono-num text-[#273444]">
                                {row.smallDogOrCatAge}세
                              </td>
                              <td className="py-2 px-3 text-right font-mono-num text-[#273444]">
                                {row.mediumDogAge}세
                              </td>
                              <td className="py-2 pl-3 text-right font-mono-num font-bold text-[#263B53]">
                                {row.largeDogAge}세
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {label: '종류', value: result.speciesLabel},
            {label: '체구 기준', value: result.dogSizeLabel},
            {label: '입력 나이', value: `${result.petYears}년 ${result.petMonths}개월`},
          ]}
          basisInfo="AVMA·AAHA 비선형 생애 주기 기준 (단순 ×7 공식 미사용)"
          isStale={isStale}
        />
      )}
    </div>
  );
}
