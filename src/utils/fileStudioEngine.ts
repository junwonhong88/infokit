import type {PDFRawStream as PdfLibRawStream, PDFRef as PdfLibRef} from 'pdf-lib';
import {
  PDF_LIMITS,
  formatByteSize,
  inspectPdfBytes,
  mergePdfBuffers,
  parsePageRanges,
  splitPdfExtractRange,
  splitPdfPerPage,
  detectImageFormat,
  imagesToPdf,
} from './pdfTools';

export {
  PDF_LIMITS,
  formatByteSize,
  inspectPdfBytes,
  mergePdfBuffers,
  parsePageRanges,
  splitPdfExtractRange,
  splitPdfPerPage,
  detectImageFormat,
  imagesToPdf,
};

export const FILE_STUDIO_LIMITS = {
  ...PDF_LIMITS,
  MAX_MERGE_FILES: 30,
  MAX_THUMB_PAGES_SPLIT: 60,
  MAX_THUMB_PAGES_ORGANIZER: 80,
  MAX_PDF_TO_IMAGE_PAGES: 30,
  MAX_COMPRESS_RASTER_PAGES: 30,
  MAX_RENAME_FILES: 500,
};

export function sanitizeFileName(raw: string, fallback = 'document'): string {
  const cleaned = raw
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '');
  return cleaned || fallback;
}

export function stripPdfExt(name: string): string {
  return sanitizeFileName(name.replace(/\.pdf$/i, ''), 'document');
}

export function validatePdfFile(file: {name: string; size: number; type?: string}): string | null {
  const isPdfExt = /\.pdf$/i.test(file.name);
  const isPdfMime = !file.type || file.type === 'application/pdf';
  if (!isPdfExt && !isPdfMime) {
    return `"${sanitizeFileName(file.name)}"은(는) PDF 파일이 아닙니다. .pdf 파일만 선택해 주세요.`;
  }
  if (!isPdfExt && file.type && file.type !== 'application/pdf') {
    return `"${sanitizeFileName(file.name)}"은(는) 지원하지 않는 파일 형식입니다.`;
  }
  if (file.size === 0) {
    return `"${sanitizeFileName(file.name)}"은(는) 빈 파일입니다.`;
  }
  if (file.size > FILE_STUDIO_LIMITS.MAX_FILE_BYTES) {
    return `"${sanitizeFileName(file.name)}" 용량(${formatByteSize(file.size)})이 개별 최대 한도(${formatByteSize(FILE_STUDIO_LIMITS.MAX_FILE_BYTES)})를 초과했습니다.`;
  }
  return null;
}

export function validateImageFile(file: {name: string; size: number; type?: string}): string | null {
  const okExt = /\.(jpe?g|png)$/i.test(file.name);
  const okMime =
    file.type === 'image/jpeg' || file.type === 'image/jpg' || file.type === 'image/png';
  if (!okExt && !okMime) {
    return `"${sanitizeFileName(file.name)}"은(는) 지원하지 않는 이미지 형식입니다. JPG 또는 PNG 파일만 선택해 주세요.`;
  }
  if (file.size === 0) {
    return `"${sanitizeFileName(file.name)}"은(는) 빈 파일입니다.`;
  }
  if (file.size > FILE_STUDIO_LIMITS.MAX_FILE_BYTES) {
    return `"${sanitizeFileName(file.name)}" 용량이 최대 한도(${formatByteSize(FILE_STUDIO_LIMITS.MAX_FILE_BYTES)})를 초과했습니다.`;
  }
  return null;
}

export function toFriendlyStudioError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  if (lower.includes('abort') || lower.includes('취소')) {
    return '작업이 취소되었습니다.';
  }
  if (
    lower.includes('encrypt') ||
    lower.includes('password') ||
    lower.includes('암호')
  ) {
    return '암호(비밀번호)로 보호된 PDF 파일입니다. 암호를 해제한 사본으로 다시 시도해 주세요.';
  }
  if (
    lower.includes('invalid pdf') ||
    lower.includes('no pdf header') ||
    lower.includes('손상') ||
    lower.includes('parse')
  ) {
    return 'PDF 파일이 손상되었거나 올바른 PDF 형식이 아닙니다.';
  }
  return msg || '파일 처리 중 오류가 발생했습니다.';
}

