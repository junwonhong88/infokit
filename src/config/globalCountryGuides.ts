import type {RegionalCountryCode} from './globalCountries';

export interface CountryGuideCard {
  heading: string;
  body: string;
}

export interface CountryGuideSource {
  label: string;
  url: string;
}

export interface CountryHomeGuide {
  title: string;
  subtitle: string;
  referenceYear: string;
  supportedSummary: string;
  notSupportedSummary: string;
  cards: CountryGuideCard[];
  scopeNote: string;
  sources: CountryGuideSource[];
}

/**
 * Country-specific homepage overview sections for English global editions.
 * Strictly aligned with actual live calculators and verified official agency rules
 * (checked 2026-12-28).
 */
export const ENGLISH_COUNTRY_HOME_GUIDES: Partial<Record<RegionalCountryCode, CountryHomeGuide>> = {
  us: {
    title: 'U.S. Tax, Paycheck & Housing Guide',
    subtitle:
      'How the live infokit US calculators handle federal rules, state differences, and 2026 retirement contribution limits.',
    referenceYear: '2026 tax year (Jan 1 – Dec 31, 2026)',
    supportedSummary:
      'Federal income tax (single, married filing jointly, head of household), FICA (Social Security cap $184,500 at 6.2%, Medicare 1.45%), pre-tax 401(k) deferral ($24,500 base; +$8,000 standard 50+ catch-up), 9 no-income-tax + 4 flat-rate states (PA, NC, CO, IL), user-entered sales/property tax, mortgage P&I/HOA, and tip splitting.',
    notSupportedSummary:
      'Progressive state income tax brackets, local city wage taxes, itemized deductions, AMT, tax credits, Additional Medicare Tax (0.9% over $200k single), the SECURE 2.0 ages 60–63 higher 401(k) catch-up ($11,250) input, and the 2026 mandatory Roth catch-up rule above $150,000 prior-year FICA wages.',
    cards: [
      {
        heading: 'Paycheck, Federal Tax & 2026 401(k) Limits',
        body: 'The Paycheck Calculator combines 2026 IRS federal income tax brackets (standard deduction $16,100 single / $32,200 MFJ / $24,150 HoH), FICA withholding, pre-tax 401(k) deferrals, and verified states. Under 2026 IRS guidelines, the elective deferral limit is $24,500, standard catch-up (ages 50–59 and 64+) is $8,000 ($32,500 total), and the SECURE 2.0 higher catch-up for ages 60–63 is $11,250 ($35,750 total). Note: our 401(k) calculator currently models the $24,500 base and $8,000 standard catch-up only—it does not yet toggle the $11,250 ages 60–63 limit or the 2026 mandatory Roth catch-up rule for participants earning over $150,000 in prior-year FICA wages.',
      },
      {
        heading: 'Federal vs. State Tax Differences',
        body: 'Federal income tax applies nationwide while state rules differ sharply. Our State Income Tax Calculator covers verified 2026 rules strictly for the 9 no-income-tax states (AK, FL, NH, NV, SD, TN, TX, WA, WY) and 4 flat-rate states (PA 3.07%, NC 3.99%, CO 4.40%, IL 4.95%). Progressive state brackets and local wage taxes are excluded so no unverified figures are displayed.',
      },
      {
        heading: 'Practical U.S. Use Cases',
        body: 'Compare job offers using net take-home pay estimates, verify sales tax on receipts with your local combined rate, estimate monthly mortgage P&I alongside property tax, insurance, and HOA dues, check annual property tax from assessed value, or split restaurant bills with pre-tax or post-tax tips.',
      },
    ],
    scopeNote:
      'All estimates run locally in your browser using 2026 reference parameters and user-entered local rates. Always confirm final filings, retirement plan eligibility, and Roth catch-up rules with the IRS, SSA, or your state revenue agency.',
    sources: [
      {label: 'IRS Official Website', url: 'https://www.irs.gov/'},
      {label: 'Social Security Administration (SSA)', url: 'https://www.ssa.gov/'},
      {label: 'Consumer Financial Protection Bureau', url: 'https://www.consumerfinance.gov/'},
    ],
  },
  uk: {
    title: 'UK Tax Year 2026/27 Guide',
    subtitle:
      'Key distinctions built into the live infokit UK Income Tax, National Insurance, salary, and property estimators.',
    referenceYear: '2026/27 tax year (6 Apr 2026 – 5 Apr 2027)',
    supportedSummary:
      'Personal Allowance (£12,570, tapered by £1 per £2 above £100,000), rUK (20%/40%/45%) and Scotland (19%–48%) Income Tax bands, Class 1 Employee NI (8% / 2%) and Class 4 Self-Employed NI (6% / 2%), workplace pension contributions, HMRC VAT (20%/5%/0%), England & NI SDLT residential bands (incl. FTB, additional +5%, non-resident +2%), and GBP mortgage comparison.',
    notSupportedSummary:
      'Scottish LBTT, Welsh LTT, student loan repayments, emergency or non-standard PAYE tax codes, Marriage Allowance, and benefits-in-kind (P11D) adjustments.',
    cards: [
      {
        heading: 'PAYE-Style Take-Home & Income Tax',
        body: 'The Salary Take-Home Calculator and UK Income Tax Calculator estimate annual and monthly deductions under 2026/27 HMRC bands for England, Wales, and Northern Ireland (£12,571–£50,270 at 20%, £50,271–£125,140 at 40%, over £125,140 at 45%) as well as Revenue Scotland bands (19%–48%). They provide a baseline for standard tax codes alongside optional workplace pension contributions.',
      },
      {
        heading: 'National Insurance & Workplace Pension',
        body: 'Our National Insurance Calculator models Class 1 Employee contributions (8% between £12,570 and £50,270; 2% above £50,270) and Class 4 Self-Employed contributions (6% / 2% on profits). The Workplace Pension Calculator reviews monthly and annual employee and employer auto-enrolment contributions and long-term pot projections.',
      },
      {
        heading: 'Practical UK Use Cases',
        body: 'Review net pay after a salary raise or pension percentage change, check HMRC VAT inclusive or exclusive totals at 20%, 5%, or 0%, compare repayment versus interest-only mortgages in GBP (£), and estimate England & Northern Ireland residential SDLT (0% up to £125k, 2% to £250k, 5% to £925k, 10% to £1.5m, 12% above).',
      },
    ],
    scopeNote:
      'These estimators are for planning only and assume standard tax codes. Confirm official liabilities, Scottish/Welsh property taxes, and payroll deductions with HMRC, Revenue Scotland, or MoneyHelper.',
    sources: [
      {label: 'GOV.UK Income Tax Rates', url: 'https://www.gov.uk/income-tax-rates'},
      {label: 'GOV.UK National Insurance Rates', url: 'https://www.gov.uk/national-insurance-rates-letters'},
      {label: 'GOV.UK Stamp Duty Land Tax (SDLT)', url: 'https://www.gov.uk/stamp-duty-land-tax'},
      {label: 'mygov.scot Scottish Income Tax', url: 'https://www.mygov.scot/scottish-income-tax'},
    ],
  },
  ca: {
    title: 'Canada Tax & Financial Planning Guide',
    subtitle:
      'Clear separation between live 2026 federal estimators and provincial payroll items currently under verification.',
    referenceYear: '2026 tax year (Jan 1 – Dec 31, 2026)',
    supportedSummary:
      '2026 CRA federal income tax brackets (14%–33%) with income-tested Basic Personal Amount ($16,452 max to $14,829 min at 14% credit rate), verified GST/HST/PST/QST sales tax rates for all 13 provinces and territories (incl. NS 14%, QC 14.975%), 2026 RRSP room (18% of prior-year earned income up to $33,810), and CAD mortgage payments.',
    notSupportedSummary:
      'Provincial/territorial income tax brackets, surtaxes, and net take-home Paycheque deductions (CPP/QPP and EI) — both remain paused in verification and are not yet published.',
    cards: [
      {
        heading: 'Federal vs. Provincial Tax Scope',
        body: 'Canadian income tax is split between the federal government and each province or territory. Today, infokit Canada provides a live 2026 Federal Tax Calculator using CRA brackets (14% up to $58,523; 20.5% to $117,045; 26% to $181,440; 29% to $258,482; 33% above) and the Basic Personal Amount (BPA). Provincial and territorial income tax brackets remain in verification and are not yet published.',
      },
      {
        heading: 'CPP, EI & Paycheque Status',
        body: 'Take-home pay in Canada also depends on Canada Pension Plan (CPP) or Quebec Pension Plan (QPP) contributions and Employment Insurance (EI) premiums. Our Paycheque Calculator covering CPP/QPP, EI, and combined federal-provincial withholding is currently paused in verification so unverified payroll deductions are never displayed.',
      },
      {
        heading: 'Practical Live Canadian Use Cases',
        body: 'Use the verified GST/HST/PST/QST Calculator across all 13 provinces and territories (including Ontario HST 13%, Nova Scotia HST 14%, and Quebec GST 5% + QST 9.975%), estimate 2026 RRSP contribution room (up to the $33,810 CRA cap), and compare Canadian mortgage payments and total interest in CAD ($).',
      },
    ],
    scopeNote:
      'Because provincial tax brackets, surtaxes, CPP/QPP, and EI tables are still in verification, treat live federal tax outputs as federal-only estimates. Confirm official returns and payroll deductions with the Canada Revenue Agency (CRA) or Revenu Québec.',
    sources: [
      {label: 'Canada Revenue Agency (CRA)', url: 'https://www.canada.ca/en/revenue-agency.html'},
      {label: 'CRA GST/HST Provincial Rates', url: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate.html'},
      {label: 'Financial Consumer Agency of Canada', url: 'https://www.canada.ca/en/financial-consumer-agency.html'},
    ],
  },
  au: {
    title: 'Australia Income Tax, Medicare & Super Guide',
    subtitle:
      'How the live infokit Australia tools reflect 2025–26 and 2026–27 ATO thresholds alongside everyday AUD estimates.',
    referenceYear: '2025–26 & 2026–27 financial years (1 Jul 2025 – 30 Jun 2027)',
    supportedSummary:
      'ATO Stage 3 resident income tax brackets for both 2025–26 (16% second bracket) and 2026–27 (legislated 15% second bracket), standard 2% Medicare levy, 12.0% Superannuation Guarantee (with 2026–27 annual maximum super contribution base of $270,830), 10% GST (incl. 1/11th extraction), and P&I home loan repayments.',
    notSupportedSummary:
      'Dedicated per-pay-cycle PAYG withholding table schedules, Medicare Levy Surcharge (MLS), low-income Medicare phase-ins, LITO/SAPTO offsets, HELP/HECS repayments, salary sacrifice, and offset-account mortgage modelling.',
    cards: [
      {
        heading: 'PAYG Context & Legislated Income Tax',
        body: 'While employers withhold tax per pay cycle under Pay As You Go (PAYG), annual resident income tax determines overall liability. The Australia Income Tax Calculator compares ATO Stage 3 resident brackets for 2025–26 ($18,201–$45,000 at 16%) and 2026–27 ($18,201–$45,000 at 15%), excluding the Medicare levy. A dedicated per-pay-cycle PAYG withholding table calculator is not currently offered.',
      },
      {
        heading: 'Medicare Levy (2%)',
        body: 'Most Australian residents also pay the standard 2% Medicare levy on taxable income. Our Medicare Levy Calculator estimates this standard 2% charge in AUD ($) separately from income tax brackets so you can plan for the combined annual obligation.',
      },
      {
        heading: 'Superannuation Guarantee (12%) & Everyday Checks',
        body: 'The Superannuation Guarantee Calculator computes employer SG contributions at the 12.0% rate for 2025–26 and 2026–27, using the 2026–27 ATO annual maximum super contribution base of $270,830 (introduced alongside Payday Super from 1 July 2026). Pair these with the 10% GST Calculator and the Home Loan Calculator.',
      },
    ],
    scopeNote:
      'Estimates reflect standard resident rules only. Confirm official tax assessments, Payday Super compliance, and lending terms with the ATO, Services Australia, or Moneysmart.',
    sources: [
      {label: 'ATO Individual Income Tax Rates', url: 'https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents'},
      {label: 'ATO Official Website', url: 'https://www.ato.gov.au/'},
      {label: 'Services Australia', url: 'https://www.servicesaustralia.gov.au/'},
      {label: 'Moneysmart (ASIC)', url: 'https://moneysmart.gov.au/'},
    ],
  },
  in: {
    title: 'India New Regime Tax, GST & EPF Guide',
    subtitle:
      'Overview of the live infokit India calculators for FY 2025–26 / 2026–27 tax planning, indirect tax slabs, and monthly loans.',
    referenceYear: 'FY 2025–26 / 2026–27 (1 Apr 2025 – 31 Mar 2027)',
    supportedSummary:
      'New Tax Regime slabs (0/5/10/15/20/25/30% up to and above ₹24 lakh), ₹75,000 salaried standard deduction, Section 87A rebate (up to ₹60,000 for taxable income ≤ ₹12 lakh), 4% Health & Education Cess, GST slabs (0%/5%/12%/18%/28% with CGST/SGST 50-50 split), EPF 12% / 8.33% EPS / 3.67% EPF breakdown, and reducing-balance Home Loan EMI.',
    notSupportedSummary:
      'Old Tax Regime exemptions (80C, 80D, HRA), marginal relief near ₹12 lakh, surcharges above ₹50 lakh, capital gains special rates, state-specific GST cesses, and the revised ₹25,000 EPFO statutory wage ceiling (effective 17 Sep 2026 — see caution below).',
    cards: [
      {
        heading: 'Income Tax (New Regime Only)',
        body: 'Our India Income Tax Calculator models FY 2025–26 / 2026–27 New Tax Regime slabs (Nil to ₹4L, 5% ₹4–8L, 10% ₹8–12L, 15% ₹12–16L, 20% ₹16–20L, 25% ₹20–24L, 30% above ₹24L), incorporating the ₹75,000 salaried standard deduction, Section 87A rebate (making normal salaried income up to ₹12,75,000 effectively zero slab tax), and 4% cess. Old Regime deductions are not modeled.',
      },
      {
        heading: 'GST Slabs & CGST / SGST Split',
        body: 'The India GST Calculator supports adding or removing tax across standard Indian slabs (0%, 5%, 12%, 18%, and 28%). It also displays a 50-50 split between Central GST (CGST) and State GST (SGST) for intra-state invoices formatted in INR (₹) with Indian digit grouping (lakhs and crores).',
      },
      {
        heading: 'EPF Statutory Ceiling Update & Home Loan EMI',
        body: 'Our EPF Calculator breaks down the 12% employee share, 8.33% employer EPS, and 3.67% employer EPF share. Important caution: the calculator’s optional EPS cap toggle still uses the historical ₹15,000/month ceiling (max ₹1,250 EPS), whereas India’s Ministry of Labour & Employment notified a revised statutory EPFO wage ceiling of ₹25,000/month effective 17 September 2026 (max ₹2,083 EPS). Verify payroll calculations against current EPFO rules. For housing loans, use the reducing-balance Home Loan EMI Calculator.',
      },
    ],
    scopeNote:
      'All tools provide indicative reference estimates only and do not constitute tax filing or investment advice. Always verify current tax slabs, marginal relief, and the updated EPFO wage ceiling with official Indian government portals.',
    sources: [
      {label: 'Income Tax Department of India', url: 'https://www.incometax.gov.in/'},
      {label: 'GST Portal (India)', url: 'https://www.gst.gov.in/'},
      {label: 'EPFO Official Portal', url: 'https://www.epfindia.gov.in/'},
    ],
  },
};
