import {useEffect, useState, type ReactNode} from 'react';
import {Check, Copy, FileUp, RefreshCw, RotateCcw} from 'lucide-react';
import type {UtilityUiStrings} from '../../config/utilityI18n';
import {
  base64ToUtf8,
  computeWebCryptoHash,
  formatCss,
  formatHtml,
  formatJavaScript,
  generateSecurePassword,
  generateUuidV4List,
  hexToRgb,
  hslToRgb,
  jsonEscape,
  jsonUnescape,
  processJson,
  rgbToHex,
  rgbToHsl,
  testRegexSafe,
  utf8ToBase64,
} from '../../utils/devUtilities';

const TEXTAREA_CLS =
  'mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white p-3.5 font-mono text-xs leading-relaxed text-[#1E293B] focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';
const INPUT_CLS =
  'mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#1E293B] tabular-nums focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';

function CopyReset({value, onReset, ui}: {value: string; onReset: () => void; ui: UtilityUiStrings}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={!value}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          } catch {
            // ignore
          }
        }}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#2B63B8] bg-[#2B63B8] px-3.5 text-xs font-semibold text-white hover:bg-[#1E4F96] disabled:opacity-50"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        <span>{copied ? ui.copied : ui.copy}</span>
      </button>
      <button
        type="button"
        onClick={onReset}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>{ui.reset}</span>
      </button>
    </div>
  );
}