export function downloadBlobSafe(blob: Blob, rawFileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = sanitizeFileName(rawFileName, 'output');
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadBytesSafe(bytes: Uint8Array, fileName: string, mime = 'application/pdf'): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  downloadBlobSafe(new Blob([copy], {type: mime}), fileName);
}

async function loadPdfJs() {
  const pdfjsLib = await import('pdfjs-dist');
  const workerMod = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;
  return pdfjsLib;
}

export interface PdfThumbnailItem {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
}

export async function renderPdfThumbnails(
  bytes: Uint8Array,
  options: {maxPages: number; scale?: number},
  onProgress?: (current: number, total: number) => void,
  signal?: AbortSignal
): Promise<{totalPages: number; thumbnails: PdfThumbnailItem[]}> {
  const pdfjsLib = await loadPdfJs();
  const dataCopy = new Uint8Array(bytes.byteLength);
  dataCopy.set(bytes);
  const loadingTask = pdfjsLib.getDocument({data: dataCopy});
  const pdf = await loadingTask.promise;
  try {
    const totalPages = pdf.numPages;
    const cap = Math.min(totalPages, options.maxPages);
    const scale = options.scale ?? 0.35;
    const thumbnails: PdfThumbnailItem[] = [];

    for (let i = 1; i <= cap; i += 1) {
      if (signal?.aborted) {
        throw new Error('취소되었습니다.');
      }
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({scale});
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.ceil(viewport.width));
      canvas.height = Math.max(1, Math.ceil(viewport.height));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({canvasContext: ctx, viewport, canvas}).promise;
        thumbnails.push({
          pageNumber: i,
          dataUrl: canvas.toDataURL('image/jpeg', 0.78),
          width: viewport.width,
          height: viewport.height,
        });
      }
      page.cleanup();
      canvas.width = 0;
      canvas.height = 0;
      onProgress?.(i, cap);
    }

    return {totalPages, thumbnails};
  } finally {
    await loadingTask.destroy();
  }
}

export interface RenderedPdfImage {
  pageNumber: number;
  fileName: string;
  blob: Blob;
  width: number;
  height: number;
}

export async function renderPdfPagesToImages(
  bytes: Uint8Array,
  pageNumbers: number[],
  baseName: string,
  options: {format: 'png' | 'jpeg'; scale: number; quality: number},
  onProgress?: (current: number, total: number) => void,
  signal?: AbortSignal
): Promise<RenderedPdfImage[]> {
  if (pageNumbers.length === 0) {
    throw new Error('추출할 페이지를 1개 이상 지정해 주세요.');
  }
  if (pageNumbers.length > FILE_STUDIO_LIMITS.MAX_PDF_TO_IMAGE_PAGES) {
    throw new Error(
      `한 번에 최대 ${FILE_STUDIO_LIMITS.MAX_PDF_TO_IMAGE_PAGES}페이지까지 이미지로 변환할 수 있습니다.`
    );
  }

  const pdfjsLib = await loadPdfJs();
  const dataCopy = new Uint8Array(bytes.byteLength);
  dataCopy.set(bytes);
  const loadingTask = pdfjsLib.getDocument({data: dataCopy});
  const pdf = await loadingTask.promise;
  try {
    const cleanBase = stripPdfExt(baseName);
    const mime = options.format === 'jpeg' ? 'image/jpeg' : 'image/png';
    const ext = options.format === 'jpeg' ? 'jpg' : 'png';
    const quality = Math.max(0.25, Math.min(1, options.quality));
    const results: RenderedPdfImage[] = [];

    for (let idx = 0; idx < pageNumbers.length; idx += 1) {
      if (signal?.aborted) {
        throw new Error('취소되었습니다.');
      }
      const pNum = pageNumbers[idx];
      if (pNum < 1 || pNum > pdf.numPages) {
        throw new Error(`페이지 ${pNum}번은 전체 ${pdf.numPages}페이지 범위를 벗어났습니다.`);
      }
      const page = await pdf.getPage(pNum);
      const viewport = page.getViewport({scale: options.scale});
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.ceil(viewport.width));
      canvas.height = Math.max(1, Math.ceil(viewport.height));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (options.format === 'jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        await page.render({canvasContext: ctx, viewport, canvas}).promise;
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, mime, options.format === 'jpeg' ? quality : undefined)
        );
        if (blob) {
          results.push({
            pageNumber: pNum,
            fileName: `${cleanBase}_p${String(pNum).padStart(2, '0')}.${ext}`,
            blob,
            width: canvas.width,
            height: canvas.height,
          });
        }
      }
      page.cleanup();
      canvas.width = 0;
      canvas.height = 0;
      onProgress?.(idx + 1, pageNumbers.length);
    }

    return results;
  } finally {
    await loadingTask.destroy();
  }
}

