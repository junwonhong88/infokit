import type {UnifiedGlobalCategoryId} from './utilityI18n';
import {PHASE3_TOOLS_CATALOG} from './phase3ToolsCatalog';
import {getCommonToolEnrichment} from './commonToolsEnrichment';

export type CommonToolCategory =
  | 'math'
  | 'date-time'
  | 'unit'
  | 'everyday-finance'
  | 'currency'
  | 'text-docs'
  | 'pdf-docs'
  | 'image-files'
  | 'developer'
  | 'time-utilities';

export interface CommonToolDefinition {
  id: string;
  slug: string;
  path: string;
  category: CommonToolCategory;
  unifiedCategory: Exclude<UnifiedGlobalCategoryId, 'all'>;
  name: string;
  shortDesc: string;
  formulaSummary: string;
  keywords: string[];
  seoTitle: string;
  seoDescription: string;
  faqs: Array<{question: string; answer: string}>;
  howToSteps?: string[];
  privacyNote?: string;
}

export const COMMON_TOOL_CATEGORIES: Array<{
  id: CommonToolCategory;
  label: string;
  description: string;
}> = [
  {
    id: 'currency',
    label: 'Currency Exchange',
    description: 'Live ECB reference rates via Frankfurter with timestamp and offline cache notice.',
  },
  {
    id: 'math',
    label: 'Basic Math & Business',
    description: 'Percentages, discounts, ratios, averages, fractions, markup, and profit margin.',
  },
  {
    id: 'date-time',
    label: 'Date & Time',
    description: 'Leap-year-safe date differences, age, working days, durations, and time zones.',
  },
  {
    id: 'unit',
    label: 'Unit Converters',
    description: 'Metric (SI) and Imperial conversions for length, weight, temperature, data, and more.',
  },
  {
    id: 'everyday-finance',
    label: 'Everyday & Finance',
    description: 'Tips, bill splitting, unit pricing, price comparison, tax, savings, and interest.',
  },
  {
    id: 'text-docs',
    label: 'Text Tools',
    description: 'Multilingual counters, line cleaners, diff compare, case converters, and safe Markdown preview.',
  },
  {
    id: 'pdf-docs',
    label: 'PDF & Document Tools',
    description: 'Browser-local PDF merge, split, rotate, extract, delete, convert, metadata, and TXT/CSV/JSON viewers.',
  },
  {
    id: 'image-files',
    label: 'Image & File Tools',
    description: 'Compress, resize, crop, convert JPG/PNG/WebP, inspect dimensions, and convert file sizes locally.',
  },
  {
    id: 'developer',
    label: 'Developer Tools',
    description: 'JSON, Base64, URL, UUID, Unix timestamp, Regex, Color, formatters, Web Crypto hash, and password tools.',
  },
  {
    id: 'time-utilities',
    label: 'QR, Random & Time Utilities',
    description: 'QR code generator/scanner, random pickers, team maker, color palettes, stopwatch, timer, and world clock.',
  },
];

const mk = (
  slug: string,
  category: CommonToolCategory,
  name: string,
  shortDesc: string,
  formulaSummary: string,
  keywords: string[],
  faqs: Array<{question: string; answer: string}>
): CommonToolDefinition => {
  const unifiedCategory: Exclude<UnifiedGlobalCategoryId, 'all'> =
    category === 'currency'
      ? 'finance-loans'
      : category === 'date-time'
        ? 'time-utilities'
        : category === 'unit'
          ? slug === 'data-storage-converter'
            ? 'image-files'
            : 'daily-life'
          : category === 'everyday-finance'
            ? 'daily-life'
            : category === 'math'
              ? 'daily-life'
              : category === 'text-docs' || category === 'pdf-docs'
                ? 'text-docs'
                : category === 'image-files'
                  ? 'image-files'
                  : category === 'developer'
                    ? 'developer'
                    : 'time-utilities';
  const enrich = getCommonToolEnrichment(slug);
  return {
    id: `common-${slug}`,
    slug,
    path: `/global/${slug}/`,
    category,
    unifiedCategory,
    name,
    shortDesc,
    formulaSummary,
    keywords,
    seoTitle: `${name} – Free Online Tool | infokit`,
    seoDescription:
      enrich?.seoDescription ??
      `${shortDesc} Free browser-based calculator with instant results and no sign-up.`,
    faqs: enrich?.faqs ?? faqs,
    howToSteps: enrich?.howToSteps,
  };
};

