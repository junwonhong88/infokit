import {useEffect, useState} from 'react';
import {
  ArrowRight,
  ChevronRight,
  FileImage,
  FileText,
  FolderArchive,
  FolderCog,
  Globe,
  Layers,
  LayoutGrid,
  Minimize2,
  Scissors,
  ShieldCheck,
} from 'lucide-react';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {
  ORGANIZER_SUPPORTED_LOCALES,
  getOrganizerI18n,
} from '../../config/fileOrganizerI18n';
import {
  FILE_STUDIO_EXAMPLES,
  FILE_STUDIO_HUB_META,
  FILE_STUDIO_TOOLS,
  getFileStudioToolBySlug,
  type FileStudioSlug,
} from '../../config/fileStudioMeta';
import {toTrailingSlashPath} from '../../config/routes';
import {loadSavedLocalePreference} from '../../utils/geoDetection';
import {ORGANIZER_LIMITS, formatByteSize} from '../../utils/fileOrganizerEngine';
import {StudioPrivacyNotice} from './FileStudioCommon';
import {PdfMergeTool, PdfSplitTool} from './PdfMergeSplitTools';
import {PdfOrganizerTool} from './PdfOrganizerTool';
import {FileRenamerTool} from './FileRenamerTool';
import {
  ImageToPdfTool,
  PdfCompressTool,
  PdfToImageTool,
} from './PdfImageCompressTools';
import {UnifiedFileOrganizerTool} from './UnifiedFileOrganizerTool';

const TOOL_ICONS: Record<FileStudioSlug, typeof FileText> = {
  'pdf-merge': Layers,
  'pdf-split': Scissors,
  'pdf-organizer': LayoutGrid,
  'file-renamer': FolderCog,
  'image-to-pdf': FileImage,
  'pdf-to-image': FileText,
  'pdf-compress': Minimize2,
  organizer: FolderArchive,
};

interface FileStudioPageProps {
  slug?: FileStudioSlug;
  onNavigate: (path: string) => void;
}