export interface OrganizePageSpec {
  pageNumber: number; // 1-based original page index
  rotationDelta: number; // 0, 90, 180, 270
}

export async function organizePdfPages(
  bytes: Uint8Array,
  specs: OrganizePageSpec[],
  onProgress?: (current: number, total: number) => void
): Promise<{pdfBytes: Uint8Array; pageCount: number}> {
  if (specs.length === 0) {
    throw new Error('저장할 페이지가 1개 이상 있어야 합니다.');
  }
  const {PDFDocument, degrees} = await import('pdf-lib');
  const srcDoc = await PDFDocument.load(bytes);
  const maxPage = srcDoc.getPageCount();
  for (const spec of specs) {
    if (spec.pageNumber < 1 || spec.pageNumber > maxPage) {
      throw new Error(`페이지 ${spec.pageNumber}번은 전체 ${maxPage}페이지 범위를 벗어났습니다.`);
    }
  }

  const outDoc = await PDFDocument.create();
  for (let i = 0; i < specs.length; i += 1) {
    const spec = specs[i];
    const [copied] = await outDoc.copyPages(srcDoc, [spec.pageNumber - 1]);
    const currentAngle = copied.getRotation().angle || 0;
    const nextAngle = ((currentAngle + spec.rotationDelta) % 360 + 360) % 360;
    copied.setRotation(degrees(nextAngle));
    outDoc.addPage(copied);
    onProgress?.(i + 1, specs.length);
  }
  const pdfBytes = await outDoc.save({useObjectStreams: true});
  return {pdfBytes, pageCount: outDoc.getPageCount()};
}

export interface MultiRangeOutput {
  label: string;
  fileName: string;
  pageCount: number;
  pdfBytes: Uint8Array;
}

