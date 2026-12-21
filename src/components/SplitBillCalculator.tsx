import {useMemo, useState} from 'react';
import {AlertCircle, CheckCircle2, RotateCcw, Users} from 'lucide-react';
import type {
  RemainderAllocationMode,
  SplitParticipantInput,
  SplitRoundingUnit,
} from '../types/newTools2026';
import {calculateSplitBill} from '../utils/newToolsCalculations';
import {DevToolShareActions} from './DevToolShareActions';

const ROUNDING_OPTIONS: Array<{value: SplitRoundingUnit; label: string}> = [
  {value: 1, label: '1원 단위'},
  {value: 10, label: '10원 단위'},
  {value: 100, label: '100원 단위'},
  {value: 1000, label: '1,000원 단위'},
];

const REMAINDER_MODES: Array<{value: RemainderAllocationMode; label: string; desc: string}> = [
  {value: 'organizer', label: '총무 1인 부담', desc: '끝자리 잔액을 총무 정산액에 합산'},
  {value: 'first_n', label: '앞순서 균등 분배', desc: '앞 순서 인원에게 단위 금액씩 배분'},
  {value: 'round_up_all', label: '전원 올림 정산', desc: '모두 올림 단위 적용 (총액 초과 가능)'},
];

const TOTAL_PRESETS = [30000, 50000, 100000, 150000];

function createDefaultParticipants(count: number): SplitParticipantInput[] {
  return Array.from({length: count}, (_, i) => ({
    id: `p-${i + 1}`,
    name: `참여자 ${i + 1}`,
    extraAmount: 0,
  }));
}

