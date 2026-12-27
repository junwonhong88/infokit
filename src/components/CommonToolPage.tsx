import {useEffect, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Globe,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  COMMON_TOOLS_CATALOG,
  type CommonToolDefinition,
} from '../config/commonToolsCatalog';
import {getCommonToolEnrichment} from '../config/commonToolsEnrichment';
import {GLOBAL_LOCALES, type GlobalLocaleCode} from '../config/globalCountries';
import {getUtilityUi, UTILITY_UI_DICT} from '../config/utilityI18n';
import {getLocalizedSharedTool} from '../config/sharedToolsI18n';
import {getStage4ToolLocalization, getStage4UiStrings} from '../config/stage4ToolsI18n';
import {loadSavedLocalePreference, LOCALE_PREF_STORAGE_KEY} from '../utils/geoDetection';
import {
  UNIT_GROUPS,
  calcAverageStats,
  calcCompoundInterest,
  calcDateAddSubtract,
  calcDateDifference,
  calcDiscount,
  calcFraction,
  calcMarkup,
  calcPercentageChange,
  calcPercentageOf,
  calcProfitMargin,
  calcRatio,
  calcSimpleInterest,
  calcTimeArithmetic,
  calcTimeDuration,
  calcUnitPrice,
  calcWorkingDays,
  convertFuelEconomy,
  convertLinearUnit,
  convertTemperature,
  type LinearUnitGroupKey,
} from '../utils/commonCalculations';
import {
  SUPPORTED_FX_CURRENCIES,
  fetchLatestFxRates,
  type FxRatesSnapshot,
} from '../utils/currencyRates';
import {TextToolWidget} from './utilities/TextToolWidgets';
import {PdfDocToolWidget} from './utilities/PdfDocToolWidgets';
import {ImageToolWidget} from './utilities/ImageToolWidgets';
import {DevToolWidget} from './utilities/DevToolWidgets';
import {QrLifeToolWidget} from './utilities/QrLifeToolWidgets';

const FAV_STORAGE_KEY = 'infokit_global_favs_v1';
const RECENT_STORAGE_KEY = 'infokit_global_recent_common_v1';

const INPUT_CLS =
  'mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1E293B] tabular-nums focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';

