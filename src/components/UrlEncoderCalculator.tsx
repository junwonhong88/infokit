import {useMemo, useState} from 'react';
import {AlertCircle, ArrowUpDown, Check, Copy, RotateCcw} from 'lucide-react';
import {
  transformUrlText,
  type UrlCodecDirection,
  type UrlEncodeMode,
} from '../utils/devTools';
import {copyTextToClipboard} from '../utils/shareUtils';
import {DevToolShareActions} from './DevToolShareActions';

export function UrlEncoderCalculator() {
  const [direction, setDirection] = useState<UrlCodecDirection>('encode');
  const [mode, setMode] = useState<UrlEncodeMode>('component');
  const [inputText, setInputText] = useState<string>('');
  const [copiedOutput, setCopiedOutput] = useState<boolean>(false);

  const result = useMemo(
    () => transformUrlText(inputText, direction, mode),
    [inputText, direction, mode]
  );

  const handleSwapWithOutput = () => {
    if (!result.ok || !result.output) return;
    setInputText(result.output);
    setDirection((prev) => (prev === 'encode' ? 'decode' : 'encode'));
  };

  const handleCopyOutput = async () => {
    if (!result.ok || !result.output) return;
    const ok = await copyTextToClipboard(result.output);
    if (ok) {
      setCopiedOutput(true);
      window.setTimeout(() => setCopiedOutput(false), 2000);
    }
  };

  const sharePayload = useMemo(
    () => ({
      toolTitle: 'URL 인코더·디코더',
      primaryLabel: '변환 모드 및 크기',
      primaryValue: `${direction === 'encode' ? '인코딩' : '디코딩'} (${mode}) · 입력 ${result.inputBytes}B → 출력 ${result.outputBytes}B`,
      summaryLines: ['UTF-8 퍼센트 인코딩 즉시 변환'],
    }),
    [direction, mode, result.inputBytes, result.outputBytes]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">URL 인코더·디코더</h2>
            <p className="mt-1 text-sm text-[#718096]">
              한글이나 특수문자가 포함된 URL·쿼리 파라미터를 UTF-8 퍼센트 인코딩(%XX)으로 변환하거나, 인코딩된 주소를 읽기 쉬운 원문으로 복원합니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setDirection('encode');
                setMode('component');
                setInputText('인포킷 계산기 & 생활 도구?page=1');
              }}
              className="inline-flex min-h-[36px] items-center rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] px-3 py-1.5 text-xs font-semibold text-[#263B53] hover:bg-[#E8EFF5]"
            >
              예시 넣기
            </button>
            <button
              type="button"
              onClick={() => setInputText('')}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>초기화</span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <span className="block text-xs font-bold text-[#273444]">변환 방향</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDirection('encode')}
                className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-bold ${
                  direction === 'encode'
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                인코딩 (Encode)
              </button>
              <button
                type="button"
                onClick={() => setDirection('decode')}
                className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-bold ${
                  direction === 'decode'
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                디코딩 (Decode)
              </button>
            </div>
          </div>

          <div>
            <span className="block text-xs font-bold text-[#273444]">인코딩 범위 기준</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('component')}
                className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-bold ${
                  mode === 'component'
                    ? 'border-[#3975C6] bg-[#EDF3FC] text-[#263B53]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                파라미터·값 (Component)
              </button>
              <button
                type="button"
                onClick={() => setMode('uri')}
                className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-bold ${
                  mode === 'uri'
                    ? 'border-[#3975C6] bg-[#EDF3FC] text-[#263B53]'
                    : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#F4F6F8]'
                }`}
              >
                전체 URL 보존 (URI)
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="url-codec-input" className="block text-sm font-semibold text-[#273444]">
            {direction === 'encode' ? '변환할 원문 또는 URL' : '디코딩할 퍼센트 인코딩 문자열'}
          </label>
          <textarea
            id="url-codec-input"
            rows={5}
            maxLength={50000}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              direction === 'encode'
                ? 'https://infokit.site/search?q=연차수당 계산기'
                : 'https%3A%2F%2Finfokit.site%2F...'
            }
            className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 font-mono-num text-xs leading-relaxed text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5] sm:text-sm"
          />
        </div>
      </section>

      <section
        aria-live="polite"
        className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
          <h3 className="text-lg font-bold text-[#273444]">변환 결과</h3>
          <DevToolShareActions
            payload={sharePayload}
            copyText={result.output || sharePayload.primaryValue}
            copyButtonLabel="요약 복사"
          />
        </div>

        {!inputText ? (
          <p className="mt-5 rounded-xl border border-dashed border-[#CBD5E1] bg-white/80 px-4 py-8 text-center text-sm text-[#718096]">
            텍스트나 URL을 입력하면 실시간으로 인코딩·디코딩 결과가 표시됩니다.
          </p>
        ) : !result.ok ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{result.errorMessage}</span>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#718096]">
              <span>
                입력 {result.inputBytes.toLocaleString('ko-KR')} B → 출력{' '}
                <strong className="text-[#273444]">
                  {result.outputBytes.toLocaleString('ko-KR')} B
                </strong>
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSwapWithOutput}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>결과를 입력으로 반전</span>
                </button>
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
                  <span>{copiedOutput ? '변환 결과 복사됨' : '변환 결과 복사'}</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 font-mono-num text-xs leading-relaxed break-all text-[#273444] sm:text-sm">
              {result.output}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
