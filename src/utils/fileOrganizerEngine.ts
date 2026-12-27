import {
  buildRenamedFiles,
  downloadBlobSafe,
  formatByteSize,
  sanitizeFileName,
  type RenameDateFormat,
} from './fileStudioEngine';
import {createZipBlob, type ZipFileEntry} from './zipBuilder';

export {formatByteSize, sanitizeFileName, downloadBlobSafe};

/* =========================================================================
 * Extensible Format Registry & Browser-Local Limits
 * ========================================================================= */
export type OrganizerFileCategory =
  | 'pdf'
  | 'image'
  | 'text'
  | 'csv'
  | 'excel'
  | 'other'
  | 'unsupported';

export type OrganizerFolderBucket =
  | 'Documents'
  | 'Images'
  | 'Spreadsheets'
  | 'Text'
  | 'Others';

export interface SupportedFormatSpec {
  ext: string;
  label: string;
  mimeTypes: string[];
  category: Exclude<OrganizerFileCategory, 'unsupported'>;
  defaultFolder: OrganizerFolderBucket;
  previewKind: 'pdf' | 'image' | 'text' | 'csv' | 'xlsx' | 'none';
}

export const ORGANIZER_SUPPORTED_FORMATS: SupportedFormatSpec[] = [
  {
    ext: 'pdf',
    label: 'PDF',
    mimeTypes: ['application/pdf'],
    category: 'pdf',
    defaultFolder: 'Documents',
    previewKind: 'pdf',
  },
  {
    ext: 'jpg',
    label: 'JPG',
    mimeTypes: ['image/jpeg', 'image/jpg'],
    category: 'image',
    defaultFolder: 'Images',
    previewKind: 'image',
  },
  {
    ext: 'jpeg',
    label: 'JPEG',
    mimeTypes: ['image/jpeg', 'image/jpg'],
    category: 'image',
    defaultFolder: 'Images',
    previewKind: 'image',
  },
  {
    ext: 'png',
    label: 'PNG',
    mimeTypes: ['image/png'],
    category: 'image',
    defaultFolder: 'Images',
    previewKind: 'image',
  },
  {
    ext: 'webp',
    label: 'WebP',
    mimeTypes: ['image/webp'],
    category: 'image',
    defaultFolder: 'Images',
    previewKind: 'image',
  },
  {
    ext: 'txt',
    label: 'TXT',
    mimeTypes: ['text/plain'],
    category: 'text',
    defaultFolder: 'Text',
    previewKind: 'text',
  },
  {
    ext: 'csv',
    label: 'CSV',
    mimeTypes: ['text/csv', 'application/csv', 'text/plain'],
    category: 'csv',
    defaultFolder: 'Spreadsheets',
    previewKind: 'csv',
  },
  {
    ext: 'xlsx',
    label: 'XLSX',
    mimeTypes: [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ],
    category: 'excel',
    defaultFolder: 'Spreadsheets',
    previewKind: 'xlsx',
  },
];

export const ORGANIZER_FORMAT_ACCEPT = ORGANIZER_SUPPORTED_FORMATS.map(
  (f) => `.${f.ext}`
).join(',');

export const ORGANIZER_LIMITS = {
  MAX_FILES: 200,
  MAX_SINGLE_FILE_BYTES: 50 * 1024 * 1024, // 50MB per file
  ZIP_SOFT_WARNING_BYTES: 150 * 1024 * 1024, // 150MB caution threshold for mobile/low-RAM devices
  MAX_TOTAL_ZIP_BYTES: 180 * 1024 * 1024, // 180MB total archive guardrail
  MAX_HASH_FILE_BYTES: 50 * 1024 * 1024, // 50MB per SHA-256 read
  MAX_PREVIEW_TEXT_CHARS: 2000,
  MAX_PREVIEW_TABLE_ROWS: 12,
  MAX_PREVIEW_TABLE_COLS: 8,
};

export const CATEGORY_LABELS: Record<OrganizerFileCategory, string> = {
  pdf: 'PDF 문서',
  image: '이미지 및 사진',
  text: '텍스트 문서',
  csv: 'CSV 데이터',
  excel: 'Excel 문서',
  other: '기타 지원 파일',
  unsupported: '지원하지 않는 형식',
};

export const DEFAULT_CUSTOM_FOLDERS: Record<
  Exclude<OrganizerFileCategory, 'unsupported'>,
  string
> = {
  pdf: 'Documents',
  image: 'Images',
  text: 'Text',
  csv: 'Spreadsheets',
  excel: 'Spreadsheets',
  other: 'Others',
};

/* =========================================================================
 * Metadata Extraction & Classification
 * ========================================================================= */
export function extractFileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  if (dot <= 0 || dot === fileName.length - 1) return '';
  return fileName.slice(dot + 1).toLowerCase();
}

