import {useEffect, useMemo, useRef, useState, type DragEvent} from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CopyCheck,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  FolderTree,
  Image as ImageIcon,
  Info,
  ListFilter,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {getOrganizerI18n} from '../../config/fileOrganizerI18n';
import {
  DEFAULT_CUSTOM_FOLDERS,
  ORGANIZER_FORMAT_ACCEPT,
  ORGANIZER_LIMITS,
  buildOrganizerPlan,
  buildOrganizerPreview,
  buildOrganizerReportCsv,
  buildOrganizerReportTxt,
  buildOrganizerZip,
  classifyOrganizerFile,
  computeOrganizerStats,
  downloadBlobSafe,
  formatByteSize,
  groupOrganizerDuplicates,
  hashOrganizerFiles,
  isFolderUploadSupported,
  type CollisionMode,
  type DateSourceMode,
  type FolderRuleMode,
  type OrganizerFileCategory,
  type OrganizerFileMeta,
  type OrganizerPreviewResult,
} from '../../utils/fileOrganizerEngine';
import type {RenameDateFormat} from '../../utils/fileStudioEngine';
import {
  StudioDownloadCard,
  StudioErrorBanner,
  StudioPrivacyNotice,
  StudioProgressBar,
  useBlobUrls,
} from './FileStudioCommon';

type OrganizerTabId = 'files' | 'rules' | 'duplicates' | 'zip' | 'report';
type FileListFilter = 'all' | 'supported' | 'pdf' | 'image' | 'data' | 'unsupported';

const CATEGORY_BADGE_STYLES: Record<OrganizerFileCategory, string> = {
  pdf: 'bg-[#FEE2E2] text-[#B91C1C]',
  image: 'bg-[#CCFBF1] text-[#0F766E]',
  text: 'bg-[#E0F2FE] text-[#0369A1]',
  csv: 'bg-[#DCFCE7] text-[#15803D]',
  excel: 'bg-[#DCFCE7] text-[#166534]',
  other: 'bg-[#F1F5F9] text-[#475569]',
  unsupported: 'bg-[#FEF3C7] text-[#B45309]',
};

const FOLDER_RULE_ORDER: FolderRuleMode[] = ['by-type', 'by-year', 'by-year-month', 'custom'];

let nextItemSeq = 1;

function createItemId(): string {
  nextItemSeq += 1;
  return `org-${Date.now().toString(36)}-${nextItemSeq}`;
}

interface UnifiedFileOrganizerToolProps {
  locale?: GlobalLocaleCode;
}

