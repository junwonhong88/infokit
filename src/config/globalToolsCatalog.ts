import type {GlobalCountryCode, OfficialAgencyLink} from './globalCountries';
import type {GlobalToolCategoryKey} from './globalTranslations';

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
    name: 'Mortgage Calculator',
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
    name: 'Tip Calculator',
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
    kind: 'coming-soon',
    slug: 'paycheck-calculator',
    path: '/us/paycheck-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: 'Paycheck Calculator',
    shortDesc: 'Net take-home pay across federal, FICA, and state withholding (in verification).',
    referenceYear: '2026 (Verification pending)',
    scopeNote:
      'U.S. paycheck withholding depends on W-4 filing status, pay frequency, pre-tax deductions (401(k), HSA, health insurance), FICA caps, and 50 distinct state/local tax systems. This tool is pending full table verification.',
    plannedInputs: [
      'Annual salary or hourly wage & pay frequency (weekly, biweekly, semi-monthly, monthly)',
      'State & local jurisdiction (including no-income-tax states)',
      'Federal W-4 filing status & pre-tax deductions (401(k), HSA, FSA)',
    ],
    seoTitle: 'US Paycheck Calculator (Coming Soon) | infokit',
    seoDescription:
      'Planned U.S. paycheck take-home calculator covering federal, FICA, and state tax withholding rules. Currently in official table verification.',
    keywords: ['paycheck', 'take-home pay', 'w-4', 'fica', 'state withholding'],
    faqs: [
      {
        question: 'Why is the U.S. Paycheck Calculator marked as coming soon?',
        answer:
          'We verify official IRS Publication 15-T withholding tables and state revenue formulas before launching so we never display unverified net pay figures.',
      },
      {
        question: 'Where can I check official federal withholding right now?',
        answer:
          'Use the official IRS Tax Withholding Estimator linked below for authoritative federal paycheck estimates.',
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
    kind: 'coming-soon',
    slug: 'income-tax-calculator',
    path: '/us/income-tax-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: 'Income Tax Calculator',
    shortDesc: 'Federal & state annual income tax estimator (in verification).',
    referenceYear: '2026 (Verification pending)',
    scopeNote:
      'Federal marginal tax brackets, standard vs. itemized deductions, tax credits, and state income tax rules vary by filing status and tax year. Pending official IRS bracket verification.',
    plannedInputs: [
      'Filing status (Single, Married Filing Jointly, Head of Household)',
      'Gross income & above-the-line adjustments',
      'Standard vs. itemized deductions & state of residence',
    ],
    seoTitle: 'US Income Tax Calculator (Coming Soon) | infokit',
    seoDescription:
      'Planned U.S. federal and state income tax estimator. Currently pending verification of official IRS tax year brackets and deductions.',
    keywords: ['income tax', 'federal tax', 'irs brackets', 'tax refund'],
    faqs: [
      {
        question: 'Will this calculator cover state income taxes too?',
        answer:
          'Planned scope starts with verified federal tax brackets and standard deduction, followed by major state income tax schedules.',
      },
      {
        question: 'Where can I find authoritative federal tax brackets?',
        answer:
          'Visit IRS.gov for official annual revenue procedures and tax bracket schedules.',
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
    name: 'Mortgage Calculator',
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
    kind: 'coming-soon',
    slug: 'salary-take-home-calculator',
    path: '/uk/salary-take-home-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: 'Salary Take-Home Calculator',
    shortDesc: 'Net pay after Income Tax, National Insurance, and student loan (in verification).',
    referenceYear: '2026/27 Tax Year (Verification pending)',
    scopeNote:
      'Take-home pay in the UK differs between England/Wales/Northern Ireland and Scotland, plus tax code allowances, Class 1 National Insurance, pension contributions, and student loan plans (Plan 1/2/4/5 & Postgraduate).',
    plannedInputs: [
      'Annual gross salary & UK tax region (England/Wales/NI vs. Scotland)',
      'Tax code, pension contribution %, and student loan plan',
      'Pay frequency (annual, monthly, weekly)',
    ],
    seoTitle: 'UK Salary Take-Home Calculator (Coming Soon) | infokit',
    seoDescription:
      'Planned UK net pay calculator accounting for Scotland vs. rUK Income Tax bands, National Insurance, and pension contributions.',
    keywords: ['uk salary', 'take home pay', 'paye', 'scotland tax', 'national insurance'],
    faqs: [
      {
        question: 'Why does Scotland affect UK take-home pay?',
        answer:
          'The Scottish Parliament sets its own Income Tax rates and bands separate from England, Wales, and Northern Ireland, while National Insurance rates remain UK-wide.',
      },
      {
        question: 'Where can I check official UK take-home pay today?',
        answer:
          'Use HMRC’s official Estimate your Income Tax tool on GOV.UK linked below.',
      },
    ],
    officialLinks: [
      {label: 'GOV.UK Estimate Your Income Tax', url: 'https://www.gov.uk/estimate-income-tax'},
    ],
  },
  {
    id: 'uk-income-tax',
    country: 'uk',
    kind: 'coming-soon',
    slug: 'income-tax-calculator',
    path: '/uk/income-tax-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: 'Income Tax Calculator',
    shortDesc: 'UK Income Tax bands for England/Wales/NI and Scotland (in verification).',
    referenceYear: '2026/27 Tax Year (Verification pending)',
    scopeNote:
      'Verifying Personal Allowance tapering rules above £100,000 and devolved Scottish Income Tax bands before release.',
    plannedInputs: [
      'Taxable annual income & tax region',
      'Personal Allowance / tax code adjustments',
    ],
    seoTitle: 'UK Income Tax Calculator (Coming Soon) | infokit',
    seoDescription:
      'Planned UK Income Tax calculator for HMRC current tax year bands across England, Wales, Northern Ireland, and Scotland.',
    keywords: ['uk income tax', 'hmrc tax bands', 'personal allowance', 'scottish tax'],
    faqs: [
      {
        question: 'Where can I check current UK Income Tax rates?',
        answer:
          'Official rates and bands for both rUK and Scotland are maintained on GOV.UK.',
      },
    ],
    officialLinks: [
      {label: 'GOV.UK Income Tax Rates', url: 'https://www.gov.uk/income-tax-rates'},
    ],
  },
  {
    id: 'uk-national-insurance',
    country: 'uk',
    kind: 'coming-soon',
    slug: 'national-insurance-calculator',
    path: '/uk/national-insurance-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: 'National Insurance Calculator',
    shortDesc: 'Employee Class 1 & self-employed NI contribution estimator (in verification).',
    referenceYear: '2026/27 Tax Year (Verification pending)',
    scopeNote:
      'Pending verification of current HMRC Primary Threshold, Upper Earnings Limit, and Class 1 / Class 4 contribution percentages.',
    plannedInputs: [
      'Employment type (Employee Class 1 / Self-employed)',
      'Gross earnings & pay period',
    ],
    seoTitle: 'UK National Insurance Calculator (Coming Soon) | infokit',
    seoDescription:
      'Planned UK National Insurance (NI) contribution calculator aligned with official HMRC thresholds.',
    keywords: ['national insurance', 'uk ni', 'class 1 ni', 'hmrc'],
    faqs: [
      {
        question: 'Where are official National Insurance rates published?',
        answer:
          'See GOV.UK for current Class 1, Class 2, Class 3, and Class 4 NI rates and thresholds.',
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
    kind: 'coming-soon',
    slug: 'einkommensteuer-rechner',
    path: '/de/einkommensteuer-rechner/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: 'Einkommensteuer Rechner',
    shortDesc: 'Grundtarif & Splittingtarif nach § 32a EStG (in Prüfung).',
    referenceYear: '2026 (Prüfung läuft)',
    scopeNote:
      'Wird erst nach vollständiger Verifizierung der aktuellen Grundfreibeträge und Tarifzonen gemäß § 32a EStG freigeschaltet.',
    plannedInputs: [
      'Zu versteuerndes Einkommen (zvE)',
      'Veranlagungsart (Einzel- / Zusammenveranlagung)',
    ],
    seoTitle: 'Einkommensteuer Rechner (Demnächst) | infokit Deutschland',
    seoDescription:
      'Geplanter Einkommensteuerrechner für Deutschland nach aktuellem EStG-Tarif.',
    keywords: ['einkommensteuer', 'splittingtarif', 'grundfreibetrag', 'estg'],
    faqs: [
      {
        question: 'Welche offizielle Quelle gilt für die Einkommensteuer?',
        answer:
          'Der amtliche Tarifrechner steht kostenlos unter bmf-steuerrechner.de bereit.',
      },
    ],
    officialLinks: [
      {label: 'BMF Einkommensteuerrechner', url: 'https://www.bmf-steuerrechner.de/'},
    ],
  },
  {
    id: 'de-social-security',
    country: 'de',
    kind: 'coming-soon',
    slug: 'sozialversicherung-rechner',
    path: '/de/sozialversicherung-rechner/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: 'Sozialversicherung Rechner',
    shortDesc: 'Renten-, Kranken-, Pflege- und Arbeitslosenversicherung (in Prüfung).',
    referenceYear: '2026 (Prüfung läuft)',
    scopeNote:
      'Erfordert verifizierte aktuelle Beitragssätze, Zusatzbeiträge, Kinderlosenzuschlag in der Pflegeversicherung sowie Beitragsbemessungsgrenzen.',
    plannedInputs: [
      'Monatsbrutto & Beschäftigungsart',
      'Krankenkassen-Zusatzbeitrag & Kinderzahl',
    ],
    seoTitle: 'Sozialversicherung Rechner (Demnächst) | infokit Deutschland',
    seoDescription:
      'Geplanter Sozialversicherungsrechner für Arbeitnehmer- und Arbeitgeberanteile in Deutschland.',
    keywords: ['sozialversicherung', 'rentenversicherung', 'krankenversicherung', 'pflegeversicherung'],
    faqs: [
      {
        question: 'Wo finde ich aktuelle Sozialversicherungswerte?',
        answer:
          'Aktuelle Rechengrößen und Beitragssätze veröffentlichen u. a. die Deutsche Rentenversicherung und das BMAS.',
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
    kind: 'coming-soon',
    slug: 'income-tax-calculator',
    path: '/jp/income-tax-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: '所得税計算',
    shortDesc: '給与所得控除・基礎控除・復興特別所得税を含む試算（検証中）。',
    referenceYear: '2026（法令・料率確認中）',
    scopeNote:
      '最新の基礎控除・給与所得控除改正および各種所得控除・税額控除を検証中です。',
    plannedInputs: [
      '年間収入（給与・事業）・各種所得控除',
      '扶養控除・配偶者控除・社会保険料控除',
    ],
    seoTitle: '所得税計算（準備中） | infokit 日本',
    seoDescription:
      '最新税制の検証後に公開予定の日本向け所得税計算ツールです。',
    keywords: ['所得税', '確定申告', '基礎控除', '給与所得控除'],
    faqs: [
      {
        question: '最新の所得税率表はどこで確認できますか？',
        answer:
          '国税庁公式サイトの「所得税の税率」ページにて最新情報をご確認いただけます。',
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
