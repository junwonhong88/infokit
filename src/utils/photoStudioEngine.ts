import {
  buildRenamedFiles,
  downloadBlobSafe,
  formatByteSize,
  sanitizeFileName,
  type RenameOptions,
  type RenamedFilePreview,
} from './fileStudioEngine';
import {createZipBlob, type ZipFileEntry} from './zipBuilder';

export {formatByteSize, sanitizeFileName, downloadBlobSafe};

export const PHOTO_STUDIO_LIMITS = {
  MAX_BATCH_FILES: 60,
  MAX_DUPLICATE_FILES: 150,
  MAX_SIMILAR_FILES: 100,
  MAX_RENAME_FILES: 100,
  MAX_RENAME_TOTAL_BYTES: 120 * 1024 * 1024, // 120MB
  MAX_CONTACT_SHEET_FILES: 60,
  MAX_FILE_BYTES: 30 * 1024 * 1024, // 30MB per image
  MAX_CANVAS_SIDE: 12000,
};

export type SupportedImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export function detectSupportedImageMimeFromBytes(
  bytes: Uint8Array
): SupportedImageMime | null {
  // PNG: 89 50 4E 47
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return 'image/png';
  }
  // JPEG: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  return null;
}

export function mimeToExtension(mime: SupportedImageMime): 'jpg' | 'png' | 'webp' {
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  return 'jpg';
}

export function getFileStem(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  if (dot <= 0) return sanitizeFileName(fileName, 'photo');
  return sanitizeFileName(fileName.slice(0, dot), 'photo');
}

export function validatePhotoFileMeta(file: {
  name: string;
  size: number;
  type?: string;
}): string | null {
  const okExt = /\.(jpe?g|png|webp)$/i.test(file.name);
  const okMime =
    file.type === 'image/jpeg' ||
    file.type === 'image/jpg' ||
    file.type === 'image/png' ||
    file.type === 'image/webp';
  if (!okExt && !okMime) {
    return `"${sanitizeFileName(file.name)}"은(는) 지원하지 않는 형식입니다. JPG, JPEG, PNG, WebP 파일만 선택해 주세요.`;
  }
  if (file.size === 0) {
    return `"${sanitizeFileName(file.name)}"은(는) 빈 파일입니다.`;
  }
  if (file.size > PHOTO_STUDIO_LIMITS.MAX_FILE_BYTES) {
    return `"${sanitizeFileName(file.name)}" 용량(${formatByteSize(file.size)})이 최대 한도(${formatByteSize(PHOTO_STUDIO_LIMITS.MAX_FILE_BYTES)})를 초과했습니다.`;
  }
  return null;
}

export async function readAndValidatePhotoFile(file: File): Promise<{
  bytes: Uint8Array;
  mime: SupportedImageMime;
}> {
  const metaErr = validatePhotoFileMeta(file);
  if (metaErr) throw new Error(metaErr);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectSupportedImageMimeFromBytes(bytes);
  if (!detected) {
    throw new Error(
      `"${sanitizeFileName(file.name)}"의 실제 파일 형식이 JPG/PNG/WebP가 아니거나 손상되었습니다.`
    );
  }
  return {bytes, mime: detected};
}

export async function decodeImageBitmap(
  blob: Blob
): Promise<{bitmap: ImageBitmap; width: number; height: number}> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(blob);
    return {bitmap, width: bitmap.width, height: bitmap.height};
  }
  throw new Error('이 브라우저에서는 이미지 비트맵 디코딩을 지원하지 않습니다.');
}

async function canvasToBlobChecked(
  canvas: HTMLCanvasElement,
  mime: SupportedImageMime,
  quality?: number
): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(
      resolve,
      mime,
      mime === 'image/png' ? undefined : Math.max(0.1, Math.min(0.98, quality ?? 0.85))
    )
  );
  if (!blob) {
    throw new Error(`${mimeToExtension(mime).toUpperCase()} 인코딩을 지원하지 않거나 메모리 한도를 초과했습니다.`);
  }
  // Safari/older browsers can silently fall back to image/png when image/webp is unsupported
  if (mime === 'image/webp' && blob.type && blob.type !== 'image/webp') {
    throw new Error('현재 브라우저에서는 WebP 인코딩을 지원하지 않습니다. JPG 또는 PNG를 선택해 주세요.');
  }
  return blob;
}

