import React, {useState} from 'react';
import {AlertTriangle, Check, CheckCircle2, Copy, Info, Printer} from 'lucide-react';
import type {CalculationStep} from '../types/calculator';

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
  const [copiedState, setCopiedState] = useState<'idle' | 'copied' | 'error'>('idle');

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
    lines.push('출처: infokit (https://infokit.site)');

    const text = lines.join('\n');

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else if (typeof document !== 'undefined') {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      } else {
        throw new Error('Clipboard unavailable');
      }
      setCopiedState('copied');
    } catch {
      setCopiedState('error');
    }

    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        setCopiedState('idle');
      }, 2200);
    }
  };

  return (
    <section
      aria-live="polite"
      className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8 print:mt-0 print:border-0 print:bg-white print:p-0"
    >
      {/* 인쇄·PDF 전용 헤더 및 입력 조건 요약 */}
      <div className="hidden border-b-2 border-slate-900 pb-4 print:block">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-xs font-bold text-blue-900">infokit · 계산 결과 리포트</p>
          <p className="text-xs text-slate-500">https://infokit.site</p>
        </div>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">{title}</h2>
        {basisInfo && (
          <p className="mt-1 text-xs text-slate-600">적용 기준: {basisInfo}</p>
        )}

        {inputSummary && inputSummary.length > 0 && (
          <div className="mt-4 rounded-lg border border-slate-300 bg-slate-50 p-3.5">
            <p className="text-xs font-bold text-slate-700">입력 조건 (참고용)</p>
            <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
              {inputSummary.map((item) => (
                <div key={item.label} className="flex justify-between gap-2 border-b border-slate-200/70 pb-1">
                  <dt className="text-slate-600">{item.label}</dt>
                  <dd className="font-mono-num font-semibold text-slate-900">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 print:hidden">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          {isStale && (
            <p className="text-xs font-medium text-amber-800">
              입력값이 변경되었습니다 · &lsquo;계산하기&rsquo;를 눌러 결과를 갱신하세요
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyResult}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap shrink-0"
          >
            {copiedState === 'copied' ? (
              <Check className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
            )}
            <span>
              {copiedState === 'copied'
                ? '결과 복사됨'
                : copiedState === 'error'
                  ? '복사 실패 (직접 선택)'
                  : '결과 복사'}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
            <span>인쇄·PDF 저장</span>
          </button>
        </div>
      </div>

      {/* 핵심 결과 금액 영역 */}
      <div className="mt-6 rounded-lg border border-blue-200 bg-white p-5 sm:p-6 print:mt-4">
        <p className="text-sm font-medium text-slate-600">{primaryLabel}</p>
        <p className="mt-2 font-mono-num text-3xl font-bold tracking-tight text-blue-900 sm:text-4xl">
          {primaryValue}
        </p>
        {primarySubText && (
          <p className="mt-2 text-sm text-slate-600">{primarySubText}</p>
        )}
      </div>

      {/* 법정 기준 / 상태 안내 배너 */}
      {notice && (
        <div
          className={`mt-4 flex items-start gap-3 rounded-lg border p-4 ${
            notice.tone === 'warning'
              ? 'border-amber-200 bg-amber-50 text-amber-950'
              : notice.tone === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-blue-200 bg-blue-50 text-slate-900'
          }`}
        >
          {notice.tone === 'warning' ? (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          ) : notice.tone === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          ) : (
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
          )}
          <div className="space-y-1">
            <p className="text-sm font-semibold">{notice.title}</p>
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
              className="rounded-lg border border-slate-200 bg-white px-4 py-3.5"
            >
              <dt className="text-xs font-medium text-slate-500">{metric.label}</dt>
              <dd className="mt-1 font-mono-num text-lg font-bold text-slate-900">
                {metric.value}
              </dd>
              {metric.subText && (
                <dd className="mt-0.5 text-xs text-slate-500">{metric.subText}</dd>
              )}
            </div>
          ))}
        </dl>
      )}

      {middleSlot}

      {/* 단계별 계산 과정 */}
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
        <h4 className="text-sm font-bold text-slate-900">계산 과정</h4>
        <ol className="mt-3 divide-y divide-slate-100">
          {steps.map((step) => (
            <li
              key={step.label}
              className="flex flex-col justify-between gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">{step.label}</p>
                <p className="text-xs text-slate-500 sm:text-sm">{step.formula}</p>
              </div>
              <p className="font-mono-num text-sm font-bold text-blue-900 sm:text-right sm:text-base whitespace-nowrap shrink-0">
                {step.resultText}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* 참고사항 */}
      {notes.length > 0 && (
        <div className="mt-5 space-y-2 border-t border-slate-200 pt-4">
          <h4 className="text-xs font-semibold text-slate-700">계산 기준 및 유의사항</h4>
          <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {notes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {actionSlot && (
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 print:hidden">
          {actionSlot}
        </div>
      )}
    </section>
  );
}