export function getSupportedFormatSpec(
  fileName: string,
  mimeType = ''
): SupportedFormatSpec | null {
  const ext = extractFileExtension(fileName);
  if (ext) {
    const byExt = ORGANIZER_SUPPORTED_FORMATS.find((spec) => spec.ext === ext);
    if (byExt) return byExt;
  }
  const normalizedMime = mimeType.toLowerCase().trim();
  if (normalizedMime) {
    const byMime = ORGANIZER_SUPPORTED_FORMATS.find((spec) =>
      spec.mimeTypes.includes(normalizedMime)
    );
    // Only trust MIME fallback for unambiguous binary types without a conflicting extension
    if (byMime && !ext && byMime.category !== 'text') return byMime;
  }
  return null;
}

/**
 * Extracts a realistic calendar date (YYYY-MM-DD) from a filename if present.
 * Returns null if no valid date pattern is found (never fabricates dates).
 */
export function extractDateFromFileName(fileName: string): string | null {
  const patterns = [
    /(?<!\d)(20\d{2}|19\d{2})[-_.](0[1-9]|1[0-2])[-_.](0[1-9]|[12]\d|3[01])(?!\d)/,
    /(?<!\d)(20\d{2}|19\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?!\d)/,
  ];
  for (const re of patterns) {
    const m = re.exec(fileName);
    if (m) {
      const y = Number(m[1]);
      const mo = Number(m[2]);
      const d = Number(m[3]);
      const check = new Date(Date.UTC(y, mo - 1, d));
      if (
        check.getUTCFullYear() === y &&
        check.getUTCMonth() === mo - 1 &&
        check.getUTCDate() === d
      ) {
        return `${m[1]}-${m[2]}-${m[3]}`;
      }
    }
  }
  return null;
}

export function formatTimestampDate(ms: number): string | null {
  if (!Number.isFinite(ms) || ms <= 0) return null;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export type OrganizerItemStatus =
  | 'ready'
  | 'unsupported'
  | 'oversize'
  | 'empty'
  | 'hashed'
  | 'error';

export interface OrganizerFileMeta {
  id: string;
  file?: File;
  name: string;
  relativePath: string;
  ext: string;
  mime: string;
  size: number;
  lastModified: number;
  modifiedDate: string | null;
  nameDate: string | null;
  category: OrganizerFileCategory;
  defaultFolder: OrganizerFolderBucket | null;
  previewKind: SupportedFormatSpec['previewKind'];
  supported: boolean;
  status: OrganizerItemStatus;
  statusNote: string;
  sha256: string | null;
  includeInZip: boolean;
}

export function classifyOrganizerFile(
  file: {name: string; size: number; type: string; lastModified: number; webkitRelativePath?: string},
  id: string
): OrganizerFileMeta {
  const ext = extractFileExtension(file.name);
  const spec = getSupportedFormatSpec(file.name, file.type);
  const modifiedDate = formatTimestampDate(file.lastModified);
  const nameDate = extractDateFromFileName(file.name);
  const relPath =
    (file as {webkitRelativePath?: string}).webkitRelativePath || file.name;

  if (!spec) {
    return {
      id,
      name: file.name,
      relativePath: relPath,
      ext: ext || 'none',
      mime: file.type || '알 수 없음',
      size: file.size,
      lastModified: file.lastModified,
      modifiedDate,
      nameDate,
      category: 'unsupported',
      defaultFolder: null,
      previewKind: 'none',
      supported: false,
      status: 'unsupported',
      statusNote: '지원하지 않는 형식 (ZIP 제외)',
      sha256: null,
      includeInZip: false,
    };
  }

  if (file.size === 0) {
    return {
      id,
      name: file.name,
      relativePath: relPath,
      ext: ext || spec.ext,
      mime: file.type || spec.mimeTypes[0],
      size: 0,
      lastModified: file.lastModified,
      modifiedDate,
      nameDate,
      category: spec.category,
      defaultFolder: spec.defaultFolder,
      previewKind: spec.previewKind,
      supported: true,
      status: 'empty',
      statusNote: '빈 파일 (0 Bytes)',
      sha256: null,
      includeInZip: false,
    };
  }

  if (file.size > ORGANIZER_LIMITS.MAX_SINGLE_FILE_BYTES) {
    return {
      id,
      name: file.name,
      relativePath: relPath,
      ext: ext || spec.ext,
      mime: file.type || spec.mimeTypes[0],
      size: file.size,
      lastModified: file.lastModified,
      modifiedDate,
      nameDate,
      category: spec.category,
      defaultFolder: spec.defaultFolder,
      previewKind: spec.previewKind,
      supported: true,
      status: 'oversize',
      statusNote: `개별 용량 한도(${formatByteSize(ORGANIZER_LIMITS.MAX_SINGLE_FILE_BYTES)}) 초과`,
      sha256: null,
      includeInZip: false,
    };
  }

  return {
    id,
    name: file.name,
    relativePath: relPath,
    ext: ext || spec.ext,
    mime: file.type || spec.mimeTypes[0],
    size: file.size,
    lastModified: file.lastModified,
    modifiedDate,
    nameDate,
    category: spec.category,
    defaultFolder: spec.defaultFolder,
    previewKind: spec.previewKind,
    supported: true,
    status: 'ready',
    statusNote: '정리 준비 완료',
    sha256: null,
    includeInZip: true,
  };
}

export function isFolderUploadSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const input = document.createElement('input');
  return 'webkitdirectory' in input;
}

