import {useState} from 'react';
import {ArrowLeft, Search, X} from 'lucide-react';
import {
  CATEGORIES,
  getCategoryById,
  getToolsByCategory,
  type CategoryId,
} from '../config/catalog';
import type {RecentToolEntry} from '../utils/toolPreferences';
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
      {/* 상단 경로 안내 및 홈 복귀 링크 */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <nav aria-label="현재 위치" className="flex items-center gap-2 text-xs text-slate-500">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-slate-900 hover:underline"
            >
              홈
            </a>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-slate-700">{category.label}</span>
          </nav>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {category.label}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {category.description}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            전체 {categoryTools.length}개 · 이용 가능 {availableCount}개 · 준비 중 {comingSoonCount}개
          </p>
        </div>

        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>홈으로 돌아가기</span>
        </a>
      </div>

      {/* 카테고리 빠른 전환 */}
      <div
        role="navigation"
        aria-label="카테고리 목록 전환"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {CATEGORIES.map((item) => {
          const isSelected = item.id === activeCategory;
          return (
            <a
              key={item.id}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
              }}
              className={`inline-flex min-h-[40px] items-center rounded-lg border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'border-blue-900 bg-blue-900 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </div>

      {/* 카테고리 내 검색 및 상태 필터 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`${category.label} 내 도구 검색`}
            aria-label={`${category.label} 내 도구 검색`}
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-9 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100 sm:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="검색어 지우기"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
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
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === option.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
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
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-6 py-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            조건에 맞는 도구를 찾지 못했습니다.
          </p>
          <p className="mt-1.5 text-sm text-slate-600">
            다른 검색어를 입력하거나 필터를 전체로 변경해 보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            필터 초기화
          </button>
        </div>
      )}
    </div>
  );
}