export function UnifiedFileOrganizerTool({locale = 'ko-KR'}: UnifiedFileOrganizerToolProps) {
  const t = useMemo(() => getOrganizerI18n(locale), [locale]);
  const blobUrls = useBlobUrls();
  const activePreviewUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const scanAbortRef = useRef<AbortController | null>(null);
  const zipAbortRef = useRef<AbortController | null>(null);

  const [folderSupported, setFolderSupported] = useState(false);
  const [activeTab, setActiveTab] = useState<OrganizerTabId>('files');
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<OrganizerFileMeta[]>([]);
  const [fileFilter, setFileFilter] = useState<FileListFilter>('all');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Preview state
  const [previewTargetId, setPreviewTargetId] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewResult, setPreviewResult] = useState<OrganizerPreviewResult | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  // Rule & rename state
  const [rootFolderName, setRootFolderName] = useState('Infokit-Organized');
  const [folderRule, setFolderRule] = useState<FolderRuleMode>('by-type');
  const [customFolders, setCustomFolders] = useState<
    Record<Exclude<OrganizerFileCategory, 'unsupported'>, string>
  >({...DEFAULT_CUSTOM_FOLDERS});
  const [dateSource, setDateSource] = useState<DateSourceMode>('filename-then-modified');
  const [manualDate, setManualDate] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  });
  const [useCommonName, setUseCommonName] = useState(false);
  const [commonName, setCommonName] = useState('organized');
  const [prefix, setPrefix] = useState('');
  const [suffix, setSuffix] = useState('');
  const [useNumbering, setUseNumbering] = useState(false);
  const [startNumber, setStartNumber] = useState(1);
  const [padDigits, setPadDigits] = useState(2);
  const [numberPosition, setNumberPosition] = useState<'end' | 'start'>('end');
  const [renameDateFormat, setRenameDateFormat] = useState<RenameDateFormat>('none');
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [separator, setSeparator] = useState('_');
  const [preserveExtension, setPreserveExtension] = useState(true);
  const [collisionMode, setCollisionMode] = useState<CollisionMode>('auto-suffix');

  // SHA-256 duplicate scan state
  const [hasRunHashScan, setHasRunHashScan] = useState(false);
  const [scanningHash, setScanningHash] = useState(false);
  const [hashProgress, setHashProgress] = useState({current: 0, total: 0});

  // ZIP packaging state
  const [zipBaseName, setZipBaseName] = useState('Infokit-Organized');
  const [includeReportTxt, setIncludeReportTxt] = useState(true);
  const [buildingZip, setBuildingZip] = useState(false);
  const [zipProgress, setZipProgress] = useState({current: 0, total: 0, phase: ''});
  const [zipResult, setZipResult] = useState<{
    blob: Blob;
    zipFileName: string;
    entryCount: number;
    totalBytes: number;
  } | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});

  const revokeActivePreviewUrl = () => {
    if (activePreviewUrlRef.current) {
      blobUrls.revoke(activePreviewUrlRef.current);
      activePreviewUrlRef.current = null;
    }
  };

  useEffect(() => {
    setFolderSupported(isFolderUploadSupported());
    return () => {
      scanAbortRef.current?.abort();
      zipAbortRef.current?.abort();
      revokeActivePreviewUrl();
    };
  }, []);

  const plan = useMemo(
    () =>
      buildOrganizerPlan(files, {
        rootFolderName,
        folderRule,
        customFolders,
        dateSource,
        manualDate,
        useCommonName,
        commonName,
        prefix,
        suffix,
        useNumbering,
        startNumber,
        padDigits,
        numberPosition,
        renameDateFormat,
        findText,
        replaceText,
        preserveExtension,
        separator,
        collisionMode,
      }),
    [
      files,
      rootFolderName,
      folderRule,
      customFolders,
      dateSource,
      manualDate,
      useCommonName,
      commonName,
      prefix,
      suffix,
      useNumbering,
      startNumber,
      padDigits,
      numberPosition,
      renameDateFormat,
      findText,
      replaceText,
      preserveExtension,
      separator,
      collisionMode,
    ]
  );

  const duplicateSummary = useMemo(() => groupOrganizerDuplicates(files), [files]);

  const stats = useMemo(
    () => computeOrganizerStats(files, plan, hasRunHashScan),
    [files, plan, hasRunHashScan]
  );

  const filteredFiles = useMemo(() => {
    return files.filter((item) => {
      if (fileFilter === 'all') return true;
      if (fileFilter === 'supported') {
        return item.supported && item.status !== 'oversize' && item.status !== 'empty';
      }
      if (fileFilter === 'pdf') return item.category === 'pdf';
      if (fileFilter === 'image') return item.category === 'image';
      if (fileFilter === 'data') {
        return item.category === 'text' || item.category === 'csv' || item.category === 'excel';
      }
      if (fileFilter === 'unsupported') {
        return (
          !item.supported ||
          item.status === 'oversize' ||
          item.status === 'empty' ||
          item.status === 'error'
        );
      }
      return true;
    });
  }, [files, fileFilter]);

  const unsupportedFiles = useMemo(
    () => files.filter((f) => !f.supported || f.status === 'oversize' || f.status === 'empty'),
    [files]
  );

  const previewTarget = useMemo(
    () => files.find((f) => f.id === previewTargetId) ?? null,
    [files, previewTargetId]
  );

  const getLocalizedStatusNote = (item: OrganizerFileMeta): string => {
    if (item.status === 'unsupported') return t.statusLabels.unsupported;
    if (item.status === 'empty') return t.statusLabels.empty;
    if (item.status === 'oversize') {
      return t.statusLabels.oversize(formatByteSize(ORGANIZER_LIMITS.MAX_SINGLE_FILE_BYTES));
    }
    if (item.status === 'hashed') return t.statusLabels.hashed;
    if (item.status === 'error') return t.statusLabels.hashError;
    return t.statusLabels.ready;
  };

  const reportTxtLabels = useMemo(
    () => ({
      title: t.reportTab.txtHeader.title,
      generatedAt: t.reportTab.txtHeader.generatedAt,
      modeLine: t.reportTab.txtHeader.modeLine,
      zipModeLine: t.reportTab.txtHeader.zipModeLine,
      summarySection: t.reportTab.txtHeader.summarySection,
      statTotal: t.reportTab.statTotal,
      statSupported: t.reportTab.statSupported,
      statExcluded: t.reportTab.statExcluded,
      statTotalBytes: t.reportTab.statTotalBytes,
      statIncluded: t.reportTab.statIncluded,
      statDupDone: t.reportTab.statDupDone,
      statDupPending: t.reportTab.statDupPending,
      categorySection: t.reportTab.txtHeader.categorySection,
      categoryLabels: t.categoryLabels,
      folderSection: t.reportTab.txtHeader.folderSection,
      noFolders: t.reportTab.txtHeader.noFolders,
      changesSection: t.reportTab.txtHeader.changesSection,
      includedTag: t.reportTab.txtHeader.includedTag,
      excludedTag: t.reportTab.txtHeader.excludedTag,
      dateFootnote: t.reportTab.txtHeader.dateFootnote,
    }),
    [t]
  );

  const reportCsvLabels = useMemo(
    () => ({
      columns: t.reportTab.csvColumns,
      categoryLabels: t.categoryLabels,
      included: t.reportTab.csvIncluded,
      excluded: t.reportTab.csvExcluded,
      notHashed: t.reportTab.csvNotHashed,
      beforeScan: t.reportTab.csvBeforeScan,
      noteResolved: t.reportTab.csvNoteResolved,
      noteCollision: t.reportTab.csvNoteCollision,
      noteOk: t.reportTab.csvNoteOk,
      noteUnsupported: t.reportTab.csvNoteUnsupported,
    }),
    [t]
  );

  const handleAddFiles = (incoming: File[]) => {
    setErrorMsg(null);
    setZipResult(null);
    if (incoming.length === 0) return;

    const remaining = ORGANIZER_LIMITS.MAX_FILES - files.length;
    if (remaining <= 0) {
      setErrorMsg(t.errors.maxFilesReached(ORGANIZER_LIMITS.MAX_FILES));
      return;
    }

    const slice = incoming.slice(0, remaining);
    if (incoming.length > remaining) {
      setErrorMsg(
        t.errors.maxFilesTruncated(ORGANIZER_LIMITS.MAX_FILES, incoming.length - remaining)
      );
    }

    const existingKeys = new Set(
      files.map((f) => `${f.relativePath}|${f.size}|${f.lastModified}`)
    );

    const added: OrganizerFileMeta[] = [];
    for (const file of slice) {
      const rel =
        (file as File & {webkitRelativePath?: string}).webkitRelativePath || file.name;
      const key = `${rel}|${file.size}|${file.lastModified}`;
      if (existingKeys.has(key)) continue;
      existingKeys.add(key);

      const meta = classifyOrganizerFile(file, createItemId());
      meta.file = file;
      added.push(meta);
    }

    if (added.length > 0) {
      setFiles((prev) => [...prev, ...added]);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dropped = Array.from(e.dataTransfer.files || []);
    if (dropped.length > 0) {
      handleAddFiles(dropped);
    }
  };

  const handleToggleInclude = (id: string) => {
    setZipResult(null);
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        if (!f.supported || f.status === 'oversize' || f.status === 'empty') return f;
        return {...f, includeInZip: !f.includeInZip};
      })
    );
  };

  const handleRemoveFile = (id: string) => {
    setZipResult(null);
    if (previewTargetId === id) {
      revokeActivePreviewUrl();
      setPreviewTargetId(null);
      setPreviewResult(null);
      setPreviewError(null);
    }
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClearAll = () => {
    scanAbortRef.current?.abort();
    zipAbortRef.current?.abort();
    revokeActivePreviewUrl();
    blobUrls.revokeAll();
    setFiles([]);
    setPreviewTargetId(null);
    setPreviewResult(null);
    setPreviewError(null);
    setHasRunHashScan(false);
    setZipResult(null);
    setErrorMsg(null);
  };

  const handleClosePreview = () => {
    revokeActivePreviewUrl();
    setPreviewTargetId(null);
    setPreviewResult(null);
    setPreviewError(null);
  };

  const handleOpenPreview = async (item: OrganizerFileMeta) => {
    revokeActivePreviewUrl();
    setPreviewTargetId(item.id);
    setPreviewError(null);
    setPreviewResult(null);
    setPreviewLoading(true);
    try {
      const result = await buildOrganizerPreview(item, (blob) => {
        const url = blobUrls.create(blob);
        activePreviewUrlRef.current = url;
        return url;
      });
      setPreviewResult(result);
    } catch {
      setPreviewError(t.filesTab.preview.error);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleRunHashScan = async () => {
    setErrorMsg(null);
    scanAbortRef.current?.abort();
    const controller = new AbortController();
    scanAbortRef.current = controller;

    const eligible = files.filter(
      (f) => f.supported && f.file && f.size > 0 && f.size <= ORGANIZER_LIMITS.MAX_HASH_FILE_BYTES
    );
    if (eligible.length === 0) {
      setErrorMsg(t.duplicatesTab.noEligibleError);
      return;
    }

    setScanningHash(true);
    setHashProgress({current: 0, total: eligible.length});
    try {
      const map = await hashOrganizerFiles(
        files,
        (current, total) => setHashProgress({current, total}),
        controller.signal
      );
      setFiles((prev) =>
        prev.map((item) => {
          const hit = map.get(item.id);
          if (!hit) return item;
          if (hit.sha256) {
            return {...item, sha256: hit.sha256, status: 'hashed', statusNote: t.statusLabels.hashed};
          }
          return {...item, status: 'error', statusNote: t.statusLabels.hashError};
        })
      );
      setHasRunHashScan(true);
    } catch (err) {
      if (err instanceof Error && err.message !== '취소되었습니다.') {
        setErrorMsg(err.message);
      }
    } finally {
      setScanningHash(false);
    }
  };

  const handleKeepFirstPerDuplicateGroup = () => {
    const excludeIds = new Set<string>();
    for (const group of duplicateSummary.groups) {
      group.items.slice(1).forEach((item) => excludeIds.add(item.id));
    }
    if (excludeIds.size === 0) return;
    setZipResult(null);
    setFiles((prev) =>
      prev.map((item) => (excludeIds.has(item.id) ? {...item, includeInZip: false} : item))
    );
  };

  const handleIncludeAllDuplicates = () => {
    const ids = new Set<string>();
    for (const group of duplicateSummary.groups) {
      group.items.forEach((item) => {
        if (item.supported && item.status !== 'oversize' && item.status !== 'empty') {
          ids.add(item.id);
        }
      });
    }
    if (ids.size === 0) return;
    setZipResult(null);
    setFiles((prev) =>
      prev.map((item) => (ids.has(item.id) ? {...item, includeInZip: true} : item))
    );
  };

  const handleBuildZip = async () => {
    setErrorMsg(null);
    setZipResult(null);
    if (plan.includedCount === 0) {
      setErrorMsg(t.zipTab.noIncludedError);
      return;
    }
    if (plan.includedBytes > ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES) {
      setErrorMsg(
        t.zipTab.limitExceededError(
          formatByteSize(plan.includedBytes),
          formatByteSize(ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES)
        )
      );
      return;
    }

    zipAbortRef.current?.abort();
    const controller = new AbortController();
    zipAbortRef.current = controller;

    setBuildingZip(true);
    setZipProgress({
      current: 0,
      total: Math.max(1, plan.includedCount),
      phase: t.zipTab.phasePreparing,
    });
    try {
      const reportText = includeReportTxt
        ? buildOrganizerReportTxt(plan, stats, reportTxtLabels)
        : undefined;
      const built = await buildOrganizerZip(
        files,
        plan,
        {zipBaseName, includeReportTxt, reportText},
        (current, total, phase) => {
          const localizedPhase =
            phase === '파일 읽는 중'
              ? t.zipTab.phaseReading
              : phase === 'ZIP 아카이브 생성 중'
                ? t.zipTab.phasePacking
                : t.zipTab.phasePreparing;
          setZipProgress({current, total, phase: localizedPhase});
        },
        controller.signal
      );
      setZipResult(built);
    } catch (err) {
      if (err instanceof Error && err.message === '취소되었습니다.') {
        setErrorMsg(null);
      } else {
        setErrorMsg(t.zipTab.oomError);
      }
    } finally {
      setBuildingZip(false);
    }
  };

  const handleDownloadReportTxt = () => {
    const txt = buildOrganizerReportTxt(plan, stats, reportTxtLabels);
    const blob = new Blob([txt], {type: 'text/plain;charset=utf-8'});
    downloadBlobSafe(blob, `${zipBaseName.trim() || 'Infokit-Organized'}-Report.txt`);
  };

  const handleDownloadReportCsv = () => {
    const csv = buildOrganizerReportCsv(plan, stats, reportCsvLabels);
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8'});
    downloadBlobSafe(blob, `${zipBaseName.trim() || 'Infokit-Organized'}-Report.csv`);
  };

  const tabs: Array<{id: OrganizerTabId; label: string; badge?: string}> = [
    {id: 'files', label: t.tabs.files, badge: files.length > 0 ? String(files.length) : undefined},
    {id: 'rules', label: t.tabs.rules},
    {
      id: 'duplicates',
      label: t.tabs.duplicates,
      badge:
        hasRunHashScan && duplicateSummary.groups.length > 0
          ? String(duplicateSummary.groups.length)
          : undefined,
    },
    {
      id: 'zip',
      label: t.tabs.zip,
      badge: plan.includedCount > 0 ? String(plan.includedCount) : undefined,
    },
    {id: 'report', label: t.tabs.report},
  ];

  const folderInputExtraProps = {
    webkitdirectory: '',
    directory: '',
  } as Record<string, string>;

  const isAboveSoftWarning =
    plan.includedBytes > ORGANIZER_LIMITS.ZIP_SOFT_WARNING_BYTES &&
    plan.includedBytes <= ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES;

  return (
    <div className="space-y-6">
      <StudioPrivacyNotice text={t.privacyBanner} />

      {errorMsg && <StudioErrorBanner message={errorMsg} onDismiss={() => setErrorMsg(null)} />}

      {/* Drop Zone & Upload Controls */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors sm:p-6 ${
          isDragging
            ? 'border-[#3975C6] bg-[#EFF6FF]'
            : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#3975C6]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ORGANIZER_FORMAT_ACCEPT}
          className="hidden"
          onChange={(e) => {
            const picked = Array.from(e.target.files || []);
            if (picked.length > 0) handleAddFiles(picked);
            e.target.value = '';
          }}
        />
        {folderSupported && (
          <input
            ref={folderInputRef}
            type="file"
            multiple
            className="hidden"
            {...folderInputExtraProps}
            onChange={(e) => {
              const picked = Array.from(e.target.files || []);
              if (picked.length > 0) handleAddFiles(picked);
              e.target.value = '';
            }}
          />
        )}

        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EBF3FE] text-[#3975C6]">
          <Upload className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="break-words text-sm font-bold text-[#1E334A] sm:text-base">
          {t.dropzone.title}
        </p>
        <p className="mt-1.5 break-words text-xs leading-relaxed text-[#64748B]">
          {t.dropzone.hint(
            ORGANIZER_LIMITS.MAX_FILES,
            formatByteSize(ORGANIZER_LIMITS.MAX_SINGLE_FILE_BYTES),
            formatByteSize(ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES)
          )}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#3975C6] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#2C62AD]"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.dropzone.pickFiles}</span>
          </button>
          {folderSupported ? (
            <button
              type="button"
              onClick={() => folderInputRef.current?.click()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#3975C6] bg-white px-4 py-2 text-xs font-bold text-[#3975C6] transition-colors hover:bg-[#EFF6FF]"
            >
              <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.dropzone.pickFolder}</span>
            </button>
          ) : (
            <span className="inline-flex min-h-[40px] items-center rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[11px] text-[#64748B]">
              {t.dropzone.folderUnsupported}
            </span>
          )}
          {files.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#64748B] transition-colors hover:border-[#FCA5A5] hover:text-[#DC2626]"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.dropzone.clearAll}</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Bar */}
      {files.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
            <p className="truncate text-[11px] font-medium text-[#64748B]">{t.kpi.total}</p>
            <p className="mt-0.5 text-lg font-extrabold text-[#1E334A]">
              {stats.totalFiles}
              {t.errors.itemCountUnit}
            </p>
          </div>
          <div className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
            <p className="truncate text-[11px] font-medium text-[#64748B]">{t.kpi.supported}</p>
            <p className="mt-0.5 text-lg font-extrabold text-[#059669]">
              {stats.supportedFiles}
              {t.errors.itemCountUnit}
            </p>
          </div>
          <div className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
            <p className="truncate text-[11px] font-medium text-[#64748B]">{t.kpi.excluded}</p>
            <p className="mt-0.5 text-lg font-extrabold text-[#B45309]">
              {stats.errorOrUnsupportedFiles}
              {t.errors.itemCountUnit}
            </p>
          </div>
          <div className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
            <p className="truncate text-[11px] font-medium text-[#64748B]">{t.kpi.zipIncluded}</p>
            <p className="mt-0.5 text-lg font-extrabold text-[#3975C6]">
              {stats.includedFiles}
              {t.errors.itemCountUnit}
            </p>
          </div>
          <div className="col-span-2 min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-3.5 sm:col-span-1">
            <p className="truncate text-[11px] font-medium text-[#64748B]">{t.kpi.zipBytes}</p>
            <p className="mt-0.5 text-lg font-extrabold text-[#1E334A]">
              {formatByteSize(stats.includedBytes)}
            </p>
          </div>
        </div>
      )}

      {/* Step Tabs (Horizontally scrollable on narrow mobile screens) */}
      <div
        role="tablist"
        aria-label={t.page.title}
        className="flex gap-1.5 overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 sm:flex-wrap"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                isActive
                  ? 'bg-[#1E334A] text-white shadow-xs'
                  : 'text-[#475569] hover:bg-white hover:text-[#1E334A]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[#E2E8F0] text-[#334155]'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Files & Analysis */}
      {activeTab === 'files' && (
        <section className="space-y-4">
          <div className="flex items-start gap-2 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] px-4 py-3 text-xs leading-relaxed text-[#1E40AF]">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="break-words">{t.filesTab.dateLimitationNote}</span>
          </div>

          {files.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center sm:p-10">
              <p className="text-sm font-bold text-[#1E334A]">{t.filesTab.emptyTitle}</p>
              <p className="mt-1.5 text-xs text-[#64748B]">{t.filesTab.emptyDesc}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <ListFilter className="mr-1 h-4 w-4 text-[#64748B]" aria-hidden="true" />
                  {(
                    [
                      ['all', t.filesTab.filters.all],
                      ['supported', t.filesTab.filters.supported],
                      ['pdf', t.filesTab.filters.pdf],
                      ['image', t.filesTab.filters.image],
                      ['data', t.filesTab.filters.data],
                      ['unsupported', t.filesTab.filters.unsupported],
                    ] as Array<[FileListFilter, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setFileFilter(id)}
                      className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                        fileFilter === id
                          ? 'border-[#3975C6] bg-[#EFF6FF] text-[#1D4ED8]'
                          : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('rules')}
                  className="text-xs font-bold text-[#3975C6] hover:underline"
                >
                  {t.filesTab.nextRules}
                </button>
              </div>

              {/* Main File Table */}
              <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white">
                <table className="w-full min-w-[740px] text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                    <tr>
                      <th className="w-10 px-3 py-3 text-center">{t.filesTab.columns.include}</th>
                      <th className="px-3 py-3 font-bold">{t.filesTab.columns.name}</th>
                      <th className="px-3 py-3 font-bold">{t.filesTab.columns.category}</th>
                      <th className="px-3 py-3 font-bold">{t.filesTab.columns.size}</th>
                      <th className="px-3 py-3 font-bold">{t.filesTab.columns.modifiedDate}</th>
                      <th className="px-3 py-3 font-bold">{t.filesTab.columns.nameDate}</th>
                      <th className="px-3 py-3 font-bold">{t.filesTab.columns.status}</th>
                      <th className="px-3 py-3 text-right font-bold">{t.filesTab.columns.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {filteredFiles.map((item) => {
                      const canToggle =
                        item.supported && item.status !== 'oversize' && item.status !== 'empty';
                      return (
                        <tr key={item.id} className="hover:bg-[#F8FAFC]">
                          <td className="px-3 py-2.5 text-center">
                            <input
                              type="checkbox"
                              checked={item.includeInZip}
                              disabled={!canToggle}
                              onChange={() => handleToggleInclude(item.id)}
                              aria-label={t.filesTab.includeAria(item.name)}
                              className="h-4 w-4 rounded border-[#CBD5E1] text-[#3975C6] focus:ring-[#3975C6]/40 disabled:opacity-40"
                            />
                          </td>
                          <td className="max-w-[240px] px-3 py-2.5">
                            <p className="truncate font-semibold text-[#1E334A]" title={item.name}>
                              {item.name}
                            </p>
                            {item.relativePath !== item.name && (
                              <p
                                className="truncate text-[11px] text-[#64748B]"
                                title={item.relativePath}
                              >
                                {item.relativePath}
                              </p>
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            <span
                              className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_BADGE_STYLES[item.category]}`}
                            >
                              {item.ext.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 tabular-nums text-[#334155]">
                            {formatByteSize(item.size)}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums text-[#475569]">
                            {item.modifiedDate ?? '—'}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums text-[#475569]">
                            {item.nameDate ?? '—'}
                          </td>
                          <td className="px-3 py-2.5">
                            <span
                              className={
                                item.status === 'ready' || item.status === 'hashed'
                                  ? 'font-medium text-[#059669]'
                                  : 'font-medium text-[#B45309]'
                              }
                            >
                              {getLocalizedStatusNote(item)}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <div className="inline-flex items-center gap-1">
                              {canToggle && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenPreview(item)}
                                  className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-[11px] font-semibold text-[#334155] hover:border-[#3975C6] hover:text-[#3975C6]"
                                >
                                  <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>{t.filesTab.previewBtn}</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveFile(item.id)}
                                aria-label={t.filesTab.removeAria(item.name)}
                                className="rounded-md p-1.5 text-[#94A3B8] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                              >
                                <X className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredFiles.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-4 py-8 text-center text-[#64748B]">
                          {t.filesTab.noFilterMatch}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Unsupported / Excluded List */}
              {unsupportedFiles.length > 0 && (
                <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#92400E]">
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="break-words">
                      {t.filesTab.excludedTitle(unsupportedFiles.length)}
                    </span>
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-[#78350F]">
                    {unsupportedFiles.slice(0, 15).map((u) => (
                      <li key={u.id} className="truncate">
                        • {u.name} ({formatByteSize(u.size)}) — {getLocalizedStatusNote(u)}
                      </li>
                    ))}
                    {unsupportedFiles.length > 15 && (
                      <li>{t.filesTab.moreItems(unsupportedFiles.length - 15)}</li>
                    )}
                  </ul>
                </div>
              )}

              {/* Lazy On-Demand Preview Panel */}
              {previewTarget && (
                <div className="rounded-2xl border border-[#BFDBFE] bg-white p-5">
                  <div className="flex items-start justify-between gap-3 border-b border-[#F1F5F9] pb-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#3975C6]">
                        {t.filesTab.preview.heading}
                      </p>
                      <h3 className="mt-0.5 break-all text-sm font-bold text-[#1E334A]">
                        {previewTarget.name}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">
                        {t.categoryLabels[previewTarget.category]} ·{' '}
                        {formatByteSize(previewTarget.size)}
                        {previewTarget.modifiedDate
                          ? ` · ${t.filesTab.preview.modifiedPrefix} ${previewTarget.modifiedDate}`
                          : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleClosePreview}
                      aria-label={t.filesTab.preview.closeAria}
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E334A]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-4">
                    {previewLoading && (
                      <div className="flex items-center gap-2 py-8 text-xs text-[#475569]">
                        <Loader2 className="h-4 w-4 animate-spin text-[#3975C6]" aria-hidden="true" />
                        <span>{t.filesTab.preview.loading}</span>
                      </div>
                    )}
                    {previewError && <StudioErrorBanner message={previewError} />}
                    {!previewLoading && !previewError && previewResult?.kind === 'image' && (
                      <div className="flex justify-center rounded-xl bg-[#F8FAFC] p-4">
                        <img
                          src={previewResult.url}
                          alt={previewTarget.name}
                          className="max-h-80 rounded-lg object-contain"
                        />
                      </div>
                    )}
                    {!previewLoading && !previewError && previewResult?.kind === 'pdf' && (
                      <div className="flex flex-col items-center gap-2 rounded-xl bg-[#F8FAFC] p-4">
                        <img
                          src={previewResult.dataUrl}
                          alt={previewTarget.name}
                          className="max-h-80 rounded border border-[#E2E8F0] shadow-xs"
                        />
                        <p className="text-[11px] text-[#64748B]">
                          {t.filesTab.preview.pdfPageNote(previewResult.totalPages)}
                        </p>
                      </div>
                    )}
                    {!previewLoading && !previewError && previewResult?.kind === 'text' && (
                      <div className="space-y-2">
                        <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs leading-relaxed text-[#334155]">
                          {previewResult.text}
                        </pre>
                        <p className="text-[11px] text-[#64748B]">
                          {t.filesTab.preview.encodingLabel} {previewResult.encoding}{' '}
                          {previewResult.truncated ? t.filesTab.preview.truncatedNote : ''}
                        </p>
                      </div>
                    )}
                    {!previewLoading && !previewError && previewResult?.kind === 'table' && (
                      <div className="space-y-2">
                        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
                          <table className="w-full text-left text-xs">
                            <tbody>
                              {previewResult.rows.map((row, rIdx) => (
                                <tr
                                  key={rIdx}
                                  className={
                                    rIdx === 0
                                      ? 'bg-[#F1F5F9] font-bold text-[#1E334A]'
                                      : 'border-t border-[#F1F5F9]'
                                  }
                                >
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className="max-w-[180px] truncate px-3 py-2 text-[#334155]"
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <p className="text-[11px] text-[#64748B]">
                          {t.filesTab.preview.sheetSummary(
                            previewResult.sourceType.toUpperCase(),
                            previewResult.sheetName,
                            previewResult.sheetNames.length,
                            previewResult.encoding
                          )}{' '}
                          {previewResult.truncated ? t.filesTab.preview.tableTruncated : ''}
                        </p>
                      </div>
                    )}
                    {!previewLoading && !previewError && previewResult?.kind === 'none' && (
                      <p className="py-4 text-xs text-[#64748B]">{previewResult.note}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Folder & Rename Rules */}
      {activeTab === 'rules' && (
        <section className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Folder Rule Card */}
            <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <h2 className="text-sm font-bold text-[#1E334A]">{t.rulesTab.folderSectionTitle}</h2>

              <div>
                <label className="block text-xs font-semibold text-[#475569]">
                  {t.rulesTab.rootFolderLabel}
                </label>
                <input
                  type="text"
                  value={rootFolderName}
                  onChange={(e) => setRootFolderName(e.target.value)}
                  placeholder="Infokit-Organized"
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#1E334A] focus:border-[#3975C6] focus:outline-none focus:ring-2 focus:ring-[#3975C6]/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {FOLDER_RULE_ORDER.map((ruleId) => {
                  const rule = t.rulesTab.rules[ruleId];
                  const selected = folderRule === ruleId;
                  return (
                    <button
                      key={ruleId}
                      type="button"
                      onClick={() => setFolderRule(ruleId)}
                      className={`min-w-0 rounded-xl border p-3 text-left transition-colors ${
                        selected
                          ? 'border-[#3975C6] bg-[#EFF6FF]'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1]'
                      }`}
                    >
                      <p
                        className={`break-words text-xs font-bold ${
                          selected ? 'text-[#1D4ED8]' : 'text-[#1E334A]'
                        }`}
                      >
                        {rule.label}
                      </p>
                      <p className="mt-0.5 break-words text-[11px] text-[#64748B]">{rule.desc}</p>
                    </button>
                  );
                })}
              </div>

              {folderRule === 'custom' && (
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  {t.rulesTab.customCategories.map((cat) => (
                    <div key={cat.key}>
                      <label className="block truncate text-[11px] font-semibold text-[#475569]">
                        {cat.label}
                      </label>
                      <input
                        type="text"
                        value={customFolders[cat.key]}
                        onChange={(e) =>
                          setCustomFolders((prev) => ({...prev, [cat.key]: e.target.value}))
                        }
                        className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#1E334A] focus:border-[#3975C6] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#475569]">
                    {t.rulesTab.dateSourceLabel}
                  </label>
                  <select
                    value={dateSource}
                    onChange={(e) => setDateSource(e.target.value as DateSourceMode)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#1E334A] focus:border-[#3975C6] focus:outline-none"
                  >
                    <option value="filename-then-modified">
                      {t.rulesTab.dateSources['filename-then-modified']}
                    </option>
                    <option value="modified">{t.rulesTab.dateSources.modified}</option>
                    <option value="manual">{t.rulesTab.dateSources.manual}</option>
                  </select>
                </div>
                {dateSource === 'manual' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#475569]">
                      {t.rulesTab.manualDateLabel}
                    </label>
                    <input
                      type="date"
                      value={manualDate}
                      onChange={(e) => setManualDate(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#1E334A] focus:border-[#3975C6] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Batch Rename Card */}
            <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#1E334A]">{t.rulesTab.renameSectionTitle}</h2>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                  <input
                    type="checkbox"
                    checked={preserveExtension}
                    onChange={(e) => setPreserveExtension(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#3975C6]"
                  />
                  <span>{t.rulesTab.preserveExtension}</span>
                </label>
              </div>

              <div className="space-y-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569]">
                  <input
                    type="checkbox"
                    checked={useCommonName}
                    onChange={(e) => setUseCommonName(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#3975C6]"
                  />
                  <span className="break-words">{t.rulesTab.useCommonName}</span>
                </label>
                {useCommonName && (
                  <input
                    type="text"
                    value={commonName}
                    onChange={(e) => setCommonName(e.target.value)}
                    placeholder={t.rulesTab.commonNamePlaceholder}
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#1E334A] focus:border-[#3975C6] focus:outline-none"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569]">
                    {t.rulesTab.prefixLabel}
                  </label>
                  <input
                    type="text"
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value)}
                    placeholder={t.rulesTab.prefixPlaceholder}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#1E334A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569]">
                    {t.rulesTab.suffixLabel}
                  </label>
                  <input
                    type="text"
                    value={suffix}
                    onChange={(e) => setSuffix(e.target.value)}
                    placeholder={t.rulesTab.suffixPlaceholder}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#1E334A]"
                  />
                </div>
              </div>

              {!useCommonName && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569]">
                      {t.rulesTab.findLabel}
                    </label>
                    <input
                      type="text"
                      value={findText}
                      onChange={(e) => setFindText(e.target.value)}
                      placeholder={t.rulesTab.findPlaceholder}
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#1E334A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569]">
                      {t.rulesTab.replaceLabel}
                    </label>
                    <input
                      type="text"
                      value={replaceText}
                      onChange={(e) => setReplaceText(e.target.value)}
                      placeholder={t.rulesTab.replacePlaceholder}
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#1E334A]"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569]">
                    {t.rulesTab.dateFormatLabel}
                  </label>
                  <select
                    value={renameDateFormat}
                    onChange={(e) => setRenameDateFormat(e.target.value as RenameDateFormat)}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs text-[#1E334A]"
                  >
                    <option value="none">{t.rulesTab.dateFormatNone}</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    <option value="YYYYMMDD">YYYYMMDD</option>
                    <option value="YYMMDD">YYMMDD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569]">
                    {t.rulesTab.separatorLabel}
                  </label>
                  <input
                    type="text"
                    value={separator}
                    onChange={(e) => setSeparator(e.target.value)}
                    maxLength={3}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#1E334A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569]">
                    {t.rulesTab.collisionLabel}
                  </label>
                  <select
                    value={collisionMode}
                    onChange={(e) => setCollisionMode(e.target.value as CollisionMode)}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs text-[#1E334A]"
                  >
                    <option value="auto-suffix">{t.rulesTab.collisionAuto}</option>
                    <option value="warn">{t.rulesTab.collisionWarn}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569]">
                  <input
                    type="checkbox"
                    checked={useNumbering}
                    onChange={(e) => setUseNumbering(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#3975C6]"
                  />
                  <span>{t.rulesTab.useNumbering}</span>
                </label>
                {useNumbering && (
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#64748B]">
                        {t.rulesTab.startNumberLabel}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={startNumber}
                        onChange={(e) => setStartNumber(Number(e.target.value) || 0)}
                        className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#64748B]">
                        {t.rulesTab.padDigitsLabel}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={6}
                        value={padDigits}
                        onChange={(e) => setPadDigits(Number(e.target.value) || 2)}
                        className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#64748B]">
                        {t.rulesTab.numberPosLabel}
                      </label>
                      <select
                        value={numberPosition}
                        onChange={(e) => setNumberPosition(e.target.value as 'end' | 'start')}
                        className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-xs"
                      >
                        <option value="end">{t.rulesTab.numberPosEnd}</option>
                        <option value="start">{t.rulesTab.numberPosStart}</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {collisionMode === 'warn' && plan.collisionCount > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="break-words">
                {t.rulesTab.collisionWarnBanner(plan.collisionCount)}
              </span>
            </div>
          )}
          {collisionMode === 'auto-suffix' && plan.resolvedCollisionCount > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-xs font-semibold text-[#065F46]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="break-words">
                {t.rulesTab.collisionResolvedBanner(plan.resolvedCollisionCount)}
              </span>
            </div>
          )}

          {/* Live Before -> After Preview */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1E334A]">
                {t.rulesTab.previewHeading(plan.items.length)}
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('duplicates')}
                className="text-xs font-bold text-[#3975C6] hover:underline"
              >
                {t.rulesTab.nextDuplicates}
              </button>
            </div>
            {plan.items.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#64748B]">{t.rulesTab.emptyPreview}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[660px] text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                    <tr>
                      <th className="px-3 py-2.5 font-bold">{t.rulesTab.colOriginal}</th>
                      <th className="px-3 py-2.5 font-bold">{t.rulesTab.colTarget}</th>
                      <th className="px-3 py-2.5 font-bold">{t.rulesTab.colState}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {plan.items.slice(0, 60).map((item) => (
                      <tr key={item.id} className={!item.includeInZip ? 'opacity-55' : ''}>
                        <td
                          className="max-w-[220px] truncate px-3 py-2 text-[#475569]"
                          title={item.originalName}
                        >
                          {item.originalName}
                        </td>
                        <td
                          className="max-w-[380px] truncate px-3 py-2 font-mono text-[11px] text-[#1E334A]"
                          title={item.fullZipPath}
                        >
                          {item.fullZipPath}
                        </td>
                        <td className="px-3 py-2">
                          {item.collisionResolved ? (
                            <span className="font-semibold text-[#059669]">
                              {t.rulesTab.stateResolved}
                            </span>
                          ) : item.hasCollision ? (
                            <span className="font-semibold text-[#DC2626]">
                              {t.rulesTab.stateCollision}
                            </span>
                          ) : item.includeInZip ? (
                            <span className="text-[#3975C6]">{t.rulesTab.stateIncluded}</span>
                          ) : (
                            <span className="text-[#94A3B8]">{t.rulesTab.stateExcluded}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {plan.items.length > 60 && (
                  <p className="mt-2 text-[11px] text-[#64748B]">
                    {t.rulesTab.previewLimitNote(plan.items.length)}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: SHA-256 Duplicate Detection */}
      {activeTab === 'duplicates' && (
        <section className="space-y-4">
          <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#1E334A]">{t.duplicatesTab.title}</h2>
                <p className="mt-1 break-words text-xs leading-relaxed text-[#64748B]">
                  {t.duplicatesTab.description}
                </p>
              </div>
              <button
                type="button"
                disabled={scanningHash || files.length === 0}
                onClick={handleRunHashScan}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#1E334A] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0F172A] disabled:opacity-50"
              >
                <CopyCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{hasRunHashScan ? t.duplicatesTab.rescanBtn : t.duplicatesTab.scanBtn}</span>
              </button>
            </div>

            {scanningHash && (
              <StudioProgressBar
                current={hashProgress.current}
                total={hashProgress.total}
                label={t.duplicatesTab.scanningLabel}
                onCancel={() => scanAbortRef.current?.abort()}
              />
            )}

            <div className="break-words rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs text-[#92400E]">
              {t.duplicatesTab.noAutoDeleteNotice}
            </div>
          </div>

          {hasRunHashScan && duplicateSummary.groups.length === 0 && (
            <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-6 text-center">
              <CheckCircle2 className="mx-auto h-6 w-6 text-[#059669]" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold text-[#065F46]">
                {t.duplicatesTab.noneFoundTitle}
              </p>
              <p className="mt-1 text-xs text-[#047857]">{t.duplicatesTab.noneFoundDesc}</p>
            </div>
          )}

          {duplicateSummary.groups.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
                <p className="break-words text-xs font-semibold text-[#1E334A]">
                  {t.duplicatesTab.summaryLine(
                    duplicateSummary.groups.length,
                    duplicateSummary.extraDuplicateCount,
                    formatByteSize(duplicateSummary.extraDuplicateBytes)
                  )}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleKeepFirstPerDuplicateGroup}
                    className="min-h-[36px] rounded-lg border border-[#3975C6] bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                  >
                    {t.duplicatesTab.keepFirstBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleIncludeAllDuplicates}
                    className="min-h-[36px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
                  >
                    {t.duplicatesTab.includeAllBtn}
                  </button>
                </div>
              </div>

              {duplicateSummary.groups.map((group, idx) => (
                <div
                  key={group.hash}
                  className="space-y-2.5 rounded-2xl border border-[#E2E8F0] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#EBF3FE] px-2 py-0.5 text-[11px] font-bold text-[#1D4ED8]">
                        {t.duplicatesTab.groupLabel(idx + 1)}
                      </span>
                      <span className="font-mono text-[11px] text-[#64748B]">
                        SHA-256: {group.hash.slice(0, 16)}…
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#475569]">
                      {t.duplicatesTab.groupMeta(
                        formatByteSize(group.size),
                        group.count,
                        formatByteSize(group.extraBytes)
                      )}
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {group.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-lg bg-[#F8FAFC] px-3 py-2 text-xs"
                      >
                        <label className="flex min-w-0 cursor-pointer items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={item.includeInZip}
                            onChange={() => handleToggleInclude(item.id)}
                            className="h-4 w-4 shrink-0 rounded border-[#CBD5E1] text-[#3975C6]"
                          />
                          <span
                            className="truncate font-medium text-[#1E334A]"
                            title={item.relativePath}
                          >
                            {item.relativePath}
                          </span>
                        </label>
                        <span className="shrink-0 text-[11px] font-semibold text-[#64748B]">
                          {item.includeInZip
                            ? t.duplicatesTab.includedLabel
                            : t.duplicatesTab.excludedLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: Virtual Folder Preview & ZIP Download */}
      {activeTab === 'zip' && (
        <section className="space-y-5">
          <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center gap-2">
              <FolderTree className="h-5 w-5 text-[#3975C6]" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[#1E334A]">{t.zipTab.treeTitle}</h2>
            </div>

            {plan.folderTree.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#64748B]">{t.zipTab.emptyTree}</p>
            ) : (
              <div className="space-y-2">
                {plan.folderTree.map((node) => {
                  const isOpen = expandedFolders[node.folder] ?? true;
                  return (
                    <div
                      key={node.folder}
                      className="overflow-hidden rounded-xl border border-[#E2E8F0]"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedFolders((prev) => ({...prev, [node.folder]: !isOpen}))
                        }
                        className="flex min-h-[40px] w-full items-center justify-between gap-2 bg-[#F8FAFC] px-4 py-2.5 text-left text-xs font-bold text-[#1E334A] hover:bg-[#F1F5F9]"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {isOpen ? (
                            <ChevronDown
                              className="h-4 w-4 shrink-0 text-[#64748B]"
                              aria-hidden="true"
                            />
                          ) : (
                            <ChevronRight
                              className="h-4 w-4 shrink-0 text-[#64748B]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate font-mono">{node.folder}/</span>
                        </span>
                        <span className="shrink-0 text-[11px] font-medium text-[#64748B]">
                          {node.count}
                          {t.errors.itemCountUnit} · {formatByteSize(node.totalBytes)}
                        </span>
                      </button>
                      {isOpen && (
                        <ul className="divide-y divide-[#F1F5F9] bg-white">
                          {node.files.map((f) => (
                            <li
                              key={f.id}
                              className="flex items-center justify-between gap-3 px-4 py-2 text-xs"
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                {f.category === 'image' ? (
                                  <ImageIcon
                                    className="h-3.5 w-3.5 shrink-0 text-[#0D9488]"
                                    aria-hidden="true"
                                  />
                                ) : f.category === 'csv' || f.category === 'excel' ? (
                                  <FileSpreadsheet
                                    className="h-3.5 w-3.5 shrink-0 text-[#15803D]"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <FileText
                                    className="h-3.5 w-3.5 shrink-0 text-[#3975C6]"
                                    aria-hidden="true"
                                  />
                                )}
                                <span
                                  className="truncate font-mono text-[11px] text-[#334155]"
                                  title={f.renamedName}
                                >
                                  {f.renamedName}
                                </span>
                              </span>
                              <span className="shrink-0 tabular-nums text-[11px] text-[#64748B]">
                                {formatByteSize(f.size)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ZIP Generation Box */}
          <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <h3 className="text-sm font-bold text-[#1E334A]">{t.zipTab.downloadTitle}</h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#475569]">
                  {t.zipTab.zipNameLabel}
                </label>
                <div className="mt-1.5 flex items-center rounded-lg border border-[#CBD5E1] bg-white focus-within:border-[#3975C6]">
                  <input
                    type="text"
                    value={zipBaseName}
                    onChange={(e) => setZipBaseName(e.target.value)}
                    className="w-full rounded-l-lg px-3 py-2 text-sm text-[#1E334A] focus:outline-none"
                  />
                  <span className="pr-3 text-xs font-semibold text-[#64748B]">.zip</span>
                </div>
              </div>
              <div className="flex flex-col justify-end">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569]">
                  <input
                    type="checkbox"
                    checked={includeReportTxt}
                    onChange={(e) => setIncludeReportTxt(e.target.checked)}
                    className="h-4 w-4 shrink-0 rounded border-[#CBD5E1] text-[#3975C6]"
                  />
                  <span className="break-words">{t.zipTab.includeReportLabel}</span>
                </label>
              </div>
            </div>

            <p className="break-words rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs leading-relaxed text-[#475569]">
              {t.zipTab.storeModeNote}
            </p>

            {isAboveSoftWarning && (
              <div className="flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="break-words">
                  {t.zipTab.softWarning150Mb(
                    formatByteSize(plan.includedBytes),
                    formatByteSize(ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES)
                  )}
                </span>
              </div>
            )}

            {plan.includedBytes > ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES && (
              <div className="flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="break-words">
                  {t.zipTab.limitExceededError(
                    formatByteSize(plan.includedBytes),
                    formatByteSize(ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES)
                  )}
                </span>
              </div>
            )}

            {buildingZip && (
              <StudioProgressBar
                current={zipProgress.current}
                total={zipProgress.total}
                label={zipProgress.phase || t.zipTab.buildingLabel}
                onCancel={() => zipAbortRef.current?.abort()}
              />
            )}

            {zipResult ? (
              <StudioDownloadCard
                title={t.zipTab.readyTitle}
                summary={t.zipTab.readySummary(
                  zipResult.zipFileName,
                  zipResult.entryCount,
                  formatByteSize(zipResult.totalBytes),
                  formatByteSize(zipResult.blob.size)
                )}
                downloadLabel={t.zipTab.downloadBtn}
                onDownload={() => downloadBlobSafe(zipResult.blob, zipResult.zipFileName)}
                onReset={() => setZipResult(null)}
              />
            ) : (
              <button
                type="button"
                disabled={
                  buildingZip ||
                  plan.includedCount === 0 ||
                  plan.includedBytes > ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES
                }
                onClick={handleBuildZip}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E334A] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0F172A] disabled:opacity-50"
              >
                <Archive className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="break-words">{t.zipTab.buildBtn(plan.includedCount)}</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* TAB 5: Organization Report */}
      {activeTab === 'report' && (
        <section className="space-y-4">
          <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#1E334A]">{t.reportTab.title}</h2>
                <p className="mt-1 break-words text-xs text-[#64748B]">{t.reportTab.description}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={files.length === 0}
                  onClick={handleDownloadReportTxt}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1E334A] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F172A] disabled:opacity-50"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.reportTab.downloadTxt}</span>
                </button>
                <button
                  type="button"
                  disabled={files.length === 0}
                  onClick={handleDownloadReportCsv}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#3975C6] bg-white px-4 py-2 text-xs font-bold text-[#3975C6] hover:bg-[#EFF6FF] disabled:opacity-50"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.reportTab.downloadCsv}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs text-[#334155]">
                <p className="font-bold text-[#1E334A]">{t.reportTab.summaryTitle}</p>
                <p>{t.reportTab.statTotal(stats.totalFiles)}</p>
                <p>{t.reportTab.statSupported(stats.supportedFiles)}</p>
                <p>{t.reportTab.statExcluded(stats.errorOrUnsupportedFiles)}</p>
                <p>{t.reportTab.statTotalBytes(formatByteSize(stats.totalBytes))}</p>
                <p>
                  {t.reportTab.statIncluded(
                    stats.includedFiles,
                    formatByteSize(stats.includedBytes)
                  )}
                </p>
                <p>
                  {stats.hasRunHashScan
                    ? t.reportTab.statDupDone(
                        stats.duplicateGroups,
                        stats.duplicateExtraCount,
                        formatByteSize(stats.duplicateExtraBytes)
                      )
                    : t.reportTab.statDupPending}
                </p>
              </div>
              <div className="space-y-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs text-[#334155]">
                <p className="font-bold text-[#1E334A]">{t.reportTab.categoryBreakdownTitle}</p>
                {Object.entries(stats.categoryCounts).map(([cat, count]) =>
                  count > 0 ? (
                    <p key={cat}>
                      {t.categoryLabels[cat as OrganizerFileCategory]}: {count}
                      {t.errors.itemCountUnit}
                    </p>
                  ) : null
                )}
                {files.length === 0 && <p className="text-[#64748B]">{t.reportTab.noFiles}</p>}
              </div>
            </div>
          </div>

          {plan.folderTree.length > 0 && (
            <div className="space-y-2 rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <h3 className="text-sm font-bold text-[#1E334A]">{t.reportTab.folderTreeTitle}</h3>
              <ul className="space-y-1 font-mono text-xs text-[#334155]">
                {plan.folderTree.map((node) => (
                  <li key={node.folder} className="break-all">
                    {node.folder}/ ({node.count}
                    {t.errors.itemCountUnit} · {formatByteSize(node.totalBytes)})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
