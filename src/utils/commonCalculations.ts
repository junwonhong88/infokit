/**
 * Pure, deterministic calculation utilities for infokit Global Common Calculators.
 * Covers Basic Math, Leap-Year-Safe Date/Time, Exact SI/Imperial Unit Conversions,
 * and Everyday/Finance formulas.
 */

// ==================== BASIC MATH ====================
export function calcPercentageOf(base: number, percent: number) {
  const result = (base * percent) / 100;
  return {result, basePlus: base + result, baseMinus: base - result};
}

export function calcPercentageChange(oldVal: number, newVal: number) {
  if (oldVal === 0) return {diff: newVal - oldVal, percentChange: null as number | null};
  return {diff: newVal - oldVal, percentChange: ((newVal - oldVal) / Math.abs(oldVal)) * 100};
}

export function calcDiscount(originalPrice: number, discountPercent: number, extraTaxPercent = 0) {
  const safePrice = Math.max(0, originalPrice);
  const safeDisc = Math.max(0, Math.min(100, discountPercent));
  const savings = (safePrice * safeDisc) / 100;
  const discounted = safePrice - savings;
  const tax = (discounted * Math.max(0, extraTaxPercent)) / 100;
  return {savings, discounted, tax, finalTotal: discounted + tax};
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function calcRatio(a: number, b: number, scaleToA?: number) {
  if (a <= 0 || b <= 0) return null;
  const isInt = Number.isInteger(a) && Number.isInteger(b);
  const g = isInt ? gcd(a, b) : 1;
  const simpA = a / g;
  const simpB = b / g;
  const scaledB = scaleToA !== undefined && scaleToA >= 0 ? (scaleToA * b) / a : null;
  return {simpA, simpB, aSharePercent: (a / (a + b)) * 100, bSharePercent: (b / (a + b)) * 100, scaledB};
}

export function calcAverageStats(values: number[]) {
  const clean = values.filter((v) => Number.isFinite(v));
  if (clean.length === 0) return null;
  const sorted = [...clean].sort((a, b) => a - b);
  const sum = clean.reduce((acc, v) => acc + v, 0);
  const mean = sum / clean.length;
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const variance = clean.reduce((acc, v) => acc + (v - mean) ** 2, 0) / clean.length;
  return {count: clean.length, sum, mean, median, min, max, range: max - min, stdDev: Math.sqrt(variance)};
}

export function calcFraction(
  n1: number,
  d1: number,
  n2: number,
  d2: number,
  op: '+' | '-' | '*' | '/'
) {
  if (d1 === 0 || d2 === 0 || (op === '/' && n2 === 0)) return null;
  let rn = 0;
  let rd = 1;
  if (op === '+') {
    rn = n1 * d2 + n2 * d1;
    rd = d1 * d2;
  } else if (op === '-') {
    rn = n1 * d2 - n2 * d1;
    rd = d1 * d2;
  } else if (op === '*') {
    rn = n1 * n2;
    rd = d1 * d2;
  } else {
    rn = n1 * d2;
    rd = d1 * n2;
  }
  if (rd < 0) {
    rn = -rn;
    rd = -rd;
  }
  const g = gcd(rn, rd);
  const sn = Math.round(rn / g);
  const sd = Math.round(rd / g);
  return {numerator: sn, denominator: sd, decimal: sn / sd};
}

export function calcMarkup(cost: number, markupPercent: number) {
  const safeCost = Math.max(0, cost);
  const profit = (safeCost * markupPercent) / 100;
  const sellingPrice = safeCost + profit;
  const marginPercent = sellingPrice > 0 ? (profit / sellingPrice) * 100 : 0;
  return {cost: safeCost, profit, sellingPrice, markupPercent, marginPercent};
}

export function calcProfitMargin(cost: number, revenue: number) {
  const safeCost = Math.max(0, cost);
  const safeRev = Math.max(0, revenue);
  const profit = safeRev - safeCost;
  const marginPercent = safeRev > 0 ? (profit / safeRev) * 100 : 0;
  const markupPercent = safeCost > 0 ? (profit / safeCost) * 100 : 0;
  return {cost: safeCost, revenue: safeRev, profit, marginPercent, markupPercent};
}

// ==================== DATE & TIME (UTC / LEAP-YEAR SAFE) ====================
export function parseIsoDateUtc(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null;
  }
  return date;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function formatIsoDateUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calcDateDifference(startIso: string, endIso: string) {
  const a = parseIsoDateUtc(startIso);
  const b = parseIsoDateUtc(endIso);
  if (!a || !b) return null;
  const reversed = a.getTime() > b.getTime();
  const start = reversed ? b : a;
  const end = reversed ? a : b;
  const totalDays = Math.round((end.getTime() - start.getTime()) / 86_400_000);

  let years = end.getUTCFullYear() - start.getUTCFullYear();
  let months = end.getUTCMonth() - start.getUTCMonth();
  let days = end.getUTCDate() - start.getUTCDate();

  if (days < 0) {
    months -= 1;
    const prevMonthEnd = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 0));
    days += prevMonthEnd.getUTCDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return {
    reversed,
    totalDays,
    weeks: Math.floor(totalDays / 7),
    remainingDays: totalDays % 7,
    years,
    months,
    days,
  };
}

