import {useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertTriangle,
  Archive,
  Download,
  FileSpreadsheet,
  LayoutGrid,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  buildRenameManifestCsv,
  downloadBlobSafe,
  formatByteSize,
  type RenameDateFormat,
} from '../../utils/fileStudioEngine';
import {
  PHOTO_STUDIO_LIMITS,
  buildPhotoRenamePlan,
  validatePhotoFileMeta,
  type PhotoRenameOptions,
} from '../../utils/photoStudioEngine';
import {
  FileDropZone,
  StudioErrorBanner,
  StudioPrivacyNotice,
  StudioProgressBar,
  useBlobUrls,
} from '../file-studio/FileStudioCommon';

interface SelectedPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

const todayIso = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
};

/* =========================================================================
 * 3-6. Batch Photo Renamer (commonName + prefix/suffix/001 + ZIP download)
 * ========================================================================= */
export function PhotoRenamerTool() {
  const blobUrls = useBlobUrls();
  const [files, setFiles] = useState<SelectedPhoto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [zipBusy, setZipBusy] = useState(false);
  const [options, setOptions] = useState<PhotoRenameOptions>(() => ({
    useCommonName: false,
    commonName: '사진',
    prefix: '',
    suffix: '',
    useNumbering: true,
    startNumber: 1,
    padDigits: 3,
    numberPosition: 'end',
    dateFormat: 'none',
    dateValue: todayIso(),
    findText: '',
    replaceText: '',
    preserveExtension: true,
    separator: '_',
  }));

  const totalBytes = files.reduce((s, f) => s + f.file.size, 0);

  const handleAdd = (picked: File[]) => {
    setError(null);
    const remaining = Math.max(0, PHOTO_STUDIO_LIMITS.MAX_RENAME_FILES - files.length);
    const errs: string[] = [];
    if (picked.length > remaining) {
      errs.push(`최대 ${PHOTO_STUDIO_LIMITS.MAX_RENAME_FILES}장까지 등록할 수 있습니다.`);
    }
    let running = totalBytes;
    const next: SelectedPhoto[] = [];
    picked.slice(0, remaining).forEach((f, i) => {
      const m = validatePhotoFileMeta(f);
      if (m) {
        errs.push(m);
        return;
      }
      if (running + f.size > PHOTO_STUDIO_LIMITS.MAX_RENAME_TOTAL_BYTES) {
        errs.push(`총 용량 한도(120MB)를 초과해 "${f.name}"을(를) 제외했습니다.`);
        return;
      }
      running += f.size;
      next.push({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        file: f,
        previewUrl: blobUrls.create(f),
      });
    });
    if (next.length) setFiles((prev) => [...prev, ...next]);
    if (errs.length) setError(errs.join(' '));
  };

  const handleRemove = (id: string) => {
    const t = files.find((f) => f.id === id);
    if (t) blobUrls.revoke(t.previewUrl);
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClear = () => {
    blobUrls.revokeAll();
    setFiles([]);
    setError(null);
  };

  const preview = useMemo(
    () =>
      buildPhotoRenamePlan(
        files.map((f) => ({name: f.file.name, size: f.file.size})),
        options
      ),
    [files, options]
  );

  const handleDownloadZip = async () => {
    if (files.length === 0) return;
    setZipBusy(true);
    try {
      const {downloadPhotosAsZip} = await import('../../utils/photoStudioEngine');
      await downloadPhotosAsZip(
        files.map((f, idx) => ({
          name: preview.rows[idx]?.newName ?? f.file.name,
          blob: f.file,
        })),
        'infokit-renamed-photos.zip'
      );
    } finally {
      setZipBusy(false);
    }
  };

  const handleDownloadCsv = () => {
    const csv = buildRenameManifestCsv(preview.rows);
    downloadBlobSafe(new Blob([csv], {type: 'text/csv;charset=utf-8;'}), '사진파일명_변경목록.csv');
  };

  return (
    <div className="space-y-5">
      <StudioPrivacyNotice text="원본 파일은 절대 변경되지 않으며, 새 파일명이 적용된 사본을 기기 메모리에서 ZIP으로 묶어 내려받습니다." />

      <FileDropZone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        title="이름을 정리할 사진들을 끌어다 놓거나 선택하세요"
        hint={`JPG, JPEG, PNG, WebP · 최대 ${PHOTO_STUDIO_LIMITS.MAX_RENAME_FILES}장 · 합계 최대 120MB`}
        buttonLabel="사진 추가"
        onFiles={handleAdd}
      />

      {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
          <h2 className="text-sm font-bold text-[#1E334A]">사진 파일명 규칙</h2>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
            <input
              type="checkbox"
              checked={options.useCommonName}
              onChange={(e) => setOptions((o) => ({...o, useCommonName: e.target.checked}))}
              className="h-4 w-4 rounded accent-[#0D9488]"
            />
            공통 이름 지정 (원본 이름 대체)
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {options.useCommonName && (
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#475569]">공통 이름</span>
              <input
                type="text"
                value={options.commonName}
                onChange={(e) => setOptions((o) => ({...o, commonName: e.target.value}))}
                placeholder="예: 제주여행"
                className="w-full rounded-lg border border-[#0D9488] px-3 py-2 text-sm text-[#1E334A]"
              />
            </label>
          )}
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#475569]">접두어</span>
            <input
              type="text"
              value={options.prefix}
              onChange={(e) => setOptions((o) => ({...o, prefix: e.target.value}))}
              placeholder="예: A컷"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#1E334A]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#475569]">접미어</span>
            <input
              type="text"
              value={options.suffix}
              onChange={(e) => setOptions((o) => ({...o, suffix: e.target.value}))}
              placeholder="예: 웹용"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#1E334A]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#475569]">구분자</span>
            <select
              value={options.separator}
              onChange={(e) => setOptions((o) => ({...o, separator: e.target.value}))}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E334A]"
            >
              <option value="_">밑줄 (_)</option>
              <option value="-">하이픈 (-)</option>
              <option value=" ">공백</option>
              <option value="">없음</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#475569]">날짜 형식</span>
            <select
              value={options.dateFormat}
              onChange={(e) =>
                setOptions((o) => ({...o, dateFormat: e.target.value as RenameDateFormat}))
              }
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E334A]"
            >
              <option value="none">사용 안 함</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              <option value="YYYYMMDD">YYYYMMDD</option>
              <option value="YYMMDD">YYMMDD</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#475569]">날짜 값</span>
            <input
              type="date"
              value={options.dateValue}
              disabled={options.dateFormat === 'none'}
              onChange={(e) => setOptions((o) => ({...o, dateValue: e.target.value}))}
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#1E334A] disabled:bg-[#F8FAFC] disabled:text-[#94A3B8]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#F1F5F9] pt-3 text-xs">
          <label className="inline-flex items-center gap-2 font-semibold text-[#1E334A]">
            <input
              type="checkbox"
              checked={options.useNumbering}
              onChange={(e) => setOptions((o) => ({...o, useNumbering: e.target.checked}))}
              className="h-4 w-4 rounded accent-[#0D9488]"
            />
            순번 자동 부여
          </label>
          {options.useNumbering && (
            <>
              <label className="inline-flex items-center gap-1.5 text-[#475569]">
                시작 번호
                <input
                  type="number"
                  min={0}
                  max={9999}
                  value={options.startNumber}
                  onChange={(e) =>
                    setOptions((o) => ({...o, startNumber: Number(e.target.value) || 0}))
                  }
                  className="w-16 rounded border border-[#CBD5E1] px-2 py-1 text-xs text-[#1E334A]"
                />
              </label>
              <label className="inline-flex items-center gap-1.5 text-[#475569]">
                형식
                <select
                  value={options.padDigits}
                  onChange={(e) => setOptions((o) => ({...o, padDigits: Number(e.target.value)}))}
                  className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-[#1E334A]"
                >
                  <option value={1}>1, 2</option>
                  <option value={2}>01, 02</option>
                  <option value={3}>001, 002</option>
                  <option value={4}>0001, 0002</option>
                </select>
              </label>
              <label className="inline-flex items-center gap-1.5 text-[#475569]">
                위치
                <select
                  value={options.numberPosition}
                  onChange={(e) =>
                    setOptions((o) => ({...o, numberPosition: e.target.value as 'start' | 'end'}))
                  }
                  className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-[#1E334A]"
                >
                  <option value="end">뒤에</option>
                  <option value="start">앞에</option>
                </select>
              </label>
            </>
          )}
        </div>
      </div>

      {files.length > 0 && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-3">
            <div className="flex items-center gap-2">
              <p className="text-xs font-bold text-[#1E334A]">
                변경 미리보기 ({files.length}장 · {formatByteSize(totalBytes)})
              </p>
              {preview.duplicateCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-bold text-[#B91C1C]">
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  중복 {preview.duplicateCount}건 (ZIP 저장 시 자동 번호로 충돌 방지)
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#DC2626]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              전체 초기화
            </button>
          </div>

          <div className="max-h-72 overflow-x-auto overflow-y-auto">
            <table className="w-full min-w-[500px] border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-[#F8FAFC] text-[#475569]">
                <tr className="border-b border-[#E2E8F0]">
                  <th className="px-4 py-2 font-semibold w-14">사진</th>
                  <th className="px-4 py-2 font-semibold">원본 이름</th>
                  <th className="px-4 py-2 font-semibold">변경 후 이름</th>
                  <th className="px-4 py-2 font-semibold w-16 text-center">삭제</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {preview.rows.map((r, idx) => (
                  <tr key={files[idx].id} className={r.isDuplicate ? 'bg-[#FEF2F2]' : ''}>
                    <td className="px-4 py-2">
                      <img
                        src={files[idx].previewUrl}
                        alt={r.originalName}
                        className="h-8 w-8 rounded object-cover"
                      />
                    </td>
                    <td className="px-4 py-2 text-[#64748B] break-all">{r.originalName}</td>
                    <td className="px-4 py-2 font-semibold text-[#1E334A] break-all">
                      {r.newName}
                    </td>
                    <td className="px-4 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemove(files[idx].id)}
                        aria-label={`${r.originalName} 제거`}
                        className="rounded p-1 text-[#94A3B8] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 rounded-b-2xl">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={zipBusy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-bold text-white hover:bg-[#115E59] disabled:opacity-50"
            >
              <Archive className="h-4 w-4" aria-hidden="true" />
              {zipBusy ? 'ZIP 생성 중...' : `ZIP 일괄 다운로드 (${files.length}장)`}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E334A] hover:bg-[#F1F5F9]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              변경 대장 CSV 저장
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
 * 3-7. Contact Sheet (grid preview, JPG/PNG export, print)
 * ========================================================================= */
export function ContactSheetTool() {
  const srcUrls = useBlobUrls();
  const sheetUrls = useBlobUrls();
  const [files, setFiles] = useState<SelectedPhoto[]>([]);
  const [columns, setColumns] = useState<number>(4);
  const [gap, setGap] = useState<number>(12);
  const [cellWidth, setCellWidth] = useState<number>(280);
  const [cellAspect, setCellAspect] = useState<'4:3' | '1:1' | '16:9'>('4:3');
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [showFileNames, setShowFileNames] = useState<boolean>(true);
  const [outputMime, setOutputMime] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{current: number; total: number} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sheetResult, setSheetResult] = useState<{
    blob: Blob;
    url: string;
    width: number;
    height: number;
    fileName: string;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleAdd = (picked: File[]) => {
    setError(null);
    setSheetResult(null);
    sheetUrls.revokeAll();
    const remaining = Math.max(0, PHOTO_STUDIO_LIMITS.MAX_CONTACT_SHEET_FILES - files.length);
    const errs: string[] = [];
    if (picked.length > remaining) {
      errs.push(`최대 ${PHOTO_STUDIO_LIMITS.MAX_CONTACT_SHEET_FILES}장까지 배치할 수 있습니다.`);
    }
    const next: SelectedPhoto[] = [];
    picked.slice(0, remaining).forEach((f, i) => {
      const m = validatePhotoFileMeta(f);
      if (m) {
        errs.push(m);
        return;
      }
      next.push({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        file: f,
        previewUrl: srcUrls.create(f),
      });
    });
    if (next.length) setFiles((prev) => [...prev, ...next]);
    if (errs.length) setError(errs.join(' '));
  };

  const handleRemove = (id: string) => {
    const t = files.find((f) => f.id === id);
    if (t) srcUrls.revoke(t.previewUrl);
    setFiles((prev) => prev.filter((f) => f.id !== id));
    sheetUrls.revokeAll();
    setSheetResult(null);
  };

  const handleClear = () => {
    abortRef.current?.abort();
    srcUrls.revokeAll();
    sheetUrls.revokeAll();
    setFiles([]);
    setSheetResult(null);
    setError(null);
  };

  const handleGenerate = async () => {
    if (files.length === 0) return;
    setError(null);
    sheetUrls.revokeAll();
    setSheetResult(null);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const {renderContactSheetBlob} = await import('../../utils/photoStudioEngine');
      const rendered = await renderContactSheetBlob(
        files.map((f) => f.file),
        {
          columns,
          gap,
          padding: 20,
          cellWidth,
          cellAspect,
          bgColor,
          showFileNames,
          outputMime,
          quality: 0.9,
        },
        (c, t) => setProgress({current: c, total: t}),
        controller.signal
      );
      if (!controller.signal.aborted) {
        const ext = outputMime === 'image/png' ? 'png' : 'jpg';
        setSheetResult({
          blob: rendered.blob,
          url: sheetUrls.create(rendered.blob),
          width: rendered.width,
          height: rendered.height,
          fileName: `contact_sheet_${files.length}photos.${ext}`,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '모아보기 시트 생성 중 오류가 발생했습니다.');
    } finally {
      setBusy(false);
      setProgress(null);
      abortRef.current = null;
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-5 print:hidden">
        <StudioPrivacyNotice text="모아보기 시트는 브라우저 캔버스에서 직접 생성되며 출력 이미지에는 EXIF·GPS 메타데이터가 포함되지 않습니다." />

        <FileDropZone
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          multiple
          disabled={busy}
          title="모아볼 사진들을 끌어다 놓거나 선택하세요"
          hint={`JPG, JPEG, PNG, WebP · 최대 ${PHOTO_STUDIO_LIMITS.MAX_CONTACT_SHEET_FILES}장 · JPG/PNG 저장 및 인쇄 지원`}
          buttonLabel="사진 추가"
          onFiles={handleAdd}
        />

        {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

        {files.length > 0 && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
              <p className="text-xs font-bold text-[#1E334A]">선택된 사진 {files.length}장</p>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#DC2626]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                전체 초기화
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {files.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 pr-2 text-[11px]"
                >
                  <img src={f.previewUrl} alt={f.file.name} className="h-7 w-7 rounded object-cover" />
                  <span className="max-w-[90px] truncate text-[#334155]">{f.file.name}</span>
                  <button
                    type="button"
                    aria-label={`${f.file.name} 제거`}
                    onClick={() => handleRemove(f.id)}
                    className="text-[#94A3B8] hover:text-[#DC2626]"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#475569]">열 개수</span>
                <select
                  value={columns}
                  onChange={(e) => setColumns(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs text-[#1E334A]"
                >
                  {[2, 3, 4, 5, 6].map((c) => (
                    <option key={c} value={c}>
                      {c}열
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#475569]">간격 (px)</span>
                <input
                  type="number"
                  min={0}
                  max={48}
                  value={gap}
                  onChange={(e) => setGap(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-xs text-[#1E334A]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#475569]">셀 크기</span>
                <select
                  value={cellWidth}
                  onChange={(e) => setCellWidth(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs text-[#1E334A]"
                >
                  <option value={200}>작게 (200px)</option>
                  <option value={280}>보통 (280px)</option>
                  <option value={380}>크게 (380px)</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#475569]">셀 비율</span>
                <select
                  value={cellAspect}
                  onChange={(e) => setCellAspect(e.target.value as '4:3' | '1:1' | '16:9')}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs text-[#1E334A]"
                >
                  <option value="4:3">4:3</option>
                  <option value="1:1">1:1</option>
                  <option value="16:9">16:9</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#475569]">배경색</span>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-[34px] w-full cursor-pointer rounded-lg border border-[#CBD5E1]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#475569]">저장 형식</span>
                <select
                  value={outputMime}
                  onChange={(e) => setOutputMime(e.target.value as 'image/jpeg' | 'image/png')}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs text-[#1E334A]"
                >
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E334A]">
                <input
                  type="checkbox"
                  checked={showFileNames}
                  onChange={(e) => setShowFileNames(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0D9488]"
                />
                각 사진 아래 파일명 표시
              </label>

              <button
                type="button"
                disabled={busy}
                onClick={handleGenerate}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#115E59] disabled:opacity-50"
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                모아보기 시트 생성
              </button>
            </div>
          </div>
        )}

        {progress && (
          <StudioProgressBar
            current={progress.current}
            total={progress.total}
            label="모아보기 격자 합성 중"
            onCancel={() => abortRef.current?.abort()}
          />
        )}
      </div>

      {sheetResult && (
        <div className="space-y-4 rounded-2xl border border-[#99F6E4] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div>
              <p className="text-sm font-bold text-[#1E334A]">모아보기 시트가 완성되었습니다</p>
              <p className="text-xs text-[#64748B]">
                {sheetResult.width}×{sheetResult.height}px · {formatByteSize(sheetResult.blob.size)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadBlobSafe(sheetResult.blob, sheetResult.fileName)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-bold text-white hover:bg-[#115E59]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {outputMime === 'image/png' ? 'PNG 저장' : 'JPG 저장'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-bold text-[#1E334A] hover:bg-[#F1F5F9]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                인쇄하기
              </button>
            </div>
          </div>

          <div className="overflow-auto rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2">
            <img
              src={sheetResult.url}
              alt="생성된 사진 모아보기 시트"
              className="mx-auto max-w-full rounded"
            />
          </div>
        </div>
      )}
    </div>
  );
}
