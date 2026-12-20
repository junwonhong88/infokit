import {useState} from 'react';
import {Check, Copy, Link2, Share2} from 'lucide-react';
import {
  buildCanonicalShareUrl,
  buildDefaultShareMessage,
  copyTextToClipboard,
  triggerNativeShare,
  type ShareResultPayload,
} from '../utils/shareUtils';
import {ShareResultModal} from './ShareResultModal';

interface DevToolShareActionsProps {
  payload: ShareResultPayload;
  copyText?: string;
  copyButtonLabel?: string;
}

export function DevToolShareActions({
  payload,
  copyText,
  copyButtonLabel = '결과 복사',
}: DevToolShareActionsProps) {
  const [copiedState, setCopiedState] = useState<'idle' | 'result' | 'link'>('idle');
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareModalNotice, setShareModalNotice] = useState<string | null>(null);

  const handleCopyResult = async () => {
    const target = copyText ?? buildDefaultShareMessage(payload);
    const ok = await copyTextToClipboard(target);
    if (ok) {
      setCopiedState('result');
      window.setTimeout(() => setCopiedState('idle'), 2000);
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(buildCanonicalShareUrl(payload.pathname));
    if (ok) {
      setCopiedState('link');
      window.setTimeout(() => setCopiedState('idle'), 2000);
    }
  };

  const handleShare = async () => {
    const url = buildCanonicalShareUrl(payload.pathname);
    const outcome = await triggerNativeShare({
      title: `infokit 인포킷 · ${payload.toolTitle}`,
      text: buildDefaultShareMessage(payload),
      url,
    });
    if (outcome !== 'shared') {
      setShareModalNotice(null);
      setShareModalOpen(true);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <button
          type="button"
          onClick={handleCopyResult}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8]"
        >
          {copiedState === 'result' ? (
            <Check className="h-4 w-4 text-[#31966B]" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4 text-[#263B53]" aria-hidden="true" />
          )}
          <span>{copiedState === 'result' ? '복사됨' : copyButtonLabel}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8]"
        >
          <Share2 className="h-4 w-4 text-[#3975C6]" aria-hidden="true" />
          <span>공유하기</span>
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] transition-colors hover:bg-[#F4F6F8]"
        >
          {copiedState === 'link' ? (
            <Check className="h-4 w-4 text-[#31966B]" aria-hidden="true" />
          ) : (
            <Link2 className="h-4 w-4 text-[#263B53]" aria-hidden="true" />
          )}
          <span>{copiedState === 'link' ? '링크 복사됨' : '링크 복사'}</span>
        </button>
      </div>

      <ShareResultModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        payload={payload}
        initialFeedback={shareModalNotice}
      />
    </>
  );
}