/* =========================================================================
 * Magic-Byte Verification Helper (Light Header Inspection)
 * ========================================================================= */
export function verifyHeaderMatchesCategory(
  header: Uint8Array,
  category: OrganizerFileCategory
): {ok: boolean; warning?: string} {
  if (header.byteLength < 4) return {ok: true};
  if (category === 'pdf') {
    const isPdf =
      header[0] === 0x25 &&
      header[1] === 0x50 &&
      header[2] === 0x44 &&
      header[3] === 0x46;
    return isPdf
      ? {ok: true}
      : {ok: false, warning: '파일 헤더가 PDF(%PDF)와 일치하지 않습니다.'};
  }
  if (category === 'excel') {
    const isZip = header[0] === 0x50 && header[1] === 0x4b;
    return isZip
      ? {ok: true}
      : {ok: false, warning: '파일 헤더가 XLSX(ZIP/OOXML)와 일치하지 않습니다.'};
  }
  return {ok: true};
}

/* =========================================================================
 * Virtual Folder Classification, Batch Rename & Collision Resolution
 * ========================================================================= */
export type FolderRuleMode = 'by-type' | 'by-year' | 'by-year-month' | 'custom';
export type DateSourceMode = 'filename-then-modified' | 'modified' | 'manual';
export type CollisionMode = 'auto-suffix' | 'warn';

export interface OrganizerPlanOptions {
  rootFolderName: string;
  folderRule: FolderRuleMode;
  customFolders: Record<Exclude<OrganizerFileCategory, 'unsupported'>, string>;
  dateSource: DateSourceMode;
  manualDate: string; // YYYY-MM-DD
  useCommonName: boolean;
  commonName: string;
  prefix: string;
  suffix: string;
  useNumbering: boolean;
  startNumber: number;
  padDigits: number;
  numberPosition: 'end' | 'start';
  renameDateFormat: RenameDateFormat;
  findText: string;
  replaceText: string;
  preserveExtension: boolean;
  separator: string;
  collisionMode: CollisionMode;
}

export interface OrganizedFilePlanItem {
  id: string;
  originalName: string;
  category: OrganizerFileCategory;
  size: number;
  modifiedDate: string | null;
  nameDate: string | null;
  resolvedDate: string | null;
  targetFolder: string;
  renamedName: string;
  fullZipPath: string;
  includeInZip: boolean;
  supported: boolean;
  status: OrganizerItemStatus;
  hasCollision: boolean;
  collisionResolved: boolean;
  sha256: string | null;
}

export interface OrganizerPlanResult {
  items: OrganizedFilePlanItem[];
  folderTree: Array<{folder: string; count: number; totalBytes: number; files: OrganizedFilePlanItem[]}>;
  collisionCount: number;
  resolvedCollisionCount: number;
  includedCount: number;
  includedBytes: number;
}

function sanitizeFolderSegment(raw: string, fallback: string): string {
  const cleaned = raw
    .replace(/\.\./g, '')
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '');
  return cleaned || fallback;
}

function resolveDateForItem(
  item: Pick<OrganizerFileMeta, 'nameDate' | 'modifiedDate'>,
  mode: DateSourceMode,
  manualDate: string
): string | null {
  if (mode === 'manual') {
    return /^\d{4}-\d{2}-\d{2}$/.test(manualDate.trim()) ? manualDate.trim() : null;
  }
  if (mode === 'modified') {
    return item.modifiedDate;
  }
  return item.nameDate ?? item.modifiedDate;
}

function resolveFolderPathForItem(
  item: OrganizerFileMeta,
  resolvedDate: string | null,
  options: OrganizerPlanOptions
): string {
  const root = sanitizeFolderSegment(options.rootFolderName, 'Infokit-Organized');
  if (!item.supported || item.category === 'unsupported') {
    return `${root}/Unsupported`;
  }

  const typeFolder = sanitizeFolderSegment(
    options.folderRule === 'custom'
      ? options.customFolders[item.category]
      : DEFAULT_CUSTOM_FOLDERS[item.category],
    'Others'
  );

  if (options.folderRule === 'by-year') {
    const year = resolvedDate ? resolvedDate.slice(0, 4) : 'Undated';
    return `${root}/${year}/${typeFolder}`;
  }

  if (options.folderRule === 'by-year-month') {
    if (resolvedDate) {
      const year = resolvedDate.slice(0, 4);
      const month = resolvedDate.slice(5, 7);
      return `${root}/${year}/${month}/${typeFolder}`;
    }
    return `${root}/Undated/${typeFolder}`;
  }

  return `${root}/${typeFolder}`;
}

