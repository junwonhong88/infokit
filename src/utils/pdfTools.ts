import type {ImagePdfOptions} from '../types/stage3DocWork';

export const PDF_LIMITS = {
  MAX_FILE_BYTES: 50 * 1024 * 1024, // 50MB
  MAX_TOTAL_BYTES: 100 * 1024 * 1024, // 100MB
  MAX_TOTAL_PAGES: 500,
  MAX_PER_PAGE_SPLIT: 100,
  MAX_IMAGES: 60,
  MAX_IMAGE_TOTAL_BYTES: 80 * 1024 * 1024,
};

function toFriendlyPdfError(err: unknown): Error {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  if (
    msg.includes('encrypt') ||
    msg.includes('password') ||
    msg.includes('userpassword') ||
    msg.includes('ownerpassword')
  ) {
    return new Error(
      '암호(비밀번호)로 보호된 PDF 파일입니다. 브라우저 내 처리에서는 보안을 위해 암호를 해제한 PDF 파일만 사용할 수 있습니다.'
    );
  }
  return new Error(
    'PDF 파일을 읽을 수 없습니다. 파일이 손상되었거나 올바른 PDF 형식이 아닙니다.'
  );
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function inspectPdfBytes(bytes: Uint8Array): Promise<{pageCount: number}> {
  if (bytes.byteLength === 0) {
    throw new Error('빈 PDF 파일은 처리할 수 없습니다.');
  }
  if (bytes.byteLength > PDF_LIMITS.MAX_FILE_BYTES) {
    throw new Error(
      `파일 크기가 너무 큽니다. 개별 PDF는 최대 ${formatByteSize(PDF_LIMITS.MAX_FILE_BYTES)}까지 지원합니다.`
    );
  }
  const {PDFDocument} = await import('pdf-lib');
  try {
    const doc = await PDFDocument.load(bytes);
    const pageCount = doc.getPageCount();
    if (pageCount <= 0) {
      throw new Error('페이지가 없는 PDF 파일입니다.');
    }
    return {pageCount};
  } catch (err) {
    if (err instanceof Error && err.message.includes('페이지가 없는')) {
      throw err;
    }
    throw toFriendlyPdfError(err);
  }
}

export async function mergePdfBuffers(
  files: Array<{name: string; bytes: Uint8Array}>
): Promise<{pdfBytes: Uint8Array; pageCount: number}> {
  if (files.length === 0) {
    throw new Error('합칠 PDF 파일을 1개 이상 선택해 주세요.');
  }
  const totalBytes = files.reduce((sum, f) => sum + f.bytes.byteLength, 0);
  if (totalBytes > PDF_LIMITS.MAX_TOTAL_BYTES) {
    throw new Error(
      `전체 PDF 용량이 너무 큽니다. 총합 ${formatByteSize(PDF_LIMITS.MAX_TOTAL_BYTES)} 이하로 줄여 주세요.`
    );
  }

  const {PDFDocument} = await import('pdf-lib');
  const mergedDoc = await PDFDocument.create();
  let totalPages = 0;

  for (const file of files) {
    let srcDoc;
    try {
      srcDoc = await PDFDocument.load(file.bytes);
    } catch (err) {
      const baseErr = toFriendlyPdfError(err);
      throw new Error(`[${file.name}] ${baseErr.message}`);
    }

    const indices = srcDoc.getPageIndices();
    totalPages += indices.length;
    if (totalPages > PDF_LIMITS.MAX_TOTAL_PAGES) {
      throw new Error(
        `브라우저 안정성을 위해 총 페이지 수 최대 ${PDF_LIMITS.MAX_TOTAL_PAGES}쪽까지만 합칠 수 있습니다.`
      );
    }
    const copiedPages = await mergedDoc.copyPages(srcDoc, indices);
    for (const page of copiedPages) {
      mergedDoc.addPage(page);
    }
  }

  const pdfBytes = await mergedDoc.save();
  return {
    pdfBytes,
    pageCount: mergedDoc.getPageCount(),
  };
}

export function parsePageRanges(spec: string, totalPages: number): number[] {
  const trimmed = spec.trim();
  if (!trimmed) {
    throw new Error('추출할 페이지 범위(예: 1-3, 5, 7-9)를 입력해 주세요.');
  }
  if (totalPages < 1) {
    throw new Error('원본 PDF의 페이지 수를 확인할 수 없습니다.');
  }

  const tokens = trimmed.split(',').map((t) => t.trim());
  const seen = new Set<number>();
  const orderedPages: number[] = [];

  for (const token of tokens) {
    if (!token) {
      throw new Error('쉼표(,) 사이에 비어 있는 페이지 입력이 있습니다. 예: 1-3, 5');
    }
    if (token.includes('-')) {
      const parts = token.split('-').map((p) => p.trim());
      if (parts.length !== 2 || !/^\d+$/.test(parts[0]) || !/^\d+$/.test(parts[1])) {
        throw new Error(`잘못된 범위 형식입니다: "${token}" (예: 1-3)`);
      }
      const start = Number(parts[0]);
      const end = Number(parts[1]);
      if (start < 1 || end < 1) {
        throw new Error(`페이지 번호는 1 이상이어야 합니다: "${token}"`);
      }
      if (start > end) {
        throw new Error(`시작 페이지가 끝 페이지보다 큽니다: "${token}"`);
      }
      if (end > totalPages) {
        throw new Error(
          `전체 ${totalPages}페이지 범위를 초과했습니다: "${token}"`
        );
      }
      for (let p = start; p <= end; p += 1) {
        if (!seen.has(p)) {
          seen.add(p);
          orderedPages.push(p);
        }
      }
    } else {
      if (!/^\d+$/.test(token)) {
        throw new Error(`잘못된 페이지 번호입니다: "${token}"`);
      }
      const page = Number(token);
      if (page < 1 || page > totalPages) {
        throw new Error(
          `페이지 ${page}번은 전체 ${totalPages}페이지 범위를 벗어났습니다.`
        );
      }
      if (!seen.has(page)) {
        seen.add(page);
        orderedPages.push(page);
      }
    }
  }

  if (orderedPages.length === 0) {
    throw new Error('추출할 유효한 페이지가 없습니다.');
  }
  return orderedPages;
}

export async function splitPdfExtractRange(
  bytes: Uint8Array,
  pages1Based: number[]
): Promise<{pdfBytes: Uint8Array; pageCount: number}> {
  if (pages1Based.length === 0) {
    throw new Error('추출할 페이지를 1개 이상 지정해 주세요.');
  }
  const {PDFDocument} = await import('pdf-lib');
  let srcDoc;
  try {
    srcDoc = await PDFDocument.load(bytes);
  } catch (err) {
    throw toFriendlyPdfError(err);
  }

  const maxPage = srcDoc.getPageCount();
  for (const p of pages1Based) {
    if (p < 1 || p > maxPage) {
      throw new Error(`페이지 ${p}번은 전체 ${maxPage}페이지를 초과합니다.`);
    }
  }

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(
    srcDoc,
    pages1Based.map((p) => p - 1)
  );
  for (const page of copied) {
    outDoc.addPage(page);
  }
  const pdfBytes = await outDoc.save();
  return {pdfBytes, pageCount: outDoc.getPageCount()};
}

export async function splitPdfPerPage(
  bytes: Uint8Array,
  baseName: string
): Promise<Array<{pageNumber: number; fileName: string; pdfBytes: Uint8Array}>> {
  const {PDFDocument} = await import('pdf-lib');
  let srcDoc;
  try {
    srcDoc = await PDFDocument.load(bytes);
  } catch (err) {
    throw toFriendlyPdfError(err);
  }

  const count = srcDoc.getPageCount();
  if (count > PDF_LIMITS.MAX_PER_PAGE_SPLIT) {
    throw new Error(
      `개별 페이지 전체 분할은 브라우저 안정성을 위해 최대 ${PDF_LIMITS.MAX_PER_PAGE_SPLIT}페이지까지 지원합니다. 더 큰 파일은 범위 추출을 이용해 주세요.`
    );
  }

  const cleanBase = baseName.replace(/\.pdf$/i, '') || 'document';
  const results: Array<{pageNumber: number; fileName: string; pdfBytes: Uint8Array}> = [];

  for (let i = 0; i < count; i += 1) {
    const outDoc = await PDFDocument.create();
    const [copied] = await outDoc.copyPages(srcDoc, [i]);
    outDoc.addPage(copied);
    const pdfBytes = await outDoc.save();
    results.push({
      pageNumber: i + 1,
      fileName: `${cleanBase}_p${String(i + 1).padStart(2, '0')}.pdf`,
      pdfBytes,
    });
  }
  return results;
}

export function detectImageFormat(bytes: Uint8Array, mimeType?: string): 'png' | 'jpg' {
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'jpg';
  }
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') return 'jpg';
  throw new Error('JPG(JPEG) 또는 PNG 이미지 파일만 지원합니다.');
}