export async function splitPdfMultiRanges(
  bytes: Uint8Array,
  multiSpec: string,
  baseName: string,
  onProgress?: (current: number, total: number) => void
): Promise<MultiRangeOutput[]> {
  const parts = multiSpec
    .split(/[;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) {
    throw new Error('분할할 구간을 세미콜론(;)으로 구분해 입력해 주세요. 예: 1-2; 3-5');
  }

  const {PDFDocument} = await import('pdf-lib');
  const srcDoc = await PDFDocument.load(bytes);
  const totalPages = srcDoc.getPageCount();
  const cleanBase = stripPdfExt(baseName);
  const outputs: MultiRangeOutput[] = [];

  for (let i = 0; i < parts.length; i += 1) {
    const rangeLabel = parts[i];
    const pages = parsePageRanges(rangeLabel, totalPages);
    const outDoc = await PDFDocument.create();
    const copied = await outDoc.copyPages(
      srcDoc,
      pages.map((p) => p - 1)
    );
    for (const p of copied) {
      outDoc.addPage(p);
    }
    const pdfBytes = await outDoc.save({useObjectStreams: true});
    const safeTag = rangeLabel.replace(/[^0-9,-]/g, '_');
    outputs.push({
      label: `${rangeLabel} (${pages.length}쪽)`,
      fileName: `${cleanBase}_part${i + 1}_${safeTag}.pdf`,
      pageCount: pages.length,
      pdfBytes,
    });
    onProgress?.(i + 1, parts.length);
  }

  return outputs;
}

export interface PdfCompressOptions {
  mode: 'image-only' | 'lossless' | 'raster';
  quality: number; // 0.3 ~ 0.92
  rasterScale?: number; // 1.0 ~ 1.8
}

export interface PdfCompressResult {
  mode: PdfCompressOptions['mode'];
  beforeBytes: number;
  afterBytes: number;
  reductionPercent: number;
  keptOriginal: boolean;
  recompressedImagesCount: number;
  totalJpegImagesFound: number;
  processedPages: number;
  totalPages: number;
  pdfBytes: Uint8Array;
  message: string;
}

async function recompressJpegBytesInBrowser(
  jpegBytes: Uint8Array,
  quality: number
): Promise<Uint8Array | null> {
  const copy = new Uint8Array(jpegBytes.byteLength);
  copy.set(jpegBytes);
  const blob = new Blob([copy], {type: 'image/jpeg'});
  const imgBitmap = await createImageBitmap(blob);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = imgBitmap.width;
    canvas.height = imgBitmap.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(imgBitmap, 0, 0);
    const outBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', Math.max(0.3, Math.min(0.92, quality)))
    );
    canvas.width = 0;
    canvas.height = 0;
    if (!outBlob) return null;
    return new Uint8Array(await outBlob.arrayBuffer());
  } finally {
    imgBitmap.close();
  }
}

