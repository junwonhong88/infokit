import React, {useState} from 'react';
import {Calculator, RotateCcw} from 'lucide-react';
import type {
  ActivityLevelId,
  BmrCalculatorResult,
  BmrSex,
} from '../types/stage1LifeHealth';
import {
  calculateBmrAndTdee,
  getActivityLevelOptions,
} from '../utils/lifeHealthCalculations';
import {formatNumber, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

export function BmrCalculator() {
  const [sex, setSex] = useState<BmrSex>('male');
  const [ageStr, setAgeStr] = useState('30');
  const [heightStr, setHeightStr] = useState('173');
  const [weightStr, setWeightStr] = useState('70');
  const [activityLevel, setActivityLevel] = useState<ActivityLevelId>('moderate');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<BmrCalculatorResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const activityOptions = getActivityLevelOptions();

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const age = parseNumberInput(ageStr);
    const heightCm = parseNumberInput(heightStr);
    const weightKg = parseNumberInput(weightStr);

    if (!Number.isFinite(age) || age < 10 || age > 120) {
      setErrorMsg('만 나이는 10세 ~ 120세 범위의 숫자로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(heightCm) || heightCm < 80 || heightCm > 250) {
      setErrorMsg('신장(키)은 80cm ~ 250cm 범위로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 300) {
      setErrorMsg('체중(몸무게)은 20kg ~ 300kg 범위로 입력해 주세요.');
      return;
    }

    try {
      setErrorMsg(null);
      setResult(
        calculateBmrAndTdee({
          sex,
          age,
          heightCm,
          weightKg,
          activityLevel,
        })
      );
      setIsStale(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '입력값을 다시 확인해 주세요.');
    }
  };

  const handleReset = () => {
    setSex('male');
    setAgeStr('30');
    setHeightStr('173');
    setWeightStr('70');
    setActivityLevel('moderate');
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
            기초대사량(BMR)·하루 권장 칼로리(TDEE) 계산기
          </h2>
          <p className="mt-1 text-sm text-[#718096]">
            Mifflin-St Jeor 공식과 활동 지수를 적용해 기초대사량(BMR), 1일 유지 칼로리(TDEE), 감량·증량 참고 열량을 계산합니다.
          </p>
        </div>

        <div className="mt-5">
          <span className="block text-sm font-semibold text-[#273444]">성별</span>
          <div className="mt-2 grid max-w-sm grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSex('male');
                markDirty();
              }}
              className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                sex === 'male'
                  ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
              }`}
            >
              남성
            </button>
            <button
              type="button"
              onClick={() => {
                setSex('female');
                markDirty();
              }}
              className={`min-h-[46px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                sex === 'female'
                  ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
              }`}
            >
              여성
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          <NumberInputField
            id="bmr-age"
            label="나이 (만 세)"
            unit="세"
            value={ageStr}
            onChange={(v) => {
              setAgeStr(v);
              markDirty();
            }}
            presets={[
              {label: '25세', value: '25'},
              {label: '35세', value: '35'},
              {label: '45세', value: '45'},
            ]}
          />
          <NumberInputField
            id="bmr-height"
            label="키 (신장)"
            unit="cm"
            allowDecimal
            value={heightStr}
            onChange={(v) => {
              setHeightStr(v);
              markDirty();
            }}
            presets={[
              {label: '160cm', value: '160'},
              {label: '170cm', value: '170'},
              {label: '180cm', value: '180'},
            ]}
          />
          <NumberInputField
            id="bmr-weight"
            label="몸무게 (체중)"
            unit="kg"
            allowDecimal
            value={weightStr}
            onChange={(v) => {
              setWeightStr(v);
              markDirty();
            }}
            presets={[
              {label: '55kg', value: '55'},
              {label: '65kg', value: '65'},
              {label: '75kg', value: '75'},
            ]}
          />
        </div>

        <div className="mt-6">
          <span className="block text-sm font-semibold text-[#273444]">평소 활동 수준</span>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {activityOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setActivityLevel(opt.id);
                  markDirty();
                }}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  activityLevel === opt.id
                    ? 'border-[#D97706] bg-[#FEF8E7] text-[#92400E] ring-1 ring-[#D97706]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                <p className="text-xs font-bold">
                  {opt.label} (×{opt.factor})
                </p>
                <p className="mt-0.5 text-xs text-[#718096]">{opt.detail}</p>
              </button>
            ))}
          </div>
        </div>

        <p className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs leading-relaxed text-[#718096]">
          안내: 본 결과는 일반 성인을 위한 통계 공식 기반 추정치이며 의학적 진단이나 맞춤형 영양 처방이 아닙니다. 질환 치료 중이거나 임신·수유·성장기인 경우 전문가 상담이 필요합니다.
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
          title="기초대사량·권장 칼로리 계산 결과"
          primaryLabel="하루 유지 칼로리 (TDEE)"
          primaryValue={`${formatNumber(result.tdee)} kcal/일`}
          primarySubText={`기초대사량(BMR) ${formatNumber(result.bmr)} kcal × 활동계수 ${result.activityFactor}`}
          metrics={[
            {label: '기초대사량 (BMR)', value: `${formatNumber(result.bmr)} kcal`},
            {label: '체중 감량 참고 (-500)', value: `${formatNumber(result.goals[1].calories)} kcal`},
            {label: 'BMI 참고 지수', value: `${formatNumber(result.bmi, 1)} (${result.bmiCategoryLabel.split(' ')[0]})`},
          ]}
          middleSlot={
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h4 className="text-sm font-bold text-[#273444]">목표별 하루 참고 칼로리 범위</h4>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {result.goals.map((goal) => (
                  <div
                    key={goal.id}
                    className={`rounded-xl border p-4 ${
                      goal.id === 'maintain'
                        ? 'border-[#D97706] bg-[#FFFBEB]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#273444]">{goal.label}</p>
                      <span className="text-xs font-semibold text-[#718096]">{goal.deltaLabel}</span>
                    </div>
                    <p className="mt-1 font-mono-num text-lg font-bold text-[#263B53]">
                      {formatNumber(goal.calories)} kcal / 일
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#718096]">
                      {goal.description}
                    </p>
                    {goal.belowBmrWarning && (
                      <p className="mt-1.5 text-xs font-semibold text-amber-800">
                        주의: 산출된 기초대사량({formatNumber(result.bmr)} kcal)보다 낮으므로 장기 무리한 절식은 권장되지 않습니다.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          }
          steps={result.steps}
          notes={result.notes}
          inputSummary={[
            {label: '성별 · 나이', value: `${result.sex === 'male' ? '남성' : '여성'} · 만 ${result.age}세`},
            {label: '신장 · 체중', value: `${formatNumber(result.heightCm, 1)}cm · ${formatNumber(result.weightKg, 1)}kg`},
            {label: '활동 수준', value: `${result.activityLabel} (×${result.activityFactor})`},
          ]}
          basisInfo="Mifflin-St Jeor 기초대사량 방정식 + 활동대사 계수 (참고용 추정치)"
          isStale={isStale}
        />
      )}
    </div>
  );
}