function Row({label, value, highlight = false}: {label: string; value: string; highlight?: boolean}) {
  return (
    <div
      className={`flex items-baseline justify-between gap-4 py-2.5 ${
        highlight ? 'mt-1 border-t border-[#D5E4F7] pt-3' : 'border-b border-[#F1F5F9]'
      }`}
    >
      <span className={highlight ? 'text-sm font-bold text-[#1E334A]' : 'text-sm font-medium text-[#475569]'}>
        {label}
      </span>
      <span
        className={`font-mono-num tabular-nums ${
          highlight ? 'text-xl font-extrabold text-[#1E334A]' : 'text-sm font-bold text-[#1E334A]'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function fmtNum(v: number, maxFrac = 4): string {
  if (!Number.isFinite(v)) return '—';
  return new Intl.NumberFormat('en-US', {maximumFractionDigits: maxFrac}).format(v);
}

function CopyReset({text, onReset}: {text: string; onReset: () => void}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          } catch {
            // ignore
          }
        }}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#2B63B8] bg-[#2B63B8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E4F96]"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        <span>{copied ? 'Copied' : 'Copy Result'}</span>
      </button>
      <button
        type="button"
        onClick={onReset}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Reset</span>
      </button>
    </div>
  );
}

function TwoCol({inputs, outputs}: {inputs: React.ReactNode; outputs: React.ReactNode}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 lg:col-span-6">
        {inputs}
      </div>
      <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 sm:p-6 lg:col-span-6">
        <h2 className="text-base font-bold text-[#1E334A]">Result</h2>
        <div className="mt-3">{outputs}</div>
      </div>
    </div>
  );
}

function CurrencyConverterWidget() {
  const [amountRaw, setAmountRaw] = useState('100');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('EUR');
  const [snapshot, setSnapshot] = useState<FxRatesSnapshot | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async (baseCode: string) => {
    setLoading(true);
    const {snapshot: nextSnap, errorMessage} = await fetchLatestFxRates(baseCode);
    setSnapshot(nextSnap);
    setErrorMsg(errorMessage);
    setLoading(false);
  };

  useEffect(() => {
    void load(from);
  }, [from]);

  const amount = Number(amountRaw);
  const validAmount = Number.isFinite(amount) && amount >= 0;
  const targetRate = snapshot?.rates?.[to];
  const converted =
    validAmount && typeof targetRate === 'number' ? amount * targetRate : null;

  return (
    <TwoCol
      inputs={
        <>
          <div>
            <label htmlFor="fx-amount" className="block text-sm font-semibold text-[#1E334A]">Amount</label>
            <input id="fx-amount" type="number" inputMode="decimal" value={amountRaw} onChange={(e) => setAmountRaw(e.target.value)} className={INPUT_CLS} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="fx-from" className="block text-sm font-semibold text-[#1E334A]">From</label>
              <select id="fx-from" value={from} onChange={(e) => setFrom(e.target.value)} className={INPUT_CLS}>
                {SUPPORTED_FX_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.code} — {c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="fx-to" className="block text-sm font-semibold text-[#1E334A]">To</label>
              <select id="fx-to" value={to} onChange={(e) => setTo(e.target.value)} className={INPUT_CLS}>
                {SUPPORTED_FX_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.code} — {c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const prevFrom = from;
                setFrom(to);
                setTo(prevFrom);
              }}
              className="min-h-[38px] rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              Swap currencies
            </button>
            <button
              type="button"
              onClick={() => void load(from)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh rates</span>
            </button>
          </div>
        </>
      }
      outputs={
        <>
          {loading && !snapshot ? (
            <p className="text-sm text-[#64748B]">Loading live ECB reference rates…</p>
          ) : converted !== null && snapshot && typeof targetRate === 'number' ? (
            <>
              <Row label={`${fmtNum(amount, 2)} ${from} =`} value={`${fmtNum(converted, 2)} ${to}`} highlight />
              <Row label="Reference rate" value={`1 ${from} = ${fmtNum(targetRate, 6)} ${to}`} />
              <Row label="ECB rate date" value={snapshot.date} />
              <Row label="Status" value={snapshot.isCachedFallback ? 'Saved offline snapshot' : 'Live reference rate'} />
              {errorMsg && (
                <p className="mt-3 rounded-lg border border-[#F5D0D6] bg-[#FFF5F6] p-2.5 text-xs text-[#B64758]">
                  {errorMsg}
                </p>
              )}
              <p className="mt-3 text-xs text-[#64748B]">
                Source:{' '}
                <a href={snapshot.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#2B63B8] hover:underline">
                  {snapshot.sourceName} <ExternalLink className="h-3 w-3" />
                </a>
              </p>
              <CopyReset
                text={`${fmtNum(amount, 2)} ${from} = ${fmtNum(converted, 2)} ${to} (ECB rate ${snapshot.date})`}
                onReset={() => { setAmountRaw('100'); setFrom('USD'); setTo('EUR'); }}
              />
            </>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#B64758]">
                {errorMsg ?? 'Exchange rate unavailable for this currency pair.'}
              </p>
              <p className="text-xs text-[#64748B]">
                No static placeholder rates are displayed to prevent inaccurate conversions.
              </p>
            </div>
          )}
        </>
      }
    />
  );
}

const WORLD_TIMEZONES = [
  {label: 'New York (EST/EDT)', tz: 'America/New_York'},
  {label: 'Los Angeles (PST/PDT)', tz: 'America/Los_Angeles'},
  {label: 'Toronto (EST/EDT)', tz: 'America/Toronto'},
  {label: 'São Paulo (BRT)', tz: 'America/Sao_Paulo'},
  {label: 'London (GMT/BST)', tz: 'Europe/London'},
  {label: 'Paris / Berlin / Madrid (CET/CEST)', tz: 'Europe/Berlin'},
  {label: 'Mumbai / Delhi (IST)', tz: 'Asia/Kolkata'},
  {label: 'Shanghai / Beijing (CST)', tz: 'Asia/Shanghai'},
  {label: 'Tokyo (JST)', tz: 'Asia/Tokyo'},
  {label: 'Seoul (KST)', tz: 'Asia/Seoul'},
  {label: 'Sydney (AEST/AEDT)', tz: 'Australia/Sydney'},
  {label: 'UTC', tz: 'UTC'},
];

function TimeZoneWidget() {
  const [now, setNow] = useState(() => new Date());
  const [useCustom, setUseCustom] = useState(false);
  const [customDateTime, setCustomDateTime] = useState(() => new Date().toISOString().slice(0, 16));
  const [enabledZones, setEnabledZones] = useState<string[]>(() => WORLD_TIMEZONES.map((z) => z.tz));

  useEffect(() => {
    if (useCustom) return;
    const id = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(id);
  }, [useCustom]);

  const refDate = (() => {
    if (!useCustom || !customDateTime) return now;
    const parsed = new Date(customDateTime);
    return Number.isNaN(parsed.getTime()) ? now : parsed;
  })();

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#334155]">
            <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#1E334A]">
              <input type="checkbox" checked={useCustom} onChange={(e) => setUseCustom(e.target.checked)} />
              Compare a custom reference date &amp; time (local)
            </label>
            {useCustom && (
              <input
                type="datetime-local"
                value={customDateTime}
                onChange={(e) => setCustomDateTime(e.target.value)}
                className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1E293B]"
              />
            )}
          </div>
          <span className="text-[11px] text-[#64748B]">DST-aware via IANA Intl.DateTimeFormat</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {WORLD_TIMEZONES.map((item) => {
            const active = enabledZones.includes(item.tz);
            return (
              <button
                key={item.tz}
                type="button"
                onClick={() =>
                  setEnabledZones((prev) =>
                    prev.includes(item.tz)
                      ? prev.length > 1 ? prev.filter((t) => t !== item.tz) : prev
                      : [...prev, item.tz]
                  )
                }
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                  active ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#CBD5E1] text-[#64748B]'
                }`}
              >
                {item.label.split(' (')[0]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {WORLD_TIMEZONES.filter((item) => enabledZones.includes(item.tz)).map((item) => {
          const timeStr = new Intl.DateTimeFormat('en-GB', {
            timeZone: item.tz,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }).format(refDate);
          const dateStr = new Intl.DateTimeFormat('en-CA', {
            timeZone: item.tz,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            weekday: 'short',
          }).format(refDate);
          const tzName =
            new Intl.DateTimeFormat('en-US', {timeZone: item.tz, timeZoneName: 'shortOffset'})
              .formatToParts(refDate)
              .find((p) => p.type === 'timeZoneName')?.value ?? item.tz;
          return (
            <div key={item.tz} className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#64748B]">{item.label.split(' (')[0]}</p>
                <span className="font-mono text-[11px] font-semibold text-[#2B63B8]">{tzName}</span>
              </div>
              <p className="mt-1 font-mono-num text-2xl font-extrabold text-[#1E334A] tabular-nums">{timeStr}</p>
              <p className="mt-0.5 text-xs text-[#64748B]">{dateStr}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const SLUG_TO_LINEAR_GROUP: Record<string, LinearUnitGroupKey> = {
  'length-converter': 'length',
  'weight-converter': 'weight',
  'volume-converter': 'volume',
  'area-converter': 'area',
  'speed-converter': 'speed',
  'data-storage-converter': 'data',
  'pressure-converter': 'pressure',
  'energy-converter': 'energy',
  'time-unit-converter': 'time',
  'power-converter': 'power',
};

function CommonWidgetRouter({slug}: {slug: string}) {
  const [a, setA] = useState(() => (slug === 'average-calculator' ? '12, 18, 25, 30, 42' : slug.includes('date') || slug === 'age-calculator' || slug === 'working-days-calculator' || slug === 'days-between-dates-calculator' ? '2026-01-01' : '100'));
  const [b, setB] = useState(() => (slug.includes('date') || slug === 'age-calculator' || slug === 'working-days-calculator' || slug === 'days-between-dates-calculator' ? '2026-12-31' : slug === 'time-duration-calculator' ? '17:30' : slug === 'percentage-calculator' ? '15' : '20'));
  const [c, setC] = useState('0');
  const [d, setD] = useState('4');
  const [op, setOp] = useState<'+' | '-' | '*' | '/'>('+');
  const [mode, setMode] = useState<'add' | 'subtract' | 'remove'>('add');

  const linearGroup = SLUG_TO_LINEAR_GROUP[slug];
  const [fromUnit, setFromUnit] = useState(() => (linearGroup ? UNIT_GROUPS[linearGroup].units[0].id : slug === 'temperature-converter' ? 'C' : 'km/L'));
  const [toUnit, setToUnit] = useState(() => (linearGroup ? UNIT_GROUPS[linearGroup].units[1].id : slug === 'temperature-converter' ? 'F' : 'mpg_us'));

  useEffect(() => {
    const g = SLUG_TO_LINEAR_GROUP[slug];
    if (g) {
      setFromUnit(UNIT_GROUPS[g].units[0].id);
      setToUnit(UNIT_GROUPS[g].units[1].id);
      setA('1');
    } else if (slug === 'temperature-converter') {
      setFromUnit('C');
      setToUnit('F');
      setA('25');
    } else if (slug === 'fuel-economy-converter') {
      setFromUnit('km/L');
      setToUnit('mpg_us');
      setA('15');
    } else if (slug === 'time-duration-calculator') {
      setA('09:00');
      setB('17:30');
    } else if (slug === 'time-calculator') {
      setA('2'); setB('45'); setC('1'); setD('30');
    } else if (slug === 'average-calculator') {
      setA('12, 18, 25, 30, 42');
    } else if (slug === 'price-comparison-calculator') {
      setA('4.50'); setB('500'); setC('7.20'); setD('900');
    } else if (slug === 'savings-calculator' || slug === 'compound-interest-calculator') {
      setA('10000'); setB('300'); setC('5'); setD('10');
    } else if (slug === 'simple-interest-calculator') {
      setA('10000'); setB('5'); setC('3');
    } else if (slug === 'age-calculator') {
      setA('1995-05-15'); setB('2026-12-20');
    } else if (slug === 'date-difference-calculator' || slug === 'days-between-dates-calculator' || slug === 'working-days-calculator') {
      setA('2026-01-01'); setB('2026-12-31'); setC('0');
    } else if (slug === 'date-add-subtract-calculator') {
      setA('2026-12-20'); setB('0'); setC('3'); setD('15');
    }
  }, [slug]);

  if (slug === 'currency-converter') return <CurrencyConverterWidget />;
  if (slug === 'time-zone-converter') return <TimeZoneWidget />;

  if (linearGroup) {
    const specs = UNIT_GROUPS[linearGroup].units;
    const val = Number(a);
    const out = Number.isFinite(val) ? convertLinearUnit(val, linearGroup, fromUnit, toUnit) : null;
    return (
      <TwoCol
        inputs={
          <>
            <div>
              <label className="block text-sm font-semibold text-[#1E334A]">Value</label>
              <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#1E334A]">From</label>
                <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className={INPUT_CLS}>
                  {specs.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1E334A]">To</label>
                <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className={INPUT_CLS}>
                  {specs.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
                </select>
              </div>
            </div>
          </>
        }
        outputs={out !== null ? (
          <>
            <Row label={`${a} ${fromUnit} =`} value={`${fmtNum(out, 6)} ${toUnit}`} highlight />
            <CopyReset text={`${a} ${fromUnit} = ${fmtNum(out, 6)} ${toUnit}`} onReset={() => setA('1')} />
          </>
        ) : <p className="text-sm text-[#B64758]">Enter a valid number.</p>}
      />
    );
  }

  if (slug === 'temperature-converter') {
    const val = Number(a);
    const out = Number.isFinite(val) ? convertTemperature(val, fromUnit as 'C' | 'F' | 'K', toUnit as 'C' | 'F' | 'K') : null;
    return (
      <TwoCol
        inputs={
          <>
            <div>
              <label className="block text-sm font-semibold text-[#1E334A]">Temperature</label>
              <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className={INPUT_CLS}>
                <option value="C">Celsius (°C)</option>
                <option value="F">Fahrenheit (°F)</option>
                <option value="K">Kelvin (K)</option>
              </select>
              <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className={INPUT_CLS}>
                <option value="C">Celsius (°C)</option>
                <option value="F">Fahrenheit (°F)</option>
                <option value="K">Kelvin (K)</option>
              </select>
            </div>
          </>
        }
        outputs={out !== null ? (
          <>
            <Row label={`${a} °${fromUnit} =`} value={`${fmtNum(out, 2)} ${toUnit === 'K' ? 'K' : `°${toUnit}`}`} highlight />
            <CopyReset text={`${a} ${fromUnit} = ${fmtNum(out, 2)} ${toUnit}`} onReset={() => { setA('25'); setFromUnit('C'); setToUnit('F'); }} />
          </>
        ) : <p className="text-sm text-[#B64758]">Enter a valid number.</p>}
      />
    );
  }

  if (slug === 'fuel-economy-converter') {
    const val = Number(a);
    const out = convertFuelEconomy(val, fromUnit as 'km/L' | 'L/100km' | 'mpg_us' | 'mpg_uk', toUnit as 'km/L' | 'L/100km' | 'mpg_us' | 'mpg_uk');
    return (
      <TwoCol
        inputs={
          <>
            <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
            <div className="grid grid-cols-2 gap-3">
              <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className={INPUT_CLS}>
                <option value="km/L">km/L</option>
                <option value="L/100km">L/100 km</option>
                <option value="mpg_us">US MPG</option>
                <option value="mpg_uk">UK MPG</option>
              </select>
              <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className={INPUT_CLS}>
                <option value="km/L">km/L</option>
                <option value="L/100km">L/100 km</option>
                <option value="mpg_us">US MPG</option>
                <option value="mpg_uk">UK MPG</option>
              </select>
            </div>
          </>
        }
        outputs={out !== null ? (
          <>
            <Row label={`${a} ${fromUnit} =`} value={`${fmtNum(out, 3)} ${toUnit}`} highlight />
            <CopyReset text={`${a} ${fromUnit} = ${fmtNum(out, 3)} ${toUnit}`} onReset={() => setA('15')} />
          </>
        ) : <p className="text-sm text-[#B64758]">Enter a positive value.</p>}
      />
    );
  }

  const nA = Number(a);
  const nB = Number(b);
  const nC = Number(c);
  const nD = Number(d);

  if (slug === 'percentage-calculator') {
    const r = calcPercentageOf(nA, nB);
    return (
      <TwoCol
        inputs={<>
          <div><label className="text-sm font-semibold text-[#1E334A]">Base value</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Percentage (%)</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={<>
          <Row label={`${b}% of ${a}`} value={fmtNum(r.result)} highlight />
          <Row label={`${a} + ${b}%`} value={fmtNum(r.basePlus)} />
          <Row label={`${a} − ${b}%`} value={fmtNum(r.baseMinus)} />
          <CopyReset text={`${b}% of ${a} = ${fmtNum(r.result)}`} onReset={() => { setA('100'); setB('15'); }} />
        </>}
      />
    );
  }

  if (slug === 'percentage-change-calculator') {
    const r = calcPercentageChange(nA, nB);
    return (
      <TwoCol
        inputs={<>
          <div><label className="text-sm font-semibold text-[#1E334A]">Initial value</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">New value</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={<>
          <Row label="Percentage change" value={r.percentChange === null ? 'Undefined (÷ 0)' : `${r.percentChange >= 0 ? '+' : ''}${fmtNum(r.percentChange, 2)}%`} highlight />
          <Row label="Absolute difference" value={fmtNum(r.diff)} />
          <CopyReset text={`${a} → ${b}: ${r.percentChange === null ? 'N/A' : fmtNum(r.percentChange, 2) + '%'}`} onReset={() => { setA('100'); setB('120'); }} />
        </>}
      />
    );
  }

  if (slug === 'discount-calculator') {
    const r = calcDiscount(nA, nB, nC);
    return (
      <TwoCol
        inputs={<>
          <div><label className="text-sm font-semibold text-[#1E334A]">Original price</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Discount (%)</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Sales tax (%, optional)</label><input type="number" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={<>
          <Row label="You save" value={fmtNum(r.savings, 2)} />
          <Row label="Price after discount" value={fmtNum(r.discounted, 2)} />
          <Row label="Final total" value={fmtNum(r.finalTotal, 2)} highlight />
          <CopyReset text={`Final total: ${fmtNum(r.finalTotal, 2)} (saved ${fmtNum(r.savings, 2)})`} onReset={() => { setA('100'); setB('20'); setC('0'); }} />
        </>}
      />
    );
  }

  if (slug === 'ratio-calculator') {
    const r = calcRatio(nA, nB, nC > 0 ? nC : undefined);
    return (
      <TwoCol
        inputs={<>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-semibold text-[#1E334A]">A</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
            <div><label className="text-sm font-semibold text-[#1E334A]">B</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
          </div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Scale A to (optional)</label><input type="number" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={r ? (
          <>
            <Row label="Simplified ratio" value={`${fmtNum(r.simpA, 3)} : ${fmtNum(r.simpB, 3)}`} highlight />
            <Row label="Share A / Share B" value={`${fmtNum(r.aSharePercent, 1)}% / ${fmtNum(r.bSharePercent, 1)}%`} />
            {r.scaledB !== null && <Row label={`Scaled B when A=${c}`} value={fmtNum(r.scaledB, 3)} />}
            <CopyReset text={`${r.simpA}:${r.simpB}`} onReset={() => { setA('16'); setB('9'); setC('0'); }} />
          </>
        ) : <p className="text-sm text-[#B64758]">Enter positive values for A and B.</p>}
      />
    );
  }

  if (slug === 'average-calculator') {
    const vals = a.split(/[\s,;]+/).map(Number).filter((v) => Number.isFinite(v));
    const r = calcAverageStats(vals);
    return (
      <TwoCol
        inputs={<div><label className="text-sm font-semibold text-[#1E334A]">Numbers (comma or space separated)</label><textarea rows={4} value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>}
        outputs={r ? (
          <>
            <Row label="Mean (average)" value={fmtNum(r.mean, 4)} highlight />
            <Row label="Median" value={fmtNum(r.median, 4)} />
            <Row label="Sum / Count" value={`${fmtNum(r.sum, 4)} / ${r.count}`} />
            <Row label="Min / Max" value={`${fmtNum(r.min)} / ${fmtNum(r.max)}`} />
            <Row label="Std. deviation (pop.)" value={fmtNum(r.stdDev, 4)} />
            <CopyReset text={`Mean: ${fmtNum(r.mean, 4)}, Median: ${fmtNum(r.median, 4)}`} onReset={() => setA('12, 18, 25, 30, 42')} />
          </>
        ) : <p className="text-sm text-[#B64758]">Enter at least one number.</p>}
      />
    );
  }

  if (slug === 'fraction-calculator') {
    const r = calcFraction(nA, nB, nC, nD, op);
    return (
      <TwoCol
        inputs={<>
          <div className="grid grid-cols-3 items-end gap-2">
            <div><label className="text-xs font-semibold text-[#475569]">Num 1</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
            <select value={op} onChange={(e) => setOp(e.target.value as '+' | '-' | '*' | '/')} className={INPUT_CLS}>
              <option value="+">+</option><option value="-">−</option><option value="*">×</option><option value="/">÷</option>
            </select>
            <div><label className="text-xs font-semibold text-[#475569]">Num 2</label><input type="number" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} /></div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="text-xs font-semibold text-[#475569]">Den 1</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
            <div />
            <div><label className="text-xs font-semibold text-[#475569]">Den 2</label><input type="number" value={d} onChange={(e) => setD(e.target.value)} className={INPUT_CLS} /></div>
          </div>
        </>}
        outputs={r ? (
          <>
            <Row label="Simplified fraction" value={`${r.numerator} / ${r.denominator}`} highlight />
            <Row label="Decimal value" value={fmtNum(r.decimal, 6)} />
            <CopyReset text={`${r.numerator}/${r.denominator} (${fmtNum(r.decimal, 6)})`} onReset={() => { setA('1'); setB('2'); setC('1'); setD('4'); setOp('+'); }} />
          </>
        ) : <p className="text-sm text-[#B64758]">Denominators (and divisor) cannot be zero.</p>}
      />
    );
  }

  if (slug === 'markup-calculator') {
    const r = calcMarkup(nA, nB);
    return (
      <TwoCol
        inputs={<>
          <div><label className="text-sm font-semibold text-[#1E334A]">Cost</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Markup (%)</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={<>
          <Row label="Selling price" value={fmtNum(r.sellingPrice, 2)} highlight />
          <Row label="Gross profit" value={fmtNum(r.profit, 2)} />
          <Row label="Equivalent profit margin" value={`${fmtNum(r.marginPercent, 2)}%`} />
          <CopyReset text={`Selling price: ${fmtNum(r.sellingPrice, 2)}`} onReset={() => { setA('100'); setB('50'); }} />
        </>}
      />
    );
  }

  if (slug === 'profit-margin-calculator') {
    const r = calcProfitMargin(nA, nB);
    return (
      <TwoCol
        inputs={<>
          <div><label className="text-sm font-semibold text-[#1E334A]">Cost</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Revenue (selling price)</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={<>
          <Row label="Profit margin" value={`${fmtNum(r.marginPercent, 2)}%`} highlight />
          <Row label="Gross profit" value={fmtNum(r.profit, 2)} />
          <Row label="Equivalent markup" value={`${fmtNum(r.markupPercent, 2)}%`} />
          <CopyReset text={`Margin: ${fmtNum(r.marginPercent, 2)}%`} onReset={() => { setA('100'); setB('150'); }} />
        </>}
      />
    );
  }

  if (slug === 'date-difference-calculator' || slug === 'age-calculator' || slug === 'days-between-dates-calculator') {
    const r = calcDateDifference(a, b);
    return (
      <TwoCol
        inputs={<>
          <div><label className="text-sm font-semibold text-[#1E334A]">{slug === 'age-calculator' ? 'Birth date' : 'Start date'}</label><input type="date" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">{slug === 'age-calculator' ? 'As of date' : 'End date'}</label><input type="date" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={r ? (
          <>
            <Row label={slug === 'age-calculator' ? 'Exact age' : 'Calendar difference'} value={`${r.years}y ${r.months}m ${r.days}d`} highlight />
            <Row label="Total days" value={fmtNum(r.totalDays, 0)} />
            <Row label="Weeks + remaining days" value={`${r.weeks} wks, ${r.remainingDays} days`} />
            <CopyReset text={`${r.years}y ${r.months}m ${r.days}d (${r.totalDays} days)`} onReset={() => { setA('2026-01-01'); setB('2026-12-31'); }} />
          </>
        ) : <p className="text-sm text-[#B64758]">Select valid dates.</p>}
      />
    );
  }

  if (slug === 'date-add-subtract-calculator') {
    const r = calcDateAddSubtract(a, mode === 'subtract' ? 'subtract' : 'add', Number(b) || 0, Number(c) || 0, Number(d) || 0);
    return (
      <TwoCol
        inputs={<>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setMode('add')} className={`min-h-[38px] rounded-lg border text-xs font-semibold ${mode !== 'subtract' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#E2E8F0] text-[#475569]'}`}>Add</button>
            <button type="button" onClick={() => setMode('subtract')} className={`min-h-[38px] rounded-lg border text-xs font-semibold ${mode === 'subtract' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#E2E8F0] text-[#475569]'}`}>Subtract</button>
          </div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Start date</label><input type="date" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="text-xs font-semibold text-[#475569]">Years</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
            <div><label className="text-xs font-semibold text-[#475569]">Months</label><input type="number" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} /></div>
            <div><label className="text-xs font-semibold text-[#475569]">Days</label><input type="number" value={d} onChange={(e) => setD(e.target.value)} className={INPUT_CLS} /></div>
          </div>
        </>}
        outputs={r ? (
          <>
            <Row label="Result date" value={r.iso} highlight />
            <Row label="Day of week" value={r.weekday} />
            <Row label="Leap year?" value={r.isLeapYear ? 'Yes' : 'No'} />
            <CopyReset text={`${r.iso} (${r.weekday})`} onReset={() => { setA('2026-12-20'); setB('0'); setC('3'); setD('15'); }} />
          </>
        ) : <p className="text-sm text-[#B64758]">Enter a valid date.</p>}
      />
    );
  }

  if (slug === 'working-days-calculator') {
    const r = calcWorkingDays(a, b, Number(c) || 0);
    return (
      <TwoCol
        inputs={<>
          <div><label className="text-sm font-semibold text-[#1E334A]">Start date (inclusive)</label><input type="date" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">End date (inclusive)</label><input type="date" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Weekday holidays to exclude</label><input type="number" min="0" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={r ? (
          <>
            <Row label="Working days" value={fmtNum(r.workingDays, 0)} highlight />
            <Row label="Total weekdays (Mon–Fri)" value={fmtNum(r.weekdays, 0)} />
            <Row label="Weekend days (Sat–Sun)" value={fmtNum(r.weekends, 0)} />
            <Row label="Total calendar days" value={fmtNum(r.totalDays, 0)} />
            <CopyReset text={`Working days: ${r.workingDays}`} onReset={() => { setA('2026-01-01'); setB('2026-12-31'); setC('0'); }} />
          </>
        ) : <p className="text-sm text-[#B64758]">Select valid dates.</p>}
      />
    );
  }

  if (slug === 'time-calculator') {
    const r = calcTimeArithmetic(Number(a) || 0, Number(b) || 0, Number(c) || 0, Number(d) || 0, mode === 'subtract' ? 'subtract' : 'add');
    return (
      <TwoCol
        inputs={<>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setMode('add')} className={`min-h-[38px] rounded-lg border text-xs font-semibold ${mode !== 'subtract' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#E2E8F0] text-[#475569]'}`}>Add</button>
            <button type="button" onClick={() => setMode('subtract')} className={`min-h-[38px] rounded-lg border text-xs font-semibold ${mode === 'subtract' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#E2E8F0] text-[#475569]'}`}>Subtract</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-semibold">Hours 1</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
            <div><label className="text-xs font-semibold">Minutes 1</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
            <div><label className="text-xs font-semibold">Hours 2</label><input type="number" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} /></div>
            <div><label className="text-xs font-semibold">Minutes 2</label><input type="number" value={d} onChange={(e) => setD(e.target.value)} className={INPUT_CLS} /></div>
          </div>
        </>}
        outputs={<>
          <Row label="Result" value={r.formatted} highlight />
          <Row label="Decimal hours" value={fmtNum(r.decimalHours, 3)} />
          <Row label="Total minutes" value={fmtNum(r.totalMinutes, 0)} />
          <CopyReset text={r.formatted} onReset={() => { setA('2'); setB('45'); setC('1'); setD('30'); }} />
        </>}
      />
    );
  }

  if (slug === 'time-duration-calculator') {
    const r = calcTimeDuration(a, b);
    return (
      <TwoCol
        inputs={<>
          <div><label className="text-sm font-semibold text-[#1E334A]">Start time</label><input type="time" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">End time</label><input type="time" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={r ? (
          <>
            <Row label="Duration" value={`${r.hours}h ${String(r.minutes).padStart(2, '0')}m`} highlight />
            <Row label="Decimal hours" value={fmtNum(r.decimalHours, 2)} />
            <Row label="Overnight shift?" value={r.crossesMidnight ? 'Yes (+24h)' : 'No'} />
            <CopyReset text={`${r.hours}h ${r.minutes}m`} onReset={() => { setA('09:00'); setB('17:30'); }} />
          </>
        ) : <p className="text-sm text-[#B64758]">Enter valid HH:MM times.</p>}
      />
    );
  }

  if (slug === 'tip-calculator' || slug === 'split-bill-calculator') {
    const people = Math.max(1, Number(c) || 1);
    const tip = (Math.max(0, nA) * Math.max(0, nB)) / 100;
    const total = Math.max(0, nA) + tip;
    return (
      <TwoCol
        inputs={<>
          <div><label className="text-sm font-semibold text-[#1E334A]">Bill amount</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Tip / service fee (%)</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Split between (people)</label><input type="number" min="1" value={c === '0' ? '2' : c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={<>
          <Row label="Per person total" value={fmtNum(total / (c === '0' ? 2 : people), 2)} highlight />
          <Row label="Tip amount" value={fmtNum(tip, 2)} />
          <Row label="Grand total" value={fmtNum(total, 2)} />
          <CopyReset text={`Total: ${fmtNum(total, 2)} (${fmtNum(total / (c === '0' ? 2 : people), 2)} each)`} onReset={() => { setA('100'); setB('15'); setC('2'); }} />
        </>}
      />
    );
  }

  if (slug === 'unit-price-calculator') {
    const r = calcUnitPrice(nA, nB);
    return (
      <TwoCol
        inputs={<>
          <div><label className="text-sm font-semibold text-[#1E334A]">Price</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Quantity / Weight / Volume</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={r ? (
          <>
            <Row label="Price per 1 unit" value={fmtNum(r.unitPrice, 4)} highlight />
            <Row label="Price per 100 units" value={fmtNum(r.pricePer100, 2)} />
            <CopyReset text={`${fmtNum(r.unitPrice, 4)} / unit`} onReset={() => { setA('5.99'); setB('500'); }} />
          </>
        ) : <p className="text-sm text-[#B64758]">Quantity must be greater than zero.</p>}
      />
    );
  }

  if (slug === 'price-comparison-calculator') {
    const rA = calcUnitPrice(nA, nB);
    const rB = calcUnitPrice(nC, nD);
    const winner = rA && rB ? (rA.unitPrice < rB.unitPrice ? 'Option A' : rB.unitPrice < rA.unitPrice ? 'Option B' : 'Tie') : null;
    const savePct = rA && rB && Math.max(rA.unitPrice, rB.unitPrice) > 0
      ? (Math.abs(rA.unitPrice - rB.unitPrice) / Math.max(rA.unitPrice, rB.unitPrice)) * 100
      : 0;
    return (
      <TwoCol
        inputs={<>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-semibold">Option A Price</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
            <div><label className="text-xs font-semibold">Option A Size</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
            <div><label className="text-xs font-semibold">Option B Price</label><input type="number" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} /></div>
            <div><label className="text-xs font-semibold">Option B Size</label><input type="number" value={d} onChange={(e) => setD(e.target.value)} className={INPUT_CLS} /></div>
          </div>
        </>}
        outputs={rA && rB ? (
          <>
            <Row label="Better value" value={`${winner} (${fmtNum(savePct, 1)}% cheaper/unit)`} highlight />
            <Row label="Option A unit price" value={fmtNum(rA.unitPrice, 4)} />
            <Row label="Option B unit price" value={fmtNum(rB.unitPrice, 4)} />
            <CopyReset text={`Better value: ${winner}`} onReset={() => { setA('4.50'); setB('500'); setC('7.20'); setD('900'); }} />
          </>
        ) : <p className="text-sm text-[#B64758]">Sizes must be positive numbers.</p>}
      />
    );
  }

  if (slug === 'tax-calculator') {
    const net = mode === 'remove' ? nA / (1 + nB / 100) : nA;
    const tax = mode === 'remove' ? nA - net : (nA * nB) / 100;
    const gross = mode === 'remove' ? nA : nA + tax;
    return (
      <TwoCol
        inputs={<>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setMode('add')} className={`min-h-[38px] rounded-lg border text-xs font-semibold ${mode !== 'remove' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#E2E8F0] text-[#475569]'}`}>Add Tax</button>
            <button type="button" onClick={() => setMode('remove')} className={`min-h-[38px] rounded-lg border text-xs font-semibold ${mode === 'remove' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#E2E8F0] text-[#475569]'}`}>Remove Tax</button>
          </div>
          <div><label className="text-sm font-semibold text-[#1E334A]">{mode === 'remove' ? 'Gross amount' : 'Net amount'}</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Tax rate (%)</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={<>
          <Row label="Net (excl. tax)" value={fmtNum(net, 2)} />
          <Row label="Tax amount" value={fmtNum(tax, 2)} />
          <Row label="Gross (incl. tax)" value={fmtNum(gross, 2)} highlight />
          <CopyReset text={`Net: ${fmtNum(net, 2)}, Tax: ${fmtNum(tax, 2)}, Gross: ${fmtNum(gross, 2)}`} onReset={() => { setA('100'); setB('10'); }} />
        </>}
      />
    );
  }

  if (slug === 'simple-interest-calculator') {
    const r = calcSimpleInterest(nA, nB, nC);
    return (
      <TwoCol
        inputs={<>
          <div><label className="text-sm font-semibold text-[#1E334A]">Principal</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Annual rate (%)</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Time (years)</label><input type="number" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} /></div>
        </>}
        outputs={<>
          <Row label="Total amount" value={fmtNum(r.total, 2)} highlight />
          <Row label="Interest earned" value={fmtNum(r.interest, 2)} />
          <CopyReset text={`Total: ${fmtNum(r.total, 2)} (Interest: ${fmtNum(r.interest, 2)})`} onReset={() => { setA('10000'); setB('5'); setC('3'); }} />
        </>}
      />
    );
  }

  const r = calcCompoundInterest({
    principal: nA,
    monthlyContribution: nB,
    annualRatePercent: nC,
    years: nD,
    compoundsPerYear: Number(op === '+' ? 12 : op === '-' ? 1 : op === '*' ? 4 : 365),
  });
  return (
    <TwoCol
      inputs={<>
        <div><label className="text-sm font-semibold text-[#1E334A]">Initial deposit</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className="text-sm font-semibold text-[#1E334A]">Monthly contribution</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-sm font-semibold text-[#1E334A]">Annual rate (%)</label><input type="number" step="0.1" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} /></div>
          <div><label className="text-sm font-semibold text-[#1E334A]">Years</label><input type="number" min="1" max="80" value={d} onChange={(e) => setD(e.target.value)} className={INPUT_CLS} /></div>
        </div>
        <div>
          <label className="text-sm font-semibold text-[#1E334A]">Compounding frequency</label>
          <select value={op} onChange={(e) => setOp(e.target.value as '+' | '-' | '*' | '/')} className={INPUT_CLS}>
            <option value="+">Monthly (12/yr)</option>
            <option value="*">Quarterly (4/yr)</option>
            <option value="-">Annually (1/yr)</option>
            <option value="/">Daily (365/yr)</option>
          </select>
        </div>
      </>}
      outputs={<>
        <Row label="Final balance" value={fmtNum(r.finalBalance, 2)} highlight />
        <Row label="Total contributed" value={fmtNum(r.totalContributed, 2)} />
        <Row label="Interest earned" value={fmtNum(r.interestEarned, 2)} />
        <CopyReset text={`Final: ${fmtNum(r.finalBalance, 2)}`} onReset={() => { setA('10000'); setB('300'); setC('5'); setD('10'); setOp('+'); }} />
      </>}
    />
  );
}

export function CommonToolPage({
  tool,
  onNavigate,
}: {
  tool: CommonToolDefinition;
  onNavigate: (path: string) => void;
}) {
  // Default 'en-US' during SSR prerendering so static /global/ HTML has zero Korean leaks.
  const [locale, setLocale] = useState<GlobalLocaleCode>('en-US');
  const [isFavorite, setIsFavorite] = useState(false);
  const ui = getUtilityUi(locale);
  const localizedTool = getLocalizedSharedTool(tool, locale);
  const stage4Loc = getStage4ToolLocalization(tool.slug, locale);
  const stage4Ui = getStage4UiStrings(locale);

  useEffect(() => {
    const saved = loadSavedLocalePreference();
    if (saved) setLocale(saved);

    try {
      const favRaw = window.localStorage.getItem(FAV_STORAGE_KEY);
      const favs: string[] = favRaw ? JSON.parse(favRaw) : [];
      setIsFavorite(Array.isArray(favs) && favs.includes(tool.slug));

      const recRaw = window.localStorage.getItem(RECENT_STORAGE_KEY);
      const rec: string[] = recRaw ? JSON.parse(recRaw) : [];
      const next = [tool.slug, ...(Array.isArray(rec) ? rec : []).filter((s) => s !== tool.slug)].slice(0, 8);
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, [tool.slug]);

  useEffect(() => {
    if (!stage4Loc || typeof document === 'undefined') return;
    document.title = stage4Loc.seoTitle;
    const descMeta = document.head.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', stage4Loc.seoDescription);
    const ogTitleMeta = document.head.querySelector('meta[property="og:title"]');
    if (ogTitleMeta) ogTitleMeta.setAttribute('content', stage4Loc.seoTitle);
    const ogDescMeta = document.head.querySelector('meta[property="og:description"]');
    if (ogDescMeta) ogDescMeta.setAttribute('content', stage4Loc.seoDescription);
  }, [stage4Loc]);

  const toggleFavorite = () => {
    setIsFavorite((prev) => {
      const nextVal = !prev;
      try {
        const favRaw = window.localStorage.getItem(FAV_STORAGE_KEY);
        const favs: string[] = favRaw ? JSON.parse(favRaw) : [];
        const updated = nextVal
          ? Array.from(new Set([tool.slug, ...(Array.isArray(favs) ? favs : [])]))
          : (Array.isArray(favs) ? favs : []).filter((s) => s !== tool.slug);
        window.localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return nextVal;
    });
  };

  const handleLocaleChange = (nextLocale: GlobalLocaleCode) => {
    setLocale(nextLocale);
    try {
      window.localStorage.setItem(LOCALE_PREF_STORAGE_KEY, nextLocale);
    } catch {
      // ignore
    }
  };

  const related = COMMON_TOOLS_CATALOG.filter((t) => t.category === tool.category && t.id !== tool.id).slice(0, 6);
  const enrich = getCommonToolEnrichment(tool.slug);
  const isPhase3 =
    tool.category === 'text-docs' ||
    tool.category === 'pdf-docs' ||
    tool.category === 'image-files' ||
    tool.category === 'developer' ||
    tool.category === 'time-utilities';

  return (
    <article className="space-y-8">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="/global/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/global/');
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#1E334A]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{ui.backToHub}</span>
          </a>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155]">
              <Globe className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
              <span className="sr-only">{ui.languageLabel}</span>
              <select
                value={locale}
                onChange={(e) => handleLocaleChange(e.target.value as GlobalLocaleCode)}
                className="bg-transparent text-xs font-semibold text-[#1E334A] focus:outline-none"
              >
                {(Object.keys(UTILITY_UI_DICT) as GlobalLocaleCode[]).map((code) => (
                  <option key={code} value={code}>
                    {GLOBAL_LOCALES[code].nativeLabel} ({code})
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={toggleFavorite}
              aria-pressed={isFavorite}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                isFavorite
                  ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#2B63B8]'
                  : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F8FAFC]'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isFavorite ? ui.removeFavorite : ui.addFavorite}</span>
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <span className="rounded-md bg-[#EEF4FC] px-2.5 py-1 text-[11px] font-bold text-[#2B63B8]">
            {ui.categories[tool.unifiedCategory]}
          </span>
          {isPhase3 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#EAF6F1] px-2.5 py-1 text-[11px] font-semibold text-[#247A59]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {ui.privacyBadge}
            </span>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#1E334A] sm:text-3xl">
          {localizedTool.name}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569] sm:text-base">
          {localizedTool.shortDesc}
        </p>
      </div>

      {tool.category === 'text-docs' ? (
        <TextToolWidget key={tool.slug} slug={tool.slug} locale={locale} ui={ui} />
      ) : tool.category === 'pdf-docs' ? (
        <PdfDocToolWidget key={tool.slug} slug={tool.slug} ui={ui} locale={locale} />
      ) : tool.category === 'image-files' ? (
        <ImageToolWidget key={tool.slug} slug={tool.slug} ui={ui} locale={locale} />
      ) : tool.category === 'developer' ? (
        <DevToolWidget key={tool.slug} slug={tool.slug} ui={ui} />
      ) : tool.category === 'time-utilities' ? (
        <QrLifeToolWidget key={tool.slug} slug={tool.slug} ui={ui} locale={locale} />
      ) : (
        <CommonWidgetRouter slug={tool.slug} />
      )}

      {(stage4Loc?.privacyNote || tool.privacyNote || isPhase3) && (
        <p className="flex items-start gap-2 rounded-xl border border-[#CBE9DC] bg-[#EAF6F1] p-4 text-xs leading-relaxed text-[#247A59]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{stage4Loc?.privacyNote ?? tool.privacyNote ?? ui.privacyNote}</span>
        </p>
      )}

      {enrich && (
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <h2 className="text-base font-bold text-[#1E334A]">When to use this tool</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">{enrich.whenToUse}</p>

          <div className="mt-5 rounded-xl border border-[#D5E4F7] bg-[#F8FBFF] p-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#2B63B8]">
              {enrich.example.label ?? 'Worked example'}
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-semibold text-[#64748B]">Input</p>
                <p className="mt-0.5 break-words font-mono-num text-xs font-medium text-[#1E293B] sm:text-sm">
                  {enrich.example.input}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#64748B]">Output</p>
                <p className="mt-0.5 break-words font-mono-num text-xs font-semibold text-[#1E334A] sm:text-sm">
                  {enrich.example.output}
                </p>
              </div>
            </div>
            {enrich.example.note && (
              <p className="mt-2.5 text-xs leading-relaxed text-[#64748B]">{enrich.example.note}</p>
            )}
          </div>
        </section>
      )}

      {(stage4Loc?.howToSteps ?? tool.howToSteps ?? []).length > 0 && (
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">{ui.howToTitle}</h2>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[#475569]">
            {(stage4Loc?.howToSteps ?? tool.howToSteps ?? []).map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>
      )}

      {enrich && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h2 className="text-sm font-bold text-[#1E334A]">Options, limits &amp; result guide</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#475569] sm:text-sm">
              <strong className="text-[#1E334A]">Inputs &amp; options:</strong> {enrich.inputOptions}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
              <strong className="text-[#1E334A]">Reading results:</strong> {enrich.resultGuide}
            </p>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h2 className="text-sm font-bold text-[#1E334A]">Common mistakes to avoid</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#475569] sm:text-sm">
              {enrich.commonMistakes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>
      )}

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="text-sm font-bold text-[#1E334A]">{stage4Ui.methodNotesTitle}</h2>
        <p className="mt-2 font-mono-num text-xs leading-relaxed text-[#334155] sm:text-sm">
          {stage4Loc?.methodNote ?? tool.formulaSummary}
        </p>
      </section>

      {enrich?.comparison && enrich.comparison.length > 0 && (
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">How this differs from similar tools</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {enrich.comparison.map((comp) => (
              <a
                key={comp.slug}
                href={`/global/${comp.slug}/`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/global/${comp.slug}/`);
                }}
                className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition-colors hover:border-[#2B63B8] hover:bg-[#F8FBFF]"
              >
                <span className="inline-flex items-center justify-between gap-2 text-xs font-bold text-[#1E334A] sm:text-sm">
                  <span>{comp.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#2B63B8]" aria-hidden="true" />
                </span>
                <span className="mt-1 text-xs leading-relaxed text-[#475569]">{comp.reason}</span>
              </a>
            ))}
          </div>
        </section>
      )}

      {(stage4Loc?.faqs ?? tool.faqs).length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#1E334A]">{ui.faqTitle}</h2>
          <div className="divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white">
            {(stage4Loc?.faqs ?? tool.faqs).map((faq) => (
              <div key={faq.question} className="p-5">
                <h3 className="text-sm font-bold text-[#1E334A]">{faq.question}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#1E334A]">{ui.relatedTitle}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((rel) => {
              const relLoc = getLocalizedSharedTool(rel, locale);
              return (
              <a
                key={rel.id}
                href={rel.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(rel.path);
                }}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 hover:border-[#CBD5E1]"
              >
                <div>
                  <h3 className="text-sm font-bold text-[#1E334A]">{relLoc.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#64748B]">{relLoc.shortDesc}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8]">
                  {ui.openTool} <ArrowRight className="h-3 w-3" />
                </span>
              </a>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
