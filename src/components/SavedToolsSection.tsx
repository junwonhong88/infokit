import {ArrowRight, Clock, Star, Trash2, X} from 'lucide-react';
import {getCategoryLabel} from '../config/catalog';
import {
  MAX_RECENT_TOOLS,
  getAvailableToolById,
  type RecentToolEntry,
} from '../utils/toolPreferences';
import {CATEGORY_COLOR_THEME, ToolIconBadge} from './CategoryIcon';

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
      className="grid grid-cols-1 gap-5 lg:grid-cols-2"
    >
      <h2 id="saved-tools-heading" className="sr-only">
        즐겨찾기 및 최근 사용 기록
      </h2>

      {/* 즐겨찾기 목록 */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(38,59,83,0.04)] sm:p-6">
        <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-500">
              <Star className="h-4 w-4 fill-amber-400" aria-hidden="true" />
            </span>
            <h3 className="text-base font-bold text-[#273444]">
              즐겨찾기
              <span className="ml-1.5 text-xs font-semibold text-[#718096] tabular-nums">
                ({favoriteTools.length})
              </span>
            </h3>
          </div>
          <span className="text-xs text-[#718096]">브라우저 자동 저장</span>
        </div>

        {favoriteTools.length > 0 ? (
          <ul className="mt-3.5 max-h-64 space-y-2 overflow-y-auto pr-0.5">
            {favoriteTools.map((tool) => {
              const theme = CATEGORY_COLOR_THEME[tool.categoryId];
              return (
                <li
                  key={tool.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 px-3.5 py-2.5 transition-colors hover:border-[#CBD5E1] hover:bg-white"
                >
                  <a
                    href={tool.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(tool.path!);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-3 group"
                  >
                    <ToolIconBadge
                      toolId={tool.id}
                      categoryId={tool.categoryId}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#273444] group-hover:text-[#263B53] group-hover:underline">
                        {tool.name}
                      </p>
                      <p className={`text-xs font-medium ${theme.textClass}`}>
                        {getCategoryLabel(tool.categoryId)}
                      </p>
                    </div>
                  </a>

                <div className="flex items-center gap-1 shrink-0">
                  <a
                    href={tool.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(tool.path!);
                    }}
                    aria-label={`${tool.name} 열기`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#263B53] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(tool.id)}
                    aria-label={`${tool.name} 즐겨찾기 해제`}
                    title="즐겨찾기 해제"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-amber-500 transition-colors hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40"
                  >
                    <Star className="h-4 w-4 fill-amber-400" aria-hidden="true" />
                  </button>
                </div>
              </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 rounded-xl bg-[#F4F6F8] px-4 py-5 text-xs leading-relaxed text-[#718096] sm:text-sm">
            아직 즐겨찾기한 도구가 없습니다. 계산기 카드나 상세 페이지의 별(★) 버튼을 눌러 자주 쓰는 도구를 등록해 보세요.
          </p>
        )}
      </div>

      {/* 최근 사용 기록 목록 */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(38,59,83,0.04)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8EFF5] text-[#263B53]">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-base font-bold text-[#273444]">
              최근 사용 기록
              <span className="ml-1.5 text-xs font-semibold text-[#718096] tabular-nums">
                ({recentTools.length}/{MAX_RECENT_TOOLS})
              </span>
            </h3>
          </div>

          {recentTools.length > 0 && (
            <button
              type="button"
              onClick={onClearRecent}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F4F6F8] px-2.5 py-1 text-xs font-semibold text-[#718096] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>전체 삭제</span>
            </button>
          )}
        </div>

        {recentTools.length > 0 ? (
          <ul className="mt-3.5 max-h-64 space-y-2 overflow-y-auto pr-0.5">
            {recentTools.map(({tool, visitedAt}) => {
              const theme = CATEGORY_COLOR_THEME[tool.categoryId];
              return (
                <li
                  key={tool.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8]/70 px-3.5 py-2.5 transition-colors hover:border-[#CBD5E1] hover:bg-white"
                >
                  <a
                    href={tool.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(tool.path!);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-3 group"
                  >
                    <ToolIconBadge
                      toolId={tool.id}
                      categoryId={tool.categoryId}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#273444] group-hover:text-[#263B53] group-hover:underline">
                        {tool.name}
                      </p>
                      <p className="text-xs text-[#718096] tabular-nums">
                        <span className={`font-medium ${theme.textClass}`}>
                          {getCategoryLabel(tool.categoryId)}
                        </span>{' '}
                        · {formatVisitedTime(visitedAt)}
                      </p>
                    </div>
                  </a>

                  <button
                    type="button"
                    onClick={() => onRemoveRecent(tool.id)}
                    aria-label={`${tool.name} 최근 기록 삭제`}
                    title="기록 삭제"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#718096] transition-colors hover:bg-[#F4F6F8] hover:text-[#273444] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 rounded-xl bg-[#F4F6F8] px-4 py-5 text-xs leading-relaxed text-[#718096] sm:text-sm">
            최근 사용한 계산기 기록이 없습니다. 계산기 페이지에 들어가면 도구 이름과 이용 시각만 최대 20개까지 안전하게 기록됩니다.
          </p>
        )}
      </div>
    </section>
  );
}