export interface ComputeResizeInput {
  srcWidth: number;
  srcHeight: number;
  mode: 'exact' | 'max';
  targetWidth?: number;
  targetHeight?: number;
  keepAspectRatio: boolean;
}

/**
 * Pure resize dimension helper (tested directly in Node unit tests).
 */
export function computeResizeDimensions(input: ComputeResizeInput): {
  width: number;
  height: number;
} {
  const sw = Math.max(1, Math.round(input.srcWidth));
  const sh = Math.max(1, Math.round(input.srcHeight));
  const reqW = input.targetWidth && input.targetWidth > 0 ? Math.round(input.targetWidth) : undefined;
  const reqH = input.targetHeight && input.targetHeight > 0 ? Math.round(input.targetHeight) : undefined;

  if (input.mode === 'max') {
    const maxW = reqW ?? sw;
    const maxH = reqH ?? sh;
    const ratio = Math.min(1, maxW / sw, maxH / sh);
    return {
      width: Math.max(1, Math.round(sw * ratio)),
      height: Math.max(1, Math.round(sh * ratio)),
    };
  }

  // exact mode
  if (!input.keepAspectRatio) {
    return {
      width: Math.max(1, reqW ?? sw),
      height: Math.max(1, reqH ?? sh),
    };
  }

  if (reqW && reqH) {
    const ratio = Math.min(reqW / sw, reqH / sh);
    return {
      width: Math.max(1, Math.round(sw * ratio)),
      height: Math.max(1, Math.round(sh * ratio)),
    };
  }
  if (reqW) {
    return {
      width: Math.max(1, reqW),
      height: Math.max(1, Math.round((sh * reqW) / sw)),
    };
  }
  if (reqH) {
    return {
      width: Math.max(1, Math.round((sw * reqH) / sh)),
      height: Math.max(1, reqH),
    };
  }
  return {width: sw, height: sh};
}

export interface ProcessedPhotoResult {
  id: string;
  originalName: string;
  outputName: string;
  origMime: SupportedImageMime;
  outputMime: SupportedImageMime;
  origBytes: number;
  outputBytes: number;
  origWidth: number;
  origHeight: number;
  outputWidth: number;
  outputHeight: number;
  reductionPercent: number;
  grewLarger: boolean;
  blob: Blob;
  note?: string;
}

export async function resizePhotoItem(
  id: string,
  file: File,
  options: Omit<ComputeResizeInput, 'srcWidth' | 'srcHeight'> & {jpegWebpQuality?: number}
): Promise<ProcessedPhotoResult> {
  const {bytes, mime} = await readAndValidatePhotoFile(file);
  const srcBlob = new Blob([bytes.slice()], {type: mime});
  const {bitmap, width: origW, height: origH} = await decodeImageBitmap(srcBlob);
  try {
    const target = computeResizeDimensions({
      srcWidth: origW,
      srcHeight: origH,
      mode: options.mode,
      targetWidth: options.targetWidth,
      targetHeight: options.targetHeight,
      keepAspectRatio: options.keepAspectRatio,
    });

    if (
      target.width > PHOTO_STUDIO_LIMITS.MAX_CANVAS_SIDE ||
      target.height > PHOTO_STUDIO_LIMITS.MAX_CANVAS_SIDE
    ) {
      throw new Error(`출력 해상도가 최대 한도(${PHOTO_STUDIO_LIMITS.MAX_CANVAS_SIDE}px)를 초과했습니다.`);
    }

    const canvas = document.createElement('canvas');
    canvas.width = target.width;
    canvas.height = target.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('브라우저 캔버스 컨텍스트를 생성하지 못했습니다.');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, target.width, target.height);
    }
    ctx.drawImage(bitmap, 0, 0, target.width, target.height);
    const outBlob = await canvasToBlobChecked(
      canvas,
      mime,
      mime === 'image/png' ? undefined : options.jpegWebpQuality ?? 0.9
    );
    canvas.width = 0;
    canvas.height = 0;

    const ext = mimeToExtension(mime);
    const reductionPercent =
      outBlob.size >= file.size
        ? 0
        : Number((((file.size - outBlob.size) / file.size) * 100).toFixed(1));

    return {
      id,
      originalName: file.name,
      outputName: `${getFileStem(file.name)}_${target.width}x${target.height}.${ext}`,
      origMime: mime,
      outputMime: mime,
      origBytes: file.size,
      outputBytes: outBlob.size,
      origWidth: origW,
      origHeight: origH,
      outputWidth: target.width,
      outputHeight: target.height,
      reductionPercent,
      grewLarger: outBlob.size > file.size,
      blob: outBlob,
    };
  } finally {
    bitmap.close();
  }
}

