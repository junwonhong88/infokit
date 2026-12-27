import {GLOBAL_LOCALES, type GlobalLocaleCode} from '../config/globalCountries';
import type {DocsToolSlug} from '../config/docsSuiteMeta';
import {parseCsvBytesToResult, parseXlsxBuffer, SPREADSHEET_LIMITS} from './csvExcelTools';
import {verifyXlsxMagicBytes, EXCEL_EDITOR_HANDOFF_KEY} from './excelFormulaEngine';

export const DOCS_STORAGE_KEY = 'infokit_docs_studio_v1';
export const DOCS_TEMPLATE_HANDOFF_KEY = 'infokit_docs_template_handoff_v1';
export const MAX_SAVED_DOCS = 25;
export const MAX_LOGO_BYTES = 1024 * 1024; // 1MB max for localStorage safety

export interface PartyInfo {
  companyName: string;
  contactName: string;
  regNo: string;
  address: string;
  phone: string;
  email: string;
}

export interface LineItem {
  id: string;
  name: string;
  spec: string;
  qty: number;
  unitPrice: number;
  date?: string;
}

export interface BusinessDocData {
  docTitle: string;
  docNumber: string;
  issueDate: string;
  secondaryDate: string; // validUntil or dueDate or transaction time
  logoDataUrl: string;
  issuer: PartyInfo;
  client: PartyInfo;
  items: LineItem[];
  discountType: 'percent' | 'fixed';
  discountValue: number;
  taxLabel: string;
  taxRate: number;
  currency: string;
  paymentMethod: string;
  paymentInfo: string;
  notes: string;
  signatureLabel: string;
  signatureName: string;
}

export type ContractFormId =
  | 'labor-contract'
  | 'freelance-contract'
  | 'service-contract'
  | 'outsourcing-contract'
  | 'resignation'
  | 'incident-report'
  | 'employment-cert'
  | 'work-confirmation'
  | 'business-proposal';

export interface ContractDocData {
  formId: ContractFormId;
  docTitle: string;
  docNumber: string;
  issueDate: string;
  logoDataUrl: string;
  partyA: PartyInfo;
  partyB: PartyInfo;
  effectiveDate: string;
  endDate: string;
  amountLabel: string;
  bodySections: Array<{id: string; heading: string; content: string}>;
  footerNote: string;
}

export interface MeetingActionItem {
  id: string;
  task: string;
  owner: string;
  due: string;
  done: boolean;
}

export interface MeetingMinutesData {
  docTitle: string;
  docNumber: string;
  dateTime: string;
  location: string;
  attendees: string;
  purpose: string;
  discussions: string;
  decisions: string;
  actionItems: MeetingActionItem[];
  notes: string;
}

export interface WorkLogEntry {
  id: string;
  title: string;
  detail: string;
  status: 'todo' | 'in_progress' | 'done' | 'hold';
  hours: number;
  note: string;
}

export interface WorkLogData {
  docTitle: string;
  docNumber: string;
  workDate: string;
  author: string;
  department: string;
  entries: WorkLogEntry[];
  summaryNote: string;
}

export interface ChecklistItem {
  id: string;
  category: string;
  text: string;
  done: boolean;
}

export interface ChecklistDocData {
  docTitle: string;
  docNumber: string;
  issueDate: string;
  owner: string;
  description: string;
  items: ChecklistItem[];
}

export interface SavedDocumentRecord<T = unknown> {
  id: string;
  slug: Exclude<DocsToolSlug, 'templates'>;
  title: string;
  updatedAt: number;
  data: T;
}

export function makeId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(iso: string, days: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const base = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date();
  base.setDate(base.getDate() + days);
  return `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}-${String(
    base.getDate()
  ).padStart(2, '0')}`;
}

export function getLocaleDefaultCurrency(locale: GlobalLocaleCode): string {
  const map: Record<GlobalLocaleCode, string> = {
    'ko-KR': 'KRW',
    'en-US': 'USD',
    'en-GB': 'GBP',
    'de-DE': 'EUR',
    'ja-JP': 'JPY',
    'zh-CN': 'CNY',
    'fr-FR': 'EUR',
    'en-CA': 'CAD',
    'fr-CA': 'CAD',
    'en-AU': 'AUD',
    'en-IN': 'INR',
    'pt-BR': 'BRL',
    'es-ES': 'EUR',
  };
  return map[locale] ?? 'USD';
}

export function getLocaleDefaultTax(locale: GlobalLocaleCode): {label: string; rate: number} {
  const map: Record<GlobalLocaleCode, {label: string; rate: number}> = {
    'ko-KR': {label: '부가세 (VAT)', rate: 10},
    'en-US': {label: 'Sales Tax', rate: 0},
    'en-GB': {label: 'VAT', rate: 20},
    'de-DE': {label: 'MwSt.', rate: 19},
    'ja-JP': {label: '消費税', rate: 10},
    'zh-CN': {label: '税额 (VAT)', rate: 0},
    'fr-FR': {label: 'TVA', rate: 20},
    'en-CA': {label: 'GST/HST', rate: 5},
    'fr-CA': {label: 'TPS/TVQ', rate: 5},
    'en-AU': {label: 'GST', rate: 10},
    'en-IN': {label: 'GST', rate: 18},
    'pt-BR': {label: 'Imposto', rate: 0},
    'es-ES': {label: 'IVA', rate: 21},
  };
  return map[locale] ?? {label: 'Tax', rate: 0};
}

export function formatDocMoney(amount: number, currency: string, locale: GlobalLocaleCode): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: ['KRW', 'JPY'].includes(currency) ? 0 : 2,
    }).format(safe);
  } catch {
    return `${currency} ${safe.toLocaleString(locale)}`;
  }
}