export async function compressPdfSmart(
  bytes: Uint8Array,
  options: PdfCompressOptions,
  onProgress?: (current: number, total: number) => void,
  signal?: AbortSignal
): Promise<PdfCompressResult> {
  const beforeBytes = bytes.byteLength;
  const {PDFDocument, PDFDict, PDFName, PDFRawStream} = await import('pdf-lib');

  if (options.mode === 'lossless') {
    const src = await PDFDocument.load(bytes);
    const totalPages = src.getPageCount();
    onProgress?.(1, 2);
    const out = await src.save({useObjectStreams: true, addDefaultPage: false});
    onProgress?.(2, 2);
    const afterBytes = out.byteLength;
    const keptOriginal = afterBytes >= beforeBytes;
    const reductionPercent = keptOriginal
      ? 0
      : Number((((beforeBytes - afterBytes) / beforeBytes) * 100).toFixed(1));
    return {
      mode: 'lossless',
      beforeBytes,
      afterBytes: keptOriginal ? beforeBytes : afterBytes,
      reductionPercent,
      keptOriginal,
      recompressedImagesCount: 0,
      totalJpegImagesFound: 0,
      processedPages: totalPages,
      totalPages,
      pdfBytes: keptOriginal ? bytes : out,
      message: keptOriginal
        ? '이미 최적 구조로 저장된 PDF여서 무손실 재패킹으로 용량이 줄지 않았습니다. 원본 유지를 권장합니다.'
        : `텍스트·벡터 품질을 그대로 유지하면서 ${formatByteSize(beforeBytes)} → ${formatByteSize(afterBytes)} (${reductionPercent}% 감소)로 최적화했습니다.`,
    };
  }

  if (options.mode === 'image-only') {
    const src = await PDFDocument.load(bytes);
    const totalPages = src.getPageCount();
    const visitedRefs = new Set<string>();
    const imageRefs: Array<{
      refKey: string;
      stream: PdfLibRawStream;
      ref: PdfLibRef;
    }> = [];

    // Collect unique embedded JPEG XObjects without touching text/vectors
    const enumObjects = src.context.enumerateIndirectObjects();
    for (const [ref, obj] of enumObjects) {
      if (!(obj instanceof PDFRawStream)) continue;
      const dict = obj.dict;
      if (!(dict instanceof PDFDict)) continue;
      const subtype = dict.get(PDFName.of('Subtype'));
      if (!subtype || subtype.toString() !== '/Image') continue;
      const filter = dict.get(PDFName.of('Filter'));
      if (!filter || filter.toString() !== '/DCTDecode') continue;
      const key = ref.toString();
      if (!visitedRefs.has(key)) {
        visitedRefs.add(key);
        imageRefs.push({refKey: key, stream: obj, ref});
      }
    }

    let recompressedCount = 0;
    for (let i = 0; i < imageRefs.length; i += 1) {
      if (signal?.aborted) throw new Error('취소되었습니다.');
      const entry = imageRefs[i];
      const origContents = entry.stream.contents;
      if (origContents.byteLength > 8 * 1024) {
        try {
          const nextJpeg = await recompressJpegBytesInBrowser(origContents, options.quality);
          if (nextJpeg && nextJpeg.byteLength < origContents.byteLength) {
            const newStream = src.context.stream(nextJpeg, {
              Type: 'XObject',
              Subtype: 'Image',
              Width: entry.stream.dict.get(PDFName.of('Width')),
              Height: entry.stream.dict.get(PDFName.of('Height')),
              ColorSpace: entry.stream.dict.get(PDFName.of('ColorSpace')) ?? PDFName.of('DeviceRGB'),
              BitsPerComponent: entry.stream.dict.get(PDFName.of('BitsPerComponent')) ?? 8,
              Filter: 'DCTDecode',
            });
            src.context.assign(entry.ref, newStream);
            recompressedCount += 1;
          }
        } catch {
          // Keep original image stream untouched on decode failure
        }
      }
      onProgress?.(i + 1, Math.max(1, imageRefs.length));
    }

    const out = await src.save({useObjectStreams: true, addDefaultPage: false});
    const afterBytes = out.byteLength;
    const keptOriginal = afterBytes >= beforeBytes;
    const reductionPercent = keptOriginal
      ? 0
      : Number((((beforeBytes - afterBytes) / beforeBytes) * 100).toFixed(1));

    let message: string;
    if (imageRefs.length === 0) {
      message =
        '이 PDF에는 재압축 가능한 내장 JPEG 이미지가 없습니다(순수 텍스트·벡터 또는 Flate/JBIG2/JPX 이미지). 텍스트 품질 보존을 위해 원본을 유지합니다.';
    } else if (keptOriginal) {
      message = `내장 JPEG 이미지 ${imageRefs.length}개 중 ${recompressedCount}개를 재압축했지만 최종 크기가 원본보다 줄지 않았습니다. 원본을 유지하세요.`;
    } else {
      message = `텍스트·벡터를 보존한 채 내장 JPEG 이미지 ${imageRefs.length}개 중 ${recompressedCount}개를 재압축해 ${formatByteSize(beforeBytes)} → ${formatByteSize(afterBytes)} (${reductionPercent}% 감소)로 줄였습니다.`;
    }

    return {
      mode: 'image-only',
      beforeBytes,
      afterBytes: keptOriginal ? beforeBytes : afterBytes,
      reductionPercent,
      keptOriginal,
      recompressedImagesCount: recompressedCount,
      totalJpegImagesFound: imageRefs.length,
      processedPages: totalPages,
      totalPages,
      pdfBytes: keptOriginal ? bytes : out,
      message,
    };
  }

  // Explicit opt-in raster compression (warns text becomes non-selectable images)
  const pdfjsLib = await loadPdfJs();
  const dataCopy = new Uint8Array(bytes.byteLength);
  dataCopy.set(bytes);
  const loadingTask = pdfjsLib.getDocument({data: dataCopy});
  const pdf = await loadingTask.promise;
  try {
    const totalPages = pdf.numPages;
    const cap = Math.min(totalPages, FILE_STUDIO_LIMITS.MAX_COMPRESS_RASTER_PAGES);
    const scale = options.rasterScale ?? 1.2;
    const outDoc = await PDFDocument.create();

    for (let i = 1; i <= cap; i += 1) {
      if (signal?.aborted) throw new Error('취소되었습니다.');
      const page = await pdf.getPage(i);
      const origVp = page.getViewport({scale: 1});
      const renderVp = page.getViewport({scale});
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.ceil(renderVp.width));
      canvas.height = Math.max(1, Math.ceil(renderVp.height));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({canvasContext: ctx, viewport: renderVp, canvas}).promise;
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/jpeg', Math.max(0.3, Math.min(0.92, options.quality)))
        );
        if (blob) {
          const jpg = await outDoc.embedJpg(await blob.arrayBuffer());
          const p = outDoc.addPage([origVp.width, origVp.height]);
          p.drawImage(jpg, {x: 0, y: 0, width: origVp.width, height: origVp.height});
        }
      }
      page.cleanup();
      canvas.width = 0;
      canvas.height = 0;
      onProgress?.(i, cap);
    }

    const out = await outDoc.save({useObjectStreams: true});
    const afterBytes = out.byteLength;
    const keptOriginal = afterBytes >= beforeBytes;
    const reductionPercent = keptOriginal
      ? 0
      : Number((((beforeBytes - afterBytes) / beforeBytes) * 100).toFixed(1));
    return {
      mode: 'raster',
      beforeBytes,
      afterBytes: keptOriginal ? beforeBytes : afterBytes,
      reductionPercent,
      keptOriginal,
      recompressedImagesCount: cap,
      totalJpegImagesFound: cap,
      processedPages: cap,
      totalPages,
      pdfBytes: keptOriginal ? bytes : out,
      message: keptOriginal
        ? `전체 이미지화 결과(${formatByteSize(afterBytes)})가 원본(${formatByteSize(beforeBytes)})보다 작아지지 않았습니다. 원본을 유지하거나 품질·배율을 낮춰 보세요.`
        : `주의: 텍스트가 이미지로 변환되었습니다(${cap}/${totalPages}쪽). ${formatByteSize(beforeBytes)} → ${formatByteSize(afterBytes)} (${reductionPercent}% 감소).`,
    };
  } finally {
    await loadingTask.destroy();
  }
}