export async function compressPhotoItem(
  id: string,
  file: File,
  quality: number
): Promise<ProcessedPhotoResult> {
  const {bytes, mime} = await readAndValidatePhotoFile(file);
  const srcBlob = new Blob([bytes.slice()], {type: mime});
  const {bitmap, width, height} = await decodeImageBitmap(srcBlob);
  try {
    // PNG does not support lossy quality control via canvas; report honestly
    if (mime === 'image/png') {
      return {
        id,
        originalName: file.name,
        outputName: `${getFileStem(file.name)}.png`,
        origMime: mime,
        outputMime: mime,
        origBytes: file.size,
        outputBytes: file.size,
        origWidth: width,
        origHeight: height,
        outputWidth: width,
        outputHeight: height,
        reductionPercent: 0,
        grewLarger: false,
        blob: srcBlob,
        note: 'PNG는 무손실 형식이므로 손실 품질 압축을 적용하지 않았습니다. 용량을 줄이려면 이미지 형식 변환에서 WebP 또는 JPG로 변환하세요.',
      };
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('브라우저 캔버스 컨텍스트를 생성하지 못했습니다.');
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    const outBlob = await canvasToBlobChecked(canvas, mime, quality);
    canvas.width = 0;
    canvas.height = 0;

    const grewLarger = outBlob.size > file.size;
    const reductionPercent =
      outBlob.size >= file.size
        ? 0
        : Number((((file.size - outBlob.size) / file.size) * 100).toFixed(1));

    return {
      id,
      originalName: file.name,
      outputName: `${getFileStem(file.name)}_compressed.${mimeToExtension(mime)}`,
      origMime: mime,
      outputMime: mime,
      origBytes: file.size,
      outputBytes: outBlob.size,
      origWidth: width,
      origHeight: height,
      outputWidth: width,
      outputHeight: height,
      reductionPercent,
      grewLarger,
      blob: outBlob,
      note: grewLarger
        ? '압축 결과가 원본보다 커졌습니다. 품질을 더 낮추거나 원본 파일을 유지하는 것을 권장합니다.'
        : undefined,
    };
  } finally {
    bitmap.close();
  }
}

export async function convertPhotoItem(
  id: string,
  file: File,
  options: {
    outputMime: SupportedImageMime;
    quality: number;
    jpegBgColor: string;
  }
): Promise<ProcessedPhotoResult> {
  const {bytes, mime} = await readAndValidatePhotoFile(file);
  const srcBlob = new Blob([bytes.slice()], {type: mime});
  const {bitmap, width, height} = await decodeImageBitmap(srcBlob);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('브라우저 캔버스 컨텍스트를 생성하지 못했습니다.');
    if (options.outputMime === 'image/jpeg') {
      ctx.fillStyle = options.jpegBgColor || '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    const outBlob = await canvasToBlobChecked(
      canvas,
      options.outputMime,
      options.outputMime === 'image/png' ? undefined : options.quality
    );
    canvas.width = 0;
    canvas.height = 0;

    const ext = mimeToExtension(options.outputMime);
    const grewLarger = outBlob.size > file.size;
    const reductionPercent =
      outBlob.size >= file.size
        ? 0
        : Number((((file.size - outBlob.size) / file.size) * 100).toFixed(1));

    return {
      id,
      originalName: file.name,
      outputName: `${getFileStem(file.name)}.${ext}`,
      origMime: mime,
      outputMime: options.outputMime,
      origBytes: file.size,
      outputBytes: outBlob.size,
      origWidth: width,
      origHeight: height,
      outputWidth: width,
      outputHeight: height,
      reductionPercent,
      grewLarger,
      blob: outBlob,
      note:
        options.outputMime === 'image/jpeg' && mime !== 'image/jpeg'
          ? `투명 영역을 배경색(${options.jpegBgColor})으로 채워 JPG로 변환했습니다.`
          : grewLarger
            ? '변환 후 파일 크기가 원본보다 커졌습니다.'
            : undefined,
    };
  } finally {
    bitmap.close();
  }
}