export function calcDateAddSubtract(
  baseIso: string,
  operation: 'add' | 'subtract',
  years: number,
  months: number,
  days: number
) {
  const base = parseIsoDateUtc(baseIso);
  if (!base) return null;
  const sign = operation === 'add' ? 1 : -1;
  const result = new Date(base.getTime());
  const targetMonth = result.getUTCMonth() + sign * Math.round(months);
  const origDay = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCFullYear(result.getUTCFullYear() + sign * Math.round(years));
  result.setUTCMonth(targetMonth);
  const lastDayOfTarget = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(origDay, lastDayOfTarget));
  result.setUTCDate(result.getUTCDate() + sign * Math.round(days));

  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return {
    iso: formatIsoDateUtc(result),
    weekday: weekdays[result.getUTCDay()],
    isLeapYear: isLeapYear(result.getUTCFullYear()),
  };
}

export function calcWorkingDays(startIso: string, endIso: string, holidaysCount = 0) {
  const a = parseIsoDateUtc(startIso);
  const b = parseIsoDateUtc(endIso);
  if (!a || !b) return null;
  const start = a.getTime() <= b.getTime() ? a : b;
  const end = a.getTime() <= b.getTime() ? b : a;
  let totalDays = 0;
  let weekdays = 0;
  let weekends = 0;
  const cur = new Date(start.getTime());
  while (cur.getTime() <= end.getTime() && totalDays < 36_600) {
    const dow = cur.getUTCDay();
    if (dow === 0 || dow === 6) weekends++;
    else weekdays++;
    totalDays++;
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  const workingDays = Math.max(0, weekdays - Math.max(0, Math.round(holidaysCount)));
  return {totalDays, weekdays, weekends, workingDays};
}

export function calcTimeArithmetic(
  h1: number,
  m1: number,
  h2: number,
  m2: number,
  op: 'add' | 'subtract'
) {
  const t1 = Math.round(h1) * 60 + Math.round(m1);
  const t2 = Math.round(h2) * 60 + Math.round(m2);
  const diff = op === 'add' ? t1 + t2 : t1 - t2;
  const sign = diff < 0 ? '-' : '';
  const abs = Math.abs(diff);
  const hours = Math.floor(abs / 60);
  const minutes = abs % 60;
  return {
    formatted: `${sign}${hours}h ${String(minutes).padStart(2, '0')}m`,
    totalMinutes: diff,
    decimalHours: diff / 60,
  };
}

export function calcTimeDuration(startTime: string, endTime: string) {
  const parse = (s: string) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
    if (!m) return null;
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (h < 0 || h > 23 || min < 0 || min > 59) return null;
    return h * 60 + min;
  };
  const a = parse(startTime);
  const b = parse(endTime);
  if (a === null || b === null) return null;
  let totalMin = b - a;
  const crossesMidnight = totalMin < 0;
  if (crossesMidnight) totalMin += 1440;
  return {
    hours: Math.floor(totalMin / 60),
    minutes: totalMin % 60,
    totalMinutes: totalMin,
    decimalHours: totalMin / 60,
    crossesMidnight,
  };
}

// ==================== UNIT CONVERTERS (EXACT FACTORS) ====================
export interface UnitSpec {
  id: string;
  label: string;
  toBase: number; // multiply by this to reach base unit
}

