import type {GlobalToolDefinition} from './globalToolsCatalog';

export const GLOBAL_TOOLS_PHASE2: GlobalToolDefinition[] = [
  // ==================== EXTRA UNITED STATES (US) ====================
  {
    id: 'us-state-tax',
    country: 'us',
    kind: 'us-state-tax',
    slug: 'state-income-tax-calculator',
    path: '/us/state-income-tax-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'State Income Tax Calculator',
    shortDesc: 'Estimate state income tax for verified 2026 no-tax and flat-rate U.S. states.',
    referenceYear: '2026 (9 no-tax + 4 flat-rate states)',
    scopeNote:
      'Covers 9 states with no general wage income tax (TX, FL, WA, NV, TN, AK, WY, SD, NH) and 4 verified flat-rate states (PA 3.07%, NC 3.99%, CO 4.40%, IL 4.95%). Progressive-bracket states such as CA and NY are intentionally excluded until full state deduction schedules are verified.',
    formulaSummary: 'Estimated State Tax = Taxable Income × State Flat Rate (where applicable).',
    seoTitle: 'US State Income Tax Calculator (2026 Verified Flat & No-Tax States) | infokit',
    seoDescription:
      'Estimate 2026 U.S. state income tax for verified no-income-tax states and flat-rate states (PA, NC, CO, IL) with transparent scope notes.',
    keywords: ['state income tax', 'flat tax state', 'no income tax state', 'pa tax', 'nc tax', 'co tax', 'il tax'],
    faqs: [
      {
        question: 'Which U.S. states have no general wage income tax in 2026?',
        answer:
          'Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, and Wyoming do not levy a broad-based state income tax on wages.',
      },
      {
        question: 'Why are California and New York not included in this dropdown?',
        answer:
          'Progressive states require multi-bracket schedules, state standard deductions, and local surtaxes. Rather than display rough guesses, only officially verified flat-rate and no-tax states are included here.',
      },
    ],
    officialLinks: [
      {label: 'Federation of Tax Administrators', url: 'https://taxadmin.org/'},
      {label: 'IRS State Tax Resources', url: 'https://www.irs.gov/'},
    ],
  },
  {
    id: 'us-property-tax',
    country: 'us',
    kind: 'us-property-tax',
    slug: 'property-tax-calculator',
    path: '/us/property-tax-calculator/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: 'Property Tax Calculator',
    shortDesc: 'Calculate annual and monthly property tax from assessed home value and tax rate.',
    referenceYear: '2026 (User-entered local mill/rate)',
    scopeNote:
      'Property taxes in the U.S. are set by counties, municipalities, and school districts. Enter your local effective rate (or millage converted to %) and any homestead exemption to estimate annual and monthly escrow cost.',
    formulaSummary: 'Annual Tax = max(0, Assessed Value − Exemption) × (Rate % ÷ 100). Monthly = Annual ÷ 12.',
    seoTitle: 'US Property Tax Calculator – Annual & Monthly Escrow Estimate | infokit',
    seoDescription:
      'Calculate U.S. annual and monthly property taxes using your home assessed value, exemption, and local effective tax rate.',
    keywords: ['property tax', 'real estate tax', 'escrow', 'home tax', 'mill rate'],
    faqs: [
      {
        question: 'Where do I find my local effective property tax rate?',
        answer:
          'Check your county assessor or tax collector website, or divide last year’s tax bill by the assessed value shown on the notice.',
      },
    ],
    officialLinks: [
      {label: 'CFPB Owning a Home Guide', url: 'https://www.consumerfinance.gov/owning-a-home/'},
    ],
  },
  {
    id: 'us-401k',
    country: 'us',
    kind: 'us-401k',
    slug: '401k-calculator',
    path: '/us/401k-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: '401(k) Contribution & Growth Calculator',
    shortDesc: 'Project 401(k) retirement savings against the 2026 IRS $24,500 elective deferral limit.',
    referenceYear: '2026 (IRS $24,500 base / $8,000 50+ / $11,250 ages 60–63)',
    scopeNote:
      'Models the 2026 IRS elective deferral limit ($24,500 under age 50) and standard catch-up (+$8,000 for ages 50+, $32,500 total). Note: under SECURE 2.0, participants turning 60–63 in 2026 have a higher $11,250 catch-up ($35,750 total), and participants age 50+ with prior-year FICA wages above $150,000 must make catch-ups on a Roth basis—neither special rule is toggled inside this calculator yet. Employer match is modeled as a simple % of salary cap. Investment returns are hypothetical.',
    formulaSummary: 'Annual Employee Contribution = min(Salary × Deferral%, 2026 IRS Cap). Future value compounds monthly.',
    seoTitle: '401(k) Calculator (2026 IRS $24,500 Limit & Match) | infokit',
    seoDescription:
      'Project U.S. 401(k) balance, employer match, and 2026 IRS contribution cap ($24,500 + $8,000 standard catch-up; notes $11,250 ages 60–63 rule).',
    keywords: ['401k', 'retirement', 'irs limit 2026', 'employer match', 'catch-up contribution', '11250'],
    faqs: [
      {
        question: 'What are the 2026 401(k) employee contribution limits?',
        answer:
          'For 2026, the IRS elective deferral limit is $24,500 (ages 49 and under). Standard catch-up is $8,000 ($32,500 total) for ages 50–59 and 64+. Participants turning 60, 61, 62, or 63 in 2026 qualify for a higher $11,250 catch-up ($35,750 total). This calculator currently models the $24,500 base and $8,000 standard catch-up only.',
      },
      {
        question: 'Does the 2026 Roth catch-up rule affect me?',
        answer:
          'Under SECURE 2.0 starting in 2026, age 50+ participants whose prior-year FICA wages with their plan sponsor exceeded $150,000 must make catch-up contributions on an after-tax Roth basis. Confirm plan rules with your employer or the IRS.',
      },
      {
        question: 'Does employer matching count toward the $24,500 limit?',
        answer:
          'No. Employer matches count toward the higher overall combined plan limit, not your individual elective deferral limit.',
      },
    ],
    officialLinks: [
      {label: 'IRS Retirement Plans', url: 'https://www.irs.gov/retirement-plans'},
    ],
  },

  // ==================== EXTRA UNITED KINGDOM (UK) ====================
  {
    id: 'uk-sdlt',
    country: 'uk',
    kind: 'uk-sdlt',
    slug: 'stamp-duty-calculator',
    path: '/uk/stamp-duty-calculator/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: 'Stamp Duty (SDLT) Calculator',
    shortDesc: 'England & Northern Ireland residential SDLT for 2026/27 (standard, FTB, additional, non-resident).',
    referenceYear: '2026/27 (England & NI SDLT)',
    scopeNote:
      'Covers residential Stamp Duty Land Tax (SDLT) in England and Northern Ireland only (0% to £125k, 2% £125k–£250k, 5% £250k–£925k, 10% £925k–£1.5m, 12% >£1.5m; First-Time Buyer relief 0% to £300k and 5% £300k–£500k on homes ≤£500k; +5% additional property surcharge; +2% non-UK resident surcharge). Scotland uses LBTT and Wales uses LTT.',
    formulaSummary: 'SDLT = Σ (Slice within band × Band rate) + applicable surcharge slices.',
    seoTitle: 'UK Stamp Duty (SDLT) Calculator 2026/27 – England & NI | infokit',
    seoDescription:
      'Free England & Northern Ireland SDLT calculator for 2026/27 residential purchases including First-Time Buyer relief, additional home +5% surcharge, and non-resident +2% surcharge.',
    keywords: ['stamp duty', 'sdlt', 'england sdlt', 'first time buyer', 'additional property'],
    faqs: [
      {
        question: 'Does this cover Scotland (LBTT) or Wales (LTT)?',
        answer:
          'No. This tool covers SDLT for England and Northern Ireland only. Scotland administers LBTT via Revenue Scotland and Wales administers LTT via Welsh Revenue Authority.',
      },
      {
        question: 'How does First-Time Buyer relief work under £500,000?',
        answer:
          'If eligible and the property price is £500,000 or less, 0% SDLT applies on the first £300,000 and 5% on the portion from £300,001 to £500,000. Above £500,000, standard rates apply to the entire price.',
      },
    ],
    officialLinks: [
      {label: 'GOV.UK Stamp Duty Land Tax', url: 'https://www.gov.uk/stamp-duty-land-tax'},
    ],
  },
  {
    id: 'uk-pension',
    country: 'uk',
    kind: 'uk-pension',
    slug: 'pension-calculator',
    path: '/uk/pension-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Workplace Pension Calculator',
    shortDesc: 'Estimate monthly and annual UK employee & employer pension contributions and projected pot.',
    referenceYear: '2026/27 (Auto-enrolment basis)',
    scopeNote:
      'Calculates percentage-based employee and employer contributions on gross salary entered (note: statutory UK auto-enrolment minimum contributions apply to qualifying earnings unless your employer uses total earnings). Long-term pot projection uses hypothetical compound growth.',
    formulaSummary: 'Annual Contribution = Salary × (Employee% + Employer%) ÷ 100. Growth compounds monthly.',
    seoTitle: 'UK Workplace Pension Calculator – Contributions & Growth | infokit',
    seoDescription:
      'Estimate UK workplace pension employee and employer contributions and project retirement pot growth in GBP (£).',
    keywords: ['uk pension', 'workplace pension', 'auto enrolment', 'retirement pot'],
    faqs: [
      {
        question: 'Are contributions calculated on full salary or qualifying earnings?',
        answer:
          'This tool applies the percentages to the gross salary you enter for simplicity. Check with your payroll provider whether your scheme uses total salary or qualifying earnings bands.',
      },
    ],
    officialLinks: [
      {label: 'MoneyHelper Pensions Guide', url: 'https://www.moneyhelper.org.uk/en/pensions-and-retirement'},
    ],
  },

  // ==================== EXTRA GERMANY (DE) ====================
  {
    id: 'de-loan',
    country: 'de',
    kind: 'de-loan',
    slug: 'kreditrechner',
    path: '/de/kreditrechner/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: 'Kreditrechner',
    shortDesc: 'Berechnen Sie Monatsrate, Zinskosten und Gesamtrückzahlung für Annuitätendarlehen in Euro (€).',
    referenceYear: '2026 (Annuitätenformel)',
    scopeNote:
      'Standard-Annuitätenberechnung mit festem Sollzinssatz über die gesamte Laufzeit. Bearbeitungsgebühren, Restschuldversicherungen oder Sondertilgungen sind nicht enthalten.',
    formulaSummary: 'Monatsrate = Darlehen × [r(1+r)^n] ÷ [(1+r)^n − 1], mit r = Sollzins ÷ 12 und n = Laufzeit × 12.',
    seoTitle: 'Kreditrechner – Monatsrate, Zinsen & Gesamtkosten | infokit Deutschland',
    seoDescription:
      'Kostenloser Kreditrechner für Deutschland: Berechnen Sie monatliche Rate, Gesamtzinsen und Rückzahlung für Ratenkredit oder Baufinanzierung in Euro (€).',
    keywords: ['kreditrechner', 'annuität', 'monatsrate', 'zinsen', 'darlehen'],
    faqs: [
      {
        question: 'Was ist der Unterschied zwischen Sollzins und Effektivzins?',
        answer:
          'Der Sollzins beschreibt die reine Verzinsung des Darlehens. Der effektive Jahreszins berücksichtigt zusätzlich Pflichtkosten wie bestimmte Bearbeitungs- oder Auszahlungsgebühren.',
      },
    ],
    officialLinks: [
      {label: 'BaFin Verbraucherinfos Kredite', url: 'https://www.bafin.de/'},
    ],
  },
  {
    id: 'de-rent-cost',
    country: 'de',
    kind: 'de-rent-cost',
    slug: 'mietkosten-rechner',
    path: '/de/mietkosten-rechner/',
    status: 'available',
    categoryKey: 'everyday',
    name: 'Mietkosten Rechner',
    shortDesc: 'Ermitteln Sie Warmmiete, Nebenkosten, Kaution und jährliche Wohnkosten auf einen Blick.',
    referenceYear: '2026',
    scopeNote:
      'Einfache Übersicht aus Kaltmiete, Betriebskosten/Heizung (Nebenkosten) und optionalen Zusatzkosten (z. B. Stellplatz, Strom, Internet). Gesetzliche Mietkaution bei Wohnraum beträgt regelmäßig bis zu 3 Nettokaltmieten (§ 551 BGB).',
    formulaSummary: 'Warmmiete = Kaltmiete + Nebenkosten; Gesamtkosten/Jahr = (Warmmiete + Zusatzkosten) × 12.',
    seoTitle: 'Mietkosten Rechner – Warmmiete & Kaution berechnen | infokit Deutschland',
    seoDescription:
      'Berechnen Sie Warmmiete, Jahreskosten, Quadratmeterpreis und maximale Kaution (3 Kaltmieten) kostenlos im Browser.',
    keywords: ['mietkosten', 'warmmiete', 'kaltmiete', 'kaution', 'nebenkosten'],
    faqs: [
      {
        question: 'Wie hoch darf die Mietkaution in Deutschland maximal sein?',
        answer:
          'Nach § 551 BGB darf die Mietkaution für Wohnraum höchstens drei Nettokaltmieten (ohne Nebenkosten) betragen.',
      },
    ],
    officialLinks: [
      {label: 'BMJ Mietrecht (BGB § 551)', url: 'https://www.gesetze-im-internet.de/bgb/__551.html'},
    ],
  },

  // ==================== EXTRA JAPAN (JP) ====================
  {
    id: 'jp-resident-tax',
    country: 'jp',
    kind: 'jp-resident-tax',
    slug: 'resident-tax-calculator',
    path: '/jp/resident-tax-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: '住民税計算（概算）',
    shortDesc: '給与所得控除（令和8年基準）・住民税基礎控除43万円・所得割10%・均等割5,000円から年額と月額を試算。',
    referenceYear: '2026（令和8年給与ベース概算）',
    scopeNote:
      '所得割10%（道府県民税4%＋市民税6%）、基礎控除43万円、均等割5,000円（森林環境税1,000円を含む標準目安）に基づく概算計算です。調整控除、ふるさと納税・住宅ローン控除、自治体独自の超過課税は含みません。',
    formulaSummary: '年額目安 = max(0, 給与所得 − 基礎控除43万円 − その他所得控除) × 10% + 均等割5,000円',
    seoTitle: '住民税計算（概算）– 年額・月額の目安シミュレーション | infokit 日本',
    seoDescription:
      '年収と社会保険料等の控除額から、住民税（所得割10%＋均等割目安5,000円）の年額・月額をブラウザ上で無料試算できます。',
    keywords: ['住民税', '所得割', '均等割', '住民税 計算', '基礎控除 43万'],
    faqs: [
      {
        question: '住民税の均等割が5,000円となっている理由は何ですか？',
        answer:
          '標準的な市民税・道府県民税の均等割合計4,000円に、国税である森林環境税1,000円を加えた一般的な目安額（合計5,000円）を使用しています。自治体により異なる場合があります。',
      },
      {
        question: '住民税はいつ納付・天引きされますか？',
        answer:
          '原則として前年1月〜12月の所得に基づき計算され、翌年6月から翌々年5月にかけて特別徴収（給与天引き）または普通徴収で納付します。',
      },
    ],
    officialLinks: [
      {label: '総務省 個人住民税', url: 'https://www.soumu.go.jp/'},
      {label: '国税庁 タックスアンサー', url: 'https://www.nta.go.jp/'},
    ],
  },

  // ==================== CHINA (CN) ====================
  {
    id: 'cn-iit',
    country: 'cn',
    kind: 'cn-iit',
    slug: 'iit-calculator',
    path: '/cn/iit-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: '个人所得税计算器',
    shortDesc: '依据综合所得7级超额累进税率（3%–45%）与年度60,000元减除费用估算个税。',
    referenceYear: '2026（综合所得年度税率表）',
    scopeNote:
      '使用现行综合所得年度7级超额累进税率表及60,000元年度基本减除费用。由于各城市五险一金缴费基数上下限差异较大，请手动填写您的年度社保公积金个人扣除额及专项附加扣除额。',
    formulaSummary: '应纳税所得额 = max(0, 年收入 − 60,000 − 社保公积金个人部分 − 专项附加扣除)；按7级速算扣除数计税。',
    seoTitle: '个人所得税计算器 – 综合所得7级税率表 | infokit 中国',
    seoDescription:
      '免费在线个人所得税估算工具，支持输入年薪、社保公积金个人扣除及专项附加扣除，按综合所得7级超额累进税率实时计算。',
    keywords: ['个税计算器', '个人所得税', '综合所得', '速算扣除数', '专项附加扣除'],
    faqs: [
      {
        question: '为什么需要手动输入社保公积金个人扣除金额？',
        answer:
          '中国五险一金缴费基数上下限及公积金缴存比例由各地级市分别公布。手动填入实际年度个人扣除额可避免套用错误的全国平均值。',
      },
      {
        question: '应纳税所得额是如何计算的？',
        answer:
          '年度综合所得应纳税所得额 = 年度收入总额 − 60,000元基本减除费用 − 个人承担的社保与公积金 − 符合条件的专项附加扣除（结果低于0时按0计）。',
      },
      {
        question: '本工具是否包含年终奖单独计税？',
        answer:
          '不包含。本工具按合并综合所得的年度7级超额累进税率表估算；如需比较全年一次性奖金单独计税与合并计税，请结合国家税务总局指引或个人所得税App核对。',
      },
    ],
    officialLinks: [
      {label: '国家税务总局（个税政策）', url: 'https://www.chinatax.gov.cn/'},
    ],
  },
  {
    id: 'cn-vat',
    country: 'cn',
    kind: 'cn-vat',
    slug: 'vat-calculator',
    path: '/cn/vat-calculator/',
    status: 'available',
    categoryKey: 'vat-sales',
    name: '增值税计算器',
    shortDesc: '支持13%、9%、6%、3%、1%常用税率/征收率的含税与不含税价税分离计算。',
    referenceYear: '2026（13% / 9% / 6% / 3% / 1%）',
    scopeNote:
      '涵盖一般纳税人常见税率（13%、9%、6%）及小规模纳税人常见征收率（3%、1%）。具体适用税目请以国家税务总局最新规定为准。',
    formulaSummary: '价税合计 = 不含税金额 × (1 + 税率)；不含税金额 = 价税合计 ÷ (1 + 税率)。',
    seoTitle: '增值税计算器（13% / 9% / 6% / 3% / 1%）价税分离 | infokit 中国',
    seoDescription:
      '免费在线增值税计算器，快速完成含税金额与不含税金额互算，支持常用税率及征收率一键切换。',
    keywords: ['增值税计算器', '价税分离', '含税', '不含税', '13%', '9%', '6%'],
    faqs: [
      {
        question: '13%、9%、6%分别适用于哪些常见业务？',
        answer:
          '一般而言，销售或进口大多数货物适用13%，交通运输/建筑/不动产等适用9%，大多数现代服务与金融服务适用6%。',
      },
      {
        question: '含税金额10,000元（税率13%）如何反算不含税金额与税额？',
        answer:
          '不含税金额 = 10,000 ÷ 1.13 ≈ 8,849.56元，增值税额 = 10,000 − 8,849.56 = 1,150.44元。价税分离时不能直接用含税价乘以13%。',
      },
      {
        question: '3%与1%征收率适用于哪类纳税人？',
        answer:
          '通常用于小规模纳税人或符合简易计税条件的业务场景；具体减免期限与开票要求请以国家税务总局最新公告为准。',
      },
    ],
    officialLinks: [
      {label: '国家税务总局（增值税）', url: 'https://www.chinatax.gov.cn/'},
    ],
  },
  {
    id: 'cn-mortgage',
    country: 'cn',
    kind: 'cn-mortgage',
    slug: 'mortgage-calculator',
    path: '/cn/mortgage-calculator/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: '房贷计算器（等额本息）',
    shortDesc: '按贷款金额、年利率与年限计算等额本息月供、总利息与还款总额（人民币 ¥）。',
    referenceYear: '2026（标准等额本息公式）',
    scopeNote:
      '基于固定利率等额本息公式测算，未包含LPR未来重定价波动、提前还款或组合贷款拆分。',
    formulaSummary: '月供 = 贷款本金 × [r(1+r)^n] ÷ [(1+r)^n − 1]（r = 年利率÷12, n = 年数×12）',
    seoTitle: '房贷计算器 – 等额本息月供与总利息测算 | infokit 中国',
    seoDescription:
      '免费在线房贷计算器，输入贷款本金、年利率和贷款年限，立即估算每月还款额、总利息及还款总额。',
    keywords: ['房贷计算器', '等额本息', '月供', '贷款利息'],
    faqs: [
      {
        question: '商业贷款和公积金贷款都可以测算吗？',
        answer:
          '可以，只需分别输入对应的贷款金额和执行年利率即可测算单一贷款月供。',
      },
      {
        question: '等额本息还款的月供特点是什么？',
        answer:
          '在利率不变的情况下，每月总还款额固定不变；还款前期利息占比较高、本金占比较低，随着剩余本金减少，后期本金占比逐步上升。',
      },
      {
        question: '为什么实际银行月供可能与本估算略有差异？',
        answer:
          '本工具按固定利率和标准月复利公式估算，未包含LPR重定价日调整、首期/末期按日计息、提前还款或组合贷款分拆等因素。',
      },
    ],
    officialLinks: [
      {label: '中国人民银行', url: 'https://www.pbc.gov.cn/'},
    ],
  },
  {
    id: 'cn-social-insurance',
    country: 'cn',
    kind: 'coming-soon',
    slug: 'social-insurance-calculator',
    path: '/cn/social-insurance-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: '五险一金计算器',
    shortDesc: '按城市社保缴费基数上下限测算（城市数据核验中）。',
    referenceYear: '2026（分城市核验中）',
    scopeNote:
      '中国各省市五险缴费基数上下限与单位/个人比例存在差异，完成权威城市表核验前暂不提供默认估算值。',
    plannedInputs: ['所在城市', '税前月薪与申报基数', '公积金缴存比例'],
    seoTitle: '五险一金计算器（准备中） | infokit 中国',
    seoDescription: '筹备中的分城市五险一金缴费测算工具。',
    keywords: ['五险一金', '社保', '缴费基数'],
    faqs: [
      {
        question: '为何五险一金计算器暂为准备中？',
        answer: '各城市上下限每年调整且差异显著，我们坚持在数据完整核验前不展示未经确认的默认费率。',
      },
    ],
    officialLinks: [{label: '人力资源和社会保障部', url: 'https://www.mohrss.gov.cn/'}],
  },
  {
    id: 'cn-housing-fund',
    country: 'cn',
    kind: 'coming-soon',
    slug: 'housing-fund-calculator',
    path: '/cn/housing-fund-calculator/',
    status: 'coming_soon',
    categoryKey: 'mortgage-loan',
    name: '住房公积金计算器',
    shortDesc: '按城市缴存比例与基数上下限测算（准备中）。',
    referenceYear: '2026（分城市核验中）',
    scopeNote:
      '住房公积金缴存基数上下限与最高贷款额度按各城市住房公积金管理中心政策执行。',
    plannedInputs: ['所在城市', '缴存基数', '个人与单位缴存比例（5%–12%）'],
    seoTitle: '住房公积金计算器（准备中） | infokit 中国',
    seoDescription: '筹备中的分城市住房公积金缴存及额度参考工具。',
    keywords: ['住房公积金', '缴存比例', '公积金贷款'],
    faqs: [
      {
        question: '在哪里查询本地最新公积金政策？',
        answer: '请访问所在城市住房公积金管理中心官网获取当年度缴存上下限公告。',
      },
    ],
    officialLinks: [{label: '中国政府网政务服务', url: 'https://www.gov.cn/'}],
  },

  // ==================== FRANCE (FR) ====================
  {
    id: 'fr-income-tax',
    country: 'fr',
    kind: 'fr-income-tax',
    slug: 'impot-revenu-calculator',
    path: '/fr/impot-revenu-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Calculateur Impôt sur le Revenu 2026',
    shortDesc: 'Estimation du barème progressif 2026 (revenus 2025) avec quotient familial (nombre de parts).',
    referenceYear: '2026 (revenus 2025)',
    scopeNote:
      'Applique les tranches 2026 par part fiscale (0 % jusqu’à 11 600 €, 11 % jusqu’à 29 579 €, 30 % jusqu’à 84 577 €, 41 % jusqu’à 181 917 €, 45 % au-delà) sur le revenu net imposable. N’inclut pas la décote, le plafonnement des effets du quotient familial, la CEHR ni les réductions/crédits d’impôt.',
    formulaSummary: 'Impôt brut = Impôt_1_part(Revenu net imposable ÷ Parts) × Parts.',
    seoTitle: 'Calculateur Impôt sur le Revenu 2026 (Barème & Parts) | infokit France',
    seoDescription:
      'Estimez votre impôt sur le revenu 2026 (revenus 2025) selon le barème progressif français et le quotient familial, gratuitement dans votre navigateur.',
    keywords: ['impôt sur le revenu', 'barème 2026', 'quotient familial', 'tmi', 'tranches impôt'],
    faqs: [
      {
        question: 'Quelles tranches sont utilisées pour l’imposition 2026 ?',
        answer:
          'Le barème 2026 (sur les revenus 2025) comprend 5 taux : 0 % jusqu’à 11 600 €, 11 % jusqu’à 29 579 €, 30 % jusqu’à 84 577 €, 41 % jusqu’à 181 917 € et 45 % au-delà.',
      },
      {
        question: 'Le plafonnement du quotient familial est-il pris en compte ?',
        answer:
          'Non. Ce simulateur donne l’impôt brut selon le barème officiel avant plafonnement, décote et crédits d’impôt. Vérifiez votre avis sur impots.gouv.fr.',
      },
    ],
    officialLinks: [
      {label: 'impots.gouv.fr', url: 'https://www.impots.gouv.fr/'},
      {label: 'Service-Public.fr', url: 'https://www.service-public.fr/'},
    ],
  },
  {
    id: 'fr-tva',
    country: 'fr',
    kind: 'fr-tva',
    slug: 'tva-calculator',
    path: '/fr/tva-calculator/',
    status: 'available',
    categoryKey: 'vat-sales',
    name: 'Calculateur TVA (HT ↔ TTC)',
    shortDesc: 'Calculez la TVA française aux taux 20 %, 10 %, 5,5 % et 2,1 % ou à un taux personnalisé.',
    referenceYear: '2026 (20 % / 10 % / 5,5 % / 2,1 %)',
    scopeNote:
      'Couvre les quatre taux métropolitains officiels : taux normal 20 %, intermédiaire 10 %, réduit 5,5 % et particulier 2,1 %. Des taux spécifiques s’appliquent en Corse et dans les DROM.',
    formulaSummary: 'TTC = HT × (1 + TVA/100) ; HT = TTC ÷ (1 + TVA/100).',
    seoTitle: 'Calculateur TVA France (20 % / 10 % / 5,5 % / 2,1 %) – HT & TTC | infokit',
    seoDescription:
      'Convertissez instantanément vos montants HT et TTC avec les taux officiels de TVA en France métropolitaine.',
    keywords: ['tva', 'ht ttc', 'calcul tva', '20%', '10%', '5,5%'],
    faqs: [
      {
        question: 'Comment passer d’un montant TTC à HT avec 20 % de TVA ?',
        answer: 'Divisez le montant TTC par 1,20. Ne soustrayez pas directement 20 % du montant TTC.',
      },
    ],
    officialLinks: [
      {label: 'Service-Public.fr (Taux de TVA)', url: 'https://www.service-public.fr/professionnels-entreprises/vosdroits/F23567'},
    ],
  },
  {
    id: 'fr-mortgage',
    country: 'fr',
    kind: 'fr-mortgage',
    slug: 'credit-immobilier-calculator',
    path: '/fr/credit-immobilier-calculator/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: 'Calculateur Crédit Immobilier',
    shortDesc: 'Simulez votre mensualité, le coût total des intérêts et le montant remboursé en euros (€).',
    referenceYear: '2026 (Amortissement constant)',
    scopeNote:
      'Calcul hors assurance emprunteur, frais de dossier, frais de garantie et frais de notaire.',
    formulaSummary: 'Mensualité = Capital × [r(1+r)^n] ÷ [(1+r)^n − 1] (r = taux annuel÷12, n = durée×12).',
    seoTitle: 'Calculateur Crédit Immobilier – Mensualité & Intérêts | infokit France',
    seoDescription:
      'Simulez gratuitement les mensualités et le coût total des intérêts de votre prêt immobilier en France.',
    keywords: ['crédit immobilier', 'prêt immobilier', 'mensualité', 'simulation prêt'],
    faqs: [
      {
        question: 'L’assurance emprunteur est-elle comprise ?',
        answer: 'Non, ce calcul porte uniquement sur le capital et les intérêts du prêt.',
      },
    ],
    officialLinks: [
      {label: 'Service-Public.fr (Crédit immobilier)', url: 'https://www.service-public.fr/'},
    ],
  },
  {
    id: 'fr-salaire-net',
    country: 'fr',
    kind: 'coming-soon',
    slug: 'salaire-net-calculator',
    path: '/fr/salaire-net-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: 'Calculateur Salaire Net',
    shortDesc: 'Conversion brut en net selon statut cadre/non-cadre et convention (en vérification).',
    referenceYear: '2026 (Vérification en cours)',
    scopeNote:
      'Les cotisations exactes dépendent du statut (cadre, non-cadre, fonction publique), de la mutuelle, de la prévoyance et des tranches de la Sécurité sociale.',
    plannedInputs: ['Salaire brut annuel/mensuel', 'Statut (cadre / non-cadre)', 'Taux de prélèvement à la source'],
    seoTitle: 'Calculateur Salaire Net (Bientôt) | infokit France',
    seoDescription: 'Outil prévu de conversion salaire brut en net pour la France.',
    keywords: ['salaire net', 'brut net', 'urssaf'],
    faqs: [
      {
        question: 'Où simuler un salaire brut/net officiel ?',
        answer: 'Utilisez le simulateur officiel de l’URSSAF (mon-entreprise.urssaf.fr).',
      },
    ],
    officialLinks: [{label: 'URSSAF', url: 'https://www.urssaf.fr/'}],
  },
  {
    id: 'fr-cotisations',
    country: 'fr',
    kind: 'coming-soon',
    slug: 'cotisations-sociales-calculator',
    path: '/fr/cotisations-sociales-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: 'Calculateur Cotisations Sociales',
    shortDesc: 'Détail des cotisations salariales et patronales URSSAF (en vérification).',
    referenceYear: '2026 (Vérification en cours)',
    scopeNote: 'En attente de vérification complète des plafonds SS, CSG/CRDS et cotisations retraite complémentaire Agirc-Arrco.',
    plannedInputs: ['Rémunération brute', 'Statut & plafond Sécurité sociale'],
    seoTitle: 'Cotisations Sociales (Bientôt) | infokit France',
    seoDescription: 'Outil prévu de calcul des cotisations sociales françaises.',
    keywords: ['cotisations sociales', 'urssaf', 'csg'],
    faqs: [
      {
        question: 'Quelle est la source officielle pour les cotisations ?',
        answer: 'Consultez urssaf.fr pour les taux et plafonds en vigueur.',
      },
    ],
    officialLinks: [{label: 'URSSAF', url: 'https://www.urssaf.fr/'}],
  },

  // ==================== CANADA (CA) ====================
  {
    id: 'ca-federal-tax',
    country: 'ca',
    kind: 'ca-federal-tax',
    slug: 'federal-tax-calculator',
    path: '/ca/federal-tax-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Canada Federal Tax Calculator (2026)',
    shortDesc: '2026 federal income tax brackets (14%–33%) with Basic Personal Amount (BPA) credit.',
    referenceYear: '2026 (Federal only — CRA)',
    scopeNote:
      'Applies 2026 Canadian federal brackets (14% / 20.5% / 26% / 29% / 33%) and the phased Basic Personal Amount ($16,452 down to $14,829 at the lowest bracket rate). Does NOT include provincial/territorial income tax, CPP/QPP, or EI contributions.',
    formulaSummary: 'Net Federal Tax = max(0, Bracket Tax − BPA × 14%).',
    seoTitle: 'Canada Federal Income Tax Calculator (2026 Brackets & BPA) | infokit',
    seoDescription:
      'Calculate 2026 Canadian federal income tax using CRA brackets (14% to 33%) and the phased Basic Personal Amount credit. Provincial taxes excluded.',
    keywords: ['canada federal tax', 'cra 2026', 'bpa', 'federal brackets', 'canadian tax'],
    faqs: [
      {
        question: 'Does this include provincial or territorial income tax?',
        answer:
          'No. Each Canadian province and territory sets separate tax brackets and surtaxes. This calculator isolates the verified 2026 federal portion only.',
      },
      {
        question: 'Why does the lowest 2026 federal rate show 14%?',
        answer:
          'Federal rate tables for 2026 reflect the reduced 14% lowest bracket rate, which also multiplies the Basic Personal Amount non-refundable credit.',
      },
    ],
    officialLinks: [
      {label: 'Canada Revenue Agency (CRA)', url: 'https://www.canada.ca/en/revenue-agency.html'},
    ],
  },
  {
    id: 'ca-gst-hst',
    country: 'ca',
    kind: 'ca-gst-hst',
    slug: 'gst-hst-calculator',
    path: '/ca/gst-hst-calculator/',
    status: 'available',
    categoryKey: 'vat-sales',
    name: 'GST / HST / PST / QST Calculator',
    shortDesc: 'Verified 2026 sales tax rates for all 13 Canadian provinces & territories (incl. NS 14%, QC 14.975%).',
    referenceYear: '2026 (All 13 provinces & territories)',
    scopeNote:
      'Includes exact combined GST/HST/PST/QST rates across all 13 provinces and territories: AB/NT/NU/YT (5% GST), BC (12%), SK (11%), MB (12%), ON (13% HST), QC (5% GST + 9.975% QST = 14.975%), NB/NL/PE (15% HST), and NS (14% HST).',
    formulaSummary: 'Total = Net × (1 + Combined Rate%). Reverse: Net = Total ÷ (1 + Combined Rate%).',
    seoTitle: 'Canada GST/HST/PST/QST Calculator (All 13 Provinces, 2026) | infokit',
    seoDescription:
      'Add or remove GST, HST, PST, and QST for any Canadian province or territory using verified 2026 rates including Ontario 13%, Nova Scotia 14%, and Quebec 14.975%.',
    keywords: ['gst hst calculator', 'canada sales tax', 'qst', 'pst', 'nova scotia 14%', 'ontario hst'],
    faqs: [
      {
        question: 'Is Quebec QST calculated on top of GST or on the pre-tax price?',
        answer:
          'Since 2013, Quebec QST (9.975%) is applied directly to the pre-tax selling price, making the combined rate with 5% GST exactly 14.975%.',
      },
    ],
    officialLinks: [
      {label: 'CRA GST/HST Provincial Rates', url: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate.html'},
    ],
  },
  {
    id: 'ca-rrsp',
    country: 'ca',
    kind: 'ca-rrsp',
    slug: 'rrsp-calculator',
    path: '/ca/rrsp-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'RRSP Deduction Limit Calculator (2026)',
    shortDesc: 'Estimate 2026 RRSP room (18% of prior-year earned income up to $33,810) and tax savings.',
    referenceYear: '2026 ($33,810 CRA cap)',
    scopeNote:
      'Computes basic 2026 new RRSP deduction room as min(18% × prior-year earned income, $33,810) minus any pension adjustment (PA), plus optional carry-forward room. Exact limit appears on your CRA Notice of Assessment.',
    formulaSummary: 'New Room = max(0, min(Earned Income × 18%, $33,810) − Pension Adjustment).',
    seoTitle: 'Canada RRSP Limit Calculator (2026 Cap $33,810) | infokit',
    seoDescription:
      'Calculate your 2026 Canadian RRSP contribution room (18% up to $33,810) and estimated tax savings at your marginal rate.',
    keywords: ['rrsp calculator', 'rrsp limit 2026', '33810', 'cra rrsp'],
    faqs: [
      {
        question: 'What is the 2026 maximum RRSP deduction limit?',
        answer:
          'The 2026 RRSP annual dollar limit is $33,810, reached when prior-year earned income is approximately $187,833.',
      },
    ],
    officialLinks: [
      {label: 'CRA RRSP Information', url: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/rrsps-related-plans.html'},
    ],
  },
  {
    id: 'ca-mortgage',
    country: 'ca',
    kind: 'ca-mortgage',
    slug: 'mortgage-calculator',
    path: '/ca/mortgage-calculator/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: 'Canada Mortgage Calculator',
    shortDesc: 'Estimate monthly Canadian mortgage payment, loan principal, and total interest in CAD ($).',
    referenceYear: '2026 (Standard amortization)',
    scopeNote:
      'Uses standard monthly compounding for quick comparison; fixed-rate Canadian mortgages are legally compounded semi-annually, which yields a slightly lower effective monthly rate.',
    formulaSummary: 'M = P × [r(1+r)^n] ÷ [(1+r)^n − 1].',
    seoTitle: 'Canada Mortgage Calculator – Monthly Payments (CAD) | infokit',
    seoDescription:
      'Free Canadian mortgage payment estimator in CAD ($). Calculate monthly payments and total interest over your amortization period.',
    keywords: ['canada mortgage', 'mortgage calculator cad', 'home loan canada'],
    faqs: [
      {
        question: 'Does this include CMHC mortgage default insurance?',
        answer: 'No. If your down payment is under 20%, factor CMHC insurance premiums into your principal manually.',
      },
    ],
    officialLinks: [
      {label: 'FCAC Mortgage Tools', url: 'https://www.canada.ca/en/financial-consumer-agency.html'},
    ],
  },
  {
    id: 'ca-provincial-tax',
    country: 'ca',
    kind: 'coming-soon',
    slug: 'provincial-tax-calculator',
    path: '/ca/provincial-tax-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: 'Provincial Tax Calculator',
    shortDesc: 'Combined provincial/territorial income tax brackets & surtaxes (in verification).',
    referenceYear: '2026 (Verification pending)',
    scopeNote: 'Pending verification of all 13 provincial and territorial bracket schedules, surtaxes, and health premiums.',
    plannedInputs: ['Province / Territory', 'Taxable income'],
    seoTitle: 'Canada Provincial Tax Calculator (Coming Soon) | infokit',
    seoDescription: 'Planned provincial and territorial income tax estimator for Canada.',
    keywords: ['provincial tax', 'ontario tax', 'quebec tax', 'bc tax'],
    faqs: [
      {
        question: 'Where can I check official provincial brackets?',
        answer: 'CRA publishes combined federal and provincial/territorial tax rates on Canada.ca.',
      },
    ],
    officialLinks: [{label: 'Canada Revenue Agency (CRA)', url: 'https://www.canada.ca/en/revenue-agency.html'}],
  },
  {
    id: 'ca-paycheque',
    country: 'ca',
    kind: 'coming-soon',
    slug: 'paycheque-calculator',
    path: '/ca/paycheque-calculator/',
    status: 'coming_soon',
    categoryKey: 'tax-salary',
    name: 'Paycheque Calculator',
    shortDesc: 'Net take-home pay with CPP/QPP, EI, federal & provincial tax (in verification).',
    referenceYear: '2026 (Verification pending)',
    scopeNote: 'Pending full verification of provincial brackets, CPP/CPP2, QPP, and EI maximum insurable earnings tables.',
    plannedInputs: ['Gross pay & frequency', 'Province / Territory', 'TD1 claim amounts'],
    seoTitle: 'Canada Paycheque Calculator (Coming Soon) | infokit',
    seoDescription: 'Planned Canadian net pay calculator with CPP/EI and provincial tax.',
    keywords: ['paycheque', 'cpp', 'ei', 'net pay canada'],
    faqs: [
      {
        question: 'Where is the official Canadian payroll calculator?',
        answer: 'Use the CRA Payroll Deductions Online Calculator (PDOC) on Canada.ca.',
      },
    ],
    officialLinks: [{label: 'CRA Payroll Deductions Calculator', url: 'https://www.canada.ca/en/revenue-agency.html'}],
  },

  // ==================== AUSTRALIA (AU) ====================
  {
    id: 'au-income-tax',
    country: 'au',
    kind: 'au-income-tax',
    slug: 'income-tax-calculator',
    path: '/au/income-tax-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Australia Income Tax Calculator (2025–26 & 2026–27)',
    shortDesc: 'Compare ATO Stage 3 resident brackets including the legislated 2026–27 cut from 16% to 15%.',
    referenceYear: '2025–26 & 2026–27 (ATO legislated)',
    scopeNote:
      'Resident Australian rates only. Toggle between FY 2025–26 (16% on $18,201–$45,000) and FY 2026–27 (15% legislated cut on $18,201–$45,000), plus standard 2% Medicare levy and employer 12.0% Super Guarantee preview. Excludes MLS, LITO, HELP/HECS debt, and non-resident rates.',
    formulaSummary: 'Tax = Resident Bracket Tax + Optional 2% Medicare Levy.',
    seoTitle: 'Australia Income Tax Calculator (2025–26 & 2026–27 15% Cut) | infokit',
    seoDescription:
      'Free ATO resident income tax calculator comparing 2025–26 (16%) and legislated 2026–27 (15%) tax brackets, 2% Medicare levy, and 12% Super Guarantee.',
    keywords: ['australia income tax', 'ato tax brackets', '2026-27 tax cut', '15% bracket', 'take home pay'],
    faqs: [
      {
        question: 'What changes in Australian income tax starting July 1, 2026?',
        answer:
          'Under legislated tax cuts, the $18,201–$45,000 resident tax rate drops from 16% (FY 2025–26) to 15% (FY 2026–27), saving up to $268 per year.',
      },
      {
        question: 'Does Super Guarantee get deducted from take-home pay?',
        answer:
          'Normally the 12.0% Super Guarantee is paid by your employer on top of your base salary, unless your contract states a Total Remuneration Package inclusive of super.',
      },
    ],
    officialLinks: [
      {label: 'ATO Individual Income Tax Rates', url: 'https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents'},
    ],
  },
  {
    id: 'au-medicare',
    country: 'au',
    kind: 'au-medicare',
    slug: 'medicare-levy-calculator',
    path: '/au/medicare-levy-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Medicare Levy Calculator',
    shortDesc: 'Estimate the standard 2% Australian Medicare levy on taxable income in AUD ($).',
    referenceYear: '2025–26 / 2026–27 (2% standard rate)',
    scopeNote:
      'Calculates the standard 2% Medicare levy before low-income shade-in reductions or Medicare Levy Surcharge (MLS) for high earners without private hospital cover.',
    formulaSummary: 'Standard Medicare Levy = Taxable Income × 2%.',
    seoTitle: 'Australia Medicare Levy Calculator (2%) | infokit',
    seoDescription: 'Calculate the standard 2% Australian Medicare levy on annual taxable income.',
    keywords: ['medicare levy', '2% medicare', 'ato medicare'],
    faqs: [
      {
        question: 'Does this include the Medicare Levy Surcharge (MLS)?',
        answer: 'No. MLS (1%–1.5%) applies separately if your income exceeds the threshold without appropriate private hospital cover.',
      },
    ],
    officialLinks: [
      {label: 'Services Australia Medicare Levy', url: 'https://www.servicesaustralia.gov.au/'},
    ],
  },
  {
    id: 'au-super',
    country: 'au',
    kind: 'au-super',
    slug: 'superannuation-calculator',
    path: '/au/superannuation-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Superannuation Guarantee Calculator (12%)',
    shortDesc: 'Calculate 2025–26 / 2026–27 employer 12.0% Super Guarantee capped at the annual SG earnings base.',
    referenceYear: '2025–26 / 2026–27 (SG 12.0%)',
    scopeNote:
      'Applies the 12.0% Superannuation Guarantee rate capped at the quarterly maximum contribution base (annualized equivalent $270,830 referenced here). Excludes voluntary salary sacrifice or concessional cap checks.',
    formulaSummary: 'Annual SG = min(Annual OTE, Cap) × 12.0%.',
    seoTitle: 'Australia Superannuation Guarantee Calculator (12% Rate) | infokit',
    seoDescription: 'Calculate annual and quarterly Australian Superannuation Guarantee (SG) contributions at the 12.0% rate.',
    keywords: ['superannuation', 'super guarantee', '12% super', 'ato super'],
    faqs: [
      {
        question: 'What is the Superannuation Guarantee rate in 2026?',
        answer: 'The statutory employer Superannuation Guarantee rate reached 12.0% from 1 July 2025 and remains 12.0% in FY 2026–27.',
      },
    ],
    officialLinks: [{label: 'ATO Superannuation Guarantee', url: 'https://www.ato.gov.au/'}],
  },
  {
    id: 'au-gst',
    country: 'au',
    kind: 'au-gst',
    slug: 'gst-calculator',
    path: '/au/gst-calculator/',
    status: 'available',
    categoryKey: 'vat-sales',
    name: 'Australia GST Calculator (10%)',
    shortDesc: 'Add 10% GST to a net price or extract 1/11th GST from a GST-inclusive total in AUD ($).',
    referenceYear: '2026 (10% GST)',
    scopeNote: 'Reflects the standard 10% Goods and Services Tax across Australia. GST-free items (such as most basic foods and medical services) are taxed at 0%.',
    formulaSummary: 'Add GST: Price × 1.10. Remove GST: Total ÷ 1.10 (GST = Total ÷ 11).',
    seoTitle: 'Australia GST Calculator (Add or Remove 10%) | infokit',
    seoDescription: 'Free Australian GST calculator to add 10% GST or back out 1/11th GST from an inclusive price.',
    keywords: ['gst calculator australia', '10% gst', '1/11 gst'],
    faqs: [
      {
        question: 'Why is GST 1/11th of a GST-inclusive price?',
        answer: 'When 10% is added to $100, the total becomes $110. The $10 GST component equals $110 ÷ 11.',
      },
    ],
    officialLinks: [{label: 'ATO GST Guide', url: 'https://www.ato.gov.au/'}],
  },
  {
    id: 'au-home-loan',
    country: 'au',
    kind: 'au-home-loan',
    slug: 'home-loan-calculator',
    path: '/au/home-loan-calculator/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: 'Australia Home Loan Calculator',
    shortDesc: 'Estimate monthly principal & interest repayments and total interest in AUD ($).',
    referenceYear: '2026 (Standard P&I formula)',
    scopeNote: 'Assumes fixed rate over the selected term. Excludes stamp duty, LMI, offset accounts, and redraws.',
    formulaSummary: 'M = P × [r(1+r)^n] ÷ [(1+r)^n − 1].',
    seoTitle: 'Australia Home Loan Calculator – Monthly Repayments (AUD) | infokit',
    seoDescription: 'Estimate monthly home loan repayments and total interest in Australian dollars (AUD).',
    keywords: ['home loan australia', 'mortgage calculator aud', 'repayment calculator'],
    faqs: [
      {
        question: 'Does this account for offset accounts?',
        answer: 'No. Offset balances reduce the principal charged daily interest, which will shorten your loan term compared to this base estimate.',
      },
    ],
    officialLinks: [{label: 'Moneysmart Mortgage Calculator Info', url: 'https://moneysmart.gov.au/'}],
  },

  // ==================== INDIA (IN) ====================
  {
    id: 'in-income-tax',
    country: 'in',
    kind: 'in-income-tax',
    slug: 'income-tax-calculator',
    path: '/in/income-tax-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'India Income Tax Calculator (New Regime)',
    shortDesc: 'FY 2025–26 / 2026–27 New Regime slabs with ₹75,000 standard deduction, Section 87A rebate & 4% cess.',
    referenceYear: 'FY 2025–26 / 2026–27 (New Regime)',
    scopeNote:
      'Calculates salaried resident individual tax under the New Tax Regime: ₹75,000 standard deduction, 0/5/10/15/20/25/30% slabs, Section 87A rebate (up to ₹60,000 when taxable income ≤ ₹12,00,000), and 4% Health & Education Cess. Excludes marginal relief near ₹12L, surcharge above ₹50L, capital gains special rates, and Old Regime deductions.',
    formulaSummary: 'Taxable = max(0, Gross − ₹75,000). Total = max(0, Slab Tax − 87A Rebate) × 1.04.',
    seoTitle: 'India Income Tax Calculator FY 2025–26 / 2026–27 (New Regime) | infokit',
    seoDescription:
      'Free Indian income tax calculator for the New Tax Regime featuring the ₹75,000 standard deduction, ₹12 lakh zero-tax rebate (Section 87A), and 4% cess.',
    keywords: ['india income tax', 'new tax regime', '87a rebate', '12 lakh tax free', 'fy 2025-26', 'fy 2026-27'],
    faqs: [
      {
        question: 'Is income up to ₹12.75 lakh tax-free for salaried taxpayers under the New Regime?',
        answer:
          'Yes, for normal slab-rate salary income: ₹12,75,000 minus the ₹75,000 standard deduction equals ₹12,00,000 taxable income, where the Section 87A rebate offsets the full slab tax.',
      },
      {
        question: 'Does this include surcharge on incomes above ₹50 lakh?',
        answer: 'No. Surcharge tiers (10%–25%) above ₹50 lakh and marginal relief just above ₹12 lakh are not modeled here.',
      },
    ],
    officialLinks: [
      {label: 'Income Tax Department of India', url: 'https://www.incometax.gov.in/'},
    ],
  },
  {
    id: 'in-gst',
    country: 'in',
    kind: 'in-gst',
    slug: 'gst-calculator',
    path: '/in/gst-calculator/',
    status: 'available',
    categoryKey: 'vat-sales',
    name: 'India GST Calculator (0/5/12/18/28%)',
    shortDesc: 'Add or remove GST across standard Indian GST slabs with CGST/SGST 50-50 split view.',
    referenceYear: '2026 (0% / 5% / 12% / 18% / 28%)',
    scopeNote: 'Covers standard GST slabs (5%, 12%, 18%, 28%) and exempt/0%. Intra-state supplies split equally into CGST and SGST.',
    formulaSummary: 'Add GST: Gross = Net × (1 + Rate/100). Remove GST: Net = Gross ÷ (1 + Rate/100).',
    seoTitle: 'India GST Calculator – Add or Remove 5%, 12%, 18%, 28% GST | infokit',
    seoDescription: 'Fast GST calculator for India with inclusive/exclusive toggle and automatic CGST/SGST equal split.',
    keywords: ['india gst calculator', 'cgst sgst', '18% gst', 'gst inclusive'],
    faqs: [
      {
        question: 'How is GST split for intra-state sales?',
        answer: 'For intra-state supplies, total GST is split equally between CGST and SGST (e.g., 18% = 9% CGST + 9% SGST).',
      },
    ],
    officialLinks: [{label: 'GST Council Portal', url: 'https://www.gst.gov.in/'}],
  },
  {
    id: 'in-epf',
    country: 'in',
    kind: 'in-epf',
    slug: 'epf-calculator',
    path: '/in/epf-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'EPF Contribution Calculator',
    shortDesc: 'Calculate monthly employee 12% EPF, employer 8.33% EPS (optional legacy ₹15,000 cap) and 3.67% EPF split.',
    referenceYear: '2026 (EPFO 12% / 8.33% EPS · legacy ₹15,000 cap toggle)',
    scopeNote:
      'Models statutory 12% employee share and 12% employer share split between EPS (8.33%) and EPF (remaining balance). Important update: the optional cap toggle in this calculator still reflects the historical ₹15,000/month ceiling (max ₹1,250 EPS). Per Gazette Notification S.O. 5109(E) effective 17 September 2026, the EPFO statutory wage ceiling increased to ₹25,000/month (max ₹2,083 EPS). Excludes EDLI/admin charges and annual EPFO interest compounding.',
    formulaSummary: 'Employee = 12% of Basic+DA. Employer EPS = min(Basic+DA, cap) × 8.33%; remainder goes to EPF.',
    seoTitle: 'India EPF Calculator – 12% Employee, 8.33% EPS & 3.67% EPF | infokit',
    seoDescription: 'Calculate monthly Employees’ Provident Fund (EPF) and EPS contributions in INR (₹) with legacy ₹15,000 cap note and 2026 ₹25,000 EPFO update.',
    keywords: ['epf calculator', 'eps 8.33%', 'pf contribution', 'epfo', '25000 ceiling'],
    faqs: [
      {
        question: 'Why does the cap toggle in this calculator show ₹1,250 per month?',
        answer: 'The toggle uses the historical ₹15,000/month statutory ceiling (8.33% = ₹1,250). Following Gazette Notification S.O. 5109(E) effective 17 September 2026, the revised statutory EPFO wage ceiling is ₹25,000/month (max 8.33% EPS = ₹2,083). Confirm current payroll deductions against EPFO guidance.',
      },
    ],
    officialLinks: [{label: 'EPFO India', url: 'https://www.epfindia.gov.in/'}],
  },
  {
    id: 'in-emi',
    country: 'in',
    kind: 'in-emi',
    slug: 'home-loan-emi-calculator',
    path: '/in/home-loan-emi-calculator/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: 'Home Loan EMI Calculator',
    shortDesc: 'Compute monthly Equated Monthly Instalment (EMI), total interest, and total payable in INR (₹).',
    referenceYear: '2026 (Standard reducing-balance EMI)',
    scopeNote: 'Standard fixed-rate reducing balance EMI calculation. Excludes bank processing fees, stamp duty, and floating rate resets.',
    formulaSummary: 'EMI = P × [r(1+r)^n] ÷ [(1+r)^n − 1].',
    seoTitle: 'India Home Loan EMI Calculator (INR ₹) | infokit',
    seoDescription: 'Free Home Loan EMI calculator in Indian Rupees (₹). Instantly check monthly EMI, total interest, and total repayment.',
    keywords: ['emi calculator', 'home loan emi', 'inr loan calculator'],
    faqs: [
      {
        question: 'What affects my monthly EMI most?',
        answer: 'Loan amount, interest rate, and tenure length determine EMI. Longer tenures lower monthly EMI but increase total interest paid.',
      },
    ],
    officialLinks: [{label: 'Reserve Bank of India (RBI)', url: 'https://www.rbi.org.in/'}],
  },

  // ==================== BRAZIL (BR) ====================
  {
    id: 'br-inss',
    country: 'br',
    kind: 'br-inss',
    slug: 'inss-calculator',
    path: '/br/inss-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Calculadora INSS 2026',
    shortDesc: 'Cálculo progressivo oficial por faixas (7,5% a 14%) com teto de contribuição 2026.',
    referenceYear: '2026 (Piso R$ 1.621,00 / Teto R$ 8.475,55)',
    scopeNote:
      'Aplica a tabela progressiva oficial do INSS 2026 (salário mínimo R$ 1.621,00; teto previdenciário R$ 8.475,55; desconto máximo aproximado R$ 988,09) para empregados CLT.',
    formulaSummary: 'INSS = soma da parcela de cada faixa salarial × alíquota da faixa (7,5%, 9%, 12%, 14%).',
    seoTitle: 'Calculadora INSS 2026 – Tabela Progressiva & Alíquota Efetiva | infokit Brasil',
    seoDescription:
      'Calcule o desconto exato do INSS 2026 pela tabela progressiva oficial, com base de contribuição, teto R$ 8.475,55 e alíquota efetiva.',
    keywords: ['inss 2026', 'calculadora inss', 'tabela progressiva', 'teto inss 2026'],
    faqs: [
      {
        question: 'O INSS é cobrado com alíquota cheia sobre o salário?',
        answer: 'Não. Desde a Reforma da Previdência, cada faixa salarial é tributada apenas pela sua respectiva alíquota (cálculo progressivo).',
      },
    ],
    officialLinks: [{label: 'INSS / Governo do Brasil', url: 'https://www.gov.br/inss/'}],
  },
  {
    id: 'br-salario-liquido',
    country: 'br',
    kind: 'br-salario-liquido',
    slug: 'salario-liquido-calculator',
    path: '/br/salario-liquido-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Calculadora Salário Líquido 2026 (INSS + IRRF)',
    shortDesc: 'Salário líquido CLT após INSS progressivo 2026, IRRF (regra de isenção até R$ 5.000) e dependentes.',
    referenceYear: '2026 (Isenção IRRF até R$ 5.000)',
    scopeNote:
      'Inclui INSS 2026 progressivo, dedução por dependente (R$ 189,59), tabela IRRF e nova regra 2026 de isenção até R$ 5.000/mês com redução linear até R$ 7.350. Também exibe o FGTS mensal (8% depositado pelo empregador). Não inclui vale-transporte, pensão alimentícia ou plano de saúde.',
    formulaSummary: 'Líquido = Bruto − INSS 2026 − IRRF 2026 (com redução/isenção até R$ 7.350).',
    seoTitle: 'Calculadora Salário Líquido 2026 (INSS + IRRF R$ 5.000) | infokit Brasil',
    seoDescription:
      'Simule seu salário líquido CLT em 2026 considerando INSS progressivo, nova isenção de IRRF até R$ 5.000, dependentes e FGTS.',
    keywords: ['salário líquido 2026', 'irrf 2026', 'isenção 5000', 'clt', 'inss'],
    faqs: [
      {
        question: 'Como funciona a isenção de IRRF até R$ 5.000 em 2026?',
        answer:
          'Para rendimentos tributáveis mensais até R$ 5.000,00 o IRRF é zerado pela nova redução. Entre R$ 5.000,01 e R$ 7.350,00 há uma redução linear decrescente.',
      },
    ],
    officialLinks: [
      {label: 'Receita Federal do Brasil', url: 'https://www.gov.br/receitafederal/'},
      {label: 'INSS / Governo do Brasil', url: 'https://www.gov.br/inss/'},
    ],
  },
  {
    id: 'br-fgts',
    country: 'br',
    kind: 'br-fgts',
    slug: 'fgts-calculator',
    path: '/br/fgts-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Calculadora FGTS',
    shortDesc: 'Depósito mensal CLT (8%) ou Jovem Aprendiz (2%) e acumulado anual com 13º salário.',
    referenceYear: '2026 (8% CLT / 2% Aprendiz)',
    scopeNote: 'O FGTS é um encargo do empregador depositado na conta vinculada e não é descontado do salário bruto do trabalhador.',
    formulaSummary: 'FGTS Mensal = Salário Bruto × 8% (ou 2% Aprendiz). Anual c/ 13º = Mensal × 13.',
    seoTitle: 'Calculadora FGTS 2026 – Depósito Mensal & Anual (8% / 2%) | infokit Brasil',
    seoDescription: 'Calcule o depósito mensal e anual do FGTS para contratos CLT (8%) ou Aprendiz (2%).',
    keywords: ['fgts', 'calculadora fgts', '8% fgts', 'aprendiz'],
    faqs: [
      {
        question: 'O FGTS é descontado do meu salário?',
        answer: 'Não. O depósito do FGTS é obrigação exclusiva do empregador, somado fora do salário líquido.',
      },
    ],
    officialLinks: [{label: 'Caixa Econômica Federal – FGTS', url: 'https://www.fgts.gov.br/'}],
  },
  {
    id: 'br-financiamento',
    country: 'br',
    kind: 'br-financiamento',
    slug: 'financiamento-calculator',
    path: '/br/financiamento-calculator/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: 'Calculadora de Financiamento (Tabela Price)',
    shortDesc: 'Simule parcelas fixas, juros totais e valor total financiado em reais (R$).',
    referenceYear: '2026 (Tabela Price)',
    scopeNote: 'Simulação pela Tabela Price (parcelas fixas) sem seguros MIP/DFI, taxa administrativa ou correção TR/IPCA.',
    formulaSummary: 'Parcela = Valor × [r(1+r)^n] ÷ [(1+r)^n − 1].',
    seoTitle: 'Calculadora de Financiamento (Tabela Price) | infokit Brasil',
    seoDescription: 'Simule parcelas, juros totais e custo total do seu financiamento em reais (R$).',
    keywords: ['financiamento', 'tabela price', 'simulador imóvel', 'parcela'],
    faqs: [
      {
        question: 'Qual a diferença entre Tabela Price e SAC?',
        answer: 'Na Tabela Price as parcelas permanecem fixas ao longo do prazo; na SAC as parcelas começam mais altas e caem todo mês.',
      },
    ],
    officialLinks: [{label: 'Banco Central do Brasil', url: 'https://www.bcb.gov.br/'}],
  },

  // ==================== SPAIN (ES) ====================
  {
    id: 'es-nomina',
    country: 'es',
    kind: 'es-nomina',
    slug: 'nomina-calculator',
    path: '/es/nomina-calculator/',
    status: 'available',
    categoryKey: 'tax-salary',
    name: 'Calculadora de Nómina 2026 (Neto / IRPF / SS)',
    shortDesc: 'Estimación de salario neto anual y mensual (12 o 14 pagas) con Seguridad Social (incl. MEI 2026 0,15%) e IRPF.',
    referenceYear: '2026 (Escala estatal+autonómica de referencia)',
    scopeNote:
      'Incluye cotizaciones obreras 2026 (CC 4,70%, desempleo 1,55% indefinido / 1,60% temporal, FP 0,10% y MEI 0,15%) y mínimo personal general de 5.550 €. La escala IRPF es de referencia combinada (19 %–47 %); los tramos autonómicos reales, reducciones por rendimientos del trabajo y situación familiar pueden variar.',
    formulaSummary: 'Neto anual = Bruto − Seguridad Social − IRPF estimado (tras mínimo 5.550 €).',
    seoTitle: 'Calculadora de Nómina 2026 España (Neto, IRPF y MEI) | infokit',
    seoDescription:
      'Calcula tu sueldo neto estimado en España en 12 o 14 pagas con cotizaciones a la Seguridad Social 2026 (incluido MEI 0,15%) e IRPF orientativo.',
    keywords: ['calculadora nómina 2026', 'sueldo neto españa', 'irpf', 'seguridad social', 'mei 2026'],
    faqs: [
      {
        question: '¿Qué es el MEI del 0,15 % incluido en 2026?',
        answer:
          'El Mecanismo de Equidad Intergeneracional (MEI) incrementa progresivamente las cotizaciones de la Seguridad Social; en 2026 la cuota a cargo del trabajador es del 0,15 %.',
      },
      {
        question: '¿Varía el IRPF según la Comunidad Autónoma?',
        answer:
          'Sí. Cada comunidad fija su propia escala autonómica del IRPF, por lo que esta calculadora utiliza una tabla de referencia estatal+autonómica combinada orientativa.',
      },
    ],
    officialLinks: [
      {label: 'Agencia Tributaria (AEAT)', url: 'https://sede.agenciatributaria.gob.es/'},
      {label: 'Seguridad Social', url: 'https://www.seg-social.es/'},
    ],
  },
  {
    id: 'es-iva',
    country: 'es',
    kind: 'es-iva',
    slug: 'iva-calculator',
    path: '/es/iva-calculator/',
    status: 'available',
    categoryKey: 'vat-sales',
    name: 'Calculadora IVA España (21% / 10% / 4%)',
    shortDesc: 'Añade o quita el IVA general (21%), reducido (10%) o superreducido (4%) en euros (€).',
    referenceYear: '2026 (21 % / 10 % / 4 %)',
    scopeNote: 'Aplicable en Península e Islas Baleares. Canarias utiliza IGIC y Ceuta/Melilla utilizan IPSI.',
    formulaSummary: 'Con IVA = Base × (1 + IVA/100); Base = Total ÷ (1 + IVA/100).',
    seoTitle: 'Calculadora de IVA España (21%, 10%, 4%) | infokit',
    seoDescription: 'Calcula fácilmente la base imponible, cuota de IVA y total con los tipos oficiales en España (21%, 10% y 4%).',
    keywords: ['calculadora iva', 'iva 21%', 'iva 10%', 'iva 4%', 'base imponible'],
    faqs: [
      {
        question: '¿Sirve para Canarias, Ceuta o Melilla?',
        answer: 'No de forma automática, pero puedes introducir manualmente el porcentaje de IGIC o IPSI correspondiente.',
      },
    ],
    officialLinks: [{label: 'Agencia Tributaria (IVA)', url: 'https://sede.agenciatributaria.gob.es/'}],
  },
  {
    id: 'es-hipoteca',
    country: 'es',
    kind: 'es-hipoteca',
    slug: 'hipoteca-calculator',
    path: '/es/hipoteca-calculator/',
    status: 'available',
    categoryKey: 'mortgage-loan',
    name: 'Calculadora de Hipoteca',
    shortDesc: 'Simula la cuota mensual, intereses totales y coste total de tu hipoteca a tipo fijo en euros (€).',
    referenceYear: '2026 (Sistema francés)',
    scopeNote: 'Cálculo por sistema francés (cuota constante) sin gastos de notaría, registro, tasación ni seguros vinculados.',
    formulaSummary: 'Cuota = Capital × [r(1+r)^n] ÷ [(1+r)^n − 1].',
    seoTitle: 'Calculadora de Hipoteca – Cuota Mensual e Intereses | infokit España',
    seoDescription: 'Simula la cuota mensual e intereses totales de una hipoteca fija en España en euros (€).',
    keywords: ['calculadora hipoteca', 'cuota mensual', 'sistema francés', 'préstamo hipotecario'],
    faqs: [
      {
        question: '¿Incluye impuestos de compraventa (ITP o IVA)?',
        answer: 'No. Ten en cuenta los gastos e impuestos de compraventa por separado al calcular tu ahorro inicial.',
      },
    ],
    officialLinks: [{label: 'Banco de España (Portal Cliente Bancario)', url: 'https://clientebancario.bde.es/'}],
  },
];
