import {useEffect, useMemo, useState} from 'react';
import {Check, Copy, Eye, EyeOff, RefreshCw, ShieldAlert, ShieldCheck} from 'lucide-react';
import {
  generateSecurePassword,
  type GeneratedPasswordResult,
} from '../utils/devTools';
import {copyTextToClipboard} from '../utils/shareUtils';
import {DevToolShareActions} from './DevToolShareActions';

export function PasswordGeneratorCalculator() {
  const [length, setLength] = useState<number>(16);
  const [uppercase, setUppercase] = useState<boolean>(true);
  const [lowercase, setLowercase] = useState<boolean>(true);
  const [numbers, setNumbers] = useState<boolean>(true);
  const [symbols, setSymbols] = useState<boolean>(true);
  const [excludeSimilar, setExcludeSimilar] = useState<boolean>(true);
  const [excludeChars, setExcludeChars] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(true);

  const [generated, setGenerated] = useState<GeneratedPasswordResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const regenerate = () => {
    try {
      const res = generateSecurePassword({
        length,
        uppercase,
        lowercase,
        numbers,
        symbols,
        excludeSimilar,
        excludeChars,
      });
      setGenerated(res);
      setError(null);
      setCopied(false);
    } catch (err) {
      setGenerated(null);
      setError(err instanceof Error ? err.message : '비밀번호를 생성할 수 없습니다.');
    }
  };

  useEffect(() => {
    regenerate();
  }, [length, uppercase, lowercase, numbers, symbols, excludeSimilar, excludeChars]);

  const handleCopyPassword = async () => {
    if (!generated?.password) return;
    const ok = await copyTextToClipboard(generated.password);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  // 보안상 생성된 실제 비밀번호 문자열은 공유 메시지/URL/기록에 절대 포함하지 않습니다.
  const sharePayload = useMemo(
    () => ({
      toolTitle: '안전한 비밀번호 생성기',
      primaryLabel: '보안 정책 · 예상 엔트로피',
      primaryValue: generated
        ? `${length}자리 · 약 ${generated.entropyBits} bit (${generated.strengthLabel})`
        : `${length}자리 비밀번호 정책`,
      summaryLines: [
        `문자 조합: ${[
          uppercase ? '대문자' : '',
          lowercase ? '소문자' : '',
          numbers ? '숫자' : '',
          symbols ? '특수문자' : '',
        ]
          .filter(Boolean)
          .join('·')}`,
        '보안을 위해 생성된 실제 비밀번호 값은 공유 메시지에 포함되지 않습니다.',
      ],
    }),
    [generated, length, uppercase, lowercase, numbers, symbols]
  );

  const strengthColor =
    generated?.strengthLabel === '매우 강함'
      ? 'bg-[#31966B] text-white'
      : generated?.strengthLabel === '강함'
        ? 'bg-[#3975C6] text-white'
        : generated?.strengthLabel === '보통'
          ? 'bg-amber-500 text-white'
          : 'bg-red-600 text-white';

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-xl font-bold text-[#273444]">비밀번호 생성기</h2>
          <p className="mt-1 text-sm text-[#718096]">
            브라우저 표준 암호화 난수(`crypto.getRandomValues`)만을 사용해 예측 불가능한 강력한 비밀번호를 즉시 생성합니다. 생성된 비밀번호는 저장되거나 서버로 전송되지 않습니다.
          </p>
        </div>

        {/* 길이 슬라이더 */}
        <div className="mt-6">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="pw-length-range" className="text-sm font-semibold text-[#273444]">
              비밀번호 길이
            </label>
            <span className="font-mono-num rounded-lg bg-[#E8EFF5] px-3 py-1 text-sm font-bold text-[#263B53]">
              {length}자
            </span>
          </div>
          <input
            id="pw-length-range"
            type="range"
            min={6}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="mt-3 w-full accent-[#263B53]"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {[8, 12, 16, 20, 24, 32].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setLength(preset)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  length === preset
                    ? 'border-[#263B53] bg-[#263B53] text-white'
                    : 'border-[#E2E8F0] bg-[#F4F6F8] text-[#273444] hover:bg-[#E8EFF5]'
                }`}
              >
                {preset}자
              </button>
            ))}
          </div>
        </div>

        {/* 문자 유형 */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {label: '대문자 (A-Z)', checked: uppercase, set: setUppercase},
            {label: '소문자 (a-z)', checked: lowercase, set: setLowercase},
            {label: '숫자 (0-9)', checked: numbers, set: setNumbers},
            {label: '특수문자 (!@#$)', checked: symbols, set: setSymbols},
          ].map((opt) => (
            <label
              key={opt.label}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-xs font-semibold transition-colors ${
                opt.checked
                  ? 'border-[#3975C6] bg-[#EDF3FC] text-[#263B53]'
                  : 'border-[#E2E8F0] bg-white text-[#718096]'
              }`}
            >
              <span>{opt.label}</span>
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={(e) => opt.set(e.target.checked)}
                className="h-4 w-4 accent-[#3975C6]"
              />
            </label>
          ))}
        </div>

        {/* 추가 옵션 */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 px-4 py-3">
            <div>
              <span className="block text-xs font-bold text-[#273444]">헷갈리는 유사 문자 제외</span>
              <span className="mt-0.5 block text-[11px] text-[#718096]">
                숫자 0·1, 영문 O·o·l·I·| 문자를 제외합니다.
              </span>
            </div>
            <input
              type="checkbox"
              checked={excludeSimilar}
              onChange={(e) => setExcludeSimilar(e.target.checked)}
              className="h-4 w-4 shrink-0 accent-[#263B53]"
            />
          </label>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 px-4 py-3">
            <label htmlFor="pw-exclude-custom" className="block text-xs font-bold text-[#273444]">
              특정 문자 추가 제외 (선택)
            </label>
            <input
              id="pw-exclude-custom"
              type="text"
              maxLength={40}
              value={excludeChars}
              onChange={(e) => setExcludeChars(e.target.value)}
              placeholder="예: $&/\ (입력 문자를 제외하고 생성)"
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs text-[#273444]"
            />
          </div>
        </div>
      </section>

      {/* 생성 결과 */}
      <section
        aria-live="polite"
        className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
          <div className="flex items-center gap-2.5">
            <h3 className="text-lg font-bold text-[#273444]">생성된 비밀번호</h3>
            {generated && (
              <span className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${strengthColor}`}>
                {generated.strengthLabel} ({generated.entropyBits} bit)
              </span>
            )}
          </div>
          <DevToolShareActions payload={sharePayload} copyButtonLabel="보안 정책 복사" />
        </div>

        {error ? (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : (
          generated && (
            <div className="mt-5 space-y-4">
              <div className="flex flex-col gap-3 rounded-2xl border border-[#263B53]/20 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-mono-num break-all text-xl font-bold tracking-wider text-[#263B53] sm:text-2xl">
                    {showPassword ? generated.password : '•'.repeat(generated.password.length)}
                  </p>
                  <p className="mt-1.5 text-xs text-[#718096]">
                    사용 가능 문자 집합 {generated.poolSize}종 · 예상 엔트로피 {generated.entropyBits} bits
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 표시하기'}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{showPassword ? '가리기' : '보기'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyPassword}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#263B53] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D2E42]"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-[#A7F3D0]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{copied ? '비밀번호 복사됨' : '비밀번호 복사'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={regenerate}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F4F6F8] px-4 py-2 text-xs font-bold text-[#263B53] hover:bg-[#E8EFF5]"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>다시 생성</span>
                  </button>
                </div>
              </div>

              <p className="flex items-start gap-2 rounded-xl border border-[#CFEAD9] bg-[#ECF7F2] px-4 py-3 text-xs leading-relaxed text-[#1D4B43]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#31966B]" aria-hidden="true" />
                <span>
                  <strong>개인정보·보안 보호 안내:</strong> 생성된 비밀번호는 브라우저 메모리에만 존재하며 로컬 스토리지·URL·구글 애널리틱스·공유 메시지에 절대 포함되지 않습니다.
                </span>
              </p>
            </div>
          )
        )}
      </section>
    </div>
  );
}
