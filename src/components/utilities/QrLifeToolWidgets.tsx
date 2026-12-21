import {useEffect, useRef, useState} from 'react';
import {Camera, Check, Copy, Download, FileUp, Pause, Play, RefreshCw, RotateCcw} from 'lucide-react';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import type {UtilityUiStrings} from '../../config/utilityI18n';
import {generatePaletteFromHex, hexToRgb, pickRandomItems, generateRandomTeams, rgbToHex, rgbToHsl} from '../../utils/devUtilities';

const INPUT_CLS =
  'mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#1E293B] focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';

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

export function QrLifeToolWidget({slug, ui}: {slug: string; ui: UtilityUiStrings}) {
  // QR Generator
  const [qrType, setQrType] = useState<'text' | 'url' | 'email' | 'phone' | 'wifi'>('url');
  const [qrText, setQrText] = useState('https://infokit.site/global/');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiAuth, setWifiAuth] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [qrPngUrl, setQrPngUrl] = useState('');
  const [qrSvgText, setQrSvgText] = useState('');
  const [qrErr, setQrErr] = useState('');

  // QR Scanner (explicit consent before camera access + image upload fallback)
  const [cameraActive, setCameraActive] = useState(false);
  const [scanResult, setScanResult] = useState('');
  const [scanError, setScanError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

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

  // Countdown Timer
  const [timerMin, setTimerMin] = useState(5);
  const [timerSec, setTimerSec] = useState(0);
  const [timerRemMs, setTimerRemMs] = useState(5 * 60 * 1000);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerDone, setTimerDone] = useState(false);
  const timerEndRef = useRef<number>(0);

  // World Clock
  const [now, setNow] = useState(() => new Date());
  const [selectedCities, setSelectedCities] = useState<string[]>(['nyc', 'lon', 'ber', 'tyo', 'sel', 'syd']);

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
  const qrPayload =
    qrType === 'wifi'
      ? `WIFI:T:${wifiAuth};S:${wifiSsid.replace(/([;,:])/g, '\\$1')};P:${wifiPass.replace(/([;,:])/g, '\\$1')};;`
      : qrType === 'email'
        ? (qrText.startsWith('mailto:') ? qrText : `mailto:${qrText}`)
        : qrType === 'phone'
          ? (qrText.startsWith('tel:') ? qrText : `tel:${qrText}`)
          : qrText;

  useEffect(() => {
    if (slug !== 'qr-code-generator') return;
    if (!qrPayload.trim()) {
      setQrPngUrl('');
      setQrSvgText('');
      return;
    }
    let active = true;
    setQrErr('');
    void Promise.all([
      QRCode.toDataURL(qrPayload, {width: 320, margin: 2}),
      QRCode.toString(qrPayload, {type: 'svg', margin: 2}),
    ])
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
  }, [slug, qrPayload]);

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
    return () => stopCamera();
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
            {(['url', 'text', 'email', 'phone', 'wifi'] as const).map((t) => (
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
          ) : (
            <div>
              <label className="text-xs font-semibold text-[#1E334A]">Content ({qrType})</label>
              <textarea rows={4} value={qrText} onChange={(e) => setQrText(e.target.value)} className={INPUT_CLS} />
            </div>
          )}
          {qrErr && <p className="text-xs font-semibold text-[#B64758]">{qrErr}</p>}
        </div>
        <div className="flex flex-col items-center justify-center space-y-4 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-6 lg:col-span-6">
          {qrPngUrl ? (
            <>
              <img src={qrPngUrl} alt="Generated QR code" className="h-56 w-56 rounded-xl border border-[#E2E8F0] bg-white p-2" />
              <div className="flex flex-wrap gap-2">
                <a href={qrPngUrl} download="infokit-qr.png" className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2B63B8] px-4 text-xs font-semibold text-white hover:bg-[#1E4F96]">
                  <Download className="h-3.5 w-3.5" /> PNG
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

  // 2. QR Code Scanner (explicit consent + image upload fallback)
  if (slug === 'qr-code-scanner') {
    const startCamera = async () => {
      setScanError('');
      setScanResult('');
      try {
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

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5">
          <p className="text-xs leading-relaxed text-[#475569]">
            <strong>Camera permission notice:</strong> Your camera video stays strictly inside your browser for decoding QR frames and is never recorded or uploaded. Click below only when you want to enable camera scanning, or upload a QR image instead.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {!cameraActive ? (
              <button type="button" onClick={() => void startCamera()} className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2B63B8] px-4 text-xs font-semibold text-white hover:bg-[#1E4F96]">
                <Camera className="h-4 w-4" /> Enable Camera & Scan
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
            <button type="button" onClick={() => void copyText(scanResult, 'qr')} className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2B63B8] px-3.5 text-xs font-semibold text-white">
              {copiedKey === 'qr' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedKey === 'qr' ? ui.copied : ui.copy}</span>
            </button>
          </div>
        )}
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

  // 10. Countdown Timer
  if (slug === 'countdown-timer') {
    const startTimer = (ms?: number) => {
      const dur = ms ?? (Math.max(0, timerMin) * 60 + Math.max(0, timerSec)) * 1000;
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
          {[1, 5, 10, 25].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setTimerMin(m); setTimerSec(0); setTimerRunning(false); setTimerDone(false); setTimerRemMs(m * 60 * 1000); }}
              className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E334A] hover:bg-[#EEF4FC]"
            >
              {m}m
            </button>
          ))}
        </div>
        <div className="mx-auto grid max-w-xs grid-cols-2 gap-3 text-left">
          <div><label className="text-xs font-semibold">Minutes</label><input type="number" min={0} max={999} value={timerMin} onChange={(e) => setTimerMin(Number(e.target.value) || 0)} className={INPUT_CLS} /></div>
          <div><label className="text-xs font-semibold">Seconds</label><input type="number" min={0} max={59} value={timerSec} onChange={(e) => setTimerSec(Number(e.target.value) || 0)} className={INPUT_CLS} /></div>
        </div>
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
            onClick={() => { setTimerRunning(false); setTimerDone(false); setTimerRemMs((timerMin * 60 + timerSec) * 1000); }}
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