export function SplitBillCalculator() {
  const [totalBillInput, setTotalBillInput] = useState<string>('50000');
  const [participantCount, setParticipantCount] = useState<number>(3);
  const [participants, setParticipants] = useState<SplitParticipantInput[]>(() =>
    createDefaultParticipants(3)
  );
  const [roundingUnit, setRoundingUnit] = useState<SplitRoundingUnit>(100);
  const [remainderMode, setRemainderMode] = useState<RemainderAllocationMode>('organizer');
  const [organizerIndex, setOrganizerIndex] = useState<number>(0);
  const [showCustomExtras, setShowCustomExtras] = useState<boolean>(false);

  const handleCountChange = (nextCountRaw: number) => {
    const nextCount = Math.max(2, Math.min(30, Math.round(nextCountRaw || 2)));
    setParticipantCount(nextCount);
    setParticipants((prev) => {
      const next: SplitParticipantInput[] = [];
      for (let i = 0; i < nextCount; i++) {
        next.push(
          prev[i] ?? {
            id: `p-${i + 1}`,
            name: `참여자 ${i + 1}`,
            extraAmount: 0,
          }
        );
      }
      return next;
    });
    if (organizerIndex >= nextCount) {
      setOrganizerIndex(0);
    }
  };

  const handleParticipantNameChange = (idx: number, name: string) => {
    setParticipants((prev) =>
      prev.map((p, i) => (i === idx ? {...p, name} : p))
    );
  };

  const handleParticipantExtraChange = (idx: number, value: string) => {
    const numeric = Number(value.replace(/[^\d]/g, '')) || 0;
    setParticipants((prev) =>
      prev.map((p, i) => (i === idx ? {...p, extraAmount: numeric} : p))
    );
  };

  const handleReset = () => {
    setTotalBillInput('50000');
    setParticipantCount(3);
    setParticipants(createDefaultParticipants(3));
    setRoundingUnit(100);
    setRemainderMode('organizer');
    setOrganizerIndex(0);
    setShowCustomExtras(false);
  };

  const parsedTotalBill = Number(totalBillInput.replace(/[^\d]/g, '')) || 0;

  const {result, errorMessage} = useMemo(() => {
    try {
      const res = calculateSplitBill({
        totalBill: parsedTotalBill,
        participantCount,
        participants,
        roundingUnit,
        remainderMode,
        organizerIndex,
      });
      return {result: res, errorMessage: null as string | null};
    } catch (err) {
      return {
        result: null,
        errorMessage:
          err instanceof Error ? err.message : '입력 값을 다시 확인해 주세요.',
      };
    }
  }, [
    parsedTotalBill,
    participantCount,
    participants,
    roundingUnit,
    remainderMode,
    organizerIndex,
  ]);

  const copySummaryText = useMemo(() => {
    if (!result) return '';
    const lines = [
      `[인포킷 더치페이 정산 내역]`,
      `총 결제 금액: ${result.totalBill.toLocaleString('ko-KR')}원 (${result.participantCount}명)`,
      ...result.participants.map(
        (p) =>
          `- ${p.name}${p.isOrganizer ? '(총무)' : ''}: ${p.finalPayable.toLocaleString('ko-KR')}원` +
          (p.extraAmount > 0 ? ` (추가 ${p.extraAmount.toLocaleString('ko-KR')}원 포함)` : '')
      ),
      `정산 합계: ${result.allocatedTotal.toLocaleString('ko-KR')}원`,
    ];
    return lines.join('\n');
  }, [result]);

  const sharePayload = useMemo(
    () => ({
      toolTitle: '더치페이 계산기',
      primaryLabel: '1인당 기본 정산 금액',
      primaryValue: result
        ? `${result.roundedPerPersonBase.toLocaleString('ko-KR')}원 (${result.participantCount}명)`
        : '-',
      summaryLines: result
        ? [
            `총 금액 ${result.totalBill.toLocaleString('ko-KR')}원 · ${result.roundingUnit.toLocaleString('ko-KR')}원 단위`,
            `총 정산 합계 ${result.allocatedTotal.toLocaleString('ko-KR')}원`,
          ]
        : [],
    }),
    [result]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">더치페이 정산 입력</h2>
            <p className="mt-1 text-sm text-[#718096]">
              모임·회식 총액과 인원수를 입력하면 끝자리 반올림과 개인별 추가 메뉴 부담까지 원 단위로 정확하게 나누어 드립니다.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* 총 결제 금액 */}
          <div>
            <label htmlFor="split-total-bill" className="block text-sm font-semibold text-[#273444]">
              총 결제 금액 (원)
            </label>
            <input
              id="split-total-bill"
              type="text"
              inputMode="numeric"
              value={totalBillInput}
              onChange={(e) => setTotalBillInput(e.target.value.replace(/[^\d]/g, ''))}
              placeholder="50000"
              className="mt-2 w-full min-h-[46px] rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-base font-bold text-[#273444] tabular-nums focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TOTAL_PRESETS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setTotalBillInput(String(amount))}
                  className="rounded-lg border border-[#CBD5E1] bg-[#F4F6F8] px-2.5 py-1 text-xs font-semibold text-[#273444] hover:bg-[#E8EFF5]"
                >
                  {(amount / 10000).toLocaleString('ko-KR')}만 원
                </button>
              ))}
            </div>
          </div>

          {/* 참여 인원 수 */}
          <div>
            <label htmlFor="split-headcount" className="block text-sm font-semibold text-[#273444]">
              참여 인원 수 (명)
            </label>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCountChange(participantCount - 1)}
                aria-label="인원 1명 줄이기"
                className="inline-flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] text-lg font-bold text-[#273444] hover:bg-[#E8EFF5]"
              >
                -
              </button>
              <input
                id="split-headcount"
                type="number"
                min={2}
                max={30}
                value={participantCount}
                onChange={(e) => handleCountChange(Number(e.target.value))}
                className="w-full min-h-[46px] rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-center text-base font-bold text-[#273444] tabular-nums"
              />
              <button
                type="button"
                onClick={() => handleCountChange(participantCount + 1)}
                aria-label="인원 1명 늘리기"
                className="inline-flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] text-lg font-bold text-[#273444] hover:bg-[#E8EFF5]"
              >
                +
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[2, 3, 4, 5, 6, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleCountChange(n)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    participantCount === n
                      ? 'border-[#263B53] bg-[#263B53] text-white'
                      : 'border-[#CBD5E1] bg-[#F4F6F8] text-[#273444] hover:bg-[#E8EFF5]'
                  }`}
                >
                  {n}명
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 정산 단위 & 자투리 처리 방식 */}
        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-4 md:grid-cols-2">
          <div>
            <p className="text-xs font-bold text-[#273444]">정산 절사·반올림 단위</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ROUNDING_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRoundingUnit(opt.value)}
                  className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    roundingUnit === opt.value
                      ? 'border-[#263B53] bg-[#263B53] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#E8EFF5]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-[#273444]">나머지(자투리) 금액 처리</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {REMAINDER_MODES.map((mode) => (
                <button
                  key={mode.value}
                  type="button"
                  onClick={() => setRemainderMode(mode.value)}
                  className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-left transition-colors ${
                    remainderMode === mode.value
                      ? 'border-[#263B53] bg-[#263B53] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#E8EFF5]'
                  }`}
                >
                  <span className="block text-xs font-bold">{mode.label}</span>
                  <span
                    className={`block text-[10px] ${
                      remainderMode === mode.value ? 'text-white/80' : 'text-[#718096]'
                    }`}
                  >
                    {mode.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 참여자별 이름 · 총무 지정 · 개인별 추가 금액 */}
        <div className="mt-5">
          <button
            type="button"
            onClick={() => setShowCustomExtras((prev) => !prev)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-bold text-[#273444] hover:bg-[#F4F6F8]"
          >
            <Users className="h-4 w-4 text-[#B64758]" aria-hidden="true" />
            <span>
              {showCustomExtras
                ? '개인별 추가 메뉴 · 이름 설정 접기'
                : '개인별 추가 금액(술·개별 메뉴) · 참여자 이름 설정'}
            </span>
          </button>

          {showCustomExtras && (
            <div className="mt-3 space-y-2.5 rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] p-4">
              {participants.map((p, idx) => (
                <div
                  key={p.id}
                  className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_160px_auto]"
                >
                  <input
                    type="text"
                    value={p.name}
                    onChange={(e) => handleParticipantNameChange(idx, e.target.value)}
                    placeholder={`참여자 ${idx + 1}`}
                    className="min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#273444]"
                  />
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={p.extraAmount > 0 ? String(p.extraAmount) : ''}
                      onChange={(e) => handleParticipantExtraChange(idx, e.target.value)}
                      placeholder="추가 부담 (0원)"
                      className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 pr-8 text-xs font-semibold text-[#273444] tabular-nums"
                    />
                    <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[#718096]">
                      원
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOrganizerIndex(idx)}
                    className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                      organizerIndex === idx
                        ? 'border-[#B64758] bg-[#FDF0F2] text-[#B64758]'
                        : 'border-[#CBD5E1] bg-white text-[#718096] hover:bg-[#F4F6F8]'
                    }`}
                  >
                    {organizerIndex === idx ? '총무 지정됨' : '총무 선택'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 정산 결과 */}
      <section
        aria-live="polite"
        className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
          <h3 className="text-lg font-bold text-[#273444]">더치페이 정산 결과</h3>
          {result && (
            <DevToolShareActions
              payload={sharePayload}
              copyText={copySummaryText}
              copyButtonLabel="정산 내역 복사"
            />
          )}
        </div>

        {errorMessage ? (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : result ? (
          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                <p className="text-xs font-semibold text-[#718096]">1인당 기본 분담금</p>
                <p className="mt-1 font-mono-num text-2xl font-extrabold text-[#263B53]">
                  {result.roundedPerPersonBase.toLocaleString('ko-KR')}원
                </p>
                <p className="mt-1 font-mono-num text-xs text-[#718096]">
                  정확한 나눗셈 {Math.round(result.exactPerPersonBase).toLocaleString('ko-KR')}원
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                <p className="text-xs font-semibold text-[#718096]">공동 정산 풀 / 추가 합계</p>
                <p className="mt-1 font-mono-num text-lg font-bold text-[#273444]">
                  {result.sharedPoolAmount.toLocaleString('ko-KR')}원
                </p>
                <p className="mt-1 font-mono-num text-xs text-[#718096]">
                  개인별 추가 {result.totalExtras.toLocaleString('ko-KR')}원
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                <p className="text-xs font-semibold text-[#718096]">총 수금 합계 검증</p>
                <p className="mt-1 flex items-center gap-1.5 font-mono-num text-lg font-bold text-[#273444]">
                  <CheckCircle2
                    className={`h-4 w-4 ${
                      result.isExactTotalMatched ? 'text-[#357345]' : 'text-[#B2591C]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{result.allocatedTotal.toLocaleString('ko-KR')}원</span>
                </p>
                <p className="mt-1 font-mono-num text-xs text-[#718096]">
                  {result.isExactTotalMatched
                    ? '총 결제 금액과 1원 오차 없이 일치'
                    : `총액 대비 +${result.roundingVariance.toLocaleString('ko-KR')}원`}
                </p>
              </div>
            </div>

            {result.warnings.length > 0 && (
              <div className="space-y-2">
                {result.warnings.map((warning) => (
                  <div
                    key={warning}
                    className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900"
                  >
                    {warning}
                  </div>
                ))}
              </div>
            )}

            <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F4F6F8] text-xs font-bold text-[#4A5568]">
                  <tr>
                    <th className="px-4 py-3">참여자</th>
                    <th className="px-4 py-3 text-right">기본 분담</th>
                    <th className="px-4 py-3 text-right">단수·추가</th>
                    <th className="px-4 py-3 text-right">최종 송금액</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {result.participants.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-semibold text-[#273444]">
                        {p.name}
                        {p.isOrganizer && (
                          <span className="ml-2 rounded-md bg-[#FDF0F2] px-2 py-0.5 text-[11px] font-bold text-[#B64758]">
                            총무
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num text-[#4A5568]">
                        {p.baseShare.toLocaleString('ko-KR')}원
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num text-xs text-[#718096]">
                        {p.remainderDelta + p.extraAmount > 0
                          ? `+${(p.remainderDelta + p.extraAmount).toLocaleString('ko-KR')}원`
                          : '0원'}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num text-base font-extrabold text-[#263B53]">
                        {p.finalPayable.toLocaleString('ko-KR')}원
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