export async function imagesToPdf(
  items: Array<{name: string; bytes: Uint8Array; mimeType?: string}>,
  options: ImagePdfOptions
): Promise<{pdfBytes: Uint8Array; pageCount: number}> {
  if (items.length === 0) {
    throw new Error('PDF로 변환할 이미지를 1장 이상 선택해 주세요.');
  }
  if (items.length > PDF_LIMITS.MAX_IMAGES) {
    throw new Error(`한 번에 최대 ${PDF_LIMITS.MAX_IMAGES}장의 이미지까지 변환할 수 있습니다.`);
  }
  const totalBytes = items.reduce((s, item) => s + item.bytes.byteLength, 0);
  if (totalBytes > PDF_LIMITS.MAX_IMAGE_TOTAL_BYTES) {
    throw new Error(
      `전체 이미지 용량이 ${formatByteSize(PDF_LIMITS.MAX_IMAGE_TOTAL_BYTES)}를 초과했습니다.`
    );
  }

  const {PDFDocument} = await import('pdf-lib');
  const pdfDoc = await PDFDocument.create();
  const marginPt = options.margin === 'normal' ? 28 : 0;

  for (const item of items) {
    const fmt = detectImageFormat(item.bytes, item.mimeType);
    const embedded =
      fmt === 'png'
        ? await pdfDoc.embedPng(item.bytes).catch(() => {
            throw new Error(`[${item.name}] PNG 이미지를 해석할 수 없습니다.`);
          })
        : await pdfDoc.embedJpg(item.bytes).catch(() => {
            throw new Error(`[${item.name}] JPG 이미지를 해석할 수 없습니다.`);
          });

    const imgW = embedded.width;
    const imgH = embedded.height;

    let pageW = 595.28; // A4 portrait width (pt)
    let pageH = 841.89; // A4 portrait height (pt)

    if (options.pageSize === 'original') {
      pageW = imgW + marginPt * 2;
      pageH = imgH + marginPt * 2;
    } else if (options.orientation === 'landscape') {
      pageW = 841.89;
      pageH = 595.28;
    }

    const page = pdfDoc.addPage([pageW, pageH]);
    const availW = Math.max(10, pageW - marginPt * 2);
    const availH = Math.max(10, pageH - marginPt * 2);

    const scale = Math.min(availW / imgW, availH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const drawX = (pageW - drawW) / 2;
    const drawY = (pageH - drawH) / 2;

    page.drawImage(embedded, {
      x: drawX,
      y: drawY,
      width: drawW,
      height: drawH,
    });
  }

  const pdfBytes = await pdfDoc.save();
  return {
    pdfBytes,
    pageCount: pdfDoc.getPageCount(),
  };
}
