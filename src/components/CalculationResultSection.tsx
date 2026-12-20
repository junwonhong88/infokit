import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Link2,
  MessageCircle,
  Printer,
  Share2,
} from 'lucide-react';
import type {CalculationStep} from '../types/calculator';
import {recordCalculationHistory} from '../utils/calculationHistory';
import {isKakaoShareConfigured, shareViaKakao} from '../utils/kakaoSdk';
import {
  buildCanonicalShareUrl,
  buildDefaultShareMessage,
  copyTextToClipboard,
  triggerNativeShare,
} from '../utils/shareUtils';
import {ShareResultModal} from './ShareResultModal';

interface SummaryMetric {
  label: string;
  value: string;
  subText?: string;
}

interface InputSummaryItem {
  label: string;
  value: string;
}

interface NoticeBanner {
  tone: 'info' | 'warning' | 'success';
  title: string;
  description: string;
}

interface CalculationResultSectionProps {
  title: string;
  primaryLabel: string;
  primaryValue: string;
  primarySubText?: string;
  metrics: SummaryMetric[];
  notice?: NoticeBanner;
  steps: CalculationStep[];
  notes: string[];
  inputSummary?: InputSummaryItem[];
  basisInfo?: string;
  middleSlot?: React.ReactNode;
  actionSlot?: React.ReactNode;
  isStale?: boolean;
}

