import {useMemo, useState} from 'react';
import {
  AlertTriangle,
  Download,
  FileSpreadsheet,
  Info,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import {
  FILE_STUDIO_LIMITS,
  buildRenameManifestCsv,
  buildRenameShellScript,
  buildRenamedFiles,
  downloadBlobSafe,
  formatByteSize,
  type RenameDateFormat,
  type RenameOptions,
} from '../../utils/fileStudioEngine';
import {
  FileDropZone,
  StudioErrorBanner,
  StudioPrivacyNotice,
} from './FileStudioCommon';

interface SelectedMetaFile {
  name: string;
  size: number;
}

const todayIso = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export function FileRenamerTool() {
  const [files, setFiles] = useState<SelectedMetaFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [options, setOptions] = useState<RenameOptions>(() => ({
    prefix: '',
    suffix: '',
    useNumbering: true,
    startNumber: 1,
    padDigits: 2,
    numberPosition: 'end',
    dateFormat: 'none',
    dateValue: todayIso(),
    findText: '',
    replaceText: '',
    preserveExtension: true,
    separator: '_',
  }));

  const handleAddFiles = (picked: File[]) => {
    setError(null);
    if (files.length + picked.length > FILE_STUDIO_LIMITS.MAX_RENAME_FILES) {
      setError(`한 번에 최대 ${FILE_STUDIO_LIMITS.MAX_RENAME_FILES}개 파일까지 추가할 수 있습니다.`);
      return;
    }
    setFiles((prev) => [...prev, ...picked.map((f) => ({name: f.name, size: f.size}))]);
  };

  const preview = useMemo(() => buildRenamedFiles(files, options), [files, options]);

  const handleDownloadCsv = () => {
    const csv = buildRenameManifestCsv(preview.rows);
    downloadBlobSafe(new Blob([csv], {type: 'text/csv;charset=utf-8;'}), '파일명_변경목록.csv');
  };

  const handleDownloadScript = (platform: 'ps1' | 'sh') => {
    const script = buildRenameShellScript(preview.rows, platform);
    const mime = 'text/plain;charset=utf-8;';
    const fileName = platform === 'ps1' ? 'rename_files_windows.ps1' : 'rename_files_mac_linux.sh';
    const content = platform === 'ps1' ? `\uFEFF${script}` : script;
    downloadBlobSafe(new Blob([content], {type: mime}), fileName);
  };

  return (
    <div className="space-y-5">
      <StudioPrivacyNotice text="파일 본문을 열거나 업로드하지 않으며 파일명과 크기 메타데이터만 브라우저 메모리에서 조합합니다." />

      <div className="flex items-start gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-xs leading-relaxed text-[#1E3A8A]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
        <span>
          브라우저 보안 정책상 PC 폴더의 원본 파일명을 직접 바꿀 수 없습니다. 대신 실시간 미리보기·중복 감지 후{' '}
          <strong>변경 목록 CSV</strong>와 안전한 로컬 실행 스크립트(<strong>.ps1 / .sh</strong>, 기존 파일 덮어쓰기 방지)를 내려받을 수 있습니다.
        </span>
      </div>

      <FileDropZone
        accept="*/*"
        multiple
        title="이름을 정리할 파일들을 선택하거나 끌어다 놓으세요"
        hint={`모든 파일 형식 지원 · 최대 ${FILE_STUDIO_LIMITS.MAX_RENAME_FILES}개 · 파일 본문은 읽지 않습니다`}
        buttonLabel="파일 추가"
        onFiles={handleAddFiles}
      />

      {error && <StudioErrorBanner message={error} onDismiss={() => setError(null)} />}

      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <h2 className="text-sm font-bold text-[#1E334A]">파일명 변경 규칙</h2>
          <button
            type="button"
            onClick={() =>
              setOptions({
                prefix: '',
                suffix: '',
                useNumbering: true,
                startNumber: 1,
                padDigits: 2,
                numberPosition: 'end',
                dateFormat: 'none',
                dateValue: todayIso(),
                findText: '',
                replaceText: '',
                preserveExtension: true,
                separator: '_',
              })
            }
            className="text-xs font-semibold text-[#64748B] hover:text-[#1E334A]"
          >
            규칙 초기화
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#475569]">접두어 (앞에 추가)</span>
            <input
              type="text"
              value={options.prefix}
              onChange={(e) => setOptions((o) => ({...o, prefix: e.target.value}))}
              placeholder="예: 제출서류"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#1E334A] focus:border-[#3975C6] focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#475569]">접미어 (뒤에 추가)</span>
            <input
              type="text"
              value={options.suffix}
              onChange={(e) => setOptions((o) => ({...o, suffix: e.target.value}))}
              placeholder="예: 최종"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#1E334A] focus:border-[#3975C6] focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#475569]">구분자</span>
            <select
              value={options.separator}
              onChange={(e) => setOptions((o) => ({...o, separator: e.target.value}))}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E334A] focus:border-[#3975C6] focus:outline-none"
            >
              <option value="_">밑줄 (_)</option>
              <option value="-">하이픈 (-)</option>
              <option value=" ">공백 ( )</option>
              <option value="">없음</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#475569]">찾을 문자열</span>
            <input
              type="text"
              value={options.findText}
              onChange={(e) => setOptions((o) => ({...o, findText: e.target.value}))}
              placeholder="예: 사본"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#1E334A] focus:border-[#3975C6] focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#475569]">바꿀 문자열</span>
            <input
              type="text"
              value={options.replaceText}
              onChange={(e) => setOptions((o) => ({...o, replaceText: e.target.value}))}
              placeholder="비우면 삭제"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#1E334A] focus:border-[#3975C6] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#475569]">날짜 형식</span>
              <select
                value={options.dateFormat}
                onChange={(e) =>
                  setOptions((o) => ({...o, dateFormat: e.target.value as RenameDateFormat}))
                }
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-sm text-[#1E334A] focus:border-[#3975C6] focus:outline-none"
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
                className="w-full rounded-lg border border-[#CBD5E1] px-2 py-2 text-xs text-[#1E334A] disabled:bg-[#F8FAFC] disabled:text-[#94A3B8]"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#F1F5F9] pt-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E334A]">
            <input
              type="checkbox"
              checked={options.useNumbering}
              onChange={(e) => setOptions((o) => ({...o, useNumbering: e.target.checked}))}
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#3975C6]"
            />
            자동 순번 붙이기
          </label>

          {options.useNumbering && (
            <>
              <label className="inline-flex items-center gap-1.5 text-xs text-[#475569]">
                시작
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
              <label className="inline-flex items-center gap-1.5 text-xs text-[#475569]">
                자릿수
                <select
                  value={options.padDigits}
                  onChange={(e) =>
                    setOptions((o) => ({...o, padDigits: Number(e.target.value)}))
                  }
                  className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-[#1E334A]"
                >
                  <option value={1}>1 (1)</option>
                  <option value={2}>2 (01)</option>
                  <option value={3}>3 (001)</option>
                  <option value={4}>4 (0001)</option>
                </select>
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-[#475569]">
                위치
                <select
                  value={options.numberPosition}
                  onChange={(e) =>
                    setOptions((o) => ({
                      ...o,
                      numberPosition: e.target.value as 'start' | 'end',
                    }))
                  }
                  className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-[#1E334A]"
                >
                  <option value="end">뒤에</option>
                  <option value="start">앞에</option>
                </select>
              </label>
            </>
          )}

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E334A]">
            <input
              type="checkbox"
              checked={options.preserveExtension}
              onChange={(e) =>
                setOptions((o) => ({...o, preserveExtension: e.target.checked}))
              }
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#3975C6]"
            />
            기존 확장자 보존
          </label>
        </div>
      </div>

      {files.length > 0 && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-3.5">
            <div className="flex items-center gap-3">
              <p className="text-xs font-bold text-[#1E334A]">
                미리보기 ({files.length}개)
              </p>
              {preview.duplicateCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-bold text-[#B91C1C]">
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  중복 {preview.duplicateCount}건 감지
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setFiles([])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#DC2626]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              목록 비우기
            </button>
          </div>

          <div className="max-h-80 overflow-x-auto overflow-y-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-[#F8FAFC] text-[#475569]">
                <tr className="border-b border-[#E2E8F0]">
                  <th className="px-4 py-2.5 font-semibold w-12">#</th>
                  <th className="px-4 py-2.5 font-semibold">원본 파일명</th>
                  <th className="px-4 py-2.5 font-semibold">변경 후 파일명</th>
                  <th className="px-4 py-2.5 font-semibold w-24 text-right">크기</th>
                  <th className="px-4 py-2.5 font-semibold w-20 text-center">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {preview.rows.map((row) => (
                  <tr
                    key={`${row.index}-${row.originalName}`}
                    className={row.isDuplicate ? 'bg-[#FEF2F2]' : 'hover:bg-[#F8FAFC]'}
                  >
                    <td className="px-4 py-2.5 text-[#64748B]">{row.index}</td>
                    <td className="px-4 py-2.5 text-[#475569] break-all">{row.originalName}</td>
                    <td className="px-4 py-2.5 font-semibold text-[#1E334A] break-all">
                      {row.newName}
                    </td>
                    <td className="px-4 py-2.5 text-right text-[#64748B]">
                      {formatByteSize(row.size)}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {row.isDuplicate ? (
                        <span className="font-bold text-[#B91C1C]">중복</span>
                      ) : row.wasSanitized ? (
                        <span className="font-semibold text-[#B45309]">문자치환</span>
                      ) : (
                        <span className="font-semibold text-[#059669]">정상</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 rounded-b-2xl">
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E334A] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F172A]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              변경 목록 CSV 다운로드
            </button>
            <button
              type="button"
              onClick={() => handleDownloadScript('ps1')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-bold text-[#1E334A] hover:bg-[#F1F5F9]"
            >
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              Windows 스크립트 (.ps1)
            </button>
            <button
              type="button"
              onClick={() => handleDownloadScript('sh')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-bold text-[#1E334A] hover:bg-[#F1F5F9]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              macOS·Linux 스크립트 (.sh)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
