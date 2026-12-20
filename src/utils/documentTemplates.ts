import type {
  DocumentTemplateType,
  EmploymentCertFormData,
  LaborContractFormData,
  ResignationFormData,
} from '../types/stage3DocWork';

export const DOCUMENT_LEGAL_DISCLAIMER =
  '본 양식은 일반 참고용으로 작성되었으며 법적 자문이나 공적 효력을 보증하지 않습니다. 실제 제출·계약 전에는 회사 규정, 고용노동부 최신 표준서식 및 전문가 검토를 확인해 주세요.';

export const DOCUMENT_SEAL_DISCLAIMER =
  '회사의 공식 직인이나 도장은 보안·위변조 방지를 위해 자동 생성하지 않습니다. 출력 후 회사의 공식 날인 또는 전자서명을 받아 사용하세요.';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultResignationData(): ResignationFormData {
  return {
    employeeName: '',
    departmentAndTitle: '',
    joinDate: '',
    resignationDate: '',
    reason: '개인 사정(일신상의 사유)으로 인하여 퇴직하고자 합니다.',
    writtenDate: getTodayIso(),
    recipientCompany: '',
  };
}

export function getDefaultEmploymentCertData(): EmploymentCertFormData {
  return {
    companyName: '',
    companyAddress: '',
    representativeName: '',
    employeeName: '',
    birthDate: '',
    departmentAndTitle: '',
    joinDate: '',
    purpose: '금융기관 제출용',
    issuedDate: getTodayIso(),
  };
}

export function getDefaultLaborContractData(): LaborContractFormData {
  return {
    employerName: '',
    employeeName: '',
    workplace: '',
    jobDescription: '',
    contractStartDate: getTodayIso(),
    contractEndDate: '',
    isIndefinite: true,
    workStartTime: '09:00',
    workEndTime: '18:00',
    breakTime: '12:00 ~ 13:00 (60분)',
    workDays: '매주 월요일 ~ 금요일 (주 5일)',
    weeklyHoliday: '매주 일요일',
    payType: '월급',
    payAmount: '',
    payDay: '매월 25일',
    paymentMethod: '근로자 명의 예금통장에 입금',
    annualLeaveNote: '근로기준법에서 정하는 바에 따라 부여함',
    socialInsuranceNote: '국민연금, 건강보험, 고용보험, 산재보험 가입 (해당 기준 적용)',
    writtenDate: getTodayIso(),
  };
}

export function formatKoreanDateLabel(isoDate: string): string {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoDate || '____년 __월 __일';
  return `${m[1]}년 ${Number(m[2])}월 ${Number(m[3])}일`;
}

export function getMissingRequiredFields(
  template: DocumentTemplateType,
  resignation: ResignationFormData,
  employmentCert: EmploymentCertFormData,
  laborContract: LaborContractFormData
): string[] {
  const missing: string[] = [];
  if (template === 'resignation') {
    if (!resignation.employeeName.trim()) missing.push('작성자 성명');
    if (!resignation.resignationDate.trim()) missing.push('퇴직 희망일');
    if (!resignation.writtenDate.trim()) missing.push('작성일');
  } else if (template === 'employment_cert') {
    if (!employmentCert.companyName.trim()) missing.push('회사명');
    if (!employmentCert.employeeName.trim()) missing.push('근로자 성명');
    if (!employmentCert.joinDate.trim()) missing.push('입사일');
    if (!employmentCert.purpose.trim()) missing.push('제출 용도');
  } else {
    if (!laborContract.employerName.trim()) missing.push('사업주(회사명)');
    if (!laborContract.employeeName.trim()) missing.push('근로자 성명');
    if (!laborContract.workplace.trim()) missing.push('근무 장소');
    if (!laborContract.jobDescription.trim()) missing.push('업무 내용');
    if (!laborContract.payAmount.trim()) missing.push('임금 금액');
  }
  return missing;
}

export function buildDocumentPlainText(
  template: DocumentTemplateType,
  resignation: ResignationFormData,
  employmentCert: EmploymentCertFormData,
  laborContract: LaborContractFormData
): string {
  if (template === 'resignation') {
    return [
      '[사 직 서]',
      `성명: ${resignation.employeeName || '(미입력)'}`,
      `소속/직위: ${resignation.departmentAndTitle || '(미입력)'}`,
      `입사일: ${formatKoreanDateLabel(resignation.joinDate)}`,
      `퇴직 희망일: ${formatKoreanDateLabel(resignation.resignationDate)}`,
      `사직 사유: ${resignation.reason || '(미입력)'}`,
      `작성일: ${formatKoreanDateLabel(resignation.writtenDate)}`,
      `제출처: ${resignation.recipientCompany || '대표이사 귀하'}`,
      `※ ${DOCUMENT_LEGAL_DISCLAIMER}`,
    ].join('\n');
  }
  if (template === 'employment_cert') {
    return [
      '[재 직 증 명 서]',
      `회사명: ${employmentCert.companyName || '(미입력)'}`,
      `사업장 주소: ${employmentCert.companyAddress || '(미입력)'}`,
      `성명: ${employmentCert.employeeName || '(미입력)'}`,
      `생년월일: ${formatKoreanDateLabel(employmentCert.birthDate)}`,
      `소속/직위: ${employmentCert.departmentAndTitle || '(미입력)'}`,
      `입사일: ${formatKoreanDateLabel(employmentCert.joinDate)}`,
      `용도: ${employmentCert.purpose || '(미입력)'}`,
      `발급일: ${formatKoreanDateLabel(employmentCert.issuedDate)}`,
      `날인란: [회사 공식 직인 별도 날인 필요]`,
      `※ ${DOCUMENT_SEAL_DISCLAIMER}`,
    ].join('\n');
  }
  return [
    '[표준 근로계약서 참고 양식]',
    `사업주(갑): ${laborContract.employerName || '(미입력)'}`,
    `근로자(을): ${laborContract.employeeName || '(미입력)'}`,
    `계약기간: ${formatKoreanDateLabel(laborContract.contractStartDate)} ~ ${
      laborContract.isIndefinite
        ? '기간의 정함 없음'
        : formatKoreanDateLabel(laborContract.contractEndDate)
    }`,
    `근무장소: ${laborContract.workplace || '(미입력)'}`,
    `업무내용: ${laborContract.jobDescription || '(미입력)'}`,
    `근로시간: ${laborContract.workStartTime} ~ ${laborContract.workEndTime} (휴게: ${laborContract.breakTime})`,
    `근무일/주휴일: ${laborContract.workDays} / ${laborContract.weeklyHoliday}`,
    `임금: ${laborContract.payType} ${laborContract.payAmount || '(미입력)'} (지급일: ${laborContract.payDay})`,
    `작성일: ${formatKoreanDateLabel(laborContract.writtenDate)}`,
    `※ ${DOCUMENT_LEGAL_DISCLAIMER}`,
  ].join('\n');
}
