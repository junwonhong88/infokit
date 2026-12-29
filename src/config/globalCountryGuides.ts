import type {RegionalCountryCode} from './globalCountries';

export interface CountryGuideCard {
  heading: string;
  body: string;
}

export interface CountryHomeGuide {
  title: string;
  subtitle: string;
  cards: CountryGuideCard[];
  scopeNote: string;
}

/**
 * Country-specific homepage overview sections for English global editions.
 * Strictly describes calculators that are actually live (or explicitly labels
 * items currently in verification).
 */
export const ENGLISH_COUNTRY_HOME_GUIDES: Partial<Record<RegionalCountryCode, CountryHomeGuide>> = {
  us: {
    title: 'U.S. Tax, Paycheck & Housing Guide',
    subtitle:
      'How the live infokit US calculators handle federal rules, state differences, and everyday financial checks.',
    cards: [
      {
        heading: 'Paycheck & Federal Income Tax',
        body: 'The Paycheck Calculator combines 2026 IRS federal income tax brackets, Social Security and Medicare (FICA) withholding, optional pre-tax 401(k) contributions, and verified state rates. For planning retirement contributions, the 401(k) Calculator tracks the 2026 IRS $24,500 elective deferral limit plus the $8,000 catch-up allowance for ages 50 and older.',
      },
      {
        heading: 'Federal vs. State Tax Differences',
        body: 'In the United States, federal income tax applies uniformly nationwide while state income taxes vary widely. Our State Income Tax Calculator currently covers verified 2026 rules for the 9 no-income-tax states and 4 flat-rate states only. Progressive state brackets and local city wage taxes are excluded so no unverified figures are shown.',
      },
      {
        heading: 'Practical U.S. Use Cases',
        body: 'Compare job offers using net take-home pay estimates, verify sales tax on receipts with your local combined rate, estimate monthly mortgage P&I alongside property tax, insurance, and HOA dues, check annual property tax from assessed home value, or split restaurant bills with pre-tax or post-tax tips.',
      },
    ],
    scopeNote:
      'All estimates run locally in your browser using 2026 reference parameters and user-entered local rates. They do not account for itemised deductions, AMT, tax credits, or progressive state brackets—confirm final filings with the IRS or your state revenue agency.',
  },
  uk: {
    title: 'UK Tax Year 2026/27 Guide',
    subtitle:
      'Key distinctions built into the live infokit UK Income Tax, National Insurance, salary, and property estimators.',
    cards: [
      {
        heading: 'PAYE-Style Take-Home & Income Tax',
        body: 'The Salary Take-Home Calculator and UK Income Tax Calculator estimate annual and monthly deductions under 2026/27 HMRC bands for England, Wales, and Northern Ireland (20%, 40%, 45%) as well as Revenue Scotland bands (19%–48%). They provide a clean baseline for standard tax codes alongside optional workplace pension contributions.',
      },
      {
        heading: 'National Insurance & Workplace Pension',
        body: 'Our National Insurance Calculator models both Class 1 Employee contributions (8% / 2%) for salaried staff and Class 4 Self-Employed contributions (6% / 2%) for sole traders. The Workplace Pension Calculator helps review auto-enrolment employee and employer monthly contributions and long-term pot projections.',
      },
      {
        heading: 'Practical UK Use Cases',
        body: 'Review net pay after a salary raise or pension percentage change, check HMRC VAT inclusive or exclusive totals at 20%, 5%, or 0%, compare repayment versus interest-only mortgages in GBP (£), and estimate England & Northern Ireland residential Stamp Duty Land Tax (SDLT) for standard, first-time buyer, additional, or non-resident purchases.',
      },
    ],
    scopeNote:
      'These estimators are for planning only and do not model Scottish LBTT, Welsh LTT, student loan repayments, emergency PAYE tax codes, or benefit-in-kind adjustments. Confirm official obligations with HMRC, Revenue Scotland, or MoneyHelper.',
  },
  ca: {
    title: 'Canada Tax & Financial Planning Guide',
    subtitle:
      'Clear separation between live 2026 federal estimators and provincial payroll items currently under verification.',
    cards: [
      {
        heading: 'Federal vs. Provincial Tax Scope',
        body: 'Canadian income tax is split between the federal government and each province or territory. Today, infokit Canada offers a live 2026 Federal Tax Calculator using CRA brackets (14%–33%) and the Basic Personal Amount (BPA) credit. Provincial and territorial income tax brackets remain in verification and are intentionally not yet published.',
      },
      {
        heading: 'CPP, EI & Paycheque Status',
        body: 'Take-home pay in Canada also depends on Canada Pension Plan (CPP) or Quebec Pension Plan (QPP) contributions and Employment Insurance (EI) premiums. Our Paycheque Calculator covering CPP/QPP, EI, and combined federal-provincial withholding is currently paused in verification so unverified payroll deductions are never shown.',
      },
      {
        heading: 'Practical Live Canadian Use Cases',
        body: 'Use the verified GST/HST/PST/QST Calculator across all 13 provinces and territories (including Nova Scotia 14% and Quebec 14.975%), estimate 2026 RRSP contribution room (18% of prior-year earned income up to the $33,810 CRA cap), and compare Canadian mortgage payments and total interest in CAD ($).',
      },
    ],
    scopeNote:
      'Because provincial tax brackets, surtaxes, CPP/QPP, and EI tables are still in verification, treat live federal tax outputs as federal-only estimates. Confirm official returns and payroll deductions with the Canada Revenue Agency (CRA) or Revenu Québec.',
  },
  au: {
    title: 'Australia Income Tax, Medicare & Super Guide',
    subtitle:
      'How the live infokit Australia tools reflect 2025–26 and 2026–27 ATO thresholds alongside everyday AUD estimates.',
    cards: [
      {
        heading: 'PAYG Context & Legislated Income Tax',
        body: 'While employers withhold tax per pay cycle under Pay As You Go (PAYG), annual resident income tax determines your overall liability. The Australia Income Tax Calculator compares 2025–26 and 2026–27 ATO Stage 3 resident brackets, including the legislated 2026–27 cut to the second bracket from 16% to 15%. A dedicated per-pay-cycle PAYG withholding table tool is not currently offered.',
      },
      {
        heading: 'Medicare Levy (2%)',
        body: 'Alongside income tax, most Australian residents pay the standard 2% Medicare levy on taxable income. Our Medicare Levy Calculator estimates this standard 2% charge in AUD ($) so you can budget for the combined annual tax picture separately from income tax brackets.',
      },
      {
        heading: 'Superannuation Guarantee (12%) & Everyday Checks',
        body: 'The Superannuation Guarantee Calculator computes employer SG contributions at the 12.0% rate for 2025–26 and 2026–27, capped at the annual SG earnings base. Pair these with the 10% GST Calculator (including 1/11th extraction) and the Australia Home Loan Calculator for principal-and-interest repayment scenarios.',
      },
    ],
    scopeNote:
      'Estimates cover standard resident rules and exclude the Medicare Levy Surcharge (MLS), low-income phase-ins, HELP/HECS study loan repayments, tax offsets, and salary-sacrifice rules. Confirm official figures with the ATO or Moneysmart.',
  },
  in: {
    title: 'India New Regime Tax, GST & EPF Guide',
    subtitle:
      'Overview of the live infokit India calculators for FY 2025–26 / 2026–27 tax planning, indirect tax slabs, and monthly loans.',
    cards: [
      {
        heading: 'Income Tax (New Regime Only)',
        body: 'Our India Income Tax Calculator models FY 2025–26 / 2026–27 New Tax Regime slabs, incorporating the ₹75,000 standard deduction, Section 87A rebate, and 4% health and education cess. Because Old Regime deductions (such as Section 80C, 80D, or HRA exemptions) are not modeled, compare results carefully if you opt for the Old Regime.',
      },
      {
        heading: 'GST Slabs & CGST / SGST Split',
        body: 'The India GST Calculator supports adding or removing tax across standard Indian slabs (0%, 5%, 12%, 18%, and 28%). It also displays a 50-50 split between Central GST (CGST) and State GST (SGST) for intra-state invoices formatted in INR (₹) with Indian digit grouping (lakhs and crores).',
      },
      {
        heading: 'Practical India Use Cases (EPF & Home Loan EMI)',
        body: 'Check monthly retirement contributions with the EPF Calculator—breaking down the 12% employee share, 8.33% employer EPS (with an optional ₹15,000 wage cap toggle), and 3.67% employer EPF share—and plan housing budgets with the reducing-balance Home Loan EMI Calculator showing monthly EMI and total interest.',
      },
    ],
    scopeNote:
      'All tools provide indicative reference estimates only and do not constitute tax filing or investment advice. Surcharges, capital gains, Old Regime exemptions, and state-specific GST cesses are outside scope—verify with the Income Tax Department, GST Council, or EPFO.',
  },
};