export function formatDocDate(iso: string, locale: GlobalLocaleCode): string {
  if (!iso) return '—';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  try {
    const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return new Intl.DateTimeFormat(GLOBAL_LOCALES[locale]?.htmlLang || locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(dt);
  } catch {
    return iso;
  }
}

export function computeBusinessTotals(doc: Pick<BusinessDocData, 'items' | 'discountType' | 'discountValue' | 'taxRate'>): {
  subtotal: number;
  discountAmount: number;
  taxableBase: number;
  taxAmount: number;
  total: number;
} {
  const subtotal = doc.items.reduce((sum, item) => {
    const qty = Number.isFinite(item.qty) ? Math.max(0, item.qty) : 0;
    const price = Number.isFinite(item.unitPrice) ? Math.max(0, item.unitPrice) : 0;
    return sum + qty * price;
  }, 0);

  const rawDiscount = Number.isFinite(doc.discountValue) ? Math.max(0, doc.discountValue) : 0;
  const discountAmount =
    doc.discountType === 'percent'
      ? Math.min(subtotal, subtotal * (Math.min(100, rawDiscount) / 100))
      : Math.min(subtotal, rawDiscount);

  const taxableBase = Math.max(0, subtotal - discountAmount);
  const safeTaxRate = Number.isFinite(doc.taxRate) ? Math.max(0, Math.min(100, doc.taxRate)) : 0;
  const taxAmount = taxableBase * (safeTaxRate / 100);
  const total = taxableBase + taxAmount;

  return {subtotal, discountAmount, taxableBase, taxAmount, total};
}

export function createEmptyParty(): PartyInfo {
  return {companyName: '', contactName: '', regNo: '', address: '', phone: '', email: ''};
}

export function createDefaultBusinessDoc(
  slug: 'quotation' | 'invoice' | 'receipt' | 'transaction-statement',
  locale: GlobalLocaleCode
): BusinessDocData {
  const today = getTodayIso();
  const tax = getLocaleDefaultTax(locale);
  const currency = getLocaleDefaultCurrency(locale);
  const isKo = locale === 'ko-KR';
  const numPrefix =
    slug === 'quotation' ? 'QT' : slug === 'invoice' ? 'INV' : slug === 'receipt' ? 'RCP' : 'TX';
  const defaultTitle = isKo
    ? slug === 'quotation'
      ? '견적서'
      : slug === 'invoice'
        ? '청구서'
        : slug === 'receipt'
          ? '영수증'
          : '거래명세서'
    : slug === 'quotation'
      ? 'QUOTATION'
      : slug === 'invoice'
        ? 'INVOICE'
        : slug === 'receipt'
          ? 'RECEIPT'
          : 'TRANSACTION STATEMENT';

  return {
    docTitle: defaultTitle,
    docNumber: `${numPrefix}-${today.replace(/-/g, '')}-001`,
    issueDate: today,
    secondaryDate: slug === 'receipt' ? `${today} 14:00` : addDaysIso(today, 30),
    logoDataUrl: '',
    issuer: createEmptyParty(),
    client: createEmptyParty(),
    items: [
      {
        id: makeId('item'),
        name: isKo ? '서비스 / 품목 예시' : 'Sample Service / Item',
        spec: isKo ? '기본' : 'Standard',
        qty: 1,
        unitPrice: currency === 'KRW' ? 100000 : currency === 'JPY' ? 10000 : 100,
        date: today,
      },
    ],
    discountType: 'percent',
    discountValue: 0,
    taxLabel: tax.label,
    taxRate: tax.rate,
    currency,
    paymentMethod: isKo ? '계좌이체' : 'Bank Transfer',
    paymentInfo: isKo ? '입금 계좌 및 예금주 정보를 입력하세요.' : 'Bank name, account number, and holder name.',
    notes: isKo
      ? slug === 'quotation'
        ? '견적 유효기간 내 발주 시 동일 조건이 적용됩니다.'
        : slug === 'invoice'
          ? '지급기한 내 위 계좌로 입금 부탁드립니다.'
          : slug === 'receipt'
            ? '위 금액을 정히 영수하였습니다. (일반 업무용)'
            : '거래 내역 확인 후 이상이 있으면 7일 이내 회신해 주세요.'
      : '',
    signatureLabel: isKo ? '확인 / 서명' : 'Authorized Signature',
    signatureName: '',
  };
}

export const CONTRACT_FORM_CATALOG: Array<{
  id: ContractFormId;
  labelKo: string;
  labelEn: string;
  descKo: string;
  descEn: string;
}> = [
  {id: 'labor-contract', labelKo: '근로계약서', labelEn: 'Employment Agreement', descKo: '근무지·시간·임금·휴가 등 기본 조항 참고 서식', descEn: 'Basic employment terms reference draft'},
  {id: 'freelance-contract', labelKo: '프리랜서 계약서', labelEn: 'Freelance Contract', descKo: '프로젝트 범위·대금 지급·지식재산권 초안', descEn: 'Scope, fees, and IP reference draft'},
  {id: 'service-contract', labelKo: '용역 계약서', labelEn: 'Service Agreement', descKo: '용역 수행 기간·검수·대가·비밀유지 조항', descEn: 'Service delivery, acceptance, and confidentiality draft'},
  {id: 'outsourcing-contract', labelKo: '업무 위탁 계약서', labelEn: 'Outsourcing Agreement', descKo: '위탁 업무 범위·정산·책임 한계 참고 서식', descEn: 'Delegated work scope and settlement draft'},
  {id: 'resignation', labelKo: '사직서', labelEn: 'Resignation Letter', descKo: '퇴직 희망일·인수인계·사직 사유 작성', descEn: 'Notice date, handover, and resignation reason'},
  {id: 'incident-report', labelKo: '경위서', labelEn: 'Incident Statement', descKo: '발생 일시·경위·원인 및 재발 방지 대책', descEn: 'Chronology, root cause, and corrective actions'},
  {id: 'employment-cert', labelKo: '재직증명서', labelEn: 'Certificate of Employment', descKo: '재직 사실·소속·입사일·제출 용도 확인', descEn: 'Employment status, role, start date, and purpose'},
  {id: 'work-confirmation', labelKo: '업무 확인서', labelEn: 'Work Confirmation', descKo: '수행 업무 내역·완료 여부·확인자 서명', descEn: 'Completed deliverables and verification sign-off'},
  {id: 'business-proposal', labelKo: '사업 제안서', labelEn: 'Business Proposal', descKo: '제안 배경·목표·실행 일정·예상 비용 개요', descEn: 'Objectives, scope, timeline, and budget overview'},
];

export function createDefaultContractDoc(
  formId: ContractFormId,
  locale: GlobalLocaleCode
): ContractDocData {
  const isKo = locale === 'ko-KR';
  const today = getTodayIso();
  const meta = CONTRACT_FORM_CATALOG.find((c) => c.id === formId) ?? CONTRACT_FORM_CATALOG[0];

  const koSections: Record<ContractFormId, Array<{heading: string; content: string}>> = {
    'labor-contract': [
      {heading: '제1조 (계약기간 및 근무장소)', content: '근무 시작일부터 정해진 계약기간 동안 지정된 사업장(또는 합의된 원격지)에서 성실히 근무한다.'},
      {heading: '제2조 (업무 내용 및 근로시간)', content: '담당 업무와 소정근로시간(예: 09:00~18:00, 휴게 1시간), 주휴일은 당사자 간 합의 및 취업규칙에 따른다.'},
      {heading: '제3조 (임금 및 지급방법)', content: '기본급 및 제수당, 지급일, 지급 방법(본인 명의 계좌 이체)을 명시하고 관련 법령에 따른 공제 후 지급한다.'},
      {heading: '제4조 (휴가 및 기타)', content: '연차유급휴가 및 사회보험은 관련 법령 기준을 따르며, 서명 전 최신 표준근로계약서를 반드시 대조한다.'},
    ],
    'freelance-contract': [
      {heading: '제1조 (업무 범위 및 결과물)', content: '수급인은 합의된 사양서 및 일정에 따라 결과물을 제작·제출하며 변경 시 서면으로 협의한다.'},
      {heading: '제2조 (보수 및 지급 조건)', content: '계약금/중도금/잔금 또는 월 정산 금액과 지급 기일, 원천징수 여부를 명시한다.'},
      {heading: '제3조 (권리 귀속 및 비밀유지)', content: '최종 대금 지급 완료 시 결과물 이용 권리 귀속 범위와 상호 비밀유지 의무를 정한다.'},
      {heading: '제4조 (해지 및 분쟁 해결)', content: '계약 해지 사유, 정산 기준 및 관할 법원을 상호 합의로 결정한다.'},
    ],
    'service-contract': [
      {heading: '제1조 (용역의 목적 및 범위)', content: '을은 갑이 의뢰한 용역 업무를 전문성과 선량한 관리자의 주의로 수행한다.'},
      {heading: '제2조 (수행 기간 및 검수)', content: '납품 기한 내 결과물을 제출하고, 갑은 영업일 기준 정해진 기간 내에 검수 결과를 통보한다.'},
      {heading: '제3조 (용역 대가 및 지연손해)', content: '용역 금액, 부가세 포함 여부, 지급 일정과 지체 시 처리 기준을 합의한다.'},
      {heading: '제4조 (비밀유지 및 개인정보)', content: '업무상 알게 된 기밀정보와 개인정보는 계약 목적 외 사용 및 제3자 제공을 금한다.'},
    ],
    'outsourcing-contract': [
      {heading: '제1조 (위탁 업무의 정의)', content: '위탁자는 수탁자에게 아래 명시된 운영/관리/제작 업무를 위탁하며 세부 SLA를 부속서로 정한다.'},
      {heading: '제2조 (수행 방식 및 독립성)', content: '수탁자는 독립된 사업자로서 자체 인력과 장비로 업무를 수행하며 재위탁 시 사전 서면 동의를 받는다.'},
      {heading: '제3조 (정산 및 비용 부담)', content: '월 정산액 또는 건당 단가, 증빙 제출 기한 및 세금 처리 기준을 정한다.'},
      {heading: '제4조 (책임 한계 및 해지)', content: '고의·과실에 따른 손해배상 범위와 계약 해지 예고 기간(예: 30일 전 통보)을 명시한다.'},
    ],
    resignation: [
      {heading: '사직 사유', content: '개인 사정(일신상의 사유)으로 인하여 위 퇴직 예정일자로 사직하고자 합니다.'},
      {heading: '업무 인수인계 계획', content: '퇴직일 전까지 담당 업무 문서와 진행 중인 프로젝트 자료를 지정된 담당자에게 성실히 인수인계하겠습니다.'},
      {heading: '서약 사항', content: '재직 중 취득한 회사의 영업비밀 및 고객 정보를 퇴직 후에도 외부에 유출하지 않겠습니다.'},
    ],
    'incident-report': [
      {heading: '1. 발생 일시 및 장소', content: '일시: ____년 __월 __일 __:__ / 장소 또는 시스템:'},
      {heading: '2. 경위 및 사실관계', content: '시간 순서대로 객관적인 사실과 관련 인원·문서를 정리해 기재하세요.'},
      {heading: '3. 원인 분석', content: '직접 원인 및 절차상 미비점을 간결히 작성하세요.'},
      {heading: '4. 조치 결과 및 재발 방지 대책', content: '즉시 조치 사항과 향후 예방 체크리스트·일정을 명시하세요.'},
    ],
    'employment-cert': [
      {heading: '재직 확인 사항', content: '위 사람은 현재 당사에 성실히 재직하고 있음을 확인합니다.'},
      {heading: '소속 / 직위 / 담당 업무', content: '소속 부서, 직위 및 주요 담당 업무를 입력하세요.'},
      {heading: '제출 용도 및 유의사항', content: '본 증명서는 금융기관·관공서 등 기재된 용도 외 사용을 금하며, 출력 후 회사 공식 직인을 별도 날인하세요.'},
    ],
    'work-confirmation': [
      {heading: '수행 업무 내역', content: '대상 기간 동안 수행한 주요 업무 항목과 산출물을 구체적으로 작성하세요.'},
      {heading: '검수 / 확인 결과', content: '합의된 업무가 이상 없이 완료되었음을 확인합니다.'},
      {heading: '비고', content: '추가 수정 사항 또는 정산 일정 등 필요한 메모를 기재하세요.'},
    ],
    'business-proposal': [
      {heading: '1. 제안 배경 및 목적', content: '고객의 현재 과제와 이번 제안으로 달성하고자 하는 핵심 목표를 요약하세요.'},
      {heading: '2. 제안 범위 및 해결 방안', content: '제공하는 서비스·제품 구성, 차별점, 기대 효과를 구체적으로 기술하세요.'},
      {heading: '3. 추진 일정', content: '1단계 착수 → 2단계 제작/구현 → 3단계 검수·오픈 일정을 명시하세요.'},
      {heading: '4. 예상 비용 및 조건', content: '항목별 예상 예산 범위, 결제 조건 및 제안 유효기간을 안내하세요.'},
    ],
  };

  const enSections: Array<{heading: string; content: string}> = [
    {heading: '1. Scope & Purpose', content: 'Describe the purpose, deliverables, and key terms for both parties.'},
    {heading: '2. Schedule & Compensation', content: 'Specify start/end dates, milestones, payment schedule, and applicable taxes.'},
    {heading: '3. Confidentiality & Rights', content: 'Define confidentiality obligations, intellectual property ownership, and handover.'},
    {heading: '4. Notes & Governing Terms', content: 'Adapt to local legal requirements and have a qualified advisor review before signing.'},
  ];

  const chosen = isKo ? koSections[formId] : enSections;

  return {
    formId,
    docTitle: isKo ? meta.labelKo : meta.labelEn,
    docNumber: `FRM-${today.replace(/-/g, '')}-001`,
    issueDate: today,
    logoDataUrl: '',
    partyA: createEmptyParty(),
    partyB: createEmptyParty(),
    effectiveDate: today,
    endDate: addDaysIso(today, 365),
    amountLabel: isKo ? '협의 금액 (VAT 별도/포함 명시)' : 'Agreed fee (specify tax)',
    bodySections: chosen.map((s) => ({id: makeId('sec'), heading: s.heading, content: s.content})),
    footerNote: isKo
      ? '본 서식은 참고용 초안입니다. 국가별 법령·회사 규정에 맞게 수정하고 필요 시 전문가 검토를 거치세요.'
      : 'Reference draft only. Verify compliance with local laws before execution.',
  };
}

export function createDefaultMeetingMinutes(locale: GlobalLocaleCode): MeetingMinutesData {
  const isKo = locale === 'ko-KR';
  const today = getTodayIso();
  return {
    docTitle: isKo ? '정기 업무 회의록' : 'Project Meeting Minutes',
    docNumber: `MTG-${today.replace(/-/g, '')}-001`,
    dateTime: `${today} 10:00 ~ 11:00`,
    location: isKo ? '회의실 A / 온라인 화상회의' : 'Conference Room / Video Call',
    attendees: isKo ? '김OO, 이OO, 박OO' : 'Alex, Sam, Jordan',
    purpose: isKo ? '주간 프로젝트 진행 현황 점검 및 주요 의사결정' : 'Weekly status review and key decisions',
    discussions: isKo
      ? '1. 지난주 주요 업무 완료 현황 공유\n2. 신규 일정 리스크 및 리소스 조정 논의'
      : '1. Review completed tasks from last week\n2. Discuss timeline risks and next priorities',
    decisions: isKo ? '• 다음 주 수요일까지 1차 시안 확정\n• 검수 담당자 지정' : '• Confirm draft by next Wednesday\n• Assign QA reviewer',
    actionItems: [
      {
        id: makeId('act'),
        task: isKo ? '요구사항 문서 최종 정리' : 'Finalize requirements brief',
        owner: isKo ? '김OO' : 'Alex',
        due: addDaysIso(today, 3),
        done: false,
      },
    ],
    notes: isKo ? '다음 회의 일정: 차주 동일 시간' : 'Next meeting: same time next week',
  };
}

export function createDefaultWorkLog(locale: GlobalLocaleCode): WorkLogData {
  const isKo = locale === 'ko-KR';
  const today = getTodayIso();
  return {
    docTitle: isKo ? '일일 업무일지' : 'Daily Work Log',
    docNumber: `LOG-${today.replace(/-/g, '')}-001`,
    workDate: today,
    author: '',
    department: '',
    entries: [
      {
        id: makeId('log'),
        title: isKo ? '핵심 업무 계획 및 우선순위 정리' : 'Plan daily priorities',
        detail: isKo ? '금일 마감 업무 목록 점검 및 일정 공유' : 'Review deadlines and align schedule',
        status: 'done',
        hours: 1,
        note: '',
      },
      {
        id: makeId('log'),
        title: isKo ? '거래처 견적서 검토 및 회신' : 'Review client quotation',
        detail: isKo ? '단가·수량 재확인 후 메일 발송' : 'Verify quantities and pricing',
        status: 'in_progress',
        hours: 2.5,
        note: '',
      },
    ],
    summaryNote: isKo ? '내일 예정: 주간 보고 자료 초안 작성' : 'Next up: prepare weekly summary report',
  };
}

export const CHECKLIST_PRESETS: Array<{
  id: string;
  labelKo: string;
  labelEn: string;
  items: Array<{category: string; textKo: string; textEn: string}>;
}> = [
  {
    id: 'launch',
    labelKo: '프로젝트 출시 점검',
    labelEn: 'Project Launch',
    items: [
      {category: '품질', textKo: '핵심 기능 테스트 완료', textEn: 'Verify core user flows'},
      {category: '품질', textKo: '모바일 화면 깨짐 여부 확인', textEn: 'Check mobile responsiveness'},
      {category: '운영', textKo: '문서 및 사용 가이드 공유', textEn: 'Publish user guide'},
      {category: '운영', textKo: '백업 및 롤백 계획 확인', textEn: 'Confirm backup & rollback'},
    ],
  },
  {
    id: 'onboarding',
    labelKo: '신규 입사 온보딩',
    labelEn: 'Employee Onboarding',
    items: [
      {category: '사전 준비', textKo: '업무용 장비 및 계정 발급', textEn: 'Provision laptop and accounts'},
      {category: '서류', textKo: '근로계약서·필수 서류 안내', textEn: 'Prepare onboarding forms'},
      {category: '적응', textKo: '팀 소개 및 업무 도구 안내', textEn: 'Introduce team & tools'},
      {category: '적응', textKo: '첫 주 목표 및 멘토 지정', textEn: 'Set week-1 goals & buddy'},
    ],
  },
  {
    id: 'trip',
    labelKo: '출장 준비물',
    labelEn: 'Business Trip',
    items: [
      {category: '필수', textKo: '신분증/여권 및 예약 확인서', textEn: 'ID/passport & booking info'},
      {category: '업무', textKo: '노트북, 충전기, 어댑터', textEn: 'Laptop, charger, adapter'},
      {category: '업무', textKo: '발표 자료 및 명함 지참', textEn: 'Presentation deck & cards'},
      {category: '정산', textKo: '법인카드·영수증 보관 봉투', textEn: 'Expense card & receipt folder'},
    ],
  },
  {
    id: 'monthly-close',
    labelKo: '월말 정산 체크',
    labelEn: 'Monthly Close',
    items: [
      {category: '매출', textKo: '발행 견적서·청구서 대조', textEn: 'Reconcile quotes & invoices'},
      {category: '매출', textKo: '미수금 입금 여부 확인', textEn: 'Follow up pending payments'},
      {category: '비용', textKo: '영수증 및 거래명세서 취합', textEn: 'Collect receipts & statements'},
      {category: '보고', textKo: '월간 손익 요약 정리', textEn: 'Draft monthly summary'},
    ],
  },
];

export function createDefaultChecklist(locale: GlobalLocaleCode, presetId = 'launch'): ChecklistDocData {
  const isKo = locale === 'ko-KR';
  const preset = CHECKLIST_PRESETS.find((p) => p.id === presetId) ?? CHECKLIST_PRESETS[0];
  return {
    docTitle: isKo ? `${preset.labelKo} 체크리스트` : `${preset.labelEn} Checklist`,
    docNumber: `CHK-${getTodayIso().replace(/-/g, '')}-001`,
    issueDate: getTodayIso(),
    owner: '',
    description: isKo ? '항목을 체크하면 진행률이 실시간으로 업데이트됩니다.' : 'Check off items to track completion progress.',
    items: preset.items.map((it) => ({
      id: makeId('chk'),
      category: it.category,
      text: isKo ? it.textKo : it.textEn,
      done: false,
    })),
  };
}

/** 18 practical, genuinely editable & printable document templates */
export interface DocsTemplateDefinition {
  id: string;
  targetSlug: Exclude<DocsToolSlug, 'templates'>;
  categoryKo: string;
  categoryEn: string;
  titleKo: string;
  titleEn: string;
  descKo: string;
  descEn: string;
  highlightsKo: string[];
  highlightsEn: string[];
  buildPayload: (locale: GlobalLocaleCode) => unknown;
}

export const DOCS_TEMPLATES_LIBRARY: DocsTemplateDefinition[] = [
  {
    id: 'tpl-quote-web',
    targetSlug: 'quotation',
    categoryKo: '견적·청구',
    categoryEn: 'Quotes & Invoices',
    titleKo: '웹사이트 제작 견적서',
    descKo: '기획·디자인·개발·QA 단계별 항목이 포함된 IT/웹 제작 표준 견적서',
    titleEn: 'Web Development Quotation',
    descEn: 'Itemized quote covering discovery, UI design, engineering, and QA.',
    highlightsKo: ['기획·디자인·개발 4행 구성', '할인 및 세율 자동 계산', '유효기간 30일 기본값'],
    highlightsEn: ['4 milestone rows', 'Auto discount & tax', '30-day validity'],
    buildPayload: (locale) => {
      const base = createDefaultBusinessDoc('quotation', locale);
      const isKo = locale === 'ko-KR';
      const unit = base.currency === 'KRW' ? 1000000 : base.currency === 'JPY' ? 100000 : 1000;
      return {
        ...base,
        docTitle: isKo ? '웹사이트 제작 견적서' : 'Website Development Quotation',
        items: [
          {id: makeId('i'), name: isKo ? '요구사항 기획 및 정보설계' : 'Discovery & IA Planning', spec: isKo ? '식' : 'Lot', qty: 1, unitPrice: unit},
          {id: makeId('i'), name: isKo ? 'UI/UX 반응형 디자인' : 'Responsive UI/UX Design', spec: isKo ? '페이지' : 'Page', qty: 5, unitPrice: unit * 0.3},
          {id: makeId('i'), name: isKo ? '프론트엔드·기능 개발' : 'Frontend Development', spec: isKo ? '식' : 'Lot', qty: 1, unitPrice: unit * 2.5},
          {id: makeId('i'), name: isKo ? 'QA 테스트 및 배포 지원' : 'QA & Launch Support', spec: isKo ? '식' : 'Lot', qty: 1, unitPrice: unit * 0.5},
        ],
      };
    },
  },
  {
    id: 'tpl-quote-design',
    targetSlug: 'quotation',
    categoryKo: '견적·청구',
    categoryEn: 'Quotes & Invoices',
    titleKo: '브랜딩·디자인 견적서',
    descKo: '로고, 명함, 가이드라인 등 디자인 에이전시·프리랜서용 견적서',
    titleEn: 'Design & Branding Quote',
    descEn: 'Logo, identity system, and collateral package quotation.',
    highlightsKo: ['로고·시안·매뉴얼 품목', '수정 횟수 특이사항 포함'],
    highlightsEn: ['Brand package rows', 'Revision notes included'],
    buildPayload: (locale) => {
      const base = createDefaultBusinessDoc('quotation', locale);
      const isKo = locale === 'ko-KR';
      const unit = base.currency === 'KRW' ? 500000 : base.currency === 'JPY' ? 50000 : 500;
      return {
        ...base,
        docTitle: isKo ? '브랜딩·디자인 견적서' : 'Branding & Design Quotation',
        items: [
          {id: makeId('i'), name: isKo ? '로고 심볼·워드마크 개발' : 'Logo & Wordmark', spec: isKo ? '3안' : '3 concepts', qty: 1, unitPrice: unit * 2},
          {id: makeId('i'), name: isKo ? '브랜드 컬러·타이포 가이드' : 'Brand Style Guide', spec: 'PDF', qty: 1, unitPrice: unit},
          {id: makeId('i'), name: isKo ? '명함·봉투 응용 디자인' : 'Stationery Suite', spec: isKo ? '종' : 'Set', qty: 1, unitPrice: unit * 0.6},
        ],
        notes: isKo ? '시안 확정 후 2회까지 무상 수정 포함입니다.' : 'Includes up to 2 rounds of revisions.',
      };
    },
  },
  {
    id: 'tpl-quote-consulting',
    targetSlug: 'quotation',
    categoryKo: '견적·청구',
    categoryEn: 'Quotes & Invoices',
    titleKo: '컨설팅·자문 견적서',
    descKo: '시간당 또는 프로젝트 단위 자문 용역을 위한 심플한 견적서',
    titleEn: 'Consulting Services Quote',
    descEn: 'Hourly and workshop-based advisory quotation.',
    highlightsKo: ['시간 단위 단가 구성', '출장·회의비 별도 안내'],
    highlightsEn: ['Hourly advisory items', 'Clear terms'],
    buildPayload: (locale) => {
      const base = createDefaultBusinessDoc('quotation', locale);
      const isKo = locale === 'ko-KR';
      const hr = base.currency === 'KRW' ? 150000 : base.currency === 'JPY' ? 15000 : 150;
      return {
        ...base,
        docTitle: isKo ? '경영·업무 컨설팅 견적서' : 'Consulting Quotation',
        items: [
          {id: makeId('i'), name: isKo ? '사전 현황 진단 미팅' : 'Discovery Workshop', spec: isKo ? '시간' : 'Hr', qty: 4, unitPrice: hr},
          {id: makeId('i'), name: isKo ? '개선 전략 리포트 작성' : 'Strategy Report', spec: isKo ? '건' : 'Doc', qty: 1, unitPrice: hr * 8},
        ],
      };
    },
  },
  {
    id: 'tpl-invoice-monthly',
    targetSlug: 'invoice',
    categoryKo: '견적·청구',
    categoryEn: 'Quotes & Invoices',
    titleKo: '월간 유지보수 청구서',
    descKo: '매달 반복 청구하는 서비스 운영·유지보수 인보이스 템플릿',
    titleEn: 'Monthly Retainer Invoice',
    descEn: 'Recurring maintenance and support invoice template.',
    highlightsKo: ['정기 운영료·추가 지원 구분', '지급기한·계좌 영역'],
    highlightsEn: ['Retainer & overage lines', 'Bank transfer details'],
    buildPayload: (locale) => {
      const base = createDefaultBusinessDoc('invoice', locale);
      const isKo = locale === 'ko-KR';
      const fee = base.currency === 'KRW' ? 500000 : base.currency === 'JPY' ? 50000 : 500;
      return {
        ...base,
        docTitle: isKo ? '월간 유지보수 청구서' : 'Monthly Retainer Invoice',
        items: [
          {id: makeId('i'), name: isKo ? '정기 서버·콘텐츠 유지보수' : 'Monthly Maintenance', spec: isKo ? '월' : 'Month', qty: 1, unitPrice: fee},
          {id: makeId('i'), name: isKo ? '추가 기능 수정 지원' : 'Additional Support', spec: isKo ? '시간' : 'Hr', qty: 2, unitPrice: fee * 0.2},
        ],
      };
    },
  },
  {
    id: 'tpl-invoice-freelance',
    targetSlug: 'invoice',
    categoryKo: '견적·청구',
    categoryEn: 'Quotes & Invoices',
    titleKo: '프리랜서 대금 청구서',
    descKo: '개인 사업자·프리랜서 프로젝트 잔금 청구용 인보이스',
    titleEn: 'Freelance Project Invoice',
    descEn: 'Clean milestone invoice for independent contractors.',
    highlightsKo: ['간편한 단일/다중 프로젝트 항목', '결제 계좌·기한 안내'],
    highlightsEn: ['Milestone billing', 'Simple payment instructions'],
    buildPayload: (locale) => {
      const base = createDefaultBusinessDoc('invoice', locale);
      const isKo = locale === 'ko-KR';
      const fee = base.currency === 'KRW' ? 1200000 : base.currency === 'JPY' ? 120000 : 1200;
      return {
        ...base,
        docTitle: isKo ? '프로젝트 대금 청구서' : 'Freelance Invoice',
        taxRate: isKo ? 0 : base.taxRate,
        items: [
          {id: makeId('i'), name: isKo ? '프로젝트 최종 결과물 납품 (잔금)' : 'Final Deliverable Milestone', spec: isKo ? '건' : 'Lot', qty: 1, unitPrice: fee},
        ],
        notes: isKo ? '일반 업무용 청구서입니다. 원천징수 해당 시 공제 후 입금 바랍니다.' : 'Please remit before the due date.',
      };
    },
  },
  {
    id: 'tpl-receipt-simple',
    targetSlug: 'receipt',
    categoryKo: '명세·영수증',
    categoryEn: 'Statements & Receipts',
    titleKo: '일반 업무용 간이 영수증',
    descKo: '소액 물품 구매·교육비·대금 수령 확인용 영수증',
    titleEn: 'General Payment Receipt',
    descEn: 'Standard non-statutory acknowledgment of payment received.',
    highlightsKo: ['결제 수단 선택 가능', '법정 증빙 미대체 안내 명시'],
    highlightsEn: ['Payment method field', 'Clear non-statutory notice'],
    buildPayload: (locale) => createDefaultBusinessDoc('receipt', locale),
  },
  {
    id: 'tpl-statement-supply',
    targetSlug: 'transaction-statement',
    categoryKo: '명세·영수증',
    categoryEn: 'Statements & Receipts',
    titleKo: '물품 납품 거래명세서',
    descKo: '규격·수량·단가·세액이 정리된 표준 도소매/납품 거래명세서',
    titleEn: 'Product Delivery Statement',
    descEn: 'Itemized goods transaction statement with specs and taxes.',
    highlightsKo: ['엑셀·CSV 일괄 가져오기 지원', '공급가액·세액 자동 분리'],
    highlightsEn: ['CSV/XLSX import ready', 'Auto subtotal & tax'],
    buildPayload: (locale) => {
      const base = createDefaultBusinessDoc('transaction-statement', locale);
      const isKo = locale === 'ko-KR';
      const u = base.currency === 'KRW' ? 25000 : base.currency === 'JPY' ? 2500 : 25;
      return {
        ...base,
        docTitle: isKo ? '거래명세서' : 'Transaction Statement',
        items: [
          {id: makeId('i'), name: isKo ? '사무용 A4 복사용지 (80g)' : 'Office A4 Paper (80g)', spec: isKo ? '박스(2500매)' : 'Box', qty: 5, unitPrice: u},
          {id: makeId('i'), name: isKo ? '화이트보드 마카 세트' : 'Marker Set', spec: isKo ? '12색' : '12-pack', qty: 3, unitPrice: u * 0.4},
        ],
      };
    },
  },
  {
    id: 'tpl-contract-labor',
    targetSlug: 'contracts',
    categoryKo: '계약·인사',
    categoryEn: 'Contracts & HR',
    titleKo: '근로계약서 (참고용)',
    descKo: '기본 근무시간·임금·휴가·사회보험 항목을 담은 근로계약 초안',
    titleEn: 'Employment Contract (Draft)',
    descEn: 'Reference agreement for basic employment terms.',
    highlightsKo: ['4개 기본 조항 편집 가능', '법적 참고용 안내 명시'],
    highlightsEn: ['Editable clauses', 'Legal disclaimer included'],
    buildPayload: (locale) => createDefaultContractDoc('labor-contract', locale),
  },
  {
    id: 'tpl-contract-freelance',
    targetSlug: 'contracts',
    categoryKo: '계약·인사',
    categoryEn: 'Contracts & HR',
    titleKo: '프리랜서 계약서 (참고용)',
    descKo: '외주 작업 범위·대금 지급·지식재산권 귀속 초안 서식',
    titleEn: 'Freelance Contract (Draft)',
    descEn: 'Reference contract for independent projects.',
    highlightsKo: ['범위·정산·저작권·해지 조항', '양측 정보 입력'],
    highlightsEn: ['Scope, payment & IP', 'Dual-party block'],
    buildPayload: (locale) => createDefaultContractDoc('freelance-contract', locale),
  },
  {
    id: 'tpl-contract-service',
    targetSlug: 'contracts',
    categoryKo: '계약·인사',
    categoryEn: 'Contracts & HR',
    titleKo: '용역 계약서 (참고용)',
    descKo: '기업 간 용역 수행·검수·비밀유지 기본 초안',
    titleEn: 'Service Agreement (Draft)',
    descEn: 'Reference B2B service delivery contract.',
    highlightsKo: ['검수·대가·비밀유지 조항'],
    highlightsEn: ['Acceptance & NDA clauses'],
    buildPayload: (locale) => createDefaultContractDoc('service-contract', locale),
  },
  {
    id: 'tpl-contract-resignation',
    targetSlug: 'contracts',
    categoryKo: '계약·인사',
    categoryEn: 'Contracts & HR',
    titleKo: '사직서',
    descKo: '퇴직 예정일·사직 사유·업무 인수인계 서약이 포함된 사직서',
    titleEn: 'Resignation Letter',
    descEn: 'Formal resignation draft with handover commitment.',
    highlightsKo: ['인수인계 및 비밀유지 문구 포함'],
    highlightsEn: ['Handover statement included'],
    buildPayload: (locale) => createDefaultContractDoc('resignation', locale),
  },
  {
    id: 'tpl-contract-incident',
    targetSlug: 'contracts',
    categoryKo: '계약·인사',
    categoryEn: 'Contracts & HR',
    titleKo: '경위서',
    descKo: '사건 일시·사실관계·원인 분석·재발 방지 대책 정리 양식',
    titleEn: 'Incident Report Form',
    descEn: 'Structured timeline, root cause, and action plan.',
    highlightsKo: ['4단계 객관적 정리 구조'],
    highlightsEn: ['4-step incident structure'],
    buildPayload: (locale) => createDefaultContractDoc('incident-report', locale),
  },
  {
    id: 'tpl-contract-cert',
    targetSlug: 'contracts',
    categoryKo: '계약·인사',
    categoryEn: 'Contracts & HR',
    titleKo: '재직증명서',
    descKo: '소속·직위·입사일·제출 용도를 담은 재직 확인서',
    titleEn: 'Employment Certificate',
    descEn: 'Basic confirmation of current employment status.',
    highlightsKo: ['공식 직인 미생성 보안 원칙 준수'],
    highlightsEn: ['No auto-generated official seal'],
    buildPayload: (locale) => createDefaultContractDoc('employment-cert', locale),
  },
  {
    id: 'tpl-contract-proposal',
    targetSlug: 'contracts',
    categoryKo: '제안·확인',
    categoryEn: 'Proposals',
    titleKo: '사업 제안서 개요',
    descKo: '배경·제안 범위·추진 일정·예상 비용을 담은 1장 요약 제안서',
    titleEn: 'One-Page Business Proposal',
    descEn: 'Executive overview covering scope, timeline, and budget.',
    highlightsKo: ['4개 핵심 섹션 편집 가능', 'A4 인쇄 최적화'],
    highlightsEn: ['4 core sections', 'A4 print ready'],
    buildPayload: (locale) => createDefaultContractDoc('business-proposal', locale),
  },
  {
    id: 'tpl-meeting-weekly',
    targetSlug: 'meeting-minutes',
    categoryKo: '회의·업무일지',
    categoryEn: 'Meetings & Logs',
    titleKo: '주간 팀 회의록',
    descKo: '참석자·목적·논의 내용·결정 사항·후속 조치 추적용 회의록',
    titleEn: 'Weekly Team Meeting Minutes',
    descEn: 'Track attendees, decisions, and assigned action items.',
    highlightsKo: ['담당자별 후속 조치 체크', '다음 회의 복제 간편'],
    highlightsEn: ['Action item owners', 'Easy clone for weekly sync'],
    buildPayload: (locale) => createDefaultMeetingMinutes(locale),
  },
  {
    id: 'tpl-worklog-daily',
    targetSlug: 'work-log',
    categoryKo: '회의·업무일지',
    categoryEn: 'Meetings & Logs',
    titleKo: '일일 업무일지',
    descKo: '작업별 진행 상태와 소요 시간을 자동 합산하는 일일 기록',
    titleEn: 'Daily Work Log',
    descEn: 'Daily status sheet with automatic hours total.',
    highlightsKo: ['진행 상태·소요 시간 자동 합산'],
    highlightsEn: ['Status & auto total hours'],
    buildPayload: (locale) => createDefaultWorkLog(locale),
  },
  {
    id: 'tpl-checklist-launch',
    targetSlug: 'checklist',
    categoryKo: '체크리스트',
    categoryEn: 'Checklists',
    titleKo: '프로젝트 출시 점검표',
    descKo: '품질·모바일·문서·백업 항목을 확인하는 출시 전 체크리스트',
    titleEn: 'Project Launch Checklist',
    descEn: 'Pre-launch QA, responsiveness, docs, and rollback items.',
    highlightsKo: ['카테고리별 그룹·진행률 표시'],
    highlightsEn: ['Grouped categories & progress'],
    buildPayload: (locale) => createDefaultChecklist(locale, 'launch'),
  },
  {
    id: 'tpl-checklist-close',
    targetSlug: 'checklist',
    categoryKo: '체크리스트',
    categoryEn: 'Checklists',
    titleKo: '월말 정산 체크리스트',
    descKo: '견적서·청구서 대조, 미수금 확인, 영수증 취합 체크리스트',
    titleEn: 'Monthly Close Checklist',
    descEn: 'Reconcile quotes, invoices, receipts, and summaries.',
    highlightsKo: ['정산 누락 방지 4항목 기본 제공'],
    highlightsEn: ['4 monthly reconciliation items'],
    buildPayload: (locale) => createDefaultChecklist(locale, 'monthly-close'),
  },
];

export function saveTemplateHandoff(targetSlug: Exclude<DocsToolSlug, 'templates'>, payload: unknown): void {
  try {
    window.sessionStorage.setItem(
      DOCS_TEMPLATE_HANDOFF_KEY,
      JSON.stringify({targetSlug, payload, createdAt: Date.now()})
    );
  } catch {
    // ignore storage errors
  }
}

export function consumeTemplateHandoff<T>(targetSlug: Exclude<DocsToolSlug, 'templates'>): T | null {
  try {
    const raw = window.sessionStorage.getItem(DOCS_TEMPLATE_HANDOFF_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {targetSlug?: string; payload?: T};
    if (parsed.targetSlug !== targetSlug) return null;
    window.sessionStorage.removeItem(DOCS_TEMPLATE_HANDOFF_KEY);
    return parsed.payload ?? null;
  } catch {
    return null;
  }
}

/** Local document persistence (never sends data to any server) */
export function loadSavedDocs(): SavedDocumentRecord[] {
  try {
    const raw = window.localStorage.getItem(DOCS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedDocumentRecord =>
        Boolean(
          item &&
            typeof item === 'object' &&
            typeof (item as SavedDocumentRecord).id === 'string' &&
            typeof (item as SavedDocumentRecord).slug === 'string' &&
            typeof (item as SavedDocumentRecord).title === 'string'
        )
    );
  } catch {
    return [];
  }
}

export function persistSavedDocs(list: SavedDocumentRecord[]): void {
  try {
    window.localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(list.slice(0, MAX_SAVED_DOCS)));
  } catch {
    // ignore quota errors gracefully
  }
}

export function upsertSavedDoc<T>(
  slug: Exclude<DocsToolSlug, 'templates'>,
  docId: string,
  title: string,
  data: T
): SavedDocumentRecord[] {
  const existing = loadSavedDocs().filter((d) => d.id !== docId);
  const next: SavedDocumentRecord[] = [
    {id: docId, slug, title: title.trim() || slug, updatedAt: Date.now(), data},
    ...existing,
  ].slice(0, MAX_SAVED_DOCS);
  persistSavedDocs(next);
  return next;
}

export function deleteSavedDoc(docId: string): SavedDocumentRecord[] {
  const next = loadSavedDocs().filter((d) => d.id !== docId);
  persistSavedDocs(next);
  return next;
}

export const SUPPLIER_PROFILE_STORAGE_KEY = 'infokit_docs_supplier_profile_v1';

/** Additive helper: reuse issuer/supplier info across quotation/invoice/receipt/statement */
export function saveSupplierProfile(party: PartyInfo): boolean {
  try {
    window.localStorage.setItem(SUPPLIER_PROFILE_STORAGE_KEY, JSON.stringify(party));
    return true;
  } catch {
    return false;
  }
}

export function loadSupplierProfile(): PartyInfo | null {
  try {
    const raw = window.localStorage.getItem(SUPPLIER_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PartyInfo>;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      companyName: typeof parsed.companyName === 'string' ? parsed.companyName : '',
      contactName: typeof parsed.contactName === 'string' ? parsed.contactName : '',
      regNo: typeof parsed.regNo === 'string' ? parsed.regNo : '',
      address: typeof parsed.address === 'string' ? parsed.address : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
    };
  } catch {
    return null;
  }
}

/** Safe logo image validation — disallows SVG to avoid embedded script XSS */
export function readAndValidateLogoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const allowed = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowed.includes(file.type)) {
      reject(new Error('PNG, JPG, WebP 이미지 파일만 업로드할 수 있습니다. (SVG 미지원)'));
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      reject(new Error('로고 이미지는 1MB 이하만 업로드할 수 있습니다.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!/^data:image\/(png|jpeg|webp);base64,/.test(result)) {
        reject(new Error('유효한 이미지 데이터 형식이 아닙니다.'));
        return;
      }
      resolve(result);
    };
    reader.onerror = () => reject(new Error('이미지 파일을 읽는 중 오류가 발생했습니다.'));
    reader.readAsDataURL(file);
  });
}

