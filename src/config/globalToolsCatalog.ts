import type {GlobalCountryCode, OfficialAgencyLink} from './globalCountries';
import type {GlobalToolCategoryKey} from './globalTranslations';
import type {PolicyWidgetKind} from '../components/PolicyToolWidgets';
import {GLOBAL_TOOLS_PHASE2} from './globalToolsPhase2';

export type RegionalCountryCode = Exclude<GlobalCountryCode, 'kr'>;

export type GlobalCalculatorKind =
  | 'us-sales-tax'
  | 'us-mortgage'
  | 'us-tip'
  | 'uk-vat'
  | 'uk-mortgage'
  | 'de-vat'
  | 'de-salary-comparison'
  | 'jp-consumption-tax'
  | 'jp-mortgage'
  | PolicyWidgetKind
  | 'coming-soon';

export interface GlobalToolDefinition {
  id: string;
  country: RegionalCountryCode;
  kind: GlobalCalculatorKind;
  slug: string;
  path: string;
  status: 'available' | 'coming_soon';
  categoryKey: GlobalToolCategoryKey;
  name: string;
  shortDesc: string;
  referenceYear: string;
  scopeNote: string;
  formulaSummary?: string;
  plannedInputs?: string[];
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  faqs: Array<{question: string; answer: string}>;
  officialLinks: OfficialAgencyLink[];
}