/* =========================================================================
 * Exact Duplicate Finder (Web Crypto API SHA-256 byte-content comparison)
 * ========================================================================= */
export async function computeSha256Hex(bytes: Uint8Array): Promise<string> {
  const safeCopy = new Uint8Array(bytes.byteLength);
  safeCopy.set(bytes);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', safeCopy);
  const arr = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < arr.length; i += 1) {
    hex += arr[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export interface DuplicatePhotoMeta {
  id: string;
  name: string;
  size: number;
  width: number;
  height: number;
  sha256: string;
  previewUrl?: string;
}

export interface DuplicateGroup {
  hash: string;
  files: DuplicatePhotoMeta[];
  wastedBytes: number;
}

/**
 * Groups items strictly by identical SHA-256 digest (never by filename).
 */
export function groupExactDuplicates(items: DuplicatePhotoMeta[]): {
  groups: DuplicateGroup[];
  duplicateFileCount: number;
  totalWastedBytes: number;
} {
  const byHash = new Map<string, DuplicatePhotoMeta[]>();
  for (const item of items) {
    const list = byHash.get(item.sha256) ?? [];
    list.push(item);
    byHash.set(item.sha256, list);
  }
  const groups: DuplicateGroup[] = [];
  let duplicateFileCount = 0;
  let totalWastedBytes = 0;

  for (const [hash, files] of byHash.entries()) {
    if (files.length >= 2) {
      const sum = files.reduce((s, f) => s + f.size, 0);
      const wasted = Math.max(0, sum - files[0].size);
      duplicateFileCount += files.length - 1;
      totalWastedBytes += wasted;
      groups.push({hash, files, wastedBytes: wasted});
    }
  }
  groups.sort((a, b) => b.wastedBytes - a.wastedBytes);
  return {groups, duplicateFileCount, totalWastedBytes};
}

/* =========================================================================
 * Similar Photo Finder (64-bit Perceptual dHash + Hamming Distance)
 * Zero external AI API or server upload.
 * ========================================================================= */
export function computeDHashFromGray9x8(gray72: number[] | Uint8Array): string {
  if (gray72.length !== 72) {
    throw new Error('dHash input must contain 72 (9x8) luminance values.');
  }
  let bits = '';
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const left = gray72[row * 9 + col];
      const right = gray72[row * 9 + col + 1];
      bits += left < right ? '1' : '0';
    }
  }
  let hex = '';
  for (let i = 0; i < 64; i += 4) {
    hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  }
  return hex;
}

const POPCOUNT_4BIT = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4];

export function hammingDistanceHex64(a: string, b: string): number {
  const len = Math.min(a.length, b.length);
  let dist = 0;
  for (let i = 0; i < len; i += 1) {
    const x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    dist += POPCOUNT_4BIT[x & 0xf];
  }
  return dist;
}

export function hashSimilarityPercent(hashA: string, hashB: string): number {
  const dist = hammingDistanceHex64(hashA, hashB);
  return Math.max(0, Math.min(100, Math.round(((64 - dist) / 64) * 100)));
}

export async function computePhotoDHash(bitmap: ImageBitmap): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 9;
  canvas.height = 8;
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) throw new Error('지문 계산용 캔버스를 생성하지 못했습니다.');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 9, 8);
  ctx.drawImage(bitmap, 0, 0, 9, 8);
  const imgData = ctx.getImageData(0, 0, 9, 8).data;
  canvas.width = 0;
  canvas.height = 0;
  const gray = new Float32Array(72);
  for (let i = 0; i < 72; i += 1) {
    const r = imgData[i * 4];
    const g = imgData[i * 4 + 1];
    const b = imgData[i * 4 + 2];
    gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }
  return computeDHashFromGray9x8(Array.from(gray));
}

export interface SimilarPhotoItem {
  id: string;
  name: string;
  size: number;
  width: number;
  height: number;
  sha256: string;
  dHash: string;
  previewUrl?: string;
}

export interface SimilarPhotoGroup {
  groupId: number;
  items: SimilarPhotoItem[];
  minSimilarity: number;
  maxSimilarity: number;
  containsExactDuplicate: boolean;
  pairs: Array<{aId: string; bId: string; similarity: number; isExact: boolean}>;
}