export function buildOrganizerPlan(
  files: OrganizerFileMeta[],
  options: OrganizerPlanOptions
): OrganizerPlanResult {
  const sep = options.separator;
  const start = Number.isFinite(options.startNumber)
    ? Math.max(0, Math.floor(options.startNumber))
    : 1;
  const pad = Number.isFinite(options.padDigits)
    ? Math.max(1, Math.min(6, Math.floor(options.padDigits)))
    : 2;

  const baseItems: OrganizedFilePlanItem[] = [];
  let seqIndex = 0;

  for (const item of files) {
    const resolvedDate = resolveDateForItem(item, options.dateSource, options.manualDate);
    const targetFolder = resolveFolderPathForItem(item, resolvedDate, options);

    let renamedName = item.name;
    if (item.supported) {
      const ext = extractFileExtension(item.name);
      const dotExt = ext && options.preserveExtension ? `.${ext}` : '';
      const syntheticName =
        options.useCommonName && options.commonName.trim()
          ? `${sanitizeFileName(options.commonName.trim(), 'file')}${dotExt}`
          : item.name;

      const renamePreview = buildRenamedFiles(
        [{name: syntheticName, size: item.size}],
        {
          prefix: options.prefix,
          suffix: options.suffix,
          useNumbering: options.useNumbering,
          startNumber: start + seqIndex,
          padDigits: pad,
          numberPosition: options.numberPosition,
          dateFormat: options.renameDateFormat,
          dateValue: resolvedDate ?? '',
          findText: options.useCommonName && options.commonName.trim() ? '' : options.findText,
          replaceText: options.replaceText,
          preserveExtension: options.preserveExtension,
          separator: sep,
        }
      );
      renamedName = renamePreview.rows[0]?.newName ?? item.name;
      seqIndex += 1;
    }

    baseItems.push({
      id: item.id,
      originalName: item.name,
      category: item.category,
      size: item.size,
      modifiedDate: item.modifiedDate,
      nameDate: item.nameDate,
      resolvedDate,
      targetFolder,
      renamedName,
      fullZipPath: `${targetFolder}/${renamedName}`,
      includeInZip: item.includeInZip && item.supported && item.status !== 'oversize' && item.status !== 'empty',
      supported: item.supported,
      status: item.status,
      hasCollision: false,
      collisionResolved: false,
      sha256: item.sha256,
    });
  }

  // Detect & optionally auto-resolve case-insensitive path collisions inside virtual folders
  const usedPaths = new Map<string, number>();
  let collisionCount = 0;
  let resolvedCollisionCount = 0;

  if (options.collisionMode === 'auto-suffix') {
    for (const entry of baseItems) {
      if (!entry.includeInZip) continue;
      const lowerKey = entry.fullZipPath.toLowerCase();
      if (!usedPaths.has(lowerKey)) {
        usedPaths.set(lowerKey, 1);
        continue;
      }
      entry.hasCollision = true;
      entry.collisionResolved = true;
      resolvedCollisionCount += 1;
      const dot = entry.renamedName.lastIndexOf('.');
      const stem = dot > 0 ? entry.renamedName.slice(0, dot) : entry.renamedName;
      const ext = dot > 0 ? entry.renamedName.slice(dot) : '';
      let counter = 2;
      while (usedPaths.has(`${entry.targetFolder}/${stem}_${counter}${ext}`.toLowerCase())) {
        counter += 1;
      }
      entry.renamedName = `${stem}_${counter}${ext}`;
      entry.fullZipPath = `${entry.targetFolder}/${entry.renamedName}`;
      usedPaths.set(entry.fullZipPath.toLowerCase(), 1);
    }
  } else {
    const counts = new Map<string, number>();
    for (const entry of baseItems) {
      if (!entry.includeInZip) continue;
      const k = entry.fullZipPath.toLowerCase();
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    for (const entry of baseItems) {
      if (!entry.includeInZip) continue;
      if ((counts.get(entry.fullZipPath.toLowerCase()) ?? 0) > 1) {
        entry.hasCollision = true;
        collisionCount += 1;
      }
    }
  }

  // Build sorted virtual folder tree (only included files shown as downloadable tree)
  const folderMap = new Map<
    string,
    {folder: string; count: number; totalBytes: number; files: OrganizedFilePlanItem[]}
  >();
  let includedCount = 0;
  let includedBytes = 0;

  for (const entry of baseItems) {
    if (!entry.includeInZip) continue;
    includedCount += 1;
    includedBytes += entry.size;
    let bucket = folderMap.get(entry.targetFolder);
    if (!bucket) {
      bucket = {folder: entry.targetFolder, count: 0, totalBytes: 0, files: []};
      folderMap.set(entry.targetFolder, bucket);
    }
    bucket.count += 1;
    bucket.totalBytes += entry.size;
    bucket.files.push(entry);
  }

  const folderTree = Array.from(folderMap.values()).sort((a, b) =>
    a.folder.localeCompare(b.folder, 'ko')
  );

  return {
    items: baseItems,
    folderTree,
    collisionCount,
    resolvedCollisionCount,
    includedCount,
    includedBytes,
  };
}

/* =========================================================================
 * SHA-256 Exact Duplicate Detection (Content-only, ALL supported types)
 * ========================================================================= */
export interface OrganizerDuplicateGroup {
  hash: string;
  size: number;
  count: number;
  extraBytes: number;
  items: OrganizerFileMeta[];
}

export async function computeFileSha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  const arr = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < arr.length; i += 1) {
    hex += arr[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function groupOrganizerDuplicates(
  files: OrganizerFileMeta[]
): {groups: OrganizerDuplicateGroup[]; extraDuplicateCount: number; extraDuplicateBytes: number} {
  const byHash = new Map<string, OrganizerFileMeta[]>();
  for (const item of files) {
    if (!item.sha256) continue;
    const list = byHash.get(item.sha256) ?? [];
    list.push(item);
    byHash.set(item.sha256, list);
  }

  const groups: OrganizerDuplicateGroup[] = [];
  let extraDuplicateCount = 0;
  let extraDuplicateBytes = 0;

  for (const [hash, items] of byHash.entries()) {
    if (items.length < 2) continue;
    const size = items[0].size;
    const extraCount = items.length - 1;
    const extraBytes = items.slice(1).reduce((sum, it) => sum + it.size, 0);
    groups.push({hash, size, count: items.length, extraBytes, items});
    extraDuplicateCount += extraCount;
    extraDuplicateBytes += extraBytes;
  }

  groups.sort((a, b) => b.extraBytes - a.extraBytes);
  return {groups, extraDuplicateCount, extraDuplicateBytes};
}

export async function hashOrganizerFiles(
  files: OrganizerFileMeta[],
  onProgress?: (current: number, total: number) => void,
  signal?: AbortSignal
): Promise<Map<string, {sha256?: string; error?: string}>> {
  const targets = files.filter(
    (f) => f.supported && f.file && f.size > 0 && f.size <= ORGANIZER_LIMITS.MAX_HASH_FILE_BYTES
  );
  const results = new Map<string, {sha256?: string; error?: string}>();

  for (let i = 0; i < targets.length; i += 1) {
    if (signal?.aborted) {
      throw new Error('취소되었습니다.');
    }
    const item = targets[i];
    try {
      const buf = new Uint8Array(await item.file!.arrayBuffer());
      const hash = await computeFileSha256Hex(buf);
      results.set(item.id, {sha256: hash});
    } catch {
      results.set(item.id, {error: '해시 계산 실패'});
    }
    onProgress?.(i + 1, targets.length);
  }

  return results;
}

/* =========================================================================
 * Lazy On-Demand Browser Preview (PDF / Image / TXT / CSV / XLSX)
 * ========================================================================= */
export type OrganizerPreviewResult =
  | {kind: 'image'; url: string; width?: number; height?: number}
  | {kind: 'pdf'; dataUrl: string; totalPages: number}
  | {kind: 'text'; text: string; truncated: boolean; encoding: string}
  | {
      kind: 'table';
      sourceType: 'csv' | 'xlsx';
      sheetName: string;
      sheetNames: string[];
      rows: string[][];
      totalRows: number;
      truncated: boolean;
      encoding: string;
    }
  | {kind: 'none'; note: string};

export async function buildOrganizerPreview(
  item: OrganizerFileMeta,
  createObjectUrl: (blob: Blob) => string
): Promise<OrganizerPreviewResult> {
  if (!item.supported || !item.file) {
    return {kind: 'none', note: '지원하지 않는 형식은 기본 정보만 표시합니다.'};
  }
  if (item.size === 0) {
    return {kind: 'none', note: '빈 파일(0 Bytes)이어서 미리보기가 없습니다.'};
  }

  if (item.previewKind === 'image') {
    const url = createObjectUrl(item.file);
    return {kind: 'image', url};
  }

  if (item.previewKind === 'pdf') {
    if (item.size > 30 * 1024 * 1024) {
      return {
        kind: 'none',
        note: '30MB를 넘는 PDF는 브라우저 메모리 보호를 위해 미리보기를 생략합니다.',
      };
    }
    const bytes = new Uint8Array(await item.file.arrayBuffer());
    const {renderPdfThumbnails} = await import('./fileStudioEngine');
    const rendered = await renderPdfThumbnails(bytes, {maxPages: 1, scale: 0.45});
    const first = rendered.thumbnails[0];
    if (!first) {
      return {kind: 'none', note: 'PDF 첫 페이지를 렌더링할 수 없습니다.'};
    }
    return {
      kind: 'pdf',
      dataUrl: first.dataUrl,
      totalPages: rendered.totalPages,
    };
  }

  if (item.previewKind === 'text') {
    const slice = item.file.slice(0, 64 * 1024);
    const bytes = new Uint8Array(await slice.arrayBuffer());
    const {decodeCsvBuffer} = await import('./csvExcelTools');
    const {text, detectedEncoding} = decodeCsvBuffer(bytes, 'auto');
    const truncated =
      item.file.size > slice.size || text.length > ORGANIZER_LIMITS.MAX_PREVIEW_TEXT_CHARS;
    return {
      kind: 'text',
      text: text.slice(0, ORGANIZER_LIMITS.MAX_PREVIEW_TEXT_CHARS),
      truncated,
      encoding: detectedEncoding,
    };
  }

  if (item.previewKind === 'csv') {
    const slice = item.file.slice(0, 256 * 1024);
    const bytes = new Uint8Array(await slice.arrayBuffer());
    const {parseCsvBytesToResult} = await import('./csvExcelTools');
    const parsed = parseCsvBytesToResult(bytes, item.name, ',', 'auto');
    const sheet = parsed.sheets[0];
    const limitedRows = sheet.rows
      .slice(0, ORGANIZER_LIMITS.MAX_PREVIEW_TABLE_ROWS)
      .map((r) => r.slice(0, ORGANIZER_LIMITS.MAX_PREVIEW_TABLE_COLS));
    return {
      kind: 'table',
      sourceType: 'csv',
      sheetName: sheet.name,
      sheetNames: parsed.sheets.map((s) => s.name),
      rows: limitedRows,
      totalRows: sheet.rows.length,
      truncated:
        item.file.size > slice.size ||
        sheet.rows.length > ORGANIZER_LIMITS.MAX_PREVIEW_TABLE_ROWS,
      encoding: parsed.detectedEncoding,
    };
  }

  if (item.previewKind === 'xlsx') {
    if (item.size > 15 * 1024 * 1024) {
      return {
        kind: 'none',
        note: '15MB를 넘는 XLSX는 미리보기를 생략합니다 (ZIP 정리는 정상 포함됩니다).',
      };
    }
    const buf = await item.file.arrayBuffer();
    const {parseXlsxBuffer} = await import('./csvExcelTools');
    const parsed = await parseXlsxBuffer(buf, item.name);
    const sheet = parsed.sheets[0];
    const limitedRows = sheet.rows
      .slice(0, ORGANIZER_LIMITS.MAX_PREVIEW_TABLE_ROWS)
      .map((r) => r.slice(0, ORGANIZER_LIMITS.MAX_PREVIEW_TABLE_COLS));
    return {
      kind: 'table',
      sourceType: 'xlsx',
      sheetName: sheet.name,
      sheetNames: parsed.sheets.map((s) => s.name),
      rows: limitedRows,
      totalRows: sheet.rows.length,
      truncated: sheet.rows.length > ORGANIZER_LIMITS.MAX_PREVIEW_TABLE_ROWS,
      encoding: parsed.detectedEncoding,
    };
  }

  return {kind: 'none', note: '미리보기를 지원하지 않는 형식입니다.'};
}

/* =========================================================================
 * ZIP Packaging (Reuses src/utils/zipBuilder.ts)
 * ========================================================================= */
export interface BuildOrganizerZipResult {
  blob: Blob;
  zipFileName: string;
  entryCount: number;
  totalBytes: number;
}

export async function buildOrganizerZip(
  files: OrganizerFileMeta[],
  plan: OrganizerPlanResult,
  options: {zipBaseName: string; includeReportTxt?: boolean; reportText?: string},
  onProgress?: (current: number, total: number, phase: string) => void,
  signal?: AbortSignal
): Promise<BuildOrganizerZipResult> {
  const includedPlan = plan.items.filter((p) => p.includeInZip);
  if (includedPlan.length === 0) {
    throw new Error('ZIP에 포함할 지원 파일이 없습니다. 파일 선택 여부를 확인해 주세요.');
  }
  if (plan.includedBytes > ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES) {
    throw new Error(
      `선택된 파일 총 용량(${formatByteSize(plan.includedBytes)})이 브라우저 ZIP 안전 한도(${formatByteSize(ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES)})를 초과했습니다. 중복 파일이나 대용량 파일을 제외하고 나누어 진행해 주세요.`
    );
  }

  const fileMap = new Map<string, OrganizerFileMeta>();
  for (const f of files) fileMap.set(f.id, f);

  const entries: ZipFileEntry[] = [];
  let totalReadBytes = 0;

  for (let i = 0; i < includedPlan.length; i += 1) {
    if (signal?.aborted) {
      throw new Error('취소되었습니다.');
    }
    const planItem = includedPlan[i];
    const meta = fileMap.get(planItem.id);
    if (!meta?.file) continue;

    onProgress?.(i, includedPlan.length, '파일 읽는 중');
    const bytes = new Uint8Array(await meta.file.arrayBuffer());
    totalReadBytes += bytes.byteLength;
    entries.push({
      name: planItem.fullZipPath,
      data: bytes,
    });
    onProgress?.(i + 1, includedPlan.length, '파일 읽는 중');
  }

  if (signal?.aborted) {
    throw new Error('취소되었습니다.');
  }

  if (options.includeReportTxt && options.reportText) {
    const encoder = new TextEncoder();
    const rootSegment =
      includedPlan[0].fullZipPath.split('/')[0] || 'Infokit-Organized';
    entries.push({
      name: `${rootSegment}/Infokit-Organize-Report.txt`,
      data: encoder.encode(options.reportText),
    });
  }

  onProgress?.(includedPlan.length, includedPlan.length, 'ZIP 아카이브 생성 중');
  let blob: Blob;
  try {
    blob = createZipBlob(entries);
  } catch {
    entries.length = 0;
    throw new Error(
      '브라우저 메모리 부족으로 ZIP 아카이브를 생성하지 못했습니다. 선택 파일 수를 줄여 다시 시도해 주세요.'
    );
  } finally {
    // Release references to raw Uint8Array payloads immediately for GC
    entries.length = 0;
  }

  const cleanZipBase = sanitizeFileName(
    options.zipBaseName.replace(/\.zip$/i, ''),
    'Infokit-Organized'
  );
  return {
    blob,
    zipFileName: `${cleanZipBase}.zip`,
    entryCount: includedPlan.length + (options.includeReportTxt && options.reportText ? 1 : 0),
    totalBytes: totalReadBytes,
  };
}

/* =========================================================================
 * Organization Report Builders (TXT & Formula-Safe CSV)
 * ========================================================================= */
export interface OrganizerSummaryStats {
  totalFiles: number;
  supportedFiles: number;
  errorOrUnsupportedFiles: number;
  totalBytes: number;
  includedFiles: number;
  includedBytes: number;
  duplicateGroups: number;
  duplicateExtraCount: number;
  duplicateExtraBytes: number;
  hasRunHashScan: boolean;
  categoryCounts: Record<OrganizerFileCategory, number>;
}

export function computeOrganizerStats(
  files: OrganizerFileMeta[],
  plan: OrganizerPlanResult,
  hasRunHashScan: boolean
): OrganizerSummaryStats {
  const categoryCounts: Record<OrganizerFileCategory, number> = {
    pdf: 0,
    image: 0,
    text: 0,
    csv: 0,
    excel: 0,
    other: 0,
    unsupported: 0,
  };
  let supportedFiles = 0;
  let errorOrUnsupportedFiles = 0;
  let totalBytes = 0;

  for (const f of files) {
    categoryCounts[f.category] += 1;
    totalBytes += f.size;
    if (f.supported && f.status !== 'oversize' && f.status !== 'empty' && f.status !== 'error') {
      supportedFiles += 1;
    } else {
      errorOrUnsupportedFiles += 1;
    }
  }

  const dup = groupOrganizerDuplicates(files);

  return {
    totalFiles: files.length,
    supportedFiles,
    errorOrUnsupportedFiles,
    totalBytes,
    includedFiles: plan.includedCount,
    includedBytes: plan.includedBytes,
    duplicateGroups: dup.groups.length,
    duplicateExtraCount: dup.extraDuplicateCount,
    duplicateExtraBytes: dup.extraDuplicateBytes,
    hasRunHashScan,
    categoryCounts,
  };
}

function escapeCsvCell(val: string): string {
  const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export interface ReportCsvLabels {
  columns: string[];
  categoryLabels: Record<OrganizerFileCategory, string>;
  included: string;
  excluded: string;
  notHashed: string;
  beforeScan: string;
  noteResolved: string;
  noteCollision: string;
  noteOk: string;
  noteUnsupported: string;
}

export function buildOrganizerReportCsv(
  plan: OrganizerPlanResult,
  stats: OrganizerSummaryStats,
  labels?: ReportCsvLabels
): string {
  const header = (
    labels?.columns ?? [
      '번호',
      '원본 파일명',
      '변경 후 파일명',
      '분류',
      '크기(Bytes)',
      '수정일(브라우저)',
      '파일명 추출 날짜',
      '가상 폴더 경로',
      'ZIP 포함 여부',
      'SHA-256 해시',
      '비고',
    ]
  ).join(',');
  const cats = labels?.categoryLabels ?? CATEGORY_LABELS;

  const lines = plan.items.map((item, idx) =>
    [
      String(idx + 1),
      escapeCsvCell(item.originalName),
      escapeCsvCell(item.renamedName),
      escapeCsvCell(cats[item.category]),
      String(item.size),
      item.modifiedDate ?? '',
      item.nameDate ?? '',
      escapeCsvCell(item.targetFolder),
      item.includeInZip ? (labels?.included ?? '포함') : (labels?.excluded ?? '제외'),
      item.sha256 ?? (stats.hasRunHashScan ? (labels?.notHashed ?? '미계산') : (labels?.beforeScan ?? '스캔 전')),
      item.collisionResolved
        ? (labels?.noteResolved ?? '충돌 자동 해결')
        : item.hasCollision
          ? (labels?.noteCollision ?? '충돌 경고')
          : item.supported
            ? (labels?.noteOk ?? '정상')
            : (labels?.noteUnsupported ?? '미지원'),
    ].join(',')
  );

  return `\uFEFF${[header, ...lines].join('\r\n')}`;
}

export interface ReportTxtLabels {
  title: string;
  generatedAt: string;
  modeLine: string;
  zipModeLine: string;
  summarySection: string;
  statTotal: (n: number) => string;
  statSupported: (n: number) => string;
  statExcluded: (n: number) => string;
  statTotalBytes: (s: string) => string;
  statIncluded: (n: number, s: string) => string;
  statDupDone: (g: number, e: number, s: string) => string;
  statDupPending: string;
  categorySection: string;
  categoryLabels: Record<OrganizerFileCategory, string>;
  folderSection: string;
  noFolders: string;
  changesSection: string;
  includedTag: string;
  excludedTag: string;
  dateFootnote: string;
}

export function buildOrganizerReportTxt(
  plan: OrganizerPlanResult,
  stats: OrganizerSummaryStats,
  labels?: ReportTxtLabels
): string {
  const now = new Date();
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;
  const cats = labels?.categoryLabels ?? CATEGORY_LABELS;

  const lines: string[] = [
    '========================================',
    labels?.title ?? 'Infokit 통합 파일 정리 작업실 결과 보고서',
    `${labels?.generatedAt ?? '생성 일시'}: ${stamp}`,
    labels?.modeLine ?? '처리 방식: 100% 브라우저 로컬 처리 (서버 업로드 없음)',
    labels?.zipModeLine ?? 'ZIP 형식: PKZIP STORE 무압축 저장 (UTF-8 파일명 플래그 0x0800)',
    '========================================',
    '',
    labels?.summarySection ?? '[요약]',
    `- ${labels ? labels.statTotal(stats.totalFiles) : `전체 등록 파일 수: ${stats.totalFiles}개`}`,
    `- ${labels ? labels.statSupported(stats.supportedFiles) : `정상 처리 가능 파일 수: ${stats.supportedFiles}개`}`,
    `- ${labels ? labels.statExcluded(stats.errorOrUnsupportedFiles) : `미지원/용량초과/오류 파일 수: ${stats.errorOrUnsupportedFiles}개`}`,
    `- ${labels ? labels.statTotalBytes(formatByteSize(stats.totalBytes)) : `전체 등록 용량: ${formatByteSize(stats.totalBytes)} (${stats.totalBytes.toLocaleString('ko-KR')} Bytes)`}`,
    `- ${labels ? labels.statIncluded(stats.includedFiles, formatByteSize(stats.includedBytes)) : `ZIP 포함 파일 수: ${stats.includedFiles}개 (${formatByteSize(stats.includedBytes)})`}`,
    stats.hasRunHashScan
      ? `- ${labels ? labels.statDupDone(stats.duplicateGroups, stats.duplicateExtraCount, formatByteSize(stats.duplicateExtraBytes)) : `완전 중복 그룹(SHA-256 기준): ${stats.duplicateGroups}그룹 / 추가 중복 ${stats.duplicateExtraCount}개 (${formatByteSize(stats.duplicateExtraBytes)})`}`
      : `- ${labels?.statDupPending ?? '완전 중복 검사(SHA-256): 아직 실행하지 않음'}`,
    '',
    labels?.categorySection ?? '[분류별 파일 개수]',
    ...Object.entries(stats.categoryCounts)
      .filter(([, count]) => count > 0)
      .map(([cat, count]) => `- ${cats[cat as OrganizerFileCategory]}: ${count}`),
    '',
    labels?.folderSection ?? '[최종 가상 폴더 구성]',
    ...(plan.folderTree.length > 0
      ? plan.folderTree.map(
          (f) => `- ${f.folder}/ (${f.count}, ${formatByteSize(f.totalBytes)})`
        )
      : [labels?.noFolders ?? '- 포함된 폴더 없음']),
    '',
    labels?.changesSection ?? '[변경 전후 파일명 및 경로]',
    ...plan.items.map(
      (item, idx) =>
        `${idx + 1}. [${item.includeInZip ? (labels?.includedTag ?? '포함') : (labels?.excludedTag ?? '제외')}] ${item.originalName} -> ${item.fullZipPath} (${formatByteSize(item.size)})`
    ),
    '',
    labels?.dateFootnote ?? '안내: 브라우저는 파일의 실제 생성일을 제공하지 않으므로 수정일과 파일명 날짜만 표시했습니다.',
  ];

  return lines.join('\r\n');
}