/* =========================================================================
 * Batch File Renamer Engine (pure metadata transform, zero overwrite)
 * ========================================================================= */
export type RenameDateFormat = 'none' | 'YYYY-MM-DD' | 'YYYYMMDD' | 'YYMMDD';

export interface RenameOptions {
  prefix: string;
  suffix: string;
  useNumbering: boolean;
  startNumber: number;
  padDigits: number;
  numberPosition: 'end' | 'start';
  dateFormat: RenameDateFormat;
  dateValue: string; // YYYY-MM-DD
  findText: string;
  replaceText: string;
  preserveExtension: boolean;
  separator: string;
}

export interface RenamedFilePreview {
  index: number;
  originalName: string;
  size: number;
  newName: string;
  isDuplicate: boolean;
  wasSanitized: boolean;
}

function splitFileNameParts(fileName: string): {stem: string; ext: string} {
  const dotIdx = fileName.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx === fileName.length - 1) {
    return {stem: fileName, ext: ''};
  }
  return {
    stem: fileName.slice(0, dotIdx),
    ext: fileName.slice(dotIdx),
  };
}

function formatRenameDate(isoDate: string, fmt: RenameDateFormat): string {
  if (fmt === 'none') return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return '';
  const [, yyyy, mm, dd] = match;
  if (fmt === 'YYYY-MM-DD') return `${yyyy}-${mm}-${dd}`;
  if (fmt === 'YYYYMMDD') return `${yyyy}${mm}${dd}`;
  return `${yyyy.slice(2)}${mm}${dd}`;
}

