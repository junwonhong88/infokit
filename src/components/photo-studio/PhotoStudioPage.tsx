import {
  ArrowRight,
  ChevronRight,
  CopyCheck,
  FolderCog,
  LayoutGrid,
  Maximize2,
  Minimize2,
  RefreshCw,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react';
import {
  PHOTO_STUDIO_EXAMPLES,
  PHOTO_STUDIO_HUB_META,
  PHOTO_STUDIO_TOOLS,
  getPhotoStudioToolBySlug,
  type PhotoStudioSlug,
} from '../../config/photoStudioMeta';
import {toTrailingSlashPath} from '../../config/routes';
import {StudioPrivacyNotice} from '../file-studio/FileStudioCommon';
import {
  PhotoCompressorTool,
  PhotoConverterTool,
  PhotoResizerTool,
} from './PhotoBasicTools';
import {DuplicateFinderTool, SimilarFinderTool} from './PhotoAnalysisTools';
import {ContactSheetTool, PhotoRenamerTool} from './PhotoOrganizeTools';

const TOOL_ICONS: Record<PhotoStudioSlug, typeof Maximize2> = {
  resizer: Maximize2,
  compressor: Minimize2,
  converter: RefreshCw,
  'duplicate-finder': CopyCheck,
  'similar-finder': ScanSearch,
  renamer: FolderCog,
  'contact-sheet': LayoutGrid,
};

interface PhotoStudioPageProps {
  slug?: PhotoStudioSlug;
  onNavigate: (path: string) => void;
}

export function PhotoStudioPage({slug, onNavigate}: PhotoStudioPageProps) {
  if (!slug) {
    return <PhotoStudioHubView onNavigate={onNavigate} />;
  }

  const meta = getPhotoStudioToolBySlug(slug);
  if (!meta) return null;

  const relatedTools = meta.related
    .map((relSlug) => getPhotoStudioToolBySlug(relSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="space-y-7">
      <nav
        aria-label="현재 위치"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B] print:hidden"
      >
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
        <a
          href={toTrailingSlashPath(PHOTO_STUDIO_HUB_META.path)}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(PHOTO_STUDIO_HUB_META.path);
          }}
          className="hover:text-[#1E334A] hover:underline"
        >
          사진 작업실
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#1E334A]">{meta.title}</span>
      </nav>

      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 print:hidden">
        <p className="text-xs font-semibold text-[#0F766E]">인포킷 사진 작업실</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E334A] sm:text-3xl">
          {meta.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
          {meta.tagline}
        </p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#64748B]">
          <span>
            <strong className="text-[#1E334A]">지원 형식:</strong> {meta.supportedFormats}
          </span>
          <span>
            <strong className="text-[#1E334A]">처리 한도:</strong> {meta.limits}
          </span>
        </div>
      </section>

      <section aria-label={`${meta.title} 작업 영역`}>
        {slug === 'resizer' && <PhotoResizerTool />}
        {slug === 'compressor' && <PhotoCompressorTool />}
        {slug === 'converter' && <PhotoConverterTool />}
        {slug === 'duplicate-finder' && <DuplicateFinderTool />}
        {slug === 'similar-finder' && <SimilarFinderTool />}
        {slug === 'renamer' && <PhotoRenamerTool />}
        {slug === 'contact-sheet' && <ContactSheetTool />}
      </section>

      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 print:hidden">
        <h2 className="text-base font-bold text-[#1E334A]">도구 소개</h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">{meta.intro}</p>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 print:hidden">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <h2 className="text-base font-bold text-[#1E334A]">사용 방법</h2>
          <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-[#475569]">
            {meta.howToSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <h2 className="text-base font-bold text-[#1E334A]">자주 활용되는 상황</h2>
          <ul className="mt-3 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-[#475569]">
            {meta.useCases.map((uc) => (
              <li key={uc}>{uc}</li>
            ))}
          </ul>
        </div>
      </section>

      {PHOTO_STUDIO_EXAMPLES[slug] && (
        <section className="rounded-2xl border border-[#CCFBF1] bg-[#F0FDFA] p-6 print:hidden">
          <h2 className="text-base font-bold text-[#1E334A]">실제 작업 예시</h2>
          <p className="mt-1.5 text-sm font-semibold text-[#0F766E]">
            {PHOTO_STUDIO_EXAMPLES[slug].scenario}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <p className="text-xs font-semibold text-[#64748B]">입력 예시</p>
              <p className="mt-1 text-sm leading-relaxed text-[#334155]">
                {PHOTO_STUDIO_EXAMPLES[slug].input}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <p className="text-xs font-semibold text-[#0F766E]">결과 예시</p>
              <p className="mt-1 text-sm leading-relaxed text-[#334155]">
                {PHOTO_STUDIO_EXAMPLES[slug].output}
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 print:hidden">
        <h2 className="text-base font-bold text-[#1E334A]">처리 방식 및 제한 안내</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#475569]">
          {meta.limitations.map((lim) => (
            <li key={lim}>{lim}</li>
          ))}
        </ul>
        <p className="inline-flex items-start gap-2 text-xs text-[#065F46]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
          <span>{meta.privacyNote}</span>
        </p>
      </section>

      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 print:hidden">
        <h2 className="text-base font-bold text-[#1E334A]">자주 묻는 질문</h2>
        <div className="mt-4 divide-y divide-[#F1F5F9]">
          {meta.faqs.map((faq) => (
            <div key={faq.q} className="py-3.5 first:pt-0 last:pb-0">
              <h3 className="text-sm font-bold text-[#1E334A]">{faq.q}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {relatedTools.length > 0 && (
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 print:hidden">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#1E334A]">함께 쓰면 좋은 사진 도구</h2>
            <a
              href={toTrailingSlashPath(PHOTO_STUDIO_HUB_META.path)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(PHOTO_STUDIO_HUB_META.path);
              }}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              전체 보기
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
                  className="group rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-colors hover:border-[#0D9488] hover:bg-white"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                    <span className="text-sm font-bold text-[#1E334A] group-hover:text-[#0F766E]">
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

function PhotoStudioHubView({onNavigate}: {onNavigate: (path: string) => void}) {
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
        <span className="font-semibold text-[#1E334A]">사진 작업실</span>
      </nav>

      <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold text-[#0F766E]">
          무료 · 외부 서버 업로드 없음 · AI API 미사용
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#1E334A] sm:text-3xl">
          {PHOTO_STUDIO_HUB_META.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#475569]">
          {PHOTO_STUDIO_HUB_META.description}
        </p>
        <StudioPrivacyNotice text="모든 사진은 기기 내 브라우저 메모리에서만 처리됩니다. 캔버스로 재저장되는 결과에서는 EXIF·GPS 등 민감한 촬영 위치 정보가 자동으로 제거되며, 원본 파일은 절대 수정·삭제되지 않습니다." />
      </section>

      <section aria-label="사진 작업실 도구 목록">
        <h2 className="mb-4 text-lg font-bold text-[#1E334A]">
          제공 도구 ({PHOTO_STUDIO_TOOLS.length}종)
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PHOTO_STUDIO_TOOLS.map((tool) => {
            const Icon = TOOL_ICONS[tool.slug];
            return (
              <a
                key={tool.slug}
                href={toTrailingSlashPath(tool.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(tool.path);
                }}
                className="group flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#0D9488]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#1E334A] group-hover:text-[#0F766E]">
                  {tool.title}
                </h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#64748B]">
                  {tool.shortDesc}
                </p>
                <p className="mt-3 text-xs font-medium text-[#64748B]">
                  지원: {tool.supportedFormats}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0F766E]">
                  도구 열기
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-bold text-[#1E334A]">자주 쓰이는 사진 정리 워크플로</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="text-sm font-bold text-[#1E334A]">1. 백업 폴더 중복·유사 정리</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
              SHA-256 완전 중복을 먼저 확인한 뒤, dHash 유사 사진 찾기로 연사·재압축 후보를 나란히 비교해 직접 정리합니다.
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="text-sm font-bold text-[#1E334A]">2. 웹·블로그 업로드 최적화</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
              고해상도 원본의 최대 너비를 맞추고 WebP로 변환·압축해 화질을 지키며 용량을 줄이고 ZIP으로 한 번에 받습니다.
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <p className="text-sm font-bold text-[#1E334A]">3. 검수용 파일명·모아보기 제작</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
              공통 이름과 001·002 순번으로 이름을 정리하고, Contact Sheet 격자 시트를 생성해 이미지 저장 또는 인쇄합니다.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-bold text-[#1E334A]">자주 묻는 질문</h2>
        <div className="mt-4 divide-y divide-[#F1F5F9]">
          {PHOTO_STUDIO_HUB_META.faqs.map((faq) => (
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
