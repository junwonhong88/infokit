import {ArrowLeft} from 'lucide-react';
import {
  GLOBAL_COUNTRIES,
  getCountryHomePath,
  resolveLocaleForCountry,
  type GlobalInfoPageId,
  type GlobalLocaleCode,
  type RegionalCountryCode,
} from '../config/globalCountries';
import {getUiDictionary} from '../config/globalTranslations';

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
  const countryCfg = GLOBAL_COUNTRIES[country];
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
          </section>
        ))}

        {pageId === 'contact' && (
          <div className="rounded-xl border border-[#D5E4F7] bg-[#EEF4FC] p-4 text-sm text-[#1E334A]">
            <p className="font-semibold">business0808@naver.com</p>
          </div>
        )}
      </div>
    </article>
  );
}
