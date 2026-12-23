import {useRef, useState, type ReactNode} from 'react';
import {
  Copy,
  Download,
  FileSpreadsheet,
  FolderOpen,
  ImagePlus,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type {DocsSuiteLocaleStrings, DocsToolSlug} from '../../config/docsSuiteMeta';
import {
  formatDocDate,
  importItemsFromSpreadsheetFile,
  loadRowsFromExcelEditorHandoff,
  mapRowsToDocItems,
  readAndValidateLogoFile,
  type ImportedSpreadsheetItems,
  type PartyInfo,
  type SavedDocumentRecord,
} from '../../utils/docsStudioEngine';
import type {GlobalLocaleCode} from '../../config/globalCountries';

interface DocsSplitWorkspaceProps {
  ui: DocsSuiteLocaleStrings;
  slug: Exclude<DocsToolSlug, 'templates'>;
  savedDocs: SavedDocumentRecord[];
  activeDocId: string;
  lastSavedAt: number | null;
  onSaveNow: () => void;
  onDuplicate: () => void;
  onReset: () => void;
  onLoadDoc: (rec: SavedDocumentRecord) => void;
  onDeleteDoc: (id: string) => void;
  locale: GlobalLocaleCode;
  editorContent: ReactNode;
  previewContent: ReactNode;
  extraActions?: ReactNode;
}

export function DocsSplitWorkspace({
  ui,
  slug,
  savedDocs,
  activeDocId,
  lastSavedAt,
  onSaveNow,
  onDuplicate,
  onReset,
  onLoadDoc,
  onDeleteDoc,
  locale,
  editorContent,
  previewContent,
  extraActions,
}: DocsSplitWorkspaceProps) {
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [showSavedPanel, setShowSavedPanel] = useState(false);

  const filteredSaved = savedDocs.filter((d) => d.slug === slug);

  const savedLabel = lastSavedAt
    ? `${ui.savedAuto} · ${new Intl.DateTimeFormat(locale === 'ko-KR' ? 'ko-KR' : locale, {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(lastSavedAt))}`
    : '';

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSaveNow}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#1E334A] transition-colors hover:border-[#CBD5E1] hover:bg-white whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.saveNow}</span>
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#334155] transition-colors hover:border-[#CBD5E1] hover:text-[#1E334A] whitespace-nowrap shrink-0"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.duplicateDoc}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSavedPanel((p) => !p)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#334155] transition-colors hover:border-[#CBD5E1] hover:text-[#1E334A] whitespace-nowrap shrink-0"
          >
            <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {ui.recentDocsTitle} ({filteredSaved.length})
            </span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#64748B] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.resetDoc}</span>
          </button>
          {extraActions}
        </div>

        <div className="flex items-center gap-3">
          {savedLabel && (
            <span className="hidden text-xs text-[#64748B] tabular-nums sm:inline">
              {savedLabel}
            </span>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1E334A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162739] whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.printPdf}</span>
          </button>
        </div>
      </div>

      {/* Recent Saved Docs Drawer */}
      {showSavedPanel && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 print:hidden">
          <div className="flex items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2.5">
            <h2 className="text-sm font-bold text-[#1E334A]">{ui.recentDocsTitle}</h2>
            <button
              type="button"
              onClick={() => setShowSavedPanel(false)}
              aria-label="닫기"
              className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {filteredSaved.length === 0 ? (
            <p className="mt-3 text-xs text-[#64748B]">{ui.noRecentDocs}</p>
          ) : (
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSaved.map((rec) => {
                const isActive = rec.id === activeDocId;
                return (
                  <li
                    key={rec.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 ${
                      isActive
                        ? 'border-[#3975C6] bg-[#EEF4FC]/60'
                        : 'border-[#E2E8F0] bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#1E334A]">{rec.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">
                        {formatDocDate(new Date(rec.updatedAt).toISOString().slice(0, 10), locale)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadDoc(rec);
                          setShowSavedPanel(false);
                        }}
                        className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1E334A] hover:border-[#3975C6]"
                      >
                        {ui.loadDoc}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDoc(rec.id)}
                        aria-label={ui.deleteDoc}
                        className="rounded-md p-1.5 text-[#64748B] hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* Mobile Tab Switcher */}
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-1 lg:hidden print:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('edit')}
          className={`min-h-[42px] rounded-lg text-xs font-bold transition-colors ${
            mobileTab === 'edit' ? 'bg-white text-[#1E334A] shadow-xs' : 'text-[#64748B]'
          }`}
        >
          {ui.editTab}
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`min-h-[42px] rounded-lg text-xs font-bold transition-colors ${
            mobileTab === 'preview' ? 'bg-white text-[#1E334A] shadow-xs' : 'text-[#64748B]'
          }`}
        >
          {ui.previewTab}
        </button>
      </div>

      {/* Split Pane: PC Left Input / Right A4 Live Preview */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] print:block">
        <div
          className={`${
            mobileTab === 'edit' ? 'block' : 'hidden'
          } lg:block space-y-5 print:hidden`}
        >
          {editorContent}
        </div>
        <div
          className={`${
            mobileTab === 'preview' ? 'block' : 'hidden'
          } lg:block lg:sticky lg:top-20 print:block print:static`}
        >
          <div className="doc-print-area rounded-xl border border-[#CBD5E1] bg-white p-6 shadow-[0_8px_24px_-12px_rgba(30,51,74,0.12)] sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none">
            {previewContent}
          </div>
          <p className="mt-2.5 text-center text-[11px] text-[#64748B] print:hidden">
            {locale === 'ko-KR'
              ? '브라우저 인쇄 창에서 “PDF로 저장”을 선택하면 한글·다국어 글꼴이 선명한 A4 PDF로 저장됩니다.'
              : 'Choose “Save as PDF” in your browser print dialog for crisp multilingual A4 PDF output.'}
          </p>
        </div>
      </div>
    </div>
  );
}

interface PartyFieldsEditorProps {
  title: string;
  value: PartyInfo;
  onChange: (next: PartyInfo) => void;
  ui: DocsSuiteLocaleStrings;
}

export function PartyFieldsEditor({title, value, onChange, ui}: PartyFieldsEditorProps) {
  const set = (key: keyof PartyInfo, val: string) => onChange({...value, [key]: val});
  return (
    <fieldset className="rounded-xl border border-[#E2E8F0] bg-white p-4">
      <legend className="px-1 text-xs font-bold text-[#1E334A]">{title}</legend>
      <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <label className="block text-xs">
          <span className="font-medium text-[#475569]">{ui.labels.companyName}</span>
          <input
            type="text"
            maxLength={100}
            value={value.companyName}
            onChange={(e) => set('companyName', e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#3975C6] focus:outline-none focus:ring-2 focus:ring-[#3975C6]/15"
          />
        </label>
        <label className="block text-xs">
          <span className="font-medium text-[#475569]">{ui.labels.contactName}</span>
          <input
            type="text"
            maxLength={80}
            value={value.contactName}
            onChange={(e) => set('contactName', e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#3975C6] focus:outline-none focus:ring-2 focus:ring-[#3975C6]/15"
          />
        </label>
        <label className="block text-xs">
          <span className="font-medium text-[#475569]">{ui.labels.regNo}</span>
          <input
            type="text"
            maxLength={50}
            value={value.regNo}
            onChange={(e) => set('regNo', e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#3975C6] focus:outline-none focus:ring-2 focus:ring-[#3975C6]/15"
          />
        </label>
        <label className="block text-xs">
          <span className="font-medium text-[#475569]">{ui.labels.phone}</span>
          <input
            type="text"
            maxLength={40}
            value={value.phone}
            onChange={(e) => set('phone', e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#3975C6] focus:outline-none focus:ring-2 focus:ring-[#3975C6]/15"
          />
        </label>
        <label className="block text-xs sm:col-span-2">
          <span className="font-medium text-[#475569]">{ui.labels.email}</span>
          <input
            type="email"
            maxLength={100}
            value={value.email}
            onChange={(e) => set('email', e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#3975C6] focus:outline-none focus:ring-2 focus:ring-[#3975C6]/15"
          />
        </label>
        <label className="block text-xs sm:col-span-2">
          <span className="font-medium text-[#475569]">{ui.labels.address}</span>
          <input
            type="text"
            maxLength={180}
            value={value.address}
            onChange={(e) => set('address', e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#3975C6] focus:outline-none focus:ring-2 focus:ring-[#3975C6]/15"
          />
        </label>
      </div>
    </fieldset>
  );
}

interface LogoUploaderProps {
  logoDataUrl: string;
  onChange: (dataUrl: string) => void;
  ui: DocsSuiteLocaleStrings;
}

export function LogoUploader({logoDataUrl, onChange, ui}: LogoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try {
      const dataUrl = await readAndValidateLogoFile(file);
      onChange(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : '이미지 업로드 실패');
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFile}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E334A] hover:bg-[#F8FAFC]"
      >
        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{ui.logoUpload}</span>
      </button>
      {logoDataUrl && (
        <div className="flex items-center gap-2">
          <img
            src={logoDataUrl}
            alt="Company logo"
            className="h-8 max-w-[100px] rounded border border-[#E2E8F0] object-contain p-0.5"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-xs font-medium text-red-600 hover:underline"
          >
            {ui.logoRemove}
          </button>
        </div>
      )}
      <span className="text-[11px] text-[#64748B]">PNG / JPG / WebP · ≤ 1MB</span>
      {error && <p className="w-full text-xs text-red-600">{error}</p>}
    </div>
  );
}

interface SpreadsheetImportBarProps {
  ui: DocsSuiteLocaleStrings;
  locale: GlobalLocaleCode;
  onImport: (data: ImportedSpreadsheetItems) => void;
}

export function SpreadsheetImportBar({ui, locale, onImport}: SpreadsheetImportBarProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ok: boolean; msg: string} | null>(null);
  const isKo = locale === 'ko-KR';

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStatus(null);
    try {
      const res = await importItemsFromSpreadsheetFile(file);
      onImport(res);
      setStatus({
        ok: true,
        msg: isKo
          ? `${res.fileName}에서 ${res.rowCount}개 항목을 가져왔습니다.`
          : `Imported ${res.rowCount} rows from ${res.fileName}.`,
      });
    } catch (err) {
      setStatus({
        ok: false,
        msg: err instanceof Error ? err.message : '파일 가져오기 오류',
      });
    }
  };

  const handleLoadHandoff = () => {
    setStatus(null);
    const handoff = loadRowsFromExcelEditorHandoff();
    if (!handoff) {
      setStatus({
        ok: false,
        msg: isKo
          ? '엑셀·CSV 편집기에서 전달된 데이터가 없습니다. 편집기에서 파일을 열고 "문서 작업실로 보내기"를 눌러주세요.'
          : 'No data found from the Excel/CSV Editor. Open a file there and click Send to Document Studio.',
      });
      return;
    }
    try {
      const res = mapRowsToDocItems([handoff.headers, ...handoff.rows], handoff.fileName);
      onImport(res);
      setStatus({
        ok: true,
        msg: isKo
          ? `편집기 데이터(${res.rowCount}행)를 문서 항목에 반영했습니다.`
          : `Loaded ${res.rowCount} rows from Excel/CSV Editor.`,
      });
    } catch (err) {
      setStatus({ok: false, msg: err instanceof Error ? err.message : '변환 오류'});
    }
  };

  return (
    <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.tsv,.xlsx"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E334A] hover:border-[#247A59] hover:text-[#247A59]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.importCsvExcel}</span>
          </button>
          <button
            type="button"
            onClick={handleLoadHandoff}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] hover:border-[#247A59] hover:text-[#247A59]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isKo ? '엑셀 편집기 데이터 가져오기' : 'Pull from Excel Editor'}</span>
          </button>
        </div>
        <span className="text-[11px] text-[#64748B]">
          {isKo
            ? '지원 열: 품목, 규격, 수량, 단가, 날짜, 거래처 (최대 100행·15MB)'
            : 'Columns: item, spec, qty, price, date, client (max 100 rows / 15MB)'}
        </span>
      </div>
      {status && (
        <p className={`mt-2 text-xs font-medium ${status.ok ? 'text-[#247A59]' : 'text-red-600'}`}>
          {status.msg}
        </p>
      )}
    </div>
  );
}
