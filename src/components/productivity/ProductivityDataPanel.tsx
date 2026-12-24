import {useRef, useState, type ChangeEvent} from 'react';
import {AlertCircle, CheckCircle2, Download, ShieldCheck, Trash2, Upload} from 'lucide-react';
import {
  buildAllProductivityBackup,
  clearAllProductivityData,
  getLocalDateKey,
  restoreAllProductivityBackup,
  triggerFileDownload,
} from '../../utils/productivityStore';
import type {ProductivityStrings} from '../../config/productivityI18n';

interface ProductivityDataPanelProps {
  ui: ProductivityStrings;
  onDataChanged?: () => void;
}

export function ProductivityDataPanel({
  ui,
  onDataChanged,
}: ProductivityDataPanelProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'ok' | 'err';
    message: string;
  } | null>(null);

  const handleExport = () => {
    const payload = buildAllProductivityBackup();
    const filename = `infokit-productivity-backup-${getLocalDateKey()}.json`;
    triggerFileDownload(
      JSON.stringify(payload, null, 2),
      filename,
      'application/json;charset=utf-8'
    );
  };

  const handleImportChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = restoreAllProductivityBackup(text);
      if (!res.ok) {
        setFeedback({
          kind: 'err',
          message:
            res.error === 'quota'
              ? ui.storageQuotaError
              : res.error === 'unavailable'
                ? ui.storageUnavailableError
                : ui.backupInvalidError,
        });
        return;
      }
      const c = res.counts;
      const summary = c
        ? `(${c.todo} / ${c.calendar} / ${c.ledger} / ${c.habits + c.goals} / ${c.focusSessions})`
        : '';
      setFeedback({
        kind: 'ok',
        message: `${ui.backupImported} ${summary}`.trim(),
      });
      onDataChanged?.();
    } catch {
      setFeedback({kind: 'err', message: ui.backupInvalidError});
    }
  };

  const handleConfirmClear = () => {
    const res = clearAllProductivityData();
    setConfirmClear(false);
    if (!res.ok) {
      setFeedback({kind: 'err', message: ui.storageUnavailableError});
      return;
    }
    setFeedback({kind: 'ok', message: ui.clearAllDone});
    onDataChanged?.();
  };

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 print:hidden">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <h2 className="text-sm font-bold text-[#1E334A]">
            {ui.dataPanelTitle}
          </h2>
          <p className="text-xs leading-relaxed text-[#475569]">
            {ui.dataPanelDesc}
          </p>
          <p className="inline-flex items-start gap-1.5 pt-1 text-xs leading-relaxed text-[#0F766E]">
            <ShieldCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            />
            <span>{ui.localOnlyDesc}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#1E334A] transition-colors hover:bg-[#F8FAFC]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.exportBackup}</span>
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#1E334A] transition-colors hover:bg-[#F8FAFC]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.importBackup}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImportChange}
          />

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#FECACA] bg-white px-3.5 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ui.clearAllData}</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5">
              <span className="text-xs font-medium text-[#991B1B]">
                {ui.clearAllConfirm}
              </span>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="inline-flex min-h-[36px] items-center rounded-md bg-[#B91C1C] px-3 text-xs font-semibold text-white hover:bg-[#991B1B]"
              >
                {ui.common.confirmDelete}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="inline-flex min-h-[36px] items-center rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
              >
                {ui.clearAllCancel}
              </button>
            </div>
          )}
        </div>
      </div>

      {feedback && (
        <p
          role="status"
          className={`mt-3 inline-flex items-center gap-1.5 text-xs font-medium ${
            feedback.kind === 'ok' ? 'text-[#0F766E]' : 'text-[#B91C1C]'
          }`}
        >
          {feedback.kind === 'ok' ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </p>
      )}
    </section>
  );
}
