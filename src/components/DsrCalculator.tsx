import React, {useState} from 'react';
import {Calculator, Plus, RotateCcw, Trash2} from 'lucide-react';
import {
  DSR_INSTITUTION_LIMITS,
  STRESS_DSR_CONFIG,
} from '../config/financeRates';
import type {
  DsrExistingLoanItem,
  DsrInstitutionType,
  DsrLoanCategory,
  DsrRateType,
  DsrRegionType,
  DsrResult,
  LoanRepaymentMethod,
} from '../types/expandedCalculators';
import {calculateDsr} from '../utils/financeCalculations';
import {formatNumber, formatWon, parseNumberInput} from '../utils/formatters';
import {CalculationResultSection} from './CalculationResultSection';
import {NumberInputField} from './NumberInputField';

interface ExistingLoanDraft {
  id: string;
  name: string;
  category: DsrLoanCategory;
  balanceStr: string;
  rateStr: string;
  monthsStr: string;
  repaymentMethod: LoanRepaymentMethod;
  rateType: DsrRateType;
}

export function DsrCalculator() {
  const [annualIncomeStr, setAnnualIncomeStr] = useState('60,000,000');
  const [institutionType, setInstitutionType] = useState<DsrInstitutionType>('bank');
  const [regionType, setRegionType] = useState<DsrRegionType>('metropolitan_regulated');

  const [existingLoans, setExistingLoans] = useState<ExistingLoanDraft[]>([
    {
      id: 'loan-1',
      name: '기존 신용대출',
      category: 'credit',
      balanceStr: '20,000,000',
      rateStr: '5.2',
      monthsStr: '60',
      repaymentMethod: 'equal-principal-interest',
      rateType: 'variable',
    },
  ]);

  const [newLoanCategory, setNewLoanCategory] = useState<DsrLoanCategory>('mortgage');
  const [newLoanAmountStr, setNewLoanAmountStr] = useState('300,000,000');
  const [newLoanRateStr, setNewLoanRateStr] = useState('4.2');
  const [newLoanMonthsStr, setNewLoanMonthsStr] = useState('360');
  const [newLoanMethod, setNewLoanMethod] = useState<LoanRepaymentMethod>('equal-principal-interest');
  const [newLoanRateType, setNewLoanRateType] = useState<DsrRateType>('mixed_5y');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<DsrResult | null>(null);
  const [isStale, setIsStale] = useState(false);

  const markDirty = () => {
    if (result) setIsStale(true);
  };

  const addExistingLoan = () => {
    setExistingLoans((prev) => [
      ...prev,
      {
        id: `loan-${Date.now()}`,
        name: `기존 대출 ${prev.length + 1}`,
        category: 'other',
        balanceStr: '0',
        rateStr: '4.5',
        monthsStr: '60',
        repaymentMethod: 'equal-principal-interest',
        rateType: 'variable',
      },
    ]);
    markDirty();
  };

  const removeExistingLoan = (id: string) => {
    setExistingLoans((prev) => prev.filter((item) => item.id !== id));
    markDirty();
  };

  const updateExistingLoan = (id: string, patch: Partial<ExistingLoanDraft>) => {
    setExistingLoans((prev) =>
      prev.map((item) => (item.id === id ? {...item, ...patch} : item))
    );
    markDirty();
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const annualIncome = parseNumberInput(annualIncomeStr);
    const newLoanAmount = parseNumberInput(newLoanAmountStr);
    const newLoanRatePercent = parseNumberInput(newLoanRateStr);
    const newLoanTermMonths = Math.round(parseNumberInput(newLoanMonthsStr));

    if (!Number.isFinite(annualIncome) || annualIncome <= 0) {
      setErrorMsg('세전 연소득을 1원 이상 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(newLoanAmount) || newLoanAmount < 0) {
      setErrorMsg('신규 대출 금액을 0원 이상 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(newLoanRatePercent) || newLoanRatePercent < 0 || newLoanRatePercent > 40) {
      setErrorMsg('신규 대출 금리는 0% ~ 40% 범위로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(newLoanTermMonths) || newLoanTermMonths < 1 || newLoanTermMonths > 600) {
      setErrorMsg('신규 대출 기간은 1개월 ~ 600개월 범위로 입력해 주세요.');
      return;
    }

    const parsedExisting: DsrExistingLoanItem[] = [];
    for (const row of existingLoans) {
      const balance = row.balanceStr.trim() === '' ? 0 : parseNumberInput(row.balanceStr);
      const rate = parseNumberInput(row.rateStr);
      const months = Math.round(parseNumberInput(row.monthsStr));
      if (!Number.isFinite(balance) || balance < 0 || !Number.isFinite(rate) || rate < 0 || !Number.isFinite(months) || months < 1) {
        setErrorMsg(`기존 대출(${row.name || '항목'})의 잔액·금리·남은 기간을 올바르게 입력해 주세요.`);
        return;
      }
      parsedExisting.push({
        id: row.id,
        name: row.name,
        category: row.category,
        balance,
        annualRatePercent: rate,
        remainingMonths: months,
        repaymentMethod: row.repaymentMethod,
        rateType: row.rateType,
      });
    }

    setErrorMsg(null);
    setResult(
      calculateDsr({
        annualIncome,
        institutionType,
        regionType,
        existingLoans: parsedExisting,
        newLoanCategory,
        newLoanAmount,
        newLoanRatePercent,
        newLoanTermMonths,
        newLoanRepaymentMethod: newLoanMethod,
        newLoanRateType,
      })
    );
    setIsStale(false);
  };

  const handleReset = () => {
    setAnnualIncomeStr('60,000,000');
    setInstitutionType('bank');
    setRegionType('metropolitan_regulated');
    setExistingLoans([
      {
        id: 'loan-1',
        name: '기존 신용대출',
        category: 'credit',
        balanceStr: '20,000,000',
        rateStr: '5.2',
        monthsStr: '60',
        repaymentMethod: 'equal-principal-interest',
        rateType: 'variable',
      },
    ]);
    setNewLoanCategory('mortgage');
    setNewLoanAmountStr('300,000,000');
    setNewLoanRateStr('4.2');
    setNewLoanMonthsStr('360');
    setNewLoanMethod('equal-principal-interest');
    setNewLoanRateType('mixed_5y');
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
          <h2 className="text-xl font-bold text-[#273444]">DSR · 스트레스 DSR 계산기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            연소득과 기존 보유 대출, 신규 대출 조건을 입력하면 기본 DSR과 3단계 스트레스 DSR(수도권·비수도권·금리유형 반영) 적용 전·후 비율을 비교합니다.
          </p>
        </div>

        {/* 기본 소득 및 규제 조건 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <NumberInputField
            id="dsr-income"
            label="세전 연소득 (근로·사업소득 등)"
            unit="원"
            value={annualIncomeStr}
            onChange={(v) => {
              setAnnualIncomeStr(v);
              markDirty();
            }}
            presets={[
              {label: '4,000만', value: '40,000,000'},
              {label: '6,000만', value: '60,000,000'},
              {label: '8,000만', value: '80,000,000'},
              {label: '1억', value: '100,000,000'},
            ]}
          />

          <div className="space-y-4">
            <div>
              <span className="block text-sm font-semibold text-[#273444]">금융권 구분 (DSR 한도)</span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(Object.keys(DSR_INSTITUTION_LIMITS) as DsrInstitutionType[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setInstitutionType(key);
                      markDirty();
                    }}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                      institutionType === key
                        ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429E] ring-1 ring-[#8064C8]'
                        : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                    }`}
                  >
                    {DSR_INSTITUTION_LIMITS[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-[#273444]">
                지역 구분 (3단계 스트레스 금리 참고 기준)
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(Object.keys(STRESS_DSR_CONFIG.baseRatesByRegion) as DsrRegionType[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setRegionType(key);
                      markDirty();
                    }}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                      regionType === key
                        ? 'border-[#263B53] bg-[#263B53] text-white'
                        : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                    }`}
                  >
                    {key === 'metropolitan_regulated' ? '수도권·규제지역' : '비수도권 (0.75% 완화)'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 기존 대출 목록 */}
        <div className="mt-8 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#273444]">
                기존 보유 대출 내역 ({existingLoans.length}건)
              </h3>
              <p className="text-xs text-[#718096]">
                보유 중인 대출이 없으면 삭제 버튼을 눌러 0건으로 계산할 수 있습니다.
              </p>
            </div>
            <button
              type="button"
              onClick={addExistingLoan}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>기존 대출 추가</span>
            </button>
          </div>

          {existingLoans.length > 0 && (
            <div className="mt-4 space-y-3">
              {existingLoans.map((loan) => (
                <div
                  key={loan.id}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-6"
                >
                  <div>
                    <label className="block text-xs font-semibold text-[#718096]">대출 종류</label>
                    <select
                      value={loan.category}
                      onChange={(e) =>
                        updateExistingLoan(loan.id, {category: e.target.value as DsrLoanCategory})
                      }
                      className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#273444]"
                    >
                      <option value="credit">신용대출 (표준 5년)</option>
                      <option value="mortgage">주택담보대출</option>
                      <option value="other">기타 담보·할부</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#718096]">잔액 (원)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={loan.balanceStr}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^\d]/g, '');
                        updateExistingLoan(loan.id, {
                          balanceStr: raw ? Number(raw).toLocaleString('ko-KR') : '',
                        });
                      }}
                      className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] px-3 text-right text-xs font-semibold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#718096]">금리 (%)</label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={loan.rateStr}
                      onChange={(e) =>
                        updateExistingLoan(loan.id, {
                          rateStr: e.target.value.replace(/[^\d.]/g, ''),
                        })
                      }
                      className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] px-3 text-right text-xs font-semibold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#718096]">남은 기간 (개월)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={loan.monthsStr}
                      onChange={(e) =>
                        updateExistingLoan(loan.id, {
                          monthsStr: e.target.value.replace(/[^\d]/g, ''),
                        })
                      }
                      className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] px-3 text-right text-xs font-semibold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#718096]">상환 방식</label>
                    <select
                      value={loan.repaymentMethod}
                      onChange={(e) =>
                        updateExistingLoan(loan.id, {
                          repaymentMethod: e.target.value as LoanRepaymentMethod,
                        })
                      }
                      className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#273444]"
                    >
                      <option value="equal-principal-interest">원리금균등</option>
                      <option value="equal-principal">원금균등</option>
                      <option value="bullet">만기일시</option>
                    </select>
                  </div>
                  <div className="flex items-end justify-end">
                    <button
                      type="button"
                      onClick={() => removeExistingLoan(loan.id)}
                      className="inline-flex h-10 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>삭제</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 신규 대출 희망 조건 */}
        <div className="mt-7 space-y-5">
          <h3 className="text-sm font-bold text-[#273444]">신규 대출 예정 조건</h3>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <span className="block text-sm font-semibold text-[#273444]">신규 대출 종류</span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[
                  {id: 'mortgage' as const, label: '주택담보대출'},
                  {id: 'credit' as const, label: '신용대출'},
                  {id: 'other' as const, label: '기타 대출'},
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setNewLoanCategory(opt.id);
                      if (opt.id === 'credit') {
                        setNewLoanMonthsStr('60');
                      } else if (opt.id === 'mortgage') {
                        setNewLoanMonthsStr('360');
                      }
                      markDirty();
                    }}
                    className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold ${
                      newLoanCategory === opt.id
                        ? 'border-[#8064C8] bg-[#F3F0FA] text-[#5B429E] ring-1 ring-[#8064C8]'
                        : 'border-[#CBD5E1] bg-white text-[#273444]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-[#273444]">
                금리 유형 (스트레스 가산금리 반영 비율)
              </span>
              <select
                value={newLoanRateType}
                onChange={(e) => {
                  setNewLoanRateType(e.target.value as DsrRateType);
                  markDirty();
                }}
                className="mt-2 h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm font-semibold text-[#273444]"
              >
                {(Object.keys(STRESS_DSR_CONFIG.rateTypeMultipliers) as DsrRateType[]).map(
                  (key) => (
                    <option key={key} value={key}>
                      {STRESS_DSR_CONFIG.rateTypeMultipliers[key].label}
                    </option>
                  )
                )}
              </select>
            </div>

            <NumberInputField
              id="dsr-new-amount"
              label="신규 대출 희망 금액"
              unit="원"
              value={newLoanAmountStr}
              onChange={(v) => {
                setNewLoanAmountStr(v);
                markDirty();
              }}
              presets={[
                {label: '1억', value: '100,000,000'},
                {label: '3억', value: '300,000,000'},
                {label: '5억', value: '500,000,000'},
              ]}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberInputField
                id="dsr-new-rate"
                label="신규 대출 금리"
                unit="%"
                allowDecimal
                value={newLoanRateStr}
                onChange={(v) => {
                  setNewLoanRateStr(v);
                  markDirty();
                }}
              />
              <NumberInputField
                id="dsr-new-term"
                label="상환 기간"
                unit="개월"
                value={newLoanMonthsStr}
                onChange={(v) => {
                  setNewLoanMonthsStr(v);
                  markDirty();
                }}
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#273444]">신규 대출 상환 방식</span>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:max-w-md">
              {[
                {id: 'equal-principal-interest' as const, label: '원리금균등'},
                {id: 'equal-principal' as const, label: '원금균등'},
                {id: 'bullet' as const, label: '만기일시'},
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setNewLoanMethod(m.id);
                    markDirty();
                  }}
                  className={`min-h-[40px] rounded-xl border px-3 py-2 text-xs font-semibold ${
                    newLoanMethod === m.id
                      ? 'border-[#263B53] bg-[#263B53] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#273444]'
                  }`}
                >
                  {m.label}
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
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </form>

      {result && (
        <CalculationResultSection
          title="DSR · 스트레스 DSR 계산 결과 (참고용)"
          primaryLabel={`스트레스 DSR 적용 후 비율 (규제 한도 ${result.dsrLimitPercent}%)`}
          primaryValue={`${formatNumber(result.stressDsrPercent, 2)}%`}
          primarySubText={`스트레스 가산금리 적용 전 ${formatNumber(
            result.baseDsrPercent,
            2
          )}% → 적용 후 ${formatNumber(
            result.stressDsrPercent,
            2
          )}% (가산금리 +${formatNumber(result.appliedStressAddonPercent, 2)}%p 반영)`}
          isStale={isStale}
          notice={{
            tone: result.isWithinStressLimit ? 'success' : 'warning',
            title: result.isWithinStressLimit
              ? `DSR ${result.dsrLimitPercent}% 이내 범위 (스트레스 DSR 통과 참고 수준)`
              : `스트레스 DSR ${result.dsrLimitPercent}% 초과 (한도 축소 또는 조정 필요)`,
            description: result.isWithinStressLimit
              ? `현재 조건 기준 스트레스 DSR 한도 내 추정 가능 최대 신규 대출액은 약 ${formatWon(
                  result.estimatedMaxNewLoanAtStressLimit
                )}입니다.`
              : `입력하신 신규 대출 조건으로는 DSR 한도(${result.dsrLimitPercent}%)를 초과합니다. 동일 조건 기준 예상 최대 대출 가능액은 약 ${formatWon(
                  result.estimatedMaxNewLoanAtStressLimit
                )}입니다.`,
          }}
          metrics={[
            {
              label: '스트레스 적용 전 DSR',
              value: `${formatNumber(result.baseDsrPercent, 2)}%`,
              subText: `연 원리금 ${formatWon(result.totalBaseAnnualService)}`,
            },
            {
              label: '스트레스 적용 후 DSR',
              value: `${formatNumber(result.stressDsrPercent, 2)}%`,
              subText: `적용 금리 연 ${formatNumber(result.appliedStressRatePercent, 2)}%`,
            },
            {
              label: `DSR ${result.dsrLimitPercent}% 한도 추정 대출액`,
              value: formatWon(result.estimatedMaxNewLoanAtStressLimit),
              subText: `기존 대출 연 원리금 ${formatWon(result.existingAnnualService)} 차감 후`,
            },
          ]}
          steps={result.steps}
          notes={result.notes}
          basisInfo="3단계 스트레스 DSR(수도권·규제지역 하한 3.0%, 비수도권 0.75%) 참고 기준"
          inputSummary={[
            {label: '세전 연소득', value: formatWon(result.annualIncome)},
            {label: '금융권 한도', value: `DSR ${result.dsrLimitPercent}%`},
            {label: '가산금리', value: `+${formatNumber(result.appliedStressAddonPercent, 2)}%p`},
            {label: '스트레스 후 DSR', value: `${formatNumber(result.stressDsrPercent, 2)}%`},
          ]}
        />
      )}
    </div>
  );
}
