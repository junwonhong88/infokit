import {ArrowRight, Clock, Star, Trash2, X} from 'lucide-react';
import {getCategoryLabel} from '../config/catalog';
import {
  MAX_RECENT_TOOLS,
  getAvailableToolById,
  type RecentToolEntry,
} from '../utils/toolPreferences';

interface SavedToolsSectionProps {
  favoriteToolIds: string[];
  recentEntries: RecentToolEntry[];
  onToggleFavorite: (toolId: string) => void;
  onRemoveRecent: (toolId: string) => void;
  onClearRecent: () => void;
  onNavigate: (path: string) => void;
}

function formatVisitedTime(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(timestamp));
  } catch {
    return '';
  }
}

export function SavedToolsSection({
  favoriteToolIds,
  recentEntries,
  onToggleFavorite,
  onRemoveRecent,
  onClearRecent,
  onNavigate,
}: SavedToolsSectionProps) {
  const favoriteTools = favoriteToolIds
    .map((id) => getAvailableToolById(id))
    .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool && tool.path));

  const recentTools = recentEntries
    .map((entry) => {
      const tool = getAvailableToolById(entry.toolId);
      if (!tool || !tool.path) return null;
      return {tool, visitedAt: entry.visitedAt};
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <section
      aria-labelledby="saved-tools-heading"
      className="grid grid-cols-1 gap-4 lg:grid-cols-2"
    >
      <h2 id="saved-tools-heading" className="sr-only">
        즐겨찾기 및 최근 사용 기록
      </h2>

      {/* 즐겨찾기 목록 */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-amber-500 fill-amber-400" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900">
              즐겨찾기
              <span className="ml-1.5 text-xs font-semibold text-slate-500 tabular-nums">
                ({favoriteTools.length})
              </span>
            </h3>
          </div>
          <span className="text-xs text-slate-500">브라우저 자동 저장</span>
        </div>

        {favoriteTools.length > 0 ? (
          <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-0.5">
            {favoriteTools.map((tool) => (
              <li
                key={tool.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
              >
                <a
                  href={tool.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(tool.path!);
                  }}
                  className="min-w-0 flex-1 group"
                >
                  <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue-900 group-hover:underline">
                    {tool.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {getCategoryLabel(tool.categoryId)}
                  </p>
                </a>

                <div className="flex items-center gap-1 shrink-0">
                  <a
                    href={tool.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(tool.path!);
                    }}
                    aria-label={`${tool.name} 열기`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md text-blue-900 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(tool.id)}
                    aria-label={`${tool.name} 즐겨찾기 해제`}
                    title="즐겨찾기 해제"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md text-amber-500 transition-colors hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    <Star className="h-4 w-4 fill-amber-400" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-lg bg-slate-50 px-4 py-5 text-xs leading-relaxed text-slate-500 sm:text-sm">
            아직 즐겨찾기한 도구가 없습니다. 계산기 카드나 상세 페이지의 별(★) 버튼을 눌러 자주 쓰는 도구를 등록해 보세요.
          </p>
        )}
      </div>

      {/* 최근 사용 기록 목록 */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-900" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900">
              최근 사용 기록
              <span className="ml-1.5 text-xs font-semibold text-slate-500 tabular-nums">
                ({recentTools.length}/{MAX_RECENT_TOOLS})
              </span>
            </h3>
          </div>

          {recentTools.length > 0 && (
            <button
              type="button"
              onClick={onClearRecent}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>전체 삭제</span>
            </button>
          )}
        </div>

        {recentTools.length > 0 ? (
          <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-0.5">
            {recentTools.map(({tool, visitedAt}) => (
              <li
                key={tool.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
              >
                <a
                  href={tool.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(tool.path!);
                  }}
                  className="min-w-0 flex-1 group"
                >
                  <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue-900 group-hover:underline">
                    {tool.name}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {getCategoryLabel(tool.categoryId)} · {formatVisitedTime(visitedAt)}
                  </p>
                </a>

                <button
                  type="button"
                  onClick={() => onRemoveRecent(tool.id)}
                  aria-label={`${tool.name} 최근 기록 삭제`}
                  title="기록 삭제"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-lg bg-slate-50 px-4 py-5 text-xs leading-relaxed text-slate-500 sm:text-sm">
            최근 사용한 계산기 기록이 없습니다. 계산기 페이지에 들어가면 도구 이름과 이용 시각만 최대 20개까지 안전하게 기록됩니다.
          </p>
        )}
      </div>
    </section>
  );
}
