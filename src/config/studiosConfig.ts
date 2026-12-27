export type SpecializedStudioId = 'file-studio' | 'photo-studio' | 'file-organizer';

export interface SpecializedStudioEntry {
  id: SpecializedStudioId;
  path: string;
  title: string;
  shortDesc: string;
  menuDesc: string;
  features: string[];
  accentBg: string;
  accentBorder: string;
  accentText: string;
  hoverBorder: string;
  badgeText: string;
  badgeBg: string;
  dotColor: string;
}

/**
 * Extensible registry of Infokit specialized browser-local studios.
 * Shared by the header mega menu, mobile navigation menu, and homepage showcase.
 */
export const SPECIALIZED_STUDIOS: SpecializedStudioEntry[] = [
  {
    id: 'file-studio',
    path: '/platform/file-studio',
    title: 'PDF·문서 작업실',
    shortDesc:
      'PDF 병합, 분할, 페이지 정리, 이미지 변환, 압축 등 문서와 파일을 브라우저에서 안전하게 처리하는 작업실.',
    menuDesc: 'PDF 병합, 분할, 압축, 변환 및 문서 정리',
    features: ['PDF 병합', 'PDF 분할', 'PDF 페이지 정리', '이미지 PDF 변환', 'PDF 압축'],
    accentBg: 'bg-[#EFF6FF]',
    accentBorder: 'border-[#BFDBFE]',
    accentText: 'text-[#2563EB]',
    hoverBorder: 'hover:border-[#3975C6]',
    badgeText: '문서·PDF 8종',
    badgeBg: 'bg-[#DBEAFE] text-[#1D4ED8]',
    dotColor: 'bg-[#3975C6]',
  },
  {
    id: 'photo-studio',
    path: '/platform/photo-studio',
    title: '사진 작업실',
    shortDesc:
      '사진 크기 조절, 용량 압축, 형식 변환, 중복 및 유사 사진 탐색 등을 제공하는 브라우저 기반 사진 전문 작업실.',
    menuDesc: '사진 압축, 크기 조절, 형식 변환 및 사진 정리',
    features: ['사진 크기 조절', '사진 압축', '이미지 변환', '중복 사진 찾기', '유사 사진 찾기'],
    accentBg: 'bg-[#F0FDFA]',
    accentBorder: 'border-[#99F6E4]',
    accentText: 'text-[#0F766E]',
    hoverBorder: 'hover:border-[#0D9488]',
    badgeText: '사진·이미지 7종',
    badgeBg: 'bg-[#CCFBF1] text-[#0F766E]',
    dotColor: 'bg-[#0D9488]',
  },
  {
    id: 'file-organizer',
    path: '/platform/file-studio/organizer',
    title: '통합 파일 정리 작업실',
    shortDesc:
      'PDF·사진·TXT·CSV·XLSX 파일을 자동 분류하고 일괄 이름 변경, SHA-256 중복 검사 후 가상 폴더 ZIP으로 정리하는 작업실.',
    menuDesc: 'PDF·사진·데이터 자동 분류, 중복 검사 및 ZIP 정리',
    features: ['자동 분류', '일괄 이름 변경', 'SHA-256 중복', '가상 폴더 미리보기', 'ZIP 다운로드'],
    accentBg: 'bg-[#EEF2FF]',
    accentBorder: 'border-[#C7D2FE]',
    accentText: 'text-[#4338CA]',
    hoverBorder: 'hover:border-[#4F46E5]',
    badgeText: '통합 정리 워크벤치',
    badgeBg: 'bg-[#E0E7FF] text-[#3730A3]',
    dotColor: 'bg-[#4F46E5]',
  },
];
