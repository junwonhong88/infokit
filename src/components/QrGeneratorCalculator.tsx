import {useEffect, useMemo, useState} from 'react';
import {Check, Copy, Download, QrCode, RotateCcw} from 'lucide-react';
import {
  generateQrCodeDataUrl,
  type QrErrorCorrectionLevel,
} from '../utils/devTools';
import {copyTextToClipboard} from '../utils/shareUtils';
import {DevToolShareActions} from './DevToolShareActions';

type QrPresetType = 'url' | 'text' | 'phone' | 'email' | 'contact';

const PRESET_TABS: Array<{id: QrPresetType; label: string}> = [
  {id: 'url', label: '웹사이트 URL'},
  {id: 'text', label: '일반 텍스트'},
  {id: 'phone', label: '전화번호 (tel)'},
  {id: 'email', label: '이메일 (mailto)'},
  {id: 'contact', label: '연락처 (명함)'},
];

const ERROR_LEVELS: Array<{id: QrErrorCorrectionLevel; label: string}> = [
  {id: 'L', label: 'L (7%)'},
  {id: 'M', label: 'M (15%·권장)'},
  {id: 'Q', label: 'Q (25%)'},
  {id: 'H', label: 'H (30%)'},
];

const COLOR_PRESETS: Array<{label: string; dark: string; light: string}> = [
  {label: '네이비 (기본)', dark: '#1D2E42', light: '#FFFFFF'},
  {label: '블랙', dark: '#111827', light: '#FFFFFF'},
  {label: '그린', dark: '#1D4B43', light: '#FFFFFF'},
  {label: '블루', dark: '#1E40AF', light: '#FFFFFF'},
];

