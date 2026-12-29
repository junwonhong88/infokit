import {ArrowLeft, ExternalLink, Mail} from 'lucide-react';
import {
  getCountryHomePath,
  getGlobalInfoPath,
  resolveLocaleForCountry,
  type GlobalInfoPageId,
  type GlobalLocaleCode,
  type RegionalCountryCode,
} from '../config/globalCountries';
import {getUiDictionary} from '../config/globalTranslations';

const INFO_PAGE_ORDER: GlobalInfoPageId[] = [
  'about',
  'contact',
  'privacy',
  'terms',
  'disclaimer',
];

interface GlobalInfoPageProps {
  country: RegionalCountryCode;
  locale?: GlobalLocaleCode;
  pageId: GlobalInfoPageId;
  onNavigate: (path: string) => void;
}

export function GlobalInfoPage({
  country,
  locale,
  pageId,
  onNavigate,
}: GlobalInfoPageProps) {
  const activeLocale = resolveLocaleForCountry(country, locale);
  const dict = getUiDictionary(country, activeLocale);
  const page = dict.infoPages[pageId];
  const homePath = getCountryHomePath(country, activeLocale);

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <div>
        <a
          href={homePath}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(homePath);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#1E334A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{dict.toolPage.backToHome}</span>
        </a>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#1E334A] sm:text-3xl">
          {page.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
          {page.lead}
        </p>
      </div>

      <div className="space-y-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        {pageId === 'contact' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D5E4F7] bg-[#EEF4FC] p-4 text-sm text-[#1E334A]">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#3975C6]">{dict.footer.links.contact}</p>
              <p className="mt-0.5 break-all font-mono-num text-base font-bold">
                business0808@naver.com
              </p>
            </div>
            <a
              href="mailto:business0808@naver.com"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1E334A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#152536] whitespace-nowrap"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>business0808@naver.com</span>
            </a>
          </div>
        )}

        {page.sections.map((section) => (
          <section key={section.heading} className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#1E334A]">{section.heading}</h2>
            {section.paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-sm leading-relaxed text-[#475569] sm:text-[15px]"
              >
                {paragraph}
              </p>
            ))}
            {section.bullets && section.bullets.length > 0 && (
              <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#475569] sm:text-[15px]">
                {section.bullets.map((item, bIdx) => (
                  <li key={bIdx}>{item}</li>
                ))}
              </ul>
            )}
            {section.links && section.links.length > 0 && (
              <ul className="flex flex-wrap gap-x-4 gap-y-2 pt-1 text-sm">
                {section.links.map((lnk) => (
                  <li key={lnk.href}>
                    <a
                      href={lnk.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#1E334A] underline underline-offset-2 hover:text-[#3975C6]"
                    >
                      <span>{lnk.label}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <nav
        aria-label={dict.footer.linksAria}
        className="border-t border-[#E2E8F0] pt-5"
      >
        <div className="flex flex-wrap gap-2">
          {INFO_PAGE_ORDER.map((id) => {
            const href = getGlobalInfoPath(country, id, activeLocale);
            const active = id === pageId;
            return (
              <a
                key={id}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#1E334A] bg-[#1E334A] text-white'
                    : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F1F5F9]'
                }`}
              >
                {dict.footer.links[id]}
              </a>
            );
          })}
        </div>
      </nav>
    </article>
  );
}