export function FileStudioPage({slug, onNavigate}: FileStudioPageProps) {
  // Default to 'ko-KR' during SSR (preserves KOREAN_FIRST_MODE = true).
  // On client, adapt organizer UI to explicit ?lang= or saved locale preference.
  const [organizerLocale, setOrganizerLocale] = useState<GlobalLocaleCode>('ko-KR');

  useEffect(() => {
    if (slug !== 'organizer') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const qLang = params.get('lang') as GlobalLocaleCode | null;
      if (qLang && ORGANIZER_SUPPORTED_LOCALES.includes(qLang)) {
        setOrganizerLocale(qLang);
        return;
      }
    } catch {
      // ignore query errors
    }
    const saved = loadSavedLocalePreference();
    if (saved && ORGANIZER_SUPPORTED_LOCALES.includes(saved)) {
      setOrganizerLocale(saved);
    }
  }, [slug]);

  if (!slug) {
    return <FileStudioHubView onNavigate={onNavigate} />;
  }

  const meta = getFileStudioToolBySlug(slug);
  if (!meta) return null;

  const isOrganizer = slug === 'organizer';
  const orgPack = isOrganizer ? getOrganizerI18n(organizerLocale) : null;

  const relatedTools = meta.related
    .map((relSlug) => getFileStudioToolBySlug(relSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="space-y-7">
      <nav
        aria-label="현재 위치"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]"
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="hover:text-[#1E334A] hover:underline"
        >
          {orgPack ? orgPack.page.brandHome : '인포킷'}
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <a
          href={toTrailingSlashPath(FILE_STUDIO_HUB_META.path)}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(FILE_STUDIO_HUB_META.path);
          }}
          className="hover:text-[#1E334A] hover:underline"
        >
          {orgPack ? orgPack.page.studioHub : '파일 스튜디오'}
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#1E334A]">
          {orgPack ? orgPack.page.title : meta.title}
        </span>
      </nav>

      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#3975C6]">
              {orgPack ? orgPack.page.studioSubtitle : '인포킷 파일 스튜디오'}
            </p>
            <h1 className="mt-1 break-words text-2xl font-extrabold tracking-tight text-[#1E334A] sm:text-3xl">
              {orgPack ? orgPack.page.title : meta.title}
            </h1>
            <p className="mt-2 max-w-3xl break-words text-sm leading-relaxed text-[#475569]">
              {orgPack ? orgPack.page.tagline : meta.tagline}
            </p>
          </div>

          {orgPack && (
            <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
              <Globe className="h-4 w-4 text-[#3975C6]" aria-hidden="true" />
              <label htmlFor="organizer-locale-select" className="sr-only">
                {orgPack.page.languageLabel}
              </label>
              <select
                id="organizer-locale-select"
                value={organizerLocale}
                onChange={(e) => setOrganizerLocale(e.target.value as GlobalLocaleCode)}
                className="bg-transparent text-xs font-semibold text-[#1E334A] focus:outline-none"
              >
                {ORGANIZER_SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc} value={loc}>
                    {getOrganizerI18n(loc).localeLabel}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#64748B]">
          <span>
            <strong className="text-[#1E334A]">
              {orgPack ? orgPack.page.supportedFormatsLabel : '지원 형식:'}
            </strong>{' '}
            {orgPack ? orgPack.page.supportedFormatsValue : meta.supportedFormats}
          </span>
          <span>
            <strong className="text-[#1E334A]">
              {orgPack ? orgPack.page.limitsLabel : '처리 한도:'}
            </strong>{' '}
            {orgPack
              ? orgPack.page.limitsValue(
                  ORGANIZER_LIMITS.MAX_FILES,
                  formatByteSize(ORGANIZER_LIMITS.MAX_SINGLE_FILE_BYTES),
                  formatByteSize(ORGANIZER_LIMITS.MAX_TOTAL_ZIP_BYTES)
                )
              : meta.limits}
          </span>
        </div>
      </section>

      <section aria-label={`${orgPack ? orgPack.page.title : meta.title} 작업 영역`}>
        {slug === 'pdf-merge' && <PdfMergeTool />}
        {slug === 'pdf-split' && <PdfSplitTool />}
        {slug === 'pdf-organizer' && <PdfOrganizerTool />}
        {slug === 'file-renamer' && <FileRenamerTool />}
        {slug === 'image-to-pdf' && <ImageToPdfTool />}
        {slug === 'pdf-to-image' && <PdfToImageTool />}
        {slug === 'pdf-compress' && <PdfCompressTool />}
        {slug === 'organizer' && <UnifiedFileOrganizerTool locale={organizerLocale} />}
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <h2 className="text-base font-bold text-[#1E334A]">
            {orgPack ? orgPack.page.howToTitle : '사용 방법'}
          </h2>
          <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-[#475569]">
            {(orgPack ? orgPack.page.howToSteps : meta.howToSteps).map((step) => (
              <li key={step} className="break-words">
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <h2 className="text-base font-bold text-[#1E334A]">
            {orgPack ? orgPack.page.useCasesTitle : '자주 활용되는 상황'}
          </h2>
          <ul className="mt-3 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-[#475569]">
            {(orgPack ? orgPack.page.useCases : meta.useCases).map((uc) => (
              <li key={uc} className="break-words">
                {uc}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {!orgPack && FILE_STUDIO_EXAMPLES[slug] && (
        <section className="rounded-2xl border border-[#D5E4F7] bg-[#F8FBFF] p-6">
          <h2 className="text-base font-bold text-[#1E334A]">실제 작업 예시</h2>
          <p className="mt-1.5 text-sm font-semibold text-[#263B53]">
            {FILE_STUDIO_EXAMPLES[slug].scenario}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <p className="text-xs font-semibold text-[#64748B]">입력 예시</p>
              <p className="mt-1 text-sm leading-relaxed text-[#334155]">
                {FILE_STUDIO_EXAMPLES[slug].input}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <p className="text-xs font-semibold text-[#3975C6]">결과 예시</p>
              <p className="mt-1 text-sm leading-relaxed text-[#334155]">
                {FILE_STUDIO_EXAMPLES[slug].output}
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-bold text-[#1E334A]">
          {orgPack ? orgPack.page.limitationsTitle : '주의사항 및 제한 안내'}
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#475569]">
          {(orgPack ? orgPack.page.limitations : meta.limitations).map((lim) => (
            <li key={lim} className="break-words">
              {lim}
            </li>
          ))}
        </ul>
        <p className="inline-flex items-start gap-2 text-xs text-[#065F46]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
          <span className="break-words">{orgPack ? orgPack.page.privacyNote : meta.privacyNote}</span>
        </p>
      </section>

      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-bold text-[#1E334A]">
          {orgPack ? orgPack.page.faqTitle : '자주 묻는 질문'}
        </h2>
        <div className="mt-4 divide-y divide-[#F1F5F9]">
          {(orgPack ? orgPack.page.faqs : meta.faqs).map((faq) => (
            <div key={faq.q} className="py-3.5 first:pt-0 last:pb-0">
              <h3 className="break-words text-sm font-bold text-[#1E334A]">{faq.q}</h3>
              <p className="mt-1.5 break-words text-sm leading-relaxed text-[#475569]">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {relatedTools.length > 0 && (
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#1E334A]">
              {orgPack ? orgPack.page.relatedTitle : '함께 쓰면 좋은 문서 정리 도구'}
            </h2>
            <a
              href={toTrailingSlashPath(FILE_STUDIO_HUB_META.path)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(FILE_STUDIO_HUB_META.path);
              }}
              className="text-xs font-semibold text-[#3975C6] hover:underline"
            >
              {orgPack ? orgPack.page.viewAll : '전체 보기'}
            </a>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {relatedTools.map((tool) => {
              const Icon = TOOL_ICONS[tool.slug];
              return (
                <a
                  key={tool.slug}
                  href={toTrailingSlashPath(tool.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(tool.path);
                  }}
                  className="group rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-colors hover:border-[#3975C6] hover:bg-white"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-[#3975C6]" aria-hidden="true" />
                    <span className="text-sm font-bold text-[#1E334A] group-hover:text-[#3975C6]">
                      {tool.title}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                    {tool.shortDesc}
                  </p>
                </a>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function FileStudioHubView({onNavigate}: {onNavigate: (path: string) => void}) {
  return (
    <div className="space-y-8">
      <nav aria-label="현재 위치" className="flex items-center gap-1.5 text-xs text-[#64748B]">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="hover:text-[#1E334A] hover:underline"
        >
          인포킷
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#1E334A]">파일 스튜디오</span>
      </nav>

      <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold text-[#3975C6]">무료 · 무설치 · 브라우저 로컬 처리</p>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#1E334A] sm:text-3xl">
          {FILE_STUDIO_HUB_META.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#475569]">
          {FILE_STUDIO_HUB_META.description}
        </p>
        <StudioPrivacyNotice />
      </section>

      <section aria-label="문서 정리 도구 목록">
        <h2 className="mb-4 text-lg font-bold text-[#1E334A]">
          제공 도구 ({FILE_STUDIO_TOOLS.length}종)
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FILE_STUDIO_TOOLS.map((tool) => {
            const Icon = TOOL_ICONS[tool.slug];
            return (
              <a
                key={tool.slug}
                href={toTrailingSlashPath(tool.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(tool.path);
                }}
                className="group flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#3975C6]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBF3FE] text-[#3975C6]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#1E334A] group-hover:text-[#3975C6]">
                  {tool.title}
                </h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#64748B]">
                  {tool.shortDesc}
                </p>
                <p className="mt-3 text-xs font-medium text-[#64748B]">
                  {tool.supportedFormats}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#3975C6]">
                  도구 열기
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-bold text-[#1E334A]">자주 쓰이는 실무 정리 흐름</h2>
        <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="font-bold text-[#1E334A]">1. 입사·관공서 제출 서류 묶기</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
              신분증·통장사본 사진을 PDF로 바꾼 뒤, 이력서·증명서와 합치고 파일 용량을 점검해 제출합니다.
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="font-bold text-[#1E334A]">2. 스캔 묶음 문서 정리</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
              거꾸로 찍힌 페이지를 90° 회전하고 빈 페이지를 삭제한 다음, 거래처별 구간으로 분할해 저장합니다.
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="font-bold text-[#1E334A]">3. 사진·문서 파일명 표준화</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
              날짜·접두어·순번 규칙으로 중복 여부를 먼저 확인하고, 변경 대장 CSV와 안전한 이름 변경 스크립트를 내려받습니다.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-bold text-[#1E334A]">자주 묻는 질문</h2>
        <div className="mt-4 divide-y divide-[#F1F5F9]">
          {FILE_STUDIO_HUB_META.faqs.map((faq) => (
            <div key={faq.q} className="py-3.5 first:pt-0 last:pb-0">
              <h3 className="text-sm font-bold text-[#1E334A]">{faq.q}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
