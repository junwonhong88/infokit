import {useState} from 'react';
import {Check, Copy, Printer, RotateCcw} from 'lucide-react';
import type {RegionalCountryCode} from '../config/globalCountries';
import {
  AU_POLICY,
  BR_POLICY_2026,
  CA_POLICY_2026,
  CN_POLICY_2026,
  DE_POLICY_2026,
  ES_POLICY_2026,
  FR_POLICY_2026,
  IN_POLICY_2026,
  UK_POLICY_2026_27,
  US_POLICY_2026,
  type AuFinancialYear,
  type UkTaxRegion,
  type UsFilingStatus,
} from '../data/policy/globalPolicyData';
import {calculateTaxInclusiveExclusive} from '../utils/globalCalculations';
import {formatCountryCurrency, formatCountryPercent} from '../utils/globalFormat';
import {
  calculateAuTaxAndTakeHome,
  calculateBrInss2026,
  calculateBrIrrfAndNet2026,
  calculateCaFederalTax2026,
  calculateCaRrsp2026,
  calculateCnIndividualIncomeTax,
  calculateDeIncomeTaxApprox,
  calculateDeSocialSecurity,
  calculateEsNomina2026,
  calculateFrIncomeTax2026,
  calculateGenericLoanEmi,
  calculateInEpf,
  calculateInIncomeTaxNewRegime,
  calculateJpIncomeTax2026,
  calculateJpResidentTax2026,
  calculateUkIncomeTax,
  calculateUkNationalInsurance,
  calculateUkSdlt,
  calculateUkTakeHome,
  calculateUs401k,
  calculateUsFederalTax,
  calculateUsPaycheck,
  calculateUsStateTax,
} from '../utils/policyEngines';

const INPUT_CLS =
  'mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1E293B] tabular-nums focus:border-[#2B63B8] focus:outline-none focus:ring-2 focus:ring-[#2B63B8]/15';

function pNum(raw: string): number {
  const c = raw.replace(/,/g, '').trim();
  if (!c) return 0;
  const n = Number(c);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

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

function ActionBar({
  text,
  onReset,
  labels,
}: {
  text: string;
  onReset: () => void;
  labels: {copyResult: string; copied: string; printPdf: string; reset: string};
}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-5 flex flex-wrap gap-2 print:hidden">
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
        <span>{copied ? labels.copied : labels.copyResult}</span>
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
      >
        <Printer className="h-3.5 w-3.5" />
        <span>{labels.printPdf}</span>
      </button>
      <button
        type="button"
        onClick={onReset}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>{labels.reset}</span>
      </button>
    </div>
  );
}

function Grid({children, result, title}: {children: React.ReactNode; result: React.ReactNode; title: string}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 lg:col-span-6">
        {children}
      </div>
      <div className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-5 sm:p-6 lg:col-span-6">
        <h2 className="text-base font-bold text-[#1E334A]">{title}</h2>
        <div className="mt-3">{result}</div>
      </div>
    </div>
  );
}

export type PolicyWidgetKind =
  | 'us-federal-tax'
  | 'us-state-tax'
  | 'us-paycheck'
  | 'us-property-tax'
  | 'us-401k'
  | 'uk-income-tax'
  | 'uk-ni'
  | 'uk-take-home'
  | 'uk-sdlt'
  | 'uk-pension'
  | 'de-social-security'
  | 'de-income-tax'
  | 'de-loan'
  | 'de-rent-cost'
  | 'jp-income-tax'
  | 'jp-resident-tax'
  | 'cn-iit'
  | 'cn-vat'
  | 'cn-mortgage'
  | 'fr-income-tax'
  | 'fr-tva'
  | 'fr-mortgage'
  | 'ca-federal-tax'
  | 'ca-gst-hst'
  | 'ca-rrsp'
  | 'ca-mortgage'
  | 'au-income-tax'
  | 'au-medicare'
  | 'au-super'
  | 'au-gst'
  | 'au-home-loan'
  | 'in-income-tax'
  | 'in-gst'
  | 'in-epf'
  | 'in-emi'
  | 'br-inss'
  | 'br-salario-liquido'
  | 'br-fgts'
  | 'br-financiamento'
  | 'es-nomina'
  | 'es-iva'
  | 'es-hipoteca';

interface PolicyWidgetProps {
  kind: PolicyWidgetKind;
  country: RegionalCountryCode;
  toolName: string;
  labels: {
    resultHeading: string;
    copyResult: string;
    copied: string;
    printPdf: string;
    reset: string;
    invalidInput: string;
  };
}

