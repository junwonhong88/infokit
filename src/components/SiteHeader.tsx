import {useEffect, useRef, useState} from 'react';
import {ArrowRight, Menu, Search, X} from 'lucide-react';
import {CATEGORIES, getCategoryLabel, type CategoryId} from '../config/catalog';
import type {AppRoute} from '../config/routes';
import {searchAvailableTools} from '../utils/toolPreferences';

interface SiteHeaderProps {
  currentRoute: AppRoute;
  onNavigate: (path: string) => void;
}

export function SiteHeader({currentRoute, onNavigate}: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const trimmedQuery = searchQuery.trim();
  const searchResults = searchAvailableTools(searchQuery);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [searchOpen]);

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setSearchQuery('');
    onNavigate(path);
  };

  return (
    <header ref={headerRef} className="border-b border-slate-200 bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:gap-6 sm:px-6">
        {/* 왼쪽: infokit 로고 심볼 + 서비스명 (클릭 시 메인 페이지 이동) */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('/');
          }}
          aria-label="infokit 메인 페이지로 이동"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 sm:text-xl"
        >
          <img
            src="/favicon.svg"
            alt="infokit 로고"
            width={32}
            height={32}
            className="h-8 w-8 shrink-0 rounded-lg"
          />
          <span>infokit</span>
        </a>

        {/* PC 가로형 카테고리 메뉴 */}
        <nav
          aria-label="카테고리 메뉴"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          {CATEGORIES.map((category) => {
            const isActive =
              currentRoute.type === 'category' &&
              currentRoute.categoryId === category.id;
            return (
              <a
                key={category.id}
                href={category.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(category.path);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`transition-colors whitespace-nowrap shrink-0 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  isActive
                    ? 'font-semibold text-blue-900 underline decoration-2 underline-offset-8'
                    : ''
                }`}
              >
                {category.label}
              </a>
            );
          })}
        </nav>

        {/* 우측 액션: 전체 도구 검색, 도구 찾아보기, 모바일 메뉴 */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen((prev) => !prev);
            }}
            aria-expanded={searchOpen}
            aria-controls="header-global-search"
            aria-label={searchOpen ? '전체 도구 검색 닫기' : '전체 도구 검색 열기'}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap ${
              searchOpen
                ? 'border-blue-700 bg-blue-50 text-blue-900'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>검색</span>
          </button>

          <a
            href="/tools"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/tools');
            }}
            className="hidden sm:inline-flex min-h-[40px] items-center rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap shrink-0"
          >
            도구 찾아보기
          </a>

          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-category-menu"
            aria-label={mobileMenuOpen ? '메뉴 닫기' : '카테고리 메뉴 열기'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* 상단 전체 도구 검색 패널 (PC/모바일 공통) */}
      {searchOpen && (
        <div
          id="header-global-search"
          className="border-t border-slate-200 bg-slate-50 px-4 py-4 sm:px-6"
        >
          <div className="mx-auto max-w-3xl">
            <label htmlFor="header-tool-search-input" className="sr-only">
              전체 도구 검색
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="header-tool-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="계산기 이름, 설명, 카테고리로 검색하세요 (예: 시급, 주휴수당, 퇴직금)"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-20 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100 sm:text-sm"
              />
              <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label="검색어 지우기"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="rounded-md px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  닫기
                </button>
              </div>
            </div>

            {trimmedQuery && (
              <div className="mt-3 rounded-xl border border-slate-200 bg-white p-2 shadow-xs">
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-slate-100">
                    {searchResults.map((tool) => (
                      <li key={tool.id}>
                        <a
                          href={tool.path ?? '/tools'}
                          onClick={(e) => {
                            e.preventDefault();
                            if (tool.path) handleNavClick(tool.path);
                          }}
                          className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-blue-50/60"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-slate-900">
                                {tool.name}
                              </span>
                              <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-900">
                                {getCategoryLabel(tool.categoryId)}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-xs text-slate-600">
                              {tool.description}
                            </p>
                          </div>
                          <ArrowRight
                            className="h-4 w-4 shrink-0 text-blue-900"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-4 py-5 text-center text-sm font-medium text-slate-600">
                    검색 결과가 없습니다.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 모바일 햄버거 메뉴 */}
      {mobileMenuOpen && (
        <nav
          id="mobile-category-menu"
          aria-label="모바일 카테고리 메뉴"
          className="border-t border-slate-200 bg-slate-50 px-4 py-3 lg:hidden"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 sm:grid-cols-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('/');
              }}
              className={`flex min-h-[44px] items-center rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                currentRoute.type === 'home'
                  ? 'border-blue-900 bg-blue-900 text-white'
                  : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-100'
              }`}
            >
              홈 (infokit)
            </a>
            {CATEGORIES.map((category: {id: CategoryId; path: string; label: string}) => {
              const isActive =
                currentRoute.type === 'category' &&
                currentRoute.categoryId === category.id;
              return (
                <a
                  key={category.id}
                  href={category.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(category.path);
                  }}
                  className={`flex min-h-[44px] items-center rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-blue-900 bg-blue-900 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {category.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
