import {useEffect, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {GLOBAL_COUNTRIES} from '../config/globalCountries';
import {
  getGlobalToolsByCountry,
  type GlobalToolDefinition,
} from '../config/globalToolsCatalog';
import {GLOBAL_TRANSLATIONS} from '../config/globalTranslations';
import {
  calculateDeSalaryComparison,
  calculateJpMortgage,
  calculateTaxInclusiveExclusive,
  calculateUkMortgage,
  calculateUsMortgage,
  calculateUsTip,
} from '../utils/globalCalculations';
import {
  formatCountryCurrency,
  formatCountryNumber,
  formatCountryPercent,
} from '../utils/globalFormat';
import {
  POLICY_META_MAP,
  PolicyToolWidget,
  type PolicyWidgetKind,
} from './PolicyToolWidgets';

interface GlobalToolPageProps {
  tool: GlobalToolDefinition;
  onNavigate: (path: string) => void;
}

function parseNonNeg(raw: string): number {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) return 0;
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : NaN;
}

function CopyPrintBar({
  summaryText,
  onReset,
  labels,
}: {
  summaryText: string;
  onReset: () => void;
  labels: {copyResult: string; copied: string; printPdf: string; reset: string};
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="mt-5 flex flex-wrap gap-2 print:hidden">
      <button
        type="button"
        onClick={() => void handleCopy()}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#2B63B8] bg-[#2B63B8] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E4F96]"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{copied ? labels.copied : labels.copyResult}</span>
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC]"
      >
        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{labels.printPdf}</span>
      </button>
      <button
        type="button"
        onClick={onReset}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F8FAFC]"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{labels.reset}</span>
      </button>
    </div>
  );
}

function ResultRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex items-baseline justify-between gap-4 py-2.5 ${
        highlight
          ? 'border-t border-[#D5E4F7] pt-3 mt-1 text-[#1E334A]'
          : 'border-b border-[#F1F5F9] text-[#334155]'
      }`}
    >
      <span className={highlight ? 'text-sm font-bold' : 'text-sm font-medium text-[#475569]'}>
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

const INPUT_CLASS =
  'mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1E293B] tabular-nums focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';

function TaxCalculatorWidget({tool}: {tool: GlobalToolDefinition}) {
  const dict = GLOBAL_TRANSLATIONS[tool.country];
  const presets =
    tool.country === 'uk'
      ? [20, 5, 0]
      : tool.country === 'de'
        ? [19, 7]
        : tool.country === 'jp'
          ? [10, 8]
          : [8.25, 6, 7, 10];
  const defaultRate =
    tool.country === 'uk' ? '20' : tool.country === 'de' ? '19' : tool.country === 'jp' ? '10' : '8.25';
  const defaultAmount = tool.country === 'jp' ? '10000' : '100';
  const decimals = tool.country === 'jp' ? 0 : 2;

  const [amountRaw, setAmountRaw] = useState(defaultAmount);
  const [rateRaw, setRateRaw] = useState(defaultRate);
  const [mode, setMode] = useState<'add' | 'remove'>('add');
  const [rounding, setRounding] = useState<'round' | 'floor'>(
    tool.country === 'jp' ? 'floor' : 'round'
  );

  const amount = parseNonNeg(amountRaw);
  const rate = parseNonNeg(rateRaw);
  const valid = Number.isFinite(amount) && Number.isFinite(rate);

  const copyText =
    tool.country === 'de'
      ? {
          amount: mode === 'add' ? 'Nettobetrag (€)' : 'Bruttobetrag (€)',
          rate: 'Mehrwertsteuersatz (%)',
          add: 'Netto → Brutto (+ MwSt.)',
          remove: 'Brutto → Netto (MwSt. enthalten)',
          net: 'Nettobetrag',
          tax: 'Mehrwertsteuer (MwSt.)',
          gross: 'Bruttobetrag',
          rounding: 'Rundung',
          round: 'Kaufmännisch runden',
          floor: 'Abrunden',
        }
      : tool.country === 'jp'
        ? {
            amount: mode === 'add' ? '税抜金額 (¥)' : '税込金額 (¥)',
            rate: '消費税率 (%)',
            add: '税抜 → 税込（外税計算）',
            remove: '税込 → 税抜（内税計算）',
            net: '税抜金額',
            tax: '消費税額',
            gross: '税込金額',
            rounding: '端数処理',
            round: '四捨五入',
            floor: '切捨て',
          }
        : tool.country === 'uk'
          ? {
              amount: mode === 'add' ? 'Net amount (£)' : 'Gross amount (£)',
              rate: 'VAT rate (%)',
              add: 'Add VAT (net to gross)',
              remove: 'Remove VAT (gross to net)',
              net: 'Net amount (excl. VAT)',
              tax: 'VAT amount',
              gross: 'Gross amount (incl. VAT)',
              rounding: 'Rounding',
              round: 'Round half up',
              floor: 'Round down',
            }
          : {
              amount: mode === 'add' ? 'Pre-tax price ($)' : 'Total receipt ($)',
              rate: 'Combined state + local rate (%)',
              add: 'Add sales tax',
              remove: 'Remove sales tax (total to pre-tax)',
              net: 'Pre-tax subtotal',
              tax: 'Sales tax',
              gross: 'Total with tax',
              rounding: 'Rounding',
              round: 'Standard round',
              floor: 'Round down',
            };

  const result = valid
    ? calculateTaxInclusiveExclusive(amount, rate, mode, rounding, decimals)
    : null;

  const summary = result
    ? `${tool.name} (${tool.country.toUpperCase()})\n${copyText.net}: ${formatCountryCurrency(result.netAmount, tool.country)}\n${copyText.tax} (${formatCountryPercent(result.ratePercent, tool.country)}): ${formatCountryCurrency(result.taxAmount, tool.country)}\n${copyText.gross}: ${formatCountryCurrency(result.grossAmount, tool.country)}`
    : '';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 lg:col-span-6">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode('add')}
            className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
              mode === 'add'
                ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'
            }`}
          >
            {copyText.add}
          </button>
          <button
            type="button"
            onClick={() => setMode('remove')}
            className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
              mode === 'remove'
                ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'
            }`}
          >
            {copyText.remove}
          </button>
        </div>

        <div>
          <label htmlFor="tax-amount" className="block text-sm font-semibold text-[#1E334A]">
            {copyText.amount}
          </label>
          <input
            id="tax-amount"
            type="number"
            inputMode="decimal"
            min="0"
            step={tool.country === 'jp' ? '1' : '0.01'}
            value={amountRaw}
            onChange={(e) => setAmountRaw(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="tax-rate" className="block text-sm font-semibold text-[#1E334A]">
            {copyText.rate}
          </label>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setRateRaw(String(p))}
                className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-semibold ${
                  Number(rateRaw) === p
                    ? 'border-[#1D6A96] bg-[#ECF6FC] text-[#1D6A96]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-white'
                }`}
              >
                {formatCountryPercent(p, tool.country)}
              </button>
            ))}
          </div>
          <input
            id="tax-rate"
            type="number"
            inputMode="decimal"
            min="0"
            max="100"
            step="0.01"
            value={rateRaw}
            onChange={(e) => setRateRaw(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        {tool.country === 'jp' && (
          <div>
            <span className="block text-sm font-semibold text-[#1E334A]">{copyText.rounding}</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRounding('floor')}
                className={`min-h-[38px] rounded-lg border text-xs font-semibold ${
                  rounding === 'floor'
                    ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]'
                    : 'border-[#E2E8F0] text-[#475569]'
                }`}
              >
                {copyText.floor}
              </button>
              <button
                type="button"
                onClick={() => setRounding('round')}
                className={`min-h-[38px] rounded-lg border text-xs font-semibold ${
                  rounding === 'round'
                    ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]'
                    : 'border-[#E2E8F0] text-[#475569]'
                }`}
              >
                {copyText.round}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 sm:p-6 lg:col-span-6">
        <h2 className="text-base font-bold text-[#1E334A]">{dict.toolPage.resultHeading}</h2>
        {result ? (
          <div className="mt-3">
            <ResultRow label={copyText.net} value={formatCountryCurrency(result.netAmount, tool.country)} />
            <ResultRow
              label={`${copyText.tax} (${formatCountryPercent(result.ratePercent, tool.country)})`}
              value={formatCountryCurrency(result.taxAmount, tool.country)}
            />
            <ResultRow
              label={copyText.gross}
              value={formatCountryCurrency(result.grossAmount, tool.country)}
              highlight
            />
            <CopyPrintBar
              summaryText={summary}
              onReset={() => {
                setAmountRaw(defaultAmount);
                setRateRaw(defaultRate);
                setMode('add');
                setRounding(tool.country === 'jp' ? 'floor' : 'round');
              }}
              labels={dict.toolPage}
            />
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#B64758]">{dict.toolPage.invalidInput}</p>
        )}
      </div>
    </div>
  );
}

function UsMortgageWidget({tool}: {tool: GlobalToolDefinition}) {
  const dict = GLOBAL_TRANSLATIONS.us;
  const [price, setPrice] = useState('450000');
  const [down, setDown] = useState('90000');
  const [rate, setRate] = useState('6.5');
  const [years, setYears] = useState('30');
  const [propTax, setPropTax] = useState('4800');
  const [insurance, setInsurance] = useState('1600');
  const [hoa, setHoa] = useState('0');

  const p = parseNonNeg(price);
  const d = parseNonNeg(down);
  const r = parseNonNeg(rate);
  const y = parseNonNeg(years);
  const t = parseNonNeg(propTax);
  const ins = parseNonNeg(insurance);
  const h = parseNonNeg(hoa);
  const valid = [p, d, r, y, t, ins, h].every(Number.isFinite) && y >= 1;

  const res = valid
    ? calculateUsMortgage({
        homePrice: p,
        downPayment: d,
        annualInterestRatePercent: r,
        loanTermYears: y,
        annualPropertyTax: t,
        annualHomeInsurance: ins,
        monthlyHoa: h,
      })
    : null;

  const summary = res
    ? `${tool.name}\nTotal monthly payment: ${formatCountryCurrency(res.totalMonthlyPayment, 'us')}\nPrincipal & Interest: ${formatCountryCurrency(res.monthlyPrincipalAndInterest, 'us')}\nLoan amount: ${formatCountryCurrency(res.loanAmount, 'us')}\nTotal interest: ${formatCountryCurrency(res.totalInterestPaid, 'us')}`
    : '';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:grid-cols-2 sm:p-6 lg:col-span-6">
        <div className="sm:col-span-2">
          <label htmlFor="us-price" className="block text-sm font-semibold text-[#1E334A]">Home price ($)</label>
          <input id="us-price" type="number" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="us-down" className="block text-sm font-semibold text-[#1E334A]">Down payment ($)</label>
          <input id="us-down" type="number" inputMode="decimal" value={down} onChange={(e) => setDown(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="us-rate" className="block text-sm font-semibold text-[#1E334A]">Interest rate (%/yr)</label>
          <input id="us-rate" type="number" inputMode="decimal" step="0.05" value={rate} onChange={(e) => setRate(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="us-term" className="block text-sm font-semibold text-[#1E334A]">Loan term (years)</label>
          <input id="us-term" type="number" inputMode="numeric" min="1" max="50" value={years} onChange={(e) => setYears(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="us-tax" className="block text-sm font-semibold text-[#1E334A]">Property tax ($/yr)</label>
          <input id="us-tax" type="number" inputMode="decimal" value={propTax} onChange={(e) => setPropTax(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="us-ins" className="block text-sm font-semibold text-[#1E334A]">Home insurance ($/yr)</label>
          <input id="us-ins" type="number" inputMode="decimal" value={insurance} onChange={(e) => setInsurance(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="us-hoa" className="block text-sm font-semibold text-[#1E334A]">HOA fee ($/mo)</label>
          <input id="us-hoa" type="number" inputMode="decimal" value={hoa} onChange={(e) => setHoa(e.target.value)} className={INPUT_CLASS} />
        </div>
      </div>

      <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 sm:p-6 lg:col-span-6">
        <h2 className="text-base font-bold text-[#1E334A]">{dict.toolPage.resultHeading}</h2>
        {res ? (
          <div className="mt-3">
            <ResultRow label="Principal & interest / mo" value={formatCountryCurrency(res.monthlyPrincipalAndInterest, 'us')} />
            <ResultRow label="Property tax / mo" value={formatCountryCurrency(res.monthlyPropertyTax, 'us')} />
            <ResultRow label="Home insurance / mo" value={formatCountryCurrency(res.monthlyInsurance, 'us')} />
            <ResultRow label="HOA / mo" value={formatCountryCurrency(res.monthlyHoa, 'us')} />
            <ResultRow label="Estimated total / mo" value={formatCountryCurrency(res.totalMonthlyPayment, 'us')} highlight />
            <ResultRow label={`Loan amount (${formatCountryPercent(res.downPaymentPercent, 'us', 1)} down)`} value={formatCountryCurrency(res.loanAmount, 'us')} />
            <ResultRow label="Total interest paid" value={formatCountryCurrency(res.totalInterestPaid, 'us')} />
            <CopyPrintBar
              summaryText={summary}
              onReset={() => {
                setPrice('450000');
                setDown('90000');
                setRate('6.5');
                setYears('30');
                setPropTax('4800');
                setInsurance('1600');
                setHoa('0');
              }}
              labels={dict.toolPage}
            />
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#B64758]">{dict.toolPage.invalidInput}</p>
        )}
      </div>
    </div>
  );
}

function UsTipWidget({tool}: {tool: GlobalToolDefinition}) {
  const dict = GLOBAL_TRANSLATIONS.us;
  const [bill, setBill] = useState('84.50');
  const [tax, setTax] = useState('6.50');
  const [tipPct, setTipPct] = useState('18');
  const [preTaxOnly, setPreTaxOnly] = useState(true);
  const [people, setPeople] = useState('2');

  const b = parseNonNeg(bill);
  const t = parseNonNeg(tax);
  const pct = parseNonNeg(tipPct);
  const ppl = parseNonNeg(people);
  const valid = [b, t, pct, ppl].every(Number.isFinite) && ppl >= 1;

  const res = valid
    ? calculateUsTip({
        billAmount: b,
        taxAmount: t,
        tipPercent: pct,
        tipOnPreTaxOnly: preTaxOnly,
        peopleCount: ppl,
      })
    : null;

  const summary = res
    ? `${tool.name}\nTip (${formatCountryPercent(res.tipPercent, 'us')}): ${formatCountryCurrency(res.tipAmount, 'us')}\nTotal: ${formatCountryCurrency(res.totalBill, 'us')}\nPer person (${res.peopleCount}): ${formatCountryCurrency(res.perPersonTotal, 'us')}`
    : '';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 lg:col-span-6">
        <div>
          <label htmlFor="us-tip-bill" className="block text-sm font-semibold text-[#1E334A]">Total bill before tip ($)</label>
          <input id="us-tip-bill" type="number" inputMode="decimal" step="0.01" value={bill} onChange={(e) => setBill(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="us-tip-tax" className="block text-sm font-semibold text-[#1E334A]">Sales tax included in bill ($, optional)</label>
          <input id="us-tip-tax" type="number" inputMode="decimal" step="0.01" value={tax} onChange={(e) => setTax(e.target.value)} className={INPUT_CLASS} />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#334155]">
          <input
            type="checkbox"
            checked={preTaxOnly}
            onChange={(e) => setPreTaxOnly(e.target.checked)}
            className="h-4 w-4 rounded border-[#CBD5E1] accent-[#2B63B8]"
          />
          <span>Calculate tip on pre-tax subtotal only</span>
        </label>
        <div>
          <span className="block text-sm font-semibold text-[#1E334A]">Tip percentage (%)</span>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {[15, 18, 20, 22, 25].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setTipPct(String(p))}
                className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-semibold ${
                  Number(tipPct) === p
                    ? 'border-[#247A59] bg-[#EAF6F1] text-[#247A59]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]'
                }`}
              >
                {p}%
              </button>
            ))}
          </div>
          <input type="number" inputMode="decimal" min="0" max="100" value={tipPct} onChange={(e) => setTipPct(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="us-tip-people" className="block text-sm font-semibold text-[#1E334A]">Split between (people)</label>
          <input id="us-tip-people" type="number" inputMode="numeric" min="1" max="100" value={people} onChange={(e) => setPeople(e.target.value)} className={INPUT_CLASS} />
        </div>
      </div>

      <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 sm:p-6 lg:col-span-6">
        <h2 className="text-base font-bold text-[#1E334A]">{dict.toolPage.resultHeading}</h2>
        {res ? (
          <div className="mt-3">
            <ResultRow label="Bill before tip" value={formatCountryCurrency(res.billBeforeTip, 'us')} />
            <ResultRow label={`Tip (${formatCountryPercent(res.tipPercent, 'us')})`} value={formatCountryCurrency(res.tipAmount, 'us')} />
            <ResultRow label="Grand total" value={formatCountryCurrency(res.totalBill, 'us')} highlight />
            <ResultRow label={`Tip per person (${res.peopleCount})`} value={formatCountryCurrency(res.perPersonTip, 'us')} />
            <ResultRow label={`Total per person (${res.peopleCount})`} value={formatCountryCurrency(res.perPersonTotal, 'us')} />
            <CopyPrintBar
              summaryText={summary}
              onReset={() => {
                setBill('84.50');
                setTax('6.50');
                setTipPct('18');
                setPreTaxOnly(true);
                setPeople('2');
              }}
              labels={dict.toolPage}
            />
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#B64758]">{dict.toolPage.invalidInput}</p>
        )}
      </div>
    </div>
  );
}

function UkMortgageWidget({tool}: {tool: GlobalToolDefinition}) {
  const dict = GLOBAL_TRANSLATIONS.uk;
  const [price, setPrice] = useState('350000');
  const [deposit, setDeposit] = useState('52500');
  const [rate, setRate] = useState('4.75');
  const [years, setYears] = useState('25');
  const [type, setType] = useState<'repayment' | 'interest-only'>('repayment');

  const p = parseNonNeg(price);
  const d = parseNonNeg(deposit);
  const r = parseNonNeg(rate);
  const y = parseNonNeg(years);
  const valid = [p, d, r, y].every(Number.isFinite) && y >= 1;

  const res = valid
    ? calculateUkMortgage({
        propertyPrice: p,
        deposit: d,
        annualInterestRatePercent: r,
        termYears: y,
        repaymentType: type,
      })
    : null;

  const summary = res
    ? `${tool.name}\nMonthly payment: ${formatCountryCurrency(res.monthlyPayment, 'uk')}\nLoan amount: ${formatCountryCurrency(res.loanAmount, 'uk')} (LTV ${formatCountryPercent(res.ltvPercent, 'uk', 1)})\nTotal interest: ${formatCountryCurrency(res.totalInterest, 'uk')}`
    : '';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 lg:col-span-6">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setType('repayment')}
            className={`min-h-[42px] rounded-lg border text-xs font-semibold ${
              type === 'repayment'
                ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]'
                : 'border-[#E2E8F0] text-[#475569]'
            }`}
          >
            Repayment
          </button>
          <button
            type="button"
            onClick={() => setType('interest-only')}
            className={`min-h-[42px] rounded-lg border text-xs font-semibold ${
              type === 'interest-only'
                ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]'
                : 'border-[#E2E8F0] text-[#475569]'
            }`}
          >
            Interest-only
          </button>
        </div>
        <div>
          <label htmlFor="uk-price" className="block text-sm font-semibold text-[#1E334A]">Property price (£)</label>
          <input id="uk-price" type="number" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="uk-deposit" className="block text-sm font-semibold text-[#1E334A]">Deposit (£)</label>
          <input id="uk-deposit" type="number" inputMode="decimal" value={deposit} onChange={(e) => setDeposit(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="uk-rate" className="block text-sm font-semibold text-[#1E334A]">Interest rate (%)</label>
            <input id="uk-rate" type="number" inputMode="decimal" step="0.05" value={rate} onChange={(e) => setRate(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="uk-term" className="block text-sm font-semibold text-[#1E334A]">Term (years)</label>
            <input id="uk-term" type="number" inputMode="numeric" min="1" max="45" value={years} onChange={(e) => setYears(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 sm:p-6 lg:col-span-6">
        <h2 className="text-base font-bold text-[#1E334A]">{dict.toolPage.resultHeading}</h2>
        {res ? (
          <div className="mt-3">
            <ResultRow label="Monthly payment" value={formatCountryCurrency(res.monthlyPayment, 'uk')} highlight />
            <ResultRow label="Mortgage amount" value={formatCountryCurrency(res.loanAmount, 'uk')} />
            <ResultRow label="Loan-to-Value (LTV)" value={formatCountryPercent(res.ltvPercent, 'uk', 1)} />
            <ResultRow label="Total interest" value={formatCountryCurrency(res.totalInterest, 'uk')} />
            <ResultRow label="Total repaid over term" value={formatCountryCurrency(res.totalRepayment, 'uk')} />
            <CopyPrintBar
              summaryText={summary}
              onReset={() => {
                setPrice('350000');
                setDeposit('52500');
                setRate('4.75');
                setYears('25');
                setType('repayment');
              }}
              labels={dict.toolPage}
            />
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#B64758]">{dict.toolPage.invalidInput}</p>
        )}
      </div>
    </div>
  );
}

function DeSalaryComparisonWidget({tool}: {tool: GlobalToolDefinition}) {
  const dict = GLOBAL_TRANSLATIONS.de;
  const [curGross, setCurGross] = useState('4200');
  const [curMonths, setCurMonths] = useState('12');
  const [offGross, setOffGross] = useState('4800');
  const [offMonths, setOffMonths] = useState('13');
  const [hours, setHours] = useState('40');

  const cG = parseNonNeg(curGross);
  const cM = parseNonNeg(curMonths);
  const oG = parseNonNeg(offGross);
  const oM = parseNonNeg(offMonths);
  const h = parseNonNeg(hours);
  const valid = [cG, cM, oG, oM, h].every(Number.isFinite) && cM >= 1 && oM >= 1 && h >= 1;

  const res = valid
    ? calculateDeSalaryComparison({
        currentGrossMonthly: cG,
        currentPaymentsPerYear: cM,
        offerGrossMonthly: oG,
        offerPaymentsPerYear: oM,
        weeklyHours: h,
      })
    : null;

  const summary = res
    ? `${tool.name}\nAktuell (Jahr, Brutto): ${formatCountryCurrency(res.currentAnnualGross, 'de')}\nAngebot (Jahr, Brutto): ${formatCountryCurrency(res.offerAnnualGross, 'de')}\nDifferenz / Jahr: ${formatCountryCurrency(res.annualDiff, 'de')} (${formatCountryPercent(res.percentChange, 'de', 1)})`
    : '';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:grid-cols-2 sm:p-6 lg:col-span-6">
        <div>
          <label htmlFor="de-cur-gross" className="block text-sm font-semibold text-[#1E334A]">Aktuelles Monatsbrutto (€)</label>
          <input id="de-cur-gross" type="number" inputMode="decimal" value={curGross} onChange={(e) => setCurGross(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="de-cur-months" className="block text-sm font-semibold text-[#1E334A]">Gehälter / Jahr</label>
          <input id="de-cur-months" type="number" inputMode="decimal" min="1" max="16" step="0.5" value={curMonths} onChange={(e) => setCurMonths(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="de-off-gross" className="block text-sm font-semibold text-[#1E334A]">Neues Monatsbrutto (€)</label>
          <input id="de-off-gross" type="number" inputMode="decimal" value={offGross} onChange={(e) => setOffGross(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div>
          <label htmlFor="de-off-months" className="block text-sm font-semibold text-[#1E334A]">Gehälter / Jahr (Angebot)</label>
          <input id="de-off-months" type="number" inputMode="decimal" min="1" max="16" step="0.5" value={offMonths} onChange={(e) => setOffMonths(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="de-hours" className="block text-sm font-semibold text-[#1E334A]">Wochenarbeitszeit (Stunden)</label>
          <input id="de-hours" type="number" inputMode="decimal" min="1" max="80" value={hours} onChange={(e) => setHours(e.target.value)} className={INPUT_CLASS} />
        </div>
      </div>

      <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 sm:p-6 lg:col-span-6">
        <h2 className="text-base font-bold text-[#1E334A]">{dict.toolPage.resultHeading}</h2>
        {res ? (
          <div className="mt-3">
            <ResultRow label="Aktuelles Jahresbrutto" value={formatCountryCurrency(res.currentAnnualGross, 'de')} />
            <ResultRow label="Neues Jahresbrutto" value={formatCountryCurrency(res.offerAnnualGross, 'de')} />
            <ResultRow label="Differenz pro Jahr (Brutto)" value={formatCountryCurrency(res.annualDiff, 'de')} highlight />
            <ResultRow label="Prozentuale Veränderung" value={`${res.percentChange >= 0 ? '+' : ''}${formatCountryNumber(res.percentChange, 'de', 1)} %`} />
            <ResultRow label="Differenz pro Monat (Ø)" value={formatCountryCurrency(res.monthlyDiff, 'de')} />
            <ResultRow label="Stundenlohn aktuell / neu" value={`${formatCountryCurrency(res.currentHourlyGross, 'de')} / ${formatCountryCurrency(res.offerHourlyGross, 'de')}`} />
            <CopyPrintBar
              summaryText={summary}
              onReset={() => {
                setCurGross('4200');
                setCurMonths('12');
                setOffGross('4800');
                setOffMonths('13');
                setHours('40');
              }}
              labels={dict.toolPage}
            />
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#B64758]">{dict.toolPage.invalidInput}</p>
        )}
      </div>
    </div>
  );
}

function JpMortgageWidget({tool}: {tool: GlobalToolDefinition}) {
  const dict = GLOBAL_TRANSLATIONS.jp;
  const [loanManYen, setLoanManYen] = useState('3500');
  const [rate, setRate] = useState('1.5');
  const [years, setYears] = useState('35');
  const [method, setMethod] = useState<'equal-payment' | 'equal-principal'>('equal-payment');

  const loan = parseNonNeg(loanManYen) * 10000;
  const r = parseNonNeg(rate);
  const y = parseNonNeg(years);
  const valid = [loan, r, y].every(Number.isFinite) && y >= 1;

  const res = valid
    ? calculateJpMortgage({
        loanAmountYen: loan,
        annualInterestRatePercent: r,
        termYears: y,
        method,
      })
    : null;

  const summary = res
    ? `${tool.name}\n借入額: ${formatCountryCurrency(res.loanAmountYen, 'jp')}\n初回返済額: ${formatCountryCurrency(res.firstMonthPaymentYen, 'jp')}\n総利息: ${formatCountryCurrency(res.totalInterestYen, 'jp')}\n総返済額: ${formatCountryCurrency(res.totalRepaymentYen, 'jp')}`
    : '';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 lg:col-span-6">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMethod('equal-payment')}
            className={`min-h-[42px] rounded-lg border text-xs font-semibold ${
              method === 'equal-payment'
                ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]'
                : 'border-[#E2E8F0] text-[#475569]'
            }`}
          >
            元利均等返済
          </button>
          <button
            type="button"
            onClick={() => setMethod('equal-principal')}
            className={`min-h-[42px] rounded-lg border text-xs font-semibold ${
              method === 'equal-principal'
                ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]'
                : 'border-[#E2E8F0] text-[#475569]'
            }`}
          >
            元金均等返済
          </button>
        </div>
        <div>
          <label htmlFor="jp-loan" className="block text-sm font-semibold text-[#1E334A]">借入金額（万円）</label>
          <input id="jp-loan" type="number" inputMode="decimal" value={loanManYen} onChange={(e) => setLoanManYen(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="jp-rate" className="block text-sm font-semibold text-[#1E334A]">年利（%）</label>
            <input id="jp-rate" type="number" inputMode="decimal" step="0.05" value={rate} onChange={(e) => setRate(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label htmlFor="jp-years" className="block text-sm font-semibold text-[#1E334A]">返済期間（年）</label>
            <input id="jp-years" type="number" inputMode="numeric" min="1" max="50" value={years} onChange={(e) => setYears(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 sm:p-6 lg:col-span-6">
        <h2 className="text-base font-bold text-[#1E334A]">{dict.toolPage.resultHeading}</h2>
        {res ? (
          <div className="mt-3">
            <ResultRow
              label={method === 'equal-payment' ? '毎月返済額' : '初月の返済額'}
              value={formatCountryCurrency(res.firstMonthPaymentYen, 'jp')}
              highlight
            />
            {method === 'equal-principal' && (
              <ResultRow label="最終月の返済額" value={formatCountryCurrency(res.lastMonthPaymentYen, 'jp')} />
            )}
            <ResultRow label="借入元金" value={formatCountryCurrency(res.loanAmountYen, 'jp')} />
            <ResultRow label="総利息額" value={formatCountryCurrency(res.totalInterestYen, 'jp')} />
            <ResultRow label="総返済額" value={formatCountryCurrency(res.totalRepaymentYen, 'jp')} />
            <CopyPrintBar
              summaryText={summary}
              onReset={() => {
                setLoanManYen('3500');
                setRate('1.5');
                setYears('35');
                setMethod('equal-payment');
              }}
              labels={dict.toolPage}
            />
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#B64758]">{dict.toolPage.invalidInput}</p>
        )}
      </div>
    </div>
  );
}

export function GlobalToolPage({tool, onNavigate}: GlobalToolPageProps) {
  const countryCfg = GLOBAL_COUNTRIES[tool.country];
  const dict = GLOBAL_TRANSLATIONS[tool.country];
  const relatedTools = getGlobalToolsByCountry(tool.country).filter((t) => t.id !== tool.id);

  // Record recent regional tool visit in localStorage (client-only)
  useEffect(() => {
    try {
      const key = `infokit_global_recent_${tool.country}_v1`;
      const raw = window.localStorage.getItem(key);
      const prev = raw ? (JSON.parse(raw) as string[]) : [];
      const next = [tool.id, ...prev.filter((id) => id !== tool.id)].slice(0, 5);
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, [tool.country, tool.id]);

  const renderCalculator = () => {
    switch (tool.kind) {
      case 'us-sales-tax':
      case 'uk-vat':
      case 'de-vat':
      case 'jp-consumption-tax':
        return <TaxCalculatorWidget tool={tool} />;
      case 'us-mortgage':
        return <UsMortgageWidget tool={tool} />;
      case 'us-tip':
        return <UsTipWidget tool={tool} />;
      case 'uk-mortgage':
        return <UkMortgageWidget tool={tool} />;
      case 'de-salary-comparison':
        return <DeSalaryComparisonWidget tool={tool} />;
      case 'jp-mortgage':
        return <JpMortgageWidget tool={tool} />;
      case 'coming-soon':
        return (
          <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-6 sm:p-8">
            <p className="text-xs font-semibold text-[#64748B]">{dict.sections.comingSoonBadge}</p>
            <h2 className="mt-2 text-lg font-bold text-[#1E334A]">
              {dict.toolPage.comingSoonTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#475569]">
              {dict.toolPage.comingSoonBody}
            </p>
            {tool.plannedInputs && tool.plannedInputs.length > 0 && (
              <div className="mt-5">
                <h3 className="text-sm font-bold text-[#1E334A]">
                  {dict.toolPage.comingSoonInputsTitle}
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#475569]">
                  {tool.plannedInputs.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      default:
        return (
          <PolicyToolWidget
            kind={tool.kind as PolicyWidgetKind}
            country={tool.country}
            toolName={tool.name}
            labels={dict.toolPage}
          />
        );
    }
  };

  return (
    <article className="space-y-8">
      <div>
        <a
          href={countryCfg.homePath}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(countryCfg.homePath);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#1E334A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{dict.toolPage.backToHome}</span>
        </a>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#64748B]">
          <span>
            {countryCfg.flag} {countryCfg.nativeName}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {dict.toolPage.referenceYearLabel}: {tool.referenceYear}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {dict.toolPage.currencyLabel}: {countryCfg.currency.code} ({countryCfg.currency.symbol})
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Reference date: {POLICY_META_MAP[tool.country].lastVerifiedDate}
          </span>
        </div>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#1E334A] sm:text-3xl">
          {tool.name}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569] sm:text-base">
          {tool.shortDesc}
        </p>
      </div>

      {renderCalculator()}

      {/* Formula & Scope */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {tool.formulaSummary && (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h2 className="text-sm font-bold text-[#1E334A]">{dict.toolPage.formulaTitle}</h2>
            <p className="mt-2 font-mono-num text-xs leading-relaxed text-[#334155] sm:text-sm">
              {tool.formulaSummary}
            </p>
          </div>
        )}
        <div
          className={`rounded-xl border border-[#E2E8F0] bg-white p-5 ${
            tool.formulaSummary ? '' : 'md:col-span-2'
          }`}
        >
          <h2 className="text-sm font-bold text-[#1E334A]">{dict.toolPage.scopeTitle}</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#475569] sm:text-sm">
            {tool.scopeNote}
          </p>
        </div>
      </section>

      {/* Disclaimer */}
      <p className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs leading-relaxed text-[#64748B]">
        {dict.toolPage.disclaimerNote}
      </p>

      {/* FAQs */}
      {tool.faqs.length > 0 && (
        <section aria-labelledby="global-tool-faq" className="space-y-3">
          <h2 id="global-tool-faq" className="text-lg font-bold text-[#1E334A]">
            {dict.toolPage.faqTitle}
          </h2>
          <div className="divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white">
            {tool.faqs.map((faq) => (
              <div key={faq.question} className="p-5">
                <h3 className="text-sm font-bold text-[#1E334A]">{faq.question}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Official Links */}
      {tool.officialLinks.length > 0 && (
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">
            {dict.toolPage.officialLinksTitle}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {tool.officialLinks.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#334155] hover:border-[#CBD5E1] hover:text-[#1E334A]"
              >
                <span>{link.label}</span>
                <ExternalLink className="h-3 w-3 text-[#64748B]" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Related Regional Tools */}
      {relatedTools.length > 0 && (
        <section aria-labelledby="global-related-tools" className="space-y-3 print:hidden">
          <h2 id="global-related-tools" className="text-base font-bold text-[#1E334A]">
            {dict.toolPage.relatedToolsTitle}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {relatedTools.map((rel) =>
              rel.status === 'available' ? (
                <a
                  key={rel.id}
                  href={rel.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(rel.path);
                  }}
                  className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#CBD5E1]"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-[#247A59]">
                      {dict.sections.availableBadge}
                    </span>
                    <h3 className="mt-1 text-sm font-bold text-[#1E334A]">{rel.name}</h3>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8]">
                    <span>{dict.sections.openCalculator}</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </a>
              ) : (
                <div
                  key={rel.id}
                  aria-disabled="true"
                  className="flex flex-col justify-between rounded-xl border border-dashed border-[#CBD5E1] bg-white/80 p-4"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-[#64748B]">
                      {dict.sections.comingSoonBadge}
                    </span>
                    <h3 className="mt-1 text-sm font-bold text-[#475569]">{rel.name}</h3>
                  </div>
                  <span className="mt-3 text-xs font-medium text-[#64748B]">
                    {dict.sections.comingSoonBadge}
                  </span>
                </div>
              )
            )}
          </div>
        </section>
      )}
    </article>
  );
}
