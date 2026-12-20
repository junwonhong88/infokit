import {useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  ImagePlus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {
  ImageFileItem,
  ImagePdfMargin,
  ImagePdfOrientation,
  ImagePdfPageSize,
} from '../types/stage3DocWork';
import {
  detectImageFormat,
  formatByteSize,
  imagesToPdf,
  PDF_LIMITS,
} from '../utils/pdfTools';
import {DevToolShareActions} from './DevToolShareActions';

export function ImageToPdfTool() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [images, setImages] = useState<ImageFileItem[]>([]);
  const [pageSize, setPageSize] = useState<ImagePdfPageSize>('a4');
  const [orientation, setOrientation] = useState<ImagePdfOrientation>('portrait');
  const [margin, setMargin] = useState<ImagePdfMargin>('normal');
  const [outputName, setOutputName] = useState<string>('images_converted.pdf');
  const [isBuilding, setIsBuilding] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [resultPdf, setResultPdf] = useState<{
    pageCount: number;
    byteSize: number;
    url: string;
    fileName: string;
  } | null>(null);

  const imagesRef = useRef<ImageFileItem[]>([]);
  imagesRef.current = images;

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      setResultPdf((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return null;
      });
    };
  }, []);

  const clearResultPdf = () => {
    setResultPdf((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return null;
    });
  };

  const handleAddImages = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    clearResultPdf();

    try {
      const incoming = Array.from(fileList);
      if (images.length + incoming.length > PDF_LIMITS.MAX_IMAGES) {
        throw new Error(`이미지는 최대 ${PDF_LIMITS.MAX_IMAGES}장까지 추가할 수 있습니다.`);
      }

      const added: ImageFileItem[] = [];
      for (const file of incoming) {
        const buf = await file.arrayBuffer();
        const bytes = new Uint8Array(buf);
        detectImageFormat(bytes, file.type); // validate JPG/PNG signature
        const previewUrl = URL.createObjectURL(
          new Blob([new Uint8Array(bytes)], {type: file.type || 'image/jpeg'})
        );
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          fileName: file.name,
          mimeType: file.type || 'image/jpeg',
          byteSize: bytes.byteLength,
          bytes,
          previewUrl,
        });
      }

      setImages((prev) => [...prev, ...added]);
    } catch (err) {
      setError(err instanceof Error ? err.message : '이미지 파일을 불러오지 못했습니다.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const moveImage = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= images.length) return;
    clearResultPdf();
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const removeImage = (id: string) => {
    clearResultPdf();
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleConvert = async () => {
    setError(null);
    if (images.length === 0) {
      setError('PDF로 변환할 JPG 또는 PNG 이미지를 1장 이상 선택해 주세요.');
      return;
    }

    clearResultPdf();
    setIsBuilding(true);
    try {
      const {pdfBytes, pageCount} = await imagesToPdf(
        images.map((i) => ({name: i.fileName, bytes: i.bytes, mimeType: i.mimeType})),
        {pageSize, orientation, margin}
      );
      const safeName = (outputName.trim() || 'images_converted')
        .replace(/[/\\:*?"<>|]/g, '_')
        .replace(/\.pdf$/i, '');
      const finalFileName = `${safeName}.pdf`;
      const url = URL.createObjectURL(
        new Blob([new Uint8Array(pdfBytes)], {type: 'application/pdf'})
      );
      setResultPdf({
        pageCount,
        byteSize: pdfBytes.byteLength,
        url,
        fileName: finalFileName,
      });

      const a = document.createElement('a');
      a.href = url;
      a.download = finalFileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF 변환 중 오류가 발생했습니다.');
    } finally {
      setIsBuilding(false);
    }
  };

  const handleReset = () => {
    images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    setImages([]);
    clearResultPdf();
    setPageSize('a4');
    setOrientation('portrait');
    setMargin('normal');
    setOutputName('images_converted.pdf');
    setError(null);
  };

  const sharePayload = useMemo(
    () => ({
      toolTitle: '이미지 PDF 변환기',
      pathname: '/image-to-pdf',
      primaryLabel: '이미지 → PDF 변환',
      primaryValue: resultPdf
        ? `${resultPdf.pageCount}페이지 (${formatByteSize(resultPdf.byteSize)})`
        : `${images.length}장 준비됨`,
      summaryLines: ['JPG·PNG 이미지의 비율을 유지한 채 브라우저에서 즉시 PDF로 변환'],
    }),
    [images.length, resultPdf]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">이미지 선택 · 순서 · 용지 설정</h2>
            <p className="mt-1 text-sm text-[#718096]">
              JPG(JPEG)·PNG 이미지를 여러 장 올리고 원하는 페이지 순서와 A4·여백 옵션을 선택해 PDF로 저장하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>이미지는 서버로 전송되지 않으며 브라우저 메모리에서 원본 화질 비율을 유지해 PDF로 결합합니다.</span>
        </div>

        <div className="mt-5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            multiple
            onChange={(e) => handleAddImages(e.target.files)}
            className="hidden"
            id="image-to-pdf-upload"
          />
          <label
            htmlFor="image-to-pdf-upload"
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-8 text-center transition-colors hover:border-[#263B53] hover:bg-[#E8EFF5]/40"
          >
            <ImagePlus className="h-9 w-9 text-[#263B53]" aria-hidden="true" />
            <span className="mt-2 text-sm font-bold text-[#273444]">
              JPG · PNG 이미지 추가하기 (여러 장 선택 가능)
            </span>
            <span className="mt-1 text-xs text-[#718096]">
              최대 {PDF_LIMITS.MAX_IMAGES}장 · 총합 80MB 이하 지원
            </span>
          </label>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-3">
          <div>
            <label htmlFor="img-pdf-size" className="block text-xs font-bold text-[#273444]">
              페이지 크기
            </label>
            <select
              id="img-pdf-size"
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as ImagePdfPageSize)}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#273444]"
            >
              <option value="a4">A4 규격 맞춤</option>
              <option value="original">이미지 원본 비율 크기</option>
            </select>
          </div>
          <div>
            <label htmlFor="img-pdf-orient" className="block text-xs font-bold text-[#273444]">
              용지 방향 (A4 선택 시)
            </label>
            <select
              id="img-pdf-orient"
              value={orientation}
              disabled={pageSize === 'original'}
              onChange={(e) => setOrientation(e.target.value as ImagePdfOrientation)}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#273444] disabled:bg-[#E2E8F0]/50 disabled:text-[#718096]"
            >
              <option value="portrait">세로 (Portrait)</option>
              <option value="landscape">가로 (Landscape)</option>
            </select>
          </div>
          <div>
            <label htmlFor="img-pdf-margin" className="block text-xs font-bold text-[#273444]">
              페이지 여백
            </label>
            <select
              id="img-pdf-margin"
              value={margin}
              onChange={(e) => setMargin(e.target.value as ImagePdfMargin)}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#273444]"
            >
              <option value="normal">보통 여백 (약 10mm)</option>
              <option value="none">여백 없음 (꽉 채움)</option>
            </select>
          </div>
        </div>

        {images.length > 0 && (
          <div className="mt-5 space-y-4">
            <p className="text-xs text-[#718096]">
              총 <strong className="font-mono-num text-[#263B53]">{images.length}장</strong> 이미지 선택됨 ·{' '}
              위에서 아래 순서대로 페이지가 생성됩니다.
            </p>
            <ul className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white">
              {images.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#E8EFF5] font-mono-num text-xs font-bold text-[#263B53]">
                      {idx + 1}
                    </span>
                    <img
                      src={item.previewUrl}
                      alt={item.fileName}
                      className="h-11 w-11 shrink-0 rounded-lg border border-[#E2E8F0] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#273444]">
                        {item.fileName}
                      </p>
                      <p className="font-mono-num text-xs text-[#718096]">
                        {formatByteSize(item.byteSize)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveImage(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`${item.fileName} 위로 이동`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#273444] hover:bg-[#F4F6F8] disabled:opacity-40"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, 1)}
                      disabled={idx === images.length - 1}
                      aria-label={`${item.fileName} 아래로 이동`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#273444] hover:bg-[#F4F6F8] disabled:opacity-40"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(item.id)}
                      aria-label={`${item.fileName} 제거`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="img-pdf-filename"
                  className="block text-xs font-semibold text-[#273444]"
                >
                  저장할 PDF 파일 이름
                </label>
                <input
                  id="img-pdf-filename"
                  type="text"
                  value={outputName}
                  onChange={(e) => setOutputName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#273444]"
                />
              </div>
              <button
                type="button"
                onClick={handleConvert}
                disabled={isBuilding}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#263B53] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1D2E42] disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{isBuilding ? 'PDF 생성 중...' : 'PDF로 변환 및 다운로드'}</span>
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
      </section>

      {resultPdf && (
        <section
          aria-live="polite"
          className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
            <div>
              <p className="text-xs font-semibold text-[#31966B]">PDF 변환 완료</p>
              <h3 className="mt-0.5 text-xl font-bold text-[#273444]">{resultPdf.fileName}</h3>
            </div>
            <DevToolShareActions payload={sharePayload} copyButtonLabel="정보 복사" />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#273444]">
              총 <strong className="font-mono-num text-[#263B53]">{resultPdf.pageCount}페이지</strong> ·{' '}
              <span className="font-mono-num">{formatByteSize(resultPdf.byteSize)}</span>
            </p>
            <a
              href={resultPdf.url}
              download={resultPdf.fileName}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-bold text-[#263B53] hover:bg-[#F4F6F8]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>다시 다운로드</span>
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
