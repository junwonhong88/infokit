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
import {
  CATEGORY_LABELS,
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

const FOLDER_RULES: Array<{id: FolderRuleMode; label: string; desc: string}> = [
  {id: 'by-type', label: '파일 형식별', desc: 'Documents / Images / Spreadsheets / Text'},
  {id: 'by-year', label: '연도별 + 형식별', desc: 'YYYY / Documents 등'},
  {id: 'by-year-month', label: '연·월별 + 형식별', desc: 'YYYY / MM / Images 등'},
  {id: 'custom', label: '사용자 정의 폴더', desc: '분류별 폴더명 직접 지정'},
];

const CUSTOM_CATEGORIES: Array<{key: Exclude<OrganizerFileCategory, 'unsupported'>; label: string}> = [
  {key: 'pdf', label: 'PDF 문서'},
  {key: 'image', label: '이미지 및 사진'},
  {key: 'text', label: '텍스트 (TXT)'},
  {key: 'csv', label: 'CSV 데이터'},
  {key: 'excel', label: 'Excel (XLSX)'},
  {key: 'other', label: '기타 지원 파일'},
];

let nextItemSeq = 1;

function createItemId(): string {
  nextItemSeq += 1;
  return `org-${Date.now().toString(36)}-${nextItemSeq}`;
}

export function UnifiedFileOrganizerTool() {
  const blobUrls = useBlobUrls();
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
  const [commonName, setCommonName] = useState('정리파일');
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

  useEffect(() => {
    setFolderSupported(isFolderUploadSupported());
    return () => {
      scanAbortRef.current?.abort();
      zipAbortRef.current?.abort();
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
      if (fileFilter === 'supported') return item.supported && item.status !== 'oversize' && item.status !== 'empty';
      if (fileFilter === 'pdf') return item.category === 'pdf';
      if (fileFilter === 'image') return item.category === 'image';
      if (fileFilter === 'data') {
        return item.category === 'text' || item.category === 'csv' || item.category === 'excel';
      }
      if (fileFilter === 'unsupported') {
        return !item.supported || item.status === 'oversize' || item.status === 'empty' || item.status === 'error';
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

  const handleAddFiles = (incoming: File[]) => {
    setErrorMsg(null);
    setZipResult(null);
    if (incoming.length === 0) return;

    const remaining = ORGANIZER_LIMITS.MAX_FILES - files.length;
    if (remaining <= 0) {
      setErrorMsg(
        `최대 ${ORGANIZER_LIMITS.MAX_FILES}개 파일까지 등록할 수 있습니다. 기존 목록을 정리한 뒤 추가해 주세요.`
      );
      return;
    }

    const slice = incoming.slice(0, remaining);
    if (incoming.length > remaining) {
      setErrorMsg(
        `브라우저 안정성을 위해 최대 ${ORGANIZER_LIMITS.MAX_FILES}개까지만 등록되어 초과 ${incoming.length - remaining}개 파일은 제외되었습니다.`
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
      setPreviewTargetId(null);
      setPreviewResult(null);
      setPreviewError(null);
    }
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClearAll = () => {
    scanAbortRef.current?.abort();
    zipAbortRef.current?.abort();
    blobUrls.revokeAll();
    setFiles([]);
    setPreviewTargetId(null);
    setPreviewResult(null);
    setPreviewError(null);
    setHasRunHashScan(false);
    setZipResult(null);
    setErrorMsg(null);
  };

  const handleOpenPreview = async (item: OrganizerFileMeta) => {
    setPreviewTargetId(item.id);
    setPreviewError(null);
    setPreviewResult(null);
    setPreviewLoading(true);
    try {
      const result = await buildOrganizerPreview(item, blobUrls.create);
      setPreviewResult(result);
    } catch {
      setPreviewError('파일 미리보기를 생성하지 못했습니다. 파일이 손상되었거나 형식이 올바르지 않을 수 있습니다.');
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
      setErrorMsg('해시를 계산할 지원 파일이 없습니다.');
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
            return {...item, sha256: hit.sha256, status: 'hashed', statusNote: 'SHA-256 검사 완료'};
          }
          return {...item, statusNote: hit.error ?? item.statusNote};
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
    zipAbortRef.current?.abort();
    const controller = new AbortController();
    zipAbortRef.current = controller;

    setBuildingZip(true);
    setZipProgress({current: 0, total: Math.max(1, plan.includedCount), phase: '준비 중'});
    try {
      const reportText = includeReportTxt ? buildOrganizerReportTxt(plan, stats) : undefined;
      const built = await buildOrganizerZip(
        files,
        plan,
        {zipBaseName, includeReportTxt, reportText},
        (current, total, phase) => setZipProgress({current, total, phase}),
        controller.signal
      );
      setZipResult(built);
    } catch (err) {
      if (err instanceof Error && err.message !== '취소되었습니다.') {
        setErrorMsg(err.message);
      }
    } finally {
      setBuildingZip(false);
    }
  };

  const handleDownloadReportTxt = () => {
    const txt = buildOrganizerReportTxt(plan, stats);
    const blob = new Blob([txt], {type: 'text/plain;charset=utf-8'});
    downloadBlobSafe(blob, `${zipBaseName.trim() || 'Infokit-Organized'}-Report.txt`);
  };

  const handleDownloadReportCsv = () => {
    const csv = buildOrganizerReportCsv(plan, stats);
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8'});
    downloadBlobSafe(blob, `${zipBaseName.trim() || 'Infokit-Organized'}-Report.csv`);
  };

  const tabs: Array<{id: OrganizerTabId; label: string; badge?: string}> = [
    {id: 'files', label: '1. 등록·분석', badge: files.length > 0 ? String(files.length) : undefined},
    {id: 'rules', label: '2. 분류·이름 규칙'},
    {
      id: 'duplicates',
      label: '3. 중복 검사',
      badge: hasRunHashScan && duplicateSummary.groups.length > 0 ? String(duplicateSummary.groups.length) : undefined,
    },
    {
      id: 'zip',
      label: '4. 폴더·ZIP',
      badge: plan.includedCount > 0 ? String(plan.includedCount) : undefined,
    },
    {id: 'report', label: '5. 정리 보고서'},
  ];

  const folderInputExtraProps = {
    webkitdirectory: '',
    directory: '',
  } as Record<string, string>;

  return (
    <div className="space-y-6">
      <StudioPrivacyNotice text="모든 파일 분류, 미리보기, SHA-256 중복 검사, ZIP 생성은 외부 서버 업로드 없이 브라우저 메모리에서만 실행됩니다. 파일명과 내용도 분석 도구로 전송되지 않습니다." />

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
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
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
        <p className="text-base font-bold text-[#1E334A]">
          PDF, 이미지(JPG·PNG·WebP), TXT, CSV, XLSX 파일을 끌어다 놓으세요
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
          최대 {ORGANIZER_LIMITS.MAX_FILES}개 · 파일당 최대 {formatByteSize(ORGANIZER_LIMITS.MAX_SINGLE_FILE_BYTES)} · ZIP 합계 최대 {formatByteSize(ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES)} (원본 파일은 절대 변경되지 않습니다)
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3975C6] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#2C62AD]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            여러 파일 선택
          </button>
          {folderSupported ? (
            <button
              type="button"
              onClick={() => folderInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#3975C6] bg-white px-4 py-2.5 text-xs font-bold text-[#3975C6] transition-colors hover:bg-[#EFF6FF]"
            >
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
              폴더 통째로 선택
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[11px] text-[#64748B]">
              이 브라우저는 폴더 선택 대신 다중 파일 선택을 사용합니다
            </span>
          )}
          {files.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#64748B] transition-colors hover:border-[#FCA5A5] hover:text-[#DC2626]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              전체 비우기
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Bar */}
      {files.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
            <p className="text-[11px] font-medium text-[#64748B]">전체 등록</p>
            <p className="mt-0.5 text-lg font-extrabold text-[#1E334A]">{stats.totalFiles}개</p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
            <p className="text-[11px] font-medium text-[#64748B]">지원 가능</p>
            <p className="mt-0.5 text-lg font-extrabold text-[#059669]">{stats.supportedFiles}개</p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
            <p className="text-[11px] font-medium text-[#64748B]">제외·미지원</p>
            <p className="mt-0.5 text-lg font-extrabold text-[#B45309]">{stats.errorOrUnsupportedFiles}개</p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
            <p className="text-[11px] font-medium text-[#64748B]">ZIP 포함 예정</p>
            <p className="mt-0.5 text-lg font-extrabold text-[#3975C6]">
              {stats.includedFiles}개
            </p>
          </div>
          <div className="col-span-2 rounded-xl border border-[#E2E8F0] bg-white p-3.5 sm:col-span-1">
            <p className="text-[11px] font-medium text-[#64748B]">포함 총 용량</p>
            <p className="mt-0.5 text-lg font-extrabold text-[#1E334A]">
              {formatByteSize(stats.includedBytes)}
            </p>
          </div>
        </div>
      )}

      {/* Step Tabs */}
      <div
        role="tablist"
        aria-label="통합 파일 정리 작업 단계"
        className="flex flex-wrap gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1.5"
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
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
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
            <span>
              브라우저 보안 정책상 파일의 실제 <strong>생성일</strong>은 제공되지 않습니다. 본 작업실은 브라우저가 제공하는 <strong>수정일</strong>과 파일명에서 추출된 날짜(예: 2026-05-12, 20260512)만 정직하게 표시합니다.
            </span>
          </div>

          {files.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
              <p className="text-sm font-bold text-[#1E334A]">아직 등록된 파일이 없습니다.</p>
              <p className="mt-1.5 text-xs text-[#64748B]">
                위 영역에서 PDF, 사진, TXT, CSV, XLSX 파일을 선택하면 자동으로 분류하고 이름·폴더 규칙을 적용할 수 있습니다.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <ListFilter className="mr-1 h-4 w-4 text-[#64748B]" aria-hidden="true" />
                  {(
                    [
                      ['all', '전체'],
                      ['supported', '지원 가능'],
                      ['pdf', 'PDF'],
                      ['image', '이미지'],
                      ['data', 'TXT·CSV·XLSX'],
                      ['unsupported', '제외·미지원'],
                    ] as Array<[FileListFilter, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setFileFilter(id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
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
                  다음: 분류·이름 규칙 →
                </button>
              </div>

              {/* Main File Table */}
              <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                    <tr>
                      <th className="w-10 px-3 py-3 text-center">포함</th>
                      <th className="px-3 py-3 font-bold">파일명</th>
                      <th className="px-3 py-3 font-bold">분류</th>
                      <th className="px-3 py-3 font-bold">크기</th>
                      <th className="px-3 py-3 font-bold">수정일</th>
                      <th className="px-3 py-3 font-bold">파일명 날짜</th>
                      <th className="px-3 py-3 font-bold">상태</th>
                      <th className="px-3 py-3 text-right font-bold">작업</th>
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
                              aria-label={`${item.name} ZIP 포함 여부`}
                              className="h-4 w-4 rounded border-[#CBD5E1] text-[#3975C6] focus:ring-[#3975C6]/40 disabled:opacity-40"
                            />
                          </td>
                          <td className="max-w-[260px] px-3 py-2.5">
                            <p className="truncate font-semibold text-[#1E334A]" title={item.name}>
                              {item.name}
                            </p>
                            {item.relativePath !== item.name && (
                              <p className="truncate text-[11px] text-[#64748B]" title={item.relativePath}>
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
                                  ? 'text-[#059669] font-medium'
                                  : 'text-[#B45309] font-medium'
                              }
                            >
                              {item.statusNote}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <div className="inline-flex items-center gap-1">
                              {canToggle && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenPreview(item)}
                                  className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-[11px] font-semibold text-[#334155] hover:border-[#3975C6] hover:text-[#3975C6]"
                                >
                                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                  미리보기
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveFile(item.id)}
                                aria-label={`${item.name} 목록에서 제거`}
                                className="rounded-md p-1 text-[#94A3B8] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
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
                          선택한 필터에 해당하는 파일이 없습니다.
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
                    <span>제외·미지원 파일 ({unsupportedFiles.length}개) — ZIP에서 자동 제외됩니다</span>
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-[#78350F]">
                    {unsupportedFiles.slice(0, 15).map((u) => (
                      <li key={u.id} className="truncate">
                        • {u.name} ({formatByteSize(u.size)}) — {u.statusNote}
                      </li>
                    ))}
                    {unsupportedFiles.length > 15 && (
                      <li>… 외 {unsupportedFiles.length - 15}개</li>
                    )}
                  </ul>
                </div>
              )}

              {/* Lazy On-Demand Preview Panel */}
              {previewTarget && (
                <div className="rounded-2xl border border-[#BFDBFE] bg-white p-5">
                  <div className="flex items-start justify-between gap-3 border-b border-[#F1F5F9] pb-3">
                    <div>
                      <p className="text-xs font-semibold text-[#3975C6]">파일 미리보기 (로컬 읽기)</p>
                      <h3 className="mt-0.5 text-sm font-bold text-[#1E334A]">{previewTarget.name}</h3>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">
                        {CATEGORY_LABELS[previewTarget.category]} · {formatByteSize(previewTarget.size)}
                        {previewTarget.modifiedDate ? ` · 수정일 ${previewTarget.modifiedDate}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewTargetId(null);
                        setPreviewResult(null);
                        setPreviewError(null);
                      }}
                      aria-label="미리보기 닫기"
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E334A]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-4">
                    {previewLoading && (
                      <div className="flex items-center gap-2 py-8 text-xs text-[#475569]">
                        <Loader2 className="h-4 w-4 animate-spin text-[#3975C6]" aria-hidden="true" />
                        브라우저에서 미리보기를 준비하는 중입니다…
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
                          alt={`${previewTarget.name} 첫 페이지`}
                          className="max-h-80 rounded border border-[#E2E8F0] shadow-xs"
                        />
                        <p className="text-[11px] text-[#64748B]">
                          PDF 1페이지 미리보기 · 전체 {previewResult.totalPages}페이지
                        </p>
                      </div>
                    )}
                    {!previewLoading && !previewError && previewResult?.kind === 'text' && (
                      <div className="space-y-2">
                        <pre className="max-h-72 overflow-auto rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs leading-relaxed text-[#334155] whitespace-pre-wrap">
                          {previewResult.text}
                        </pre>
                        <p className="text-[11px] text-[#64748B]">
                          감지 인코딩: {previewResult.encoding}
                          {previewResult.truncated ? ' · 파일 일부(앞부분)만 표시됩니다.' : ''}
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
                                  className={rIdx === 0 ? 'bg-[#F1F5F9] font-bold text-[#1E334A]' : 'border-t border-[#F1F5F9]'}
                                >
                                  {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="max-w-[180px] truncate px-3 py-2 text-[#334155]">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <p className="text-[11px] text-[#64748B]">
                          {previewResult.sourceType.toUpperCase()} 시트 “{previewResult.sheetName}” (전체 {previewResult.sheetNames.length}개 시트 · 감지 인코딩 {previewResult.encoding})
                          {previewResult.truncated ? ' · 앞부분 행/열만 미리 표시됩니다.' : ''}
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
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
              <h2 className="text-sm font-bold text-[#1E334A]">가상 폴더 분류 규칙</h2>

              <div>
                <label className="block text-xs font-semibold text-[#475569]">
                  최상위 루트 폴더명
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
                {FOLDER_RULES.map((rule) => {
                  const selected = folderRule === rule.id;
                  return (
                    <button
                      key={rule.id}
                      type="button"
                      onClick={() => setFolderRule(rule.id)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        selected
                          ? 'border-[#3975C6] bg-[#EFF6FF]'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1]'
                      }`}
                    >
                      <p className={`text-xs font-bold ${selected ? 'text-[#1D4ED8]' : 'text-[#1E334A]'}`}>
                        {rule.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">{rule.desc}</p>
                    </button>
                  );
                })}
              </div>

              {folderRule === 'custom' && (
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  {CUSTOM_CATEGORIES.map((cat) => (
                    <div key={cat.key}>
                      <label className="block text-[11px] font-semibold text-[#475569]">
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
                  <label className="block text-xs font-semibold text-[#475569]">날짜 기준</label>
                  <select
                    value={dateSource}
                    onChange={(e) => setDateSource(e.target.value as DateSourceMode)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#1E334A] focus:border-[#3975C6] focus:outline-none"
                  >
                    <option value="filename-then-modified">파일명 날짜 우선 → 수정일</option>
                    <option value="modified">브라우저 수정일 기준</option>
                    <option value="manual">직접 날짜 지정</option>
                  </select>
                </div>
                {dateSource === 'manual' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#475569]">지정 날짜</label>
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
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#1E334A]">일괄 파일명 변경 규칙</h2>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                  <input
                    type="checkbox"
                    checked={preserveExtension}
                    onChange={(e) => setPreserveExtension(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#3975C6]"
                  />
                  확장자 보존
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
                  공통 이름 사용 (원본 이름 대신 지정 이름으로 통일)
                </label>
                {useCommonName && (
                  <input
                    type="text"
                    value={commonName}
                    onChange={(e) => setCommonName(e.target.value)}
                    placeholder="예: 월말정산"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#1E334A] focus:border-[#3975C6] focus:outline-none"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569]">접두어</label>
                  <input
                    type="text"
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value)}
                    placeholder="예: project"
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#1E334A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569]">접미어</label>
                  <input
                    type="text"
                    value={suffix}
                    onChange={(e) => setSuffix(e.target.value)}
                    placeholder="예: final"
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#1E334A]"
                  />
                </div>
              </div>

              {!useCommonName && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569]">찾을 문자</label>
                    <input
                      type="text"
                      value={findText}
                      onChange={(e) => setFindText(e.target.value)}
                      placeholder="예: IMG_"
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#1E334A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569]">바꿀 문자</label>
                    <input
                      type="text"
                      value={replaceText}
                      onChange={(e) => setReplaceText(e.target.value)}
                      placeholder="예: 현장_"
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#1E334A]"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569]">날짜 삽입</label>
                  <select
                    value={renameDateFormat}
                    onChange={(e) => setRenameDateFormat(e.target.value as RenameDateFormat)}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs text-[#1E334A]"
                  >
                    <option value="none">사용 안 함</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    <option value="YYYYMMDD">YYYYMMDD</option>
                    <option value="YYMMDD">YYMMDD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569]">구분자</label>
                  <input
                    type="text"
                    value={separator}
                    onChange={(e) => setSeparator(e.target.value)}
                    maxLength={3}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#1E334A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569]">중복 이름 처리</label>
                  <select
                    value={collisionMode}
                    onChange={(e) => setCollisionMode(e.target.value as CollisionMode)}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs text-[#1E334A]"
                  >
                    <option value="auto-suffix">자동 _2 번호 부여</option>
                    <option value="warn">경고만 표시</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2.5">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569]">
                  <input
                    type="checkbox"
                    checked={useNumbering}
                    onChange={(e) => setUseNumbering(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#3975C6]"
                  />
                  자동 순번 추가
                </label>
                {useNumbering && (
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#64748B]">시작 번호</label>
                      <input
                        type="number"
                        min={0}
                        value={startNumber}
                        onChange={(e) => setStartNumber(Number(e.target.value) || 0)}
                        className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#64748B]">자릿수</label>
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
                      <label className="block text-[11px] text-[#64748B]">위치</label>
                      <select
                        value={numberPosition}
                        onChange={(e) => setNumberPosition(e.target.value as 'end' | 'start')}
                        className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-xs"
                      >
                        <option value="end">이름 뒤</option>
                        <option value="start">이름 앞</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Collision Notice */}
          {collisionMode === 'warn' && plan.collisionCount > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              동일한 폴더 내에 중복되는 파일명이 {plan.collisionCount}건 있습니다. 규칙을 조정하거나 “자동 _2 번호 부여”를 선택하세요.
            </div>
          )}
          {collisionMode === 'auto-suffix' && plan.resolvedCollisionCount > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-xs font-semibold text-[#065F46]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              이름 충돌 {plan.resolvedCollisionCount}건을 자동으로 `_2`, `_3` 번호로 안전하게 구분했습니다.
            </div>
          )}

          {/* Live Before -> After Preview */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1E334A]">
                변경 전 → 변경 후 실시간 미리보기 ({plan.items.length}개)
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('duplicates')}
                className="text-xs font-bold text-[#3975C6] hover:underline"
              >
                다음: SHA-256 중복 검사 →
              </button>
            </div>
            {plan.items.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#64748B]">
                파일을 등록하면 분류 경로와 변경될 파일명이 실시간으로 표시됩니다.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                    <tr>
                      <th className="px-3 py-2.5 font-bold">원본 파일명</th>
                      <th className="px-3 py-2.5 font-bold">배치될 가상 경로 및 변경 파일명</th>
                      <th className="px-3 py-2.5 font-bold">상태</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {plan.items.slice(0, 60).map((item) => (
                      <tr key={item.id} className={!item.includeInZip ? 'opacity-55' : ''}>
                        <td className="max-w-[220px] truncate px-3 py-2 text-[#475569]" title={item.originalName}>
                          {item.originalName}
                        </td>
                        <td className="max-w-[380px] truncate px-3 py-2 font-mono text-[11px] text-[#1E334A]" title={item.fullZipPath}>
                          {item.fullZipPath}
                        </td>
                        <td className="px-3 py-2">
                          {item.collisionResolved ? (
                            <span className="text-[#059669] font-semibold">충돌 자동 해결</span>
                          ) : item.hasCollision ? (
                            <span className="text-[#DC2626] font-semibold">이름 충돌</span>
                          ) : item.includeInZip ? (
                            <span className="text-[#3975C6]">ZIP 포함</span>
                          ) : (
                            <span className="text-[#94A3B8]">제외</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {plan.items.length > 60 && (
                  <p className="mt-2 text-[11px] text-[#64748B]">
                    화면 성능을 위해 앞 60개만 표시합니다 (전체 {plan.items.length}개는 ZIP 및 보고서에 반영됩니다).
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
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#1E334A]">
                  SHA-256 내용 기반 완전 중복 검사
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                  파일명이나 크기만 같다는 이유로 중복 처리하지 않습니다. PDF·이미지·TXT·CSV·XLSX 모든 지원 파일의 실제 내용을 Web Crypto SHA-256으로 대조해 100% 동일한 파일만 묶어 보여줍니다.
                </p>
              </div>
              <button
                type="button"
                disabled={scanningHash || files.length === 0}
                onClick={handleRunHashScan}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#1E334A] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0F172A] disabled:opacity-50"
              >
                <CopyCheck className="h-4 w-4" aria-hidden="true" />
                {hasRunHashScan ? '다시 스캔하기' : '중복 파일 스캔 시작'}
              </button>
            </div>

            {scanningHash && (
              <StudioProgressBar
                current={hashProgress.current}
                total={hashProgress.total}
                label="SHA-256 해시 계산 중"
                onCancel={() => scanAbortRef.current?.abort()}
              />
            )}

            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs text-[#92400E]">
              본 도구는 어떤 파일도 자동으로 삭제하지 않습니다. 중복 그룹을 확인한 뒤 ZIP에 포함할 파일만 직접 체크하거나 해제하세요.
            </div>
          </div>

          {hasRunHashScan && duplicateSummary.groups.length === 0 && (
            <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-6 text-center">
              <CheckCircle2 className="mx-auto h-6 w-6 text-[#059669]" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold text-[#065F46]">
                SHA-256 기준으로 완전히 동일한 중복 파일이 발견되지 않았습니다.
              </p>
              <p className="mt-1 text-xs text-[#047857]">
                다음 단계에서 가상 폴더 구조를 확인하고 ZIP으로 내려받을 수 있습니다.
              </p>
            </div>
          )}

          {duplicateSummary.groups.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
                <p className="text-xs font-semibold text-[#1E334A]">
                  발견된 완전 중복 그룹: <strong>{duplicateSummary.groups.length}그룹</strong> · 추가 중복 <strong>{duplicateSummary.extraDuplicateCount}개</strong> ({formatByteSize(duplicateSummary.extraDuplicateBytes)})
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleKeepFirstPerDuplicateGroup}
                    className="rounded-lg border border-[#3975C6] bg-[#EFF6FF] px-3 py-1.5 text-xs font-bold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                  >
                    그룹별 첫 파일만 ZIP 포함
                  </button>
                  <button
                    type="button"
                    onClick={handleIncludeAllDuplicates}
                    className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
                  >
                    모두 다시 포함
                  </button>
                </div>
              </div>

              {duplicateSummary.groups.map((group, idx) => (
                <div key={group.hash} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#EBF3FE] px-2 py-0.5 text-[11px] font-bold text-[#1D4ED8]">
                        그룹 {idx + 1}
                      </span>
                      <span className="font-mono text-[11px] text-[#64748B]">
                        SHA-256: {group.hash.slice(0, 16)}…
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#475569]">
                      파일당 {formatByteSize(group.size)} · {group.count}개 (추가 {formatByteSize(group.extraBytes)})
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {group.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-lg bg-[#F8FAFC] px-3 py-2 text-xs"
                      >
                        <label className="flex min-w-0 items-center gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.includeInZip}
                            onChange={() => handleToggleInclude(item.id)}
                            className="h-4 w-4 shrink-0 rounded border-[#CBD5E1] text-[#3975C6]"
                          />
                          <span className="truncate font-medium text-[#1E334A]" title={item.relativePath}>
                            {item.relativePath}
                          </span>
                        </label>
                        <span className="shrink-0 text-[11px] font-semibold text-[#64748B]">
                          {item.includeInZip ? 'ZIP 포함' : '제외됨'}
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
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FolderTree className="h-5 w-5 text-[#3975C6]" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[#1E334A]">가상 폴더 미리보기</h2>
            </div>

            {plan.folderTree.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#64748B]">
                ZIP에 포함할 지원 파일이 없습니다. 1단계에서 파일을 추가하거나 포함 체크박스를 확인하세요.
              </p>
            ) : (
              <div className="space-y-2">
                {plan.folderTree.map((node) => {
                  const isOpen = expandedFolders[node.folder] ?? true;
                  return (
                    <div key={node.folder} className="rounded-xl border border-[#E2E8F0] overflow-hidden">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedFolders((prev) => ({...prev, [node.folder]: !isOpen}))
                        }
                        className="flex w-full items-center justify-between gap-2 bg-[#F8FAFC] px-4 py-2.5 text-left text-xs font-bold text-[#1E334A] hover:bg-[#F1F5F9]"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {isOpen ? (
                            <ChevronDown className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
                          )}
                          <span className="truncate font-mono">{node.folder}/</span>
                        </span>
                        <span className="shrink-0 text-[11px] font-medium text-[#64748B]">
                          {node.count}개 · {formatByteSize(node.totalBytes)}
                        </span>
                      </button>
                      {isOpen && (
                        <ul className="divide-y divide-[#F1F5F9] bg-white">
                          {node.files.map((f) => (
                            <li key={f.id} className="flex items-center justify-between gap-3 px-4 py-2 text-xs">
                              <span className="flex min-w-0 items-center gap-2">
                                {f.category === 'image' ? (
                                  <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" aria-hidden="true" />
                                ) : f.category === 'csv' || f.category === 'excel' ? (
                                  <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
                                ) : (
                                  <FileText className="h-3.5 w-3.5 shrink-0 text-[#3975C6]" aria-hidden="true" />
                                )}
                                <span className="truncate font-mono text-[11px] text-[#334155]">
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
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#1E334A]">ZIP 일괄 다운로드</h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#475569]">ZIP 파일명</label>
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
                    className="h-4 w-4 rounded border-[#CBD5E1] text-[#3975C6]"
                  />
                  ZIP 루트에 정리 보고서(TXT) 함께 포함
                </label>
                <p className="mt-1 text-[11px] text-[#64748B]">
                  PKZIP 무압축 저장(STORE) 방식을 사용해 대용량 사진·PDF도 빠르게 묶습니다.
                </p>
              </div>
            </div>

            {plan.includedBytes > ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES && (
              <div className="flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  선택된 총 용량({formatByteSize(plan.includedBytes)})이 브라우저 ZIP 안전 한도({formatByteSize(ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES)})를 초과했습니다. 중복 파일이나 대용량 파일을 제외해 주세요.
                </span>
              </div>
            )}

            {buildingZip && (
              <StudioProgressBar
                current={zipProgress.current}
                total={zipProgress.total}
                label={zipProgress.phase || 'ZIP 생성 중'}
                onCancel={() => zipAbortRef.current?.abort()}
              />
            )}

            {zipResult ? (
              <StudioDownloadCard
                title="정리된 ZIP 파일이 준비되었습니다"
                summary={`${zipResult.zipFileName} · 포함 항목 ${zipResult.entryCount}개 · 원본 합계 ${formatByteSize(zipResult.totalBytes)} (ZIP 크기 ${formatByteSize(zipResult.blob.size)})`}
                downloadLabel="ZIP 다운로드"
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
                className="inline-flex items-center gap-2 rounded-lg bg-[#1E334A] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0F172A] disabled:opacity-50"
              >
                <Archive className="h-4 w-4" aria-hidden="true" />
                가상 폴더 구조 그대로 ZIP 생성 ({plan.includedCount}개)
              </button>
            )}
          </div>
        </section>
      )}

      {/* TAB 5: Organization Report */}
      {activeTab === 'report' && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#1E334A]">정리 결과 보고서</h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  현재 설정된 폴더 구조, 변경 전후 파일명, SHA-256 검사 결과를 TXT 또는 CSV(UTF-8 BOM) 파일로 저장할 수 있습니다.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={files.length === 0}
                  onClick={handleDownloadReportTxt}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E334A] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F172A] disabled:opacity-50"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  TXT 보고서 저장
                </button>
                <button
                  type="button"
                  disabled={files.length === 0}
                  onClick={handleDownloadReportCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#3975C6] bg-white px-4 py-2 text-xs font-bold text-[#3975C6] hover:bg-[#EFF6FF] disabled:opacity-50"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                  CSV 보고서 저장
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5 text-xs text-[#334155]">
                <p className="font-bold text-[#1E334A]">요약 지표</p>
                <p>전체 등록 파일 수: {stats.totalFiles}개</p>
                <p>지원 가능 파일 수: {stats.supportedFiles}개</p>
                <p>미지원·용량초과·오류 파일 수: {stats.errorOrUnsupportedFiles}개</p>
                <p>전체 등록 용량: {formatByteSize(stats.totalBytes)}</p>
                <p>ZIP 포함 파일 수: {stats.includedFiles}개 ({formatByteSize(stats.includedBytes)})</p>
                <p>
                  중복 검사(SHA-256):{' '}
                  {stats.hasRunHashScan
                    ? `${stats.duplicateGroups}그룹 / 추가 ${stats.duplicateExtraCount}개 (${formatByteSize(stats.duplicateExtraBytes)})`
                    : '아직 실행하지 않음'}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5 text-xs text-[#334155]">
                <p className="font-bold text-[#1E334A]">분류별 파일 개수</p>
                {Object.entries(stats.categoryCounts).map(([cat, count]) =>
                  count > 0 ? (
                    <p key={cat}>
                      {CATEGORY_LABELS[cat as OrganizerFileCategory]}: {count}개
                    </p>
                  ) : null
                )}
                {files.length === 0 && <p className="text-[#64748B]">등록된 파일이 없습니다.</p>}
              </div>
            </div>
          </div>

          {plan.folderTree.length > 0 && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-2">
              <h3 className="text-sm font-bold text-[#1E334A]">최종 가상 폴더 구성</h3>
              <ul className="space-y-1 font-mono text-xs text-[#334155]">
                {plan.folderTree.map((node) => (
                  <li key={node.folder}>
                    {node.folder}/ ({node.count}개 · {formatByteSize(node.totalBytes)})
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