export function groupSimilarPhotos(
  items: SimilarPhotoItem[],
  thresholdPercent: number
): SimilarPhotoGroup[] {
  const n = items.length;
  const parent = Array.from({length: n}, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };

  const matchedPairs: Array<{a: number; b: number; similarity: number; isExact: boolean}> = [];
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const isExact = items[i].sha256 === items[j].sha256;
      const similarity = isExact ? 100 : hashSimilarityPercent(items[i].dHash, items[j].dHash);
      if (similarity >= thresholdPercent) {
        union(i, j);
        matchedPairs.push({a: i, b: j, similarity, isExact});
      }
    }
  }

  const buckets = new Map<number, number[]>();
  for (let i = 0; i < n; i += 1) {
    const root = find(i);
    const list = buckets.get(root) ?? [];
    list.push(i);
    buckets.set(root, list);
  }

  const groups: SimilarPhotoGroup[] = [];
  let gid = 1;
  for (const [root, indices] of buckets.entries()) {
    if (indices.length < 2) continue;
    const groupPairs = matchedPairs
      .filter((p) => find(p.a) === root)
      .map((p) => ({
        aId: items[p.a].id,
        bId: items[p.b].id,
        similarity: p.similarity,
        isExact: p.isExact,
      }));
    const sims = groupPairs.map((p) => p.similarity);
    groups.push({
      groupId: gid++,
      items: indices.map((idx) => items[idx]),
      minSimilarity: sims.length ? Math.min(...sims) : 100,
      maxSimilarity: sims.length ? Math.max(...sims) : 100,
      containsExactDuplicate: groupPairs.some((p) => p.isExact),
      pairs: groupPairs,
    });
  }
  groups.sort((a, b) => b.maxSimilarity - a.maxSimilarity);
  return groups;
}

/* =========================================================================
 * Batch Photo Renamer (supports commonName override + safe collision prevention)
 * ========================================================================= */
export interface PhotoRenameOptions extends RenameOptions {
  useCommonName: boolean;
  commonName: string;
}

export function buildPhotoRenamePlan(
  files: Array<{name: string; size: number}>,
  options: PhotoRenameOptions
): {rows: RenamedFilePreview[]; duplicateCount: number} {
  if (options.useCommonName && options.commonName.trim()) {
    const cleanCommon = sanitizeFileName(options.commonName.trim(), 'photo');
    // Replace original stem with common name while preserving original extension
    const virtualFiles = files.map((f) => {
      const dot = f.name.lastIndexOf('.');
      const ext = dot > 0 && dot < f.name.length - 1 ? f.name.slice(dot) : '';
      return {name: `${cleanCommon}${ext}`, size: f.size};
    });
    const plan = buildRenamedFiles(virtualFiles, {
      ...options,
      findText: '',
      replaceText: '',
      preserveExtension: true,
    });
    return {
      duplicateCount: plan.duplicateCount,
      rows: plan.rows.map((r, i) => ({
        ...r,
        originalName: files[i].name,
      })),
    };
  }
  return buildRenamedFiles(files, options);
}

/**
 * Ensures ZIP entries never overwrite each other (case-insensitive collision check).
 */
export function resolveUniqueZipNames(rawNames: string[]): string[] {
  const used = new Set<string>();
  return rawNames.map((raw, idx) => {
    const clean = sanitizeFileName(raw, `photo_${idx + 1}`);
    const dot = clean.lastIndexOf('.');
    const stem = dot > 0 ? clean.slice(0, dot) : clean;
    const ext = dot > 0 ? clean.slice(dot) : '';
    let candidate = clean;
    let counter = 2;
    while (used.has(candidate.toLowerCase())) {
      candidate = `${stem}_${counter}${ext}`;
      counter += 1;
    }
    used.add(candidate.toLowerCase());
    return candidate;
  });
}

export async function downloadPhotosAsZip(
  items: Array<{name: string; blob: Blob}>,
  zipFileName: string
): Promise<void> {
  const uniqueNames = resolveUniqueZipNames(items.map((i) => i.name));
  const entries: ZipFileEntry[] = [];
  for (let i = 0; i < items.length; i += 1) {
    const ab = await items[i].blob.arrayBuffer();
    entries.push({name: uniqueNames[i], data: new Uint8Array(ab)});
  }
  const zipBlob = createZipBlob(entries);
  downloadBlobSafe(zipBlob, sanitizeFileName(zipFileName, 'infokit-photos.zip'));
}