export const UNIT_GROUPS = {
  length: {
    base: 'm',
    units: [
      {id: 'mm', label: 'Millimeters (mm)', toBase: 0.001},
      {id: 'cm', label: 'Centimeters (cm)', toBase: 0.01},
      {id: 'm', label: 'Meters (m)', toBase: 1},
      {id: 'km', label: 'Kilometers (km)', toBase: 1000},
      {id: 'in', label: 'Inches (in)', toBase: 0.0254},
      {id: 'ft', label: 'Feet (ft)', toBase: 0.3048},
      {id: 'yd', label: 'Yards (yd)', toBase: 0.9144},
      {id: 'mi', label: 'Miles (mi)', toBase: 1609.344},
    ] satisfies UnitSpec[],
  },
  weight: {
    base: 'kg',
    units: [
      {id: 'mg', label: 'Milligrams (mg)', toBase: 0.000001},
      {id: 'g', label: 'Grams (g)', toBase: 0.001},
      {id: 'kg', label: 'Kilograms (kg)', toBase: 1},
      {id: 't', label: 'Metric Tons (t)', toBase: 1000},
      {id: 'oz', label: 'Ounces (oz)', toBase: 0.028349523125},
      {id: 'lb', label: 'Pounds (lb)', toBase: 0.45359237},
      {id: 'st', label: 'Stone (st)', toBase: 6.35029318},
    ] satisfies UnitSpec[],
  },
  volume: {
    base: 'L',
    units: [
      {id: 'mL', label: 'Milliliters (mL)', toBase: 0.001},
      {id: 'L', label: 'Liters (L)', toBase: 1},
      {id: 'm3', label: 'Cubic Meters (m³)', toBase: 1000},
      {id: 'us_fl_oz', label: 'US Fluid Ounces (fl oz)', toBase: 0.0295735295625},
      {id: 'us_cup', label: 'US Cups', toBase: 0.2365882365},
      {id: 'us_pt', label: 'US Pints', toBase: 0.473176473},
      {id: 'us_gal', label: 'US Gallons', toBase: 3.785411784},
      {id: 'uk_gal', label: 'UK Imperial Gallons', toBase: 4.54609},
    ] satisfies UnitSpec[],
  },
  area: {
    base: 'm2',
    units: [
      {id: 'cm2', label: 'Square cm (cm²)', toBase: 0.0001},
      {id: 'm2', label: 'Square Meters (m²)', toBase: 1},
      {id: 'km2', label: 'Square km (km²)', toBase: 1_000_000},
      {id: 'ha', label: 'Hectares (ha)', toBase: 10_000},
      {id: 'ft2', label: 'Square Feet (ft²)', toBase: 0.09290304},
      {id: 'yd2', label: 'Square Yards (yd²)', toBase: 0.83612736},
      {id: 'acre', label: 'Acres', toBase: 4046.8564224},
      {id: 'pyeong', label: 'Pyeong (KR)', toBase: 3.305785},
    ] satisfies UnitSpec[],
  },
  speed: {
    base: 'm/s',
    units: [
      {id: 'm/s', label: 'Meters / sec (m/s)', toBase: 1},
      {id: 'km/h', label: 'Kilometers / hr (km/h)', toBase: 1 / 3.6},
      {id: 'mph', label: 'Miles / hr (mph)', toBase: 0.44704},
      {id: 'kn', label: 'Knots (kn)', toBase: 1852 / 3600},
      {id: 'ft/s', label: 'Feet / sec (ft/s)', toBase: 0.3048},
    ] satisfies UnitSpec[],
  },
  data: {
    base: 'B',
    units: [
      {id: 'B', label: 'Bytes (B)', toBase: 1},
      {id: 'KB', label: 'Kilobytes (KB, 1000)', toBase: 1e3},
      {id: 'MB', label: 'Megabytes (MB, 1000)', toBase: 1e6},
      {id: 'GB', label: 'Gigabytes (GB, 1000)', toBase: 1e9},
      {id: 'TB', label: 'Terabytes (TB, 1000)', toBase: 1e12},
      {id: 'KiB', label: 'Kibibytes (KiB, 1024)', toBase: 1024},
      {id: 'MiB', label: 'Mebibytes (MiB, 1024)', toBase: 1024 ** 2},
      {id: 'GiB', label: 'Gibibytes (GiB, 1024)', toBase: 1024 ** 3},
      {id: 'TiB', label: 'Tebibytes (TiB, 1024)', toBase: 1024 ** 4},
    ] satisfies UnitSpec[],
  },
  pressure: {
    base: 'Pa',
    units: [
      {id: 'Pa', label: 'Pascals (Pa)', toBase: 1},
      {id: 'kPa', label: 'Kilopascals (kPa)', toBase: 1000},
      {id: 'bar', label: 'Bar', toBase: 100_000},
      {id: 'atm', label: 'Atmospheres (atm)', toBase: 101_325},
      {id: 'psi', label: 'PSI (lbf/in²)', toBase: 6894.757293168},
      {id: 'mmHg', label: 'mmHg (Torr)', toBase: 133.322387415},
    ] satisfies UnitSpec[],
  },
  energy: {
    base: 'J',
    units: [
      {id: 'J', label: 'Joules (J)', toBase: 1},
      {id: 'kJ', label: 'Kilojoules (kJ)', toBase: 1000},
      {id: 'cal', label: 'Calories (cal)', toBase: 4.184},
      {id: 'kcal', label: 'Kilocalories (kcal)', toBase: 4184},
      {id: 'Wh', label: 'Watt-hours (Wh)', toBase: 3600},
      {id: 'kWh', label: 'Kilowatt-hours (kWh)', toBase: 3_600_000},
      {id: 'BTU', label: 'BTU (IT)', toBase: 1055.05585262},
    ] satisfies UnitSpec[],
  },
  time: {
    base: 's',
    units: [
      {id: 'ns', label: 'Nanoseconds (ns)', toBase: 1e-9},
      {id: 'us', label: 'Microseconds (µs)', toBase: 1e-6},
      {id: 'ms', label: 'Milliseconds (ms)', toBase: 0.001},
      {id: 's', label: 'Seconds (s)', toBase: 1},
      {id: 'min', label: 'Minutes (min)', toBase: 60},
      {id: 'h', label: 'Hours (h)', toBase: 3600},
      {id: 'd', label: 'Days (d)', toBase: 86_400},
      {id: 'wk', label: 'Weeks (wk)', toBase: 604_800},
      {id: 'mo', label: 'Months (avg 30.4375 d)', toBase: 2_629_800},
      {id: 'yr', label: 'Years (avg 365.2425 d)', toBase: 31_556_952},
    ] satisfies UnitSpec[],
  },
  power: {
    base: 'W',
    units: [
      {id: 'W', label: 'Watts (W)', toBase: 1},
      {id: 'kW', label: 'Kilowatts (kW)', toBase: 1000},
      {id: 'MW', label: 'Megawatts (MW)', toBase: 1_000_000},
      {id: 'GW', label: 'Gigawatts (GW)', toBase: 1_000_000_000},
      {id: 'hp', label: 'Horsepower (mechanical, hp)', toBase: 745.6998715822702},
      {id: 'ps', label: 'Metric Horsepower (PS)', toBase: 735.49875},
      {id: 'btu_h', label: 'BTU / hour (BTU/h)', toBase: 1055.05585262 / 3600},
      {id: 'kcal_h', label: 'kcal / hour (kcal/h)', toBase: 4184 / 3600},
    ] satisfies UnitSpec[],
  },
} as const;