export const COMMON_TOOLS_CATALOG: CommonToolDefinition[] = [
  // Currency (1)
  mk(
    'currency-converter',
    'currency',
    'Currency Converter',
    'Convert between 16 major global currencies using live ECB reference rates.',
    'Converted Amount = Amount × (Target Rate ÷ Base Rate)',
    ['currency', 'exchange rate', 'fx', 'usd', 'eur', 'gbp', 'jpy', 'krw', 'cny', 'cad', 'aud', 'inr', 'brl'],
    [
      {
        question: 'Where do the exchange rates come from?',
        answer:
          'Rates are fetched directly from Frankfurter (api.frankfurter.app), which publishes free European Central Bank (ECB) reference exchange rates updated once per business day.',
      },
      {
        question: 'What happens if the API is temporarily unreachable?',
        answer:
          'If your browser previously loaded rates, the last saved snapshot is shown with a clear fallback warning. Otherwise an error notice is shown rather than fake placeholder rates.',
      },
    ]
  ),

  // Basic Math (8)
  mk('percentage-calculator', 'math', 'Percentage Calculator', 'Calculate X% of Y, plus add or subtract percentages.', 'Result = Base × (Percent ÷ 100)', ['percent', 'percentage', '% of'], [
    {question: 'How do you find a percentage of a number?', answer: 'Multiply the base number by the percentage and divide by 100.'},
  ]),
  mk('percentage-change-calculator', 'math', 'Percentage Change Calculator', 'Find percentage increase or decrease between two values.', 'Change (%) = ((New − Old) ÷ |Old|) × 100', ['percentage change', 'percent increase', 'percent decrease'], [
    {question: 'What if the starting value is 0?', answer: 'Percentage change from zero is mathematically undefined because division by zero is not possible.'},
  ]),
  mk('discount-calculator', 'math', 'Discount Calculator', 'Compute sale savings, discounted price, and optional sales tax.', 'Final = Price × (1 − Discount/100) × (1 + Tax/100)', ['discount', 'sale price', 'percent off'], [
    {question: 'Is tax applied before or after the discount?', answer: 'Most retail receipts apply percentage discounts first and calculate sales tax on the discounted subtotal.'},
  ]),
  mk('ratio-calculator', 'math', 'Ratio Calculator', 'Simplify A:B ratios, check shares, and scale proportionally.', 'Simplified = (A ÷ GCD) : (B ÷ GCD)', ['ratio', 'proportion', 'aspect ratio'], [
    {question: 'How do you simplify a ratio?', answer: 'Divide both numbers by their greatest common divisor (GCD).'},
  ]),
  mk('average-calculator', 'math', 'Average Calculator', 'Get mean, median, min, max, range, and standard deviation from a list.', 'Mean = Sum ÷ Count', ['average', 'mean', 'median', 'standard deviation'], [
    {question: 'How is median different from mean?', answer: 'The mean is the arithmetic average, while the median is the middle sorted value and is less affected by outliers.'},
  ]),
  mk('fraction-calculator', 'math', 'Fraction Calculator', 'Add, subtract, multiply, or divide two fractions in lowest terms.', 'a/b + c/d = (ad + bc) ÷ bd (reduced by GCD)', ['fraction', 'numerator', 'denominator'], [
    {question: 'Does this simplify improper fractions?', answer: 'Yes, results are reduced to lowest terms alongside their decimal equivalent.'},
  ]),
  mk('markup-calculator', 'math', 'Markup Calculator', 'Calculate selling price, profit, and equivalent gross margin from cost.', 'Selling Price = Cost × (1 + Markup%/100)', ['markup', 'cost plus', 'pricing'], [
    {question: 'How does markup differ from profit margin?', answer: 'Markup is profit divided by cost; profit margin is profit divided by selling price.'},
  ]),
  mk('profit-margin-calculator', 'math', 'Profit Margin Calculator', 'Calculate gross profit, margin %, and markup % from cost and revenue.', 'Margin (%) = ((Revenue − Cost) ÷ Revenue) × 100', ['profit margin', 'gross margin', 'revenue'], [
    {question: 'Can a business have a 50% markup and a 33.3% margin?', answer: 'Yes. Buying at $100 and selling at $150 is a 50% markup over cost and a 33.33% margin of revenue.'},
  ]),

  // Date & Time (8)
  mk('date-difference-calculator', 'date-time', 'Date Difference Calculator', 'Count exact years, months, weeks, and days between two dates (leap-year safe).', 'UTC day difference = |End − Start| ÷ 86,400,000 ms', ['date difference', 'time between dates', 'leap year'], [
    {question: 'Are leap years handled accurately?', answer: 'Yes. Calendar arithmetic uses UTC dates and exact Gregorian leap-year rules (divisible by 4, excluding centuries not divisible by 400).'},
  ]),
  mk('date-add-subtract-calculator', 'date-time', 'Date Add / Subtract Calculator', 'Add or subtract years, months, and days from any starting date.', 'Result = Base Date ± (Years, Months, Days)', ['add days', 'subtract dates', 'future date'], [
    {question: 'What happens when adding 1 month to January 31?', answer: 'The date clamps cleanly to the last valid day of the destination month (Feb 28 or Feb 29 in leap years).'},
  ]),
  mk('age-calculator', 'date-time', 'Age Calculator', 'Compute exact age in years, months, days, and total days lived.', 'Age = Calendar difference between Birth Date and Target Date', ['age', 'birthday', 'how old'], [
    {question: 'Does this calculate age as of a custom date?', answer: 'Yes, change the target date field to compute age on any past or future date.'},
  ]),
  mk('time-calculator', 'date-time', 'Time Calculator', 'Add or subtract hours and minutes accurately.', 'Total Minutes = (H1×60 + M1) ± (H2×60 + M2)', ['time calculator', 'add hours', 'subtract minutes'], [
    {question: 'Are decimal hours also shown?', answer: 'Yes, useful for timesheets and billing logs.'},
  ]),
  mk('time-duration-calculator', 'date-time', 'Time Duration Calculator', 'Measure elapsed time between two clock times (supports overnight shifts).', 'Duration = End − Start (+ 24h if crossing midnight)', ['duration', 'shift hours', 'elapsed time'], [
    {question: 'Does this handle overnight shifts?', answer: 'Yes. If the end time is earlier than the start time, 24 hours are added automatically.'},
  ]),
  mk('time-zone-converter', 'date-time', 'Time Zone Converter', 'Compare the current time across major global IANA time zones.', 'Browser Intl.DateTimeFormat with official IANA timeZone IDs', ['time zone', 'world clock', 'utc', 'est', 'pst', 'jst', 'kst'], [
    {question: 'Does this adjust automatically for Daylight Saving Time?', answer: 'Yes, using your browser’s built-in IANA time-zone database via Intl.DateTimeFormat.'},
  ]),
  mk('days-between-dates-calculator', 'date-time', 'Days Between Dates', 'Quickly count total calendar days and weeks between two dates.', 'Days = |End UTC − Start UTC| ÷ 86,400,000 ms', ['days between', 'day counter', 'countdown'], [
    {question: 'Are start and end dates inclusive?', answer: 'The tool displays both the elapsed difference and inclusive calendar-day note clearly.'},
  ]),
  mk('working-days-calculator', 'date-time', 'Working Days Calculator', 'Count weekdays excluding Saturdays, Sundays, and custom holidays.', 'Working Days = Mon–Fri Count − Holidays', ['working days', 'business days', 'weekdays'], [
    {question: 'Can I exclude public holidays?', answer: 'Yes, enter the number of weekday public holidays in the date range to subtract them.'},
  ]),

  // Unit Converters (10)
  mk('length-converter', 'unit', 'Length Converter', 'Convert mm, cm, m, km, inches, feet, yards, and miles.', '1 in = 25.4 mm · 1 ft = 0.3048 m · 1 mi = 1,609.344 m', ['length', 'distance', 'meters', 'feet', 'miles', 'inches'], [
    {question: 'Are the conversion factors exact?', answer: 'Yes, international yard and pound agreement exact factors are used.'},
  ]),
  mk('weight-converter', 'unit', 'Weight Converter', 'Convert mg, g, kg, metric tons, ounces, pounds, and stone.', '1 lb = 0.45359237 kg · 1 oz = 28.349523125 g', ['weight', 'mass', 'kg', 'lbs', 'ounces', 'stone'], [
    {question: 'What is 1 stone in pounds?', answer: '1 British stone equals exactly 14 pounds (6.35029318 kg).'},
  ]),
  mk('temperature-converter', 'unit', 'Temperature Converter', 'Convert accurately between Celsius (°C), Fahrenheit (°F), and Kelvin (K).', '°F = °C × 9/5 + 32 · K = °C + 273.15', ['temperature', 'celsius', 'fahrenheit', 'kelvin'], [
    {question: 'At what temperature are Celsius and Fahrenheit equal?', answer: 'They intersect at −40° (−40°C = −40°F).'},
  ]),
  mk('volume-converter', 'unit', 'Volume Converter', 'Convert mL, L, m³, US fl oz, cups, pints, US gallons, and UK gallons.', '1 US gal = 3.785411784 L · 1 UK gal = 4.54609 L', ['volume', 'liters', 'gallons', 'cups', 'ml'], [
    {question: 'Why are US and UK gallons different?', answer: 'A US liquid gallon is ~3.785 L while a UK imperial gallon is ~4.546 L.'},
  ]),
  mk('area-converter', 'unit', 'Area Converter', 'Convert cm², m², km², hectares, ft², yd², acres, and pyeong (KR).', '1 acre = 4,046.856 m² · 1 ha = 10,000 m²', ['area', 'square feet', 'acres', 'hectares', 'm2', 'pyeong'], [
    {question: 'How many square feet are in 1 square meter?', answer: 'Approximately 10.7639 ft².'},
  ]),
  mk('speed-converter', 'unit', 'Speed Converter', 'Convert m/s, km/h, mph, knots, and ft/s.', '1 mph = 1.609344 km/h · 1 knot = 1.852 km/h', ['speed', 'velocity', 'km/h', 'mph', 'knots'], [
    {question: 'What is 1 knot in km/h?', answer: '1 nautical mile per hour equals exactly 1.852 km/h.'},
  ]),
  mk('data-storage-converter', 'unit', 'Data Storage Converter', 'Convert decimal (KB/MB/GB/TB) and binary (KiB/MiB/GiB/TiB) units.', 'SI: 1 GB = 10⁹ B · IEC: 1 GiB = 1024³ B', ['data', 'bytes', 'gb', 'gib', 'mb', 'tb', 'storage'], [
    {question: 'Why does a 1 TB drive show ~931 GiB in an OS?', answer: 'Drive makers report decimal terabytes (10¹² bytes), while Windows reports binary gibibytes (1024³ bytes).'},
  ]),
  mk('pressure-converter', 'unit', 'Pressure Converter', 'Convert Pa, kPa, bar, atm, PSI, and mmHg (Torr).', '1 atm = 101,325 Pa = 1.01325 bar ≈ 14.696 psi', ['pressure', 'psi', 'bar', 'kpa', 'atm', 'mmhg'], [
    {question: 'How many PSI is 1 bar?', answer: '1 bar equals approximately 14.5038 PSI.'},
  ]),
  mk('energy-converter', 'unit', 'Energy Converter', 'Convert joules, kilojoules, calories, kcal, Wh, kWh, and BTU.', '1 kcal = 4,184 J · 1 kWh = 3.6 MJ', ['energy', 'joules', 'calories', 'kcal', 'kwh', 'btu'], [
    {question: 'Is a food Calorie equal to cal or kcal?', answer: 'A dietary Calorie (capital C) equals 1 kilocalorie (1,000 small calories = 4,184 J).'},
  ]),
  mk('fuel-economy-converter', 'unit', 'Fuel Economy Converter', 'Convert km/L, L/100 km, US MPG, and UK MPG accurately.', 'L/100km = 100 ÷ km/L', ['fuel economy', 'mpg', 'l/100km', 'km/l', 'mileage'], [
    {question: 'Is lower L/100km better or worse?', answer: 'Lower L/100km means less fuel consumed per 100 km, which is more efficient (opposite of MPG and km/L).'},
  ]),

  // Everyday & Finance (8)
  mk('tip-calculator', 'everyday-finance', 'Tip Calculator', 'Calculate gratuity and split the total bill evenly.', 'Total = Bill × (1 + Tip%/100); Per Person = Total ÷ People', ['tip', 'gratuity', 'restaurant'], [
    {question: 'What tip presets are supported?', answer: 'Quick presets for 10%, 15%, 18%, 20%, and custom percentages.'},
  ]),
  mk('split-bill-calculator', 'everyday-finance', 'Split Bill Calculator', 'Split group expenses evenly including optional tip or service fee.', 'Per Person = (Bill + Tip/Fee) ÷ People', ['split bill', 'group dinner', 'share cost'], [
    {question: 'Does this round per person clearly?', answer: 'Yes, showing exact two-decimal figures per person.'},
  ]),
  mk('unit-price-calculator', 'everyday-finance', 'Unit Price Calculator', 'Find cost per unit (per g, mL, piece, or 100 units) for smart shopping.', 'Unit Price = Price ÷ Quantity', ['unit price', 'cost per ounce', 'grocery'], [
    {question: 'Why compare per 100 units?', answer: 'Comparing per 100 g or 100 mL avoids tiny fractional decimals.'},
  ]),
  mk('price-comparison-calculator', 'everyday-finance', 'Price Comparison Calculator', 'Compare two package sizes (A vs B) to see which offers better value.', 'Compare Price A ÷ Size A vs Price B ÷ Size B', ['price comparison', 'best value', 'bulk buy'], [
    {question: 'Does this tell me how much % I save with the better deal?', answer: 'Yes, it calculates the exact unit-price savings percentage between Option A and Option B.'},
  ]),
  mk('tax-calculator', 'everyday-finance', 'Tax Included / Excluded Calculator', 'Universal VAT, GST, or sales tax calculator (net ↔ gross) at any rate.', 'Gross = Net × (1 + r/100) · Net = Gross ÷ (1 + r/100)', ['tax included', 'tax excluded', 'vat', 'gst', 'sales tax'], [
    {question: 'How do I remove tax from a gross receipt total?', answer: 'Divide the total by (1 + tax rate/100) rather than multiplying by (1 − tax rate/100).'},
  ]),
  mk('savings-calculator', 'everyday-finance', 'Savings Calculator', 'Project how an initial deposit plus monthly contributions grow over time.', 'Compounded monthly using effective monthly rate', ['savings', 'monthly deposit', 'goal'], [
    {question: 'Does this subtract local interest taxes?', answer: 'No, projections show pre-tax compounded growth.'},
  ]),
  mk('simple-interest-calculator', 'everyday-finance', 'Simple Interest Calculator', 'Compute linear interest on principal without compounding.', 'Interest = Principal × Rate × Years', ['simple interest', 'interest formula'], [
    {question: 'When is simple interest used?', answer: 'Commonly for short-term loans, bonds, and straightforward financial estimates.'},
  ]),
  mk('compound-interest-calculator', 'everyday-finance', 'Compound Interest Calculator', 'Model long-term compounding across daily, monthly, quarterly, or annual schedules.', 'A = P(1 + r/n)^(nt) + monthly contributions', ['compound interest', 'investment growth', 'apy'], [
    {question: 'How does compounding frequency change the result?', answer: 'More frequent compounding (e.g., monthly vs annual) slightly increases effective annual yield.'},
  ]),
  ...PHASE3_TOOLS_CATALOG.map((tool) => {
    const enrich = getCommonToolEnrichment(tool.slug);
    if (!enrich) return tool;
    return {
      ...tool,
      seoDescription: enrich.seoDescription,
      howToSteps: enrich.howToSteps,
      faqs: enrich.faqs,
    };
  }),
];

export const UNIFIED_CATEGORY_ORDER: UnifiedGlobalCategoryId[] = [
  'all',
  'salary-employment',
  'tax-insurance',
  'finance-loans',
  'real-estate',
  'automotive',
  'daily-life',
  'text-docs',
  'developer',
  'image-files',
  'time-utilities',
];

export function getCommonToolBySlug(slug: string): CommonToolDefinition | undefined {
  return COMMON_TOOLS_CATALOG.find((t) => t.slug === slug);
}

export function getCommonToolByPath(rawPath: string): CommonToolDefinition | undefined {
  const withSlash = rawPath.endsWith('/') ? rawPath : `${rawPath}/`;
  return COMMON_TOOLS_CATALOG.find((t) => t.path === withSlash);
}

