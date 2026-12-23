import {GLOBAL_COUNTRIES, type GlobalLocaleCode} from '../config/globalCountries';

export interface ExcelTemplateDef {
  id: string;
  category: 'personal' | 'sales' | 'hr' | 'operations';
  titleKo: string;
  titleEn: string;
  descKo: string;
  descEn: string;
  featuresKo: string[];
  featuresEn: string[];
  usageKo: string;
  usageEn: string;
  headersKo: string[];
  headersEn: string[];
  buildSampleRows: (locale: GlobalLocaleCode, currencyCode: string, dateEx: string) => string[][];
}

export interface PracticeDatasetDef {
  id: string;
  titleKo: string;
  titleEn: string;
  headers: string[];
  rows: string[][];
  challenges: Array<{
    labelKo: string;
    labelEn: string;
    formula: string;
  }>;
}

const fmtDate = (iso: string, locale: GlobalLocaleCode): string => {
  const [y, m, d] = iso.split('-');
  if (locale === 'en-US') return `${m}/${d}/${y}`;
  if (locale === 'de-DE') return `${d}.${m}.${y}`;
  if (locale === 'en-GB' || locale === 'en-AU' || locale === 'fr-FR' || locale === 'es-ES' || locale === 'pt-BR') {
    return `${d}/${m}/${y}`;
  }
  if (locale === 'en-IN') return `${d}-${m}-${y}`;
  if (locale === 'ja-JP') return `${y}/${m}/${d}`;
  return iso;
};