export function PolicyToolWidget({kind, country, toolName, labels}: PolicyWidgetProps) {
  const fmt = (v: number) => formatCountryCurrency(v, country);
  const pct = (v: number, d = 1) => formatCountryPercent(v, country, d);

  // Common simple state slots
  const [a, setA] = useState(() => {
    if (country === 'jp') return '5000000';
    if (country === 'cn') return '200000';
    if (country === 'in') return kind === 'in-epf' ? '40000' : kind === 'in-emi' ? '5000000' : kind === 'in-gst' ? '10000' : '1500000';
    if (country === 'br') return kind === 'br-financiamento' ? '300000' : '6000';
    if (country === 'de' && kind === 'de-social-security') return '4500';
    if (country === 'de' && kind === 'de-rent-cost') return '1100';
    if (kind === 'us-property-tax') return '450000';
    if (kind === 'uk-sdlt') return '425000';
    if (kind.endsWith('mortgage') || kind.endsWith('loan') || kind.endsWith('hipoteca')) return '350000';
    if (kind.endsWith('vat') || kind.endsWith('tva') || kind.endsWith('gst') || kind.endsWith('iva') || kind === 'ca-gst-hst') return '100';
    return '75000';
  });
  const [b, setB] = useState(() => {
    if (kind === 'us-property-tax') return '1.15';
    if (kind === 'us-401k') return '10';
    if (kind === 'uk-take-home' || kind === 'uk-pension') return '5';
    if (kind === 'de-social-security') return String(DE_POLICY_2026.rates.healthDefaultAdditionalTotal * 100);
    if (kind === 'de-rent-cost') return '280';
    if (kind === 'cn-iit') return '24000';
    if (kind === 'cn-vat') return '13';
    if (kind === 'fr-tva') return '20';
    if (kind === 'es-iva') return '21';
    if (kind === 'in-gst') return '18';
    if (kind === 'au-gst') return '10';
    if (kind === 'ca-rrsp') return '10000';
    if (kind === 'jp-income-tax' || kind === 'jp-resident-tax') return '750000';
    if (kind === 'br-salario-liquido') return '0';
    if (kind === 'fr-income-tax') return '1';
    if (kind.endsWith('mortgage') || kind.endsWith('loan') || kind.endsWith('hipoteca') || kind === 'in-emi' || kind === 'br-financiamento') return '5.5';
    return '0';
  });
  const [c, setC] = useState(() => {
    if (kind === 'us-401k') return '4';
    if (kind === 'de-rent-cost') return '3200';
    if (kind === 'cn-iit') return '12000';
    if (kind === 'ca-rrsp') return '12000';
    if (kind.endsWith('mortgage') || kind.endsWith('loan') || kind.endsWith('hipoteca') || kind === 'in-emi' || kind === 'br-financiamento') return '25';
    return '0';
  });
  const [d, setD] = useState(() => (kind === 'us-401k' ? '25' : kind === 'ca-rrsp' ? '30' : '7'));
  const [flag, setFlag] = useState(true);
  const [select1, setSelect1] = useState(() => {
    if (kind === 'us-federal-tax' || kind === 'us-paycheck') return 'single';
    if (kind === 'us-state-tax') return 'PA';
    if (kind === 'uk-income-tax' || kind === 'uk-take-home') return 'england_wales_ni';
    if (kind === 'uk-ni') return 'employee';
    if (kind === 'uk-sdlt') return 'standard';
    if (kind === 'au-income-tax') return '2026-27';
    if (kind === 'es-nomina') return 'indefinido';
    if (kind === 'cn-vat' || kind === 'fr-tva' || kind === 'es-iva' || kind === 'in-gst' || kind === 'au-gst' || kind === 'ca-gst-hst') return 'add';
    return 'TX';
  });
  const [select2, setSelect2] = useState(() => (kind === 'ca-gst-hst' ? 'ON' : 'TX'));
  const [payPeriods, setPayPeriods] = useState('26');

  const nA = pNum(a);
  const nB = pNum(b);
  const nC = pNum(c);
  const nD = pNum(d);

  // ---------- Generic Tax / VAT / GST / TVA / IVA helper ----------
  if (kind === 'cn-vat' || kind === 'fr-tva' || kind === 'es-iva' || kind === 'in-gst' || kind === 'au-gst' || kind === 'ca-gst-hst') {
    const mode = select1 === 'remove' ? 'remove' : 'add';
    const isCa = kind === 'ca-gst-hst';
    const presets =
      kind === 'cn-vat' ? CN_POLICY_2026.vatRates
      : kind === 'fr-tva' ? FR_POLICY_2026.tvaRates
      : kind === 'es-iva' ? ES_POLICY_2026.ivaRates
      : kind === 'in-gst' ? IN_POLICY_2026.gstSlabs
      : [AU_POLICY.gstRatePercent];

    const selectedProv = isCa
      ? CA_POLICY_2026.provincesSalesTax.find((p) => p.code === select2) ?? CA_POLICY_2026.provincesSalesTax[0]
      : null;
    const rate = isCa && selectedProv ? selectedProv.totalRatePercent : nB;
    const valid = Number.isFinite(nA) && Number.isFinite(rate);
    const res = valid ? calculateTaxInclusiveExclusive(nA, rate, mode, 'round', 2) : null;

    return (
      <Grid
        title={labels.resultHeading}
        result={
          res ? (
            <>
              <Row label="Net (excl. tax)" value={fmt(res.netAmount)} />
              <Row label={`Tax (${pct(res.ratePercent, isCa ? 3 : 2)})`} value={fmt(res.taxAmount)} />
              <Row label="Gross (incl. tax)" value={fmt(res.grossAmount)} highlight />
              <ActionBar
                text={`${toolName}\nNet: ${fmt(res.netAmount)}\nTax: ${fmt(res.taxAmount)}\nGross: ${fmt(res.grossAmount)}`}
                onReset={() => { setA('100'); setSelect1('add'); }}
                labels={labels}
              />
            </>
          ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>
        }
      >
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setSelect1('add')} className={`min-h-[40px] rounded-lg border text-xs font-semibold ${mode === 'add' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#E2E8F0] text-[#475569]'}`}>Net → Gross (+ Tax)</button>
          <button type="button" onClick={() => setSelect1('remove')} className={`min-h-[40px] rounded-lg border text-xs font-semibold ${mode === 'remove' ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#E2E8F0] text-[#475569]'}`}>Gross → Net (Excl. Tax)</button>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">{mode === 'add' ? 'Net amount' : 'Gross amount'}</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        {isCa ? (
          <div>
            <label className="block text-sm font-semibold text-[#1E334A]">Province / Territory (2026)</label>
            <select value={select2} onChange={(e) => setSelect2(e.target.value)} className={INPUT_CLS}>
              {CA_POLICY_2026.provincesSalesTax.map((p) => (
                <option key={p.code} value={p.code}>{p.name} — {p.label}</option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-semibold text-[#1E334A]">Tax Rate (%)</label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {presets.map((r) => (
                <button key={r} type="button" onClick={() => setB(String(r))} className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${Number(b) === r ? 'border-[#2B63B8] bg-[#EEF4FC] text-[#1E334A]' : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]'}`}>{r}%</button>
              ))}
            </div>
            <input type="number" inputMode="decimal" step="0.1" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
          </div>
        )}
      </Grid>
    );
  }

  // ---------- Generic Fixed Loan / Mortgage / EMI ----------
  if (kind === 'de-loan' || kind === 'cn-mortgage' || kind === 'fr-mortgage' || kind === 'ca-mortgage' || kind === 'au-home-loan' || kind === 'in-emi' || kind === 'br-financiamento' || kind === 'es-hipoteca') {
    const valid = Number.isFinite(nA) && Number.isFinite(nB) && Number.isFinite(nC) && nC >= 1;
    const res = valid ? calculateGenericLoanEmi({principal: nA, annualInterestRatePercent: nB, termYears: nC}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={
          res ? (
            <>
              <Row label="Monthly payment" value={fmt(res.monthlyPayment)} highlight />
              <Row label="Loan principal" value={fmt(nA)} />
              <Row label="Total interest" value={fmt(res.totalInterest)} />
              <Row label="Total repaid" value={fmt(res.totalPayment)} />
              <Row label="Total payments" value={`${res.months} months`} />
              <ActionBar
                text={`${toolName}\nMonthly: ${fmt(res.monthlyPayment)}\nTotal Interest: ${fmt(res.totalInterest)}\nTotal Repaid: ${fmt(res.totalPayment)}`}
                onReset={() => { setA('350000'); setB('5.5'); setC('25'); }}
                labels={labels}
              />
            </>
          ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>
        }
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Loan amount (principal)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Annual interest rate (%)</label>
          <input type="number" inputMode="decimal" step="0.05" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Term (years)</label>
          <input type="number" inputMode="numeric" min="1" max="50" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- US Federal Tax ----------
  if (kind === 'us-federal-tax') {
    const valid = [nA, nB, nC].every(Number.isFinite);
    const res = valid
      ? calculateUsFederalTax({
          grossAnnualIncome: nA,
          filingStatus: select1 as UsFilingStatus,
          preTax401k: nB,
          otherPreTaxDeductions: nC,
        })
      : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={
          res ? (
            <>
              <Row label="Adjusted Gross Income (AGI)" value={fmt(res.agi)} />
              <Row label="2026 Standard Deduction" value={fmt(res.standardDeduction)} />
              <Row label="Taxable income" value={fmt(res.taxableIncome)} />
              <Row label={`Federal income tax (eff. ${pct(res.effectiveFederalRatePercent)})`} value={fmt(res.federalTax)} highlight />
              <Row label="Marginal federal bracket" value={pct(res.marginalRatePercent, 0)} />
              <Row label="Social Security (6.2%, cap $184.5k)" value={fmt(res.socialSecurityTax)} />
              <Row label="Medicare (1.45%)" value={fmt(res.medicareTax)} />
              <Row label="Total Federal + FICA" value={fmt(res.totalTax)} />
              <ActionBar text={`${toolName}\nFederal Tax: ${fmt(res.federalTax)}\nFICA: ${fmt(res.totalFica)}\nTotal: ${fmt(res.totalTax)}`} onReset={() => { setA('75000'); setB('0'); setC('0'); setSelect1('single'); }} labels={labels} />
            </>
          ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>
        }
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Filing status (2026)</label>
          <select value={select1} onChange={(e) => setSelect1(e.target.value)} className={INPUT_CLS}>
            <option value="single">Single ($16,100 std. deduction)</option>
            <option value="married_joint">Married Filing Jointly ($32,200)</option>
            <option value="head_of_household">Head of Household ($24,150)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Annual gross income ($)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Pre-tax 401(k) contribution ($)</label>
          <input type="number" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Other pre-tax deductions ($)</label>
          <input type="number" inputMode="decimal" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- US State Income Tax (verified no-tax & flat-rate states) ----------
  if (kind === 'us-state-tax') {
    const valid = Number.isFinite(nA) && Number.isFinite(nB);
    const res = valid ? calculateUsStateTax({grossAnnualIncome: nA, stateCode: select1, preTaxDeductions: nB}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={
          res ? (
            <>
              <Row label="Selected state" value={`${res.state.name} (${res.state.code})`} />
              <Row label="Rate type" value={res.state.type === 'none' ? 'No income tax (0%)' : `Flat ${pct(res.state.rate * 100, 2)}`} />
              <Row label="Estimated state tax / yr" value={fmt(res.stateTax)} highlight />
              <p className="mt-2 text-xs text-[#64748B]">{res.state.note}</p>
              <ActionBar text={`${toolName} (${res.state.code}): ${fmt(res.stateTax)}`} onReset={() => { setA('75000'); setB('0'); setSelect1('PA'); }} labels={labels} />
            </>
          ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>
        }
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Verified state (2026)</label>
          <select value={select1} onChange={(e) => setSelect1(e.target.value)} className={INPUT_CLS}>
            {US_POLICY_2026.verifiedStates.map((s) => (
              <option key={s.code} value={s.code}>{s.name} ({s.type === 'none' ? '0%' : `${(s.rate * 100).toFixed(2)}% flat`})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Annual gross income ($)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Pre-tax deductions ($)</label>
          <input type="number" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- US Paycheck (verified states) ----------
  if (kind === 'us-paycheck') {
    const valid = [nA, nB, nC].every(Number.isFinite);
    const res = valid
      ? calculateUsPaycheck({
          annualSalary: nA,
          payPeriodsPerYear: Number(payPeriods),
          filingStatus: select1 as UsFilingStatus,
          stateCode: select2,
          preTax401kPercent: nB,
          otherPreTaxAnnual: nC,
        })
      : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={
          res ? (
            <>
              <Row label="Net take-home / paycheck" value={fmt(res.perPaycheckNet)} highlight />
              <Row label="Gross / paycheck" value={fmt(res.perPaycheckGross)} />
              <Row label="Federal tax / paycheck" value={`−${fmt(res.perPaycheckFederal)}`} />
              <Row label="FICA (SS + Medicare) / paycheck" value={`−${fmt(res.perPaycheckFica)}`} />
              <Row label={`State tax (${res.stateRule.code}) / paycheck`} value={`−${fmt(res.perPaycheckState)}`} />
              <Row label="401(k) pre-tax / paycheck" value={`−${fmt(res.perPaycheck401k)}`} />
              <Row label="Annual net take-home" value={fmt(res.annualNet)} />
              <ActionBar text={`${toolName}\nPer paycheck net: ${fmt(res.perPaycheckNet)}\nAnnual net: ${fmt(res.annualNet)}`} onReset={() => { setA('85000'); setB('6'); setC('0'); }} labels={labels} />
            </>
          ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-[#1E334A]">Annual salary ($)</label>
            <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#1E334A]">Pay frequency</label>
            <select value={payPeriods} onChange={(e) => setPayPeriods(e.target.value)} className={INPUT_CLS}>
              <option value="52">Weekly (52)</option>
              <option value="26">Bi-weekly (26)</option>
              <option value="24">Semi-monthly (24)</option>
              <option value="12">Monthly (12)</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-[#1E334A]">Filing status</label>
            <select value={select1} onChange={(e) => setSelect1(e.target.value)} className={INPUT_CLS}>
              <option value="single">Single</option>
              <option value="married_joint">Married Jointly</option>
              <option value="head_of_household">Head of Household</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#1E334A]">Verified state</label>
            <select value={select2} onChange={(e) => setSelect2(e.target.value)} className={INPUT_CLS}>
              {US_POLICY_2026.verifiedStates.map((s) => (
                <option key={s.code} value={s.code}>{s.code} — {s.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-[#1E334A]">401(k) pre-tax (%)</label>
            <input type="number" inputMode="decimal" step="0.5" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#1E334A]">Other pre-tax ($/yr)</label>
            <input type="number" inputMode="decimal" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} />
          </div>
        </div>
      </Grid>
    );
  }

  // ---------- US Property Tax ----------
  if (kind === 'us-property-tax') {
    const valid = Number.isFinite(nA) && Number.isFinite(nB);
    const annual = valid ? (nA * nB) / 100 : 0;
    return (
      <Grid
        title={labels.resultHeading}
        result={valid ? (
          <>
            <Row label="Annual property tax" value={fmt(annual)} highlight />
            <Row label="Monthly escrow equivalent" value={fmt(annual / 12)} />
            <ActionBar text={`${toolName}\nAnnual: ${fmt(annual)}\nMonthly: ${fmt(annual / 12)}`} onReset={() => { setA('450000'); setB('1.15'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Assessed home value ($)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Local effective tax rate (%/yr)</label>
          <input type="number" inputMode="decimal" step="0.01" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- US 401(k) ----------
  if (kind === 'us-401k') {
    const valid = [nA, nB, nC, nD].every(Number.isFinite);
    const res = valid
      ? calculateUs401k({
          currentBalance: 0,
          annualSalary: nA,
          employeePercent: nB,
          employerMatchPercent: nC,
          annualReturnPercent: Number(d) || 7,
          yearsToGrow: 25,
          age50OrOlder: flag,
        })
      : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="2026 IRS employee limit" value={fmt(res.annualCap)} />
            <Row label="Your annual contribution" value={fmt(res.employeeAnnual)} />
            <Row label="Employer match / yr" value={fmt(res.employerAnnual)} />
            <Row label="Total added / yr" value={fmt(res.totalAnnual)} />
            <Row label="Projected 25-yr balance" value={fmt(res.projectedBalance)} highlight />
            <Row label="Total contributed" value={fmt(res.totalContributed)} />
            <Row label="Estimated investment growth" value={fmt(res.projectedGrowth)} />
            {res.capped && <p className="mt-2 text-xs font-semibold text-[#B45309]">Employee contribution capped at the 2026 IRS limit.</p>}
            <ActionBar text={`${toolName}\nEmployee/yr: ${fmt(res.employeeAnnual)}\nProjected 25yr: ${fmt(res.projectedBalance)}`} onReset={() => { setA('95000'); setB('10'); setC('4'); setD('7'); setFlag(false); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Annual salary ($)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-[#1E334A]">Your contribution (%)</label>
            <input type="number" inputMode="decimal" step="0.5" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#1E334A]">Employer match (%)</label>
            <input type="number" inputMode="decimal" step="0.5" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Expected annual return (%)</label>
          <input type="number" inputMode="decimal" step="0.5" value={d} onChange={(e) => setD(e.target.value)} className={INPUT_CLS} />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#334155]">
          <input type="checkbox" checked={flag} onChange={(e) => setFlag(e.target.checked)} className="h-4 w-4 accent-[#2B63B8]" />
          <span>Age 50+ (+$8,000 catch-up limit)</span>
        </label>
      </Grid>
    );
  }

  // ---------- UK Income Tax ----------
  if (kind === 'uk-income-tax') {
    const valid = Number.isFinite(nA) && Number.isFinite(nB);
    const res = valid ? calculateUkIncomeTax({annualGrossIncome: nA, region: select1 as UkTaxRegion, pensionAnnual: nB}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Personal Allowance (2026/27)" value={fmt(res.personalAllowance)} />
            <Row label="Taxable income" value={fmt(res.taxableIncome)} />
            <Row label="Annual Income Tax" value={fmt(res.incomeTax)} highlight />
            <Row label="Monthly Income Tax" value={fmt(res.incomeTax / 12)} />
            <Row label="Marginal / Effective rate" value={`${pct(res.marginalRatePercent, 0)} / ${pct(res.effectiveRatePercent)}`} />
            <ActionBar text={`${toolName}\nIncome Tax: ${fmt(res.incomeTax)}\nPersonal Allowance: ${fmt(res.personalAllowance)}`} onReset={() => { setA('55000'); setB('0'); setSelect1('england_wales_ni'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">UK Tax Region (2026/27)</label>
          <select value={select1} onChange={(e) => setSelect1(e.target.value)} className={INPUT_CLS}>
            <option value="england_wales_ni">England, Wales & Northern Ireland</option>
            <option value="scotland">Scotland (Scottish Income Tax bands)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Annual gross income (£)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Annual pension relief (£, optional)</label>
          <input type="number" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- UK National Insurance ----------
  if (kind === 'uk-ni') {
    const valid = Number.isFinite(nA);
    const res = valid ? calculateUkNationalInsurance({annualEarnings: nA, type: select1 === 'self-employed' ? 'self-employed' : 'employee'}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Annual National Insurance" value={fmt(res.totalNi)} highlight />
            <Row label="Monthly NI" value={fmt(res.totalNi / 12)} />
            <Row label="Main band NI" value={fmt(res.mainNi)} />
            <Row label="Upper band NI (2%)" value={fmt(res.upperNi)} />
            <Row label="Effective NI rate" value={pct(res.effectiveRatePercent)} />
            <ActionBar text={`${toolName}: ${fmt(res.totalNi)}/yr`} onReset={() => { setA('55000'); setSelect1('employee'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Employment category</label>
          <select value={select1} onChange={(e) => setSelect1(e.target.value)} className={INPUT_CLS}>
            <option value="employee">Employee (Class 1 — 8% / 2%)</option>
            <option value="self-employed">Self-Employed (Class 4 — 6% / 2%)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Annual earnings / profits (£)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- UK Take-Home ----------
  if (kind === 'uk-take-home') {
    const valid = Number.isFinite(nA) && Number.isFinite(nB);
    const res = valid ? calculateUkTakeHome({annualGrossSalary: nA, region: select1 as UkTaxRegion, pensionPercent: nB}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Monthly take-home pay" value={fmt(res.monthlyNet)} highlight />
            <Row label="Annual take-home pay" value={fmt(res.annualNet)} />
            <Row label="Income Tax / yr" value={`−${fmt(res.annualIncomeTax)}`} />
            <Row label="Class 1 NI / yr" value={`−${fmt(res.annualNi)}`} />
            <Row label="Pension / yr" value={`−${fmt(res.annualPension)}`} />
            <Row label="Weekly take-home" value={fmt(res.weeklyNet)} />
            <ActionBar text={`${toolName}\nMonthly net: ${fmt(res.monthlyNet)}\nAnnual net: ${fmt(res.annualNet)}`} onReset={() => { setA('55000'); setB('5'); setSelect1('england_wales_ni'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">UK Tax Region (2026/27)</label>
          <select value={select1} onChange={(e) => setSelect1(e.target.value)} className={INPUT_CLS}>
            <option value="england_wales_ni">England, Wales & Northern Ireland</option>
            <option value="scotland">Scotland</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Annual gross salary (£)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Employee pension contribution (%)</label>
          <input type="number" inputMode="decimal" step="0.5" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- UK SDLT ----------
  if (kind === 'uk-sdlt') {
    const valid = Number.isFinite(nA);
    const buyerType = (select1 === 'first-time' || select1 === 'additional' ? select1 : 'standard');
    const res = valid ? calculateUkSdlt({propertyPrice: nA, buyerType, nonUkResident: flag}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Total SDLT (England & NI)" value={fmt(res.totalSdlt)} highlight />
            <Row label="Base residential SDLT" value={fmt(res.baseSdlt)} />
            <Row label="Additional property (+5%)" value={fmt(res.additionalSurcharge)} />
            <Row label="Non-UK resident (+2%)" value={fmt(res.nonResidentSurcharge)} />
            <Row label="Effective tax rate" value={pct(res.effectiveRatePercent, 2)} />
            <ActionBar text={`${toolName}: ${fmt(res.totalSdlt)}`} onReset={() => { setA('425000'); setSelect1('standard'); setFlag(false); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Property price (£)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Buyer status</label>
          <select value={select1} onChange={(e) => setSelect1(e.target.value)} className={INPUT_CLS}>
            <option value="standard">Standard home mover</option>
            <option value="first-time">First-time buyer (relief up to £500k)</option>
            <option value="additional">Additional property (+5% surcharge)</option>
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm text-[#334155]">
          <input type="checkbox" checked={flag} onChange={(e) => setFlag(e.target.checked)} className="h-4 w-4 accent-[#2B63B8]" />
          <span>Non-UK resident (+2% surcharge)</span>
        </label>
      </Grid>
    );
  }

  // ---------- UK Pension ----------
  if (kind === 'uk-pension') {
    const valid = Number.isFinite(nA) && Number.isFinite(nB);
    const annualContribution = valid ? (nA * nB) / 100 : 0;
    const taxSaved20 = annualContribution * 0.2;
    const taxSaved40 = annualContribution * 0.4;
    return (
      <Grid
        title={labels.resultHeading}
        result={valid ? (
          <>
            <Row label="Annual gross contribution" value={fmt(annualContribution)} highlight />
            <Row label="Monthly contribution" value={fmt(annualContribution / 12)} />
            <Row label="Est. basic-rate tax relief (20%)" value={fmt(taxSaved20)} />
            <Row label="Est. higher-rate tax relief (40%)" value={fmt(taxSaved40)} />
            <ActionBar text={`${toolName}\nAnnual: ${fmt(annualContribution)}`} onReset={() => { setA('55000'); setB('5'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Annual gross salary (£)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Contribution rate (%)</label>
          <input type="number" inputMode="decimal" step="0.5" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- DE Social Security ----------
  if (kind === 'de-social-security') {
    const valid = Number.isFinite(nA) && Number.isFinite(nB);
    const res = valid ? calculateDeSocialSecurity({monthlyGross: nA, healthAdditionalRatePercent: nB, childlessAge23Plus: flag}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Arbeitnehmeranteil gesamt / Monat" value={fmt(res.totalEmployee)} highlight />
            <Row label="Rentenversicherung (9,3 %)" value={fmt(res.pensionEmp)} />
            <Row label="Krankenversicherung (7,3 % + ½ Zusatz)" value={fmt(res.healthEmp)} />
            <Row label="Pflegeversicherung" value={fmt(res.careEmp)} />
            <Row label="Arbeitslosenversicherung (1,3 %)" value={fmt(res.unemploymentEmp)} />
            <Row label="Arbeitgeberanteil (Richtwert)" value={fmt(res.totalEmployer)} />
            <ActionBar text={`${toolName}\nAN-Anteil: ${fmt(res.totalEmployee)}/Monat`} onReset={() => { setA('4500'); setB('2.9'); setFlag(true); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Monatsbrutto (€)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Krankenkassen-Zusatzbeitrag (% gesamt)</label>
          <input type="number" inputMode="decimal" step="0.1" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#334155]">
          <input type="checkbox" checked={flag} onChange={(e) => setFlag(e.target.checked)} className="h-4 w-4 accent-[#2B63B8]" />
          <span>Kinderlos und 23+ Jahre (+0,6 % PV-Zuschlag)</span>
        </label>
      </Grid>
    );
  }

  // ---------- DE Income Tax (Approximate 2026) ----------
  if (kind === 'de-income-tax') {
    const valid = Number.isFinite(nA);
    const res = valid ? calculateDeIncomeTaxApprox({annualTaxableIncome: nA, splittingJoint: !flag}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Geschätzte Einkommensteuer / Jahr" value={fmt(res.annualTax)} highlight />
            <Row label="Durchschnittlicher Steuersatz" value={pct(res.effectiveRatePercent)} />
            <Row label="Pro Monat (Ø)" value={fmt(res.annualTax / 12)} />
            <ActionBar text={`${toolName}: ${fmt(res.annualTax)}/Jahr`} onReset={() => { setA('60000'); setFlag(true); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Zu versteuerndes Einkommen / Jahr (€)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#334155]">
          <input type="checkbox" checked={flag} onChange={(e) => setFlag(e.target.checked)} className="h-4 w-4 accent-[#2B63B8]" />
          <span>Einzelveranlagung (Grundtarif; abwählen für Splitting)</span>
        </label>
      </Grid>
    );
  }

  // ---------- DE Rent Cost ----------
  if (kind === 'de-rent-cost') {
    const valid = [nA, nB, nC].every(Number.isFinite);
    const warm = nA + nB;
    const burden = nC > 0 ? (warm / nC) * 100 : 0;
    return (
      <Grid
        title={labels.resultHeading}
        result={valid ? (
          <>
            <Row label="Warmmiete / Monat" value={fmt(warm)} highlight />
            <Row label="Kaltmiete + Nebenkosten" value={`${fmt(nA)} + ${fmt(nB)}`} />
            <Row label="Mietquote vom Nettoeinkommen" value={pct(burden)} />
            <Row label="Warmmiete / Jahr" value={fmt(warm * 12)} />
            <ActionBar text={`${toolName}\nWarmmiete: ${fmt(warm)} (${pct(burden)})`} onReset={() => { setA('1100'); setB('280'); setC('3200'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Kaltmiete (€/Monat)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Nebenkosten & Heizung (€/Monat)</label>
          <input type="number" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Haushalts-Nettoeinkommen (€/Monat)</label>
          <input type="number" inputMode="decimal" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- JP Income Tax ----------
  if (kind === 'jp-income-tax') {
    const valid = Number.isFinite(nA) && Number.isFinite(nB);
    const res = valid ? calculateJpIncomeTax2026({annualGrossSalaryYen: nA, socialInsuranceAndOtherDeductionsYen: nB}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="給与所得控除（2026年改正）" value={fmt(res.salaryDeduction)} />
            <Row label="基礎控除（最大104万円）" value={fmt(res.basicDeduction)} />
            <Row label="課税所得金額" value={fmt(res.taxableIncome)} />
            <Row label="所得税＋復興特別所得税" value={fmt(res.totalIncomeTax)} highlight />
            <Row label="適用税率 / 実効税率" value={`${pct(res.marginalRatePercent, 0)} / ${pct(res.effectiveRatePercent)}`} />
            <ActionBar text={`${toolName}\n所得税計: ${fmt(res.totalIncomeTax)}`} onReset={() => { setA('5000000'); setB('750000'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">年収・額面給与（円）</label>
          <input type="number" inputMode="numeric" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">社会保険料・その他控除額（円）</label>
          <input type="number" inputMode="numeric" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- JP Resident Tax ----------
  if (kind === 'jp-resident-tax') {
    const valid = Number.isFinite(nA) && Number.isFinite(nB);
    const res = valid ? calculateJpResidentTax2026({previousYearGrossSalaryYen: nA, socialInsuranceAndOtherDeductionsYen: nB}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="課税標準額（目安）" value={fmt(res.taxableIncome)} />
            <Row label="所得割（10%）" value={fmt(res.incomeLevy)} />
            <Row label="均等割（目安）" value={fmt(res.perCapita)} />
            <Row label="年間住民税（目安）" value={fmt(res.annualResidentTax)} highlight />
            <Row label="月額（12分割目安）" value={fmt(res.monthlyEstimate)} />
            <ActionBar text={`${toolName}\n年間住民税目安: ${fmt(res.annualResidentTax)}`} onReset={() => { setA('5000000'); setB('750000'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">前年の年収（円）</label>
          <input type="number" inputMode="numeric" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">社会保険料・その他控除額（円）</label>
          <input type="number" inputMode="numeric" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- CN Individual Income Tax ----------
  if (kind === 'cn-iit') {
    const valid = [nA, nB, nC].every(Number.isFinite);
    const res = valid
      ? calculateCnIndividualIncomeTax({
          annualGrossIncome: nA,
          annualSocialInsuranceHousingFund: nB,
          annualSpecialAdditionalDeductions: nC,
        })
      : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="全年应纳税所得额" value={fmt(res.taxableIncome)} />
            <Row label="全年应缴个税" value={fmt(res.annualTax)} highlight />
            <Row label="月均个税" value={fmt(res.monthlyAvgTax)} />
            <Row label="税后年收入" value={fmt(res.annualNet)} />
            <Row label="税后月均收入" value={fmt(res.monthlyAvgNet)} />
            <ActionBar text={`${toolName}\n全年个税: ${fmt(res.annualTax)}\n税后年收入: ${fmt(res.annualNet)}`} onReset={() => { setA('200000'); setB('24000'); setC('12000'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">税前年收入（元）</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">五险一金个人年度合计（元）</label>
          <input type="number" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">专项附加扣除年度合计（元）</label>
          <input type="number" inputMode="decimal" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- FR Income Tax ----------
  if (kind === 'fr-income-tax') {
    const valid = Number.isFinite(nA) && Number.isFinite(nB) && nB >= 1;
    const res = valid ? calculateFrIncomeTax2026({annualTaxableIncome: nA, parts: nB}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Quotient familial (par part)" value={fmt(res.quotientFamilialIncome)} />
            <Row label="Impôt annuel estimé (barème 2026)" value={fmt(res.totalTax)} highlight />
            <Row label="Mensualité moyenne" value={fmt(res.monthlyTax)} />
            <Row label="Taux marginal / moyen" value={`${pct(res.marginalRatePercent, 0)} / ${pct(res.effectiveRatePercent)}`} />
            <ActionBar text={`${toolName}\nImpôt: ${fmt(res.totalTax)}/an`} onReset={() => { setA('50000'); setB('1'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Revenu net imposable annuel (€)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Nombre de parts fiscales</label>
          <input type="number" inputMode="decimal" min="1" step="0.5" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- CA Federal Tax ----------
  if (kind === 'ca-federal-tax') {
    const valid = Number.isFinite(nA) && Number.isFinite(nB);
    const res = valid ? calculateCaFederalTax2026({annualTaxableIncome: nA, rrspContribution: nB}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="2026 Basic Personal Amount" value={fmt(res.bpa)} />
            <Row label="Taxable income" value={fmt(res.taxableIncome)} />
            <Row label="Federal income tax (2026)" value={fmt(res.federalTax)} highlight />
            <Row label="Marginal / Effective federal rate" value={`${pct(res.marginalRatePercent, 1)} / ${pct(res.effectiveRatePercent)}`} />
            <ActionBar text={`${toolName}: ${fmt(res.federalTax)}/yr`} onReset={() => { setA('85000'); setB('0'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Annual taxable income (CAD)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">RRSP deduction (CAD)</label>
          <input type="number" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- CA RRSP ----------
  if (kind === 'ca-rrsp') {
    const valid = [nA, nB, nC, nD].every(Number.isFinite);
    const res = valid ? calculateCaRrsp2026({priorYearEarnedIncome: nA, unusedCarryForwardRoom: nB, plannedContribution: nC, marginalTaxRatePercent: nD}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="2026 new room (18%, max $33,810)" value={fmt(res.newRoom)} />
            <Row label="Total available RRSP room" value={fmt(res.totalAvailableRoom)} />
            <Row label="Deductible contribution" value={fmt(res.deductible)} />
            <Row label="Estimated tax savings" value={fmt(res.estimatedTaxSavings)} highlight />
            {res.excessContribution > 0 && <p className="mt-2 text-xs font-semibold text-[#B45309]">Exceeds available room by {fmt(res.excessContribution)}.</p>}
            <ActionBar text={`${toolName}\nTax savings: ${fmt(res.estimatedTaxSavings)}`} onReset={() => { setA('90000'); setB('10000'); setC('12000'); setD('30'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Prior-year earned income (CAD)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-[#1E334A]">Unused carry-forward</label>
            <input type="number" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#1E334A]">Planned contribution</label>
            <input type="number" inputMode="decimal" value={c} onChange={(e) => setC(e.target.value)} className={INPUT_CLS} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Combined marginal tax rate (%)</label>
          <input type="number" inputMode="decimal" step="0.5" value={d} onChange={(e) => setD(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  // ---------- AU Income Tax / Medicare / Super ----------
  if (kind === 'au-income-tax' || kind === 'au-medicare' || kind === 'au-super') {
    const valid = Number.isFinite(nA);
    const fy: AuFinancialYear = select1 === '2025-26' ? '2025-26' : '2026-27';
    const res = valid ? calculateAuTaxAndTakeHome({annualGrossSalary: nA, financialYear: fy, includeMedicareLevy: flag}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Income Tax" value={fmt(res.incomeTax)} />
            <Row label="Medicare Levy (2%)" value={fmt(res.medicareLevy)} />
            <Row label="Super Guarantee (12% employer)" value={fmt(res.superContribution)} />
            <Row label="Annual take-home pay" value={fmt(res.annualNet)} highlight />
            <Row label="Fortnightly / Monthly net" value={`${fmt(res.fortnightlyNet)} / ${fmt(res.monthlyNet)}`} />
            <ActionBar text={`${toolName} (${fy})\nNet/yr: ${fmt(res.annualNet)}\nSuper: ${fmt(res.superContribution)}`} onReset={() => { setA('90000'); setSelect1('2026-27'); setFlag(true); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Financial year</label>
          <select value={fy} onChange={(e) => setSelect1(e.target.value)} className={INPUT_CLS}>
            <option value="2026-27">2026–27 (15% bracket cut)</option>
            <option value="2025-26">2025–26 (16% second bracket)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Annual gross salary (AUD)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#334155]">
          <input type="checkbox" checked={flag} onChange={(e) => setFlag(e.target.checked)} className="h-4 w-4 accent-[#2B63B8]" />
          <span>Include 2% standard Medicare Levy</span>
        </label>
      </Grid>
    );
  }

  // ---------- IN Income Tax ----------
  if (kind === 'in-income-tax') {
    const valid = Number.isFinite(nA);
    const res = valid ? calculateInIncomeTaxNewRegime({annualGrossIncome: nA, isSalaried: flag}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Standard Deduction" value={fmt(res.standardDeduction)} />
            <Row label="Taxable income" value={fmt(res.taxableIncome)} />
            <Row label="Section 87A rebate" value={`−${fmt(res.rebate87a)}`} />
            <Row label="Health & Education Cess (4%)" value={fmt(res.cess)} />
            <Row label="Total annual tax" value={fmt(res.totalTax)} highlight />
            <Row label="Estimated annual / monthly net" value={`${fmt(res.annualNet)} / ${fmt(res.monthlyNet)}`} />
            <ActionBar text={`${toolName}\nTax: ${fmt(res.totalTax)}/yr`} onReset={() => { setA('1500000'); setFlag(true); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Annual gross income (INR)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#334155]">
          <input type="checkbox" checked={flag} onChange={(e) => setFlag(e.target.checked)} className="h-4 w-4 accent-[#2B63B8]" />
          <span>Salaried employee (₹75,000 standard deduction)</span>
        </label>
      </Grid>
    );
  }

  // ---------- IN EPF ----------
  if (kind === 'in-epf') {
    const valid = Number.isFinite(nA);
    const res = valid ? calculateInEpf({monthlyBasicPlusDa: nA, restrictEmployerEpsToCeiling: flag}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Employee EPF (12% / mo)" value={fmt(res.employeeMonthly)} />
            <Row label="Employer EPS (8.33%)" value={fmt(res.employerEpsMonthly)} />
            <Row label="Employer EPF remainder" value={fmt(res.employerEpfMonthly)} />
            <Row label="Total monthly contribution" value={fmt(res.totalMonthly)} highlight />
            <Row label="Total annual accumulation" value={fmt(res.totalAnnual)} />
            <ActionBar text={`${toolName}\nMonthly total: ${fmt(res.totalMonthly)}`} onReset={() => { setA('40000'); setFlag(true); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Monthly Basic Salary + DA (INR)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#334155]">
          <input type="checkbox" checked={flag} onChange={(e) => setFlag(e.target.checked)} className="h-4 w-4 accent-[#2B63B8]" />
          <span>Cap employer EPS at ₹15,000 statutory ceiling</span>
        </label>
      </Grid>
    );
  }

  // ---------- BR INSS / Salário Líquido / FGTS ----------
  if (kind === 'br-inss') {
    const valid = Number.isFinite(nA);
    const res = valid ? calculateBrInss2026(nA) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Desconto INSS 2026" value={fmt(res.inssDiscount)} highlight />
            <Row label="Base de contribuição (teto R$ 8.475,55)" value={fmt(res.contributionBase)} />
            <Row label="Alíquota efetiva" value={pct(res.effectiveRatePercent, 2)} />
            <ActionBar text={`${toolName}: ${fmt(res.inssDiscount)}`} onReset={() => setA('6000')} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Salário bruto mensal (R$)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  if (kind === 'br-salario-liquido') {
    const valid = Number.isFinite(nA) && Number.isFinite(nB);
    const res = valid ? calculateBrIrrfAndNet2026({monthlyGross: nA, dependents: nB, otherDeductions: 0}) : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Salário líquido estimado" value={fmt(res.netSalary)} highlight />
            <Row label="INSS (2026 progressivo)" value={`−${fmt(res.inss)}`} />
            <Row label="IRRF (regra 2026)" value={`−${fmt(res.irrf)}`} />
            <Row label="FGTS mensal (depósito empresa, 8%)" value={fmt(res.fgtsEmployer)} />
            <ActionBar text={`${toolName}\nLíquido: ${fmt(res.netSalary)}\nINSS: ${fmt(res.inss)}\nIRRF: ${fmt(res.irrf)}`} onReset={() => { setA('6000'); setB('0'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Salário bruto mensal (R$)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Número de dependentes (R$ 189,59/cada)</label>
          <input type="number" inputMode="numeric" min="0" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} />
        </div>
      </Grid>
    );
  }

  if (kind === 'br-fgts') {
    const valid = Number.isFinite(nA);
    const rate = flag ? BR_POLICY_2026.fgts.cltRate : BR_POLICY_2026.fgts.apprenticeRate;
    const monthly = valid ? nA * rate : 0;
    return (
      <Grid
        title={labels.resultHeading}
        result={valid ? (
          <>
            <Row label={`FGTS mensal (${(rate * 100).toFixed(0)}%)`} value={fmt(monthly)} highlight />
            <Row label="Acumulado em 12 meses (+ 13º)" value={fmt(monthly * 13)} />
            <ActionBar text={`${toolName}\nMensal: ${fmt(monthly)}`} onReset={() => { setA('6000'); setFlag(true); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Salário bruto mensal (R$)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#334155]">
          <input type="checkbox" checked={flag} onChange={(e) => setFlag(e.target.checked)} className="h-4 w-4 accent-[#2B63B8]" />
          <span>Contrato CLT padrão (8%; desmarque para Aprendiz 2%)</span>
        </label>
      </Grid>
    );
  }

  // ---------- ES Nómina ----------
  if (kind === 'es-nomina') {
    const valid = Number.isFinite(nA);
    const res = valid
      ? calculateEsNomina2026({
          annualGrossSalary: nA,
          contractType: select1 === 'temporal' ? 'temporal' : 'indefinido',
        })
      : null;
    return (
      <Grid
        title={labels.resultHeading}
        result={res ? (
          <>
            <Row label="Neto anual estimado" value={fmt(res.annualNet)} highlight />
            <Row label="Neto mensual (12 pagas)" value={fmt(res.monthlyNet12)} />
            <Row label="Neto mensual (14 pagas)" value={fmt(res.monthlyNet14)} />
            <Row label={`Seguridad Social (${pct(res.ssRatePercent, 2)} incl. MEI)`} value={`−${fmt(res.annualSs)}`} />
            <Row label={`IRPF estimado (ef. ${pct(res.effectiveIrpfPercent)})`} value={`−${fmt(res.annualIrpf)}`} />
            <ActionBar text={`${toolName}\nNeto anual: ${fmt(res.annualNet)}\n12 pagas: ${fmt(res.monthlyNet12)}`} onReset={() => { setA('35000'); setSelect1('indefinido'); }} labels={labels} />
          </>
        ) : <p className="text-sm text-[#B64758]">{labels.invalidInput}</p>}
      >
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Salario bruto anual (€)</label>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#1E334A]">Tipo de contrato</label>
          <select value={select1} onChange={(e) => setSelect1(e.target.value)} className={INPUT_CLS}>
            <option value="indefinido">Indefinido (Desempleo 1,55%)</option>
            <option value="temporal">Temporal (Desempleo 1,60%)</option>
          </select>
        </div>
      </Grid>
    );
  }

  return null;
}

export const POLICY_META_MAP = {
  us: US_POLICY_2026.meta,
  uk: UK_POLICY_2026_27.meta,
  de: DE_POLICY_2026.meta,
  jp: {taxYear: '2026（令和8年）', lastVerifiedDate: '2026-12-20'},
  cn: CN_POLICY_2026.meta,
  fr: FR_POLICY_2026.meta,
  ca: CA_POLICY_2026.meta,
  au: AU_POLICY.meta,
  in: IN_POLICY_2026.meta,
  br: BR_POLICY_2026.meta,
  es: ES_POLICY_2026.meta,
} as const;
