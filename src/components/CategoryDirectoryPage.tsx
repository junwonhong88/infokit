import {useState} from 'react';
import {ArrowLeft, Search, X} from 'lucide-react';
import {
  CATEGORIES,
  getCategoryById,
  getToolsByCategory,
  type CategoryId,
} from '../config/catalog';
import type {RecentToolEntry} from '../utils/toolPreferences';
import {toTrailingSlashPath} from '../config/routes';
import {
  CATEGORY_COLOR_THEME,
  CATEGORY_ICON_MAP,
  CategoryIconBadge,
} from './CategoryIcon';
import {SavedToolsSection} from './SavedToolsSection';
import {ToolCard} from './ToolCard';

interface CategoryDirectoryPageProps {
  activeCategory: CategoryId;
  onNavigate: (path: string) => void;
  favoriteToolIds?: string[];
  recentEntries?: RecentToolEntry[];
  onToggleFavorite?: (toolId: string) => void;
  onRemoveRecent?: (toolId: string) => void;
  onClearRecent?: () => void;
}

export function CategoryDirectoryPage({
  activeCategory,
  onNavigate,
  favoriteToolIds = [],
  recentEntries = [],
  onToggleFavorite,
  onRemoveRecent,
  onClearRecent,
}: CategoryDirectoryPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'coming_soon'>(
    'all'
  );

  const category = getCategoryById(activeCategory);
  const categoryTools = getToolsByCategory(activeCategory);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTools = categoryTools.filter((tool) => {
    if (statusFilter !== 'all' && tool.status !== statusFilter) {
      return false;
    }
    if (!normalizedQuery) return true;
    const targetText = [tool.name, tool.description, ...tool.keywords]
      .join(' ')
      .toLowerCase();
    return targetText.includes(normalizedQuery);
  });

  const availableCount = categoryTools.filter((t) => t.status === 'available').length;
  const comingSoonCount = categoryTools.filter((t) => t.status === 'coming_soon').length;

  return (
    <div className="space-y-8">
      {/* 상단 경로 안내 및 카테고리 헤더 카드 */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <CategoryIconBadge
              categoryId={activeCategory}
              size="lg"
              className="hidden sm:inline-flex mt-1"
            />
            <div>
              <nav aria-label="현재 위치" className="flex items-center gap-2 text-xs text-[#718096]">
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/');
                  }}
                  className="hover:text-[#263B53] hover:underline"
                >
                  홈
                </a>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#273444]">{category.label}</span>
              </nav>
              <div className="mt-2.5 flex items-center gap-3">
                <CategoryIconBadge
                  categoryId={activeCategory}
                  size="md"
                  className="sm:hidden"
                />
                <h1 className="text-2xl font-bold tracking-tight text-[#273444] sm:text-3xl">
                  {category.label}
                </h1>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#718096] sm:text-base">
                {category.description}
              </p>
              <p className="mt-3 text-xs font-medium text-[#718096] tabular-nums">
                전체 {categoryTools.length}개 · 이용 가능{' '}
                <span className="font-semibold text-[#638F8A]">{availableCount}개</span> · 준비 중{' '}
                {comingSoonCount}개
              </p>
            </div>
          </div>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] px-4 py-2.5 text-sm font-semibold text-[#273444] transition-colors hover:border-[#CBD5E1] hover:bg-[#E8EFF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            <span>홈으로 돌아가기</span>
          </a>
        </div>
      </div>

      {/* 카테고리 빠른 전환 */}
      <div
        role="navigation"
        aria-label="카테고리 목록 전환"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {CATEGORIES.map((item) => {
          const isSelected = item.id === activeCategory;
          const CatIcon = CATEGORY_ICON_MAP[item.id];
          const theme = CATEGORY_COLOR_THEME[item.id];
          return (
            <a
              key={item.id}
              href={toTrailingSlashPath(item.path)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
              }}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'border-[#263B53] bg-[#263B53] text-white shadow-[0_2px_8px_rgba(38,59,83,0.18)]'
                  : 'border-[#E2E8F0] bg-white text-[#273444] hover:border-[#CBD5E1] hover:bg-[#F4F6F8]'
              }`}
            >
              <CatIcon
                className={`h-4 w-4 shrink-0 ${isSelected ? 'text-white' : theme.textClass}`}
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>

      {/* 카테고리 내 검색 및 상태 필터 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096]"
            aria-hidden="true"
          />
          <input
            type="search"
            maxLength={80}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`${category.label} 내 도구 검색`}
            aria-label={`${category.label} 내 도구 검색`}
            className="w-full rounded-xl border border-[#CBD5E1] bg-white py-3 pl-11 pr-10 text-base text-[#273444] shadow-[0_1px_3px_rgba(38,59,83,0.04)] placeholder:text-[#718096]/80 focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5] sm:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="검색어 지우기"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#718096] hover:bg-[#F4F6F8] hover:text-[#273444]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white p-1 self-start shadow-[0_1px_2px_rgba(38,59,83,0.03)]">
          {(
            [
              {id: 'all', label: '전체'},
              {id: 'available', label: '이용 가능'},
              {id: 'coming_soon', label: '준비 중'},
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setStatusFilter(option.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === option.id
                  ? 'bg-[#263B53] text-white'
                  : 'text-[#718096] hover:bg-[#F4F6F8] hover:text-[#273444]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* 전체 도구 화면에서는 즐겨찾기·최근 사용 기록 섹션 함께 제공 */}
      {activeCategory === 'all' &&
        onToggleFavorite &&
        onRemoveRecent &&
        onClearRecent && (
          <SavedToolsSection
            favoriteToolIds={favoriteToolIds}
            recentEntries={recentEntries}
            onToggleFavorite={onToggleFavorite}
            onRemoveRecent={onRemoveRecent}
            onClearRecent={onClearRecent}
            onNavigate={onNavigate}
          />
        )}

      {/* 도구 카드 목록 */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              onNavigate={onNavigate}
              isFavorite={favoriteToolIds.includes(tool.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white px-6 py-12 text-center shadow-[0_1px_3px_rgba(38,59,83,0.04)]">
          <p className="text-base font-semibold text-[#273444]">
            조건에 맞는 도구를 찾지 못했습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#718096]">
            다른 검색어를 입력하거나 필터를 전체로 변경해 보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] px-4 py-2.5 text-xs font-semibold text-[#263B53] transition-colors hover:bg-[#E8EFF5]"
          >
            필터 초기화
          </button>
        </div>
      )}

      {activeCategory === 'life-calc' && (
        <section
          aria-labelledby="life-text-dev-heading"
          className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_4px_rgba(38,59,83,0.04)] sm:p-7"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-4">
            <div>
              <h2 id="life-text-dev-heading" className="text-lg font-bold text-[#273444]">
                함께 쓰는 텍스트·개발 유틸리티 (5종)
              </h2>
              <p className="mt-1 text-xs text-[#718096]">
                QR코드 생성, 비밀번호 생성, 텍스트 비교, JSON 검사, URL 변환 도구도 브라우저에서 바로 이용할 수 있습니다.
              </p>
            </div>
            <a
              href="/category/text-dev/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/category/text-dev');
              }}
              className="text-xs font-semibold text-[#3975C6] hover:underline whitespace-nowrap"
            >
              텍스트·개발 전체 보기
            </a>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {getToolsByCategory('text-dev')
              .filter((tool) => tool.status === 'available' && tool.path)
              .map((tool) => (
                <a
                  key={tool.id}
                  href={tool.path ? toTrailingSlashPath(tool.path) : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    if (tool.path) onNavigate(tool.path);
                  }}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-colors hover:border-[#3975C6]/45 hover:bg-white"
                >
                  <p className="text-sm font-bold text-[#273444]">{tool.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#718096] line-clamp-2">
                    {tool.description}
                  </p>
                </a>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