export function CalculationResultSection({
  title,
  primaryLabel,
  primaryValue,
  primarySubText,
  metrics,
  notice,
  steps,
  notes,
  inputSummary,
  basisInfo,
  middleSlot,
  actionSlot,
  isStale = false,
}: CalculationResultSectionProps) {
  const [copiedState, setCopiedState] = useState<'idle' | 'copied' | 'link' | 'kakao-fallback' | 'error'>('idle');
  const [shareModalOpen, setShareModalOpen] = useState<boolean>(false);
  const [shareModalNotice, setShareModalNotice] = useState<string | null>(null);
  const [kakaoConfigured, setKakaoConfigured] = useState<boolean>(true);

  useEffect(() => {
    setKakaoConfigured(isKakaoShareConfigured());
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || isStale || !primaryValue) return;
    recordCalculationHistory({
      path: window.location.pathname || '/',
      title,
      primaryLabel,
      primaryValue,
    });
  }, [title, primaryLabel, primaryValue, isStale]);

  const sharePayload = useMemo(
    () => ({
      toolTitle: title,
      primaryLabel,
      primaryValue,
      summaryLines: metrics.slice(0, 3).map((m) => `${m.label}: ${m.value}`),
    }),
    [title, primaryLabel, primaryValue, metrics]
  );

  const handlePrintPdf = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const handleCopyResult = async () => {
    const lines: string[] = [
      `[${title}]`,
      `${primaryLabel}: ${primaryValue}`,
    ];
    if (primarySubText) {
      lines.push(primarySubText);
    }
    if (inputSummary && inputSummary.length > 0) {
      lines.push('');
      lines.push('■ 입력 조건');
      for (const item of inputSummary) {
        lines.push(`- ${item.label}: ${item.value}`);
      }
    }
    if (metrics.length > 0) {
      lines.push('');
      lines.push('■ 요약 지표');
      for (const metric of metrics) {
        lines.push(
          `- ${metric.label}: ${metric.value}${metric.subText ? ` (${metric.subText})` : ''}`
        );
      }
    }
    if (steps.length > 0) {
      lines.push('');
      lines.push('■ 계산 과정');
      for (const step of steps) {
        lines.push(`- ${step.label}: ${step.resultText} (${step.formula})`);
      }
    }
    if (basisInfo) {
      lines.push('');
      lines.push(`적용 기준: ${basisInfo}`);
    }
    lines.push(`출처: infokit 인포킷 (${buildCanonicalShareUrl()})`);

    const ok = await copyTextToClipboard(lines.join('\n'));
    setCopiedState(ok ? 'copied' : 'error');

    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        setCopiedState('idle');
      }, 2200);
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(buildCanonicalShareUrl());
    setCopiedState(ok ? 'link' : 'error');
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        setCopiedState('idle');
      }, 2200);
    }
  };

  const handleQuickShare = async () => {
    const shareUrl = buildCanonicalShareUrl();
    const message = buildDefaultShareMessage(sharePayload);
    const nativeOutcome = await triggerNativeShare({
      title: `infokit 인포킷 · ${title}`,
      text: message,
      url: shareUrl,
    });
    if (nativeOutcome !== 'shared') {
      setShareModalNotice(null);
      setShareModalOpen(true);
    }
  };

  const handleQuickKakaoShare = async () => {
    const shareUrl = buildCanonicalShareUrl();
    const outcome = await shareViaKakao({
      title: `infokit 인포킷 · ${title}`,
      description: `${primaryLabel}: ${primaryValue}`,
      shareUrl,
      buttonTitle: 'infokit 인포킷에서 직접 계산하기',
    });
    if (!outcome.ok) {
      const ok = await copyTextToClipboard(buildDefaultShareMessage(sharePayload));
      if (ok) {
        setCopiedState('kakao-fallback');
        window.setTimeout(() => setCopiedState('idle'), 2600);
      }
      setShareModalNotice(outcome.message);
      setShareModalOpen(true);
    }
  };

  return (
    <section
      aria-live="polite"
      className="mt-6 rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8 print:mt-0 print:border-0 print:bg-white print:p-0 print:shadow-none"
    >
      {/* 인쇄·PDF 전용 헤더 및 입력 조건 요약 */}
      <div className="hidden border-b-2 border-[#263B53] pb-4 print:block">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-xs font-bold text-[#263B53]">infokit · 인포킷 계산 결과 리포트</p>
          <p className="text-xs text-[#718096]">https://infokit.site</p>
        </div>
        <h2 className="mt-1 text-2xl font-bold text-[#273444]">{title}</h2>
        {basisInfo && (
          <p className="mt-1 text-xs text-[#718096]">적용 기준: {basisInfo}</p>
        )}

        {inputSummary && inputSummary.length > 0 && (
          <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] p-3.5">
            <p className="text-xs font-bold text-[#273444]">입력 조건 (참고용)</p>
            <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
              {inputSummary.map((item) => (
                <div key={item.label} className="flex justify-between gap-2 border-b border-[#E2E8F0] pb-1">
                  <dt className="text-[#718096]">{item.label}</dt>
                  <dd className="font-mono-num font-semibold text-[#273444]">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>

      {/* 상단 제목 + 결과 복사 / 공유하기 / 카카오톡 공유 / 링크 복사 / 인쇄·PDF 버튼 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4 print:hidden">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-[#273444]">{title}</h3>
          {isStale && (
            <p className="text-xs font-semibold text-amber-800">
              입력값이 변경되었습니다 · &lsquo;계산하기&rsquo;를 눌러 결과를 갱신하세요
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyResult}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] shadow-[0_1px_2px_rgba(38,59,83,0.04)] transition-colors hover:border-[#263B53]/40 hover:bg-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap shrink-0"
          >
            {copiedState === 'copied' ? (
              <Check className="h-4 w-4 shrink-0 text-[#31966B]" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            )}
            <span>
              {copiedState === 'copied'
                ? '결과 복사됨'
                : copiedState === 'error'
                  ? '복사 실패'
                  : '결과 복사'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleQuickShare}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] shadow-[0_1px_2px_rgba(38,59,83,0.04)] transition-colors hover:border-[#263B53]/40 hover:bg-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap shrink-0"
          >
            <Share2 className="h-4 w-4 shrink-0 text-[#3975C6]" aria-hidden="true" />
            <span>공유하기</span>
          </button>

          <button
            type="button"
            onClick={handleQuickKakaoShare}
            title={
              kakaoConfigured
                ? '카카오톡으로 계산 결과 공유'
                : 'VITE_KAKAO_JS_KEY 설정 시 카카오톡 공유가 활성화됩니다'
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5CE00] bg-[#FEE500] px-3.5 py-2 text-xs font-bold text-[#191919] shadow-[0_1px_2px_rgba(38,59,83,0.06)] transition-colors hover:bg-[#F4DC00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap shrink-0"
          >
            <MessageCircle className="h-4 w-4 shrink-0 fill-[#191919]" aria-hidden="true" />
            <span>
              {copiedState === 'kakao-fallback'
                ? '메시지 복사됨'
                : kakaoConfigured
                  ? '카카오톡 공유'
                  : '카카오톡 공유 (설정 안내)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] shadow-[0_1px_2px_rgba(38,59,83,0.04)] transition-colors hover:border-[#263B53]/40 hover:bg-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap shrink-0"
          >
            {copiedState === 'link' ? (
              <Check className="h-4 w-4 shrink-0 text-[#31966B]" aria-hidden="true" />
            ) : (
              <Link2 className="h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            )}
            <span>{copiedState === 'link' ? '링크 복사됨' : '링크 복사'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] shadow-[0_1px_2px_rgba(38,59,83,0.04)] transition-colors hover:border-[#263B53]/40 hover:bg-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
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

      {/* 핵심 결과 금액 강조 영역 */}
      <div className="mt-6 rounded-xl border border-[#263B53]/20 bg-white p-6 shadow-[0_4px_18px_-6px_rgba(38,59,83,0.10)] sm:p-7 print:mt-4 print:shadow-none">
        <p className="text-sm font-semibold text-[#718096]">{primaryLabel}</p>
        <p className="mt-2 font-mono-num text-3xl font-bold tracking-tight text-[#263B53] sm:text-4xl">
          {primaryValue}
        </p>
        {primarySubText && (
          <p className="mt-2.5 text-sm leading-relaxed text-[#718096]">{primarySubText}</p>
        )}
      </div>

      {/* 법정 기준 / 상태 안내 배너 */}
      {notice && (
        <div
          className={`mt-4 flex items-start gap-3 rounded-xl border p-4 sm:p-5 ${
            notice.tone === 'warning'
              ? 'border-[#EBD3AE] bg-[#FDF8EF] text-[#5C3B10]'
              : notice.tone === 'success'
                ? 'border-[#BFE0D9] bg-[#EFF7F5] text-[#1D4B43]'
                : 'border-[#CBD5E1] bg-white text-[#273444]'
          }`}
        >
          {notice.tone === 'warning' ? (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B46917]" aria-hidden="true" />
          ) : notice.tone === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#4C7A73]" aria-hidden="true" />
          ) : (
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#263B53]" aria-hidden="true" />
          )}
          <div className="space-y-1">
            <p className="text-sm font-bold">{notice.title}</p>
            <p className="text-sm leading-relaxed opacity-90">{notice.description}</p>
          </div>
        </div>
      )}

      {/* 보조 계산 지표 */}
      {metrics.length > 0 && (
        <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 print:grid-cols-3">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-4 shadow-[0_1px_2px_rgba(38,59,83,0.03)]"
            >
              <dt className="text-xs font-medium text-[#718096]">{metric.label}</dt>
              <dd className="mt-1.5 font-mono-num text-lg font-bold text-[#273444]">
                {metric.value}
              </dd>
              {metric.subText && (
                <dd className="mt-1 text-xs text-[#718096]">{metric.subText}</dd>
              )}
            </div>
          ))}
        </dl>
      )}

      {middleSlot}

      {/* 단계별 계산 과정 */}
      <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <h4 className="text-sm font-bold text-[#273444]">상세 계산 과정</h4>
        <ol className="mt-3.5 divide-y divide-[#E2E8F0]/80">
          {steps.map((step) => (
            <li
              key={step.label}
              className="flex flex-col justify-between gap-1.5 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4"
            >
              <div>
                <p className="text-sm font-semibold text-[#273444]">{step.label}</p>
                <p className="mt-0.5 text-xs text-[#718096] sm:text-sm">{step.formula}</p>
              </div>
              <p className="font-mono-num text-sm font-bold text-[#263B53] sm:text-right sm:text-base whitespace-nowrap shrink-0">
                {step.resultText}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* 참고사항 */}
      {notes.length > 0 && (
        <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-white/85 p-5">
          <h4 className="text-xs font-bold text-[#273444]">계산 기준 및 유의사항</h4>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#718096] sm:text-sm">
            {notes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#638F8A]" aria-hidden="true" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {actionSlot && (
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#CBD5E1]/70 pt-4 print:hidden">
          {actionSlot}
        </div>
      )}
    </section>
  );
}
