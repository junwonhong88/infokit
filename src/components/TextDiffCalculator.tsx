import {useMemo, useState} from 'react';
import {ArrowLeftRight, RotateCcw} from 'lucide-react';
import {computeLineDiff} from '../utils/devTools';
import {DevToolShareActions} from './DevToolShareActions';

const SAMPLE_LEFT = `상품명: 인포킷 비즈니스 플랜
월 이용료: 29,000원
제공 기능: 계산기 37종, PDF 리포트
지원 채널: 이메일 문의`;

const SAMPLE_RIGHT = `상품명: 인포킷 비즈니스 플랜
월 이용료: 29,000원
제공 기능: 계산기 42종, PDF 리포트, 카카오톡 결과 공유
지원 채널: 이메일 및 실시간 알림`;

export function TextDiffCalculator() {
  const [originalText, setOriginalText] = useState<string>('');
  const [modifiedText, setModifiedText] = useState<string>('');
  const [ignoreCase, setIgnoreCase] = useState<boolean>(false);
  const [trimTrailing, setTrimTrailing] = useState<boolean>(true);
  const [onlyChanged, setOnlyChanged] = useState<boolean>(false);

  const hasContent = originalText.length > 0 || modifiedText.length > 0;

  const diff = useMemo(
    () =>
      hasContent
        ? computeLineDiff(originalText, modifiedText, {ignoreCase, trimTrailing})
        : {lines: [], addedCount: 0, removedCount: 0, unchangedCount: 0},
    [originalText, modifiedText, ignoreCase, trimTrailing, hasContent]
  );

  const visibleLines = useMemo(
    () => (onlyChanged ? diff.lines.filter((l) => l.type !== 'unchanged') : diff.lines),
    [diff.lines, onlyChanged]
  );

  const handleSwap = () => {
    setOriginalText(modifiedText);
    setModifiedText(originalText);
  };

  const handleReset = () => {
    setOriginalText('');
    setModifiedText('');
  };

  const handleLoadSample = () => {
    setOriginalText(SAMPLE_LEFT);
    setModifiedText(SAMPLE_RIGHT);
  };

  const summaryReportText = useMemo(() => {
    const changed = diff.lines
      .filter((l) => l.type !== 'unchanged')
      .slice(0, 30)
      .map((l) => `${l.type === 'added' ? '+' : '-'} ${l.text}`)
      .join('\n');
    return `[인포킷 텍스트 비교 요약]\n추가 ${diff.addedCount}줄 · 삭제 ${diff.removedCount}줄 · 동일 ${diff.unchangedCount}줄\n\n${changed || '변경 내역 없음'}`;
  }, [diff]);

  const sharePayload = useMemo(
    () => ({
      toolTitle: '텍스트 비교기 (Diff)',
      primaryLabel: '비교 요약',
      primaryValue: `추가 +${diff.addedCount}줄 · 삭제 -${diff.removedCount}줄 · 동일 ${diff.unchangedCount}줄`,
      summaryLines: ['브라우저 내 즉시 줄 단위 비교 (원문 텍스트 비전송)'],
    }),
    [diff.addedCount, diff.removedCount, diff.unchangedCount]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">텍스트 비교기 (Diff)</h2>
            <p className="mt-1 text-sm text-[#718096]">
              원본 텍스트와 비교 텍스트를 나란히 붙여넣으면 추가(+), 삭제(-), 동일한 줄을 즉시 비교해 강조 표시합니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex min-h-[36px] items-center rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] px-3 py-1.5 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
            >
              예시 불러오기
            </button>
            <button
              type="button"
              onClick={handleSwap}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>좌우 바꾸기</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>초기화</span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="diff-original-text" className="block text-sm font-semibold text-[#273444]">
              원본 텍스트 (기존)
            </label>
            <textarea
              id="diff-original-text"
              rows={9}
              maxLength={50000}
              value={originalText}
              onChange={(e) => setOriginalText(e.target.value)}
              placeholder="기존 계약서 문구, 코드, 문서 원문을 입력하세요"
              className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-3 font-mono-num text-xs leading-relaxed text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5] sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="diff-modified-text" className="block text-sm font-semibold text-[#273444]">
              비교 텍스트 (수정본)
            </label>
            <textarea
              id="diff-modified-text"
              rows={9}
              maxLength={50000}
              value={modifiedText}
              onChange={(e) => setModifiedText(e.target.value)}
              placeholder="수정된 문서나 비교할 텍스트를 입력하세요"
              className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-3 font-mono-num text-xs leading-relaxed text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5] sm:text-sm"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#273444]">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={ignoreCase}
              onChange={(e) => setIgnoreCase(e.target.checked)}
              className="h-4 w-4 accent-[#263B53]"
            />
            <span>영문 대소문자 무시</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={trimTrailing}
              onChange={(e) => setTrimTrailing(e.target.checked)}
              className="h-4 w-4 accent-[#263B53]"
            />
            <span>줄 끝 공백 무시</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={onlyChanged}
              onChange={(e) => setOnlyChanged(e.target.checked)}
              className="h-4 w-4 accent-[#263B53]"
            />
            <span>변경된 줄만 보기</span>
          </label>
        </div>
      </section>

      <section
        aria-live="polite"
        className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-[#273444]">비교 결과</h3>
            <span className="rounded-lg bg-[#ECF7F2] px-2.5 py-0.5 text-xs font-bold text-[#31966B]">
              +{diff.addedCount} 추가
            </span>
            <span className="rounded-lg bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-700">
              -{diff.removedCount} 삭제
            </span>
            <span className="rounded-lg bg-white px-2.5 py-0.5 text-xs font-semibold text-[#718096]">
              {diff.unchangedCount} 동일
            </span>
          </div>
          <DevToolShareActions
            payload={sharePayload}
            copyText={summaryReportText}
            copyButtonLabel="비교 결과 복사"
          />
        </div>

        {!hasContent ? (
          <p className="mt-5 rounded-xl border border-dashed border-[#CBD5E1] bg-white/80 px-4 py-8 text-center text-sm text-[#718096]">
            원본과 비교 텍스트를 입력하면 추가·삭제된 줄이 색상으로 표시됩니다.
          </p>
        ) : visibleLines.length === 0 ? (
          <p className="mt-5 rounded-xl border border-[#CFEAD9] bg-[#ECF7F2] px-4 py-6 text-center text-sm font-semibold text-[#1D4B43]">
            두 텍스트가 완전히 일치합니다.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
            <table className="w-full border-collapse font-mono-num text-xs">
              <tbody>
                {visibleLines.map((line, idx) => (
                  <tr
                    key={`${idx}-${line.type}`}
                    className={
                      line.type === 'added'
                        ? 'bg-[#ECF7F2] text-[#14532D]'
                        : line.type === 'removed'
                          ? 'bg-red-50 text-red-900'
                          : 'bg-white text-[#273444]'
                    }
                  >
                    <td className="w-10 select-none border-r border-[#E2E8F0] px-2 py-1 text-right text-[11px] text-[#718096]">
                      {line.leftLineNumber ?? ''}
                    </td>
                    <td className="w-10 select-none border-r border-[#E2E8F0] px-2 py-1 text-right text-[11px] text-[#718096]">
                      {line.rightLineNumber ?? ''}
                    </td>
                    <td className="w-6 select-none px-2 py-1 text-center font-bold">
                      {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                    </td>
                    <td className="whitespace-pre-wrap break-all px-2.5 py-1">
                      {line.text || ' '}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
