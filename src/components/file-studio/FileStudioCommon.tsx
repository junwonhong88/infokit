import {useCallback, useEffect, useRef, useState, type DragEvent, type ReactNode} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';

/**
 * Tracks temporary Object URLs created by Blob previews and revokes them
 * whenever replaced, explicitly cleared, or when the component unmounts.
 */
export function useBlobUrls() {
  const urlsRef = useRef<Set<string>>(new Set());

  const create = useCallback((blob: Blob): string => {
    const url = URL.createObjectURL(blob);
    urlsRef.current.add(url);
    return url;
  }, []);

  const revoke = useCallback((url?: string | null) => {
    if (!url) return;
    if (urlsRef.current.delete(url)) {
      URL.revokeObjectURL(url);
    }
  }, []);

  const revokeAll = useCallback(() => {
    urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    urlsRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      urlsRef.current.clear();
    };
  }, []);

  return {create, revoke, revokeAll};
}

interface FileDropZoneProps {
  accept: string;
  multiple?: boolean;
  title: string;
  hint: string;
  buttonLabel?: string;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}

export function FileDropZone({
  accept,
  multiple = false,
  title,
  hint,
  buttonLabel = '파일 선택',
  disabled = false,
  onFiles,
}: FileDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const openPicker = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    const dropped = Array.from(e.dataTransfer.files || []);
    if (dropped.length > 0) {
      onFiles(multiple ? dropped : [dropped[0]]);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      onClick={openPicker}
      onKeyDown={(e) => {
        if (disabled) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPicker();
        }
      }}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40 ${
        disabled
          ? 'cursor-not-allowed border-[#CBD5E1] bg-[#F8FAFC] opacity-60'
          : isDragging
            ? 'border-[#3975C6] bg-[#EFF6FF]'
            : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#3975C6] hover:bg-[#F0F7FF]'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="hidden"
        onChange={(e) => {
          const picked = Array.from(e.target.files || []);
          if (picked.length > 0) {
            onFiles(multiple ? picked : [picked[0]]);
          }
          // Reset value so selecting the same file again triggers onChange
          e.target.value = '';
        }}
      />
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EBF3FE] text-[#3975C6]">
        <Upload className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-base font-bold text-[#1E334A]">{title}</p>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#64748B]">{hint}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#3975C6] px-4 py-2 text-xs font-bold text-white transition-colors group-hover:bg-[#2C62AD]">
        {buttonLabel}
      </span>
    </div>
  );
}

interface StudioProgressBarProps {
  current: number;
  total: number;
  label: string;
  onCancel?: () => void;
}

export function StudioProgressBar({
  current,
  total,
  label,
  onCancel,
}: StudioProgressBarProps) {
  const safeTotal = Math.max(1, total);
  const pct = Math.min(100, Math.max(0, Math.round((current / safeTotal) * 100)));

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-[#1E3A8A]">
          {label} ({current}/{safeTotal} · {pct}%)
        </p>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1 rounded-md border border-[#93C5FD] bg-white px-2.5 py-1 text-xs font-semibold text-[#1E40AF] transition-colors hover:bg-[#DBEAFE]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            취소
          </button>
        )}
      </div>
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#DBEAFE]">
        <div
          className="h-full rounded-full bg-[#3975C6] transition-[width] duration-150"
          style={{width: `${pct}%`}}
        />
      </div>
    </div>
  );
}

interface StudioErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export function StudioErrorBanner({message, onDismiss}: StudioErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
        <p className="text-xs leading-relaxed sm:text-sm">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="오류 메시지 닫기"
          className="rounded-md p-1 text-[#991B1B] transition-colors hover:bg-[#FEE2E2]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function StudioPrivacyNotice({text}: {text?: string}) {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-xs leading-relaxed text-[#065F46]">
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
      <span>
        {text ??
          '모든 파일은 외부 서버로 업로드되지 않고 브라우저 메모리에서만 직접 처리됩니다. 파일명과 내용도 분석 도구로 전송되지 않습니다.'}
      </span>
    </div>
  );
}

interface StudioDownloadCardProps {
  title: string;
  summary: string;
  downloadLabel?: string;
  onDownload: () => void;
  onReset?: () => void;
  extra?: ReactNode;
  tone?: 'success' | 'info';
}

export function StudioDownloadCard({
  title,
  summary,
  downloadLabel = '결과 파일 다운로드',
  onDownload,
  onReset,
  extra,
  tone = 'success',
}: StudioDownloadCardProps) {
  const isSuccess = tone === 'success';
  return (
    <div
      className={`rounded-2xl border p-5 ${
        isSuccess
          ? 'border-[#A7F3D0] bg-[#ECFDF5]'
          : 'border-[#CBD5E1] bg-[#F8FAFC]'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className={`mt-0.5 h-5 w-5 shrink-0 ${
              isSuccess ? 'text-[#059669]' : 'text-[#3975C6]'
            }`}
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-bold text-[#1E334A]">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">{summary}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E334A] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {downloadLabel}
          </button>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F1F5F9]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              새 작업
            </button>
          )}
        </div>
      </div>
      {extra && <div className="mt-4">{extra}</div>}
    </div>
  );
}
