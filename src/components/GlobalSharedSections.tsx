import {
  ArrowRight,
  Calculator,
  Clock,
  Code2,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import {
  COMMON_TOOLS_CATALOG,
  type CommonToolDefinition,
} from '../config/commonToolsCatalog';
import type {GlobalCountryCode, GlobalLocaleCode} from '../config/globalCountries';
import {
  getLocalizedSharedTool,
  getSharedSectionCopy,
  HUB_CATEGORY_REQUEST_KEY,
  SHARED_HOME_SECTIONS,
  type SharedSectionId,
} from '../config/sharedToolsI18n';
import {saveCountryPreference} from '../utils/geoDetection';

const SECTION_ICONS: Record<SharedSectionId, typeof Calculator> = {
  'global-calculators': Calculator,
  'text-docs': FileText,
  developer: Code2,
  'image-files': ImageIcon,
  'time-utilities': Clock,
};

interface GlobalSharedSectionsProps {
  country: GlobalCountryCode;
  locale: GlobalLocaleCode;
  onNavigate: (path: string) => void;
}

/**
 * Shared sections rendered on EVERY country homepage (KR + 11 regional countries)
 * reading from the single COMMON_TOOLS_CATALOG source of truth (zero tool duplication).
 */
export function GlobalSharedSections({
  country,
  locale,
  onNavigate,
}: GlobalSharedSectionsProps) {
  const copy = getSharedSectionCopy(locale);

  const openSharedTool = (toolPath: string) => {
    saveCountryPreference(country, locale);
    onNavigate(toolPath);
  };

  const openHubCategory = (categoryId: string) => {
    saveCountryPreference(country, locale);
    try {
      window.sessionStorage.setItem(HUB_CATEGORY_REQUEST_KEY, categoryId);
    } catch {
      // ignore storage issues
    }
    onNavigate('/global/');
  };

  return (
    <div className="space-y-12 sm:space-y-14">
      {SHARED_HOME_SECTIONS.map((section) => {
        const Icon = SECTION_ICONS[section.id];
        const secCopy = copy.sections[section.id];
        const tools = section.slugs
          .map((slug) => COMMON_TOOLS_CATALOG.find((t) => t.slug === slug))
          .filter((t): t is CommonToolDefinition => Boolean(t));

        return (
          <section
            key={section.id}
            id={`shared-${section.id}`}
            aria-labelledby={`shared-heading-${section.id}`}
            className="scroll-mt-24 space-y-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${section.accentBorder} ${section.accentBg} ${section.accentText}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id={`shared-heading-${section.id}`}
                    className="text-lg font-bold text-[#1E334A] sm:text-xl"
                  >
                    {secCopy.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
                    {secCopy.subtitle}
                  </p>
                </div>
              </div>
              <a
                href="/global/"
                onClick={(e) => {
                  e.preventDefault();
                  openHubCategory(section.hubCategory);
                }}
                className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold hover:underline sm:text-sm ${section.accentText}`}
              >
                <span>{secCopy.viewAll}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map((tool) => {
                const localized = getLocalizedSharedTool(tool, locale);
                return (
                  <a
                    key={tool.id}
                    href={tool.path}
                    onClick={(e) => {
                      e.preventDefault();
                      openSharedTool(tool.path);
                    }}
                    className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_24px_-10px_rgba(30,51,74,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B63B8]/40"
                  >
                    <div>
                      <span className={`text-[11px] font-semibold ${section.accentText}`}>
                        {copy.commonBadge}
                      </span>
                      <h3 className="mt-1.5 text-base font-bold text-[#1E334A] group-hover:text-[#2B63B8]">
                        {localized.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                        {localized.shortDesc}
                      </p>
                    </div>
                    <span className={`mt-4 inline-flex items-center gap-1 text-xs font-semibold ${section.accentText}`}>
                      <span>{copy.openTool}</span>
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
        );
      })}

      <div className="text-center">
        <a
          href="/global/"
          onClick={(e) => {
            e.preventDefault();
            openHubCategory('all');
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#1E334A] transition-colors hover:border-[#2B63B8] hover:text-[#2B63B8]"
        >
          <span>{copy.viewAllInHub}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
