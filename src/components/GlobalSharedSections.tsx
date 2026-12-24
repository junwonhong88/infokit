import {
  ArrowLeftRight,
  ArrowRight,
  Braces,
  CalendarDays,
  Eraser,
  Files,
  Globe,
  Image as ImageIcon,
  QrCode,
} from 'lucide-react';
import {getCommonToolBySlug} from '../config/commonToolsCatalog';
import type {GlobalCountryCode, GlobalLocaleCode} from '../config/globalCountries';
import {
  COMPACT_GLOBAL_UTILITY_SLUGS,
  HUB_CATEGORY_REQUEST_KEY,
  getCompactGlobalUtilitiesCopy,
  getLocalizedSharedTool,
  type CompactUtilitySlug,
} from '../config/sharedToolsI18n';
import {saveCountryPreference} from '../utils/geoDetection';

const UTILITY_VISUALS: Record<
  CompactUtilitySlug,
  {Icon: typeof QrCode; badgeClass: string}
> = {
  'qr-code-generator': {
    Icon: QrCode,
    badgeClass: 'bg-[#EDF7F9] text-[#1D6A7E]',
  },
  'image-format-converter': {
    Icon: ImageIcon,
    badgeClass: 'bg-[#FDF3EC] text-[#9F5528]',
  },
  'pdf-merge': {
    Icon: Files,
    badgeClass: 'bg-[#FDF1F4] text-[#B04565]',
  },
  'text-cleaner': {
    Icon: Eraser,
    badgeClass: 'bg-[#F3F1FC] text-[#5B4BB7]',
  },
  'json-formatter': {
    Icon: Braces,
    badgeClass: 'bg-[#F1F5F9] text-[#3E5369]',
  },
  'length-converter': {
    Icon: ArrowLeftRight,
    badgeClass: 'bg-[#FFF5EB] text-[#B8611B]',
  },
  'date-difference-calculator': {
    Icon: CalendarDays,
    badgeClass: 'bg-[#EEF8F3] text-[#237D58]',
  },
  'time-zone-converter': {
    Icon: Globe,
    badgeClass: 'bg-[#EEF4FC] text-[#2F6FB5]',
  },
};

interface GlobalSharedSectionsProps {
  country: GlobalCountryCode;
  locale: GlobalLocaleCode;
  onNavigate: (path: string) => void;
}

/**
 * Unified compact Global Utilities section rendered across all 12 country
 * homepages (13 locales). Shows 8 verified representative tools plus a single
 * localized link to the full /global/ hub preserving the user's locale.
 */
export function GlobalSharedSections({
  country,
  locale,
  onNavigate,
}: GlobalSharedSectionsProps) {
  const copy = getCompactGlobalUtilitiesCopy(locale);

  const openSharedTool = (toolPath: string) => {
    saveCountryPreference(country, locale);
    onNavigate(toolPath);
  };

  const openAllGlobalTools = () => {
    try {
      window.sessionStorage.removeItem(HUB_CATEGORY_REQUEST_KEY);
    } catch {
      // ignore storage restriction errors
    }
    saveCountryPreference(country, locale);
    onNavigate('/global/');
  };

  return (
    <section
      id="global-utilities"
      aria-labelledby="global-utilities-heading"
      className="scroll-mt-24 border-t border-[#E6ECF2] pt-8 sm:pt-10"
    >
      <div>
        <h2
          id="global-utilities-heading"
          className="text-base font-bold tracking-tight text-[#1E334A] sm:text-lg"
        >
          {copy.title}
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">
          {copy.subtitle}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 sm:gap-3">
        {COMPACT_GLOBAL_UTILITY_SLUGS.map((slug) => {
          const tool = getCommonToolBySlug(slug);
          if (!tool) return null;
          const {Icon, badgeClass} = UTILITY_VISUALS[slug];
          const localizedDesc = getLocalizedSharedTool(tool, locale).shortDesc;
          return (
            <a
              key={slug}
              href={tool.path}
              onClick={(e) => {
                e.preventDefault();
                openSharedTool(tool.path);
              }}
              className="group flex items-start gap-3 rounded-xl border border-[#E6ECF2] bg-white px-3.5 py-3 shadow-[0_1px_2px_rgba(30,51,74,0.03)] transition-colors duration-150 hover:border-[#CBD5E1] hover:bg-[#FAFBFD]"
            >
              <span
                className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${badgeClass}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#1E334A] group-hover:text-[#2B63B8] sm:text-[13px]">
                  {copy.labels[slug]}
                </p>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[#64748B]">
                  {localizedDesc}
                </p>
              </div>
            </a>
          );
        })}
      </div>

      <div className="mt-4 flex justify-center sm:justify-end">
        <a
          href="/global/"
          onClick={(e) => {
            e.preventDefault();
            openAllGlobalTools();
          }}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#475569] transition-colors hover:text-[#1D6A96] hover:underline sm:text-[13px]"
        >
          <span>{copy.viewAll}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