/** Parse CSV/TSV/XLSX into LineItem[] & optional client name (reuses csvExcelTools) */
export interface ImportedSpreadsheetItems {
  items: LineItem[];
  clientName?: string;
  rowCount: number;
  fileName: string;
}

function parseCleanNumber(raw: string, fallback = 0): number {
  const cleaned = raw.replace(/[,₩$€£¥₹\s]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

function findColIdx(headers: string[], candidates: string[]): number {
  const lower = headers.map((h) => h.trim().toLowerCase());
  return lower.findIndex((h) => candidates.some((c) => h.includes(c)));
}

export function mapRowsToDocItems(rows: string[][], fileName: string): ImportedSpreadsheetItems {
  if (rows.length < 2) {
    throw new Error('헤더 행과 1개 이상의 데이터 행이 필요합니다.');
  }
  const headers = rows[0];
  const dataRows = rows.slice(1).filter((r) => r.some((c) => c.trim() !== ''));
  if (dataRows.length === 0) {
    throw new Error('가져올 수 있는 유효한 데이터 행이 없습니다.');
  }

  const nameIdx = findColIdx(headers, ['품목', '상품', '서비스', '내용', '항목', 'item', 'description', 'product', 'service', 'name']);
  const specIdx = findColIdx(headers, ['규격', '단위', '옵션', 'spec', 'unit', 'size']);
  const qtyIdx = findColIdx(headers, ['수량', '개수', 'qty', 'quantity', 'count']);
  const priceIdx = findColIdx(headers, ['단가', '금액', '가격', 'price', 'rate', 'amount', 'cost']);
  const dateIdx = findColIdx(headers, ['날짜', '일자', 'date']);
  const clientIdx = findColIdx(headers, ['거래처', '고객', '상호', '수신자', 'client', 'customer', 'company']);

  const resolvedNameIdx = nameIdx >= 0 ? nameIdx : 0;
  const items: LineItem[] = dataRows.slice(0, 100).map((row) => ({
    id: makeId('imp'),
    name: (row[resolvedNameIdx] ?? '').trim() || 'Item',
    spec: specIdx >= 0 ? (row[specIdx] ?? '').trim() : '',
    qty: qtyIdx >= 0 ? Math.max(0, parseCleanNumber(row[qtyIdx] ?? '1', 1)) : 1,
    unitPrice: priceIdx >= 0 ? Math.max(0, parseCleanNumber(row[priceIdx] ?? '0', 0)) : 0,
    date: dateIdx >= 0 ? (row[dateIdx] ?? '').trim() : undefined,
  }));

  const clientName =
    clientIdx >= 0 ? dataRows.map((r) => (r[clientIdx] ?? '').trim()).find(Boolean) : undefined;

  return {items, clientName, rowCount: items.length, fileName};
}

export async function importItemsFromSpreadsheetFile(file: File): Promise<ImportedSpreadsheetItems> {
  if (file.size > SPREADSHEET_LIMITS.MAX_FILE_BYTES) {
    throw new Error('파일 크기는 15MB 이하만 지원합니다.');
  }
  const lower = file.name.toLowerCase();
  const buffer = await file.arrayBuffer();

  if (lower.endsWith('.xlsx')) {
    if (!verifyXlsxMagicBytes(buffer)) {
      throw new Error('유효한 XLSX(ZIP) 파일 형식이 아닙니다.');
    }
    const parsed = await parseXlsxBuffer(buffer, file.name);
    const rows = parsed.sheets[0]?.rows ?? [];
    return mapRowsToDocItems(rows, file.name);
  }
  if (lower.endsWith('.csv') || lower.endsWith('.tsv')) {
    const delimiter = lower.endsWith('.tsv') ? '\t' : ',';
    const parsed = parseCsvBytesToResult(new Uint8Array(buffer), file.name, delimiter, 'auto');
    const rows = parsed.sheets[0]?.rows ?? [];
    return mapRowsToDocItems(rows, file.name);
  }
  throw new Error('.csv, .tsv, .xlsx 파일만 가져올 수 있습니다.');
}

/** Try reading rows handed off from the Excel/CSV Editor via sessionStorage */
export function loadRowsFromExcelEditorHandoff(): {headers: string[]; rows: string[][]; fileName: string} | null {
  try {
    const raw = window.sessionStorage.getItem(EXCEL_EDITOR_HANDOFF_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {headers?: string[]; rows?: string[][]; fileName?: string};
    if (!Array.isArray(parsed.headers) || !Array.isArray(parsed.rows) || parsed.rows.length === 0) {
      return null;
    }
    return {
      headers: parsed.headers,
      rows: parsed.rows,
      fileName: parsed.fileName || 'Excel Editor Data',
    };
  } catch {
    return null;
  }
}
