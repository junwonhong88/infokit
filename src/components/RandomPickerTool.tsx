import {useMemo, useState} from 'react';
import {AlertCircle, Dices, RefreshCw, RotateCcw, Sparkles, Trophy} from 'lucide-react';
import type {RandomPickerResult} from '../types/newTools2026';
import {drawRandomWinners, parseRandomCandidates} from '../utils/newToolsCalculations';
import {DevToolShareActions} from './DevToolShareActions';

const SAMPLE_LIST = ['김민수', '이서연', '박지훈', '최유진', '정우성', '한지민'].join('\n');

export function RandomPickerTool() {
  const [rawItemsText, setRawItemsText] = useState<string>(SAMPLE_LIST);
  const [winnerCount, setWinnerCount] = useState<number>(1);
  const [allowDuplicates, setAllowDuplicates] = useState<boolean>(false);
  const [result, setResult] = useState<RandomPickerResult | null>(() => {
    try {
      return drawRandomWinners({
        rawItemsText: SAMPLE_LIST,
        winnerCount: 1,
        allowDuplicates: false,
      });
    } catch {
      return null;
    }
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const parsedCandidates = useMemo(
    () => parseRandomCandidates(rawItemsText),
    [rawItemsText]
  );

  const runDraw = (nextText = rawItemsText, nextCount = winnerCount, nextDup = allowDuplicates) => {
    try {
      const drawn = drawRandomWinners({
        rawItemsText: nextText,
        winnerCount: nextCount,
        allowDuplicates: nextDup,
      });
      setResult(drawn);
      setErrorMessage(null);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : '추첨을 실행할 수 없습니다.');
    }
  };

  const handleRemoveDuplicates = () => {
    const unique = Array.from(new Set(parsedCandidates));
    const joined = unique.join('\n');
    setRawItemsText(joined);
    if (!allowDuplicates && winnerCount > unique.length && unique.length > 0) {
      setWinnerCount(unique.length);
    }
  };

  const handleReset = () => {
    setRawItemsText(SAMPLE_LIST);
    setWinnerCount(1);
    setAllowDuplicates(false);
    setErrorMessage(null);
    runDraw(SAMPLE_LIST, 1, false);
  };

  const copySummaryText = useMemo(() => {
    if (!result) return '';
    return [
      `[인포킷 랜덤 추첨 결과]`,
      `전체 후보: ${result.totalCandidates}명 · 당첨 인원: ${result.winnerCount}명 (${result.allowDuplicates ? '중복 허용' : '중복 제외'})`,
      ...result.winners.map((winner, idx) => `${idx + 1}등/순번: ${winner}`),
    ].join('\n');
  }, [result]);

  const sharePayload = useMemo(
    () => ({
      toolTitle: '랜덤 추첨기',
      primaryLabel: '추첨 당첨 결과',
      primaryValue: result
        ? result.winners.slice(0, 3).join(', ') +
          (result.winners.length > 3 ? ` 외 ${result.winners.length - 3}명` : '')
        : '-',
      summaryLines: result
        ? [
            `전체 후보 ${result.totalCandidates}개 중 ${result.winnerCount}개 추첨`,
            result.allowDuplicates ? '중복 당첨 허용' : '중복 당첨 제외 (CSPRNG)',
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
            <h2 className="text-xl font-bold text-[#273444]">추첨 대상 및 조건 설정</h2>
            <p className="mt-1 text-sm text-[#718096]">
              참여자 이름이나 항목을 한 줄에 하나씩 입력하면 암호화 난수(Web Crypto API)로 편향 없이 공정하게 추첨합니다.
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

        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="random-candidates" className="text-sm font-semibold text-[#273444]">
              추첨 후보 목록 (한 줄에 1명/1항목)
            </label>
            <div className="flex items-center gap-2">
              <span className="font-mono-num text-xs font-semibold text-[#718096]">
                유효 후보 {parsedCandidates.length}건
              </span>
              <button
                type="button"
                onClick={handleRemoveDuplicates}
                className="rounded-lg border border-[#CBD5E1] bg-[#F4F6F8] px-2.5 py-1 text-xs font-semibold text-[#273444] hover:bg-[#E8EFF5]"
              >
                중복 이름 정리
              </button>
            </div>
          </div>
          <textarea
            id="random-candidates"
            rows={7}
            value={rawItemsText}
            onChange={(e) => setRawItemsText(e.target.value)}
            placeholder={'홍길동\n김철수\n이영희\n박민수'}
            className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm leading-relaxed text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
          />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-4 sm:grid-cols-2">
          <div>
            <label htmlFor="random-winner-count" className="block text-xs font-bold text-[#273444]">
              추첨 인원(당첨 수)
            </label>
            <div className="mt-2 flex items-center gap-2">
              <input
                id="random-winner-count"
                type="number"
                min={1}
                max={500}
                value={winnerCount}
                onChange={(e) => setWinnerCount(Math.max(1, Number(e.target.value) || 1))}
                className="w-28 min-h-[42px] rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-center text-sm font-bold text-[#273444] tabular-nums"
              />
              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 3, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setWinnerCount(n)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                      winnerCount === n
                        ? 'border-[#263B53] bg-[#263B53] text-white'
                        : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#E8EFF5]'
                    }`}
                  >
                    {n}명
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-3">
              <input
                type="checkbox"
                checked={allowDuplicates}
                onChange={(e) => setAllowDuplicates(e.target.checked)}
                className="h-4 w-4 accent-[#263B53]"
              />
              <div>
                <span className="block text-xs font-bold text-[#273444]">중복 당첨 허용</span>
                <span className="block text-[11px] text-[#718096]">
                  체크 해제 시 한 사람은 한 번만 뽑힙니다 (비복원 추첨)
                </span>
              </div>
            </label>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => runDraw()}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#263B53] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1D2E42]"
          >
            <Dices className="h-4 w-4" aria-hidden="true" />
            <span>추첨 시작하기</span>
          </button>
          <button
            type="button"
            onClick={() => runDraw()}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#273444] hover:bg-[#F4F6F8]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>다시 추첨</span>
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}
      </section>

      {/* 당첨 결과 */}
      <section
        aria-live="polite"
        className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
          <h3 className="flex items-center gap-2 text-lg font-bold text-[#273444]">
            <Trophy className="h-5 w-5 text-[#B64758]" aria-hidden="true" />
            <span>추첨 당첨 결과</span>
          </h3>
          {result && (
            <DevToolShareActions
              payload={sharePayload}
              copyText={copySummaryText}
              copyButtonLabel="당첨자 복사"
            />
          )}
        </div>

        {result ? (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {result.winners.map((winner, idx) => (
                <div
                  key={`${winner}-${idx}`}
                  className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3.5 shadow-sm"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FDF0F2] font-mono-num text-xs font-extrabold text-[#B64758]">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-base font-extrabold text-[#263B53]">{winner}</p>
                    <p className="text-[11px] text-[#718096]">당첨 순번 {idx + 1}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="flex items-center gap-1.5 text-xs text-[#4A5568]">
              <Sparkles className="h-3.5 w-3.5 text-[#3975C6]" aria-hidden="true" />
              <span>
                총 {result.totalCandidates}개 후보 중 {result.winnerCount}명 무작위 추출 완료 (브라우저 암호화 난수 CSPRNG 적용)
              </span>
            </p>
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#718096]">
            후보 목록을 입력한 뒤 추첨 시작하기 버튼을 눌러 주세요.
          </p>
        )}
      </section>
    </div>
  );
}