export const GLOBAL_TOOLS_CATALOG: GlobalToolDefinition[] = [
  // ==================== UNITED STATES (US) ====================
  {
    id: 'us-sales-tax',
    country: 'us',
    kind: 'us-sales-tax',
    slug: 'sales-tax-calculator',
    path: '/us/sales-tax-calculator/',
    status: 'available',
    categoryKey: 'vat-sales',
    name: 'Sales Tax Calculator',
    shortDesc: 'Add combined state and local sales tax or back out tax from a receipt total.',
    referenceYear: '2026 (User-entered rate)',
    scopeNote:
      'Sales tax rates vary by state, county, city, and product category. Enter your combined state + local rate for an exact calculation; five states (AK, DE, MT, NH, OR) impose no statewide general sales tax, though local taxes may still apply in some jurisdictions.',
    formulaSummary: 'Add tax: Total = Price × (1 + Rate/100). Remove tax: Pre-Tax = Total ÷ (1 + Rate/100).',
    seoTitle: 'US Sales Tax Calculator – Add or Remove State & Local Tax | infokit',
    seoDescription:
      'Free U.S. sales tax calculator. Add combined state and local sales tax to a pre-tax price or reverse-calculate pre-tax cost from a receipt total.',
    keywords: ['sales tax', 'state tax', 'local tax', 'reverse sales tax', 'receipt tax', 'tax calculator'],
    faqs: [
      {
        question: 'Why do I enter the sales tax rate manually?',
        answer:
          'U.S. sales tax is set at the state, county, and municipal level across thousands of jurisdictions. Allowing you to enter your exact combined rate prevents stale or inaccurate defaults.',
      },
      {
        question: 'How do I calculate pre-tax price from a receipt total?',
        answer:
          'Select "Remove sales tax (total to pre-tax)" and divide the final receipt amount by (1 + tax rate / 100). The difference is the sales tax paid.',
      },
      {
        question: 'Are groceries and clothing always taxed at the same rate?',
        answer:
          'No. Many states exempt or apply reduced rates to groceries, prescription drugs, or clothing. Always confirm category rules with your state department of revenue.',
      },
    ],
    officialLinks: [
      {label: 'IRS Tax Information', url: 'https://www.irs.gov/'},
      {label: 'Federation of Tax Administrators', url: 'https://taxadmin.org/'},
    ],
  },
  {
    id: 'us-mortgage',
    country: 'us',
    kind: 'us-mortgage',
    slug: 'mortgage-calculator',
    path: '/us/mortgage-calculator/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: 'US Mortgage Calculator',
    shortDesc: 'Estimate monthly P&I, property tax, home insurance, HOA dues, and total interest.',
    referenceYear: '2026 (Standard amortization)',
    scopeNote:
      'Calculates fixed-rate amortized principal and interest (P&I) plus optional escrow estimates (property tax, homeowners insurance, HOA). Excludes lender origination fees, closing costs, and private mortgage insurance (PMI) unless accounted for separately.',
    formulaSummary: 'M = P × [r(1 + r)^n] ÷ [(1 + r)^n − 1], where r = annual rate ÷ 12 and n = years × 12.',
    seoTitle: 'US Mortgage Calculator – Monthly Payment, Tax & HOA | infokit',
    seoDescription:
      'Estimate monthly U.S. mortgage payments including principal, interest, property tax, homeowners insurance, and HOA fees with total interest breakdown.',
    keywords: ['mortgage', 'home loan', 'p&i', 'monthly payment', 'amortization', 'property tax', 'hoa'],
    faqs: [
      {
        question: 'Does this estimate include escrow items like property tax?',
        answer:
          'Yes. You can enter optional annual property tax, annual homeowners insurance, and monthly HOA dues to preview your all-in monthly housing cost.',
      },
      {
        question: 'When might Private Mortgage Insurance (PMI) apply?',
        answer:
          'For many conventional U.S. loans, lenders require PMI when the down payment is below 20% of the home purchase price. Confirm exact PMI charges on your Loan Estimate.',
      },
      {
        question: 'How does loan term affect total interest?',
        answer:
          'A 15-year fixed mortgage typically carries a higher monthly payment than a 30-year loan but dramatically reduces total lifetime interest paid.',
      },
    ],
    officialLinks: [
      {label: 'CFPB Owning a Home Guide', url: 'https://www.consumerfinance.gov/owning-a-home/'},
      {label: 'HUD Buying a Home', url: 'https://www.hud.gov/topics/buying_a_home'},
    ],
  },
  {
    id: 'us-tip',
    country: 'us',
    kind: 'us-tip',
    slug: 'tip-calculator',
    path: '/us/tip-calculator/',
    status: 'available',
    categoryKey: 'everyday',
    name: 'US Tip & Bill Split Calculator',
    shortDesc: 'Compute restaurant tips (pre-tax or post-tax) and split totals evenly per person.',
    referenceYear: '2026',
    scopeNote:
      'Supports optional pre-tax tipping when sales tax is entered separately. Splits both the tip and grand total evenly across your dining group.',
    formulaSummary: 'Tip = Tip Base × (Tip% ÷ 100). Per-Person Total = (Bill + Tip) ÷ People.',
    seoTitle: 'US Tip Calculator – Split Bills & Pre-Tax Tip | infokit',
    seoDescription:
      'Fast U.S. tip calculator for dining, delivery, and services. Calculate 15%, 18%, 20%, or custom tips on pre-tax or total bills and split per person.',
    keywords: ['tip', 'gratuity', 'bill split', 'restaurant tip', 'pre-tax tip'],
    faqs: [
      {
        question: 'Should I tip on the pre-tax subtotal or the total bill?',
        answer:
          'Etiquette traditionally calculates tips on the pre-tax subtotal, though tipping on the final total is also common for convenience. Toggle the option above to compare both.',
      },
      {
        question: 'What is a typical U.S. restaurant tip?',
        answer:
          'For full-service sit-down dining in the U.S., standard tips commonly range between 15% and 20% depending on service quality.',
      },
      {
        question: 'How should I handle large-party automatic gratuity?',
        answer:
          'Always inspect the receipt first, as some restaurants automatically add an 18%–20% service charge for parties of 6 or more.',
      },
    ],
    officialLinks: [
      {label: 'FTC Consumer Advice', url: 'https://consumer.ftc.gov/'},
    ],
  },
  {
    id: 'us-paycheck',
    country: 'us',
    kind: 'us-paycheck',
    slug: 'paycheck-calculator',
    path: '/us/paycheck-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Paycheck Calculator',
    shortDesc: 'Estimate 2026 take-home pay with federal tax, FICA, pre-tax 401(k), and verified no-tax/flat-rate states.',
    referenceYear: '2026 (IRS + SSA + verified states)',
    scopeNote:
      'Uses 2026 federal tax brackets, standard deduction ($16,100 Single / $32,200 MFJ / $24,150 HOH), FICA (6.2% SS up to $184,500 + 1.45% Medicare), optional pre-tax 401(k), and 13 verified states (9 no-tax + PA/NC/CO/IL flat rates). Progressive states (e.g., CA/NY), local city taxes, HSA/health premiums, and W-4 step adjustments are not modeled.',
    formulaSummary: 'Net Pay = Gross − Pre-Tax 401(k) − Federal Tax − FICA (SS + Medicare) − State Tax.',
    seoTitle: 'US Paycheck Calculator 2026 – Federal, FICA & State Take-Home | infokit',
    seoDescription:
      'Estimate 2026 U.S. net take-home pay per paycheck across annual, monthly, biweekly, or weekly schedules with verified IRS, SSA, and flat/no-tax state rules.',
    keywords: ['paycheck', 'take-home pay', 'fica', 'federal withholding', '2026 paycheck calculator'],
    faqs: [
      {
        question: 'Which states are included in the 2026 paycheck estimator?',
        answer:
          'All 9 states with no broad wage income tax (AK, FL, NV, NH, SD, TN, TX, WA, WY) plus 4 verified flat-rate states (PA 3.07%, NC 3.99%, CO 4.40%, IL 4.95%).',
      },
      {
        question: 'What is the 2026 Social Security wage base limit?',
        answer:
          'For 2026, employee Social Security tax (6.2%) applies to eligible wages up to $184,500. Medicare tax (1.45%) applies to all wages with no cap.',
      },
    ],
    officialLinks: [
      {label: 'IRS Tax Withholding Estimator', url: 'https://www.irs.gov/individuals/tax-withholding-estimator'},
      {label: 'Social Security Wage Base (SSA)', url: 'https://www.ssa.gov/'},
    ],
  },
  {
    id: 'us-income-tax',
    country: 'us',
    kind: 'us-federal-tax',
    slug: 'income-tax-calculator',
    path: '/us/income-tax-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'US Federal Income Tax Calculator',
    shortDesc: 'Estimate 2026 U.S. federal income tax using IRS brackets and standard deduction.',
    referenceYear: '2026 (Federal IRS brackets)',
    scopeNote:
      'Applies 2026 federal ordinary income brackets (10%–37%) and standard deduction ($16,100 Single / $32,200 MFJ / $24,150 HOH). Excludes itemized deductions, tax credits (e.g., Child Tax Credit), AMT, capital gains rates, and state income taxes.',
    formulaSummary: 'Taxable Income = max(0, Gross Income − Standard Deduction). Tax = Σ (Bracket slice × Rate).',
    seoTitle: 'US Federal Income Tax Calculator (2026 IRS Brackets) | infokit',
    seoDescription:
      'Calculate 2026 U.S. federal income tax, effective rate, marginal bracket, and standard deduction for Single, Married Filing Jointly, or Head of Household.',
    keywords: ['income tax', 'federal tax', '2026 irs brackets', 'standard deduction'],
    faqs: [
      {
        question: 'What are the 2026 federal standard deductions?',
        answer:
          'Single: $16,100; Married Filing Jointly: $32,200; Head of Household: $24,150.',
      },
      {
        question: 'Does this estimate include state income tax?',
        answer:
          'No. Use our separate State Income Tax Calculator for verified no-tax and flat-rate states.',
      },
    ],
    officialLinks: [
      {label: 'IRS Federal Income Tax Information', url: 'https://www.irs.gov/'},
    ],
  },

  // ==================== UNITED KINGDOM (UK) ====================
  {
    id: 'uk-vat',
    country: 'uk',
    kind: 'uk-vat',
    slug: 'vat-calculator',
    path: '/uk/vat-calculator/',
    status: 'available',
    categoryKey: 'vat-sales',
    name: 'VAT Calculator',
    shortDesc: 'Add or remove UK VAT using 20% standard, 5% reduced, 0% zero, or custom rates.',
    referenceYear: '2026 (HMRC rates: 20% / 5% / 0%)',
    scopeNote:
      'Reflects HMRC standard rate (20%) and reduced rate (5%) for most UK goods and services. Zero-rated (0%) supplies remain taxable for VAT registration purposes, while exempt supplies are outside VAT.',
    formulaSummary: 'Add VAT: Gross = Net × (1 + Rate/100). Remove VAT: Net = Gross ÷ (1 + Rate/100).',
    seoTitle: 'UK VAT Calculator – Add or Remove 20% / 5% VAT | infokit',
    seoDescription:
      'Free UK VAT calculator for HMRC 20% standard, 5% reduced, 0% zero, or custom rates. Switch between net-to-gross and gross-to-net instantly.',
    keywords: ['vat', 'uk vat', 'hmrc', '20%', '5%', 'add vat', 'remove vat'],
    faqs: [
      {
        question: 'What are the main UK VAT rates?',
        answer:
          'HMRC sets three main VAT rates: 20% standard rate for most goods and services, 5% reduced rate for qualifying items like domestic fuel and children’s car seats, and 0% zero rate for most staple foods, books, and children’s clothing.',
      },
      {
        question: 'How do I remove 20% VAT from a gross total?',
        answer:
          'Divide the VAT-inclusive figure by 1.20—do not subtract 20% directly. For example, £120 inclusive of 20% VAT equals £100 net plus £20 VAT.',
      },
      {
        question: 'Are zero-rated and exempt goods the same?',
        answer:
          'No. Zero-rated items are still VAT-taxable at 0% (and VAT-registered businesses can generally reclaim input VAT), whereas exempt services sit outside standard VAT recovery rules.',
      },
    ],
    officialLinks: [
      {label: 'GOV.UK VAT Rates Guide', url: 'https://www.gov.uk/vat-rates'},
      {label: 'HMRC Guidance', url: 'https://www.gov.uk/government/organisations/hm-revenue-customs'},
    ],
  },
  {
    id: 'uk-mortgage',
    country: 'uk',
    kind: 'uk-mortgage',
    slug: 'mortgage-calculator',
    path: '/uk/mortgage-calculator/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: 'UK Mortgage Calculator',
    shortDesc: 'Compare UK repayment and interest-only monthly payments and LTV in GBP (£).',
    referenceYear: '2026 (Standard formula)',
    scopeNote:
      'Supports both capital repayment and interest-only UK mortgages with automatic Loan-to-Value (LTV) calculation. Excludes arrangement fees, valuation fees, and Stamp Duty / LBTT / LTT.',
    formulaSummary: 'Repayment: M = P × [r(1 + r)^n] ÷ [(1 + r)^n − 1]. Interest-only: M = P × r.',
    seoTitle: 'UK Mortgage Calculator – Repayment & Interest-Only | infokit',
    seoDescription:
      'Calculate UK monthly mortgage repayments, interest-only payments, LTV ratio, and total interest in GBP (£). Free and private browser-based tool.',
    keywords: ['uk mortgage', 'repayment mortgage', 'interest only', 'ltv', 'gbp mortgage'],
    faqs: [
      {
        question: 'What is the difference between repayment and interest-only mortgages?',
        answer:
          'With a repayment mortgage, each monthly payment covers both interest and part of the loan balance so the debt reaches £0 at the end. With interest-only, monthly payments cover interest only and the full principal remains due at maturity.',
      },
      {
        question: 'Why does Loan-to-Value (LTV) matter in the UK?',
        answer:
          'UK lenders price mortgage deals in LTV tiers (for example 60%, 75%, 85%, 90%, 95%). A larger deposit lowers LTV and typically unlocks lower interest rates.',
      },
      {
        question: 'Does this include Stamp Duty (SDLT)?',
        answer:
          'No. Stamp Duty Land Tax (England/NI), LBTT (Scotland), and LTT (Wales) vary by UK nation and buyer status—check GOV.UK for current thresholds.',
      },
    ],
    officialLinks: [
      {label: 'MoneyHelper Mortgage Guide', url: 'https://www.moneyhelper.org.uk/en/homes/buying-a-home'},
      {label: 'GOV.UK Stamp Duty Land Tax', url: 'https://www.gov.uk/stamp-duty-land-tax'},
    ],
  },
  {
    id: 'uk-salary-take-home',
    country: 'uk',
    kind: 'uk-take-home',
    slug: 'salary-take-home-calculator',
    path: '/uk/salary-take-home-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Salary Take-Home Calculator',
    shortDesc: '2026/27 UK net pay after Income Tax (rUK or Scotland), Class 1 NI, and pension contribution.',
    referenceYear: '2026/27 Tax Year (rUK & Scotland)',
    scopeNote:
      'Covers England/Wales/NI and Scottish Income Tax bands, £12,570 Personal Allowance tapering above £100,000, Class 1 Employee National Insurance (8% / 2%), and optional pension deduction (simplified relief). Excludes student loans (Plans 1/2/4/5/PG), Scottish/rUK tax codes other than standard 1257L, and benefits in kind.',
    formulaSummary: 'Take-Home = Gross − Pension − Income Tax − Class 1 Employee NI.',
    seoTitle: 'UK Salary Take-Home Calculator 2026/27 (rUK & Scotland) | infokit',
    seoDescription:
      'Calculate UK net take-home pay for 2026/27 across England, Wales, Northern Ireland, and Scotland including Class 1 National Insurance and Personal Allowance tapering.',
    keywords: ['uk salary', 'take home pay', '2026/27', 'scotland tax', 'national insurance'],
    faqs: [
      {
        question: 'Does this support Scottish Income Tax bands?',
        answer:
          'Yes. Switch the tax region selector between England / Wales / NI (rUK) and Scotland to apply the 2026/27 Scottish 19%–48% bands.',
      },
      {
        question: 'How does the Personal Allowance taper work above £100,000?',
        answer:
          'The £12,570 Personal Allowance reduces by £1 for every £2 of income above £100,000, reaching £0 at £125,140.',
      },
    ],
    officialLinks: [
      {label: 'GOV.UK Estimate Your Income Tax', url: 'https://www.gov.uk/estimate-income-tax'},
      {label: 'mygov.scot Scottish Income Tax', url: 'https://www.mygov.scot/scottish-income-tax'},
    ],
  },
  {
    id: 'uk-income-tax',
    country: 'uk',
    kind: 'uk-income-tax',
    slug: 'income-tax-calculator',
    path: '/uk/income-tax-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'UK Income Tax Calculator',
    shortDesc: '2026/27 UK Income Tax estimator for England/Wales/NI (20/40/45%) and Scotland (19–48%).',
    referenceYear: '2026/27 Tax Year (HMRC & Revenue Scotland)',
    scopeNote:
      'Applies standard £12,570 Personal Allowance (tapered above £100,000) and official 2026/27 bands for rUK and Scotland. Excludes Blind Person’s Allowance, Marriage Allowance, and Gift Aid band extensions.',
    formulaSummary: 'Taxable Income = max(0, Gross − Tapered Personal Allowance). Tax = Σ (Band slice × Rate).',
    seoTitle: 'UK Income Tax Calculator 2026/27 – rUK & Scotland | infokit',
    seoDescription:
      'Free UK Income Tax calculator for 2026/27 covering England/Wales/NI (20/40/45%), Scotland (19/20/21/42/45/48%), and Personal Allowance tapering.',
    keywords: ['uk income tax', 'hmrc tax bands', 'personal allowance', 'scottish tax'],
    faqs: [
      {
        question: 'When does Scottish Income Tax differ from rUK?',
        answer:
          'Scotland sets its own Income Tax bands (Starter 19% to Top 48%), while National Insurance remains identical across the UK.',
      },
      {
        question: 'Why does the effective rate rise sharply between £100,000 and £125,140?',
        answer:
          'Because the standard £12,570 Personal Allowance tapers by £1 for every £2 earned above £100,000, income in that band is taxed both directly and through lost tax-free allowance.',
      },
      {
        question: 'Does this calculator include National Insurance or student loan repayments?',
        answer:
          'No. This page isolates Income Tax only. Use the UK Salary Take-Home Calculator for combined Income Tax and Class 1 National Insurance estimates.',
      },
    ],
    officialLinks: [
      {label: 'GOV.UK Income Tax Rates', url: 'https://www.gov.uk/income-tax-rates'},
      {label: 'mygov.scot Scottish Income Tax', url: 'https://www.mygov.scot/scottish-income-tax'},
    ],
  },
  {
    id: 'uk-national-insurance',
    country: 'uk',
    kind: 'uk-ni',
    slug: 'national-insurance-calculator',
    path: '/uk/national-insurance-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'National Insurance Calculator',
    shortDesc: '2026/27 UK Class 1 Employee (8% / 2%) and Class 4 Self-Employed (6% / 2%) NI estimator.',
    referenceYear: '2026/27 Tax Year (HMRC)',
    scopeNote:
      'Covers standard Class 1 Employee NI (8% on £12,570–£50,270; 2% above £50,270) and Class 4 Self-Employed NI (6% on £12,570–£50,270; 2% above £50,270). Excludes Employer Class 1 secondary NI and special NI category letters.',
    formulaSummary: 'NI = Band (£12,570–£50,270) × Main Rate + Excess (>£50,270) × 2%.',
    seoTitle: 'UK National Insurance Calculator 2026/27 (Class 1 & Class 4) | infokit',
    seoDescription:
      'Calculate UK 2026/27 National Insurance contributions for employees (Class 1: 8% / 2%) and self-employed workers (Class 4: 6% / 2%).',
    keywords: ['national insurance', 'uk ni', 'class 1 ni', 'class 4 ni', 'hmrc'],
    faqs: [
      {
        question: 'What are the 2026/27 employee National Insurance rates?',
        answer:
          'Employees pay 0% up to £12,570/year, 8% between £12,570 and £50,270, and 2% on earnings above £50,270.',
      },
      {
        question: 'How does Class 4 National Insurance differ for self-employed workers?',
        answer:
          'On annual profits, self-employed Class 4 NI uses a 6% main rate between £12,570 and £50,270, and 2% above £50,270.',
      },
      {
        question: 'Are Scottish National Insurance thresholds different?',
        answer:
          'No. Although Income Tax bands differ in Scotland, National Insurance thresholds and rates apply UK-wide.',
      },
    ],
    officialLinks: [
      {label: 'GOV.UK National Insurance Rates', url: 'https://www.gov.uk/national-insurance-rates-letters'},
    ],
  },

  // ==================== GERMANY (DE) ====================
  {
    id: 'de-vat',
    country: 'de',
    kind: 'de-vat',
    slug: 'mehrwertsteuer-rechner',
    path: '/de/mehrwertsteuer-rechner/',
    status: 'available',
    categoryKey: 'vat-sales',
    name: 'Mehrwertsteuer Rechner',
    shortDesc: 'Netto ↔ Brutto mit 19 % Regelsteuersatz, 7 % ermäßigtem Satz oder individuellem Satz.',
    referenceYear: '2026 (19 % / 7 % USt.)',
    scopeNote:
      'Aktueller Regelsteuersatz 19 % sowie ermäßigter Satz 7 % (seit 01.01.2026 dauerhaft auch für Speisen in der Gastronomie; Getränke weiterhin 19 %).',
    formulaSummary: 'Brutto = Netto × (1 + Satz/100). Netto = Brutto ÷ (1 + Satz/100).',
    seoTitle: 'Mehrwertsteuer Rechner (19 % / 7 %) – Netto & Brutto | infokit',
    seoDescription:
      'Kostenloser Mehrwertsteuer-Rechner (MwSt. / USt.) für Deutschland. Berechnen Sie Netto, Umsatzsteuer und Brutto mit 19 %, 7 % oder individuellem Satz.',
    keywords: ['mehrwertsteuer', 'mwst', 'ust', 'netto brutto', '19%', '7%', 'umsatzsteuer'],
    faqs: [
      {
        question: 'Wann gilt in Deutschland 19 % und wann 7 % Mehrwertsteuer?',
        answer:
          'Der Regelsteuersatz von 19 % gilt für die meisten Waren, Dienstleistungen und Getränke. Der ermäßigte Satz von 7 % gilt u. a. für Grundnahrungsmittel, Bücher, Zeitungen, den ÖPNV sowie ab dem 01.01.2026 dauerhaft für Speisen in der Gastronomie.',
      },
      {
        question: 'Wie rechne ich die MwSt. aus dem Bruttobetrag heraus?',
        answer:
          'Teilen Sie den Bruttobetrag durch 1,19 (bei 19 %) bzw. 1,07 (bei 7 %), um den Nettobetrag zu erhalten. Die Differenz ergibt die enthaltene Umsatzsteuer.',
      },
      {
        question: 'Werden meine eingegebenen Beträge gespeichert?',
        answer:
          'Nein. Alle Berechnungen laufen vollständig lokal in Ihrem Browser ab.',
      },
    ],
    officialLinks: [
      {label: 'Bundesministerium der Finanzen', url: 'https://www.bundesfinanzministerium.de/'},
    ],
  },
  {
    id: 'de-salary-comparison',
    country: 'de',
    kind: 'de-salary-comparison',
    slug: 'gehaltsvergleich-rechner',
    path: '/de/gehaltsvergleich-rechner/',
    status: 'available',
    categoryKey: 'everyday',
    name: 'Gehaltsvergleich Rechner',
    shortDesc: 'Vergleichen Sie aktuelles und neues Bruttogehalt (Monat, Jahr, Stundenlohn & % Differenz).',
    referenceYear: '2026 (Brutto-Vergleich)',
    scopeNote:
      'Dieser Rechner vergleicht ausschließlich Bruttobeträge (inkl. 12–14 Monatsgehältern wie Urlaubs-/Weihnachtsgeld) vor Steuern und Sozialabgaben. Eine Netto-Berechnung hängt zusätzlich von Steuerklasse, Bundesland und Krankenkassen-Zusatzbeitrag ab.',
    formulaSummary: 'Jahresbrutto = Monatsbrutto × Anzahl Gehälter; Stundenlohn = Jahresbrutto ÷ (Wochenstunden × 52).',
    seoTitle: 'Gehaltsvergleich Rechner – Brutto Jahr, Monat & Stunde | infokit',
    seoDescription:
      'Vergleichen Sie zwei Brutto-Gehaltsangebote in Deutschland inklusive 13./14. Monatsgehalt, Jahresdifferenz, prozentualem Sprung und Stundenlohn.',
    keywords: ['gehaltsvergleich', 'brutto vergleich', '13. monatsgehalt', 'stundenlohn', 'gehaltserhöhung'],
    faqs: [
      {
        question: 'Warum berücksichtigt der Rechner 12 bis 14 Monatsgehälter?',
        answer:
          'In Deutschland enthalten Arbeitsverträge häufig Urlaubs- oder Weihnachtsgeld (13. oder 14. Monatsgehalt). Nur der Jahresbrutto-Vergleich macht zwei Angebote fair vergleichbar.',
      },
      {
        question: 'Enthält der Vergleich Steuern und Sozialversicherung?',
        answer:
          'Nein. Er zeigt transparent den Brutto-Unterschied vor Abzügen. Für eine verbindliche Netto-Schätzung nutzen Sie bitte den offiziellen BMF-Rechner.',
      },
      {
        question: 'Wie wird der effektive Stundenlohn berechnet?',
        answer:
          'Das Jahresbrutto wird durch (vereinbarte Wochenstunden × 52 Wochen) geteilt.',
      },
    ],
    officialLinks: [
      {label: 'BMF Lohn- und Einkommensteuerrechner', url: 'https://www.bmf-steuerrechner.de/'},
    ],
  },
  {
    id: 'de-brutto-netto',
    country: 'de',
    kind: 'coming-soon',
    slug: 'brutto-netto-rechner',
    path: '/de/brutto-netto-rechner/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: 'Brutto-Netto Rechner',
    shortDesc: 'Nettolohn nach Steuerklasse I–VI, Kirchensteuer & Sozialversicherung (in Prüfung).',
    referenceYear: '2026 (Prüfung läuft)',
    scopeNote:
      'Für den exakten Brutto-Netto-Abzug sind der amtliche BMF-Programmablaufplan (Lohnsteuer), Solidaritätszuschlag, Kirchensteuer nach Bundesland, kassenindividueller Zusatzbeitrag sowie Beitragsbemessungsgrenzen erforderlich.',
    plannedInputs: [
      'Bruttogehalt & Steuerklasse (I–VI)',
      'Bundesland (Kirchensteuer 8 % / 9 %), Kinderfreibetrag',
      'Krankenkassen-Zusatzbeitrag, Renten- & Pflegeversicherung',
    ],
    seoTitle: 'Brutto-Netto Rechner (Demnächst) | infokit Deutschland',
    seoDescription:
      'Geplanter Brutto-Netto-Rechner für Deutschland unter Berücksichtigung von Steuerklasse, Kirchensteuer und Sozialversicherungsbeiträgen.',
    keywords: ['brutto netto', 'steuerklasse', 'lohnsteuer', 'nettolohn'],
    faqs: [
      {
        question: 'Wo kann ich mein Nettogehalt schon heute verbindlich berechnen?',
        answer:
          'Nutzen Sie den offiziellen Lohn- und Einkommensteuerrechner des Bundesministeriums der Finanzen (Link unten).',
      },
    ],
    officialLinks: [
      {label: 'BMF Lohnsteuerrechner', url: 'https://www.bmf-steuerrechner.de/'},
    ],
  },
  {
    id: 'de-income-tax',
    country: 'de',
    kind: 'de-income-tax',
    slug: 'einkommensteuer-rechner',
    path: '/de/einkommensteuer-rechner/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Einkommensteuer Rechner (Näherung)',
    shortDesc: 'Orientierungsschätzung für Grundtarif & Splittingtarif 2026 (Grundfreibetrag 12.348 € / 24.696 €).',
    referenceYear: '2026 (Näherungsformel, ohne Soli/Kirchensteuer)',
    scopeNote:
      'Näherungsweise Berechnung mit dem Grundfreibetrag 2026 (12.348 € Einzel / 24.696 € Splitting). Es handelt sich nicht um den amtlichen BMF-Programmablaufplan (keine exakte Rundung der Progressionszonen, kein Solidaritätszuschlag, keine Kirchensteuer).',
    formulaSummary: 'Vereinfachte Zonen-Annäherung nach § 32a EStG (Splitting: Tarif(zvE ÷ 2) × 2).',
    seoTitle: 'Einkommensteuer Rechner 2026 (Grund- & Splittingtarif, Näherung) | infokit',
    seoDescription:
      'Näherungsrechner für die deutsche Einkommensteuer 2026 (Grundfreibetrag 12.348 €) mit Einzel- und Zusammenveranlagung (Splitting).',
    keywords: ['einkommensteuer', 'splittingtarif', 'grundfreibetrag 2026', 'estg'],
    faqs: [
      {
        question: 'Warum wird dieser Rechner als Näherung gekennzeichnet?',
        answer:
          'Die Progressionszonen sind mathematisch angenähert und enthalten weder Solidaritätszuschlag noch Kirchensteuer. Für eine verbindliche Berechnung nutzen Sie den amtlichen BMF-Steuerrechner.',
      },
    ],
    officialLinks: [
      {label: 'BMF Einkommensteuerrechner', url: 'https://www.bmf-steuerrechner.de/'},
    ],
  },
  {
    id: 'de-social-security',
    country: 'de',
    kind: 'de-social-security',
    slug: 'sozialversicherung-rechner',
    path: '/de/sozialversicherung-rechner/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Sozialversicherung Rechner 2026',
    shortDesc: 'Arbeitnehmeranteile für RV (9,3 %), AV (1,3 %), KV (7,3 % + ½ Zusatzbeitrag) & PV (1,8 % / +0,6 % kinderlos).',
    referenceYear: '2026 (BBG KV/PV 5.812,50 € · RV/AV 8.450 €)',
    scopeNote:
      'Berücksichtigt die Beitragsbemessungsgrenzen 2026 (KV/PV: 5.812,50 €/Monat; RV/AV: 8.450,00 €/Monat) sowie den Kinderlosenzuschlag (+0,6 %) in der Pflegeversicherung (ab 23 Jahren). Sonderregelungen für Sachsen, Midi-/Minijobs sowie Kinderabschläge ab 2 Kindern sind nicht abgebildet.',
    formulaSummary: 'Beitrag = min(Brutto, BBG) × Arbeitnehmer-Satz.',
    seoTitle: 'Sozialversicherung Rechner 2026 – KV, RV, PV & AV | infokit Deutschland',
    seoDescription:
      'Berechnen Sie die Arbeitnehmeranteile zur Sozialversicherung 2026 mit aktuellen BBG (5.812,50 € / 8.450 €), individuellem Zusatzbeitrag und Kinderlosenzuschlag.',
    keywords: ['sozialversicherung 2026', 'rentenversicherung', 'krankenversicherung', 'pflegeversicherung', 'bbg 2026'],
    faqs: [
      {
        question: 'Wie hoch sind die Beitragsbemessungsgrenzen 2026?',
        answer:
          '2026 liegen sie bei 5.812,50 € pro Monat (Kranken- und Pflegeversicherung) bzw. 8.450,00 € pro Monat (Renten- und Arbeitslosenversicherung).',
      },
    ],
    officialLinks: [
      {label: 'Deutsche Rentenversicherung', url: 'https://www.deutsche-rentenversicherung.de/'},
    ],
  },

  // ==================== JAPAN (JP) ====================
  {
    id: 'jp-consumption-tax',
    country: 'jp',
    kind: 'jp-consumption-tax',
    slug: 'consumption-tax-calculator',
    path: '/jp/consumption-tax-calculator/',
    status: 'available',
    categoryKey: 'vat-sales',
    name: '消費税計算',
    shortDesc: '標準税率10%・軽減税率8%に対応。税抜↔税込の切替と端数処理（切捨て・四捨五入）を選べます。',
    referenceYear: '2026（標準10%・軽減8%）',
    scopeNote:
      '一般の商品・外食等は標準税率10%、飲食料品のテイクアウト・宅配や定期購読の新聞（週2回以上）等は軽減税率8%が適用されます。端数処理（切捨て・四捨五入）は事業者のルールに合わせて選択してください。',
    formulaSummary: '税込 = 税抜 × (1 + 税率/100) ／ 税抜 = 税込 ÷ (1 + 税率/100)',
    seoTitle: '消費税計算ツール（10%・8% 軽減税率・税込/税抜） | infokit 日本',
    seoDescription:
      '無料の消費税計算ツール。標準税率10%・軽減税率8%に対応し、税抜価格から税込計算・税込価格からの逆算、端数処理の切替が可能です。',
    keywords: ['消費税', '軽減税率', '10%', '8%', '税込', '税抜', '逆算'],
    faqs: [
      {
        question: '標準税率10%と軽減税率8%の違いは何ですか？',
        answer:
          '一般商品・酒類・外食（イートイン含む）は10%、持ち帰り・宅配の飲食料品（酒類を除く）や一定の新聞は8%が適用されます。',
      },
      {
        question: '税込金額から税抜金額を逆算できますか？',
        answer:
          '「税込 → 税抜（内税計算）」を選ぶと、税込金額を1.10または1.08で割り、本体価格と消費税額を算出します。',
      },
      {
        question: '端数処理はどう設定すべきですか？',
        answer:
          '適格請求書（インボイス）等では事業者ごとに切捨て・四捨五入・切上げのいずれかを継続適用します。本ツールでは切捨てと四捨五入を比較できます。',
      },
    ],
    officialLinks: [
      {label: '国税庁 消費税の軽減税率制度', url: 'https://www.nta.go.jp/'},
    ],
  },
  {
    id: 'jp-mortgage',
    country: 'jp',
    kind: 'jp-mortgage',
    slug: 'mortgage-calculator',
    path: '/jp/mortgage-calculator/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: '住宅ローン計算',
    shortDesc: '元利均等返済・元金均等返済の毎月返済額、総利息、総返済額を日本円でシミュレーション。',
    referenceYear: '2026（標準返済算式）',
    scopeNote:
      '固定金利での元利均等返済・元金均等返済を比較できます。ボーナス返済、諸費用（事務手数料・登記費用）、団体信用生命保険の上乗せ金利、変動金利の将来見直しは含まれていません。',
    formulaSummary: '元利均等：毎月返済額 = 借入額 × [r(1+r)^n] ÷ [(1+r)^n − 1]（r = 年利÷12, n = 年数×12）',
    seoTitle: '住宅ローン計算シミュレーション（元利均等・元金均等） | infokit 日本',
    seoDescription:
      '無料の住宅ローン返済シミュレーター。元利均等返済と元金均等返済の毎月返済額・総利息・総返済額をブラウザ上で即座に計算します。',
    keywords: ['住宅ローン', '元利均等', '元金均等', '返済シミュレーション', '金利', '総利息'],
    faqs: [
      {
        question: '元利均等返済と元金均等返済の違いは何ですか？',
        answer:
          '元利均等返済は毎月の返済額が一定で資金計画が立てやすい方式です。元金均等返済は当初の負担が重いものの元金の減りが早く、同じ金利・期間では総利息が少なくなります。',
      },
      {
        question: 'ボーナス返済には対応していますか？',
        answer:
          '現在のバージョンは毎月均等の基本シミュレーションに特化しています。ボーナス払いを含む返済計画は金融機関の公式試算と併せてご確認ください。',
      },
      {
        question: '住宅ローン控除（減税）は含まれますか？',
        answer:
          '含まれません。適用条件や控除率は入居年・住宅性能・所得により異なるため、国税庁の最新案内をご参照ください。',
      },
    ],
    officialLinks: [
      {label: '住宅金融支援機構（フラット35）', url: 'https://www.flat35.com/'},
      {label: '国税庁 住宅ローン控除', url: 'https://www.nta.go.jp/'},
    ],
  },
  {
    id: 'jp-salary-take-home',
    country: 'jp',
    kind: 'coming-soon',
    slug: 'salary-take-home-calculator',
    path: '/jp/salary-take-home-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: '給与手取り計算',
    shortDesc: '所得税・住民税・社会保険料控除後の手取り額試算（検証中）。',
    referenceYear: '2026（法令・料率確認中）',
    scopeNote:
      '日本の手取り計算は、協会けんぽ・組合健保の都道府県別料率、介護保険（40歳以上）、厚生年金、雇用保険、所得税、前年度所得に基づく住民税、扶養控除等により大きく異なります。',
    plannedInputs: [
      '額面給与（月給・賞与）・年齢（40歳以上の介護保険判定）',
      '都道府県（健康保険料率）・業種（雇用保険料率）',
      '扶養親族数・社会保険以外の控除',
    ],
    seoTitle: '給与手取り計算（準備中） | infokit 日本',
    seoDescription:
      '所得税・住民税・健康保険・厚生年金・雇用保険を考慮した日本向け給与手取り計算ツール（現在、料率検証中）。',
    keywords: ['手取り', '給与計算', '住民税', '社会保険料', '額面'],
    faqs: [
      {
        question: 'なぜ現在「準備中」になっているのですか？',
        answer:
          '都道府県別の健康保険料率や住民税・所得税の最新控除改正を正確に検証してから公開する方針のためです。',
      },
    ],
    officialLinks: [
      {label: '国税庁 タックスアンサー', url: 'https://www.nta.go.jp/'},
      {label: '全国健康保険協会（協会けんぽ）', url: 'https://www.kyoukaikenpo.or.jp/'},
    ],
  },
  {
    id: 'jp-income-tax',
    country: 'jp',
    kind: 'jp-income-tax',
    slug: 'income-tax-calculator',
    path: '/jp/income-tax-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: '所得税計算（令和8年 / 2026年基準）',
    shortDesc: '令和8年改正の給与所得控除（最低74万円）・基礎控除（最大104万円）・7段階税率・復興特別所得税2.1%で試算。',
    referenceYear: '2026（令和8年税制基準）',
    scopeNote:
      '令和8年（2026年）税制改正に基づく給与所得控除（最低74万円・上限195万円）および基礎控除（最大104万円・所得金額による段階判定）を反映し、7段階の所得税率（5%〜45%）と復興特別所得税（2.1%）を試算します。扶養控除・配偶者控除・住宅ローン控除・ふるさと納税等は「その他控除」に手動入力してください。',
    formulaSummary: '課税所得 = max(0, 給与所得 − 基礎控除 − 社会保険料・その他控除)；税額 = 速算税額 × 1.021（100円未満切捨て目安）',
    seoTitle: '所得税計算（令和8年 / 2026年基準・基礎控除104万円対応） | infokit 日本',
    seoDescription:
      '令和8年（2026年）の給与所得控除・基礎控除改正と復興特別所得税2.1%に対応した無料所得税シミュレーター。',
    keywords: ['所得税', '令和8年', '2026年', '基礎控除', '給与所得控除', '復興特別所得税'],
    faqs: [
      {
        question: '令和8年（2026年）改正で変わった点は何ですか？',
        answer:
          '給与所得控除の最低保障額引き上げ（74万円）と、合計所得金額に応じた基礎控除の拡充（最大104万円）が本計算エンジンに反映されています。',
      },
      {
        question: '復興特別所得税は含まれていますか？',
        answer: 'はい、基準所得税額に対して2.1%を加算した概算合計額を表示しています。',
      },
    ],
    officialLinks: [
      {label: '国税庁（NTA）', url: 'https://www.nta.go.jp/'},
    ],
  },
  {
    id: 'jp-social-insurance',
    country: 'jp',
    kind: 'coming-soon',
    slug: 'social-insurance-calculator',
    path: '/jp/social-insurance-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: '年金・社会保険料計算',
    shortDesc: '健康保険・介護保険・厚生年金・雇用保険料の試算（検証中）。',
    referenceYear: '2026（料率確認中）',
    scopeNote:
      '標準報酬月額等級表、協会けんぽ都道府県別保険料率、雇用保険料率の最新改定を確認した上で公開予定です。',
    plannedInputs: [
      '標準報酬月額・加入地域（都道府県）',
      '年齢区分（介護保険第2号被保険者該当有無）・事業区分',
    ],
    seoTitle: '年金・社会保険料計算（準備中） | infokit 日本',
    seoDescription:
      '健康保険・厚生年金・雇用保険・介護保険の料率確認後に公開予定の計算ツールです。',
    keywords: ['社会保険料', '厚生年金', '健康保険', '雇用保険', '標準報酬月額'],
    faqs: [
      {
        question: '最新の保険料額表はどこで確認できますか？',
        answer:
          '日本年金機構および協会けんぽの公式サイトで都道府県別の最新表を確認できます。',
      },
    ],
    officialLinks: [
      {label: '日本年金機構', url: 'https://www.nenkin.go.jp/'},
      {label: '厚生労働省', url: 'https://www.mhlw.go.jp/'},
    ],
  },
  ...GLOBAL_TOOLS_PHASE2,
];

export function getGlobalToolsByCountry(country: RegionalCountryCode): GlobalToolDefinition[] {
  return GLOBAL_TOOLS_CATALOG.filter((tool) => tool.country === country);
}

export function getGlobalToolByPath(normalizedPath: string): GlobalToolDefinition | undefined {
  const withTrailing = normalizedPath.endsWith('/') ? normalizedPath : `${normalizedPath}/`;
  return GLOBAL_TOOLS_CATALOG.find((tool) => tool.path === withTrailing);
}

export function getGlobalToolById(id: string): GlobalToolDefinition | undefined {
  return GLOBAL_TOOLS_CATALOG.find((tool) => tool.id === id);
}
