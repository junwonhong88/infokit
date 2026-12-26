import {ArrowRight, Clock, Star} from 'lucide-react';
import {getCategoryLabel, type ToolItem} from '../config/catalog';
import {toTrailingSlashPath} from '../config/routes';
import {CATEGORY_COLOR_THEME, ToolIconBadge} from './CategoryIcon';

interface ToolCardProps {
  tool: ToolItem;
  onNavigate: (path: string) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (toolId: string) => void;
}

export function ToolCard({
  tool,
  onNavigate,
  isFavorite = false,
  onToggleFavorite,
}: ToolCardProps) {
  const isAvailable = tool.status === 'available' && Boolean(tool.path);
  const categoryName = getCategoryLabel(tool.categoryId);
  const theme = CATEGORY_COLOR_THEME[tool.categoryId];

  return (
    <article
      className={`group flex h-full flex-col justify-between rounded-2xl border p-5 sm:p-6 transition-all duration-200 ${
        isAvailable
          ? 'border-[#E2E8F0] bg-white shadow-[0_1px_4px_rgba(38,59,83,0.04)] hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_12px_28px_-10px_rgba(38,59,83,0.12)]'
          : 'border-[#E2E8F0] bg-white/85 shadow-[0_1px_3px_rgba(38,59,83,0.03)]'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ToolIconBadge
              toolId={tool.id}
              calculatorId={tool.calculatorId}
              categoryId={tool.categoryId}
              size="md"
              muted={!isAvailable}
              className={isAvailable ? 'group-hover:scale-105' : ''}
            />
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className={`font-semibold ${theme.textClass}`}>{categoryName}</span>
              <span aria-hidden="true" className="text-[#CBD5E1]">
                ·
              </span>
              <span
                className={
                  isAvailable ? 'font-semibold text-[#638F8A]' : 'font-medium text-[#718096]'
                }
              >
                {isAvailable ? '바로 이용' : '준비 중'}
              </span>
            </div>
          </div>

          {isAvailable && onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(tool.id)}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? `${tool.name} 즐겨찾기 해제` : `${tool.name} 즐겨찾기 등록`}
              title={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 등록'}
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 ${
                isFavorite
                  ? 'border-amber-200 bg-amber-50 text-amber-500 hover:bg-amber-100'
                  : 'border-[#E2E8F0] bg-[#F4F6F8]/70 text-[#718096] hover:border-[#CBD5E1] hover:bg-white hover:text-[#263B53]'
              }`}
            >
              <Star
                className={`h-4 w-4 ${isFavorite ? 'fill-amber-400' : ''}`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <h3 className="mt-4 text-base font-bold leading-snug text-[#273444] sm:text-[17px]">
          {isAvailable && tool.path ? (
            <a
              href={toTrailingSlashPath(tool.path)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(tool.path!);
              }}
              className="hover:text-[#263B53] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 rounded"
            >
              {tool.name}
            </a>
          ) : (
            tool.name
          )}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#718096]">{tool.description}</p>
      </div>

      <div className="mt-5 border-t border-[#E2E8F0]/80 pt-3.5">
        {isAvailable && tool.path ? (
          <a
            href={toTrailingSlashPath(tool.path)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(tool.path!);
            }}
            className="inline-flex min-h-[42px] w-full items-center justify-between rounded-xl bg-[#F4F6F8] px-4 py-2 text-sm font-semibold text-[#263B53] transition-colors group-hover:bg-[#263B53] group-hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40"
          >
            <span>계산기 열기</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <div className="inline-flex min-h-[42px] w-full items-center gap-2 rounded-xl bg-[#F4F6F8] px-4 py-2 text-xs font-medium text-[#718096]">
            <Clock className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>준비 중 · 순차 업데이트 예정</span>
          </div>
        )}
      </div>
    </article>
  );
}