export const EXCEL_TEMPLATES: ExcelTemplateDef[] = [
  {
    id: 'monthly-budget',
    category: 'personal',
    titleKo: '월간 가계부',
    titleEn: 'Monthly Budget Planner',
    descKo: '수입·지출 항목과 결제 수단을 날짜별로 관리하는 기본 가계부 양식',
    descEn: 'Track monthly income, expenses, categories, and payment methods.',
    featuresKo: ['수입/지출 구분', '카테고리별 집계 대응', '결제수단 기록'],
    featuresEn: ['Income/Expense tracking', 'Category summary ready', 'Payment method log'],
    usageKo: 'CSV 또는 XLSX로 다운로드한 뒤 매일 지출을 기록하고 SUMIF로 카테고리별 합계를 확인하세요.',
    usageEn: 'Download as XLSX or CSV, log daily entries, and sum categories using SUMIF.',
    headersKo: ['날짜', '구분', '카테고리', '항목명', '금액(KRW)', '결제수단', '메모'],
    headersEn: ['Date', 'Type', 'Category', 'Description', 'Amount', 'Method', 'Notes'],
    buildSampleRows: (loc, cur) => [
      [fmtDate('2026-12-01', loc), loc === 'ko-KR' ? '수입' : 'Income', loc === 'ko-KR' ? '급여' : 'Salary', loc === 'ko-KR' ? '월급' : 'Monthly Pay', loc === 'ko-KR' ? '3200000' : '4500', loc === 'ko-KR' ? '계좌' : 'Bank', cur],
      [fmtDate('2026-12-02', loc), loc === 'ko-KR' ? '지출' : 'Expense', loc === 'ko-KR' ? '식비' : 'Food', loc === 'ko-KR' ? '장보기' : 'Groceries', loc === 'ko-KR' ? '68000' : '95', loc === 'ko-KR' ? '카드' : 'Card', ''],
      [fmtDate('2026-12-05', loc), loc === 'ko-KR' ? '지출' : 'Expense', loc === 'ko-KR' ? '교통' : 'Transport', loc === 'ko-KR' ? '대중교통' : 'Transit Pass', loc === 'ko-KR' ? '55000' : '65', loc === 'ko-KR' ? '카드' : 'Card', ''],
    ],
  },
  {
    id: 'annual-budget',
    category: 'personal',
    titleKo: '연간 가계부',
    titleEn: 'Annual Budget Summary',
    descKo: '1월부터 12월까지 월별 수입·지출·저축액을 한눈에 비교하는 연간 표',
    descEn: 'Compare income, expenses, and savings across all 12 months.',
    featuresKo: ['월별 수입·지출 비교', '잔액·저축액 추적', '연간 추이 차트 대응'],
    featuresEn: ['12-month comparison', 'Savings balance tracking', 'Chart ready'],
    usageKo: '각 월의 총액을 입력해 데이터 분석실에서 선그래프로 흐름을 확인해 보세요.',
    usageEn: 'Fill monthly totals and open in Data Analyzer for trend charts.',
    headersKo: ['월', '수입', '고정지출', '변동지출', '저축', '비고'],
    headersEn: ['Month', 'Income', 'Fixed Costs', 'Variable Costs', 'Savings', 'Notes'],
    buildSampleRows: (loc) => [
      ['2026-01', loc === 'ko-KR' ? '3200000' : '4500', loc === 'ko-KR' ? '1200000' : '1800', loc === 'ko-KR' ? '900000' : '1200', loc === 'ko-KR' ? '1100000' : '1500', ''],
      ['2026-02', loc === 'ko-KR' ? '3200000' : '4500', loc === 'ko-KR' ? '1200000' : '1800', loc === 'ko-KR' ? '850000' : '1100', loc === 'ko-KR' ? '1150000' : '1600', ''],
      ['2026-03', loc === 'ko-KR' ? '3300000' : '4700', loc === 'ko-KR' ? '1200000' : '1800', loc === 'ko-KR' ? '960000' : '1300', loc === 'ko-KR' ? '1140000' : '1600', ''],
    ],
  },
  {
    id: 'monthly-sales',
    category: 'sales',
    titleKo: '월별 매출 관리표',
    titleEn: 'Monthly Sales Tracker',
    descKo: '채널별·월별 매출과 목표 달성 현황을 관리하는 영업 관리 시트',
    descEn: 'Monitor monthly sales by channel against targets.',
    featuresKo: ['채널별 매출 구분', '목표 대비 비교', '분석실 차트 호환'],
    featuresEn: ['Channel breakdown', 'Target comparison', 'Chart compatible'],
    usageKo: '월별 실적을 누적하고 CSV 데이터 편집기에서 정렬·필터를 활용해 보세요.',
    usageEn: 'Record monthly sales and filter by channel in the CSV Editor.',
    headersKo: ['월', '판매채널', '주문건수', '매출액', '목표액', '담당자'],
    headersEn: ['Month', 'Channel', 'Orders', 'Revenue', 'Target', 'Owner'],
    buildSampleRows: (loc) => [
      ['2026-10', 'Online', '142', loc === 'ko-KR' ? '12800000' : '18500', loc === 'ko-KR' ? '12000000' : '18000', 'Kim'],
      ['2026-11', 'Online', '165', loc === 'ko-KR' ? '15200000' : '21400', loc === 'ko-KR' ? '14000000' : '20000', 'Kim'],
      ['2026-12', 'Offline', '98', loc === 'ko-KR' ? '9400000' : '13200', loc === 'ko-KR' ? '10000000' : '14000', 'Lee'],
    ],
  },
  {
    id: 'daily-sales',
    category: 'sales',
    titleKo: '일일 매출표',
    titleEn: 'Daily Sales Log',
    descKo: '일자별 판매 수량, 단가, 결제수단을 기록하는 매장·온라인 일일 매출표',
    descEn: 'Record daily orders, unit prices, quantities, and payment methods.',
    featuresKo: ['일자별 주문 로그', '결제수단별 정리', '단가·수량 관리'],
    featuresEn: ['Daily order log', 'Payment breakdown', 'Price & qty columns'],
    usageKo: '매일 주문을 추가한 뒤 데이터 분석실의 날짜별 집계 기능을 활용하세요.',
    usageEn: 'Append daily sales and summarize totals by date in Data Analyzer.',
    headersKo: ['날짜', '주문번호', '상품명', '수량', '단가', '결제금액', '결제수단'],
    headersEn: ['Date', 'Order ID', 'Product', 'Qty', 'Unit Price', 'Total', 'Payment'],
    buildSampleRows: (loc) => [
      [fmtDate('2026-12-20', loc), 'ORD-1001', 'Item A', '2', loc === 'ko-KR' ? '15000' : '25', loc === 'ko-KR' ? '30000' : '50', 'Card'],
      [fmtDate('2026-12-20', loc), 'ORD-1002', 'Item B', '1', loc === 'ko-KR' ? '42000' : '60', loc === 'ko-KR' ? '42000' : '60', 'Cash'],
      [fmtDate('2026-12-21', loc), 'ORD-1003', 'Item A', '3', loc === 'ko-KR' ? '15000' : '25', loc === 'ko-KR' ? '45000' : '75', 'Card'],
    ],
  },
  {
    id: 'inventory-log',
    category: 'operations',
    titleKo: '재고 관리표',
    titleEn: 'Inventory Tracker',
    descKo: '상품별 입고·출고·현재고·안전재고를 관리하는 기본 재고표',
    descEn: 'Track SKU stock levels, reorder thresholds, and warehouse locations.',
    featuresKo: ['SKU별 현재고', '안전재고 기준', '보관 위치 기록'],
    featuresEn: ['SKU stock tracking', 'Reorder level', 'Warehouse bin'],
    usageKo: '현재고가 안전재고보다 낮은 항목은 IF 수식이나 필터로 즉시 확인하세요.',
    usageEn: 'Filter rows or apply IF formulas to highlight low-stock items.',
    headersKo: ['상품코드', '상품명', '카테고리', '입고', '출고', '현재고', '안전재고', '위치'],
    headersEn: ['SKU', 'Product', 'Category', 'In', 'Out', 'On Hand', 'Reorder', 'Location'],
    buildSampleRows: () => [
      ['SKU-001', 'Wireless Mouse', 'IT', '100', '78', '22', '25', 'A-01'],
      ['SKU-002', 'USB-C Hub', 'IT', '80', '35', '45', '20', 'A-02'],
      ['SKU-003', 'Desk Lamp', 'Office', '60', '52', '8', '15', 'B-04'],
    ],
  },
  {
    id: 'product-catalog',
    category: 'sales',
    titleKo: '상품 목록표',
    titleEn: 'Product Catalog',
    descKo: '상품명, 공급가, 판매가, 마진 및 판매 상태를 정리하는 마스터 목록',
    descEn: 'Maintain SKU names, unit cost, selling price, and active status.',
    featuresKo: ['원가·판매가 정리', '판매 상태 관리', 'VLOOKUP 마스터표 적합'],
    featuresEn: ['Cost & price fields', 'Status tracking', 'VLOOKUP master ready'],
    usageKo: '이 시트를 마스터 데이터로 삼아 주문 시트에서 XLOOKUP/VLOOKUP으로 단가를 불러오세요.',
    usageEn: 'Use as a lookup master sheet with XLOOKUP or VLOOKUP.',
    headersKo: ['상품코드', '상품명', '분류', '공급가', '판매가', '재고상태', '등록일'],
    headersEn: ['SKU', 'Name', 'Category', 'Cost', 'Price', 'Status', 'Created'],
    buildSampleRows: (loc) => [
      ['P-101', 'Notebook A5', 'Stationery', loc === 'ko-KR' ? '4500' : '4.5', loc === 'ko-KR' ? '9000' : '12', 'Active', fmtDate('2026-10-01', loc)],
      ['P-102', 'Gel Pen Set', 'Stationery', loc === 'ko-KR' ? '6000' : '6', loc === 'ko-KR' ? '13000' : '15', 'Active', fmtDate('2026-10-05', loc)],
    ],
  },
  {
    id: 'customer-list',
    category: 'sales',
    titleKo: '고객 관리표',
    titleEn: 'Customer Directory (CRM)',
    descKo: '고객 연락처, 등급, 최근 거래일, 담당자를 관리하는 고객 관리 시트',
    descEn: 'Organize customer contacts, tier, last order date, and owner.',
    featuresKo: ['고객 등급 구분', '최근 거래일 추적', '중복 정리 편집기 호환'],
    featuresEn: ['Tier tagging', 'Last order date', 'Dedup ready'],
    usageKo: '연락처 중복 여부는 CSV 편집기의 중복 행 찾기 기능으로 점검하세요.',
    usageEn: 'Run duplicate row detection in the CSV Editor to keep contacts clean.',
    headersKo: ['고객ID', '이름/회사', '등급', '연락처', '이메일', '최근거래일', '메모'],
    headersEn: ['Customer ID', 'Name/Company', 'Tier', 'Phone', 'Email', 'Last Order', 'Notes'],
    buildSampleRows: (loc) => [
      ['C-001', 'Acme Co.', 'VIP', '010-1111-2222', 'contact@example.com', fmtDate('2026-12-10', loc), ''],
      ['C-002', 'Beta Studio', 'Standard', '010-3333-4444', 'info@example.com', fmtDate('2026-11-22', loc), ''],
    ],
  },
  {
    id: 'attendance-log',
    category: 'hr',
    titleKo: '직원 근태 관리표',
    titleEn: 'Employee Attendance Log',
    descKo: '직원별 출근·퇴근 시각, 근태 상태, 지각·휴가 여부를 기록하는 표',
    descEn: 'Record employee check-in/out times and attendance status.',
    featuresKo: ['출퇴근 시각 기록', '상태값 COUNTIF 집계', '부서별 정렬'],
    featuresEn: ['Clock-in/out log', 'COUNTIF status ready', 'Department filter'],
    usageKo: 'COUNTIF로 “정상/지각/휴가” 건수를 손쉽게 집계할 수 있습니다.',
    usageEn: 'Use COUNTIF to tally Present, Late, and Leave counts.',
    headersKo: ['날짜', '사번', '이름', '부서', '출근시각', '퇴근시각', '상태'],
    headersEn: ['Date', 'Emp ID', 'Name', 'Department', 'Check In', 'Check Out', 'Status'],
    buildSampleRows: (loc) => [
      [fmtDate('2026-12-21', loc), 'E-01', 'Kim', 'Engineering', '09:00', '18:05', 'Present'],
      [fmtDate('2026-12-21', loc), 'E-02', 'Lee', 'Design', '09:18', '18:20', 'Late'],
    ],
  },
  {
    id: 'work-schedule',
    category: 'hr',
    titleKo: '근무 일정표',
    titleEn: 'Shift Schedule Sheet',
    descKo: '요일별·교대조별 근무 배치를 정리하는 주간 근무 스케줄표',
    descEn: 'Plan weekly shift assignments across team members.',
    featuresKo: ['주간 배치 한눈에 보기', '교대 근무 표기', '인쇄·PDF 저장 적합'],
    featuresEn: ['Weekly grid view', 'Shift codes', 'Print-friendly'],
    usageKo: '다운로드 후 직원별 교대 시간(AM/PM/OFF)을 입력해 공유하세요.',
    usageEn: 'Fill shift labels (AM/PM/OFF) for each employee and share or print.',
    headersKo: ['이름', '직무', '월', '화', '수', '목', '금', '토', '일'],
    headersEn: ['Name', 'Role', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    buildSampleRows: () => [
      ['Kim', 'Lead', 'AM', 'AM', 'AM', 'AM', 'AM', 'OFF', 'OFF'],
      ['Park', 'Staff', 'PM', 'PM', 'OFF', 'PM', 'PM', 'AM', 'OFF'],
    ],
  },
  {
    id: 'payroll-sheet',
    category: 'hr',
    titleKo: '급여 관리표',
    titleEn: 'Payroll Summary Sheet',
    descKo: '기본급, 수당, 공제액, 실지급액을 정리하는 월별 급여 관리 양식',
    descEn: 'Track base pay, allowances, deductions, and net pay per employee.',
    featuresKo: ['지급·공제 구분', '실지급액 관리', '부서별 인건비 합계'],
    featuresEn: ['Gross & deduction columns', 'Net pay ready', 'Department rollup'],
    usageKo: '수당·공제 금액은 각 국가 세법에 맞춰 입력하고 참고용으로 관리하세요.',
    usageEn: 'Adjust tax and deduction figures according to your local payroll rules.',
    headersKo: ['귀속월', '사번', '이름', '기본급', '식대/수당', '공제합계', '실지급액'],
    headersEn: ['Month', 'Emp ID', 'Name', 'Base Pay', 'Allowance', 'Deductions', 'Net Pay'],
    buildSampleRows: (loc) => [
      ['2026-12', 'E-01', 'Kim', loc === 'ko-KR' ? '3500000' : '4800', loc === 'ko-KR' ? '200000' : '300', loc === 'ko-KR' ? '480000' : '980', loc === 'ko-KR' ? '3220000' : '4120'],
      ['2026-12', 'E-02', 'Lee', loc === 'ko-KR' ? '3200000' : '4400', loc === 'ko-KR' ? '200000' : '250', loc === 'ko-KR' ? '430000' : '890', loc === 'ko-KR' ? '2970000' : '3760'],
    ],
  },
  {
    id: 'project-schedule',
    category: 'operations',
    titleKo: '프로젝트 일정표',
    titleEn: 'Project Timeline Sheet',
    descKo: '업무 단계, 담당자, 시작일·마감일, 진행률을 관리하는 일정표',
    descEn: 'Track milestones, owners, start/due dates, and completion status.',
    featuresKo: ['단계별 일정 관리', '진행률(%) 기록', '우선순위 표시'],
    featuresEn: ['Milestone dates', 'Progress tracking', 'Priority tag'],
    usageKo: '마감일 순으로 정렬하여 지연 위험 업무를 빠르게 확인하세요.',
    usageEn: 'Sort by Due Date to spot upcoming deadlines quickly.',
    headersKo: ['작업ID', '작업명', '담당자', '시작일', '마감일', '진행률(%)', '상태'],
    headersEn: ['Task ID', 'Task', 'Owner', 'Start Date', 'Due Date', 'Progress %', 'Status'],
    buildSampleRows: (loc) => [
      ['T-01', 'Requirements', 'Kim', fmtDate('2026-12-01', loc), fmtDate('2026-12-05', loc), '100', 'Done'],
      ['T-02', 'Design Draft', 'Lee', fmtDate('2026-12-06', loc), fmtDate('2026-12-18', loc), '70', 'In Progress'],
    ],
  },
  {
    id: 'work-checklist',
    category: 'operations',
    titleKo: '업무 체크리스트',
    titleEn: 'Work Checklist',
    descKo: '반복 업무와 점검 항목을 우선순위·완료 여부와 함께 관리하는 체크리스트',
    descEn: 'Simple actionable checklist with priority, owner, and status.',
    featuresKo: ['우선순위 구분', '완료 상태 추적', '반복 점검 활용'],
    featuresEn: ['Priority levels', 'Status tracking', 'Reusable format'],
    usageKo: '완료율이 궁금하면 COUNTIF로 Done 항목 수를 세어 확인하세요.',
    usageEn: 'Count completed tasks with COUNTIF("Done").',
    headersKo: ['번호', '점검항목', '우선순위', '담당자', '기한', '완료여부'],
    headersEn: ['No', 'Item', 'Priority', 'Owner', 'Due', 'Done'],
    buildSampleRows: (loc) => [
      ['1', 'Backup spreadsheets', 'High', 'Kim', fmtDate('2026-12-22', loc), 'Done'],
      ['2', 'Verify monthly invoice', 'Medium', 'Park', fmtDate('2026-12-25', loc), 'Open'],
    ],
  },
  {
    id: 'vendor-directory',
    category: 'operations',
    titleKo: '거래처 관리표',
    titleEn: 'Vendor Directory',
    descKo: '거래처명, 담당자, 연락처, 결제조건을 통합 관리하는 표',
    descEn: 'Centralize vendor contacts, categories, and payment terms.',
    featuresKo: ['결제조건 관리', '연락처 통합', 'XLOOKUP 연동 가능'],
    featuresEn: ['Payment terms', 'Contact records', 'XLOOKUP friendly'],
    usageKo: '매입·지출 관리표와 거래처 코드로 연결해 관리하세요.',
    usageEn: 'Reference Vendor ID across expense sheets with XLOOKUP.',
    headersKo: ['거래처코드', '상호', '업종', '담당자', '연락처', '결제조건'],
    headersEn: ['Vendor ID', 'Company', 'Category', 'Contact', 'Phone', 'Terms'],
    buildSampleRows: () => [
      ['V-01', 'Alpha Supply', 'Packaging', 'Han', '02-555-0101', 'Net 30'],
      ['V-02', 'CloudHost Inc', 'Software', 'Cho', '02-555-0199', 'Monthly'],
    ],
  },
  {
    id: 'expense-log',
    category: 'operations',
    titleKo: '지출 및 비용 관리표',
    titleEn: 'Business Expense Log',
    descKo: '부서별·계정별 경비 지출 내역과 영수증 증빙 상태를 기록하는 표',
    descEn: 'Track business expenses, departments, tax receipts, and approval status.',
    featuresKo: ['부서별 경비 구분', '영수증 유무 체크', '월간 합산 호환'],
    featuresEn: ['Department tag', 'Receipt status', 'Monthly rollup ready'],
    usageKo: '월말에 데이터 분석실에서 카테고리별 지출 합계와 비중을 확인하세요.',
    usageEn: 'Open in Data Analyzer at month-end to inspect category spending.',
    headersKo: ['일자', '부서', '계정과목', '내역', '금액', '증빙유무', '승인상태'],
    headersEn: ['Date', 'Department', 'Category', 'Description', 'Amount', 'Receipt', 'Approval'],
    buildSampleRows: (loc) => [
      [fmtDate('2026-12-10', loc), 'Sales', 'Travel', 'Client visit', loc === 'ko-KR' ? '45000' : '65', 'Yes', 'Approved'],
      [fmtDate('2026-12-14', loc), 'Engineering', 'Software', 'Tool license', loc === 'ko-KR' ? '120000' : '149', 'Yes', 'Pending'],
    ],
  },
];

export function getTemplateCurrency(locale: GlobalLocaleCode): string {
  const match = Object.values(GLOBAL_COUNTRIES).find((c) =>
    c.supportedLocales.includes(locale)
  );
  return match?.currency.code ?? 'USD';
}

export const PRACTICE_DATASETS: PracticeDatasetDef[] = [
  {
    id: 'monthly-sales',
    titleKo: '월별 매출표',
    titleEn: 'Monthly Sales Table',
    headers: ['Month', 'Channel', 'Orders', 'Revenue'],
    rows: [
      ['2026-07', 'Online', '120', '14500'],
      ['2026-08', 'Online', '138', '16200'],
      ['2026-09', 'Offline', '92', '10800'],
      ['2026-10', 'Online', '150', '18400'],
      ['2026-11', 'Offline', '105', '12900'],
      ['2026-12', 'Online', '182', '22600'],
    ],
    challenges: [
      {labelKo: '전체 매출 합계', labelEn: 'Total revenue', formula: '=SUM(D2:D7)'},
      {labelKo: '평균 주문 수', labelEn: 'Average orders', formula: '=AVERAGE(C2:C7)'},
      {labelKo: 'Online 채널 매출 합계', labelEn: 'Online revenue sum', formula: '=SUMIF(B2:B7,"Online",D2:D7)'},
      {labelKo: 'Online 건수', labelEn: 'Online row count', formula: '=COUNTIF(B2:B7,"Online")'},
    ],
  },
  {
    id: 'payroll',
    titleKo: '급여 및 직원 관리표',
    titleEn: 'Payroll & Staff Table',
    headers: ['Name', 'Dept', 'BasePay', 'Bonus'],
    rows: [
      ['Kim', 'Dev', '4200', '500'],
      ['Lee', 'Design', '3800', '350'],
      ['Park', 'Sales', '3600', '700'],
      ['Choi', 'Dev', '4500', '600'],
      ['Jung', 'Sales', '3500', '450'],
    ],
    challenges: [
      {labelKo: '기본급 총합', labelEn: 'Total base pay', formula: '=SUM(C2:C6)'},
      {labelKo: '최고 보너스', labelEn: 'Max bonus', formula: '=MAX(D2:D6)'},
      {labelKo: 'Dev 부서 인원 수', labelEn: 'Dev headcount', formula: '=COUNTIF(B2:B6,"Dev")'},
      {labelKo: '전체 직원 수', labelEn: 'Total employees', formula: '=COUNTA(A2:A6)'},
    ],
  },
  {
    id: 'inventory',
    titleKo: '재고 관리표',
    titleEn: 'Inventory Table',
    headers: ['SKU', 'Item', 'Stock', 'MinStock'],
    rows: [
      ['SKU-01', 'Keyboard', '28', '15'],
      ['SKU-02', 'Mouse', '9', '15'],
      ['SKU-03', 'Monitor', '18', '10'],
      ['SKU-04', 'Cable', '5', '20'],
      ['SKU-05', 'Stand', '22', '10'],
    ],
    challenges: [
      {labelKo: '총 재고 수량', labelEn: 'Total stock', formula: '=SUM(C2:C6)'},
      {labelKo: '최소 재고', labelEn: 'Lowest stock', formula: '=MIN(C2:C6)'},
      {labelKo: '15개 미만 품목 수', labelEn: 'Low stock count (<15)', formula: '=COUNTIF(C2:C6,"<15")'},
      {labelKo: '재고 부족 체크(행2)', labelEn: 'Reorder check (row 2)', formula: '=IF(C2<D2,"Reorder","OK")'},
    ],
  },
  {
    id: 'grades',
    titleKo: '학생 성적표',
    titleEn: 'Student Grades Table',
    headers: ['Student', 'Math', 'English', 'Science'],
    rows: [
      ['Minho', '88', '76', '92'],
      ['Sujin', '95', '89', '84'],
      ['Jiwon', '72', '81', '78'],
      ['Haeun', '64', '73', '69'],
      ['Doyun', '91', '94', '88'],
    ],
    challenges: [
      {labelKo: '수학 평균', labelEn: 'Math average', formula: '=AVERAGE(B2:B6)'},
      {labelKo: '영어 최고점', labelEn: 'Max English', formula: '=MAX(C2:C6)'},
      {labelKo: '80점 이상 수학 응시자', labelEn: 'Math >= 80 count', formula: '=COUNTIF(B2:B6,">=80")'},
      {labelKo: '반올림 평균', labelEn: 'Rounded Math avg', formula: '=ROUND(B2,0)'},
    ],
  },
  {
    id: 'attendance',
    titleKo: '출석부',
    titleEn: 'Attendance Sheet',
    headers: ['Name', 'Mon', 'Tue', 'Wed'],
    rows: [
      ['Kim', 'Present', 'Present', 'Late'],
      ['Lee', 'Present', 'Absent', 'Present'],
      ['Park', 'Late', 'Present', 'Present'],
      ['Choi', 'Present', 'Present', ''],
    ],
    challenges: [
      {labelKo: '월요일 출석 수', labelEn: 'Monday Present', formula: '=COUNTIF(B2:B5,"Present")'},
      {labelKo: '수요일 미입력 셀', labelEn: 'Wednesday blanks', formula: '=COUNTBLANK(D2:D5)'},
      {labelKo: '등록 학생 수', labelEn: 'Student count', formula: '=COUNTA(A2:A5)'},
    ],
  },
  {
    id: 'household',
    titleKo: '가계부',
    titleEn: 'Household Budget',
    headers: ['Date', 'Category', 'Note', 'Amount'],
    rows: [
      ['2026-12-01', 'Food', 'Groceries', '85'],
      ['2026-12-03', 'Transport', 'Subway', '45'],
      ['2026-12-05', 'Food', 'Cafe', '18'],
      ['2026-12-08', 'Utilities', 'Electric', '92'],
      ['2026-12-10', 'Food', 'Dinner', '56'],
    ],
    challenges: [
      {labelKo: '총 지출', labelEn: 'Total spent', formula: '=SUM(D2:D6)'},
      {labelKo: '식비 합계', labelEn: 'Food spending', formula: '=SUMIF(B2:B6,"Food",D2:D6)'},
      {labelKo: '건당 평균 지출', labelEn: 'Average expense', formula: '=AVERAGE(D2:D6)'},
    ],
  },
];