export function buildRenamedFiles(
  files: Array<{name: string; size: number}>,
  options: RenameOptions
): {rows: RenamedFilePreview[]; duplicateCount: number} {
  const datePart = formatRenameDate(options.dateValue, options.dateFormat);
  const sep = options.separator;
  const start = Number.isFinite(options.startNumber) ? Math.max(0, Math.floor(options.startNumber)) : 1;
  const pad = Number.isFinite(options.padDigits) ? Math.max(1, Math.min(6, Math.floor(options.padDigits))) : 2;

  const rawRows = files.map((file, i) => {
    const {stem, ext} = options.preserveExtension
      ? splitFileNameParts(file.name)
      : {stem: file.name, ext: ''};

    let baseStem = stem;
    if (options.findText) {
      baseStem = baseStem.split(options.findText).join(options.replaceText);
    }

    const seq = options.useNumbering ? String(start + i).padStart(pad, '0') : '';
    const pieces: string[] = [];
    if (options.useNumbering && options.numberPosition === 'start' && seq) pieces.push(seq);
    if (datePart) pieces.push(datePart);
    if (options.prefix.trim()) pieces.push(options.prefix.trim());
    if (baseStem.trim()) pieces.push(baseStem.trim());
    if (options.suffix.trim()) pieces.push(options.suffix.trim());
    if (options.useNumbering && options.numberPosition === 'end' && seq) pieces.push(seq);

    const joinedStem = pieces.join(sep || '');
    const sanitizedStem = sanitizeFileName(joinedStem, `file_${i + 1}`);
    const wasSanitized = joinedStem.trim() !== sanitizedStem;
    const newName = `${sanitizedStem}${ext}`;

    return {
      index: i + 1,
      originalName: file.name,
      size: file.size,
      newName,
      isDuplicate: false,
      wasSanitized,
    };
  });

  const freq = new Map<string, number>();
  for (const r of rawRows) {
    const key = r.newName.toLowerCase();
    freq.set(key, (freq.get(key) ?? 0) + 1);
  }

  let duplicateCount = 0;
  for (const r of rawRows) {
    if ((freq.get(r.newName.toLowerCase()) ?? 0) > 1) {
      r.isDuplicate = true;
      duplicateCount += 1;
    }
  }

  return {rows: rawRows, duplicateCount};
}

function escapeCsvCell(val: string): string {
  const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildRenameManifestCsv(rows: RenamedFilePreview[]): string {
  const header = ['순번', '원본 파일명', '변경 후 파일명', '크기(Bytes)', '중복 여부'].join(',');
  const lines = rows.map((r) =>
    [
      String(r.index),
      escapeCsvCell(r.originalName),
      escapeCsvCell(r.newName),
      String(r.size),
      r.isDuplicate ? '중복' : '정상',
    ].join(',')
  );
  return `\uFEFF${[header, ...lines].join('\r\n')}`;
}

export function buildRenameShellScript(rows: RenamedFilePreview[], platform: 'sh' | 'ps1'): string {
  if (platform === 'ps1') {
    const esc = (s: string) => s.replace(/'/g, "''");
    return [
      '# Infokit File Studio - PowerShell Safe Rename Script',
      '# 실행 전 대상 폴더에서 백업 사본을 확인하세요. 중복 대상은 건너뜁니다.',
      ...rows
        .filter((r) => r.originalName !== r.newName && !r.isDuplicate)
        .map(
          (r) =>
            `if ((Test-Path -LiteralPath '${esc(r.originalName)}') -and -not (Test-Path -LiteralPath '${esc(r.newName)}')) { Rename-Item -LiteralPath '${esc(r.originalName)}' -NewName '${esc(r.newName)}' }`
        ),
    ].join('\r\n');
  }
  const esc = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;
  return [
    '#!/usr/bin/env bash',
    '# Infokit File Studio - macOS/Linux Safe Rename Script',
    '# 대상 폴더에서 실행하세요. 기존 파일은 덮어쓰지 않습니다 (mv -n).',
    ...rows
      .filter((r) => r.originalName !== r.newName && !r.isDuplicate)
      .map((r) => `[ -e ${esc(r.originalName)} ] && [ ! -e ${esc(r.newName)} ] && mv -n -- ${esc(r.originalName)} ${esc(r.newName)}`),
  ].join('\n');
}