export type LinearUnitGroupKey = keyof typeof UNIT_GROUPS;

export function convertLinearUnit(
  value: number,
  group: LinearUnitGroupKey,
  fromId: string,
  toId: string
): number | null {
  const specs = UNIT_GROUPS[group].units as readonly UnitSpec[];
  const from = specs.find((u) => u.id === fromId);
  const to = specs.find((u) => u.id === toId);
  if (!from || !to || !Number.isFinite(value)) return null;
  return (value * from.toBase) / to.toBase;
}

export function convertTemperature(value: number, from: 'C' | 'F' | 'K', to: 'C' | 'F' | 'K'): number {
  let c = value;
  if (from === 'F') c = (value - 32) * (5 / 9);
  else if (from === 'K') c = value - 273.15;

  if (to === 'F') return c * (9 / 5) + 32;
  if (to === 'K') return c + 273.15;
  return c;
}

export function convertFuelEconomy(
  value: number,
  from: 'km/L' | 'L/100km' | 'mpg_us' | 'mpg_uk',
  to: 'km/L' | 'L/100km' | 'mpg_us' | 'mpg_uk'
): number | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  let kmPerL = value;
  if (from === 'L/100km') kmPerL = 100 / value;
  else if (from === 'mpg_us') kmPerL = value * 0.425143707;
  else if (from === 'mpg_uk') kmPerL = value * 0.35400619;

  if (to === 'km/L') return kmPerL;
  if (to === 'L/100km') return 100 / kmPerL;
  if (to === 'mpg_us') return kmPerL / 0.425143707;
  return kmPerL / 0.35400619;
}

// ==================== EVERYDAY & FINANCE ====================
export function calcSimpleInterest(principal: number, annualRatePercent: number, years: number) {
  const p = Math.max(0, principal);
  const r = Math.max(0, annualRatePercent) / 100;
  const t = Math.max(0, years);
  const interest = p * r * t;
  return {principal: p, interest, total: p + interest};
}

export function calcCompoundInterest(input: {
  principal: number;
  monthlyContribution: number;
  annualRatePercent: number;
  years: number;
  compoundsPerYear: number;
}) {
  const p = Math.max(0, input.principal);
  const m = Math.max(0, input.monthlyContribution);
  const r = Math.max(0, input.annualRatePercent) / 100;
  const years = Math.max(0, Math.min(80, input.years));
  const n = Math.max(1, input.compoundsPerYear);

  let balance = p;
  const totalMonths = Math.round(years * 12);
  const effMonthlyRate = r === 0 ? 0 : Math.pow(1 + r / n, n / 12) - 1;
  for (let i = 0; i < totalMonths; i++) {
    balance = balance * (1 + effMonthlyRate) + m;
  }
  const totalContributed = p + m * totalMonths;
  return {
    totalContributed,
    interestEarned: Math.max(0, balance - totalContributed),
    finalBalance: balance,
  };
}

export function calcUnitPrice(price: number, quantity: number) {
  if (price < 0 || quantity <= 0) return null;
  return {unitPrice: price / quantity, pricePer100: (price / quantity) * 100};
}
