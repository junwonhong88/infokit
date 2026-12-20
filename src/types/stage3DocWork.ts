/* 11~15. Stage 3 문서·업무 도구 타입 */

export interface PdfInspectionInfo {
  id: string;
  fileName: string;
  byteSize: number;
  pageCount: number;
}

export type PdfSplitMode = 'range' | 'all-pages';

export interface SplitPdfPart {
  index: number;
  fileName: string;
  label: string;
  pageCount: number;
  bytes: Uint8Array;
}

export type ImagePdfPageSize = 'a4' | 'original';
export type ImagePdfOrientation = 'portrait' | 'landscape';
export type ImagePdfMargin = 'none' | 'normal';

export interface ImagePdfOptions {
  pageSize: ImagePdfPageSize;
  orientation: ImagePdfOrientation;
  margin: ImagePdfMargin;
}

export interface ImageFileItem {
  id: string;
  fileName: string;
  mimeType: string;
  byteSize: number;
  bytes: Uint8Array;
  previewUrl: string;
}

export type DocumentTemplateType = 'resignation' | 'employment_cert' | 'labor_contract';

export interface ResignationFormData {
  employeeName: string;
  departmentAndTitle: string;
  joinDate: string;
  resignationDate: string;
  reason: string;
  writtenDate: string;
  recipientCompany: string;
}

export interface EmploymentCertFormData {
  companyName: string;
  companyAddress: string;
  representativeName: string;
  employeeName: string;
  birthDate: string;
  departmentAndTitle: string;
  joinDate: string;
  purpose: string;
  issuedDate: string;
}

export interface LaborContractFormData {
  employerName: string;
  employeeName: string;
  workplace: string;
  jobDescription: string;
  contractStartDate: string;
  contractEndDate: string;
  isIndefinite: boolean;
  workStartTime: string;
  workEndTime: string;
  breakTime: string;
  workDays: string;
  weeklyHoliday: string;
  payType: '월급' | '시급' | '연봉';
  payAmount: string;
  payDay: string;
  paymentMethod: string;
  annualLeaveNote: string;
  socialInsuranceNote: string;
  writtenDate: string;
}

export type CsvDelimiterOption = ',' | ';' | '\t' | '|';
export type CsvEncodingOption = 'auto' | 'utf-8' | 'euc-kr';

export interface ParsedSpreadsheetSheet {
  name: string;
  rows: string[][];
}

export interface ParsedSpreadsheetResult {
  sourceType: 'csv' | 'xlsx';
  fileName: string;
  byteSize: number;
  detectedEncoding: string;
  sheets: ParsedSpreadsheetSheet[];
}
