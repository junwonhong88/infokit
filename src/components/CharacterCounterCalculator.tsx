import {useEffect, useMemo, useState} from 'react';
import {
  Check,
  Copy,
  Eraser,
  Link2,
  MessageCircle,
  Printer,
  RotateCcw,
  Share2,
} from 'lucide-react';
import {calculateCharacterCount} from '../utils/lifeUtilityCalculations';
import {isKakaoShareConfigured, shareViaKakao} from '../utils/kakaoSdk';
import {
  buildCanonicalShareUrl,
  buildDefaultShareMessage,
  copyTextToClipboard,
  triggerNativeShare,
} from '../utils/shareUtils';
import {ShareResultModal} from './ShareResultModal';

const MAX_INPUT_LENGTH = 100_000;

export function CharacterCounterCalculator() {
  const [text, setText] = useState('');
  const [copiedState, setCopiedState] = useState<'idle' | 'summary' | 'text' | 'link'>('idle');
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareModalNotice, setShareModalNotice] = useState<string | null>(null);
  const [kakaoConfigured, setKakaoConfigured] = useState(true);

  useEffect(() => {
    setKakaoConfigured(isKakaoShareConfigured());
  }, []);

  const stats = useMemo(() => calculateCharacterCount(text), [text]);

  const sharePayload = useMemo(
    () => ({
      toolTitle: '글자 수·단어 수 계산기',
      primaryLabel: '공백 포함 / 공백 제외',
      primaryValue: `${stats.withSpaces.toLocaleString('ko-KR')}자 / ${stats.withoutSpaces.toLocaleString('ko-KR')}자`,
      summaryLines: [
        `단어 수: ${stats.wordsCount.toLocaleString('ko-KR')}개`,
        `바이트 (UTF-8 / EUC-KR): ${stats.utf8Bytes.toLocaleString('ko-KR')}B / ${stats.eucKrApproxBytes.toLocaleString('ko-KR')}B`,
        `200자 원고지 환산: 약 ${stats.manuscriptPages200}매`,
      ],
    }),
    [stats]
  );

  const handleTrimSpaces = () => {
    setText((prev) =>
      prev
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
    );
  };

  const handleCopy = async (kind: 'summary' | 'text' | 'link') => {
    const payload =
      kind === 'link'
        ? buildCanonicalShareUrl()
        : kind === 'summary'
          ? [
              '[infokit 인포킷 · 글자 수·단어 수 측정 결과]',
              `- 공백 포함: ${stats.withSpaces.toLocaleString('ko-KR')}자`,
              `- 공백 제외: ${stats.withoutSpaces.toLocaleString('ko-KR')}자`,
              `- 단어 수: ${stats.wordsCount.toLocaleString('ko-KR')}개`,
              `- 줄 수 / 문단 수: ${stats.linesCount}줄 / ${stats.paragraphsCount}문단`,
              `- 바이트 (UTF-8 / 한글2B): ${stats.utf8Bytes.toLocaleString('ko-KR')}B / ${stats.eucKrApproxBytes.toLocaleString('ko-KR')}B`,
              `- 200자 원고지: 약 ${stats.manuscriptPages200}매`,
              `출처: infokit 인포킷 (${buildCanonicalShareUrl()})`,
            ].join('\n')
          : text;

    const ok = await copyTextToClipboard(payload);
    if (ok) {
      setCopiedState(kind);
      window.setTimeout(() => setCopiedState('idle'), 2000);
    }
  };

  const handleQuickShare = async () => {
    const outcome = await triggerNativeShare({
      title: 'infokit 인포킷 · 글자 수·단어 수 계산기',
      text: buildDefaultShareMessage(sharePayload),
      url: buildCanonicalShareUrl(),
    });
    if (outcome !== 'shared') {
      setShareModalNotice(null);
      setShareModalOpen(true);
    }
  };

  const handleKakaoShare = async () => {
    const outcome = await shareViaKakao({
      title: `infokit 인포킷 · ${sharePayload.toolTitle}`,
      description: `${sharePayload.primaryLabel}: ${sharePayload.primaryValue}`,
      shareUrl: buildCanonicalShareUrl(),
      buttonTitle: 'infokit 인포킷에서 직접 측정하기',
    });
    if (!outcome.ok) {
      await copyTextToClipboard(buildDefaultShareMessage(sharePayload));
      setShareModalNotice(outcome.message);
      setShareModalOpen(true);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">글자 수·단어 수·바이트 계산기</h2>
            <p className="mt-1 text-sm text-[#718096]">
              자기소개서, 블로그 원고, SMS/LMS 문자를 입력하거나 붙여넣으면 공백 포함·제외 글자 수와 바이트(UTF-8 · EUC-KR 기준)를 즉시 측정합니다.
            </p>
          </div>
          <span className="font-mono-num text-xs font-semibold text-[#718096]">
            {text.length.toLocaleString('ko-KR')} / {MAX_INPUT_LENGTH.toLocaleString('ko-KR')}자
          </span>
        </div>

        <div className="mt-5">
          <label htmlFor="char-counter-textarea" className="sr-only">
            글자 수를 셀 텍스트 입력
          </label>
          <textarea
            id="char-counter-textarea"
            rows={9}
            maxLength={MAX_INPUT_LENGTH}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="여기에 글자를 입력하거나 붙여넣어 주세요. (입력 내용은 서버로 전송되거나 저장되지 않으며 브라우저에서만 계산됩니다)"
            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3.5 text-sm leading-relaxed text-[#273444] placeholder:text-[#94A3B8] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5] sm:text-base"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTrimSpaces}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
            >
              <Eraser className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
              <span>연속 공백·빈줄 정리</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopy('text')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
            >
              {copiedState === 'text' ? (
                <Check className="h-3.5 w-3.5 text-[#31966B]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#263B53]" aria-hidden="true" />
              )}
              <span>{copiedState === 'text' ? '본문 복사됨' : '본문 복사'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setText('')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>전체 지우기</span>
          </button>
        </div>
      </section>

      <section
        aria-live="polite"
        className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8 print:border-0 print:bg-white print:p-0 print:shadow-none"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4 print:hidden">
          <h3 className="text-lg font-bold text-[#273444]">실시간 텍스트 측정 결과</h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy('summary')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
            >
              {copiedState === 'summary' ? (
                <Check className="h-4 w-4 text-[#31966B]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 text-[#263B53]" aria-hidden="true" />
              )}
              <span>{copiedState === 'summary' ? '결과 복사됨' : '결과 복사'}</span>
            </button>
            <button
              type="button"
              onClick={handleQuickShare}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
            >
              <Share2 className="h-4 w-4 text-[#3975C6]" aria-hidden="true" />
              <span>공유하기</span>
            </button>
            <button
              type="button"
              onClick={handleKakaoShare}
              title={
                kakaoConfigured
                  ? '카카오톡으로 측정 결과 공유'
                  : 'VITE_KAKAO_JS_KEY 설정 시 카카오톡 공유가 활성화됩니다'
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5CE00] bg-[#FEE500] px-3.5 py-2 text-xs font-bold text-[#191919] hover:bg-[#F4DC00]"
            >
              <MessageCircle className="h-4 w-4 fill-[#191919]" aria-hidden="true" />
              <span>{kakaoConfigured ? '카카오톡 공유' : '카카오톡 공유 (설정 안내)'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopy('link')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
            >
              {copiedState === 'link' ? (
                <Check className="h-4 w-4 text-[#31966B]" aria-hidden="true" />
              ) : (
                <Link2 className="h-4 w-4 text-[#263B53]" aria-hidden="true" />
              )}
              <span>{copiedState === 'link' ? '링크 복사됨' : '링크 복사'}</span>
            </button>
            <button
              type="button"
              onClick={() => typeof window !== 'undefined' && window.print?.()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
            >
              <Printer className="h-4 w-4 text-[#263B53]" aria-hidden="true" />
              <span>인쇄·PDF</span>
            </button>
          </div>
        </div>

        <ShareResultModal
          open={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          payload={sharePayload}
          initialFeedback={shareModalNotice}
        />

        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#263B53]/20 bg-white p-4">
            <dt className="text-xs font-semibold text-[#718096]">공백 포함 글자 수</dt>
            <dd className="mt-1.5 font-mono-num text-2xl font-bold text-[#263B53]">
              {stats.withSpaces.toLocaleString('ko-KR')}자
            </dd>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <dt className="text-xs font-semibold text-[#718096]">공백 제외 글자 수</dt>
            <dd className="mt-1.5 font-mono-num text-2xl font-bold text-[#273444]">
              {stats.withoutSpaces.toLocaleString('ko-KR')}자
            </dd>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <dt className="text-xs font-semibold text-[#718096]">UTF-8 바이트</dt>
            <dd className="mt-1.5 font-mono-num text-2xl font-bold text-[#273444]">
              {stats.utf8Bytes.toLocaleString('ko-KR')} B
            </dd>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <dt className="text-xs font-semibold text-[#718096]">EUC-KR(한글 2B)</dt>
            <dd className="mt-1.5 font-mono-num text-2xl font-bold text-[#273444]">
              {stats.eucKrApproxBytes.toLocaleString('ko-KR')} B
            </dd>
          </div>
        </dl>

        <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
            <dt className="text-xs text-[#718096]">단어 수</dt>
            <dd className="mt-1 font-mono-num text-base font-bold text-[#273444]">
              {stats.wordsCount.toLocaleString('ko-KR')}개
            </dd>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
            <dt className="text-xs text-[#718096]">줄 수 / 문단 수</dt>
            <dd className="mt-1 font-mono-num text-base font-bold text-[#273444]">
              {stats.linesCount}줄 / {stats.paragraphsCount}문단
            </dd>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
            <dt className="text-xs text-[#718096]">200자 원고지 환산</dt>
            <dd className="mt-1 font-mono-num text-base font-bold text-[#273444]">
              약 {stats.manuscriptPages200}매
            </dd>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
            <dt className="text-xs text-[#718096]">예상 읽기 시간</dt>
            <dd className="mt-1 font-mono-num text-base font-bold text-[#273444]">
              약 {stats.estimatedReadSeconds < 60 ? `${stats.estimatedReadSeconds}초` : `${Math.floor(stats.estimatedReadSeconds / 60)}분 ${stats.estimatedReadSeconds % 60}초`}
            </dd>
          </div>
        </dl>

        <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-white/85 px-4 py-3 text-xs leading-relaxed text-[#718096]">
          <strong className="text-[#273444]">기준 안내:</strong> 한국어 일반 채용 사이트(사람인·잡코리아·공공기관 자소서)는 대부분 공백 포함/제외 글자 수 또는 EUC-KR(한글 2바이트) 기준을 사용하며, DB·개발·글로벌 서비스는 UTF-8(한글 3바이트) 기준을 사용합니다.
        </div>
      </section>
    </div>
  );
}
