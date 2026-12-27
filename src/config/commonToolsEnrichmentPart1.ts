import type {CommonToolEnrichment} from './commonToolsEnrichmentTypes';

export const COMMON_TOOLS_ENRICHMENT_PART1: Record<string, CommonToolEnrichment> = {
  // ==================== CURRENCY (1) ====================
  'currency-converter': {
    seoDescription: 'Convert 16 major currencies with live ECB reference rates from Frankfurter, showing rate date, offline cache fallback status, and transparent source links.',
    whenToUse: 'Use this converter for quick invoice estimates, travel budgeting, and cross-border price checks when you need an unbiased central-bank reference rate rather than a retail markup.',
    howToSteps: [
      'Enter the numeric amount you want to convert (decimals accepted).',
      'Pick the source (From) and target (To) currencies, or tap Swap currencies to invert the pair.',
      'Check the ECB rate date and status line before copying the converted figure.',
    ],
    example: {
      input: '100 USD → EUR (illustrative ECB rate 1 USD = 0.92 EUR)',
      output: '92.00 EUR',
      note: 'Actual displayed values use the latest ECB daily snapshot fetched from Frankfurter; rates above are illustrative.',
    },
    inputOptions: 'Supports 16 major currencies including USD, EUR, GBP, JPY, KRW, CNY, CAD, AUD, INR, and BRL. Use Refresh rates to re-query Frankfurter for the active base currency.',
    resultGuide: 'Compare the converted total alongside the unit reference rate (1 base = X target) and the ECB publication date. Banks and card networks typically add a 1%–3% spread above reference rates.',
    commonMistakes: [
      'Expecting the ECB daily rate to match exact airport cash or credit card billing amounts.',
      'Assuming rates update every second—ECB publishes reference rates once per European business day.',
    ],
    faqs: [
      {question: 'Where do the exchange rates come from?', answer: 'Rates are fetched directly from Frankfurter (api.frankfurter.app), which serves European Central Bank (ECB) reference rates updated once per business day.'},
      {question: 'Is my conversion amount sent to the API?', answer: 'No. Only the base currency code (for example, from=USD) is requested; your entered amount stays strictly in your browser.'},
      {question: 'What happens if the API is unreachable?', answer: 'If your browser cached a previous snapshot, it is shown clearly labeled as a saved offline snapshot. Otherwise an error notice appears instead of fake placeholder rates.'},
    ],
  },

  // ==================== BASIC MATH & BUSINESS (8) ====================
  'percentage-calculator': {
    seoDescription: 'Calculate X% of a number, add a percentage, or subtract a percentage in one step—ideal for tips, tax adjustments, grade weights, and quick budget checks.',
    whenToUse: 'Best when you already have a base value and a known rate—such as finding 15% of an invoice, increasing a quote by 8%, or subtracting a 20% deposit.',
    howToSteps: [
      'Enter the base value you are scaling.',
      'Type the percentage rate (without the % sign).',
      'Read X% of Base, Base + X%, and Base − X% simultaneously in the result panel.',
    ],
    example: {
      input: 'Base = 240, Percent = 15',
      output: '15% of 240 = 36 · Plus 15% = 276 · Minus 15% = 204',
      note: 'Useful for checking a 15% deposit or service charge in a single glance.',
    },
    inputOptions: 'Accepts integers, decimals, and negative base values. Leave percentage as a plain number (enter 7.5 for 7.5%, not 0.075).',
    resultGuide: 'Use the first line when you need the portion itself (tax or discount amount) and the add/subtract lines when you need the adjusted total.',
    commonMistakes: [
      'Typing 0.15 instead of 15 for fifteen percent, which yields 0.15% instead of 15%.',
      'Using this calculator to reverse an already-taxed total—use Tax Included/Excluded or Discount for reverse math.',
    ],
    comparison: [
      {slug: 'percentage-change-calculator', label: 'Percentage Change Calculator', reason: 'Use when comparing an old value and a new value to find the % growth or drop.'},
      {slug: 'discount-calculator', label: 'Discount Calculator', reason: 'Use for retail markdowns combined with optional sales tax.'},
    ],
    faqs: [
      {question: 'How do you calculate X% of Y manually?', answer: 'Multiply Y by X and divide by 100 (for example, 240 × 15 ÷ 100 = 36).'},
      {question: 'Does adding 20% and then subtracting 20% return the original number?', answer: 'No. 100 + 20% = 120, and 120 − 20% = 96 because the second percentage applies to the larger base.'},
    ],
  },
  'percentage-change-calculator': {
    seoDescription: 'Measure exact percentage increase or decrease between an old value and a new value with absolute difference and clear zero-base error handling.',
    whenToUse: 'Use for month-over-month revenue growth, price hikes, traffic drops, weight changes, or comparing two budget forecasts.',
    howToSteps: [
      'Enter the starting (Old) value as your baseline.',
      'Enter the updated (New) value.',
      'Read the signed percentage change and raw difference.',
    ],
    example: {
      input: 'Old = 80, New = 100',
      output: '+25% increase (difference: +20)',
      note: 'Reversing the inputs (Old = 100, New = 80) gives −20%, illustrating why baseline order matters.',
    },
    inputOptions: 'Accepts positive, negative, and decimal values. Starting value 0 triggers an undefined notice rather than Infinity%.',
    resultGuide: 'A positive result means growth relative to Old; a negative result means decline. The denominator is |Old| so direction stays intuitive even when starting from a negative figure.',
    commonMistakes: [
      'Swapping Old and New values, which changes both the sign and the percentage magnitude.',
      'Confusing percentage change with percentage points (going from 10% to 12% is +2 percentage points, or +20% relative change).',
    ],
    comparison: [
      {slug: 'percentage-calculator', label: 'Percentage Calculator', reason: 'Use when you already know the percentage rate and want the final amount.'},
      {slug: 'markup-calculator', label: 'Markup Calculator', reason: 'Use for cost-plus retail pricing rather than period-over-period comparisons.'},
    ],
    faqs: [
      {question: 'Why is percentage change from zero undefined?', answer: 'The formula divides by the starting value. Dividing by zero has no finite mathematical result.'},
      {question: 'What is the difference between percentage change and percentage difference?', answer: 'Percentage change measures movement from a baseline (Old), while percentage difference compares two symmetric values using their average.'},
    ],
  },
  'discount-calculator': {
    seoDescription: 'Compute sale savings, final price after percentage off, and optional sales tax—ideal for retail shopping, coupons, and promotional quotes.',
    whenToUse: 'Check how much you actually pay at checkout when a markdown percentage and local sales tax both apply.',
    howToSteps: [
      'Enter the original ticket price.',
      'Set the discount percentage (e.g., 25 for 25% off).',
      'Optionally add local sales tax % to see the final out-of-pocket total.',
    ],
    example: {
      input: 'Price = 120, Discount = 25%, Tax = 8%',
      output: 'Savings = 30.00 · Discounted subtotal = 90.00 · Tax = 7.20 · Final = 97.20',
      note: 'Sales tax applies to the discounted subtotal (90.00), matching standard retail receipts.',
    },
    inputOptions: 'Non-negative price, discount (0–100%), and optional tax rate (leave 0 for tax-free pricing or VAT-inclusive stickers).',
    resultGuide: 'Review Savings for the pre-tax reduction and Final Price for the cash amount including tax.',
    commonMistakes: [
      'Applying a tax rate in VAT-inclusive countries (Europe, Korea, Australia) where shelf prices already include tax.',
      'Assuming stacked coupons (20% off + 10% off) equal 30% off—sequential discounts equal 28% off.',
    ],
    comparison: [
      {slug: 'tax-calculator', label: 'Tax Included / Excluded Calculator', reason: 'Use when you only need to add or strip VAT/GST without a sale discount.'},
      {slug: 'price-comparison-calculator', label: 'Price Comparison Calculator', reason: 'Use to compare two different package sizes rather than a percentage-off tag.'},
    ],
    faqs: [
      {question: 'Is sales tax calculated before or after the discount?', answer: 'For standard store markdowns, sales tax is calculated on the discounted price you actually pay.'},
      {question: 'How do I calculate two stacked discounts (e.g., 20% then 10%)?', answer: 'Apply the first discount, then enter the resulting subtotal with the second discount: 100 × 0.8 × 0.9 = 72 (28% total off).'},
    ],
  },
  'ratio-calculator': {
    seoDescription: 'Simplify A:B ratios using GCD, display percentage shares, and scale proportions up or down for recipes, screen resolutions, mixes, and budgets.',
    whenToUse: 'Use whenever you need to reduce a resolution like 1920:1080 to 16:9, split a sum proportionally, or scale a baking recipe cleanly.',
    howToSteps: [
      'Enter the two values A and B forming your ratio.',
      'Review the simplified whole-number ratio and percentage share of each side.',
      'Check the scaled output if adjusting quantities proportionally.',
    ],
    example: {
      input: 'A = 1920, B = 1080',
      output: 'Simplified ratio = 16 : 9 · Share = 64.0% / 36.0%',
      note: 'GCD(1920, 1080) = 120, dividing both sides cleanly.',
    },
    inputOptions: 'Positive numeric values work best for GCD simplification. Non-integer ratios are scaled cleanly when estimating proportions.',
    resultGuide: 'The simplified pair keeps the exact same relative proportion as A:B in the smallest integer form.',
    commonMistakes: [
      'Confusing ratio 1:2 (1 part to 2 parts = 3 total parts, 33%/67%) with the fraction 1/2 (50%).',
      'Entering zero for either side when computing a proportion, which makes the multiplier undefined.',
    ],
    faqs: [
      {question: 'How do you simplify a ratio by hand?', answer: 'Find the greatest common divisor (GCD) of A and B and divide both numbers by it.'},
      {question: 'Can this simplify video aspect ratios like 2560×1440?', answer: 'Yes—2560:1440 reduces directly to 16:9.'},
    ],
  },
  'average-calculator': {
    seoDescription: 'Calculate mean, median, min, max, range, sum, count, and standard deviation from any comma-, space-, or newline-separated number list.',
    whenToUse: 'Ideal for summarizing exam scores, monthly expenses, sprint velocities, survey responses, or checking whether outliers skew an average.',
    howToSteps: [
      'Paste or type numbers separated by commas, spaces, or new lines.',
      'Verify the parsed count matches the number of entries you intended.',
      'Compare Mean, Median, Range, and Standard Deviation together.',
    ],
    example: {
      input: '10, 12, 14, 15, 99',
      output: 'Count = 5 · Mean = 30 · Median = 14 · Min = 10 · Max = 99',
      note: 'The outlier 99 pulls the mean to 30, while the median stays representative at 14.',
    },
    inputOptions: 'Accepts integers, decimals, and negative values separated by spaces, commas, semicolons, or line breaks.',
    resultGuide: 'When Mean and Median are close, data is fairly symmetric. When they diverge widely, outliers are skewing the mean and Median is a safer typical value.',
    commonMistakes: [
      'Leaving a thousands comma inside a number (e.g., 1,200), which parses as two values (1 and 200).',
      'Using the arithmetic mean alone for salaries or home prices where a few high values distort the picture.',
    ],
    faqs: [
      {question: 'What is the difference between mean and median?', answer: 'Mean adds all values and divides by count; median picks the middle value once sorted.'},
      {question: 'What does standard deviation tell me?', answer: 'It measures how tightly numbers cluster around the mean. A small standard deviation means values are consistent; a large one means wide spread.'},
    ],
  },
  'fraction-calculator': {
    seoDescription: 'Add, subtract, multiply, or divide two fractions with automatic GCD reduction to lowest terms plus decimal conversion.',
    whenToUse: 'Helpful for woodworking measurements, cooking fractions, homework verification, and engineering ratios requiring exact values without rounding loss.',
    howToSteps: [
      'Enter numerator and denominator for both fractions.',
      'Choose an operator (+, −, ×, or ÷).',
      'Read the reduced fraction alongside its decimal equivalent.',
    ],
    example: {
      input: '3/4 + 1/6',
      output: '11/12 (decimal ≈ 0.9167)',
      note: 'Using a common denominator of 12 gives 9/12 + 2/12 = 11/12.',
    },
    inputOptions: 'Integer numerators and non-zero denominators. Entering 0 as a denominator triggers a validation guard.',
    resultGuide: 'Improper fractions (e.g., 7/4) stay reduced in lowest terms rather than rounded early, preserving exact precision.',
    commonMistakes: [
      'Adding denominators directly (e.g., 1/2 + 1/3 ≠ 2/5)—you must use a common denominator first.',
      'Dividing by a zero fraction (0/n), which is mathematically undefined.',
    ],
    faqs: [
      {question: 'How does fraction division work?', answer: 'Multiply the first fraction by the reciprocal of the second: (a/b) ÷ (c/d) = (a×d) ÷ (b×c).'},
      {question: 'Are negative fractions supported?', answer: 'Yes, negative signs are normalized cleanly in the reduced output.'},
    ],
  },
  'markup-calculator': {
    seoDescription: 'Set selling prices from unit cost and markup percentage while automatically revealing dollar profit and equivalent gross profit margin.',
    whenToUse: 'Use when pricing products cost-plus (for example, wholesale cost + 40% markup) and verifying what margin percentage that yields on revenue.',
    howToSteps: [
      'Enter your unit cost (purchase or manufacturing cost).',
      'Enter the desired markup percentage over cost.',
      'Inspect the resulting selling price, profit amount, and equivalent gross margin %.',
    ],
    example: {
      input: 'Cost = 100, Markup = 50%',
      output: 'Selling Price = 150.00 · Profit = 50.00 · Gross Margin = 33.33%',
      note: '50% markup on cost produces a 33.33% margin on selling price—a classic pricing distinction.',
    },
    inputOptions: 'Non-negative cost and markup %. Handles fractional percentages like 32.5%.',
    resultGuide: 'Selling Price is before tax. Compare the equivalent gross margin against your target overhead ratio.',
    commonMistakes: [
      'Thinking a 30% markup produces a 30% profit margin—a 30% markup equals only a 23.08% margin.',
      'Forgetting shipping, platform fees, or packaging in the unit cost input.',
    ],
    comparison: [
      {slug: 'profit-margin-calculator', label: 'Profit Margin Calculator', reason: 'Use when you already have both Cost and Revenue and want to measure profitability.'},
    ],
    faqs: [
      {question: 'What markup gives a 50% profit margin?', answer: 'A 100% markup (doubling cost) yields a 50% gross profit margin.'},
      {question: 'Why do retailers track both markup and margin?', answer: 'Markup helps set prices quickly from supplier invoices; margin measures profit share out of total sales revenue.'},
    ],
  },
  'profit-margin-calculator': {
    seoDescription: 'Calculate gross profit, profit margin %, and equivalent markup % directly from cost and selling price (revenue).',
    whenToUse: 'Use when auditing an existing product price, freelancer project fee, or menu item to confirm whether revenue covers cost with healthy headroom.',
    howToSteps: [
      'Enter total Cost (COGS or direct expenses).',
      'Enter selling price or total Revenue.',
      'Review gross profit, margin %, and markup % side by side.',
    ],
    example: {
      input: 'Cost = 60, Revenue = 100',
      output: 'Profit = 40.00 · Profit Margin = 40.00% · Markup = 66.67%',
      note: 'Because margin divides by revenue (100) while markup divides by cost (60), margin is always lower for profitable sales.',
    },
    inputOptions: 'Accepts decimals and large totals. Revenue must be greater than 0 to compute a meaningful margin %.',
    resultGuide: 'If Cost exceeds Revenue, profit and margin turn negative, signaling a loss per unit sold.',
    commonMistakes: [
      'Confusing gross margin with net margin—net margin also subtracts rent, taxes, marketing, and payroll.',
      'Entering tax-included revenue while entering tax-excluded cost, which artificially inflates margin.',
    ],
    comparison: [
      {slug: 'markup-calculator', label: 'Markup Calculator', reason: 'Use when starting from Cost + target % to compute Selling Price.'},
    ],
    faqs: [
      {question: 'Can profit margin ever reach or exceed 100%?', answer: 'Only if direct cost is zero (100%). With any positive cost, margin stays strictly below 100%.'},
      {question: 'How do I convert margin to markup?', answer: 'Markup % = (Margin ÷ (1 − Margin)) × 100. For example, a 25% margin equals a 33.33% markup.'},
    ],
  },

  // ==================== DATE & TIME (8) ====================
  'date-difference-calculator': {
    seoDescription: 'Calculate exact years, months, weeks, and total days between any two dates using UTC arithmetic and Gregorian leap-year rules.',
    whenToUse: 'Use for contract tenures, visa stay counts, project timelines, warranty windows, or exact intervals across leap years.',
    howToSteps: [
      'Choose a Start date and End date.',
      'Read the calendar breakdown (years, months, days) and total elapsed days.',
      'Use weeks + remaining days for sprint or billing estimates.',
    ],
    example: {
      input: '2024-01-01 to 2024-03-01 (leap year)',
      output: '60 days (2 months · 8 weeks, 4 days)',
      note: 'Because 2024 is a leap year, February has 29 days instead of 28.',
    },
    inputOptions: 'Any valid Gregorian calendar dates (YYYY-MM-DD). Reversing Start and End still computes the exact absolute span.',
    resultGuide: 'UTC arithmetic prevents Daylight Saving Time (23-hour or 25-hour days) from causing off-by-one errors.',
    commonMistakes: [
      'Forgetting whether an external contract counts dates inclusively (+1 day) or exclusively (elapsed span).',
      'Ignoring leap day (Feb 29) when estimating multi-year durations by multiplying by 365.',
    ],
    comparison: [
      {slug: 'days-between-dates-calculator', label: 'Days Between Dates', reason: 'Use for a streamlined total-day and week count without year/month breakdown.'},
      {slug: 'working-days-calculator', label: 'Working Days Calculator', reason: 'Use when weekends and holidays must be excluded.'},
      {slug: 'dday-calculator', label: 'D-Day Calculator', reason: 'Use to save multiple recurring countdown events locally in your browser.'},
    ],
    faqs: [
      {question: 'Are Daylight Saving Time shifts avoided?', answer: 'Yes. Calculations normalize both dates to UTC midnight so DST transitions never drop or add a day.'},
      {question: 'How are Gregorian leap years determined?', answer: 'A year is a leap year if divisible by 4, except century years unless also divisible by 400.'},
    ],
  },
  'date-add-subtract-calculator': {
    seoDescription: 'Add or subtract years, months, and days from any starting date with safe end-of-month clamping (e.g., Jan 31 + 1 month = Feb 28/29).',
    whenToUse: 'Great for finding invoice due dates (+30/60/90 days), lease renewals (+2 years), return deadlines, or project kickoffs (−14 days).',
    howToSteps: [
      'Pick the starting base date.',
      'Choose Add or Subtract and enter years, months, and/or days.',
      'Read the exact destination calendar date and weekday.',
    ],
    example: {
      input: '2026-01-31 + 1 month',
      output: '2026-02-28',
      note: 'End-of-month clamping avoids rolling into March 3 unexpectedly.',
    },
    inputOptions: 'Non-negative integer years, months, and days. Add or Subtract applies all offsets cleanly.',
    resultGuide: 'Always verify the resulting weekday if a legal deadline cannot fall on a weekend or holiday.',
    commonMistakes: [
      'Assuming 1 month always equals 30 days—adding 1 month differs from adding 30 days across Jan/Feb/Jul.',
      'Overlooking that +1 month from Jan 31 lands on Feb 28 (or Feb 29 in leap years).',
    ],
    faqs: [
      {question: 'What happens if I add 1 year to Feb 29, 2024?', answer: 'The date clamps cleanly to Feb 28, 2025 rather than jumping to March 1.'},
      {question: 'Is this accurate across different browser time zones?', answer: 'Yes, date arithmetic is computed strictly in UTC.'},
    ],
  },
  'age-calculator': {
    seoDescription: 'Calculate exact chronological age in years, months, days, and total days lived as of today or any custom target date.',
    whenToUse: 'Use for eligibility checks (school cutoff, retirement age, sports brackets), passport forms, or finding an exact age on a past/future milestone.',
    howToSteps: [
      'Enter the date of birth.',
      'Keep the target date as today or choose a custom reference date.',
      'Review completed years, months, remaining days, and total days lived.',
    ],
    example: {
      input: 'Birth: 1995-06-15 · Target: 2026-12-20',
      output: '31 years, 6 months, 5 days',
      note: 'Matches standard international (completed-year) age counting.',
    },
    inputOptions: 'Target date should be on or after the birth date.',
    resultGuide: 'Shows standard international age (turning 1 on the first birthday), not traditional East Asian counting systems.',
    commonMistakes: [
      'Forgetting that age changes on the birthday itself—not on January 1.',
      'Checking cutoff eligibility against today when a rule specifies a fixed date like Sept 1.',
    ],
    faqs: [
      {question: 'How is a Feb 29 birthday handled in non-leap years?', answer: 'Elapsed calendar years increment naturally on March 1 in non-leap years under UTC calendar rules.'},
      {question: 'Can I calculate someone’s age at a historical event?', answer: 'Yes—simply set the target date to that event’s date.'},
    ],
  },
  'time-calculator': {
    seoDescription: 'Add or subtract hours and minutes with total minutes and decimal hours output—built for timesheets, payroll logs, and flight durations.',
    whenToUse: 'Use when summing daily shift entries, subtracting unpaid lunch breaks, or converting 7h 45m into decimal 7.75 hours for billing.',
    howToSteps: [
      'Enter the first hours and minutes values.',
      'Select Add (+) or Subtract (−) and enter the second duration.',
      'Read total HH:MM, total minutes, and decimal hours.',
    ],
    example: {
      input: '7h 45m + 2h 30m',
      output: '10h 15m (615 minutes · 10.25 decimal hours)',
      note: 'Decimal hours multiply directly by hourly rates (10.25 × $40 = $410).',
    },
    inputOptions: 'Non-negative integer hours and minutes. Minutes over 59 carry automatically into hours.',
    resultGuide: 'If subtracting a larger duration from a smaller one, the sign shows the negative balance clearly.',
    commonMistakes: [
      'Typing 7:30 as 7.30 hours—30 minutes is 0.50 decimal hours, not 0.30.',
      'Forgetting to convert total minutes back to base-60 before reporting HH:MM.',
    ],
    comparison: [
      {slug: 'time-duration-calculator', label: 'Time Duration Calculator', reason: 'Use when you have clock timestamps (e.g., 22:30 to 06:15) instead of durations.'},
    ],
    faqs: [
      {question: 'Why show decimal hours?', answer: 'Payroll and invoicing software multiply hours by hourly rates using base-10 decimals (e.g., 15 min = 0.25 h).'},
      {question: 'Can minutes exceed 59?', answer: 'Yes—90 minutes is treated identically to 1 hour 30 minutes.'},
    ],
  },
  'time-duration-calculator': {
    seoDescription: 'Measure elapsed hours and minutes between two clock times, automatically supporting overnight shifts that cross midnight.',
    whenToUse: 'Best for calculating work shift lengths, sleep duration, parking stays, or overnight travel legs between two 24-hour clock times.',
    howToSteps: [
      'Enter the Start clock time (HH:MM).',
      'Enter the End clock time (HH:MM).',
      'Check total elapsed time and decimal hours—overnight spans add 24 hours automatically.',
    ],
    example: {
      input: 'Start = 22:30, End = 06:15',
      output: '7h 45m (7.75 decimal hours · overnight shift)',
      note: 'End < Start automatically wraps past midnight.',
    },
    inputOptions: 'Standard 24-hour HH:MM inputs. Does not span multiple full days (use Date Difference for multi-day intervals).',
    resultGuide: 'Decimal hours output lets you plug shift hours directly into timesheets or wage sheets.',
    commonMistakes: [
      'Entering 12-hour PM times without converting (e.g., 02:00 instead of 14:00).',
      'Forgetting to deduct unpaid break time after computing total shift span.',
    ],
    comparison: [
      {slug: 'time-calculator', label: 'Time Calculator', reason: 'Use to add or subtract duration lengths (e.g., 4h 20m + 1h 55m).'},
    ],
    faqs: [
      {question: 'How are overnight shifts handled?', answer: 'Whenever the end time is earlier than the start time, 24 hours are added so midnight-crossing shifts calculate accurately.'},
      {question: 'What if start and end times are identical?', answer: 'Elapsed duration reports 0h 0m.'},
    ],
  },
  'time-zone-converter': {
    seoDescription: 'Compare live current time across major global IANA time zones with automatic Daylight Saving Time handling via browser Intl API.',
    whenToUse: 'Quickly check what time it is right now in New York, London, Berlin, Tokyo, Seoul, Sydney, and other hubs before sending a message or dialing.',
    howToSteps: [
      'Open the page to see live synchronized times across major IANA zones.',
      'Compare date rollovers (yesterday/tomorrow) beside each city.',
      'Use Meeting Time Finder if you need to plan a future meeting across zones.',
    ],
    example: {
      input: '14:00 UTC',
      output: 'New York 09:00 EST (10:00 EDT) · London 14:00 GMT (15:00 BST) · Tokyo 23:00 JST',
      note: 'DST offsets shift automatically according to your browser’s IANA time-zone database.',
    },
    inputOptions: 'Uses official IANA identifiers (e.g., America/New_York, Europe/London, Asia/Seoul) updated by your OS/browser.',
    resultGuide: 'Always check the weekday and calendar date—East Asia is often one calendar day ahead of North America.',
    commonMistakes: [
      'Memorizing a fixed hour difference (like +9h or −5h) that breaks twice a year during DST switches.',
      'Confusing EST (winter UTC−5) with EDT (summer UTC−4).',
    ],
    comparison: [
      {slug: 'meeting-time-finder', label: 'Meeting Time Finder', reason: 'Use when comparing future working-hour overlap across selected cities.'},
      {slug: 'world-clock', label: 'World Clock', reason: 'Use to customize and monitor your own selected city clock list.'},
    ],
    faqs: [
      {question: 'Does this handle Daylight Saving Time automatically?', answer: 'Yes. Your browser’s built-in IANA database adjusts offsets automatically on transition dates.'},
      {question: 'Why does UTC never shift?', answer: 'Coordinated Universal Time (UTC) is a fixed global reference standard with no summer time adjustment.'},
    ],
  },
  'days-between-dates-calculator': {
    seoDescription: 'Quickly count total calendar days and full weeks between two dates using leap-year-safe UTC midnight math.',
    whenToUse: 'Ideal when you only need a fast raw day count—such as hotel nights, medication courses, shipping transit windows, or challenge lengths.',
    howToSteps: [
      'Select the starting date.',
      'Select the ending date.',
      'Read total calendar days and full weeks plus remaining days.',
    ],
    example: {
      input: '2026-03-01 to 2026-03-15',
      output: '14 days (2 weeks, 0 days · 15 days inclusive)',
      note: 'Check elapsed vs. inclusive count depending on whether both endpoints count.',
    },
    inputOptions: 'Any two Gregorian calendar dates.',
    resultGuide: 'Elapsed days represent nights or 24-hour spans; add 1 when counting both the start and end dates inclusively (e.g., a 3-day conference Mon–Wed).',
    commonMistakes: [
      'Confusing hotel nights (exclusive: check-out − check-in) with inclusive seminar days.',
      'Forgetting leap days on spans covering February of a leap year.',
    ],
    comparison: [
      {slug: 'date-difference-calculator', label: 'Date Difference Calculator', reason: 'Use for a full years/months/days breakdown.'},
      {slug: 'working-days-calculator', label: 'Working Days Calculator', reason: 'Use to exclude weekends and public holidays.'},
    ],
    faqs: [
      {question: 'Is Days Between Dates exclusive or inclusive?', answer: 'The primary count is exclusive elapsed days (Mar 1 to Mar 2 = 1 day), with an inclusive note provided for clarity.'},
      {question: 'Can I enter dates in reverse order?', answer: 'Yes—the tool outputs the positive span between the two dates.'},
    ],
  },
  'working-days-calculator': {
    seoDescription: 'Count Monday–Friday business days between two dates while subtracting weekend days and custom public holiday counts.',
    whenToUse: 'Estimate delivery SLAs, notice periods, sprint capacities, billing cycles, or leave deductions excluding Saturdays, Sundays, and holidays.',
    howToSteps: [
      'Select the Start and End dates for your period.',
      'Enter the number of weekday public holidays that fall inside the range.',
      'Read total calendar days, weekend days excluded, and net working days.',
    ],
    example: {
      input: '2026-05-01 (Fri) to 2026-05-10 (Sun), Holidays = 1',
      output: '10 calendar days · 4 weekend days · 5 net working days',
      note: 'Only subtract holidays that fall on Mon–Fri so weekends are not double-deducted.',
    },
    inputOptions: 'Inclusive date range plus optional integer count of weekday holidays.',
    resultGuide: 'Double-check regional holiday calendars separately—this tool does not assume a specific country’s holiday schedule.',
    commonMistakes: [
      'Subtracting a holiday that already fell on Saturday or Sunday, double-counting the day off.',
      'Assuming every country follows a Mon–Fri workweek (some regions use Sun–Thu).',
    ],
    faqs: [
      {question: 'Are both the start and end dates counted?', answer: 'Yes, if they fall on weekdays (Monday through Friday).'},
      {question: 'Why enter holiday count manually?', answer: 'Public holidays vary by country, state, and company policy, so a custom count avoids applying the wrong regional calendar.'},
    ],
  },

  // ==================== UNIT CONVERTERS (10) ====================
  'length-converter': {
    seoDescription: 'Convert mm, cm, m, km, inches, feet, yards, and miles using exact international yard and pound agreement factors.',
    whenToUse: 'Useful for DIY projects, apparel sizing, screen diagonals, running distances, and translating architectural plans between metric and imperial.',
    howToSteps: [
      'Enter your length measurement.',
      'Select the starting unit (e.g., cm, inches, miles).',
      'Read instant conversions across all metric and imperial units simultaneously.',
    ],
    example: {
      input: '5 feet',
      output: '60 in · 1.524 m · 152.4 cm',
      note: 'Exact factor: 1 ft = 0.3048 m (1 in = 25.4 mm).',
    },
    inputOptions: 'Accepts integers and decimals across 8 length units: mm, cm, m, km, in, ft, yd, mi.',
    resultGuide: 'For heights like 5 ft 10 in, convert to decimal feet (5.833 ft) or inches (70 in) first.',
    commonMistakes: [
      'Entering 5.10 for 5 feet 10 inches—5.10 ft is actually 5 ft 1.2 in.',
      'Confusing statute miles (1.609 km) with nautical miles (1.852 km).',
    ],
    faqs: [
      {question: 'Are these exact international standards?', answer: 'Yes—1 inch = exactly 25.4 mm, 1 foot = 0.3048 m, and 1 mile = 1,609.344 m.'},
      {question: 'How many centimeters are in an inch?', answer: 'Exactly 2.54 cm.'},
    ],
  },
  'weight-converter': {
    seoDescription: 'Convert mg, g, kg, metric tons, ounces, pounds, and British stone using exact international avoirdupois mass definitions.',
    whenToUse: 'Convert shipping weights, luggage limits, gym plates, baking ingredients, and body weight across kg, lb, oz, and stone.',
    howToSteps: [
      'Enter the weight value.',
      'Pick the source unit (g, kg, lb, oz, stone, or metric ton).',
      'Copy any target unit from the full conversion table.',
    ],
    example: {
      input: '10 kg',
      output: '22.0462 lb · 352.7396 oz · 1.5747 stone',
      note: '1 lb is defined as exactly 0.45359237 kg.',
    },
    inputOptions: 'Supports mg, g, kg, metric ton (1,000 kg), oz, lb, and UK stone (14 lb).',
    resultGuide: 'Avoid confusing metric tons (1,000 kg) with US short tons (907.18 kg).',
    commonMistakes: [
      'Confusing mass ounces (oz ≈ 28.35 g) with fluid ounces (fl oz, a volume unit).',
      'Forgetting that 1 stone equals 14 lb, not 10 lb.',
    ],
    faqs: [
      {question: 'How many grams are in an ounce?', answer: 'One avoirdupois ounce equals 28.349523125 g.'},
      {question: 'Is a metric ton equal to 2,000 pounds?', answer: 'No—1 metric ton (tonne) is 1,000 kg ≈ 2,204.62 lb, whereas a US short ton is 2,000 lb.'},
    ],
  },
  'temperature-converter': {
    seoDescription: 'Convert accurately between Celsius (°C), Fahrenheit (°F), and Kelvin (K) with exact affine formulas and instant cross-scale output.',
    whenToUse: 'Check weather forecasts, oven temperatures, scientific lab notes, or fever readings across metric, US, and SI scales.',
    howToSteps: [
      'Enter a temperature reading (negative values allowed).',
      'Choose °C, °F, or K as the input scale.',
      'Read exact values on the other two scales immediately.',
    ],
    example: {
      input: '100 °C',
      output: '212 °F · 373.15 K',
      note: 'Water boils at 100 °C / 212 °F at standard atmospheric pressure.',
    },
    inputOptions: 'Supports negative numbers and decimals. Physically, Kelvin cannot fall below 0 K (absolute zero: −273.15 °C).',
    resultGuide: 'Because Celsius and Fahrenheit have different zero offsets, always use the full formula rather than multiplying by 1.8 alone.',
    commonMistakes: [
      'Using temperature point conversion for a temperature *difference* (a 10 °C rise equals an 18 °F rise, not 50 °F).',
      'Adding a degree symbol to Kelvin (SI standard writes 300 K, not 300 °K).',
    ],
    faqs: [
      {question: 'At what temperature do °C and °F match?', answer: 'Both scales read the exact same value at −40° (−40 °C = −40 °F).'},
      {question: 'What is normal human body temperature across scales?', answer: 'Roughly 37 °C, 98.6 °F, or 310.15 K.'},
    ],
  },
  'volume-converter': {
    seoDescription: 'Convert mL, L, m³, US fl oz, cups, pints, US liquid gallons, and UK imperial gallons with explicit US vs UK unit separation.',
    whenToUse: 'Ideal for translating international recipes, fuel tank capacities, beverage labels, and aquarium sizes without US/UK gallon mix-ups.',
    howToSteps: [
      'Enter the volume amount.',
      'Choose the exact unit—pay attention to US vs. UK labels.',
      'Read equivalent metric and imperial capacities instantly.',
    ],
    example: {
      input: '1 US gallon',
      output: '3.7854 L · 0.8327 UK gal · 128 US fl oz',
      note: '1 UK imperial gallon is larger at 4.54609 L.',
    },
    inputOptions: 'Distinguishes US liquid gallons/pints/cups from UK imperial gallons.',
    resultGuide: 'Metric mL and L are identical worldwide; US and UK customary liquid measures differ by ~20%.',
    commonMistakes: [
      'Assuming a US gallon and a UK gallon hold the same amount of fuel.',
      'Using US cups (236.59 mL) when a recipe specifies metric cups (250 mL).',
    ],
    faqs: [
      {question: 'How many mL are in 1 US cup?', answer: 'Approximately 236.59 mL (8 US fluid ounces).'},
      {question: 'Why is the UK gallon larger than the US gallon?', answer: 'The 1824 British imperial system redefined the gallon as the volume of 10 pounds of water (~4.546 L), while the US kept the older Queen Anne wine gallon (~3.785 L).'},
    ],
  },
  'area-converter': {
    seoDescription: 'Convert cm², m², km², hectares, ft², yd², acres, and Korean pyeong (평) accurately for real estate, land, and flooring projects.',
    whenToUse: 'Compare property listings internationally, estimate paint/tile coverage, or translate agricultural plots between acres and hectares.',
    howToSteps: [
      'Enter the area value.',
      'Select the starting unit (e.g., m², ft², acre, or pyeong).',
      'Read all equivalent surface areas simultaneously.',
    ],
    example: {
      input: '84 m²',
      output: '904.1685 ft² · 25.41 pyeong · 0.0084 ha',
      note: 'Common apartment floor area comparison across Korea, US/UK, and Europe.',
    },
    inputOptions: 'Supports 8 area units including Korean pyeong (1 pyeong ≈ 3.305785 m²).',
    resultGuide: 'Remember area scales by the square of length (1 m = 3.281 ft, so 1 m² = 10.764 ft²).',
    commonMistakes: [
      'Multiplying square meters by 3.28 instead of 10.764 when converting to square feet.',
      'Comparing net exclusive area (전용면적) with gross supply area (공급면적) in property listings.',
    ],
    faqs: [
      {question: 'How many square meters are in 1 acre?', answer: 'Approximately 4,046.856 m² (0.4047 hectares).'},
      {question: 'How big is 1 hectare?', answer: 'Exactly 10,000 m² (a 100 m × 100 m square, or ~2.471 acres).'},
    ],
  },
  'speed-converter': {
    seoDescription: 'Convert m/s, km/h, mph, knots, and ft/s accurately for driving limits, running pace checks, aviation, and marine forecasts.',
    whenToUse: 'Translate road speed limits while traveling, wind speeds in weather advisories, or vessel speeds reported in knots.',
    howToSteps: [
      'Enter the speed measurement.',
      'Choose m/s, km/h, mph, knot, or ft/s.',
      'Read all equivalent speeds instantly.',
    ],
    example: {
      input: '100 km/h',
      output: '62.1371 mph · 27.7778 m/s · 53.9957 knots',
      note: '1 mph = exactly 1.609344 km/h; 1 knot = exactly 1.852 km/h.',
    },
    inputOptions: 'Linear conversion across 5 standard speed units.',
    resultGuide: 'Use m/s for physics calculations and knots for nautical or aviation weather reports.',
    commonMistakes: [
      'Confusing knots with mph—1 knot is ~1.15 mph, not 1 mph.',
      'Dividing km/h by 3.6 backwards (km/h → m/s divides by 3.6; m/s → km/h multiplies by 3.6).',
    ],
    faqs: [
      {question: 'How do you convert km/h to m/s quickly?', answer: 'Divide km/h by 3.6 (for example, 36 km/h = 10 m/s).'},
      {question: 'What is 1 knot?', answer: 'One nautical mile (1,852 m) per hour.'},
    ],
  },
  'data-storage-converter': {
    seoDescription: 'Convert decimal SI units (KB/MB/GB/TB) and binary IEC units (KiB/MiB/GiB/TiB) to reconcile drive labels with OS capacity readings.',
    whenToUse: 'Check why a newly bought 1 TB SSD appears as 931 GiB in Windows, or convert cloud bandwidth quotas into binary memory terms.',
    howToSteps: [
      'Enter the storage amount.',
      'Choose decimal (1000-based) or binary (1024-based) unit carefully.',
      'Compare exact equivalents across both SI and IEC scales.',
    ],
    example: {
      input: '1 TB (decimal 10¹² bytes)',
      output: '1,000 GB · 931.3226 GiB · 0.9095 TiB',
      note: 'Explains why OS utilities report ~7% less than box labels.',
    },
    inputOptions: 'Handles Bytes, KB/MB/GB/TB (SI decimal) and KiB/MiB/GiB/TiB (IEC binary).',
    resultGuide: 'Check whether your hosting provider or OS uses base-1000 or base-1024 before sizing backups.',
    commonMistakes: [
      'Assuming a 1 TB drive is missing space—it has all 1 trillion bytes, just displayed in binary GiB.',
      'Mixing up megabytes (MB) with megabits (Mbps, 8× smaller) used by internet speed plans.',
    ],
    comparison: [
      {slug: 'file-size-converter', label: 'File Size Converter', reason: 'Use when you also need bit-level conversions (bits, kbps/Mbps sizing).'},
    ],
    faqs: [
      {question: 'How many MB are in 1 GB under SI rules?', answer: '1,000 MB (decimal). In binary IEC terms, 1 GiB equals 1,024 MiB.'},
      {question: 'Which OS shows decimal GB?', answer: 'Modern macOS and Linux utilities often report decimal GB (1,000³), while Windows File Explorer uses binary powers of 1,024 labeled as GB.'},
    ],
  },
  'pressure-converter': {
    seoDescription: 'Convert Pa, kPa, bar, atm, PSI, and mmHg (Torr) for tire inflation, scuba diving, HVAC gauges, and weather barometers.',
    whenToUse: 'Check European car door tire stickers (bar/kPa) against US air pumps (PSI), or translate blood pressure/barometric readings in mmHg.',
    howToSteps: [
      'Enter the pressure reading.',
      'Select the source unit (Pa, kPa, bar, atm, PSI, or mmHg).',
      'Read all equivalent pressure units immediately.',
    ],
    example: {
      input: '2.2 bar',
      output: '220 kPa · 31.9083 PSI · 2.1712 atm',
      note: 'Typical passenger car tire pressure conversion.',
    },
    inputOptions: 'Covers SI (Pa, kPa), metric (bar), standard atmosphere (atm), imperial (PSI), and mmHg.',
    resultGuide: 'Tire gauges report *gauge* pressure above ambient atmospheric pressure, not absolute pressure.',
    commonMistakes: [
      'Confusing 1 bar (100 kPa) with 1 atm (101.325 kPa)—they differ by ~1.3%.',
      'Reading kPa as PSI on a pump gauge (220 kPa is ~32 PSI, never 220 PSI).',
    ],
    faqs: [
      {question: 'How many PSI equal 1 bar?', answer: 'Approximately 14.5038 PSI.'},
      {question: 'What is standard sea-level atmospheric pressure?', answer: '1 atm = 101.325 kPa = 760 mmHg ≈ 14.696 PSI.'},
    ],
  },
  'energy-converter': {
    seoDescription: 'Convert joules (J), kilojoules (kJ), calories, kcal, Wh, kWh, and BTU for nutrition labels, batteries, electricity bills, and heating specs.',
    whenToUse: 'Translate food packaging between kJ and kcal, compare battery capacity (Wh) against utility bills (kWh), or size room heaters (BTU).',
    howToSteps: [
      'Enter the energy amount.',
      'Choose the unit (J, kJ, cal, kcal, Wh, kWh, or BTU).',
      'Read exact equivalents across nutrition, electrical, and thermal units.',
    ],
    example: {
      input: '1 kWh',
      output: '3.6 MJ (3,600 kJ) · 860.42 kcal · 3,412.14 BTU',
      note: 'Using thermochemical calorie (1 cal = 4.184 J).',
    },
    inputOptions: 'Supports J, kJ, cal, kcal (dietary Calorie), Wh, kWh, and BTU.',
    resultGuide: 'Remember *energy* (kWh) is total consumption over time, whereas *power* (kW) is instantaneous rate.',
    commonMistakes: [
      'Confusing small scientific calories (cal) with food Calories (1 food Calorie = 1 kcal = 1,000 cal).',
      'Mixing up kW (power rating) with kWh (energy used).',
    ],
    comparison: [
      {slug: 'power-converter', label: 'Power Converter', reason: 'Use for watts, kW, horsepower (hp/PS), and BTU/h rates instead of total energy.'},
    ],
    faqs: [
      {question: 'How many kilojoules are in 1 food Calorie (kcal)?', answer: '1 kcal equals 4.184 kJ (roughly 4.2 kJ on nutrition labels).'},
      {question: 'How many Wh equal 1 kWh?', answer: 'Exactly 1,000 Wh.'},
    ],
  },
  'fuel-economy-converter': {
    seoDescription: 'Convert fuel efficiency accurately between km/L, L/100 km, US MPG, and UK MPG—handling inverse efficiency scales automatically.',
    whenToUse: 'Compare vehicle spec sheets across North America (US MPG), Europe (L/100 km), UK (imperial MPG), and Korea/Japan (km/L).',
    howToSteps: [
      'Enter your fuel economy number (> 0).',
      'Choose its exact regional scale (km/L, L/100km, US MPG, or UK MPG).',
      'Compare equivalent ratings side by side.',
    ],
    example: {
      input: '6.0 L/100 km',
      output: '16.67 km/L · 39.20 US MPG · 47.08 UK MPG',
      note: 'Lower L/100 km corresponds to higher MPG and km/L.',
    },
    inputOptions: 'Requires positive numbers. Handles inverse scaling between L/100 km and distance-per-volume scales automatically.',
    resultGuide: 'Remember UK imperial MPG appears ~20% higher than US MPG for the exact same car because the UK gallon is larger.',
    commonMistakes: [
      'Comparing US MPG directly with UK MPG brochures without adjusting for gallon size.',
      'Assuming a higher L/100 km number is more efficient—it actually means more fuel burned.',
    ],
    faqs: [
      {question: 'How do you convert km/L to L/100 km?', answer: 'Divide 100 by the km/L value (for example, 100 ÷ 20 km/L = 5.0 L/100 km).'},
      {question: 'Why are UK MPG ratings higher than US MPG for the same car?', answer: 'A UK gallon holds 4.546 L versus 3.785 L for a US gallon, so a car travels 20% farther per UK gallon.'},
    ],
  },

  // ==================== EVERYDAY & FINANCE (8) ====================
  'tip-calculator': {
    seoDescription: 'Compute gratuity amounts with quick 10%, 15%, 18%, 20%, or custom tip rates and split the restaurant bill evenly across guests.',
    whenToUse: 'Check exact tip amounts at dining tables, salons, or group dinners without awkward mental math.',
    howToSteps: [
      'Enter the pre-tax or total bill amount.',
      'Choose a quick preset (10%, 15%, 18%, 20%) or enter a custom tip %.',
      'Set the number of people to see tip and total per guest.',
    ],
    example: {
      input: 'Bill = 80.00, Tip = 18%, People = 4',
      output: 'Tip = 14.40 · Total = 94.40 · Per person = 23.60',
      note: 'Adjust tip custom % to match local dining customs.',
    },
    inputOptions: 'Non-negative bill and tip %, plus guest count (≥ 1).',
    resultGuide: 'Shows both total bill with tip and exact per-person share rounded to two decimals.',
    commonMistakes: [
      'Accidentally tipping on top of an already-included automatic service charge or gratuity.',
      'Leaving People at 1 when checking individual shares for a group table.',
    ],
    comparison: [
      {slug: 'split-bill-calculator', label: 'Split Bill Calculator', reason: 'Use for general shared group expenses with flat fees or flexible tip splits.'},
    ],
    faqs: [
      {question: 'Should you tip on pre-tax or post-tax totals?', answer: 'Etiquette guides generally suggest tipping on the pre-tax subtotal, though many people use the post-tax total for convenience.'},
      {question: 'Can I split the tip for a large group?', answer: 'Yes—enter the party size to divide both tip and grand total evenly.'},
    ],
  },
  'split-bill-calculator': {
    seoDescription: 'Divide restaurant checks, Airbnb stays, rideshares, or shared group expenses evenly with optional tip or service fee.',
    whenToUse: 'Quickly settle group tabs among friends, roommates, or coworkers with clear per-person amounts.',
    howToSteps: [
      'Enter the shared bill subtotal.',
      'Add an optional tip or service percentage.',
      'Set how many people are splitting to view each person’s share.',
    ],
    example: {
      input: 'Bill = 150.00, Tip/Fee = 10%, People = 3',
      output: 'Grand Total = 165.00 · Per person = 55.00',
      note: 'Check rounding pennies if total does not divide cleanly by party size.',
    },
    inputOptions: 'Works with any currency—the math is currency-agnostic.',
    resultGuide: 'When dividing totals like $100 by 3 ($33.33), one person typically adds the remaining cent.',
    commonMistakes: [
      'Forgetting delivery fees or tax before entering the bill subtotal.',
      'Using an equal split when one person ordered significantly more (adjust manually after finding shared items).',
    ],
    comparison: [
      {slug: 'tip-calculator', label: 'Tip Calculator', reason: 'Use when quick restaurant gratuity presets (10/15/18/20%) are the priority.'},
    ],
    faqs: [
      {question: 'Does this support uneven item-by-item splitting?', answer: 'This tool calculates equal shares. Subtract individual extras first if splitting only shared appetizers or utilities.'},
      {question: 'What if the split creates fractional cents?', answer: 'Per-person values round to two decimal places; multiply back to verify total coverage.'},
    ],
  },
  'unit-price-calculator': {
    seoDescription: 'Calculate cost per single unit and per 100 units (g, mL, pieces) to spot real grocery savings and bulk-buy deals.',
    whenToUse: 'Use in supermarkets or online shops when comparing packages with awkward weights like 340 g vs. 500 g.',
    howToSteps: [
      'Enter the package price.',
      'Enter total weight, volume, or piece count.',
      'Compare cost per 1 unit and per 100 units.',
    ],
    example: {
      input: 'Price = 4.50, Quantity = 300 (g)',
      output: 'Per 1 g = 0.015 · Per 100 g = 1.50',
      note: 'Per-100 scaling makes small decimal prices easy to compare mentally.',
    },
    inputOptions: 'Works for grams, milliliters, ounces, sheets, capsules, or any consistent unit.',
    resultGuide: 'Always ensure both items you compare are measured in the same unit (both g, both mL, or both pieces).',
    commonMistakes: [
      'Comparing ounces against grams without converting first.',
      'Assuming larger family packs are always cheaper per unit—occasionally smaller promo packs win.',
    ],
    comparison: [
      {slug: 'price-comparison-calculator', label: 'Price Comparison Calculator', reason: 'Use to enter Option A and Option B side by side and calculate exact % savings.'},
    ],
    faqs: [
      {question: 'Why display price per 100 units?', answer: 'Grocery items often cost fractions of a cent per gram or mL; scaling by 100 makes differences clear.'},
      {question: 'Can I compare liquid soap and refills?', answer: 'Yes, enter total mL for each bottle.'},
    ],
  },
  'price-comparison-calculator': {
    seoDescription: 'Compare two package sizes (Option A vs. Option B) side by side to identify the cheaper unit price and exact savings percentage.',
    whenToUse: 'Settle "is the bulk jar actually cheaper?" debates quickly at the store or when evaluating SaaS monthly vs. annual seat pricing.',
    howToSteps: [
      'Enter Price and Quantity for Option A.',
      'Enter Price and Quantity for Option B.',
      'Read which option wins and the exact unit-price % savings.',
    ],
    example: {
      input: 'A: $6.00 / 400 g · B: $10.00 / 750 g',
      output: 'Option B is better ($0.0133/g vs. $0.0150/g) — saves 11.1% per unit',
      note: 'Both quantities must share the same unit (e.g., both grams or both count).',
    },
    inputOptions: 'Both prices must be ≥ 0 and both quantities > 0.',
    resultGuide: 'A tie reports equal unit value; otherwise the lower unit cost is highlighted alongside percentage savings.',
    commonMistakes: [
      'Comparing 16 oz directly against 500 g without converting units first.',
      'Buying a bulk perishable item that expires before you finish it, erasing unit-price savings.',
    ],
    comparison: [
      {slug: 'unit-price-calculator', label: 'Unit Price Calculator', reason: 'Use when evaluating a single product’s unit cost against a mental benchmark.'},
    ],
    faqs: [
      {question: 'Can I compare monthly vs. annual bundles?', answer: 'Yes—enter total price and number of months as quantity.'},
      {question: 'How is the savings % calculated?', answer: '((Higher unit price − Lower unit price) ÷ Higher unit price) × 100.'},
    ],
  },
  'tax-calculator': {
    seoDescription: 'Universal VAT, GST, and sales tax calculator to add tax to a net price or extract the pre-tax subtotal from a gross receipt.',
    whenToUse: 'Ideal for freelancers issuing invoices, travelers checking VAT refunds, or accountants reconciling gross receipts at any tax rate.',
    howToSteps: [
      'Enter the amount (net or gross).',
      'Set your applicable VAT, GST, or sales tax rate (%).',
      'Read both "Add tax (Net → Gross)" and "Remove tax (Gross → Net)" outputs.',
    ],
    example: {
      input: 'Amount = 110.00, Tax Rate = 10%',
      output: 'If Net: Gross = 121.00 (Tax 11.00) · If Gross: Net = 100.00 (Tax 10.00)',
      note: 'Extracting 10% tax divides by 1.10 rather than multiplying by 0.90.',
    },
    inputOptions: 'Accepts any percentage tax rate (e.g., 5%, 8%, 10%, 19%, 20%, 21%).',
    resultGuide: 'Use Net → Gross when quoting a pre-tax price. Use Gross → Net when splitting tax out of a final receipt.',
    commonMistakes: [
      'Subtracting 10% from a 10%-VAT-inclusive receipt (110 − 11 = 99 instead of the true 100 net base).',
      'Using a single flat rate when a receipt mixes taxable and tax-exempt items.',
    ],
    comparison: [
      {slug: 'discount-calculator', label: 'Discount Calculator', reason: 'Use when combining a percentage discount with sales tax.'},
    ],
    faqs: [
      {question: 'Why does removing 20% VAT not equal subtracting 20%?', answer: 'VAT is added to the net price (Net × 1.20 = Gross), so reversing it divides Gross by 1.20 (equal to 16.67% of Gross).'},
      {question: 'Does this cover country-specific exemptions?', answer: 'No—this is a universal rate calculator. Check regional tools for VAT/GST rules.'},
    ],
  },
  'savings-calculator': {
    seoDescription: 'Project savings growth from an initial deposit plus recurring monthly contributions with monthly compounding and contribution breakdown.',
    whenToUse: 'Plan emergency funds, down-payment goals, or education savings to see how much comes from deposits versus interest earned.',
    howToSteps: [
      'Enter your starting balance (can be 0).',
      'Enter monthly contribution, annual nominal interest rate (%), and duration in years.',
      'Review projected balance, total contributions, and total pre-tax interest.',
    ],
    example: {
      input: 'Initial = 1,000 · Monthly = 200 · Rate = 4% · Years = 5',
      output: 'Contributions = 13,000 · Interest ≈ 1,480.78 · Future Value ≈ 14,480.78',
      note: 'Pre-tax projection compounded monthly.',
    },
    inputOptions: 'Monthly compounding schedule. Enter annual interest rate as a percentage (e.g., 4.5).',
    resultGuide: 'Compare Contributions vs. Interest to judge how strongly compounding contributes over your chosen horizon.',
    commonMistakes: [
      'Forgetting that bank interest taxes and inflation reduce real purchasing power.',
      'Entering a monthly interest rate instead of the annual percentage rate.',
    ],
    comparison: [
      {slug: 'compound-interest-calculator', label: 'Compound Interest Calculator', reason: 'Use to compare daily, monthly, quarterly, or annual compounding frequencies.'},
      {slug: 'simple-interest-calculator', label: 'Simple Interest Calculator', reason: 'Use for flat, non-compounding interest calculations.'},
    ],
    faqs: [
      {question: 'Are local interest withholding taxes deducted?', answer: 'No—projections display pre-tax growth so you can apply your own jurisdiction’s tax rules.'},
      {question: 'What if I start with $0 and only save monthly?', answer: 'Set initial deposit to 0 and enter your monthly contribution amount.'},
    ],
  },
  'simple-interest-calculator': {
    seoDescription: 'Calculate linear, non-compounding simple interest (I = P × r × t) with total maturity amount for short-term loans and notes.',
    whenToUse: 'Best for short-term promissory notes, basic bond coupons, or academic examples where interest does not earn interest on itself.',
    howToSteps: [
      'Enter principal amount (P).',
      'Enter annual interest rate (%) and time period in years.',
      'Read total interest earned and final maturity value (P + I).',
    ],
    example: {
      input: 'P = 5,000 · Rate = 6% · Years = 3',
      output: 'Interest = 900.00 · Total = 5,900.00',
      note: 'Each year earns an identical 300.00 (5,000 × 0.06).',
    },
    inputOptions: 'Supports fractional years (e.g., 0.5 for 6 months, 0.25 for 3 months).',
    resultGuide: 'Simple interest grows linearly. For multi-year savings accounts or investments, compare with Compound Interest.',
    commonMistakes: [
      'Entering months (e.g., 6) in the Years field instead of 0.5.',
      'Using simple interest to estimate credit card debt or long-term CDs, which typically compound.',
    ],
    comparison: [
      {slug: 'compound-interest-calculator', label: 'Compound Interest Calculator', reason: 'Use when interest earns interest over time.'},
    ],
    faqs: [
      {question: 'How do I calculate simple interest for 6 months?', answer: 'Enter 0.5 in the Years field.'},
      {question: 'When is simple interest smaller than compound interest?', answer: 'Whenever there is more than one compounding period at a positive interest rate.'},
    ],
  },
  'compound-interest-calculator': {
    seoDescription: 'Model long-term compound growth across daily, monthly, quarterly, or annual schedules with optional recurring monthly contributions.',
    whenToUse: 'Compare investment horizons, retirement contributions, or the difference between annual and monthly compounding on a loan or deposit.',
    howToSteps: [
      'Enter principal, annual rate (%), and years.',
      'Optionally add a monthly contribution.',
      'Switch compounding frequency (daily, monthly, quarterly, annual) to compare yield impact.',
    ],
    example: {
      input: 'P = 10,000 · Rate = 5% · Years = 10 · Annual compounding',
      output: 'Future Value = 16,288.95 (Interest = 6,288.95)',
      note: 'Simple interest over the same term would be only 5,000.00—compounding adds 1,288.95.',
    },
    inputOptions: 'Supports compounding frequency selection and optional recurring monthly deposits.',
    resultGuide: 'Higher compounding frequencies produce slightly higher effective annual yields (APY) for the same nominal APR.',
    commonMistakes: [
      'Expecting guaranteed stock-market returns—real investments fluctuate rather than growing smoothly.',
      'Ignoring management fees or taxes, which compound negatively against long-term returns.',
    ],
    comparison: [
      {slug: 'simple-interest-calculator', label: 'Simple Interest Calculator', reason: 'Use when interest does not reinvest.'},
      {slug: 'savings-calculator', label: 'Savings Calculator', reason: 'Use for a streamlined monthly-compounding savings goal projection.'},
    ],
    faqs: [
      {question: 'Does daily compounding earn much more than monthly compounding?', answer: 'Usually only a small fraction of a percent more per year at typical rates (e.g., 5% nominal → 5.127% daily vs. 5.116% monthly).'},
      {question: 'What is the Rule of 72?', answer: 'Divide 72 by the annual interest rate to estimate doubling time (at 6%, money doubles in ~12 years).'},
    ],
  },

  // ==================== TEXT TOOLS (20) ====================
  'character-counter': {
    seoDescription: 'Count characters with and without spaces, emoji-safe graphemes, UTF-8 byte length, lines, and estimated reading time in your browser.',
    whenToUse: 'Check SMS/meta-description length limits, social post caps, Korean/Japanese byte limits in legacy forms, or article reading estimates.',
    howToSteps: [
      'Paste or type text into the editor box.',
      'Review live counts for with/without spaces, graphemes, UTF-8 bytes, and lines.',
      'Adjust copy until it fits your target character or byte limit.',
    ],
    example: {
      input: 'Hello 😊',
      output: '7 code units · 6+1 graphemes (emoji = 1 grapheme) · 10 UTF-8 bytes',
      note: 'Standard ASCII uses 1 byte, CJK characters use 3 bytes, and many emojis use 4 bytes in UTF-8.',
    },
    inputOptions: 'Handles Unicode, Korean, Japanese, Chinese, accented Latin, and emoji safely via TextEncoder and Intl.Segmenter.',
    resultGuide: 'Use grapheme count for visual character limits and UTF-8 bytes for database columns or API payload limits.',
    commonMistakes: [
      'Assuming emoji always counts as 1 character in older databases (UTF-16 counts it as 2, UTF-8 uses 4 bytes).',
      'Counting trailing newlines accidentally pasted from spreadsheets.',
    ],
    comparison: [
      {slug: 'word-counter', label: 'Word Counter', reason: 'Use when your goal is essay/article word counts across English or CJK text.'},
    ],
    faqs: [
      {question: 'Why does byte count differ from character count?', answer: 'UTF-8 encodes ASCII as 1 byte, accented European letters as 2 bytes, Korean/Japanese/Chinese as 3 bytes, and most emojis as 4 bytes.'},
      {question: 'How is reading time estimated?', answer: 'Based on standard average silent reading speeds applied to your live text.'},
    ],
  },
  'word-counter': {
    seoDescription: 'Multilingual word counter powered by Intl.Segmenter for accurate English, Korean, Japanese, Chinese, and European word counts.',
    whenToUse: 'Check blog post lengths, translation quotes, academic word caps, or CJK copy that lacks spaces between words.',
    howToSteps: [
      'Select your text language/locale in the page switcher if counting CJK text.',
      'Paste your draft into the text input.',
      'Inspect live word count alongside character and line metrics.',
    ],
    example: {
      input: 'The quick brown fox jumps.',
      output: '5 words · 26 characters (with spaces)',
      note: 'For Japanese/Chinese without spaces, Intl.Segmenter segments dictionary words accurately.',
    },
    inputOptions: 'Best accuracy in modern Chromium, Safari, and Firefox browsers with Intl.Segmenter support.',
    resultGuide: 'Word counts can vary slightly from Microsoft Word depending on how hyphenated words and contractions are treated.',
    commonMistakes: [
      'Using naive space-splitting on Japanese or Chinese paragraphs, which counts the whole paragraph as 1 word.',
      'Leaving extra markdown symbols or HTML tags in pasted drafts.',
    ],
    comparison: [
      {slug: 'character-counter', label: 'Character Counter', reason: 'Use for strict character/byte limits such as meta descriptions or SMS.'},
      {slug: 'duplicate-word-finder', label: 'Duplicate Word Finder', reason: 'Use to check overused words and frequency rankings.'},
    ],
    faqs: [
      {question: 'How does it count words in Japanese or Chinese?', answer: 'It uses the browser’s native Intl.Segmenter API with locale-aware word boundaries instead of splitting only by spaces.'},
      {question: 'Is my pasted document sent anywhere?', answer: 'No. Counting executes purely in browser memory.'},
    ],
  },
  'sentence-counter': {
    seoDescription: 'Count sentences accurately across Latin and CJK punctuation (. ! ? 。 ！ ？) using locale-aware Intl.Segmenter sentence boundaries.',
    whenToUse: 'Audit readability, check average sentence length in essays, or verify script/caption pacing.',
    howToSteps: [
      'Paste your paragraph or article text.',
      'View the detected sentence count and average length.',
      'Spot overly long run-on sentences to improve readability.',
    ],
    example: {
      input: 'Fast setup. No sign-up! Works offline?',
      output: '3 sentences',
      note: 'Also recognizes full-width CJK terminators (。！？).',
    },
    inputOptions: 'Processes Latin and CJK prose locally via browser Intl.Segmenter.',
    resultGuide: 'Abbreviations like "Dr." or decimal numbers like "3.14" are handled more cleanly than simple period counting.',
    commonMistakes: [
      'Pasting bullet lists without terminal punctuation, which may merge lines or count differently than prose.',
      'Expecting ellipses (...) to count as three separate sentences.',
    ],
    faqs: [
      {question: 'Does it recognize Japanese and Chinese periods?', answer: 'Yes—full-width terminators (。！？) are segmented as sentence endings.'},
      {question: 'Are decimal numbers split into extra sentences?', answer: 'Locale-aware Intl.Segmenter prevents most decimal numbers from falsely ending a sentence.'},
    ],
  },
  'paragraph-counter': {
    seoDescription: 'Count paragraphs separated by blank lines and inspect line count and average words per paragraph for cleaner web formatting.',
    whenToUse: 'Check article scannability and ensure blog posts or newsletters break text into readable paragraphs.',
    howToSteps: [
      'Paste your formatted draft including blank lines between paragraphs.',
      'Check total paragraphs and non-empty lines.',
      'Break dense blocks into shorter sections if needed.',
    ],
    example: {
      input: 'Intro paragraph.\n\nBody paragraph.',
      output: '2 paragraphs',
      note: 'Single line breaks stay within the same paragraph; blank lines split paragraphs.',
    },
    inputOptions: 'Detects paragraph breaks separated by one or more empty/whitespace-only lines.',
    resultGuide: 'Web writing typically reads best at 2–4 sentences per paragraph on mobile screens.',
    commonMistakes: [
      'Using single Enter presses with zero blank lines when expecting separate paragraphs.',
      'Leaving invisible spaces on empty lines (handled cleanly by whitespace-aware splitting).',
    ],
    faqs: [
      {question: 'How is a paragraph separated here?', answer: 'Blocks separated by at least one blank line (\\n\\s*\\n) count as separate paragraphs.'},
      {question: 'Are leading and trailing blank lines ignored?', answer: 'Yes—empty padding at the start or end does not inflate paragraph count.'},
    ],
  },
  'remove-extra-spaces': {
    seoDescription: 'Collapse repeated spaces and tabs, trim line edges, and optionally remove line breaks to clean pasted PDF or spreadsheet text.',
    whenToUse: 'Clean messy copy pasted from PDFs, emails, OCR scans, or Excel cells containing double spaces and awkward trailing tabs.',
    howToSteps: [
      'Paste text containing excess spaces or tabs.',
      'Toggle "Preserve line breaks" depending on whether you want multi-line or single-line output.',
      'Copy the cleaned output in one click.',
    ],
    example: {
      input: '"  Hello    world\\t\\tfrom   infokit  "',
      output: '"Hello world from infokit"',
      note: 'Horizontal whitespace collapses cleanly while keeping single word spacing.',
    },
    inputOptions: 'Supports preserving line breaks or collapsing everything into one clean line.',
    resultGuide: 'Verify indentation-sensitive text (like Python or YAML) before collapsing leading spaces.',
    commonMistakes: [
      'Running this on code or Markdown indentation where leading spaces carry syntax meaning.',
      'Unchecking "Preserve line breaks" when cleaning a mailing list.',
    ],
    comparison: [
      {slug: 'text-cleaner', label: 'Text Cleaner', reason: 'Use for combined multi-step cleanup (spaces + empty lines + duplicates + trim).'},
      {slug: 'remove-empty-lines', label: 'Remove Empty Lines', reason: 'Use when you only want to strip blank rows while keeping spaces intact.'},
    ],
    faqs: [
      {question: 'Can I turn multi-line text into one single line?', answer: 'Yes—uncheck "Preserve line breaks" to collapse newlines alongside repeated spaces.'},
      {question: 'Are tabs treated as extra whitespace?', answer: 'Yes, consecutive spaces and tabs collapse down to a single space.'},
    ],
  },
  'remove-duplicate-lines': {
    seoDescription: 'Deduplicate repeated lines in exact original order with case-sensitivity and trim options plus removed-line statistics.',
    whenToUse: 'Clean email lists, keyword research exports, SKU tables, or server log entries containing duplicate rows.',
    howToSteps: [
      'Paste one entry per line.',
      'Choose whether to ignore uppercase/lowercase differences and trim spaces.',
      'Copy the unique output and verify the removed count.',
    ],
    example: {
      input: 'apple\\nbanana\\nApple\\ncherry',
      output: 'Case-insensitive: apple\\nbanana\\ncherry (1 removed)',
      note: 'First occurrence is preserved in its original order.',
    },
    inputOptions: 'Uses O(n) Set-based deduplication so even long lists process instantaneously in browser memory.',
    resultGuide: 'Check whether trailing whitespace caused near-identical lines to look distinct—turn on Trim to catch them.',
    commonMistakes: [
      'Leaving case-sensitive enabled when deduplicating email addresses (Alice@ and alice@ are usually the same inbox).',
      'Expecting sorted output—use Text Sorter afterward if you want A–Z order.',
    ],
    comparison: [
      {slug: 'text-sorter', label: 'Text Sorter', reason: 'Use to alphabetize or sort lines numerically after deduplicating.'},
    ],
    faqs: [
      {question: 'Does removing duplicates change line order?', answer: 'No—each unique line stays in the position where it first appeared.'},
      {question: 'How fast is it on thousands of lines?', answer: 'Set-based lookup runs in linear O(n) time directly in browser memory.'},
    ],
  },
  'remove-empty-lines': {
    seoDescription: 'Strip blank and whitespace-only lines from pasted text, code snippets, or CSV exports in one click.',
    whenToUse: 'Tighten double-spaced copies from PDFs, emails, or logs before pasting into spreadsheets or editors.',
    howToSteps: [
      'Paste your multi-line text.',
      'View the cleaned text with blank and space-only lines removed.',
      'Copy the compact list.',
    ],
    example: {
      input: 'Row 1\\n\\n   \\nRow 2\\n\\nRow 3',
      output: 'Row 1\\nRow 2\\nRow 3',
      note: 'Whitespace-only lines (spaces/tabs) are treated as empty and stripped.',
    },
    inputOptions: 'Filters lines where trimmed length is zero; internal spacing on non-empty lines stays untouched.',
    resultGuide: 'Verify intentional Markdown paragraph breaks aren’t needed before stripping all blank lines.',
    commonMistakes: [
      'Stripping blank lines inside Markdown or plain-text essays where blank lines act as paragraph dividers.',
      'Forgetting leading/trailing spaces on kept lines (use Remove Extra Spaces if you also want trimming).',
    ],
    faqs: [
      {question: 'Are lines containing only tabs removed?', answer: 'Yes—both spaces and tabs count as empty when trimming.'},
      {question: 'Does this remove spaces inside sentences?', answer: 'No, only completely blank rows are removed.'},
    ],
  },
  'remove-line-breaks': {
    seoDescription: 'Join wrapped multi-line text or PDF columns into a single clean paragraph or comma-separated list.',
    whenToUse: 'Fix hard line wraps from PDF copy-paste, emails, or convert a column of IDs into a comma-separated SQL/Excel list.',
    howToSteps: [
      'Paste multi-line text or a vertical list.',
      'Pick your join separator (space, comma + space, semicolon, or none).',
      'Copy the unwrapped output.',
    ],
    example: {
      input: '101\\n102\\n103 (separator: ", ")',
      output: '101, 102, 103',
      note: 'Use Space mode for prose paragraphs and Comma mode for lists or IDs.',
    },
    inputOptions: 'Supports space, comma + space, semicolon, or empty separator.',
    resultGuide: 'Trailing whitespace on each line is trimmed before joining so you don’t get double spaces.',
    commonMistakes: [
      'Joining hyphenated PDF words (like "multi-\\nline") with a space—remove trailing hyphens manually if needed.',
      'Selecting empty separator on prose paragraphs, which merges adjacent words together.',
    ],
    comparison: [
      {slug: 'text-converter', label: 'Text Delimiter Converter', reason: 'Use when converting between commas, tabs, semicolons, pipes, and CSV quotes.'},
    ],
    faqs: [
      {question: 'Can I turn a vertical column into a comma-separated list?', answer: 'Yes—choose the comma + space separator.'},
      {question: 'Are blank lines skipped?', answer: 'Yes, empty lines are ignored cleanly before joining.'},
    ],
  },
  'add-line-breaks': {
    seoDescription: 'Insert line breaks after every sentence, at a fixed character width, or around a custom delimiter.',
    whenToUse: 'Format long walls of text for readability, wrap plain-text emails to 72 characters, or split semicolon-separated strings into rows.',
    howToSteps: [
      'Paste the single-line or dense block of text.',
      'Select Sentence, Fixed Width, or Custom Delimiter mode.',
      'Copy the broken multi-line output.',
    ],
    example: {
      input: 'apple;banana;cherry (delimiter: ";")',
      output: 'apple\\nbanana\\ncherry',
      note: 'Sentence mode also supports CJK punctuation (。！？).',
    },
    inputOptions: 'Three modes: sentence punctuation, character width wrapping, or custom delimiter.',
    resultGuide: 'Double-check fixed-width output on tables or URLs so long links remain usable.',
    commonMistakes: [
      'Splitting URLs or file paths when using "/" as a custom delimiter.',
      'Breaking abbreviations when forcing punctuation-based splits.',
    ],
    faqs: [
      {question: 'Does sentence mode handle Japanese and Chinese periods?', answer: 'Yes—both ASCII (. ! ?) and full-width (。 ！ ？) terminators trigger breaks.'},
      {question: 'Can I wrap lines for plain-text email guidelines?', answer: 'Yes—use fixed width mode set to 72 or 80 characters.'},
    ],
  },
  'uppercase-converter': {
    seoDescription: 'Convert text to ALL CAPS cleanly with full Unicode support for accented European characters (é, ü, ñ).',
    whenToUse: 'Standardize SKU codes, acronyms, SQL keywords, headers, or fix accidentally lowercase IDs.',
    howToSteps: [
      'Paste text into the input panel.',
      'Review the instant ALL CAPS result.',
      'Copy the converted text.',
    ],
    example: {
      input: 'café résumé — sku-42b',
      output: 'CAFÉ RÉSUMÉ — SKU-42B',
      note: 'Unicode mapping preserves accented letters properly.',
    },
    inputOptions: 'Numbers, punctuation, Korean/Japanese/Chinese characters, and emojis stay untouched.',
    resultGuide: 'For headings that should capitalize only the first letter of major words, switch to Title Case.',
    commonMistakes: [
      'Converting entire long emails to ALL CAPS, which reads aggressively and hurts readability.',
      'Transforming case-sensitive passwords, URLs, or API tokens unintentionally.',
    ],
    comparison: [
      {slug: 'lowercase-converter', label: 'Lowercase Converter', reason: 'Use to normalize text to all lowercase (e.g., emails, tags, URL slugs).'},
      {slug: 'title-case-converter', label: 'Title Case Converter', reason: 'Use for polished headlines and book/article titles.'},
    ],
    faqs: [
      {question: 'Are accented letters like é and ü uppercased?', answer: 'Yes—native Unicode case mapping converts them to É and Ü.'},
      {question: 'Does uppercase conversion affect numbers or symbols?', answer: 'No, only cased alphabetic characters change.'},
    ],
  },
  'lowercase-converter': {
    seoDescription: 'Convert any text to lowercase instantly—ideal for cleaning email addresses, tags, URL slugs, and accidentally Caps-Locked drafts.',
    whenToUse: 'Normalize mixed-case user inputs before pasting into spreadsheets, email tools, CSS classes, or case-sensitive lists.',
    howToSteps: [
      'Paste mixed-case or ALL CAPS text.',
      'Review the instant lowercase output.',
      'Copy the normalized result.',
    ],
    example: {
      input: 'Hello.World@Example.COM',
      output: 'hello.world@example.com',
      note: 'Safe for normalizing email lists and hashtags.',
    },
    inputOptions: 'Unicode-safe String.toLowerCase() preserves digits, symbols, and non-cased scripts.',
    resultGuide: 'Double-check proper nouns, acronyms (API, SQL, PDF), or German nouns if using this on prose.',
    commonMistakes: [
      'Lowercasing base64 tokens or short URLs (like bit.ly codes), which are case-sensitive.',
      'Leaving acronyms lowercase in formal headlines.',
    ],
    comparison: [
      {slug: 'uppercase-converter', label: 'Uppercase Converter', reason: 'Use for ALL CAPS codes, headers, or SQL keywords.'},
      {slug: 'title-case-converter', label: 'Title Case Converter', reason: 'Use for article headlines with minor-word rules.'},
    ],
    faqs: [
      {question: 'Does it alter numbers, emojis, or CJK text?', answer: 'No—only alphabetic characters with case variants are converted.'},
      {question: 'Is this safe for API keys?', answer: 'No—never change the case of passwords, hashes, or API keys.'},
    ],
  },
  'title-case-converter': {
    seoDescription: 'Format headlines and article titles neatly by capitalizing major words while keeping short articles and prepositions lowercase.',
    whenToUse: 'Polish blog titles, slide headings, book names, or email subject lines without manually retyping each word.',
    howToSteps: [
      'Paste your draft headline or multi-line list of titles.',
      'Check minor words like "the", "of", and "and" stay lowercase mid-title.',
      'Copy the finished headline.',
    ],
    example: {
      input: 'a guide to the fundamentals of web design',
      output: 'A Guide to the Fundamentals of Web Design',
      note: 'Leading words and words immediately after sentence punctuation always capitalize.',
    },
    inputOptions: 'Applies standard English headline minor-word rules line by line.',
    resultGuide: 'Review brand names (like iPhone, macOS, YouTube) and acronyms (SEO, PDF, USB) manually afterward.',
    commonMistakes: [
      'Leaving intentional camelCase brand names unmodified isn’t guaranteed—always double-check trademarks.',
      'Using Title Case for non-English languages like French or German where capitalization rules differ.',
    ],
    comparison: [
      {slug: 'uppercase-converter', label: 'Uppercase Converter', reason: 'Use for ALL CAPS labels or codes.'},
      {slug: 'lowercase-converter', label: 'Lowercase Converter', reason: 'Use for uniform lowercase tags or emails.'},
    ],
    faqs: [
      {question: 'Are short words capitalized at the start of a headline?', answer: 'Yes—the first word of a line or after terminal punctuation is always capitalized.'},
      {question: 'Which minor words stay lowercase?', answer: 'Common short articles, conjunctions, and prepositions such as a, an, the, and, of, in, on, to, and for.'},
    ],
  },
  'text-sorter': {
    seoDescription: 'Sort text lines alphabetically (A–Z / Z–A), numerically, by character length, or reverse order using locale-aware comparison.',
    whenToUse: 'Organize bibliographies, glossary terms, ranked scores, or exported lists cleanly before sharing or importing.',
    howToSteps: [
      'Paste one item per line.',
      'Select sort mode (A–Z, Z–A, Numeric, Shortest/Longest, or Reverse).',
      'Copy the sorted list.',
    ],
    example: {
      input: '100\\n2\\n30 (Numeric vs. Alphabetical)',
      output: 'Numeric: 2, 30, 100 · Alphabetical: 100, 2, 30',
      note: 'Use Numeric mode whenever sorting numbers so "100" does not come before "2".',
    },
    inputOptions: 'Handles Unicode text via locale-aware sorting and parses leading numeric values in Numeric mode.',
    resultGuide: 'Check whether blank lines appeared at the top—combine with Remove Empty Lines first if needed.',
    commonMistakes: [
      'Sorting prices or IDs alphabetically, which places 10 before 2.',
      'Forgetting to deduplicate identical entries first if you want a clean unique index.',
    ],
    faqs: [
      {question: 'Does numeric sort handle decimals and negatives?', answer: 'Yes—values are compared numerically rather than character-by-character.'},
      {question: 'Can I reverse my existing list order without sorting?', answer: 'Yes—choose Reverse order to flip bottom-to-top.'},
    ],
  },
  'text-reverser': {
    seoDescription: 'Reverse text safely by Unicode characters (emoji-intact), word order per line, or complete line sequence.',
    whenToUse: 'Useful for palindrome checks, flipping log chronology (newest ↔ oldest), or playful mirrored text formatting.',
    howToSteps: [
      'Paste your text or multi-line log.',
      'Pick Character, Word-per-line, or Line order reversal.',
      'Copy the reversed output.',
    ],
    example: {
      input: 'Line 1\\nLine 2\\nLine 3 (Line order)',
      output: 'Line 3\\nLine 2\\nLine 1',
      note: 'Character mode uses Array.from() so standard emoji pairs don’t corrupt.',
    },
    inputOptions: 'Supports three distinct reversal modes across Unicode strings.',
    resultGuide: 'Use Line order when flipping timestamped logs; Word order keeps spelling intact.',
    commonMistakes: [
      'Using Character mode when you only meant to flip line order in a chronological list.',
      'Expecting complex multi-codepoint emoji sequences (family/flag emojis) to remain fused if reversed char-by-char.',
    ],
    faqs: [
      {question: 'Does reversing break standard emojis?', answer: 'No—Array.from() iterates Unicode code points so surrogate pairs stay intact.'},
      {question: 'Can I reverse a list of items from bottom to top?', answer: 'Yes—use Line order mode.'},
    ],
  },
  'text-compare': {
    seoDescription: 'Compare two text blocks line by line using an LCS diff algorithm to highlight additions, deletions, and unchanged lines locally.',
    whenToUse: 'Spot edits between contract drafts, compare config files, verify translation updates, or check code snippet changes safely offline.',
    howToSteps: [
      'Paste the original version in the left box.',
      'Paste the modified version in the right box.',
      'Inspect highlighted added (+), removed (−), and unchanged lines.',
    ],
    example: {
      input: 'Left: "price: 100" · Right: "price: 120"',
      output: '− price: 100  /  + price: 120',
      note: 'Lines up to 800 per side are compared cleanly in browser memory.',
    },
    inputOptions: 'Pure local LCS line diff capped at 800 lines per side to keep browser tabs fast.',
    resultGuide: 'Added lines appear marked for the right input; removed lines show what existed only on the left.',
    commonMistakes: [
      'Pasting documents over 800 lines without noticing the truncation notice.',
      'Comparing text where only Windows (CRLF) vs. Unix (LF) line endings or trailing spaces differ.',
    ],
    faqs: [
      {question: 'Is my contract or source code uploaded?', answer: 'Never. Diffing executes strictly inside your browser.'},
      {question: 'Why is there an 800-line limit?', answer: 'Standard LCS comparison uses O(m×n) memory; capping at 800 lines keeps mobile and desktop browsers responsive.'},
    ],
  },
  'duplicate-word-finder': {
    seoDescription: 'Detect repeated words and rank word frequencies across multilingual prose with minimum word-length filtering.',
    whenToUse: 'Edit essays for overused buzzwords, check keyword density in drafts, or spot repetitive phrasing in marketing copy.',
    howToSteps: [
      'Paste your draft or article.',
      'Adjust minimum word length to filter out short filler words.',
      'Review ranked duplicate frequencies from highest to lowest.',
    ],
    example: {
      input: 'Fast tools make fast workflows feel fast (min length: 3)',
      output: 'fast: 3 occurrences',
      note: 'Intl.Segmenter handles multilingual word boundaries accurately.',
    },
    inputOptions: 'Adjustable minimum character length helps exclude "a", "to", or "is" noise.',
    resultGuide: 'Focus on repeating content words (adjectives, verbs, nouns) rather than normal grammar connectors.',
    commonMistakes: [
      'Leaving min length at 1, which floods results with articles and prepositions.',
      'Forgetting punctuation normalization if pasted text includes unusual unicode symbols.',
    ],
    comparison: [
      {slug: 'word-counter', label: 'Word Counter', reason: 'Use for overall total word count instead of repetition ranking.'},
      {slug: 'remove-duplicate-lines', label: 'Remove Duplicate Lines', reason: 'Use to delete entire identical lines rather than counting repeated words.'},
    ],
    faqs: [
      {question: 'Can I ignore short words?', answer: 'Yes—raise the minimum word length filter (for example, to 4 characters).'},
      {question: 'Does this support Korean, Japanese, and Chinese?', answer: 'Yes, using browser Intl.Segmenter word segmentation.'},
    ],
  },
  'random-string-generator': {
    seoDescription: 'Generate cryptographically random alphanumeric, hex, or symbol strings locally via Web Crypto API for tokens, IDs, and test data.',
    whenToUse: 'Create API test tokens, verification nonces, temporary invite codes, or salt strings without relying on Math.random().',
    howToSteps: [
      'Choose your desired string length and quantity.',
      'Toggle character sets (uppercase, lowercase, numbers, symbols).',
      'Copy the generated strings directly from browser memory.',
    ],
    example: {
      input: 'Length = 16 · Upper + Lower + Digits',
      output: 'e.g., k8P2mX9qR4vT7nB1 (unique each run)',
      note: 'Generated via crypto.getRandomValues() with unbiased sampling.',
    },
    inputOptions: 'Select custom lengths and character classes; zero server calls or history logging.',
    resultGuide: 'For memorable passwords with entropy readout and strength indicators, use the dedicated Password Generator.',
    commonMistakes: [
      'Using very short strings (4–6 chars) for security tokens where brute-force collisions are easy.',
      'Sharing generated secret tokens over unencrypted chat apps.',
    ],
    comparison: [
      {slug: 'password-generator', label: 'Password Generator', reason: 'Use for human-oriented passwords with entropy estimate.'},
      {slug: 'uuid-generator', label: 'UUID Generator (v4)', reason: 'Use for standard RFC 4122 hyphenated 36-character identifiers.'},
    ],
    faqs: [
      {question: 'Is this stronger than Math.random()?', answer: 'Yes—it uses the browser’s cryptographically secure pseudorandom number generator (crypto.getRandomValues()).'},
      {question: 'Are generated tokens saved anywhere?', answer: 'No. Values live strictly in volatile memory on your screen.'},
    ],
  },
  'lorem-ipsum-generator': {
    seoDescription: 'Generate clean placeholder paragraphs, sentences, or words for UI wireframes, typography tests, and print mockups.',
    whenToUse: 'Fill layout grids, card previews, or font-pairing demos with realistic Latin-style text length before final copy arrives.',
    howToSteps: [
      'Pick output mode: Paragraphs, Sentences, or Words.',
      'Choose how many units to generate.',
      'Copy the clean placeholder text into Figma, CSS, or your CMS.',
    ],
    example: {
      input: 'Mode = Paragraphs · Count = 1',
      output: 'One standard Lorem ipsum placeholder paragraph ready for layout testing.',
      note: 'Deterministic generator runs instantly offline.',
    },
    inputOptions: 'Switch freely between paragraphs, sentences, and exact word counts.',
    resultGuide: 'Test real localized content lengths too—German and French strings are often 20–30% longer than English.',
    commonMistakes: [
      'Forgetting to replace Lorem ipsum with real copy before launching a live site (hurts SEO and trust).',
      'Testing layouts only with Latin text when production supports CJK or RTL scripts.',
    ],
    faqs: [
      {question: 'Can I generate an exact number of words?', answer: 'Yes—switch mode to Words and pick your desired count.'},
      {question: 'Does Lorem ipsum have copyright restrictions?', answer: 'No—classic placeholder text derived from Cicero can be used freely in mockups.'},
    ],
  },
  'markdown-preview': {
    seoDescription: 'Write Markdown side by side with an XSS-safe React preview using zero innerHTML injection and strict http/https/mailto link filtering.',
    whenToUse: 'Draft README files, GitHub issues, documentation notes, or blog outlines safely in your browser before publishing.',
    howToSteps: [
      'Type or paste Markdown into the left editor.',
      'Inspect live rendered headings, lists, links, tables, and code blocks on the right.',
      'Copy your finished Markdown source cleanly.',
    ],
    example: {
      input: '# Release Notes\\n- **Added** export\\n- Fixed [docs](https://example.com)',
      output: 'Rendered heading H1 + bullet list with bold text and safe hyperlink.',
      note: 'Raw HTML tags and javascript: links are intentionally neutralized.',
    },
    inputOptions: 'Supports headings, bold/italic, lists, links, code spans/blocks, and blockquotes safely.',
    resultGuide: 'Links allow only http, https, and mailto protocols to prevent XSS attacks.',
    commonMistakes: [
      'Expecting embedded <script> or custom <div> HTML styles to execute—blocked by design.',
      'Forgetting a blank line before a list or heading, which can flatten formatting.',
    ],
    faqs: [
      {question: 'Is it safe to paste untrusted Markdown?', answer: 'Yes. The preview builds React elements directly with zero dangerouslySetInnerHTML or innerHTML calls.'},
      {question: 'Why are javascript: links blocked?', answer: 'For security, only http, https, and mailto links are rendered as clickable anchors.'},
    ],
  },
  'text-replace': {
    seoDescription: 'Find and replace plain text or JavaScript regular expressions with live match counts, case sensitivity, and clear syntax error reporting.',
    whenToUse: 'Bulk-update product codes, swap date separators, rename placeholders in templates, or clean patterns using regex capture groups.',
    howToSteps: [
      'Paste source text into the editor.',
      'Enter the Find string (or regex pattern) and Replacement text.',
      'Toggle Regex, Case-sensitive, and Replace all, then copy the updated text.',
    ],
    example: {
      input: 'Text: "2026-01-05" · Find: "(\\d{4})-(\\d{2})-(\\d{2})" · Replace: "$2/$3/$1" (Regex)',
      output: '01/05/2026',
      note: 'Invalid regex syntax displays a clear message instead of crashing.',
    },
    inputOptions: 'Supports literal text replacement and safe JavaScript RegExp mode with capture groups ($1, $2).',
    resultGuide: 'Check the match counter before copying to confirm you didn’t replace unintended substrings.',
    commonMistakes: [
      'Leaving Regex mode on when searching literal dots (.) or brackets ([]), which act as wildcards.',
      'Forgetting Case-sensitive mode when renaming capitalized proper nouns.',
    ],
    comparison: [
      {slug: 'regex-tester', label: 'Regex Tester', reason: 'Use to inspect match indices and capture groups before running bulk replacements.'},
    ],
    faqs: [
      {question: 'How do I replace only the first occurrence?', answer: 'Uncheck "Replace all" to update only the first match.'},
      {question: 'What happens if my regex has a typo?', answer: 'A try/catch block catches the RegExp error and displays it cleanly without losing your text.'},
    ],
  },

  // ==================== PDF TOOLS (first 5) ====================
  'pdf-merge': {
    seoDescription: 'Combine multiple PDF documents into one ordered file 100% locally in your browser using pdf-lib—no uploads or page limits.',
    whenToUse: 'Join monthly invoices, scanned ID pages, contract annexes, or presentation handouts into a single shareable PDF.',
    howToSteps: [
      'Select two or more PDF files from your device.',
      'Use Up/Down controls to set the exact page order.',
      'Click Merge and download the combined PDF immediately.',
    ],
    example: {
      input: 'cover.pdf (2 pp) + report.pdf (8 pp)',
      output: 'merged.pdf (10 pp) keeping original vector text and embedded fonts.',
      note: 'Original files on your device remain untouched.',
    },
    inputOptions: 'Supports unencrypted standard PDFs processed entirely in browser memory (recommended up to 50 MB total).',
    resultGuide: 'If one file is password-protected, unlock it first—encrypted PDFs cannot be merged without decryption.',
    commonMistakes: [
      'Adding files in reverse order without reordering before clicking Merge.',
      'Attempting to merge massive 200 MB scan bundles on low-memory mobile browsers.',
    ],
    comparison: [
      {slug: 'pdf-page-editor', label: 'PDF Page Editor', reason: 'Use to reorder, rotate, or remove pages inside a single PDF.'},
      {slug: 'image-to-pdf', label: 'Image to PDF', reason: 'Use to convert JPG/PNG/WebP photos into a PDF before merging.'},
    ],
    faqs: [
      {question: 'Are confidential PDFs uploaded to a server?', answer: 'No. Merging uses pdf-lib locally inside your browser tab memory.'},
      {question: 'Does merging compress or blur text?', answer: 'No. Original page streams and vector fonts are copied intact.'},
      {question: 'Can I reorder files before merging?', answer: 'Yes—use the Up/Down buttons next to each added PDF.'},
    ],
  },
  'pdf-split': {
    seoDescription: 'Split a PDF into separate single-page PDFs or pull a custom page range (e.g., 1-3, 5) locally inside your browser.',
    whenToUse: 'Break a scanned batch packet into standalone documents or pull just the signature section from a long contract.',
    howToSteps: [
      'Select a single PDF file from your device.',
      'Choose individual pages or type a custom range such as "1-3, 5".',
      'Generate and download the split PDF file(s).',
    ],
    example: {
      input: 'handbook.pdf (12 pp) · Range: "1-3, 12"',
      output: 'New 4-page PDF containing pages 1, 2, 3, and 12.',
      note: 'Original handbook.pdf is never modified.',
    },
    inputOptions: 'Unencrypted PDFs with comma-separated page numbers and hyphen ranges.',
    resultGuide: 'Always verify the resulting page count matches the range you intended before emailing.',
    commonMistakes: [
      'Entering a page number higher than the PDF’s actual page count.',
      'Using semicolons instead of commas in the range input.',
    ],
    comparison: [
      {slug: 'pdf-page-extract', label: 'PDF Page Extract', reason: 'Use specifically to pull selected pages into one new subset PDF.'},
      {slug: 'pdf-page-delete', label: 'PDF Page Delete', reason: 'Use when it is faster to specify the few pages you want *removed*.'},
    ],
    faqs: [
      {question: 'How do I format a custom range?', answer: 'Use commas and hyphens like "1-3, 5, 8-10".'},
      {question: 'Is vector text quality preserved?', answer: 'Yes—pdf-lib copies page objects directly without rasterizing.'},
    ],
  },
  'pdf-rotate': {
    seoDescription: 'Fix upside-down or sideways PDF scans by rotating all or selected pages 90°, 180°, or 270° with zero quality loss.',
    whenToUse: 'Correct landscape spreadsheets scanned in portrait mode or upside-down receipts before printing or submitting forms.',
    howToSteps: [
      'Load your PDF file.',
      'Choose 90°, 180°, or 270° rotation and optional page range.',
      'Apply rotation and download the fixed PDF.',
    ],
    example: {
      input: 'scan.pdf (page 2 sideways) · Rotate 90° clockwise · Pages: "2"',
      output: 'Updated PDF with page 2 upright and all other pages unchanged.',
      note: 'Updates rotation metadata only—no re-compression.',
    },
    inputOptions: 'Applies rotation metadata cleanly via pdf-lib page.setRotation().',
    resultGuide: 'Open the downloaded file in your PDF viewer to confirm orientation looks upright before printing.',
    commonMistakes: [
      'Leaving the page range blank when only one page is sideways (rotates every page).',
      'Applying 90° twice instead of choosing 180° directly.',
    ],
    comparison: [
      {slug: 'pdf-page-editor', label: 'PDF Page Editor', reason: 'Use when you need to rotate different pages by different angles plus reorder or delete.'},
    ],
    faqs: [
      {question: 'Does rotating blur scanned images or text?', answer: 'No. It updates only the PDF page rotation flag without rasterizing content.'},
      {question: 'Can I rotate just one page?', answer: 'Yes—enter that page number in the range box.'},
    ],
  },
  'pdf-page-extract': {
    seoDescription: 'Extract specific pages (e.g., 2, 4-6) from any unencrypted PDF into a brand-new standalone PDF document locally.',
    whenToUse: 'Pull a single certificate, invoice page, or executive summary out of a multi-page report to share cleanly.',
    howToSteps: [
      'Upload your source PDF file.',
      'Enter the exact page numbers or ranges to keep (e.g., "2, 4-6").',
      'Download the newly created subset PDF.',
    ],
    example: {
      input: 'annual-report.pdf (40 pp) · Extract: "2, 5-7"',
      output: 'extracted.pdf (4 pages in order: 2, 5, 6, 7).',
      note: 'Fast alternative to printing to PDF when you want intact hyperlinks and text.',
    },
    inputOptions: 'Supports comma-separated numbers and hyphenated ranges on standard unencrypted PDFs.',
    resultGuide: 'Pages appear in the exact sequence listed in your extraction query.',
    commonMistakes: [
      'Listing pages to *remove* instead of pages to *keep* (use PDF Page Delete for exclusion).',
      'Exceeding the maximum page number of the document.',
    ],
    comparison: [
      {slug: 'pdf-split', label: 'PDF Split', reason: 'Use when splitting a document into separate individual page files.'},
      {slug: 'pdf-page-delete', label: 'PDF Page Delete', reason: 'Use when you want to drop a couple of pages and keep the rest.'},
    ],
    faqs: [
      {question: 'Does extracting modify my original PDF?', answer: 'No—your original file remains untouched on disk.'},
      {question: 'Can I extract a single page?', answer: 'Yes—enter just that number (for example, "3").'},
    ],
  },
  'pdf-page-delete': {
    seoDescription: 'Remove unwanted blank, cover, or confidential pages from a PDF locally and download the cleaned document immediately.',
    whenToUse: 'Clean trailing blank scan pages, drop draft appendices, or omit internal cover sheets before sending a PDF externally.',
    howToSteps: [
      'Choose the PDF you want to clean.',
      'Specify which page numbers or ranges to remove (e.g., "1, 4-5").',
      'Download the trimmed PDF.',
    ],
    example: {
      input: 'packet.pdf (6 pp) · Delete: "1, 6"',
      output: 'cleaned.pdf (4 pp containing original pages 2, 3, 4, and 5).',
      note: 'At least one page must remain in every valid PDF.',
    },
    inputOptions: 'Accepts single numbers and ranges. Prevents deleting 100% of pages.',
    resultGuide: 'Note that deleting a page does not redact text on kept pages—use proper redaction tools for sensitive text within a page.',
    commonMistakes: [
      'Mixing up "pages to delete" with "pages to keep" (double-check before downloading).',
      'Assuming table-of-contents links inside remaining pages automatically renumber.',
    ],
    comparison: [
      {slug: 'pdf-page-extract', label: 'PDF Page Extract', reason: 'Use when keeping only a few pages from a large PDF is faster.'},
      {slug: 'pdf-page-editor', label: 'PDF Page Editor', reason: 'Use for visual card-by-card delete, restore, rotate, and reorder.'},
    ],
    faqs: [
      {question: 'What happens if I try to delete every page?', answer: 'The tool blocks saving and shows an error notice because PDFs require at least one page.'},
      {question: 'Is text quality on remaining pages affected?', answer: 'No—kept pages are copied verbatim via pdf-lib.'},
    ],
  },
};
