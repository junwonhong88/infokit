import {ArrowRight, Clock, Star} from 'lucide-react';
import {getCategoryLabel, type ToolItem} from '../config/catalog';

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

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 pt-1 text-xs text-slate-500">
            <span>{categoryName}</span>
            <span aria-hidden="true">·</span>
            <span className={isAvailable ? 'font-semibold text-blue-800' : 'text-slate-500'}>
              {isAvailable ? '이용 가능' : '준비 중'}
            </span>
          </div>

          {isAvailable && onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(tool.id)}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? `${tool.name} 즐겨찾기 해제` : `${tool.name} 즐겨찾기 등록`}
              title={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 등록'}
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                isFavorite
                  ? 'border-amber-200 bg-amber-50 text-amber-500 hover:bg-amber-100'
                  : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-600'
              }`}
            >
              <Star
                className={`h-4 w-4 ${isFavorite ? 'fill-amber-400' : ''}`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <h3 className="mt-2 text-base font-bold text-slate-900">{tool.name}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {tool.description}
        </p>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-3.5">
        {isAvailable && tool.path ? (
          <a
            href={tool.path}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(tool.path!);
            }}
            className="inline-flex min-h-[40px] w-full items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2 text-sm font-semibold text-blue-900 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <span>계산기 열기</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <div className="inline-flex min-h-[40px] w-full items-center gap-2 rounded-lg bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-500">
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>준비 중 · 추후 업데이트 예정</span>
          </div>
        )}
      </div>
    </article>
  );
}
