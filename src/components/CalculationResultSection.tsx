import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Info,
  Link2,
  Printer,
  Share2,
} from 'lucide-react';
import type {CalculationStep} from '../types/calculator';
import {recordCalculationHistory} from '../utils/calculationHistory';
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
  const [copiedState, setCopiedState] = useState<'idle' | 'copied' | 'link' | 'error'>('idle');
  const [shareModalOpen, setShareModalOpen] = useState<boolean>(false);
  const [shareModalNotice, setShareModalNotice] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);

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

      {/* 상단 제목 + 결과 복사 / 공유하기 / 링크 복사 / 인쇄·PDF 버튼 */}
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

      {/* 상세 계산 리포트 (접기/펼치기 · 인쇄/PDF 자동 포함) */}
      <div className="mt-5 rounded-xl border border-[#CBD5E1] bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setReportOpen((prev) => !prev)}
          aria-expanded={reportOpen}
          className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#263B53]/30 print:hidden"
        >
          <span className="flex items-center gap-2 text-sm font-bold text-[#1E334A]">
            <FileText className="h-4 w-4 shrink-0 text-[#2B63B8]" aria-hidden="true" />
            <span>상세 계산 리포트 {reportOpen ? '접기' : '펼쳐보기'}</span>
            <span className="hidden text-xs font-medium text-[#64748B] sm:inline">
              (입력 요약 · 산출 근거 · 결과 해석 · 인쇄/PDF)
            </span>
          </span>
          {reportOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
          )}
        </button>

        <div
          className={`${
            reportOpen ? 'block' : 'hidden'
          } border-t border-[#E2E8F0] px-5 py-5 sm:px-6 print:block print:border-t-0 print:px-0 print:py-4`}
        >
          <div className="space-y-5 text-sm">
            {inputSummary && inputSummary.length > 0 && (
              <div>
                <h5 className="text-xs font-bold text-[#263B53]">1. 입력 조건 요약</h5>
                <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {inputSummary.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs"
                    >
                      <dt className="text-[#64748B]">{item.label}</dt>
                      <dd className="font-mono-num font-semibold text-[#1E334A] text-right">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div>
              <h5 className="text-xs font-bold text-[#263B53]">
                {inputSummary && inputSummary.length > 0 ? '2. ' : '1. '}항목별 상세 결과 및 해석
              </h5>
              <div className="mt-2 rounded-lg border border-[#D5E4F7] bg-[#EEF4FC]/55 px-4 py-3">
                <p className="text-xs font-semibold text-[#2B63B8]">{primaryLabel}</p>
                <p className="mt-0.5 font-mono-num text-lg font-bold text-[#1E334A]">
                  {primaryValue}
                </p>
                {primarySubText && (
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">{primarySubText}</p>
                )}
              </div>
              {metrics.length > 0 && (
                <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {metrics.map((metric) => (
                    <li
                      key={metric.label}
                      className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs"
                    >
                      <p className="text-[#64748B]">{metric.label}</p>
                      <p className="mt-0.5 font-mono-num font-bold text-[#1E334A]">
                        {metric.value}
                      </p>
                      {metric.subText && (
                        <p className="mt-0.5 text-[11px] text-[#64748B]">{metric.subText}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {steps.length > 0 && (
              <div>
                <h5 className="text-xs font-bold text-[#263B53]">
                  {inputSummary && inputSummary.length > 0 ? '3. ' : '2. '}산출 과정 검증표
                </h5>
                <div className="mt-2 overflow-x-auto rounded-lg border border-[#E2E8F0]">
                  <table className="w-full min-w-[440px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                        <th className="px-3 py-2 font-semibold">항목</th>
                        <th className="px-3 py-2 font-semibold">계산식 및 기준</th>
                        <th className="px-3 py-2 text-right font-semibold">산출값</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9]">
                      {steps.map((step) => (
                        <tr key={step.label}>
                          <td className="px-3 py-2 font-semibold text-[#1E293B]">{step.label}</td>
                          <td className="px-3 py-2 text-[#64748B]">{step.formula}</td>
                          <td className="px-3 py-2 text-right font-mono-num font-bold text-[#263B53] whitespace-nowrap">
                            {step.resultText}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs text-[#64748B]">
              <div className="min-w-0 space-y-1">
                {basisInfo && (
                  <p>
                    <span className="font-bold text-[#1E334A]">적용 기준:</span> {basisInfo}
                  </p>
                )}
                <p>
                  본 리포트는 현재 입력값으로 계산 엔진이 산출한 동일 결과를 요약한 참고 자료입니다. 실제 계약·신고·급여 정산 시에는 공식 기관 안내 및 담당 전문가 확인을 권장합니다.
                </p>
              </div>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-[#263B53] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D2E42] print:hidden"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>리포트 인쇄 · PDF 저장</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {actionSlot && (
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#CBD5E1]/70 pt-4 print:hidden">
          {actionSlot}
        </div>
      )}
    </section>
  );
}
