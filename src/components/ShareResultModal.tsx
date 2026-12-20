import {useEffect, useState} from 'react';
import {Check, Copy, Link2, MessageCircle, Share2, ShieldCheck, X} from 'lucide-react';
import {isKakaoShareConfigured, shareViaKakao} from '../utils/kakaoSdk';
import {
  buildCanonicalShareUrl,
  buildDefaultShareMessage,
  canUseNativeWebShare,
  copyTextToClipboard,
  triggerNativeShare,
  type ShareResultPayload,
} from '../utils/shareUtils';

interface ShareResultModalProps {
  open: boolean;
  onClose: () => void;
  payload: ShareResultPayload;
  initialFeedback?: string | null;
}

export function ShareResultModal({
  open,
  onClose,
  payload,
  initialFeedback = null,
}: ShareResultModalProps) {
  const shareUrl = buildCanonicalShareUrl(payload.pathname);
  const [messageText, setMessageText] = useState<string>(() =>
    buildDefaultShareMessage(payload)
  );
  const [feedback, setFeedback] = useState<string | null>(initialFeedback);
  const [linkCopied, setLinkCopied] = useState<boolean>(false);
  const [messageCopied, setMessageCopied] = useState<boolean>(false);
  const [isKakaoPending, setIsKakaoPending] = useState<boolean>(false);

  useEffect(() => {
    if (open) {
      setMessageText(buildDefaultShareMessage(payload));
      setFeedback(initialFeedback);
      setLinkCopied(false);
      setMessageCopied(false);
    }
  }, [
    open,
    initialFeedback,
    payload.toolTitle,
    payload.primaryLabel,
    payload.primaryValue,
    payload.pathname,
  ]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const [kakaoConfigured, setKakaoConfigured] = useState<boolean>(true);

  useEffect(() => {
    setKakaoConfigured(isKakaoShareConfigured());
  }, [open]);

  if (!open) return null;

  const handleCopyMessage = async () => {
    const ok = await copyTextToClipboard(messageText);
    if (ok) {
      setMessageCopied(true);
      setFeedback('계산 결과 요약 메시지를 클립보드에 복사했습니다.');
      window.setTimeout(() => setMessageCopied(false), 2200);
    } else {
      setFeedback('클립보드 복사에 실패했습니다. 위 입력창의 내용을 직접 선택해 복사해 주세요.');
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      setLinkCopied(true);
      setFeedback('도구 공유 링크(URL)를 클립보드에 복사했습니다.');
      window.setTimeout(() => setLinkCopied(false), 2200);
    } else {
      setFeedback('링크 복사에 실패했습니다.');
    }
  };

  const handleNativeShare = async () => {
    const outcome = await triggerNativeShare({
      title: `infokit 인포킷 · ${payload.toolTitle}`,
      text: messageText,
      url: shareUrl,
    });
    if (outcome === 'shared') {
      setFeedback('기기의 공유 시트를 통해 공유를 완료했습니다.');
    } else if (outcome === 'unavailable') {
      const copied = await copyTextToClipboard(messageText);
      setFeedback(
        copied
          ? '현재 브라우저에서는 기본 공유 창을 지원하지 않아 결과 메시지를 대신 복사했습니다.'
          : '현재 브라우저에서는 기본 공유 창을 사용할 수 없습니다.'
      );
    }
  };

  const handleKakaoShare = async () => {
    setIsKakaoPending(true);
    const outcome = await shareViaKakao({
      title: `infokit 인포킷 · ${payload.toolTitle}`,
      description: `${payload.primaryLabel}: ${payload.primaryValue}`,
      shareUrl,
      buttonTitle: 'infokit 인포킷에서 직접 계산하기',
    });

    if (!outcome.ok) {
      await copyTextToClipboard(messageText);
    }
    setFeedback(outcome.message);
    setIsKakaoPending(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2E42]/55 p-4 backdrop-blur-xs print:hidden"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
        className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_20px_48px_-12px_rgba(38,59,83,0.28)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#3975C6]">infokit · 인포킷 결과 공유</p>
            <h3 id="share-modal-title" className="mt-1 text-lg font-bold text-[#273444]">
              {payload.toolTitle} 결과 공유하기
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="공유 창 닫기"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#718096] transition-colors hover:bg-[#F4F6F8] hover:text-[#273444]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 공유 URL + 개인정보 보호 안내 */}
        <div className="mt-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] px-3.5 py-2.5">
            <span className="truncate font-mono-num text-xs font-medium text-[#273444]">
              {shareUrl}
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#263B53] border border-[#CBD5E1] hover:bg-[#E8EFF5]"
            >
              {linkCopied ? (
                <Check className="h-3.5 w-3.5 text-[#31966B]" aria-hidden="true" />
              ) : (
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{linkCopied ? '링크 복사됨' : '링크 복사'}</span>
            </button>
          </div>

          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[#718096]">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#31966B]" aria-hidden="true" />
            <span>
              개인정보 보호를 위해 공유 링크 URL에는 상세 입력값이 포함되지 않으며, 아래 공유 메시지는 전송 전 직접 편집하거나 민감한 항목을 지울 수 있습니다.
            </span>
          </p>
        </div>

        {/* 공유 메시지 미리보기 & 편집 */}
        <div className="mt-4">
          <label
            htmlFor="share-result-preview-textarea"
            className="block text-xs font-bold text-[#273444]"
          >
            공유 메시지 미리보기 (직접 수정 가능)
          </label>
          <textarea
            id="share-result-preview-textarea"
            rows={6}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-3 text-xs leading-relaxed text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5] sm:text-sm"
          />
        </div>

        {feedback && (
          <div
            role="status"
            className="mt-3 rounded-xl border border-[#D2DCE6] bg-[#EFF3F7] px-3.5 py-2.5 text-xs font-medium text-[#263B53]"
          >
            {feedback}
          </div>
        )}

        {!kakaoConfigured && !feedback && (
          <p className="mt-3 text-[11px] text-[#B46917]">
            ※ 카카오 JavaScript 키(`VITE_KAKAO_JS_KEY`)가 비어 있습니다. 설정 완료 전에는 버튼 클릭 시 결과 메시지를 복사해 카카오톡 대화방에 바로 붙여넣기 할 수 있습니다.
          </p>
        )}

        {/* 공유 실행 버튼 그룹 */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            disabled={isKakaoPending}
            onClick={handleKakaoShare}
            title={
              kakaoConfigured
                ? '카카오톡으로 결과 공유'
                : 'VITE_KAKAO_JS_KEY 설정 시 카카오톡 공유가 활성화됩니다'
            }
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#FEE500] px-4 py-2.5 text-xs font-bold text-[#191919] shadow-xs transition-colors hover:bg-[#F4DC00] disabled:opacity-60"
          >
            <MessageCircle className="h-4 w-4 shrink-0 fill-[#191919]" aria-hidden="true" />
            <span>
              {isKakaoPending
                ? '연결 중...'
                : kakaoConfigured
                  ? '카카오톡 공유'
                  : '카카오톡 (설정 안내)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#263B53] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#1D2E42]"
          >
            <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{canUseNativeWebShare() ? '기기 공유하기' : '메시지+링크 공유'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyMessage}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-bold text-[#273444] transition-colors hover:bg-[#F4F6F8]"
          >
            {messageCopied ? (
              <Check className="h-4 w-4 shrink-0 text-[#31966B]" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            )}
            <span>{messageCopied ? '복사 완료' : '결과 메시지 복사'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
