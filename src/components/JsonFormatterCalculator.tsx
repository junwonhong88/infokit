import {useMemo, useState} from 'react';
import {AlertCircle, Check, CheckCircle2, Copy, Minimize2, RotateCcw, Sparkles} from 'lucide-react';
import {formatAndValidateJson} from '../utils/devTools';
import {copyTextToClipboard} from '../utils/shareUtils';
import {DevToolShareActions} from './DevToolShareActions';

const SAMPLE_JSON = `{"service":"infokit","koreanName":"인포킷","categories":["급여·노동","세금·보험","텍스트·개발"],"toolsCount":42,"free":true}`;

export function JsonFormatterCalculator() {
  const [rawInput, setRawInput] = useState<string>('');
  const [indent, setIndent] = useState<2 | 4 | 'tab'>(2);
  const [outputMode, setOutputMode] = useState<'pretty' | 'minify'>('pretty');
  const [copiedOutput, setCopiedOutput] = useState<boolean>(false);

  const result = useMemo(
    () => formatAndValidateJson(rawInput, indent),
    [rawInput, indent]
  );

  const displayedOutput = result.valid
    ? outputMode === 'pretty'
      ? result.formatted
      : result.minified
    : '';

  const handleCopyOutput = async () => {
    if (!displayedOutput) return;
    const ok = await copyTextToClipboard(displayedOutput);
    if (ok) {
      setCopiedOutput(true);
      window.setTimeout(() => setCopiedOutput(false), 2000);
    }
  };

  const sharePayload = useMemo(
    () => ({
      toolTitle: 'JSON 포맷터 및 검사기',
      primaryLabel: '문법 검사 상태',
      primaryValue: result.valid
        ? `유효한 JSON (${result.topLevelType} · ${result.itemCount}개 항목 · ${result.lineCount}줄)`
        : rawInput.trim()
          ? `문법 오류 감지${result.errorLine ? ` (${result.errorLine}번째 줄)` : ''}`
          : 'JSON 포맷터 대기 중',
      summaryLines: [
        `크기: ${result.byteSize.toLocaleString('ko-KR')} bytes`,
        '브라우저 내부 JSON.parse / stringify 즉시 검증',
      ],
    }),
    [result, rawInput]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">JSON 포맷터 및 문법 검사기</h2>
            <p className="mt-1 text-sm text-[#718096]">
              API 응답이나 설정 JSON을 입력하면 보기 좋게 들여쓰기 정렬(Pretty Print)·압축(Minify)하고 문법 오류 위치(줄·열)를 즉시 알려줍니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRawInput(SAMPLE_JSON)}
              className="inline-flex min-h-[36px] items-center rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] px-3 py-1.5 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
            >
              예시 JSON 넣기
            </button>
            <button
              type="button"
              onClick={() => setRawInput('')}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>초기화</span>
            </button>
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="json-raw-input" className="block text-sm font-semibold text-[#273444]">
            원본 JSON 입력
          </label>
          <textarea
            id="json-raw-input"
            rows={9}
            maxLength={100000}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder='{"key": "value"} 형태의 JSON 데이터를 붙여넣으세요'
            className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 font-mono-num text-xs leading-relaxed text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5] sm:text-sm"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOutputMode('pretty')}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                outputMode === 'pretty'
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>들여쓰기 정렬</span>
            </button>
            <button
              type="button"
              onClick={() => setOutputMode('minify')}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                outputMode === 'minify'
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
              }`}
            >
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>한 줄 압축 (Minify)</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#718096]">들여쓰기:</span>
            {([2, 4, 'tab'] as const).map((opt) => (
              <button
                key={String(opt)}
                type="button"
                onClick={() => setIndent(opt)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                  indent === opt
                    ? 'border-[#3975C6] bg-[#EDF3FC] text-[#263B53]'
                    : 'border-[#E2E8F0] bg-white text-[#718096]'
                }`}
              >
                {opt === 'tab' ? 'Tab' : `${opt}칸`}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-live="polite"
        className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-[#273444]">검사 및 변환 결과</h3>
            {rawInput.trim() && (
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                  result.valid
                    ? 'bg-[#ECF7F2] text-[#31966B]'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {result.valid ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{result.valid ? '유효한 JSON' : '문법 오류'}</span>
              </span>
            )}
          </div>

          <DevToolShareActions
            payload={sharePayload}
            copyText={displayedOutput || sharePayload.primaryValue}
            copyButtonLabel="요약 복사"
          />
        </div>

        {!rawInput.trim() ? (
          <p className="mt-5 rounded-xl border border-dashed border-[#CBD5E1] bg-white/80 px-4 py-8 text-center text-sm text-[#718096]">
            JSON 텍스트를 입력하면 문법 유효성 검사와 정렬/압축 결과가 즉시 표시됩니다.
          </p>
        ) : !result.valid ? (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <p className="font-bold">
              JSON 파싱 오류
              {result.errorLine
                ? ` — ${result.errorLine}번째 줄${result.errorColumn ? `, ${result.errorColumn}번째 열` : ''} 부근`
                : ''}
            </p>
            <p className="mt-1 font-mono-num text-xs">{result.errorMessage}</p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#718096]">
              <span>
                루트 타입: <strong className="text-[#273444]">{result.topLevelType}</strong> · 항목 수:{' '}
                <strong className="text-[#273444]">{result.itemCount}</strong> ·{' '}
                {result.lineCount.toLocaleString('ko-KR')}줄 ·{' '}
                {result.byteSize.toLocaleString('ko-KR')} bytes
              </span>
              <button
                type="button"
                onClick={handleCopyOutput}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#263B53] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1D2E42]"
              >
                {copiedOutput ? (
                  <Check className="h-3.5 w-3.5 text-[#A7F3D0]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedOutput ? '변환 JSON 복사됨' : '변환 결과 JSON 복사'}</span>
              </button>
            </div>

            <pre className="max-h-[440px] overflow-auto rounded-xl border border-[#E2E8F0] bg-white p-4 font-mono-num text-xs leading-relaxed text-[#273444]">
              {displayedOutput}
            </pre>
          </div>
        )}
      </section>
    </div>
  );
}
