import type {
  CompressedImageItem,
  ImageCompressionOptions,
  ImageOutputFormat,
} from '../types/newTools2026';

export const SUPPORTED_IMAGE_MIME_TYPES: ReadonlyArray<string> = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function getTargetMimeType(
  originalMimeType: string,
  requestedFormat: ImageCompressionOptions['outputFormat']
): ImageOutputFormat {
  if (requestedFormat !== 'auto') {
    return requestedFormat;
  }
  if (originalMimeType === 'image/png') return 'image/png';
  if (originalMimeType === 'image/webp') return 'image/webp';
  return 'image/jpeg';
}

function getFileExtension(mimeType: string): string {
  if (mimeType === 'image/webp') return 'webp';
  if (mimeType === 'image/png') return 'png';
  return 'jpg';
}

function buildDownloadFileName(originalName: string, outputMimeType: string): string {
  const ext = getFileExtension(outputMimeType);
  const dotIdx = originalName.lastIndexOf('.');
  const baseName = dotIdx > 0 ? originalName.slice(0, dotIdx) : originalName;
  return `${baseName}-compressed.${ext}`;
}

async function loadImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지 파일을 읽을 수 없습니다.'));
    img.src = objectUrl;
  });
}

function computeTargetDimensions(
  originalWidth: number,
  originalHeight: number,
  maxWidth: number | null,
  maxHeight: number | null
): {width: number; height: number} {
  let width = originalWidth;
  let height = originalHeight;

  if (maxWidth && maxWidth > 0 && width > maxWidth) {
    const ratio = maxWidth / width;
    width = maxWidth;
    height = Math.round(height * ratio);
  }
  if (maxHeight && maxHeight > 0 && height > maxHeight) {
    const ratio = maxHeight / height;
    height = maxHeight;
    width = Math.round(width * ratio);
  }

  return {
    width: Math.max(1, Math.round(width)),
    height: Math.max(1, Math.round(height)),
  };
}

export async function compressImageFile(
  file: File,
  options: ImageCompressionOptions,
  idSuffix?: string
): Promise<CompressedImageItem> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`"${file.name}"은(는) 이미지 파일이 아닙니다.`);
  }

  const originalPreviewUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageElement(originalPreviewUrl);
    const originalWidth = img.naturalWidth || img.width;
    const originalHeight = img.naturalHeight || img.height;

    if (!originalWidth || !originalHeight) {
      throw new Error(`"${file.name}"의 해상도를 확인할 수 없습니다.`);
    }

    const targetDims = computeTargetDimensions(
      originalWidth,
      originalHeight,
      options.maxWidth,
      options.maxHeight
    );

    const canvas = document.createElement('canvas');
    canvas.width = targetDims.width;
    canvas.height = targetDims.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('브라우저 캔버스 그래픽 컨텍스트를 초기화할 수 없습니다.');
    }

    const outputMimeType = getTargetMimeType(file.type, options.outputFormat);

    // JPEG does not support alpha transparency; fill white background first.
    if (outputMimeType === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetDims.width, targetDims.height);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetDims.width, targetDims.height);

    const quality = Math.max(0.1, Math.min(1.0, options.quality));

    const compressedBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error(`"${file.name}" 압축 변환에 실패했습니다.`));
            return;
          }
          resolve(blob);
        },
        outputMimeType,
        outputMimeType === 'image/png' ? undefined : quality
      );
    });

    const compressedPreviewUrl = URL.createObjectURL(compressedBlob);
    const originalSize = file.size;
    const compressedSize = compressedBlob.size;
    const savingsPercent =
      originalSize > 0 ? ((originalSize - compressedSize) / originalSize) * 100 : 0;

    return {
      id: `${file.name}-${file.lastModified}-${idSuffix ?? Math.random().toString(36).slice(2, 7)}`,
      fileName: file.name,
      originalMimeType: file.type,
      outputMimeType,
      originalSize,
      compressedSize,
      originalWidth,
      originalHeight,
      outputWidth: targetDims.width,
      outputHeight: targetDims.height,
      savingsPercent,
      isLargerThanOriginal: compressedSize >= originalSize,
      originalPreviewUrl,
      compressedPreviewUrl,
      compressedBlob,
      downloadFileName: buildDownloadFileName(file.name, outputMimeType),
    };
  } catch (err) {
    URL.revokeObjectURL(originalPreviewUrl);
    throw err;
  }
}

export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
