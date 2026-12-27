export type SpecializedStudioId = 'file-studio' | 'photo-studio';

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
    badgeText: '문서·PDF 7종',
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
];
