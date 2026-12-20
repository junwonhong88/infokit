import {useMemo, useState} from 'react';
import {AlertCircle, FileText, Printer, RotateCcw} from 'lucide-react';
import type {
  DocumentTemplateType,
  EmploymentCertFormData,
  LaborContractFormData,
  ResignationFormData,
} from '../types/stage3DocWork';
import {
  buildDocumentPlainText,
  DOCUMENT_LEGAL_DISCLAIMER,
  DOCUMENT_SEAL_DISCLAIMER,
  formatKoreanDateLabel,
  getDefaultEmploymentCertData,
  getDefaultLaborContractData,
  getDefaultResignationData,
  getMissingRequiredFields,
} from '../utils/documentTemplates';
import {DevToolShareActions} from './DevToolShareActions';

const TEMPLATE_TABS: Array<{id: DocumentTemplateType; label: string; subtitle: string}> = [
  {id: 'resignation', label: '사직서', subtitle: '퇴직 의사 표시 표준 양식'},
  {id: 'employment_cert', label: '재직증명서', subtitle: '금융·관공서 제출 참고 양식'},
  {id: 'labor_contract', label: '근로계약서', subtitle: '근로기준법 제17조 참고 양식'},
];

export function DocumentGeneratorTool() {
  const [template, setTemplate] = useState<DocumentTemplateType>('resignation');
  const [resignation, setResignation] = useState<ResignationFormData>(getDefaultResignationData);
  const [employmentCert, setEmploymentCert] = useState<EmploymentCertFormData>(
    getDefaultEmploymentCertData
  );
  const [laborContract, setLaborContract] = useState<LaborContractFormData>(
    getDefaultLaborContractData
  );

  const missingFields = useMemo(
    () => getMissingRequiredFields(template, resignation, employmentCert, laborContract),
    [template, resignation, employmentCert, laborContract]
  );

  const plainTextCopy = useMemo(
    () => buildDocumentPlainText(template, resignation, employmentCert, laborContract),
    [template, resignation, employmentCert, laborContract]
  );

  const sharePayload = useMemo(() => {
    const activeTab = TEMPLATE_TABS.find((t) => t.id === template);
    return {
      toolTitle: '문서 작성기',
      pathname: '/document-generator',
      primaryLabel: '작성 중인 서식',
      primaryValue: activeTab?.label ?? '서식',
      summaryLines: ['브라우저 실시간 미리보기 및 인쇄 · PDF 저장 지원 (참고용 양식)'],
    };
  }, [template]);

  const handleResetCurrent = () => {
    if (template === 'resignation') {
      setResignation(getDefaultResignationData());
    } else if (template === 'employment_cert') {
      setEmploymentCert(getDefaultEmploymentCertData());
    } else {
      setLaborContract(getDefaultLaborContractData());
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* 입력 영역 (인쇄 시 숨김) */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8 print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#273444]">서식 선택 및 항목 입력</h2>
            <p className="mt-1 text-sm text-[#718096]">
              원하는 문서 양식을 고르고 항목을 입력하면 아래 인쇄용 미리보기 시트에 실시간으로 반영됩니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetCurrent}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#273444] hover:bg-[#F4F6F8]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>초기화</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#263B53] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1D2E42]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>인쇄 · PDF 저장</span>
            </button>
          </div>
        </div>

        {/* 템플릿 선택 탭 */}
        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {TEMPLATE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTemplate(tab.id)}
              className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                template === tab.id
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#E2E8F0] bg-[#F4F6F8] text-[#273444] hover:bg-[#E8EFF5]'
              }`}
            >
              <p className="text-sm font-bold">{tab.label}</p>
              <p
                className={`mt-0.5 text-xs ${
                  template === tab.id ? 'text-slate-200' : 'text-[#718096]'
                }`}
              >
                {tab.subtitle}
              </p>
            </button>
          ))}
        </div>

        {/* 법적·직인 고지 */}
        <div className="mt-4 space-y-2">
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-950">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{DOCUMENT_LEGAL_DISCLAIMER}</span>
          </div>
          {template === 'employment_cert' && (
            <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-[#273444]">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
              <span>{DOCUMENT_SEAL_DISCLAIMER}</span>
            </div>
          )}
        </div>

        {/* 1. 사직서 입력 폼 */}
        {template === 'resignation' && (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="res-name" className="block text-xs font-semibold text-[#273444]">
                성명 *
              </label>
              <input
                id="res-name"
                type="text"
                value={resignation.employeeName}
                onChange={(e) =>
                  setResignation((prev) => ({...prev, employeeName: e.target.value}))
                }
                placeholder="예: 홍길동"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="res-dept" className="block text-xs font-semibold text-[#273444]">
                소속 부서 · 직위
              </label>
              <input
                id="res-dept"
                type="text"
                value={resignation.departmentAndTitle}
                onChange={(e) =>
                  setResignation((prev) => ({...prev, departmentAndTitle: e.target.value}))
                }
                placeholder="예: 경영지원팀 / 대리"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="res-join" className="block text-xs font-semibold text-[#273444]">
                입사일
              </label>
              <input
                id="res-join"
                type="date"
                value={resignation.joinDate}
                onChange={(e) =>
                  setResignation((prev) => ({...prev, joinDate: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="res-quit" className="block text-xs font-semibold text-[#273444]">
                퇴직 희망일 *
              </label>
              <input
                id="res-quit"
                type="date"
                value={resignation.resignationDate}
                onChange={(e) =>
                  setResignation((prev) => ({...prev, resignationDate: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="res-company" className="block text-xs font-semibold text-[#273444]">
                제출처 (회사명 · 대표자)
              </label>
              <input
                id="res-company"
                type="text"
                value={resignation.recipientCompany}
                onChange={(e) =>
                  setResignation((prev) => ({...prev, recipientCompany: e.target.value}))
                }
                placeholder="예: 주식회사 인포킷 대표이사 귀하"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="res-written" className="block text-xs font-semibold text-[#273444]">
                작성일 *
              </label>
              <input
                id="res-written"
                type="date"
                value={resignation.writtenDate}
                onChange={(e) =>
                  setResignation((prev) => ({...prev, writtenDate: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="res-reason" className="block text-xs font-semibold text-[#273444]">
                사직 사유
              </label>
              <textarea
                id="res-reason"
                rows={3}
                value={resignation.reason}
                onChange={(e) =>
                  setResignation((prev) => ({...prev, reason: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
          </div>
        )}

        {/* 2. 재직증명서 입력 폼 */}
        {template === 'employment_cert' && (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="emp-company" className="block text-xs font-semibold text-[#273444]">
                회사명 (사업장명) *
              </label>
              <input
                id="emp-company"
                type="text"
                value={employmentCert.companyName}
                onChange={(e) =>
                  setEmploymentCert((prev) => ({...prev, companyName: e.target.value}))
                }
                placeholder="예: 주식회사 인포킷"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="emp-rep" className="block text-xs font-semibold text-[#273444]">
                대표자 성명
              </label>
              <input
                id="emp-rep"
                type="text"
                value={employmentCert.representativeName}
                onChange={(e) =>
                  setEmploymentCert((prev) => ({...prev, representativeName: e.target.value}))
                }
                placeholder="예: 김대표"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="emp-addr" className="block text-xs font-semibold text-[#273444]">
                사업장 주소
              </label>
              <input
                id="emp-addr"
                type="text"
                value={employmentCert.companyAddress}
                onChange={(e) =>
                  setEmploymentCert((prev) => ({...prev, companyAddress: e.target.value}))
                }
                placeholder="예: 서울특별시 강남구 테헤란로 000"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="emp-name" className="block text-xs font-semibold text-[#273444]">
                성명 *
              </label>
              <input
                id="emp-name"
                type="text"
                value={employmentCert.employeeName}
                onChange={(e) =>
                  setEmploymentCert((prev) => ({...prev, employeeName: e.target.value}))
                }
                placeholder="예: 홍길동"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="emp-birth" className="block text-xs font-semibold text-[#273444]">
                생년월일
              </label>
              <input
                id="emp-birth"
                type="date"
                value={employmentCert.birthDate}
                onChange={(e) =>
                  setEmploymentCert((prev) => ({...prev, birthDate: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="emp-dept" className="block text-xs font-semibold text-[#273444]">
                소속 부서 · 직위
              </label>
              <input
                id="emp-dept"
                type="text"
                value={employmentCert.departmentAndTitle}
                onChange={(e) =>
                  setEmploymentCert((prev) => ({...prev, departmentAndTitle: e.target.value}))
                }
                placeholder="예: 개발팀 / 선임매니저"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="emp-join" className="block text-xs font-semibold text-[#273444]">
                입사일 *
              </label>
              <input
                id="emp-join"
                type="date"
                value={employmentCert.joinDate}
                onChange={(e) =>
                  setEmploymentCert((prev) => ({...prev, joinDate: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="emp-purpose" className="block text-xs font-semibold text-[#273444]">
                제출 용도 *
              </label>
              <input
                id="emp-purpose"
                type="text"
                value={employmentCert.purpose}
                onChange={(e) =>
                  setEmploymentCert((prev) => ({...prev, purpose: e.target.value}))
                }
                placeholder="예: 금융기관 제출용"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="emp-issued" className="block text-xs font-semibold text-[#273444]">
                발급일
              </label>
              <input
                id="emp-issued"
                type="date"
                value={employmentCert.issuedDate}
                onChange={(e) =>
                  setEmploymentCert((prev) => ({...prev, issuedDate: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
          </div>
        )}

        {/* 3. 표준 근로계약서 참고 양식 입력 폼 */}
        {template === 'labor_contract' && (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lab-employer" className="block text-xs font-semibold text-[#273444]">
                사용자 (회사명/대표자) *
              </label>
              <input
                id="lab-employer"
                type="text"
                value={laborContract.employerName}
                onChange={(e) =>
                  setLaborContract((prev) => ({...prev, employerName: e.target.value}))
                }
                placeholder="예: 주식회사 인포킷 (대표 김OO)"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="lab-employee" className="block text-xs font-semibold text-[#273444]">
                근로자 성명 *
              </label>
              <input
                id="lab-employee"
                type="text"
                value={laborContract.employeeName}
                onChange={(e) =>
                  setLaborContract((prev) => ({...prev, employeeName: e.target.value}))
                }
                placeholder="예: 홍길동"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="lab-place" className="block text-xs font-semibold text-[#273444]">
                근무 장소 *
              </label>
              <input
                id="lab-place"
                type="text"
                value={laborContract.workplace}
                onChange={(e) =>
                  setLaborContract((prev) => ({...prev, workplace: e.target.value}))
                }
                placeholder="예: 회사 지정 본사 사무실"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="lab-job" className="block text-xs font-semibold text-[#273444]">
                업무 내용 *
              </label>
              <input
                id="lab-job"
                type="text"
                value={laborContract.jobDescription}
                onChange={(e) =>
                  setLaborContract((prev) => ({...prev, jobDescription: e.target.value}))
                }
                placeholder="예: 서비스 운영 및 행정 지원"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="lab-start" className="block text-xs font-semibold text-[#273444]">
                근로계약 시작일
              </label>
              <input
                id="lab-start"
                type="date"
                value={laborContract.contractStartDate}
                onChange={(e) =>
                  setLaborContract((prev) => ({...prev, contractStartDate: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="lab-end" className="block text-xs font-semibold text-[#273444]">
                  계약 종료일
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#273444]">
                  <input
                    type="checkbox"
                    checked={laborContract.isIndefinite}
                    onChange={(e) =>
                      setLaborContract((prev) => ({...prev, isIndefinite: e.target.checked}))
                    }
                    className="h-3.5 w-3.5 rounded"
                  />
                  <span>기간의 정함 없음 (정규직)</span>
                </label>
              </div>
              <input
                id="lab-end"
                type="date"
                disabled={laborContract.isIndefinite}
                value={laborContract.contractEndDate}
                onChange={(e) =>
                  setLaborContract((prev) => ({...prev, contractEndDate: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444] disabled:bg-[#F4F6F8] disabled:text-[#718096]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#273444]">
                소정근로시간 (시작 ~ 종료)
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="time"
                  value={laborContract.workStartTime}
                  onChange={(e) =>
                    setLaborContract((prev) => ({...prev, workStartTime: e.target.value}))
                  }
                  className="w-full rounded-xl border border-[#CBD5E1] px-3 py-2 text-sm text-[#273444]"
                />
                <span className="text-xs text-[#718096]">~</span>
                <input
                  type="time"
                  value={laborContract.workEndTime}
                  onChange={(e) =>
                    setLaborContract((prev) => ({...prev, workEndTime: e.target.value}))
                  }
                  className="w-full rounded-xl border border-[#CBD5E1] px-3 py-2 text-sm text-[#273444]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="lab-break" className="block text-xs font-semibold text-[#273444]">
                휴게시간
              </label>
              <input
                id="lab-break"
                type="text"
                value={laborContract.breakTime}
                onChange={(e) =>
                  setLaborContract((prev) => ({...prev, breakTime: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="lab-days" className="block text-xs font-semibold text-[#273444]">
                근무일 및 주휴일
              </label>
              <input
                id="lab-days"
                type="text"
                value={laborContract.workDays}
                onChange={(e) =>
                  setLaborContract((prev) => ({...prev, workDays: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="lab-holiday" className="block text-xs font-semibold text-[#273444]">
                주휴일
              </label>
              <input
                id="lab-holiday"
                type="text"
                value={laborContract.weeklyHoliday}
                onChange={(e) =>
                  setLaborContract((prev) => ({...prev, weeklyHoliday: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div>
              <label htmlFor="lab-pay" className="block text-xs font-semibold text-[#273444]">
                임금 (형태 및 금액) *
              </label>
              <div className="mt-1.5 flex gap-2">
                <select
                  value={laborContract.payType}
                  onChange={(e) =>
                    setLaborContract((prev) => ({
                      ...prev,
                      payType: e.target.value as LaborContractFormData['payType'],
                    }))
                  }
                  className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-semibold text-[#273444]"
                >
                  <option value="월급">월급</option>
                  <option value="시급">시급</option>
                  <option value="연봉">연봉</option>
                </select>
                <input
                  id="lab-pay"
                  type="text"
                  value={laborContract.payAmount}
                  onChange={(e) =>
                    setLaborContract((prev) => ({...prev, payAmount: e.target.value}))
                  }
                  placeholder="예: 3,200,000원"
                  className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2 text-sm text-[#273444]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="lab-payday" className="block text-xs font-semibold text-[#273444]">
                임금 지급일 · 지급방법
              </label>
              <input
                id="lab-payday"
                type="text"
                value={laborContract.payDay}
                onChange={(e) =>
                  setLaborContract((prev) => ({...prev, payDay: e.target.value}))
                }
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="lab-written" className="block text-xs font-semibold text-[#273444]">
                계약 체결(작성)일
              </label>
              <input
                id="lab-written"
                type="date"
                value={laborContract.writtenDate}
                onChange={(e) =>
                  setLaborContract((prev) => ({...prev, writtenDate: e.target.value}))
                }
                className="mt-1.5 w-full max-w-xs rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#273444]"
              />
            </div>
          </div>
        )}

        {missingFields.length > 0 && (
          <p className="mt-4 text-xs text-[#718096]">
            미입력 권장 항목: <strong className="text-[#263B53]">{missingFields.join(', ')}</strong>
            {' '}(실시간 미리보기에는 공란 또는 안내 문구로 표시됩니다)
          </p>
        )}
      </section>

      {/* 인쇄용 문서 미리보기 영역 */}
      <section className="rounded-2xl border border-[#CBD5E1]/90 bg-[#E8EFF5]/55 p-5 shadow-[0_2px_14px_-4px_rgba(38,59,83,0.06)] sm:p-8 print:border-0 print:bg-white print:p-0 print:shadow-none">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <h3 className="text-base font-bold text-[#273444]">인쇄 · PDF 저장 실시간 미리보기</h3>
          <div className="flex flex-wrap items-center gap-2">
            <DevToolShareActions
              payload={sharePayload}
              copyText={plainTextCopy}
              copyButtonLabel="문서 텍스트 복사"
            />
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#263B53] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D2E42]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>인쇄 · PDF로 저장</span>
            </button>
          </div>
        </div>

        {/* A4 종이 카드 */}
        <div className="mx-auto max-w-[794px] rounded-xl border border-[#CBD5E1] bg-white p-8 text-[#1A202C] shadow-sm sm:p-12 print:max-w-none print:border-0 print:p-4 print:shadow-none">
          {template === 'resignation' && (
            <div className="space-y-8">
              <h4 className="text-center text-2xl font-bold tracking-[0.5em] text-[#1A202C]">
                사직서
              </h4>

              <table className="w-full border-collapse border border-slate-400 text-sm">
                <tbody>
                  <tr>
                    <th className="w-32 border border-slate-400 bg-slate-50 px-4 py-3 text-left font-semibold">
                      성 명
                    </th>
                    <td className="border border-slate-400 px-4 py-3">
                      {resignation.employeeName || ' '}
                    </td>
                    <th className="w-32 border border-slate-400 bg-slate-50 px-4 py-3 text-left font-semibold">
                      소속 / 직위
                    </th>
                    <td className="border border-slate-400 px-4 py-3">
                      {resignation.departmentAndTitle || ' '}
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-50 px-4 py-3 text-left font-semibold">
                      입 사 일
                    </th>
                    <td className="border border-slate-400 px-4 py-3">
                      {formatKoreanDateLabel(resignation.joinDate)}
                    </td>
                    <th className="border border-slate-400 bg-slate-50 px-4 py-3 text-left font-semibold">
                      퇴직 희망일
                    </th>
                    <td className="border border-slate-400 px-4 py-3 font-semibold">
                      {formatKoreanDateLabel(resignation.resignationDate)}
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-50 px-4 py-4 text-left font-semibold align-top">
                      사직 사유
                    </th>
                    <td colSpan={3} className="min-h-[120px] border border-slate-400 px-4 py-4 leading-relaxed whitespace-pre-wrap">
                      {resignation.reason || ' '}
                    </td>
                  </tr>
                </tbody>
              </table>

              <p className="py-6 text-center text-sm leading-relaxed">
                상기 본인은 위와 같은 사유로{' '}
                <strong>{formatKoreanDateLabel(resignation.resignationDate)}</strong>부로
                사직하고자 하오니 수리하여 주시기 바랍니다.
              </p>

              <div className="space-y-6 pt-4 text-right text-sm">
                <p>{formatKoreanDateLabel(resignation.writtenDate)}</p>
                <p>
                  신청인 성명 : <strong className="mx-2">{resignation.employeeName || '____________'}</strong> (서명 또는 인)
                </p>
              </div>

              <p className="pt-8 text-base font-bold">
                {resignation.recipientCompany || '________________ 대표이사 귀하'}
              </p>
            </div>
          )}

          {template === 'employment_cert' && (
            <div className="space-y-7">
              <h4 className="text-center text-2xl font-bold tracking-[0.35em] text-[#1A202C]">
                재직증명서
              </h4>

              <table className="w-full border-collapse border border-slate-400 text-sm">
                <tbody>
                  <tr>
                    <th className="w-32 border border-slate-400 bg-slate-50 px-4 py-2.5 text-left font-semibold">
                      성 명
                    </th>
                    <td className="border border-slate-400 px-4 py-2.5 font-semibold">
                      {employmentCert.employeeName || ' '}
                    </td>
                    <th className="w-32 border border-slate-400 bg-slate-50 px-4 py-2.5 text-left font-semibold">
                      생년월일
                    </th>
                    <td className="border border-slate-400 px-4 py-2.5">
                      {formatKoreanDateLabel(employmentCert.birthDate)}
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-50 px-4 py-2.5 text-left font-semibold">
                      소속 / 직위
                    </th>
                    <td className="border border-slate-400 px-4 py-2.5">
                      {employmentCert.departmentAndTitle || ' '}
                    </td>
                    <th className="border border-slate-400 bg-slate-50 px-4 py-2.5 text-left font-semibold">
                      입 사 일
                    </th>
                    <td className="border border-slate-400 px-4 py-2.5">
                      {formatKoreanDateLabel(employmentCert.joinDate)}
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-50 px-4 py-2.5 text-left font-semibold">
                      재직 기간
                    </th>
                    <td colSpan={3} className="border border-slate-400 px-4 py-2.5">
                      {formatKoreanDateLabel(employmentCert.joinDate)} ~ 현재 재직 중
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-slate-400 bg-slate-50 px-4 py-2.5 text-left font-semibold">
                      제출 용도
                    </th>
                    <td colSpan={3} className="border border-slate-400 px-4 py-2.5">
                      {employmentCert.purpose || ' '}
                    </td>
                  </tr>
                </tbody>
              </table>

              <p className="py-5 text-center text-sm leading-relaxed">
                위 사람은 현재 당사에 재직하고 있음을 증명합니다.
              </p>

              <div className="space-y-4 border-t border-slate-300 pt-6 text-sm">
                <p className="text-center">{formatKoreanDateLabel(employmentCert.issuedDate)}</p>
                <div className="mx-auto max-w-md space-y-2 pt-3">
                  <p>
                    <span className="font-semibold">회 사 명 :</span>{' '}
                    {employmentCert.companyName || '________________________'}
                  </p>
                  <p>
                    <span className="font-semibold">사업장 주소 :</span>{' '}
                    {employmentCert.companyAddress || '________________________'}
                  </p>
                  <div className="flex items-center justify-between pt-2">
                    <p>
                      <span className="font-semibold">대 표 자 :</span>{' '}
                      {employmentCert.representativeName || '____________'}
                    </p>
                    <span className="rounded border border-dashed border-slate-400 px-3 py-1.5 text-xs text-slate-600">
                      (회사 공식 직인 날인란)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {template === 'labor_contract' && (
            <div className="space-y-5 text-sm leading-relaxed">
              <h4 className="text-center text-xl font-bold tracking-[0.2em] text-[#1A202C]">
                표준 근로계약서 (참고 양식)
              </h4>
              <p className="text-xs text-slate-600 text-center">
                사업주(이하 &ldquo;갑&rdquo;) <strong>{laborContract.employerName || '________'}</strong>와
                근로자(이하 &ldquo;을&rdquo;) <strong>{laborContract.employeeName || '________'}</strong>은
                다음과 같이 근로계약을 체결한다.
              </p>

              <ol className="space-y-3 border-t border-b border-slate-300 py-5">
                <li>
                  <strong>1. 근로계약기간 :</strong>{' '}
                  {formatKoreanDateLabel(laborContract.contractStartDate)}부터{' '}
                  {laborContract.isIndefinite
                    ? '기간의 정함 없음'
                    : `${formatKoreanDateLabel(laborContract.contractEndDate)}까지`}
                </li>
                <li>
                  <strong>2. 근 무 장 소 :</strong> {laborContract.workplace || '________________'}
                </li>
                <li>
                  <strong>3. 업 무 내 용 :</strong> {laborContract.jobDescription || '________________'}
                </li>
                <li>
                  <strong>4. 소정근로시간 :</strong> {laborContract.workStartTime} ~{' '}
                  {laborContract.workEndTime} (휴게시간 : {laborContract.breakTime})
                </li>
                <li>
                  <strong>5. 근무일 / 주휴일 :</strong> {laborContract.workDays} / 주휴일:{' '}
                  {laborContract.weeklyHoliday}
                </li>
                <li>
                  <strong>6. 임 금 :</strong> {laborContract.payType}{' '}
                  {laborContract.payAmount || '________원'} · 지급일: {laborContract.payDay} · 지급방법:{' '}
                  {laborContract.paymentMethod}
                </li>
                <li>
                  <strong>7. 연차유급휴가 :</strong> {laborContract.annualLeaveNote}
                </li>
                <li>
                  <strong>8. 사회보험 적용 :</strong> {laborContract.socialInsuranceNote}
                </li>
                <li>
                  <strong>9. 기 타 :</strong> 이 계약에 정함이 없는 사항은 근로기준법 등 노동관계법령에 의한다.
                </li>
              </ol>

              <p className="text-center pt-2">{formatKoreanDateLabel(laborContract.writtenDate)}</p>

              <div className="grid grid-cols-1 gap-6 pt-4 sm:grid-cols-2">
                <div className="space-y-1.5 rounded border border-slate-300 p-4">
                  <p className="font-bold">사업주 (갑)</p>
                  <p>상호·대표자 : {laborContract.employerName || '________________'}</p>
                  <p className="pt-2 text-xs text-slate-600">서명 또는 날인 : (인)</p>
                </div>
                <div className="space-y-1.5 rounded border border-slate-300 p-4">
                  <p className="font-bold">근로자 (을)</p>
                  <p>성 명 : {laborContract.employeeName || '________________'}</p>
                  <p className="pt-2 text-xs text-slate-600">서명 또는 날인 : (인)</p>
                </div>
              </div>
            </div>
          )}

          <p className="mt-8 border-t border-slate-200 pt-3 text-[11px] leading-relaxed text-slate-500">
            ※ 안내: {DOCUMENT_LEGAL_DISCLAIMER}
          </p>
        </div>
      </section>
    </div>
  );
}