export function DevToolWidget({slug, ui}: {slug: string; ui: UtilityUiStrings}) {
  const [input, setInput] = useState(() => {
    if (slug.startsWith('json-') && slug !== 'json-escape-unescape') return '{"name":"infokit","version":3,"features":["pdf","text","dev"]}';
    if (slug === 'json-escape-unescape') return 'Hello "infokit"\nLine 2';
    if (slug === 'html-formatter') return '<div class="card"><h1>Hello</h1><p>World</p></div>';
    if (slug === 'css-formatter') return '.card{display:flex;color:#1E334A;padding:16px;}';
    if (slug === 'javascript-formatter') return 'function greet(name){const msg=`Hello, ${name}!`;return msg;}';
    if (slug === 'url-encoder') return 'https://infokit.site/global/?q=hello world&lang=en';
    if (slug === 'url-decoder') return 'https%3A%2F%2Finfokit.site%2Fglobal%2F%3Fq%3Dhello+world';
    if (slug === 'base64-decoder') return 'aW5mb2tpdCBnbG9iYWw=';
    if (slug === 'regex-tester') return 'Order #1024 on 2026-12-20, Order #2048 on 2026-12-21';
    return 'infokit';
  });
  const [indent, setIndent] = useState(2);
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [plusAsSpace, setPlusAsSpace] = useState(true);
  const [uuidCount, setUuidCount] = useState(5);
  const [uuidUpper, setUuidUpper] = useState(false);
  const [uuids, setUuids] = useState<string[]>(() => generateUuidV4List(5, false));

  // Timestamp state
  const [tsInput, setTsInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 16));

  // Regex state
  const [regexPattern, setRegexPattern] = useState('Order #(\\d+)');
  const [regexFlags, setRegexFlags] = useState('g');

  // Color state
  const [hexVal, setHexVal] = useState('#2B63B8');
  const [rVal, setRVal] = useState(43);
  const [gVal, setGVal] = useState(99);
  const [bVal, setBVal] = useState(184);
  const [hVal, setHVal] = useState(216);
  const [sVal, setSVal] = useState(62);
  const [lVal, setLVal] = useState(45);

  // Hash state
  const [hashAlg, setHashAlg] = useState<'SHA-256' | 'SHA-384' | 'SHA-512' | 'SHA-1'>('SHA-256');
  const [hashOut, setHashOut] = useState('');
  const [hashFileInfo, setHashFileInfo] = useState('');
  const [hashError, setHashError] = useState('');
  const [hashMode, setHashMode] = useState<'text' | 'file'>('text');

  // Password state (never persisted to localStorage)
  const [pwLen, setPwLen] = useState(16);
  const [pwUpper, setPwUpper] = useState(true);
  const [pwLower, setPwLower] = useState(true);
  const [pwDigits, setPwDigits] = useState(true);
  const [pwSymbols, setPwSymbols] = useState(true);
  const [pwNoAmbig, setPwNoAmbig] = useState(true);
  const [pwResult, setPwResult] = useState(() =>
    generateSecurePassword({length: 16, uppercase: true, lowercase: true, digits: true, symbols: true, excludeAmbiguous: true})
  );

  useEffect(() => {
    if (slug !== 'hash-generator' || hashMode !== 'text') return;
    let active = true;
    setHashError('');
    void computeWebCryptoHash(input, hashAlg)
      .then((digest) => {
        if (active) setHashOut(digest);
      })
      .catch(() => {
        if (active) setHashOut('Web Crypto API unavailable in this browser context.');
      });
    return () => {
      active = false;
    };
  }, [slug, input, hashAlg, hashMode]);

  // JSON Formatter / Validator / Minifier
  if (slug === 'json-formatter' || slug === 'json-validator' || slug === 'json-minifier') {
    const jsonMode = slug === 'json-formatter' ? 'format' : slug === 'json-minifier' ? 'minify' : 'validate';
    const res = processJson(input, jsonMode, indent);
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-[#1E334A]">JSON {ui.inputLabel}</label>
            {slug === 'json-formatter' && (
              <select value={indent} onChange={(e) => setIndent(Number(e.target.value))} className="rounded-md border border-[#CBD5E1] px-2 py-1 text-xs">
                <option value={2}>2 spaces</option>
                <option value={4}>4 spaces</option>
              </select>
            )}
          </div>
          <textarea rows={12} value={input} onChange={(e) => setInput(e.target.value)} className={TEXTAREA_CLS} />
        </div>
        <div className="space-y-3 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5">
          <span className={`inline-block text-xs font-bold ${res.ok ? 'text-[#247A59]' : 'text-[#B64758]'}`}>
            {res.ok ? 'Valid JSON' : `${ui.errorPrefix}${res.line ? ` (Line ${res.line}, Col ${res.column ?? 1})` : ''}`}
          </span>
          {res.error ? (
            <p className="rounded-xl border border-[#F5D0D6] bg-[#FFF5F6] p-3 font-mono text-xs text-[#B64758]">{res.error}</p>
          ) : (
            <textarea readOnly rows={12} value={res.output} className={TEXTAREA_CLS} />
          )}
          <CopyReset value={res.ok ? res.output : ''} onReset={() => setInput('')} ui={ui} />
        </div>
      </div>
    );
  }

  // JSON Escape / Unescape
  if (slug === 'json-escape-unescape') {
    const escaped = jsonEscape(input);
    const unesc = jsonUnescape(input);
    const out = mode === 'encode' ? escaped : unesc.ok ? unesc.output : '';
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <button type="button" onClick={() => setMode('encode')} className={`min-h-[38px] rounded-lg border px-4 text-xs font-semibold ${mode === 'encode' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'}`}>Escape</button>
          <button type="button" onClick={() => setMode('decode')} className={`min-h-[38px] rounded-lg border px-4 text-xs font-semibold ${mode === 'decode' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'}`}>Unescape</button>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <label className="text-sm font-semibold text-[#1E334A]">{ui.inputLabel}</label>
            <textarea rows={8} value={input} onChange={(e) => setInput(e.target.value)} className={TEXTAREA_CLS} />
          </div>
          <div className="space-y-3 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5">
            <label className="text-sm font-bold text-[#1E334A]">{ui.outputLabel}</label>
            {mode === 'decode' && !unesc.ok ? (
              <p className="rounded-lg border border-[#F5D0D6] bg-[#FFF5F6] p-3 text-xs text-[#B64758]">{unesc.error}</p>
            ) : (
              <textarea readOnly rows={8} value={out} className={TEXTAREA_CLS} />
            )}
            <CopyReset value={out} onReset={() => setInput('')} ui={ui} />
          </div>
        </div>
      </div>
    );
  }

  // Base64 Encoder / Decoder
  if (slug === 'base64-encoder' || slug === 'base64-decoder') {
    const isEncode = slug === 'base64-encoder';
    let out = '';
    let err = '';
    if (isEncode) {
      try { out = utf8ToBase64(input); } catch (e) { err = e instanceof Error ? e.message : 'Encoding error'; }
    } else {
      const r = base64ToUtf8(input);
      if (r.ok) out = r.output;
      else err = r.error ?? 'Invalid Base64';
    }
    return (
      <div className="space-y-4">
        <p className="rounded-xl border border-[#F5D0D6] bg-[#FFF5F6] p-3 text-xs font-medium text-[#B64758]">
          {ui.base64Notice}
        </p>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <label className="text-sm font-semibold text-[#1E334A]">{isEncode ? 'Plain text (UTF-8)' : 'Base64 string'}</label>
            <textarea rows={9} value={input} onChange={(e) => setInput(e.target.value)} className={TEXTAREA_CLS} />
          </div>
          <div className="space-y-3 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5">
            <label className="text-sm font-bold text-[#1E334A]">{ui.outputLabel}</label>
            {err ? (
              <p className="rounded-lg border border-[#F5D0D6] bg-[#FFF5F6] p-3 text-xs text-[#B64758]">{err}</p>
            ) : (
              <textarea readOnly rows={9} value={out} className={TEXTAREA_CLS} />
            )}
            <CopyReset value={out} onReset={() => setInput('')} ui={ui} />
          </div>
        </div>
      </div>
    );
  }

  // URL Encoder / Decoder
  if (slug === 'url-encoder' || slug === 'url-decoder') {
    const isEncode = slug === 'url-encoder';
    let out = '';
    let err = '';
    try {
      out = isEncode
        ? encodeURIComponent(input)
        : decodeURIComponent(plusAsSpace ? input.replace(/\+/g, ' ') : input);
    } catch {
      err = 'Malformed percent-encoding sequence.';
    }
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-[#1E334A]">{ui.inputLabel}</label>
            {!isEncode && (
              <label className="inline-flex items-center gap-1.5 text-xs text-[#334155]">
                <input type="checkbox" checked={plusAsSpace} onChange={(e) => setPlusAsSpace(e.target.checked)} />
                Treat + as space
              </label>
            )}
          </div>
          <textarea rows={8} value={input} onChange={(e) => setInput(e.target.value)} className={TEXTAREA_CLS} />
        </div>
        <div className="space-y-3 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5">
          <label className="text-sm font-bold text-[#1E334A]">{ui.outputLabel}</label>
          {err ? <p className="text-xs font-semibold text-[#B64758]">{err}</p> : <textarea readOnly rows={8} value={out} className={TEXTAREA_CLS} />}
          <CopyReset value={out} onReset={() => setInput('')} ui={ui} />
        </div>
      </div>
    );
  }

  // UUID Generator
  if (slug === 'uuid-generator') {
    const out = uuids.join('\n');
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
          <div>
            <label className="text-sm font-semibold text-[#1E334A]">Quantity (1–100)</label>
            <input type="number" min={1} max={100} value={uuidCount} onChange={(e) => setUuidCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} className={INPUT_CLS} />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#334155]">
            <input type="checkbox" checked={uuidUpper} onChange={(e) => setUuidUpper(e.target.checked)} />
            Uppercase letters
          </label>
          <button
            type="button"
            onClick={() => setUuids(generateUuidV4List(uuidCount, uuidUpper))}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#2B63B8] text-sm font-semibold text-white hover:bg-[#1E4F96]"
          >
            <RefreshCw className="h-4 w-4" /> Generate UUID v4
          </button>
        </div>
        <div className="space-y-3 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 lg:col-span-7">
          <textarea readOnly rows={9} value={out} className={TEXTAREA_CLS} />
          <CopyReset value={out} onReset={() => setUuids(generateUuidV4List(uuidCount, uuidUpper))} ui={ui} />
        </div>
      </div>
    );
  }

  // Unix Timestamp Converter
  if (slug === 'unix-timestamp-converter') {
    const rawNum = Number(tsInput.trim());
    const validTs = tsInput.trim() !== '' && Number.isFinite(rawNum);
    const isMs = Math.abs(rawNum) >= 1e12;
    const ms = validTs ? (isMs ? rawNum : rawNum * 1000) : NaN;
    const dt = Number.isFinite(ms) ? new Date(ms) : null;
    const parsedDt = dateInput ? new Date(dateInput) : null;
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">Timestamp → Date</h2>
          <input type="text" value={tsInput} onChange={(e) => setTsInput(e.target.value)} className={INPUT_CLS} />
          <button type="button" onClick={() => setTsInput(String(Math.floor(Date.now() / 1000)))} className="text-xs font-semibold text-[#2B63B8] hover:underline">Use current timestamp</button>
          {dt && !Number.isNaN(dt.getTime()) ? (
            <div className="space-y-1.5 rounded-xl bg-[#F8FBFF] p-3.5 text-xs">
              <p><strong>Detected:</strong> {isMs ? 'Milliseconds' : 'Seconds'}</p>
              <p><strong>UTC ISO:</strong> <code className="font-mono">{dt.toISOString()}</code></p>
              <p><strong>Local time:</strong> {dt.toString()}</p>
            </div>
          ) : (
            <p className="text-xs text-[#B64758]">Enter a valid Unix timestamp.</p>
          )}
        </div>
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">Local Date → Timestamp</h2>
          <input type="datetime-local" value={dateInput} onChange={(e) => setDateInput(e.target.value)} className={INPUT_CLS} />
          {parsedDt && !Number.isNaN(parsedDt.getTime()) && (
            <div className="space-y-1.5 rounded-xl bg-[#F8FBFF] p-3.5 text-xs font-mono">
              <p>Seconds: <strong>{Math.floor(parsedDt.getTime() / 1000)}</strong></p>
              <p>Milliseconds: <strong>{parsedDt.getTime()}</strong></p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Regex Tester (safe inline <mark> highlighting — zero dangerouslySetInnerHTML)
  if (slug === 'regex-tester') {
    const cappedInput = input.slice(0, 10000);
    const wasCapped = input.length > 10000;
    const res = testRegexSafe(regexPattern, regexFlags, cappedInput);

    const buildHighlightedNodes = (): ReactNode[] => {
      if (res.error || res.matches.length === 0) return [cappedInput];
      const nodes: ReactNode[] = [];
      let cursor = 0;
      res.matches.forEach((m, i) => {
        if (m.match.length === 0 || m.index < cursor) return;
        if (m.index > cursor) nodes.push(cappedInput.slice(cursor, m.index));
        nodes.push(
          <mark key={`${m.index}-${i}`} className="rounded bg-[#FEF08A] px-0.5 text-[#1E293B]">
            {m.match}
          </mark>
        );
        cursor = m.index + m.match.length;
      });
      if (cursor < cappedInput.length) nodes.push(cappedInput.slice(cursor));
      return nodes;
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:grid-cols-12">
          <div className="sm:col-span-9">
            <label className="text-xs font-semibold text-[#1E334A]">Regular expression pattern</label>
            <input type="text" value={regexPattern} onChange={(e) => setRegexPattern(e.target.value)} className={`${INPUT_CLS} font-mono`} />
          </div>
          <div className="sm:col-span-3">
            <label className="text-xs font-semibold text-[#1E334A]">Flags (g i m s u y)</label>
            <input type="text" value={regexFlags} onChange={(e) => setRegexFlags(e.target.value)} className={`${INPUT_CLS} font-mono`} />
          </div>
          <div className="sm:col-span-12">
            <label className="text-xs font-semibold text-[#1E334A]">Test text (max 10,000 chars analyzed)</label>
            <textarea rows={5} value={input} onChange={(e) => setInput(e.target.value)} className={TEXTAREA_CLS} />
            {wasCapped && (
              <p className="mt-1.5 text-[11px] font-semibold text-[#B64758]">
                Input truncated to first 10,000 characters to prevent browser slowdown.
              </p>
            )}
          </div>
        </div>
        {!res.error && res.matches.length > 0 && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <p className="mb-2 text-xs font-bold text-[#1E334A]">Highlighted Matches Preview</p>
            <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-[#F8FAFC] p-3 font-mono text-xs leading-relaxed text-[#334155]">
              {buildHighlightedNodes()}
            </pre>
          </div>
        )}
        <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">
            Matches ({res.matches.length}{res.truncated ? '+' : ''})
          </h2>
          {res.error ? (
            <p className="mt-2 text-xs font-semibold text-[#B64758]">{res.error}</p>
          ) : res.matches.length === 0 ? (
            <p className="mt-2 text-xs text-[#64748B]">No matches found.</p>
          ) : (
            <ul className="mt-3 max-h-64 divide-y divide-[#E2E8F0] overflow-auto text-xs">
              {res.matches.map((m, i) => (
                <li key={i} className="py-2 font-mono">
                  <span className="font-bold text-[#2B63B8]">#{i + 1}</span> (idx {m.index}): <strong>{JSON.stringify(m.match)}</strong>
                  {m.groups.length > 0 && <span className="ml-2 text-[#64748B]">groups: {JSON.stringify(m.groups)}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  // Color Converters: HEX / RGB / HSL
  if (slug === 'hex-to-rgb-converter' || slug === 'rgb-to-hex-converter' || slug === 'hsl-color-converter') {
    const rgbFromHex = hexToRgb(hexVal) ?? {r: rVal, g: gVal, b: bVal};
    const hexFromRgb = rgbToHex(rVal, gVal, bVal);
    const hslFromRgb = rgbToHsl(rVal, gVal, bVal);
    const rgbFromHsl = hslToRgb(hVal, sVal, lVal);
    const swatchHex = slug === 'hsl-color-converter' ? rgbToHex(rgbFromHsl.r, rgbFromHsl.g, rgbFromHsl.b) : slug === 'rgb-to-hex-converter' ? hexFromRgb : rgbToHex(rgbFromHex.r, rgbFromHex.g, rgbFromHex.b);

    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-6">
          {slug === 'hex-to-rgb-converter' && (
            <div>
              <label className="text-sm font-semibold text-[#1E334A]">HEX Color</label>
              <div className="mt-1.5 flex gap-2">
                <input type="color" value={rgbToHex(rgbFromHex.r, rgbFromHex.g, rgbFromHex.b)} onChange={(e) => setHexVal(e.target.value)} className="h-10 w-12 cursor-pointer rounded border border-[#CBD5E1]" />
                <input type="text" value={hexVal} onChange={(e) => setHexVal(e.target.value)} className="flex-1 rounded-lg border border-[#CBD5E1] px-3 font-mono text-sm" />
              </div>
            </div>
          )}
          {slug === 'rgb-to-hex-converter' && (
            <div className="grid grid-cols-3 gap-3">
              <div><label className="text-xs font-semibold">R (0–255)</label><input type="number" min={0} max={255} value={rVal} onChange={(e) => setRVal(Number(e.target.value))} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold">G (0–255)</label><input type="number" min={0} max={255} value={gVal} onChange={(e) => setGVal(Number(e.target.value))} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold">B (0–255)</label><input type="number" min={0} max={255} value={bVal} onChange={(e) => setBVal(Number(e.target.value))} className={INPUT_CLS} /></div>
            </div>
          )}
          {slug === 'hsl-color-converter' && (
            <div className="grid grid-cols-3 gap-3">
              <div><label className="text-xs font-semibold">H (0–360°)</label><input type="number" min={0} max={360} value={hVal} onChange={(e) => setHVal(Number(e.target.value))} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold">S (0–100%)</label><input type="number" min={0} max={100} value={sVal} onChange={(e) => setSVal(Number(e.target.value))} className={INPUT_CLS} /></div>
              <div><label className="text-xs font-semibold">L (0–100%)</label><input type="number" min={0} max={100} value={lVal} onChange={(e) => setLVal(Number(e.target.value))} className={INPUT_CLS} /></div>
            </div>
          )}
        </div>
        <div className="space-y-4 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 lg:col-span-6">
          <div className="h-20 w-full rounded-xl border border-[#CBD5E1]" style={{backgroundColor: swatchHex}} />
          <div className="space-y-1.5 font-mono text-xs text-[#1E334A]">
            <p>HEX: <strong>{swatchHex}</strong></p>
            <p>RGB: <strong>rgb({slug === 'hsl-color-converter' ? `${rgbFromHsl.r}, ${rgbFromHsl.g}, ${rgbFromHsl.b}` : slug === 'rgb-to-hex-converter' ? `${rVal}, ${gVal}, ${bVal}` : `${rgbFromHex.r}, ${rgbFromHex.g}, ${rgbFromHex.b}`})</strong></p>
            <p>HSL: <strong>{slug === 'hsl-color-converter' ? `hsl(${hVal}, ${sVal}%, ${lVal}%)` : `hsl(${hslFromRgb.h}, ${hslFromRgb.s}%, ${hslFromRgb.l}%)`}</strong></p>
          </div>
          <CopyReset value={swatchHex} onReset={() => { setHexVal('#2B63B8'); setRVal(43); setGVal(99); setBVal(184); setHVal(216); setSVal(62); setLVal(45); }} ui={ui} />
        </div>
      </div>
    );
  }

  // Code Formatters (plain text only — zero eval/Function/execution)
  if (slug === 'html-formatter' || slug === 'css-formatter' || slug === 'javascript-formatter') {
    const out =
      slug === 'html-formatter'
        ? formatHtml(input, indent)
        : slug === 'css-formatter'
          ? formatCss(input, indent)
          : formatJavaScript(input, indent);
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-[#1E334A]">{ui.inputLabel} (text only)</label>
            <select value={indent} onChange={(e) => setIndent(Number(e.target.value))} className="rounded-md border border-[#CBD5E1] px-2 py-1 text-xs">
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          </div>
          <textarea rows={11} value={input} onChange={(e) => setInput(e.target.value)} className={TEXTAREA_CLS} />
          <p className="text-[11px] text-[#64748B]">Code is formatted strictly as plain text and is never executed or rendered as live HTML/JS.</p>
        </div>
        <div className="space-y-3 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5">
          <label className="text-sm font-bold text-[#1E334A]">{ui.outputLabel}</label>
          <textarea readOnly rows={11} value={out} className={TEXTAREA_CLS} />
          <CopyReset value={out} onReset={() => setInput('')} ui={ui} />
        </div>
      </div>
    );
  }

  // Hash Generator (Web Crypto API — text or local file <= 50 MB)
  if (slug === 'hash-generator') {
    const hashFile = async (file: File | undefined) => {
      if (!file) return;
      setHashError('');
      setHashOut('');
      if (file.size > 50 * 1024 * 1024) {
        setHashError('File exceeds the 50 MB local browser hashing limit.');
        return;
      }
      setHashMode('file');
      setHashFileInfo(`${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
      try {
        const buffer = await file.arrayBuffer();
        const digestBuf = await globalThis.crypto.subtle.digest(hashAlg, buffer);
        const hex = Array.from(new Uint8Array(digestBuf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        setHashOut(hex);
      } catch {
        setHashError('Web Crypto API unavailable in this browser context.');
      }
    };

    return (
      <div className="space-y-4">
        <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => { setHashMode('text'); setHashFileInfo(''); }}
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                  hashMode === 'text' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'
                }`}
              >
                Text Input
              </button>
              <button
                type="button"
                onClick={() => setHashMode('file')}
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                  hashMode === 'file' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#475569]'
                }`}
              >
                Local File (≤50 MB)
              </button>
            </div>
            <select value={hashAlg} onChange={(e) => setHashAlg(e.target.value as typeof hashAlg)} className="rounded-md border border-[#CBD5E1] px-3 py-1.5 text-xs font-semibold">
              <option value="SHA-256">SHA-256 (Recommended)</option>
              <option value="SHA-384">SHA-384</option>
              <option value="SHA-512">SHA-512</option>
              <option value="SHA-1">SHA-1 (Legacy checksum only)</option>
            </select>
          </div>
          {hashMode === 'text' ? (
            <textarea rows={5} value={input} onChange={(e) => setInput(e.target.value)} className={TEXTAREA_CLS} />
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-7 text-center hover:border-[#2B63B8]">
              <FileUp className="h-6 w-6 text-[#2B63B8]" aria-hidden="true" />
              <span className="mt-2 text-xs font-bold text-[#1E334A]">
                {hashFileInfo || 'Choose any local file to compute its digest (max 50 MB)'}
              </span>
              <input
                type="file"
                className="sr-only"
                onChange={(e) => {
                  void hashFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
          )}
        </div>
        <div className="space-y-3 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5">
          <p className="text-xs font-bold text-[#1E334A]">{hashAlg} Hex Digest</p>
          {hashError ? (
            <p className="rounded-lg border border-[#F5D0D6] bg-[#FFF5F6] p-3 text-xs font-semibold text-[#B64758]">{hashError}</p>
          ) : (
            <p className="break-all rounded-lg border border-[#CBD5E1] bg-white p-3 font-mono text-xs text-[#1E293B]">
              {hashOut || 'Select a file or enter text to compute the hash.'}
            </p>
          )}
          <p className="text-[11px] text-[#64748B]">Computed locally using Web Crypto SubtleCrypto. Files never leave your browser. MD5 is intentionally omitted because it is cryptographically broken.</p>
          <CopyReset value={hashOut} onReset={() => { setInput(''); setHashOut(''); setHashFileInfo(''); setHashError(''); }} ui={ui} />
        </div>
      </div>
    );
  }

  // Secure Password Generator (never stored)
  const regen = () =>
    setPwResult(
      generateSecurePassword({
        length: pwLen,
        uppercase: pwUpper,
        lowercase: pwLower,
        digits: pwDigits,
        symbols: pwSymbols,
        excludeAmbiguous: pwNoAmbig,
      })
    );
  const strengthLabel =
    pwResult.entropyBits >= 80 ? 'Strong' : pwResult.entropyBits >= 56 ? 'Good' : 'Weak';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
        <div>
          <div className="flex justify-between text-xs font-semibold text-[#1E334A]">
            <span>Password length</span>
            <span className="tabular-nums">{pwLen}</span>
          </div>
          <input type="range" min={8} max={64} value={pwLen} onChange={(e) => setPwLen(Number(e.target.value))} className="mt-2 w-full accent-[#2B63B8]" />
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs font-medium text-[#334155]">
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={pwUpper} onChange={(e) => setPwUpper(e.target.checked)} />Uppercase</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={pwLower} onChange={(e) => setPwLower(e.target.checked)} />Lowercase</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={pwDigits} onChange={(e) => setPwDigits(e.target.checked)} />Numbers</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={pwSymbols} onChange={(e) => setPwSymbols(e.target.checked)} />Symbols</label>
          <label className="col-span-2 inline-flex items-center gap-2"><input type="checkbox" checked={pwNoAmbig} onChange={(e) => setPwNoAmbig(e.target.checked)} />Exclude ambiguous (I, O, l, o, 0, 1)</label>
        </div>
        <button type="button" onClick={regen} className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#2B63B8] text-sm font-semibold text-white hover:bg-[#1E4F96]">
          <RefreshCw className="h-4 w-4" /> Generate password
        </button>
      </div>
      <div className="space-y-4 rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 lg:col-span-7">
        {pwResult.error ? (
          <p className="text-sm font-semibold text-[#B64758]">{pwResult.error}</p>
        ) : (
          <>
            <p className="break-all rounded-xl border border-[#CBD5E1] bg-white p-4 font-mono text-lg font-bold text-[#1E334A]">
              {pwResult.password}
            </p>
            <p className="text-xs font-semibold text-[#475569]">
              Estimated entropy: <strong className="text-[#2B63B8]">{pwResult.entropyBits} bits</strong> ({strengthLabel})
            </p>
          </>
        )}
        <p className="text-[11px] text-[#64748B]">Generated via Web Crypto CSPRNG (`crypto.getRandomValues`). Passwords are never saved to localStorage or sent to any server.</p>
        <CopyReset value={pwResult.password} onReset={regen} ui={ui} />
      </div>
    </div>
  );
}