export function QrGeneratorCalculator() {
  const [presetType, setPresetType] = useState<QrPresetType>('url');
  const [urlOrText, setUrlOrText] = useState<string>('https://infokit.site');
  const [phoneInput, setPhoneInput] = useState<string>('');
  const [emailAddress, setEmailAddress] = useState<string>('');
  const [emailSubject, setEmailSubject] = useState<string>('');
  const [contactName, setContactName] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [contactEmail, setContactEmail] = useState<string>('');

  const [size, setSize] = useState<number>(300);
  const [errorLevel, setErrorLevel] = useState<QrErrorCorrectionLevel>('M');
  const [colorIdx, setColorIdx] = useState<number>(0);

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrSvg, setQrSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [svgCopied, setSvgCopied] = useState<boolean>(false);

  const resolvedPayloadText = useMemo(() => {
    if (presetType === 'phone') {
      const cleaned = phoneInput.trim().replace(/[^\d+*-]/g, '');
      if (!cleaned) return '';
      return `tel:${cleaned}`;
    }
    if (presetType === 'email') {
      const addr = emailAddress.trim();
      if (!addr) return '';
      const subj = emailSubject.trim();
      return subj ? `mailto:${addr}?subject=${encodeURIComponent(subj)}` : `mailto:${addr}`;
    }
    if (presetType === 'contact') {
      const name = contactName.trim();
      const phone = contactPhone.trim();
      const email = contactEmail.trim();
      if (!name && !phone && !email) return '';
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        name ? `FN:${name}` : '',
        phone ? `TEL:${phone}` : '',
        email ? `EMAIL:${email}` : '',
        'END:VCARD',
      ]
        .filter(Boolean)
        .join('\n');
    }
    return urlOrText.trim();
  }, [presetType, urlOrText, phoneInput, emailAddress, emailSubject, contactName, contactPhone, contactEmail]);

  useEffect(() => {
    let active = true;
    const content = resolvedPayloadText;
    if (!content) {
      setQrDataUrl('');
      setQrSvg('');
      setError(null);
      return;
    }
    if (content.length > 1200) {
      setQrDataUrl('');
      setQrSvg('');
      setError('입력 길이가 너무 깁니다(1,200자 이하). 내용을 줄여 QR 인식률을 높여 주세요.');
      return;
    }

    const color = COLOR_PRESETS[colorIdx] ?? COLOR_PRESETS[0];
    generateQrCodeDataUrl({
      text: content,
      size,
      errorCorrectionLevel: errorLevel,
      darkColor: color.dark,
      lightColor: color.light,
    })
      .then((res) => {
        if (!active) return;
        setQrDataUrl(res.dataUrl);
        setQrSvg(res.svgString);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setQrDataUrl('');
        setQrSvg('');
        setError(err instanceof Error ? err.message : 'QR코드를 생성할 수 없습니다.');
      });

    return () => {
      active = false;
    };
  }, [resolvedPayloadText, size, errorLevel, colorIdx]);

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `infokit-qrcode-${size}px.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopySvg = async () => {
    if (!qrSvg) return;
    const ok = await copyTextToClipboard(qrSvg);
    if (ok) {
      setSvgCopied(true);
      window.setTimeout(() => setSvgCopied(false), 2000);
    }
  };

  const handleReset = () => {
    setPresetType('url');
    setUrlOrText('https://infokit.site');
    setPhoneInput('');
    setEmailAddress('');
    setEmailSubject('');
    setContactName('');
    setContactPhone('');
    setContactEmail('');
    setSize(300);
    setErrorLevel('M');
    setColorIdx(0);
  };

  const sharePayload = useMemo(
    () => ({
      toolTitle: 'QR코드 생성기',
      primaryLabel: '생성 유형 · 크기',
      primaryValue: `${PRESET_TABS.find((t) => t.id === presetType)?.label ?? 'QR'} · ${size}×${size}px (복원력 ${errorLevel})`,
      summaryLines: [
        `내용 길이: ${resolvedPayloadText.length}자`,
        'PNG 다운로드 및 SVG 코드 복사 지원 (브라우저 즉시 생성)',
      ],
    }),
    [presetType, size, errorLevel, resolvedPayloadText.length]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">QR코드 생성기</h2>
            <p className="mt-1 text-sm text-[#718096]">
              웹사이트 주소, 텍스트, 전화번호, 이메일, 명함 연락처를 서버 전송 없이 브라우저 안에서 즉시 QR코드 이미지로 생성하고 PNG·SVG로 내려받으세요.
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

        {/* 유형 탭 */}
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {PRESET_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPresetType(tab.id)}
              className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                presetType === tab.id
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#E2E8F0] bg-[#F4F6F8] text-[#273444] hover:bg-[#E8EFF5]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 입력 필드 */}
        <div className="mt-5 space-y-4">
          {(presetType === 'url' || presetType === 'text') && (
            <div>
              <label
                htmlFor="qr-main-input"
                className="block text-sm font-semibold text-[#273444]"
              >
                {presetType === 'url' ? '웹사이트 주소 (URL)' : 'QR코드로 변환할 텍스트'}
              </label>
              <textarea
                id="qr-main-input"
                rows={presetType === 'url' ? 2 : 4}
                maxLength={1200}
                value={urlOrText}
                onChange={(e) => setUrlOrText(e.target.value)}
                placeholder={
                  presetType === 'url'
                    ? 'https://example.com'
                    : 'Wi-Fi 안내 문구, 메모, 쿠폰 코드 등 텍스트를 입력하세요'
                }
                className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
              />
            </div>
          )}

          {presetType === 'phone' && (
            <div>
              <label
                htmlFor="qr-phone-input"
                className="block text-sm font-semibold text-[#273444]"
              >
                연결할 전화번호 (스캔 즉시 전화 앱 연결)
              </label>
              <input
                id="qr-phone-input"
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="010-1234-5678 또는 02-123-4567"
                className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#273444] tabular-nums focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5]"
              />
              <p className="mt-1.5 text-xs text-[#718096]">
                입력된 번호는 <code className="rounded bg-[#F4F6F8] px-1 py-0.5">tel:</code> 표준 포맷으로 변환되어 카메라 스캔 시 바로 발신 화면이 열립니다.
              </p>
            </div>
          )}

          {presetType === 'email' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="qr-email-addr" className="block text-sm font-semibold text-[#273444]">
                  받는 이메일 주소
                </label>
                <input
                  id="qr-email-addr"
                  type="email"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  placeholder="hello@example.com"
                  className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-2 focus:ring-[#263B53]/20"
                />
              </div>
              <div>
                <label htmlFor="qr-email-subj" className="block text-sm font-semibold text-[#273444]">
                  기본 제목 (선택)
                </label>
                <input
                  id="qr-email-subj"
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="문의합니다"
                  className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#273444] focus:border-[#263B53] focus:outline-none focus:ring-2 focus:ring-[#263B53]/20"
                />
              </div>
            </div>
          )}

          {presetType === 'contact' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="qr-contact-name" className="block text-sm font-semibold text-[#273444]">
                  이름
                </label>
                <input
                  id="qr-contact-name"
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="홍길동"
                  className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#273444]"
                />
              </div>
              <div>
                <label htmlFor="qr-contact-phone" className="block text-sm font-semibold text-[#273444]">
                  전화번호
                </label>
                <input
                  id="qr-contact-phone"
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="010-1234-5678"
                  className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#273444]"
                />
              </div>
              <div>
                <label htmlFor="qr-contact-email" className="block text-sm font-semibold text-[#273444]">
                  이메일
                </label>
                <input
                  id="qr-contact-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-2 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#273444]"
                />
              </div>
            </div>
          )}

          {/* QR 옵션 */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 p-4 sm:grid-cols-3">
            <div>
              <label htmlFor="qr-size-select" className="block text-xs font-bold text-[#273444]">
                이미지 해상도
              </label>
              <select
                id="qr-size-select"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#273444]"
              >
                <option value={200}>200 × 200 px (소형)</option>
                <option value={300}>300 × 300 px (표준)</option>
                <option value={480}>480 × 480 px (인쇄·고화질)</option>
              </select>
            </div>
            <div>
              <label htmlFor="qr-ec-select" className="block text-xs font-bold text-[#273444]">
                오류 복원 등급
              </label>
              <select
                id="qr-ec-select"
                value={errorLevel}
                onChange={(e) => setErrorLevel(e.target.value as QrErrorCorrectionLevel)}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#273444]"
              >
                {ERROR_LEVELS.map((lv) => (
                  <option key={lv.id} value={lv.id}>
                    {lv.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="qr-color-select" className="block text-xs font-bold text-[#273444]">
                전경 색상
              </label>
              <select
                id="qr-color-select"
                value={colorIdx}
                onChange={(e) => setColorIdx(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#273444]"
              >
                {COLOR_PRESETS.map((preset, idx) => (
                  <option key={preset.label} value={idx}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* 생성 결과 */}
      <section
        aria-live="polite"
        className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-6 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1]/70 pb-4">
          <h3 className="text-lg font-bold text-[#273444]">생성된 QR코드 미리보기</h3>
          <DevToolShareActions payload={sharePayload} copyButtonLabel="정보 복사" />
        </div>

        {error ? (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </div>
        ) : qrDataUrl ? (
          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
              <img
                src={qrDataUrl}
                alt="생성된 QR코드"
                width={220}
                height={220}
                className="h-52 w-52 object-contain"
              />
            </div>

            <div className="flex-1 space-y-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                <p className="text-xs font-semibold text-[#718096]">QR 인코딩 정보</p>
                <p className="mt-1 font-mono-num text-sm font-bold text-[#263B53]">
                  해상도 {size}×{size} px · 오류복원 {errorLevel} · {resolvedPayloadText.length}자
                </p>
                <p className="mt-2 break-all text-xs text-[#718096] line-clamp-3">
                  {resolvedPayloadText}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#263B53] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1D2E42]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>PNG 이미지 다운로드</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopySvg}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#273444] hover:bg-[#F4F6F8]"
                >
                  {svgCopied ? (
                    <Check className="h-4 w-4 text-[#31966B]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 text-[#263B53]" aria-hidden="true" />
                  )}
                  <span>{svgCopied ? 'SVG 코드 복사됨' : 'SVG 벡터 복사'}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-white/75 py-10 text-center">
            <QrCode className="h-10 w-10 text-[#718096]" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-[#718096]">
              위 입력창에 URL이나 내용을 입력하면 QR코드가 즉시 표시됩니다.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
