import {useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent} from 'react';
import {
  AlertTriangle,
  Download,
  Image as ImageIcon,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type {CompressedImageItem, ImageCompressionOptions} from '../types/newTools2026';
import {
  compressImageFile,
  formatFileSize,
  triggerBlobDownload,
} from '../utils/imageCompression';
import {DevToolShareActions} from './DevToolShareActions';

const QUALITY_PRESETS: Array<{label: string; value: number; hint: string}> = [
  {label: '균형 (80%)', value: 0.8, hint: '웹·문서 권장'},
  {label: '고압축 (60%)', value: 0.6, hint: '용량 절감'},
  {label: '고화질 (90%)', value: 0.9, hint: '원본 근접'},
];

const RESOLUTION_PRESETS: Array<{label: string; value: number | null}> = [
  {label: '원본 크기 유지', value: null},
  {label: '최대 1920px (FHD)', value: 1920},
  {label: '최대 1280px (웹/블로그)', value: 1280},
  {label: '최대 800px (모바일/첨부)', value: 800},
];

export function ImageCompressorTool() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const itemsRef = useRef<CompressedImageItem[]>([]);

  const [sourceFiles, setSourceFiles] = useState<File[]>([]);
  const [items, setItems] = useState<CompressedImageItem[]>([]);
  const [quality, setQuality] = useState<number>(0.8);
  const [maxDimension, setMaxDimension] = useState<number | null>(1920);
  const [outputFormat, setOutputFormat] =
    useState<ImageCompressionOptions['outputFormat']>('auto');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const revokeAllUrls = (list: CompressedImageItem[]) => {
    for (const item of list) {
      URL.revokeObjectURL(item.originalPreviewUrl);
      URL.revokeObjectURL(item.compressedPreviewUrl);
    }
  };

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      revokeAllUrls(itemsRef.current);
    };
  }, []);

  useEffect(() => {
    if (sourceFiles.length === 0) {
      setItems((prev) => {
        revokeAllUrls(prev);
        return [];
      });
      return;
    }

    let cancelled = false;
    setIsProcessing(true);
    setErrorMessage(null);

    const run = async () => {
      try {
        const results = await Promise.all(
          sourceFiles.map((file, idx) =>
            compressImageFile(
              file,
              {
                quality,
                maxWidth: maxDimension,
                maxHeight: maxDimension,
                outputFormat,
              },
              String(idx)
            )
          )
        );
        if (cancelled) {
          revokeAllUrls(results);
          return;
        }
        setItems((prev) => {
          revokeAllUrls(prev);
          return results;
        });
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error ? err.message : '이미지 압축 처리 중 오류가 발생했습니다.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsProcessing(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [sourceFiles, quality, maxDimension, outputFormat]);

  const appendFiles = (incomingList: FileList | null) => {
    if (!incomingList || incomingList.length === 0) return;
    const validImages = Array.from(incomingList).filter((file) =>
      file.type.startsWith('image/')
    );
    if (validImages.length === 0) {
      setErrorMessage('JPG, PNG, WebP 등 이미지 파일만 선택할 수 있습니다.');
      return;
    }
    setErrorMessage(null);
    setSourceFiles((prev) => [...prev, ...validImages].slice(0, 12));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    appendFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    appendFiles(e.dataTransfer.files);
  };

  const handleRemoveItem = (index: number) => {
    setSourceFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleReset = () => {
    setSourceFiles([]);
    setQuality(0.8);
    setMaxDimension(1920);
    setOutputFormat('auto');
    setErrorMessage(null);
  };

  const totals = useMemo(() => {
    const originalTotal = items.reduce((acc, item) => acc + item.originalSize, 0);
    const compressedTotal = items.reduce((acc, item) => acc + item.compressedSize, 0);
    const savedBytes = originalTotal - compressedTotal;
    const savedPercent = originalTotal > 0 ? (savedBytes / originalTotal) * 100 : 0;
    return {originalTotal, compressedTotal, savedBytes, savedPercent};
  }, [items]);

  const handleDownloadAll = () => {
    items.forEach((item, index) => {
      window.setTimeout(() => {
        triggerBlobDownload(item.compressedBlob, item.downloadFileName);
      }, index * 160);
    });
  };

  const sharePayload = useMemo(
    () => ({
      toolTitle: '이미지 압축기',
      primaryLabel: '압축 결과 요약',
      primaryValue:
        items.length > 0
          ? `${items.length}개 파일 · ${formatFileSize(totals.originalTotal)} → ${formatFileSize(totals.compressedTotal)} (${totals.savedPercent >= 0 ? `${totals.savedPercent.toFixed(1)}% 절감` : '원본 이상'})`
          : 'JPG·PNG·WebP 브라우저 즉시 압축',
      summaryLines: [
        `품질 ${Math.round(quality * 100)}% · 최대 해상도 ${maxDimension ? `${maxDimension}px` : '원본 유지'}`,
        '서버 업로드 없이 기기 내부에서만 안전하게 처리',
      ],
    }),
    [items.length, totals, quality, maxDimension]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">이미지 압축 · 리사이즈</h2>
            <p className="mt-1 text-sm text-[#718096]">
              사진 파일을 서버로 업로드하지 않고 브라우저 안에서 즉시 용량을 줄여 JPG, WebP, PNG로 저장하세요. (최대 12개 동시 처리)
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>

        {/* 파일 업로드 드롭존 */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`mt-5 rounded-2xl border-2 border-dashed p-6 text-center transition-colors sm:p-8 ${
            isDragging
              ? 'border-[#B64758] bg-[#FDF0F2]/70'
              : 'border-[#CBD5E1] bg-[#F4F6F8]/60 hover:border-[#94A3B8]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/*"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FDF0F2] text-[#B64758]">
            <Upload className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-bold text-[#273444]">
            압축할 이미지 파일을 끌어다 놓거나 버튼을 눌러 선택하세요
          </p>
          <p className="mt-1 text-xs text-[#718096]">
            지원 형식: JPG, PNG, WebP · 사진은 외부 서버로 전송되지 않습니다
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#263B53] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1D2E42]"
          >
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            <span>이미지 파일 선택하기</span>
          </button>
        </div>

        {/* 압축 설정 */}
        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-4 md:grid-cols-3">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="img-quality-range" className="text-xs font-bold text-[#273444]">
                압축 품질 (Quality)
              </label>
              <span className="font-mono-num text-xs font-bold text-[#B64758]">
                {Math.round(quality * 100)}%
              </span>
            </div>
            <input
              id="img-quality-range"
              type="range"
              min={10}
              max={95}
              step={5}
              value={Math.round(quality * 100)}
              onChange={(e) => setQuality(Number(e.target.value) / 100)}
              className="mt-2 w-full accent-[#263B53]"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUALITY_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setQuality(preset.value)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    Math.abs(quality - preset.value) < 0.01
                      ? 'border-[#263B53] bg-[#263B53] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#273444] hover:bg-[#E8EFF5]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="img-max-res" className="block text-xs font-bold text-[#273444]">
              최대 가로/세로 길이 제한
            </label>
            <select
              id="img-max-res"
              value={maxDimension ?? ''}
              onChange={(e) =>
                setMaxDimension(e.target.value ? Number(e.target.value) : null)
              }
              className="mt-2 w-full min-h-[42px] rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#273444]"
            >
              {RESOLUTION_PRESETS.map((preset) => (
                <option key={preset.label} value={preset.value ?? ''}>
                  {preset.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[11px] text-[#718096]">
              비율은 자동으로 유지되며 작은 이미지는 확대하지 않습니다.
            </p>
          </div>

          <div>
            <label htmlFor="img-format-select" className="block text-xs font-bold text-[#273444]">
              저장 파일 형식
            </label>
            <select
              id="img-format-select"
              value={outputFormat}
              onChange={(e) =>
                setOutputFormat(e.target.value as ImageCompressionOptions['outputFormat'])
              }
              className="mt-2 w-full min-h-[42px] rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#273444]"
            >
              <option value="auto">원본 형식 유지 (자동)</option>
              <option value="image/webp">WebP 변환 (가장 높은 압축 효율)</option>
              <option value="image/jpeg">JPG 변환 (범용 호환)</option>
              <option value="image/png">PNG 변환 (무손실·투명 유지)</option>
            </select>
            <p className="mt-1.5 text-[11px] text-[#718096]">
              PNG를 더 작게 줄이려면 WebP 또는 JPG 형식을 선택해 보세요.
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-xs text-[#4A5568]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#357345]" aria-hidden="true" />
          <span>
            모든 이미지 변환은 기기 메모리(Canvas API) 안에서만 처리되며 외부 서버로 업로드되거나 저장되지 않습니다.
          </span>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {errorMessage}
          </div>
        )}
      </section>

      {/* 압축 결과 */}
      <section
        aria-live="polite"
        className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
          <div>
            <h3 className="text-lg font-bold text-[#273444]">
              압축 결과 {items.length > 0 ? `(${items.length}개)` : ''}
            </h3>
            {items.length > 0 && (
              <p className="mt-1 font-mono-num text-xs font-semibold text-[#4A5568]">
                전체 {formatFileSize(totals.originalTotal)} →{' '}
                <strong className="text-[#263B53]">{formatFileSize(totals.compressedTotal)}</strong>{' '}
                ({totals.savedBytes >= 0
                  ? `${totals.savedPercent.toFixed(1)}% 용량 절감`
                  : '일부 파일 용량 증가'})
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {items.length > 1 && (
              <button
                type="button"
                onClick={handleDownloadAll}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#263B53] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D2E42]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>전체 다운로드 ({items.length})</span>
              </button>
            )}
            <DevToolShareActions payload={sharePayload} copyButtonLabel="요약 복사" />
          </div>
        </div>

        {isProcessing && (
          <p className="mt-4 text-sm font-medium text-[#4A5568]">
            이미지를 압축하고 있습니다...
          </p>
        )}

        {items.length === 0 && !isProcessing ? (
          <div className="mt-6 rounded-xl border border-dashed border-[#CBD5E1] bg-white/80 py-10 text-center">
            <ImageIcon className="mx-auto h-9 w-9 text-[#718096]" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-[#718096]">
              위 영역에서 이미지를 선택하면 압축 전후 크기와 미리보기가 바로 표시됩니다.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {items.map((item, idx) => (
              <article
                key={item.id}
                className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.compressedPreviewUrl}
                      alt={`${item.fileName} 압축 미리보기`}
                      className="h-20 w-20 rounded-lg border border-[#E2E8F0] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#273444]">{item.fileName}</p>
                      <p className="mt-1 font-mono-num text-xs text-[#718096]">
                        해상도 {item.originalWidth}×{item.originalHeight} → {item.outputWidth}×
                        {item.outputHeight}
                      </p>
                      <p className="mt-1 font-mono-num text-xs font-semibold text-[#263B53]">
                        {formatFileSize(item.originalSize)} → {formatFileSize(item.compressedSize)} (
                        {item.isLargerThanOriginal
                          ? `+${Math.abs(item.savingsPercent).toFixed(1)}% 증가`
                          : `${item.savingsPercent.toFixed(1)}% 감소`}
                        )
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                    <button
                      type="button"
                      onClick={() =>
                        triggerBlobDownload(item.compressedBlob, item.downloadFileName)
                      }
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#263B53] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D2E42]"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>다운로드</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      aria-label={`${item.fileName} 목록에서 삭제`}
                      className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#4A5568] hover:bg-[#F4F6F8]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>삭제</span>
                    </button>
                  </div>
                </div>

                {item.isLargerThanOriginal && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                    <span>
                      이미 최적화된 파일이거나 PNG 무손실 변환으로 원본보다 파일 크기가 커졌습니다. 품질을 낮추거나 저장 형식을 WebP/JPG로 변경해 보세요.
                    </span>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
