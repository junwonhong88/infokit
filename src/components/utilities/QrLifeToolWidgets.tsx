import {useEffect, useMemo, useRef, useState} from 'react';
import {Camera, Check, Copy, Download, ExternalLink, FileUp, Pause, Play, RefreshCw, RotateCcw, Trash2} from 'lucide-react';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {getStage4UiStrings} from '../../config/stage4ToolsI18n';
import type {UtilityUiStrings} from '../../config/utilityI18n';
import {generatePaletteFromHex, hexToRgb, pickRandomItems, generateRandomTeams, rgbToHex, rgbToHsl} from '../../utils/devUtilities';
import {buildBarcodeSvg, encodeCode128B, encodeEan13} from '../../utils/barcodeEncoder';

const INPUT_CLS =
  'mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#1E293B] focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';

const DDAY_STORAGE_KEY = 'infokit_dday_items_v1';

interface DDayItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
}

const WORLD_CITIES = [
  {id: 'utc', label: 'UTC', tz: 'UTC'},
  {id: 'nyc', label: 'New York', tz: 'America/New_York'},
  {id: 'lax', label: 'Los Angeles', tz: 'America/Los_Angeles'},
  {id: 'tor', label: 'Toronto', tz: 'America/Toronto'},
  {id: 'sao', label: 'São Paulo', tz: 'America/Sao_Paulo'},
  {id: 'lon', label: 'London', tz: 'Europe/London'},
  {id: 'par', label: 'Paris', tz: 'Europe/Paris'},
  {id: 'ber', label: 'Berlin', tz: 'Europe/Berlin'},
  {id: 'mad', label: 'Madrid', tz: 'Europe/Madrid'},
  {id: 'bom', label: 'Mumbai', tz: 'Asia/Kolkata'},
  {id: 'sha', label: 'Shanghai', tz: 'Asia/Shanghai'},
  {id: 'sel', label: 'Seoul', tz: 'Asia/Seoul'},
  {id: 'tyo', label: 'Tokyo', tz: 'Asia/Tokyo'},
  {id: 'syd', label: 'Sydney', tz: 'Australia/Sydney'},
];

function formatStopwatch(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const cs = Math.floor((ms % 1000) / 10);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function getLocalHourMinuteInZone(utcMs: number, tz: string): {hour: number; minute: number; text: string; dateText: string} {
  const dt = new Date(utcMs);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(dt);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  const dateText = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    month: 'short',
    day: '2-digit',
  }).format(dt);
  return {
    hour,
    minute,
    text: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    dateText,
  };
}

function safeHttpUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function QrLifeToolWidget({
  slug,
  ui,
  locale = 'en-US',
}: {
  slug: string;
  ui: UtilityUiStrings;
  locale?: GlobalLocaleCode;
}) {
  const stage4Ui = getStage4UiStrings(locale);
  // QR Generator
  const [qrType, setQrType] = useState<'url' | 'text' | 'email' | 'phone' | 'wifi' | 'vcard' | 'geo'>('url');
  const [qrText, setQrText] = useState('https://infokit.site/global/');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiAuth, setWifiAuth] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [vcName, setVcName] = useState('');
  const [vcOrg, setVcOrg] = useState('');
  const [vcPhone, setVcPhone] = useState('');
  const [vcEmail, setVcEmail] = useState('');
  const [geoLat, setGeoLat] = useState('37.5665');
  const [geoLng, setGeoLng] = useState('126.9780');
  const [qrSize, setQrSize] = useState(320);
  const [qrEcl, setQrEcl] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [qrFg, setQrFg] = useState('#1E334A');
  const [qrBg, setQrBg] = useState('#FFFFFF');
  const [qrPngUrl, setQrPngUrl] = useState('');
  const [qrSvgText, setQrSvgText] = useState('');
  const [qrErr, setQrErr] = useState('');

  // QR & Barcode Scanner (explicit consent before camera access + image upload fallback)
  const [cameraActive, setCameraActive] = useState(false);
  const [scanResult, setScanResult] = useState('');
  const [scanFormat, setScanFormat] = useState('');
  const [scanError, setScanError] = useState('');
  const [barcodeDetectorSupported, setBarcodeDetectorSupported] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  // Barcode Generator
  const [bcType, setBcType] = useState<'code128' | 'ean13'>('code128');
  const [bcValue, setBcValue] = useState('INFOKIT-2026');
  const [bcHeight, setBcHeight] = useState(90);
  const [bcBarW, setBcBarW] = useState(2);
  const [bcShowLabel, setBcShowLabel] = useState(true);
  const [bcFg, setBcFg] = useState('#111827');
  const [bcBg, setBcBg] = useState('#FFFFFF');

  // D-Day Calculator
  const [ddayItems, setDdayItems] = useState<DDayItem[]>([]);
  const [ddayTitle, setDdayTitle] = useState('');
  const [ddayDate, setDdayDate] = useState(() => {
    const dt = new Date(Date.now() + 30 * 86_400_000);
    return dt.toISOString().slice(0, 10);
  });

  // Meeting Time Finder
  const [meetDate, setMeetDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [meetZones, setMeetZones] = useState<string[]>(['sel', 'lon', 'nyc', 'lax']);
  const [workStart, setWorkStart] = useState(9);
  const [workEnd, setWorkEnd] = useState(18);

  // Random tools
  const [randMin, setRandMin] = useState(1);
  const [randMax, setRandMax] = useState(100);
  const [randCount, setRandCount] = useState(1);
  const [allowDup, setAllowDup] = useState(false);
  const [randNums, setRandNums] = useState<number[]>([]);
  const [listInput, setListInput] = useState('Alice\nBob\nCharlie\nDiana\nEthan\nFiona');
  const [pickCount, setPickCount] = useState(1);
  const [teamCount, setTeamCount] = useState(2);
  const [pickedItems, setPickedItems] = useState<string[]>([]);
  const [teams, setTeams] = useState<string[][]>([]);
  const [decision, setDecision] = useState('');

  // Color palette & picker
  const [baseHex, setBaseHex] = useState('#2B63B8');
  const [harmony, setHarmony] = useState<'analogous' | 'complementary' | 'triadic' | 'monochrome'>('analogous');
  const [copiedKey, setCopiedKey] = useState('');

  // Stopwatch (drift-free performance.now())
  const [swRunning, setSwRunning] = useState(false);
  const [swElapsed, setSwElapsed] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const swStartRef = useRef<number>(0);

  // Countdown Timer (with hours + chime mute toggle)
  const [timerHour, setTimerHour] = useState(0);
  const [timerMin, setTimerMin] = useState(5);
  const [timerSec, setTimerSec] = useState(0);
  const [timerRemMs, setTimerRemMs] = useState(5 * 60 * 1000);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerDone, setTimerDone] = useState(false);
  const [timerMute, setTimerMute] = useState(false);
  const timerEndRef = useRef<number>(0);
  const timerMuteRef = useRef<boolean>(false);

  // World Clock
  const [now, setNow] = useState(() => new Date());
  const [selectedCities, setSelectedCities] = useState<string[]>(['nyc', 'lon', 'ber', 'tyo', 'sel', 'syd']);

  useEffect(() => {
    timerMuteRef.current = timerMute;
  }, [timerMute]);

  useEffect(() => {
    if (slug !== 'barcode-scanner') return;
    setBarcodeDetectorSupported(typeof window !== 'undefined' && 'BarcodeDetector' in window);
  }, [slug]);

  useEffect(() => {
    if (slug !== 'dday-calculator') return;
    try {
      const raw = window.localStorage.getItem(DDAY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setDdayItems(
            parsed.filter(
              (item): item is DDayItem =>
                Boolean(item) &&
                typeof (item as DDayItem).id === 'string' &&
                typeof (item as DDayItem).title === 'string' &&
                typeof (item as DDayItem).date === 'string'
            )
          );
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [slug]);

  const copyText = async (val: string, key: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 1600);
    } catch {
      // ignore
    }
  };

  // Build QR payload
  const qrPayload = useMemo(() => {
    if (qrType === 'wifi') {
      return `WIFI:T:${wifiAuth};S:${wifiSsid.replace(/([;,:])/g, '\\$1')};P:${wifiPass.replace(/([;,:])/g, '\\$1')};;`;
    }
    if (qrType === 'email') return qrText.startsWith('mailto:') ? qrText : `mailto:${qrText}`;
    if (qrType === 'phone') return qrText.startsWith('tel:') ? qrText : `tel:${qrText}`;
    if (qrType === 'vcard') {
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${vcName.trim()}`,
        vcOrg.trim() ? `ORG:${vcOrg.trim()}` : '',
        vcPhone.trim() ? `TEL:${vcPhone.trim()}` : '',
        vcEmail.trim() ? `EMAIL:${vcEmail.trim()}` : '',
        'END:VCARD',
      ]
        .filter(Boolean)
        .join('\n');
    }
    if (qrType === 'geo') {
      return `geo:${geoLat.trim()},${geoLng.trim()}`;
    }
    return qrText;
  }, [qrType, qrText, wifiAuth, wifiSsid, wifiPass, vcName, vcOrg, vcPhone, vcEmail, geoLat, geoLng]);

  useEffect(() => {
    if (slug !== 'qr-code-generator') return;
    if (!qrPayload.trim()) {
      setQrPngUrl('');
      setQrSvgText('');
      return;
    }
    let active = true;
    setQrErr('');
    void import('qrcode')
      .then((QRCodeMod) => {
        const QRCode = QRCodeMod.default ?? QRCodeMod;
        return Promise.all([
          QRCode.toDataURL(qrPayload, {
            width: Math.max(200, Math.min(512, qrSize)),
            margin: 2,
            errorCorrectionLevel: qrEcl,
            color: {dark: qrFg, light: qrBg},
          }),
          QRCode.toString(qrPayload, {
            type: 'svg',
            margin: 2,
            errorCorrectionLevel: qrEcl,
            color: {dark: qrFg, light: qrBg},
          }),
        ]);
      })
      .then(([png, svg]) => {
        if (!active) return;
        setQrPngUrl(png);
        setQrSvgText(svg);
      })
      .catch((err) => {
        if (!active) return;
        setQrErr(err instanceof Error ? err.message : 'Unable to generate QR code.');
      });
    return () => {
      active = false;
    };
  }, [slug, qrPayload, qrSize, qrEcl, qrFg, qrBg]);

  // Stop camera helper
  const stopCamera = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) stopCamera();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      stopCamera();
    };
  }, [slug]);

  // Stopwatch loop
  useEffect(() => {
    if (slug !== 'stopwatch' || !swRunning) return;
    const id = window.setInterval(() => {
      setSwElapsed(performance.now() - swStartRef.current);
    }, 33);
    return () => window.clearInterval(id);
  }, [slug, swRunning]);

  // Countdown Timer loop
  useEffect(() => {
    if (slug !== 'countdown-timer' || !timerRunning) return;
    const id = window.setInterval(() => {
      const left = Math.max(0, timerEndRef.current - performance.now());
      setTimerRemMs(left);
      if (left <= 0) {
        setTimerRunning(false);
        setTimerDone(true);
        if (!timerMuteRef.current) {
          try {
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = 880;
            osc.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.35);
          } catch {
            // audio blocked or unsupported
          }
        }
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [slug, timerRunning]);

  // World Clock tick
  useEffect(() => {
    if (slug !== 'world-clock') return;
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [slug]);

  // 1. QR Code Generator
  if (slug === 'qr-code-generator') {
    const svgBlobUrl = qrSvgText ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvgText)}` : '';
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-6">
          <div className="flex flex-wrap gap-2">
            {(['url', 'text', 'email', 'phone', 'wifi', 'vcard', 'geo'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setQrType(t)}
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold uppercase ${
                  qrType === t ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {qrType === 'wifi' ? (
            <div className="space-y-3">
              <div><label className="text-xs font-semibold">Network Name (SSID)</label><input type="text" value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold">Password (never stored)</label><input type="text" value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} className={INPUT_CLS} /></div>
              <div>
                <label className="text-xs font-semibold">Encryption</label>
                <select value={wifiAuth} onChange={(e) => setWifiAuth(e.target.value as typeof wifiAuth)} className={INPUT_CLS}>
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open (no password)</option>
                </select>
              </div>
            </div>
          ) : qrType === 'vcard' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div><label className="text-xs font-semibold">Full Name</label><input type="text" value={vcName} onChange={(e) => setVcName(e.target.value)} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold">Organization</label><input type="text" value={vcOrg} onChange={(e) => setVcOrg(e.target.value)} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold">Phone</label><input type="tel" value={vcPhone} onChange={(e) => setVcPhone(e.target.value)} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold">Email</label><input type="email" value={vcEmail} onChange={(e) => setVcEmail(e.target.value)} className={INPUT_CLS} /></div>
            </div>
          ) : qrType === 'geo' ? (
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs font-semibold">Latitude</label><input type="text" value={geoLat} onChange={(e) => setGeoLat(e.target.value)} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold">Longitude</label><input type="text" value={geoLng} onChange={(e) => setGeoLng(e.target.value)} className={INPUT_CLS} /></div>
            </div>
          ) : (
            <div>
              <label className="text-xs font-semibold text-[#1E334A]">Content ({qrType})</label>
              <textarea rows={4} value={qrText} onChange={(e) => setQrText(e.target.value)} className={INPUT_CLS} />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 border-t border-[#F1F5F9] pt-4 sm:grid-cols-4">
            <div className="col-span-2">
              <div className="flex justify-between text-xs font-semibold text-[#1E334A]">
                <span>Size</span><span className="tabular-nums">{qrSize} px</span>
              </div>
              <input type="range" min={200} max={512} step={16} value={qrSize} onChange={(e) => setQrSize(Number(e.target.value))} className="mt-2 w-full accent-[#2B63B8]" />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#1E334A]">ECC</label>
              <select value={qrEcl} onChange={(e) => setQrEcl(e.target.value as typeof qrEcl)} className={INPUT_CLS}>
                <option value="L">L (7%)</option>
                <option value="M">M (15%)</option>
                <option value="Q">Q (25%)</option>
                <option value="H">H (30%)</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><label className="text-[11px] font-semibold">FG</label><input type="color" value={qrFg} onChange={(e) => setQrFg(e.target.value)} className="mt-1.5 h-9 w-full cursor-pointer rounded border border-[#CBD5E1]" /></div>
              <div><label className="text-[11px] font-semibold">BG</label><input type="color" value={qrBg} onChange={(e) => setQrBg(e.target.value)} className="mt-1.5 h-9 w-full cursor-pointer rounded border border-[#CBD5E1]" /></div>
            </div>
          </div>

          {qrErr && <p className="text-xs font-semibold text-[#B64758]">{qrErr}</p>}
        </div>

        <div className="flex flex-col items-center justify-center space-y-4 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-6 lg:col-span-6">
          {qrPngUrl ? (
            <>
              <img src={qrPngUrl} alt="Generated QR code" className="h-56 w-56 rounded-xl border border-[#E2E8F0] bg-white p-2 object-contain" />
              <div className="flex flex-wrap gap-2">
                <a href={qrPngUrl} download="infokit-qr.png" className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2B63B8] px-4 text-xs font-semibold text-white hover:bg-[#1E4F96]">
                  <Download className="h-3.5 w-3.5" /> PNG ({qrSize}px)
                </a>
                {svgBlobUrl && (
                  <a href={svgBlobUrl} download="infokit-qr.svg" className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#1E334A] hover:bg-[#F8FAFC]">
                    <Download className="h-3.5 w-3.5" /> SVG
                  </a>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-[#64748B]">Enter content to generate a QR code.</p>
          )}
        </div>
      </div>
    );
  }

  // 2. QR Code Scanner (explicit consent + image upload fallback + safe URL notice)
  if (slug === 'qr-code-scanner') {
    const startCamera = async () => {
      setScanError('');
      setScanResult('');
      try {
        const jsQRMod = await import('jsqr');
        const jsQR = jsQRMod.default ?? jsQRMod;
        const stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment'}});
        streamRef.current = stream;
        setCameraActive(true);
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
        }
        const tick = () => {
          const v = videoRef.current;
          const c = canvasRef.current;
          if (v && c && v.readyState === v.HAVE_ENOUGH_DATA) {
            c.width = v.videoWidth;
            c.height = v.videoHeight;
            const ctx = c.getContext('2d');
            if (ctx) {
              ctx.drawImage(v, 0, 0, c.width, c.height);
              const imgData = ctx.getImageData(0, 0, c.width, c.height);
              const code = jsQR(imgData.data, imgData.width, imgData.height);
              if (code?.data) {
                setScanResult(code.data);
                stopCamera();
                return;
              }
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } catch (err) {
        setScanError(err instanceof Error ? err.message : 'Camera permission denied or unavailable. Upload an image instead.');
      }
    };

    const scanImageFile = async (file: File | undefined) => {
      if (!file) return;
      setScanError('');
      setScanResult('');
      const url = URL.createObjectURL(file);
      try {
        const jsQRMod = await import('jsqr');
        const jsQR = jsQRMod.default ?? jsQRMod;
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('Could not decode image.'));
          el.src = url;
        });
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable.');
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, c.width, c.height);
        const code = jsQR(data.data, data.width, data.height);
        if (code?.data) setScanResult(code.data);
        else setScanError('No QR code detected in the uploaded image.');
      } catch (err) {
        setScanError(err instanceof Error ? err.message : 'Image scan failed.');
      } finally {
        URL.revokeObjectURL(url);
      }
    };

    const safeHref = scanResult ? safeHttpUrl(scanResult) : null;

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5">
          <p className="text-xs leading-relaxed text-[#475569]">
            <strong>Camera permission notice:</strong> Your camera video stays strictly inside your browser for decoding QR frames and is never recorded or uploaded. Click below only when you want to enable camera scanning, or upload a QR image instead.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {!cameraActive ? (
              <button type="button" onClick={() => void startCamera()} className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2B63B8] px-4 text-xs font-semibold text-white hover:bg-[#1E4F96]">
                <Camera className="h-4 w-4" /> Enable Camera &amp; Scan
              </button>
            ) : (
              <button type="button" onClick={stopCamera} className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#B64758] bg-white px-4 text-xs font-semibold text-[#B64758]">
                Stop Camera
              </button>
            )}
            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#1E334A] hover:bg-[#F8FAFC]">
              <FileUp className="h-4 w-4 text-[#2B63B8]" /> Upload QR Image
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => { void scanImageFile(e.target.files?.[0]); e.target.value = ''; }} />
            </label>
          </div>
        </div>
        <div className={cameraActive ? 'overflow-hidden rounded-2xl border border-[#E2E8F0] bg-black' : 'hidden'}>
          <video ref={videoRef} playsInline muted className="mx-auto max-h-80 w-full object-contain" />
          <canvas ref={canvasRef} className="hidden" />
        </div>
        {scanError && <p className="rounded-xl border border-[#F5D0D6] bg-[#FFF5F6] p-3 text-xs font-semibold text-[#B64758]">{scanError}</p>}
        {scanResult && (
          <div className="space-y-3 rounded-2xl border border-[#CBE9DC] bg-[#EAF6F1] p-5">
            <p className="text-xs font-bold text-[#247A59]">Decoded QR Content</p>
            <p className="break-all rounded-lg bg-white p-3 font-mono text-sm text-[#1E334A]">{scanResult}</p>
            {safeHref && (
              <p className="rounded-lg border border-[#F5D0D6] bg-[#FFF5F6] p-2.5 text-xs text-[#B64758]">
                <strong>Link safety check:</strong> We never auto-open scanned URLs. Verify the domain above before visiting.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => void copyText(scanResult, 'qr')} className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2B63B8] px-3.5 text-xs font-semibold text-white">
                {copiedKey === 'qr' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'qr' ? ui.copied : ui.copy}</span>
              </button>
              {safeHref && (
                <a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#247A59] bg-white px-3.5 text-xs font-semibold text-[#247A59] hover:bg-[#EAF6F1]"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Open Link Manually
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2b. Barcode Generator (Code 128B & EAN-13 pure TS encoder)
  if (slug === 'barcode-generator') {
    const encoded = bcType === 'code128' ? encodeCode128B(bcValue) : encodeEan13(bcValue);
    const svgText = encoded.ok
      ? buildBarcodeSvg(encoded, {barWidth: bcBarW, height: bcHeight, showLabel: bcShowLabel, fg: bcFg, bg: bcBg})
      : '';
    const svgUrl = svgText ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}` : '';

    const downloadPng = () => {
      if (!svgUrl) return;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width * 2;
        canvas.height = img.height * 2;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.scale(2, 2);
        ctx.drawImage(img, 0, 0);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `barcode-${bcType}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      };
      img.src = svgUrl;
    };

    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setBcType('code128'); setBcValue('INFOKIT-2026'); }}
              className={`min-h-[38px] flex-1 rounded-lg border text-xs font-semibold ${
                bcType === 'code128' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'
              }`}
            >
              Code 128B
            </button>
            <button
              type="button"
              onClick={() => { setBcType('ean13'); setBcValue('880123456789'); }}
              className={`min-h-[38px] flex-1 rounded-lg border text-xs font-semibold ${
                bcType === 'ean13' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'
              }`}
            >
              EAN-13
            </button>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#1E334A]">
              {bcType === 'ean13' ? '12 or 13 digits (auto check-digit)' : 'Printable ASCII text (Code 128B)'}
            </label>
            <input type="text" value={bcValue} onChange={(e) => setBcValue(e.target.value)} className={`${INPUT_CLS} font-mono`} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold">Bar width ({bcBarW}px)</label>
              <input type="range" min={1} max={4} step={0.5} value={bcBarW} onChange={(e) => setBcBarW(Number(e.target.value))} className="mt-2 w-full accent-[#2B63B8]" />
            </div>
            <div>
              <label className="text-xs font-semibold">Height ({bcHeight}px)</label>
              <input type="range" min={40} max={160} step={5} value={bcHeight} onChange={(e) => setBcHeight(Number(e.target.value))} className="mt-2 w-full accent-[#2B63B8]" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5 font-medium text-[#334155]">
              <input type="checkbox" checked={bcShowLabel} onChange={(e) => setBcShowLabel(e.target.checked)} /> Show text label
            </label>
            <label className="inline-flex items-center gap-1.5">FG <input type="color" value={bcFg} onChange={(e) => setBcFg(e.target.value)} className="h-7 w-9 rounded border" /></label>
            <label className="inline-flex items-center gap-1.5">BG <input type="color" value={bcBg} onChange={(e) => setBcBg(e.target.value)} className="h-7 w-9 rounded border" /></label>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center space-y-4 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-6 lg:col-span-7">
          {encoded.ok && svgUrl ? (
            <>
              <img src={svgUrl} alt={`Generated ${bcType} barcode`} className="max-w-full rounded-xl border border-[#E2E8F0] bg-white p-3" />
              <div className="flex flex-wrap gap-2">
                <a href={svgUrl} download={`barcode-${bcType}.svg`} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2B63B8] px-4 text-xs font-semibold text-white hover:bg-[#1E4F96]">
                  <Download className="h-3.5 w-3.5" /> SVG
                </a>
                <button type="button" onClick={downloadPng} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#1E334A] hover:bg-[#F8FAFC]">
                  <Download className="h-3.5 w-3.5" /> PNG
                </button>
              </div>
              <p className="text-[11px] text-[#64748B]">Encoded value: <strong className="font-mono">{encoded.normalizedValue}</strong></p>
            </>
          ) : (
            <p className="rounded-lg border border-[#F5D0D6] bg-[#FFF5F6] p-3 text-xs font-semibold text-[#B64758]">
              {encoded.error ?? 'Invalid barcode input.'}
            </p>
          )}
        </div>
      </div>
    );
  }

  // 2c. Barcode Scanner (honest BarcodeDetector feature detection)
  if (slug === 'barcode-scanner') {
    type DetectorInstance = {
      detect: (src: HTMLImageElement | HTMLVideoElement) => Promise<Array<{rawValue?: string; format?: string}>>;
    };
    type DetectorCtor = new (opts?: {formats?: string[]}) => DetectorInstance;
    const getDetector = (): DetectorInstance | null => {
      const ctor = (window as unknown as {BarcodeDetector?: DetectorCtor}).BarcodeDetector;
      if (!ctor) return null;
      return new ctor({formats: ['ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a', 'upc_e', 'qr_code']});
    };

    const startBcCamera = async () => {
      setScanError('');
      setScanResult('');
      setScanFormat('');
      const detector = getDetector();
      if (!detector) {
        setScanError(stage4Ui.unsupportedBarcodeBody);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment'}});
        streamRef.current = stream;
        setCameraActive(true);
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
        }
        const tick = async () => {
          const v = videoRef.current;
          if (v && v.readyState === v.HAVE_ENOUGH_DATA) {
            try {
              const found = await detector.detect(v);
              if (found[0]?.rawValue) {
                setScanResult(found[0].rawValue);
                setScanFormat(found[0].format ?? 'barcode');
                stopCamera();
                return;
              }
            } catch {
              // skip transient frame decode error
            }
          }
          rafRef.current = requestAnimationFrame(() => void tick());
        };
        rafRef.current = requestAnimationFrame(() => void tick());
      } catch (err) {
        const errName = (err as {name?: string} | null)?.name;
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          setScanError(stage4Ui.cameraPermissionDenied);
        } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
          setScanError(stage4Ui.cameraNotFound);
        } else {
          setScanError(err instanceof Error ? err.message : stage4Ui.cameraPermissionDenied);
        }
      }
    };

    const scanBcImage = async (file: File | undefined) => {
      if (!file) return;
      setScanError('');
      setScanResult('');
      setScanFormat('');
      const detector = getDetector();
      if (!detector) {
        setScanError(stage4Ui.unsupportedBarcodeBody);
        return;
      }
      const url = URL.createObjectURL(file);
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('Could not decode image.'));
          el.src = url;
        });
        const found = await detector.detect(img);
        if (found[0]?.rawValue) {
          setScanResult(found[0].rawValue);
          setScanFormat(found[0].format ?? 'barcode');
        } else {
          setScanError('No supported 1D/2D barcode detected in this image.');
        }
      } catch (err) {
        setScanError(err instanceof Error ? err.message : 'Barcode image scan failed.');
      } finally {
        URL.revokeObjectURL(url);
      }
    };

    const safeHref = scanResult ? safeHttpUrl(scanResult) : null;

    return (
      <div className="space-y-5">
        {barcodeDetectorSupported === false && (
          <div className="rounded-xl border border-[#F5D0D6] bg-[#FFF5F6] p-4 text-xs leading-relaxed text-[#B64758]">
            <p className="font-bold">{stage4Ui.unsupportedBarcodeTitle}</p>
            <p className="mt-1">
              {stage4Ui.unsupportedBarcodeBody}{' '}
              <a href="/global/qr-code-scanner/" className="font-bold underline">
                QR Code Scanner
              </a>
            </p>
          </div>
        )}
        <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5">
          <p className="text-xs leading-relaxed text-[#475569]">
            {stage4Ui.cameraPermissionNotice}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {!cameraActive ? (
              <button
                type="button"
                disabled={barcodeDetectorSupported === false}
                onClick={() => void startBcCamera()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2B63B8] px-4 text-xs font-semibold text-white hover:bg-[#1E4F96] disabled:opacity-45"
              >
                <Camera className="h-4 w-4" /> Enable Camera &amp; Scan
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#B64758] bg-white px-4 text-xs font-semibold text-[#B64758]"
              >
                Stop Camera
              </button>
            )}
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#1E334A] hover:bg-[#F8FAFC]">
              <FileUp className="h-4 w-4 text-[#2B63B8]" /> Upload Barcode Image
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  void scanBcImage(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>
        <div className={cameraActive ? 'overflow-hidden rounded-2xl border border-[#E2E8F0] bg-black' : 'hidden'}>
          <video ref={videoRef} playsInline muted className="mx-auto max-h-80 w-full object-contain" />
        </div>
        {scanError && <p className="rounded-xl border border-[#F5D0D6] bg-[#FFF5F6] p-3 text-xs font-semibold text-[#B64758]">{scanError}</p>}
        {scanResult && (
          <div className="space-y-3 rounded-2xl border border-[#CBE9DC] bg-[#EAF6F1] p-5">
            <p className="text-xs font-bold text-[#247A59]">Detected ({scanFormat || 'barcode'})</p>
            <p className="break-all rounded-lg bg-white p-3 font-mono text-sm text-[#1E334A]">{scanResult}</p>
            {safeHref && (
              <p className="rounded-lg border border-[#F5D0D6] bg-[#FFF5F6] p-2.5 text-xs text-[#B64758]">
                {stage4Ui.safeUrlWarning}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void copyText(scanResult, 'bc')}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#2B63B8] px-4 text-xs font-semibold text-white"
              >
                {copiedKey === 'bc' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'bc' ? ui.copied : ui.copy}</span>
              </button>
              {safeHref && (
                <a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#247A59] bg-white px-4 text-xs font-semibold text-[#247A59] hover:bg-[#EAF6F1]"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Open Link Manually
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2d. D-Day Calculator (localStorage multi-event)
  if (slug === 'dday-calculator') {
    const todayUtc = (() => {
      const n = new Date();
      return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
    })();

    const calcDiffDays = (isoDate: string): number => {
      const [y, m, d] = isoDate.split('-').map(Number);
      if (!y || !m || !d) return 0;
      const targetUtc = Date.UTC(y, m - 1, d);
      return Math.round((targetUtc - todayUtc) / 86_400_000);
    };

    const persist = (next: DDayItem[]) => {
      setDdayItems(next);
      try {
        window.localStorage.setItem(DDAY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
    };

    const addEvent = (e: React.FormEvent) => {
      e.preventDefault();
      if (!ddayDate) return;
      const item: DDayItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: ddayTitle.trim() || ddayDate,
        date: ddayDate,
      };
      persist([item, ...ddayItems].slice(0, 30));
      setDdayTitle('');
    };

    const previewDays = calcDiffDays(ddayDate);

    return (
      <div className="space-y-6">
        <form onSubmit={addEvent} className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-5">
            <label className="text-xs font-semibold text-[#1E334A]">Event title</label>
            <input type="text" value={ddayTitle} onChange={(e) => setDdayTitle(e.target.value)} placeholder="e.g. Launch day, Exam, Anniversary" maxLength={60} className={INPUT_CLS} />
          </div>
          <div className="sm:col-span-4">
            <label className="text-xs font-semibold text-[#1E334A]">Target date</label>
            <input type="date" value={ddayDate} onChange={(e) => setDdayDate(e.target.value)} className={INPUT_CLS} required />
          </div>
          <div className="sm:col-span-3">
            <button type="submit" className="min-h-[42px] w-full rounded-lg bg-[#2B63B8] px-4 text-xs font-semibold text-white hover:bg-[#1E4F96]">
              Save D-Day
            </button>
          </div>
          <p className="text-xs text-[#64748B] sm:col-span-12">
            Preview for {ddayDate}:{' '}
            <strong className="font-mono-num text-[#1E334A]">
              {previewDays === 0 ? 'D-Day (Today)' : previewDays > 0 ? `D-${previewDays} (${previewDays} day(s) left)` : `D+${Math.abs(previewDays)} (${Math.abs(previewDays)} day(s) passed)`}
            </strong>
          </p>
        </form>

        <div className="space-y-3">
          <h2 className="text-sm font-bold text-[#1E334A]">Saved Events ({ddayItems.length})</h2>
          {ddayItems.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-6 text-center text-xs text-[#64748B]">
              No saved D-Day events yet. Add an event above — items stay stored only inside your browser.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ddayItems.map((item) => {
                const diff = calcDiffDays(item.date);
                const badge = diff === 0 ? 'D-DAY' : diff > 0 ? `D-${diff}` : `D+${Math.abs(diff)}`;
                return (
                  <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#1E334A]">{item.title}</p>
                      <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">{item.date}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className={`font-mono-num text-base font-extrabold tabular-nums ${diff === 0 ? 'text-[#247A59]' : diff > 0 ? 'text-[#2B63B8]' : 'text-[#64748B]'}`}>
                        {badge}
                      </span>
                      <button
                        type="button"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => persist(ddayItems.filter((x) => x.id !== item.id))}
                        className="rounded p-1.5 text-[#94A3B8] hover:bg-[#FFF5F6] hover:text-[#B64758]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2e. Meeting Time Finder (IANA DST-aware working-hour overlap matrix)
  if (slug === 'meeting-time-finder') {
    const baseUtcMs = (() => {
      const [y, m, d] = meetDate.split('-').map(Number);
      if (!y || !m || !d) return Date.UTC(2026, 0, 1, 0, 0, 0);
      return Date.UTC(y, m - 1, d, 0, 0, 0);
    })();
    const activeCities = WORLD_CITIES.filter((c) => meetZones.includes(c.id));
    const hours = Array.from({length: 24}, (_, h) => h);

    return (
      <div className="space-y-5">
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-[#1E334A]">Reference Date (UTC day)</label>
              <input type="date" value={meetDate} onChange={(e) => setMeetDate(e.target.value)} className={INPUT_CLS} />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#1E334A]">Working hours start</label>
              <select value={workStart} onChange={(e) => setWorkStart(Number(e.target.value))} className={INPUT_CLS}>
                {hours.slice(0, 23).map((h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#1E334A]">Working hours end</label>
              <select value={workEnd} onChange={(e) => setWorkEnd(Number(e.target.value))} className={INPUT_CLS}>
                {hours.slice(1).map((h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {WORLD_CITIES.map((city) => {
              const active = meetZones.includes(city.id);
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() =>
                    setMeetZones((prev) =>
                      prev.includes(city.id) ? (prev.length > 1 ? prev.filter((id) => id !== city.id) : prev) : [...prev, city.id]
                    )
                  }
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    active ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#64748B]'
                  }`}
                >
                  {city.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="bg-[#F8FBFF]">
              <tr>
                <th className="border-b border-[#D5E4F7] px-3 py-2.5 font-bold text-[#1E334A]">UTC Slot</th>
                {activeCities.map((c) => (
                  <th key={c.id} className="border-b border-[#D5E4F7] px-3 py-2.5 font-bold text-[#1E334A]">
                    {c.label}
                  </th>
                ))}
                <th className="border-b border-[#D5E4F7] px-3 py-2.5 font-bold text-[#1E334A]">Overlap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {hours.map((utcH) => {
                const slotMs = baseUtcMs + utcH * 3_600_000;
                const cityTimes = activeCities.map((c) => {
                  const info = getLocalHourMinuteInZone(slotMs, c.tz);
                  const inWork = info.hour >= workStart && info.hour < workEnd;
                  return {id: c.id, ...info, inWork};
                });
                const overlapCount = cityTimes.filter((t) => t.inWork).length;
                const allOverlap = overlapCount === activeCities.length && activeCities.length > 1;
                return (
                  <tr key={utcH} className={allOverlap ? 'bg-[#EAF6F1]/70' : ''}>
                    <td className="px-3 py-2 font-mono-num font-bold text-[#475569] tabular-nums">{String(utcH).padStart(2, '0')}:00</td>
                    {cityTimes.map((t) => (
                      <td key={t.id} className={`px-3 py-2 font-mono-num tabular-nums ${t.inWork ? 'font-bold text-[#247A59]' : 'text-[#94A3B8]'}`}>
                        {t.text} <span className="text-[10px] font-normal opacity-75">({t.dateText})</span>
                      </td>
                    ))}
                    <td className="px-3 py-2 font-semibold">
                      <span className={allOverlap ? 'text-[#247A59]' : overlapCount > 0 ? 'text-[#2B63B8]' : 'text-[#94A3B8]'}>
                        {overlapCount}/{activeCities.length}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-[#64748B]">All conversions use your browser’s IANA timezone database via <code>Intl.DateTimeFormat</code> (DST-aware, zero fixed offsets).</p>
      </div>
    );
  }

  // 3. Random Number Generator
  if (slug === 'random-number-generator') {
    const generate = () => {
      const lo = Math.ceil(Math.min(randMin, randMax));
      const hi = Math.floor(Math.max(randMin, randMax));
      const span = hi - lo + 1;
      if (span <= 0 || span > 100000) {
        const vals: number[] = [];
        const r = new Uint32Array(Math.max(1, Math.min(100, randCount)));
        globalThis.crypto.getRandomValues(r);
        for (let i = 0; i < r.length; i++) vals.push(lo + (r[i] % span));
        setRandNums(vals);
        return;
      }
      const pool = Array.from({length: span}, (_, i) => lo + i);
      setRandNums(pickRandomItems(pool, randCount, allowDup));
    };
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
          <div className="grid grid-cols-3 gap-2">
            <div><label className="text-xs font-semibold">Min</label><input type="number" value={randMin} onChange={(e) => setRandMin(Number(e.target.value))} className={INPUT_CLS} /></div>
            <div><label className="text-xs font-semibold">Max</label><input type="number" value={randMax} onChange={(e) => setRandMax(Number(e.target.value))} className={INPUT_CLS} /></div>
            <div><label className="text-xs font-semibold">Count</label><input type="number" min={1} max={100} value={randCount} onChange={(e) => setRandCount(Number(e.target.value) || 1)} className={INPUT_CLS} /></div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#334155]">
            <input type="checkbox" checked={allowDup} onChange={(e) => setAllowDup(e.target.checked)} />
            Allow duplicates
          </label>
          <button type="button" onClick={generate} className="min-h-[42px] w-full rounded-lg bg-[#2B63B8] text-sm font-semibold text-white hover:bg-[#1E4F96]">Generate</button>
        </div>
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-6 lg:col-span-7">
          {randNums.length > 0 ? (
            <>
              <div className="flex flex-wrap justify-center gap-2">
                {randNums.map((n, i) => (
                  <span key={i} className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 font-mono-num text-xl font-extrabold text-[#1E334A] tabular-nums">{n}</span>
                ))}
              </div>
              <button type="button" onClick={() => void copyText(randNums.join(', '), 'rn')} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B63B8]">
                {copiedKey === 'rn' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'rn' ? ui.copied : ui.copy}</span>
              </button>
            </>
          ) : (
            <p className="text-sm text-[#64748B]">Click Generate to draw cryptographically random numbers.</p>
          )}
        </div>
      </div>
    );
  }

  // 4-6: Random Picker, Team Generator, Decision Maker
  if (slug === 'random-picker' || slug === 'random-team-generator' || slug === 'decision-maker') {
    const items = listInput.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
          <label className="text-xs font-semibold text-[#1E334A]">
            {slug === 'decision-maker' ? 'Choices (one per line)' : 'Entries / Names (one per line)'}
          </label>
          <textarea rows={7} value={listInput} onChange={(e) => setListInput(e.target.value)} className={INPUT_CLS} />
          {slug === 'random-picker' && (
            <div className="flex items-center justify-between gap-3">
              <label className="text-xs font-semibold">Pick count</label>
              <input type="number" min={1} max={50} value={pickCount} onChange={(e) => setPickCount(Number(e.target.value) || 1)} className="w-24 rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-sm" />
            </div>
          )}
          {slug === 'random-team-generator' && (
            <div className="flex items-center justify-between gap-3">
              <label className="text-xs font-semibold">Number of teams</label>
              <input type="number" min={2} max={20} value={teamCount} onChange={(e) => setTeamCount(Number(e.target.value) || 2)} className="w-24 rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-sm" />
            </div>
          )}
          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => {
              if (slug === 'random-team-generator') setTeams(generateRandomTeams(items, teamCount));
              else if (slug === 'decision-maker') setDecision(pickRandomItems(items, 1, false)[0] ?? '');
              else setPickedItems(pickRandomItems(items, pickCount, false));
            }}
            className="min-h-[42px] w-full rounded-lg bg-[#2B63B8] text-sm font-semibold text-white hover:bg-[#1E4F96] disabled:opacity-50"
          >
            {slug === 'random-team-generator' ? 'Create Teams' : slug === 'decision-maker' ? 'Decide for Me' : 'Pick Randomly'}
          </button>
        </div>
        <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 lg:col-span-7">
          {slug === 'random-team-generator' ? (
            teams.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {teams.map((team, idx) => (
                  <div key={idx} className="rounded-xl border border-[#CBD5E1] bg-white p-4">
                    <p className="text-xs font-bold text-[#2B63B8]">Team {idx + 1} ({team.length})</p>
                    <ul className="mt-2 space-y-1 text-sm text-[#1E334A]">
                      {team.map((m, mi) => <li key={mi}>{m}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-[#64748B]">Click Create Teams to split entries fairly.</p>
          ) : slug === 'decision-maker' ? (
            decision ? (
              <div className="py-10 text-center">
                <p className="text-xs font-semibold text-[#64748B]">Selected choice</p>
                <p className="mt-2 text-3xl font-extrabold text-[#1E334A]">{decision}</p>
              </div>
            ) : <p className="text-sm text-[#64748B]">Enter your options and click Decide for Me.</p>
          ) : (
            pickedItems.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {pickedItems.map((it, i) => (
                  <span key={i} className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-base font-bold text-[#1E334A]">{it}</span>
                ))}
              </div>
            ) : <p className="text-sm text-[#64748B]">Click Pick Randomly to choose from {items.length} items.</p>
          )}
        </div>
      </div>
    );
  }

  // 7-8: Color Palette Generator & Color Picker
  if (slug === 'color-palette-generator' || slug === 'color-picker') {
    const rgb = hexToRgb(baseHex) ?? {r: 43, g: 99, b: 184};
    const hexNorm = rgbToHex(rgb.r, rgb.g, rgb.b);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const palette = generatePaletteFromHex(hexNorm, harmony);
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <input type="color" value={hexNorm} onChange={(e) => setBaseHex(e.target.value)} className="h-12 w-16 cursor-pointer rounded-lg border border-[#CBD5E1]" />
          <input type="text" value={baseHex} onChange={(e) => setBaseHex(e.target.value)} className="w-32 rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm" />
          {slug === 'color-palette-generator' && (
            <select value={harmony} onChange={(e) => setHarmony(e.target.value as typeof harmony)} className="rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs font-semibold">
              <option value="analogous">Analogous</option>
              <option value="complementary">Complementary</option>
              <option value="triadic">Triadic</option>
              <option value="monochrome">Monochrome</option>
            </select>
          )}
          <div className="font-mono text-xs text-[#475569]">
            <p>RGB: rgb({rgb.r}, {rgb.g}, {rgb.b})</p>
            <p>HSL: hsl({hsl.h}, {hsl.s}%, {hsl.l}%)</p>
          </div>
        </div>
        {slug === 'color-palette-generator' ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {palette.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => void copyText(c, c)}
                className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white text-left transition-transform hover:-translate-y-0.5"
              >
                <div className="h-24 w-full" style={{backgroundColor: c}} />
                <div className="p-2.5 text-center font-mono text-xs font-bold text-[#1E334A]">
                  {copiedKey === c ? ui.copied : c}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="h-40 w-full rounded-2xl border border-[#CBD5E1]" style={{backgroundColor: hexNorm}} />
        )}
      </div>
    );
  }

  // 9. Stopwatch
  if (slug === 'stopwatch') {
    return (
      <div className="space-y-5 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-6 text-center">
        <p className="font-mono-num text-5xl font-extrabold tracking-tight text-[#1E334A] tabular-nums sm:text-6xl">
          {formatStopwatch(swElapsed)}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {!swRunning ? (
            <button
              type="button"
              onClick={() => {
                swStartRef.current = performance.now() - swElapsed;
                setSwRunning(true);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2B63B8] px-6 text-sm font-semibold text-white hover:bg-[#1E4F96]"
            >
              <Play className="h-4 w-4" /> Start
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSwRunning(false)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#B64758] px-6 text-sm font-semibold text-white"
            >
              <Pause className="h-4 w-4" /> Pause
            </button>
          )}
          <button
            type="button"
            disabled={!swRunning}
            onClick={() => setLaps((prev) => [swElapsed, ...prev])}
            className="min-h-[44px] rounded-xl border border-[#CBD5E1] bg-white px-5 text-sm font-semibold text-[#1E334A] disabled:opacity-40"
          >
            Lap
          </button>
          <button
            type="button"
            onClick={() => { setSwRunning(false); setSwElapsed(0); setLaps([]); }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-5 text-sm font-semibold text-[#475569]"
          >
            <RotateCcw className="h-4 w-4" /> {ui.reset}
          </button>
        </div>
        {laps.length > 0 && (
          <ul className="mx-auto max-w-sm divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white text-xs">
            {laps.map((l, i) => (
              <li key={i} className="flex justify-between px-4 py-2 font-mono-num tabular-nums">
                <span className="text-[#64748B]">Lap {laps.length - i}</span>
                <strong className="text-[#1E334A]">{formatStopwatch(l)}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  // 10. Countdown Timer (hours + minutes + seconds + chime toggle)
  if (slug === 'countdown-timer') {
    const startTimer = (ms?: number) => {
      const dur = ms ?? (Math.max(0, timerHour) * 3600 + Math.max(0, timerMin) * 60 + Math.max(0, timerSec)) * 1000;
      if (dur <= 0) return;
      setTimerDone(false);
      setTimerRemMs(dur);
      timerEndRef.current = performance.now() + dur;
      setTimerRunning(true);
    };
    return (
      <div className="space-y-5 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-6 text-center">
        <p className={`font-mono-num text-5xl font-extrabold tabular-nums sm:text-6xl ${timerDone ? 'text-[#B64758]' : 'text-[#1E334A]'}`}>
          {formatStopwatch(timerRemMs)}
        </p>
        {timerDone && <p className="text-sm font-bold text-[#B64758]">Time is up!</p>}
        <div className="flex flex-wrap justify-center gap-2">
          {[1, 5, 10, 25, 60].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setTimerHour(Math.floor(m / 60));
                setTimerMin(m % 60);
                setTimerSec(0);
                setTimerRunning(false);
                setTimerDone(false);
                setTimerRemMs(m * 60 * 1000);
              }}
              className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E334A] hover:bg-[#EEF4FC]"
            >
              {m === 60 ? '1h' : `${m}m`}
            </button>
          ))}
        </div>
        <div className="mx-auto grid max-w-sm grid-cols-3 gap-3 text-left">
          <div><label className="text-xs font-semibold">Hours</label><input type="number" min={0} max={99} value={timerHour} onChange={(e) => setTimerHour(Number(e.target.value) || 0)} className={INPUT_CLS} /></div>
          <div><label className="text-xs font-semibold">Minutes</label><input type="number" min={0} max={59} value={timerMin} onChange={(e) => setTimerMin(Number(e.target.value) || 0)} className={INPUT_CLS} /></div>
          <div><label className="text-xs font-semibold">Seconds</label><input type="number" min={0} max={59} value={timerSec} onChange={(e) => setTimerSec(Number(e.target.value) || 0)} className={INPUT_CLS} /></div>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#334155]">
          <input type="checkbox" checked={!timerMute} onChange={(e) => setTimerMute(!e.target.checked)} />
          Play completion chime sound
        </label>
        <div className="flex flex-wrap justify-center gap-3">
          {!timerRunning ? (
            <button type="button" onClick={() => startTimer(timerRemMs > 0 && !timerDone ? timerRemMs : undefined)} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2B63B8] px-6 text-sm font-semibold text-white">
              <Play className="h-4 w-4" /> Start
            </button>
          ) : (
            <button type="button" onClick={() => setTimerRunning(false)} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#B64758] px-6 text-sm font-semibold text-white">
              <Pause className="h-4 w-4" /> Pause
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setTimerDone(false);
              setTimerRemMs((Math.max(0, timerHour) * 3600 + Math.max(0, timerMin) * 60 + Math.max(0, timerSec)) * 1000);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-5 text-sm font-semibold text-[#475569]"
          >
            <RefreshCw className="h-4 w-4" /> {ui.reset}
          </button>
        </div>
      </div>
    );
  }

  // 11. World Clock
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-4">
        {WORLD_CITIES.map((city) => {
          const active = selectedCities.includes(city.id);
          return (
            <button
              key={city.id}
              type="button"
              onClick={() =>
                setSelectedCities((prev) =>
                  prev.includes(city.id) ? prev.filter((id) => id !== city.id) : [...prev, city.id]
                )
              }
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                active ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#64748B]'
              }`}
            >
              {city.label}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {WORLD_CITIES.filter((c) => selectedCities.includes(c.id)).map((city) => {
          const timeStr = new Intl.DateTimeFormat('en-GB', {
            timeZone: city.tz,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          }).format(now);
          const dateStr = new Intl.DateTimeFormat('en-CA', {
            timeZone: city.tz,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            weekday: 'short',
          }).format(now);
          return (
            <div key={city.id} className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-[#1E334A]">{city.label}</p>
                <span className="text-[11px] font-semibold text-[#64748B]">{city.tz}</span>
              </div>
              <p className="mt-2 font-mono-num text-3xl font-extrabold text-[#1E334A] tabular-nums">{timeStr}</p>
              <p className="mt-1 text-xs text-[#64748B]">{dateStr}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