/* =========================================================================
 * Contact Sheet Renderer
 * ========================================================================= */
export interface ContactSheetOptions {
  columns: number;
  gap: number;
  padding: number;
  cellWidth: number;
  cellAspect: '4:3' | '1:1' | '16:9';
  bgColor: string;
  showFileNames: boolean;
  outputMime: 'image/jpeg' | 'image/png';
  quality: number;
}

function truncateCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (ctx.measureText(`${text.slice(0, mid)}…`).width <= maxWidth) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return `${text.slice(0, Math.max(1, lo))}…`;
}

function isDarkHexColor(hex: string): boolean {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 130;
}

export async function renderContactSheetBlob(
  files: File[],
  options: ContactSheetOptions,
  onProgress?: (cur: number, tot: number) => void,
  signal?: AbortSignal
): Promise<{blob: Blob; width: number; height: number}> {
  if (files.length === 0) {
    throw new Error('모아볼 사진을 1장 이상 추가해 주세요.');
  }
  const cols = Math.max(1, Math.min(8, Math.round(options.columns)));
  const rows = Math.ceil(files.length / cols);
  const cellW = Math.max(120, Math.min(600, Math.round(options.cellWidth)));
  const cellH =
    options.cellAspect === '1:1'
      ? cellW
      : options.cellAspect === '16:9'
        ? Math.round((cellW * 9) / 16)
        : Math.round((cellW * 3) / 4);
  const labelH = options.showFileNames ? 28 : 0;
  const gap = Math.max(0, Math.min(48, Math.round(options.gap)));
  const pad = Math.max(0, Math.min(64, Math.round(options.padding)));

  const totalW = pad * 2 + cols * cellW + (cols - 1) * gap;
  const totalH = pad * 2 + rows * (cellH + labelH) + (rows - 1) * gap;
  if (
    totalW > PHOTO_STUDIO_LIMITS.MAX_CANVAS_SIDE ||
    totalH > PHOTO_STUDIO_LIMITS.MAX_CANVAS_SIDE
  ) {
    throw new Error(
      `모아보기 이미지 크기(${totalW}×${totalH}px)가 브라우저 한도를 초과했습니다. 열 수나 셀 크기를 줄여 주세요.`
    );
  }

  const canvas = document.createElement('canvas');
  canvas.width = totalW;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('캔버스 컨텍스트를 생성하지 못했습니다.');

  ctx.fillStyle = options.bgColor || '#FFFFFF';
  ctx.fillRect(0, 0, totalW, totalH);
  const darkBg = isDarkHexColor(options.bgColor || '#FFFFFF');
  ctx.font = '600 13px sans-serif';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < files.length; i += 1) {
    if (signal?.aborted) {
      canvas.width = 0;
      canvas.height = 0;
      throw new Error('작업이 취소되었습니다.');
    }
    const f = files[i];
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = pad + c * (cellW + gap);
    const y = pad + r * (cellH + labelH + gap);

    // Subtle frame box
    ctx.fillStyle = darkBg ? 'rgba(255,255,255,0.08)' : '#F1F5F9';
    ctx.fillRect(x, y, cellW, cellH);

    const {bytes, mime} = await readAndValidatePhotoFile(f);
    const {bitmap, width: bw, height: bh} = await decodeImageBitmap(
      new Blob([bytes.slice()], {type: mime})
    );
    try {
      const scale = Math.min(cellW / bw, cellH / bh);
      const dw = bw * scale;
      const dh = bh * scale;
      const dx = x + (cellW - dw) / 2;
      const dy = y + (cellH - dh) / 2;
      ctx.drawImage(bitmap, dx, dy, dw, dh);
    } finally {
      bitmap.close();
    }

    if (options.showFileNames) {
      ctx.fillStyle = darkBg ? '#E2E8F0' : '#1E293B';
      const label = truncateCanvasText(ctx, f.name, cellW - 4);
      ctx.fillText(label, x + 2, y + cellH + labelH / 2);
    }
    onProgress?.(i + 1, files.length);
  }

  const blob = await canvasToBlobChecked(
    canvas,
    options.outputMime,
    options.outputMime === 'image/png' ? undefined : options.quality
  );
  canvas.width = 0;
  canvas.height = 0;
  return {blob, width: totalW, height: totalH};
}
