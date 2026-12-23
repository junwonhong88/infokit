import {
  ArrowLeftRight,
  ArrowRight,
  Briefcase,
  Calculator,
  CheckSquare,
  Clock,
  Code2,
  Coins,
  Database,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Percent,
  QrCode,
  Shuffle,
  Sparkles,
  Table,
  Type,
} from 'lucide-react';
import type {GlobalCountryCode, GlobalLocaleCode} from '../config/globalCountries';
import {
  getHomePreviewToolsForCategory,
  getLocalizedPlatformTool,
  getPlatformCategoryById,
  getPlatformCategoryCopy,
  type LivePlatformCategoryId,
  type PlatformIconKey,
} from '../config/platformRegistry';
import {saveCountryPreference} from '../utils/geoDetection';

const ICON_MAP: Record<PlatformIconKey, typeof Calculator> = {
  calculator: Calculator,
  sheet: FileSpreadsheet,
  'file-text': FileText,
  layers: Layers,
  'check-square': CheckSquare,
  briefcase: Briefcase,
  sparkles: Sparkles,
  'layout-template': LayoutTemplate,
  'file-spreadsheet': FileSpreadsheet,
  database: Database,
  table: Table,
  'file-pdf': FileText,
  image: ImageIcon,
  'qr-code': QrCode,
  type: Type,
  code: Code2,
  clock: Clock,
  shuffle: Shuffle,
  'arrow-left-right': ArrowLeftRight,
  percent: Percent,
  coins: Coins,
};

const DEFAULT_HOME_PREVIEW_CATEGORIES: LivePlatformCategoryId[] = [
  'excel',
  'docs',
  'pdf-files',
  'life-tools',
];

interface PlatformPreviewSectionsProps {
  country: GlobalCountryCode;
  locale: GlobalLocaleCode;
  onNavigate: (path: string) => void;
  categories?: LivePlatformCategoryId[];
}

/**
 * Compact preview rows for live platform workspaces across KR and regional homes.
 */
export function PlatformPreviewSections({
  country,
  locale,
  onNavigate,
  categories = DEFAULT_HOME_PREVIEW_CATEGORIES,
}: PlatformPreviewSectionsProps) {
  const handleOpen = (path: string) => {
    saveCountryPreference(country, locale);
    onNavigate(path);
  };

  return (
    <div className="space-y-8 border-t border-[#E6ECF2] pt-8 sm:space-y-9 sm:pt-10">
      {categories.map((categoryId) => {
        const category = getPlatformCategoryById(categoryId);
        if (!category || category.status !== 'available') return null;

        const copy = getPlatformCategoryCopy(categoryId, locale);
        const tools = getHomePreviewToolsForCategory(categoryId, country);
        if (tools.length === 0) return null;

        const CategoryIcon = ICON_MAP[category.icon] ?? Layers;

        return (
          <section
            key={categoryId}
            id={`platform-${categoryId}`}
            aria-labelledby={`platform-heading-${categoryId}`}
            className="scroll-mt-24"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${category.accentBorder} ${category.accentBg} ${category.accentText}`}
                >
                  <CategoryIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id={`platform-heading-${categoryId}`}
                    className="text-base font-bold tracking-tight text-[#1E334A] sm:text-lg"
                  >
                    {copy.label}
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    {copy.shortDesc}
                  </p>
                </div>
              </div>
              <a
                href={category.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleOpen(category.path);
                }}
                className={`inline-flex min-h-[32px] shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold hover:underline sm:text-[13px] ${category.accentText}`}
              >
                <span>{copy.viewAllLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 sm:gap-3">
              {tools.map((tool) => {
                const localized = getLocalizedPlatformTool(tool, locale);
                const ToolIcon = ICON_MAP[tool.icon] ?? FileText;
                return (
                  <a
                    key={tool.id}
                    href={tool.url}
                    onClick={(e) => {
                      e.preventDefault();
                      handleOpen(tool.url);
                    }}
                    className="group flex items-center gap-2.5 rounded-xl border border-[#E6ECF2] bg-white px-3 py-2.5 transition-all duration-150 hover:border-[#CBD5E1] hover:shadow-[0_6px_16px_-8px_rgba(30,51,74,0.10)] sm:px-3.5 sm:py-3"
                  >
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${category.accentBg} ${category.accentText} transition-transform duration-150 group-hover:scale-105`}
                    >
                      <ToolIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-[#1E334A] group-hover:text-[#2B63B8] sm:text-[13px]">
                        {localized.name}
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
