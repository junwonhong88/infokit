import {useEffect, useRef, useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  HelpCircle,
  Map,
  Menu,
  MessageSquare,
  Search,
  X,
} from 'lucide-react';
import {getCalculatorById} from '../config/calculatorMeta';
import {CATEGORIES, getCategoryLabel} from '../config/catalog';
import type {AppRoute} from '../config/routes';
import {searchAvailableTools} from '../utils/toolPreferences';
import {
  CATEGORY_COLOR_THEME,
  CATEGORY_ICON_MAP,
  ToolIconBadge,
} from './CategoryIcon';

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
  const toolCategories = CATEGORIES.filter((cat) => cat.id !== 'all');

  const activeCategoryId =
    currentRoute.type === 'category'
      ? currentRoute.categoryId
      : currentRoute.type === 'calculator'
        ? getCalculatorById(currentRoute.calculatorId).categoryId
        : null;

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
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md shadow-[0_1px_8px_rgba(38,59,83,0.04)] print:hidden"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:py-3">
        {/* 좌측: 영문·한글 병기 브랜드 로고 (PC·모바일 공통 표시) */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('/');
          }}
          aria-label="인포킷(infokit) 메인 페이지로 이동"
          className="flex items-center gap-2.5 rounded-lg py-0.5 whitespace-nowrap shrink-0 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40"
        >
          <img
            src="/favicon.svg"
            alt="인포킷(infokit) 로고"
            width={32}
            height={32}
            className="h-8 w-8 shrink-0 rounded-lg shadow-[0_1px_3px_rgba(38,59,83,0.12)]"
          />
          <span className="flex items-baseline gap-1.5 leading-none">
            <span className="text-[17px] font-extrabold tracking-tight text-[#263B53] sm:text-xl">
              infokit
            </span>
            <span className="text-xs font-bold text-[#4A647A] sm:text-sm">
              인포킷
            </span>
          </span>
        </a>

        {/* 중앙: PC 단일 줄 내비게이션 (전체 도구 + 7개 카테고리) */}
        <nav
          aria-label="주요 카테고리 메뉴"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1"
        >
          <a
            href="/tools"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/tools');
            }}
            aria-current={activeCategoryId === 'all' ? 'page' : undefined}
            className={`rounded-lg px-2 py-1.5 text-[13px] xl:px-2.5 xl:text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 ${
              activeCategoryId === 'all'
                ? 'bg-[#263B53] font-semibold text-white'
                : 'font-medium text-[#273444]/85 hover:bg-[#F4F6F8] hover:text-[#263B53]'
            }`}
          >
            전체 도구
          </a>
          {toolCategories.map((category) => {
            const isActive = activeCategoryId === category.id;
            return (
              <a
                key={category.id}
                href={category.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(category.path);
                }}
                aria-current={
                  currentRoute.type === 'category' && isActive ? 'page' : undefined
                }
                className={`rounded-lg px-2 py-1.5 text-[13px] xl:px-2.5 xl:text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 ${
                  isActive
                    ? 'bg-[#E8EFF5] font-semibold text-[#263B53]'
                    : 'font-medium text-[#273444]/85 hover:bg-[#F4F6F8] hover:text-[#263B53]'
                }`}
              >
                {category.label}
              </a>
            );
          })}
        </nav>

        {/* 우측: 검색 · 모바일 메뉴 */}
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
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap ${
              searchOpen
                ? 'border-[#263B53]/40 bg-[#E8EFF5] text-[#263B53]'
                : 'border-[#E2E8F0] bg-[#F4F6F8] text-[#273444] hover:border-[#CBD5E1] hover:bg-[#E8EFF5]/70'
            }`}
          >
            <Search className="h-4 w-4 shrink-0 text-[#263B53]" aria-hidden="true" />
            <span>검색</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-category-menu"
            aria-label={mobileMenuOpen ? '메뉴 닫기' : '전체 메뉴 열기'}
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#273444] transition-colors hover:bg-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 lg:hidden"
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
          className="border-t border-[#E2E8F0] bg-[#F4F6F8] px-4 py-4 sm:px-6"
        >
          <div className="mx-auto max-w-3xl">
            <label htmlFor="header-tool-search-input" className="sr-only">
              전체 도구 검색
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096]"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="header-tool-search-input"
                type="search"
                maxLength={80}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="계산기·도구 검색 (예: 4대보험, 연차수당, DSR, QR코드, JSON, URL)"
                className="w-full rounded-xl border border-[#CBD5E1] bg-white py-3 pl-11 pr-20 text-base text-[#273444] shadow-[0_2px_10px_rgba(38,59,83,0.06)] placeholder:text-[#718096]/80 focus:border-[#263B53] focus:outline-none focus:ring-4 focus:ring-[#E8EFF5] sm:text-sm"
              />
              <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label="검색어 지우기"
                    className="rounded-lg p-1.5 text-[#718096] hover:bg-[#F4F6F8] hover:text-[#273444]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[#718096] hover:bg-[#F4F6F8] hover:text-[#273444]"
                >
                  닫기
                </button>
              </div>
            </div>

            {trimmedQuery && (
              <div className="mt-3 max-h-80 overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-2 shadow-[0_8px_20px_-6px_rgba(38,59,83,0.12)]">
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-[#F4F6F8]">
                    {searchResults.map((tool) => {
                      const theme = CATEGORY_COLOR_THEME[tool.categoryId];
                      return (
                        <li key={tool.id}>
                          <a
                            href={tool.path ?? '/tools'}
                            onClick={(e) => {
                              e.preventDefault();
                              if (tool.path) handleNavClick(tool.path);
                            }}
                            className="flex items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 transition-colors hover:bg-[#F4F6F8]"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <ToolIconBadge
                                toolId={tool.id}
                                categoryId={tool.categoryId}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span className="text-sm font-bold text-[#273444]">
                                    {tool.name}
                                  </span>
                                  <span className="text-[#CBD5E1]">·</span>
                                  <span className={`font-semibold ${theme.textClass}`}>
                                    {getCategoryLabel(tool.categoryId)}
                                  </span>
                                </div>
                                <p className="mt-0.5 truncate text-xs text-[#718096]">
                                  {tool.description}
                                </p>
                              </div>
                            </div>
                            <ArrowRight
                              className="h-4 w-4 shrink-0 text-[#263B53]"
                              aria-hidden="true"
                            />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="px-4 py-5 text-center text-sm font-medium text-[#718096]">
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
          aria-label="모바일 전체 메뉴"
          className="border-t border-[#E2E8F0] bg-[#F4F6F8] px-4 py-3.5 lg:hidden"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2 sm:grid-cols-4">
            <a
              href="/tools"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('/tools');
              }}
              className={`flex min-h-[42px] items-center rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                currentRoute.type === 'category' && currentRoute.categoryId === 'all'
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#273444] hover:bg-[#E8EFF5]/50'
              }`}
            >
              전체 도구
            </a>
            {toolCategories.map((category) => {
              const isActive = activeCategoryId === category.id;
              const CatIcon = CATEGORY_ICON_MAP[category.id];
              const theme = CATEGORY_COLOR_THEME[category.id];
              return (
                <a
                  key={category.id}
                  href={category.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(category.path);
                  }}
                  className={`flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-[#263B53] bg-[#263B53] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#273444] hover:bg-[#E8EFF5]/50'
                  }`}
                >
                  <CatIcon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : theme.textClass}`}
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                  <span>{category.label}</span>
                </a>
              );
            })}
            <a
              href="/guide"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('/guide');
              }}
              className={`flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                currentRoute.type === 'guide'
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#273444] hover:bg-[#E8EFF5]/50'
              }`}
            >
              <BookOpen
                className={`h-4 w-4 shrink-0 ${currentRoute.type === 'guide' ? 'text-white' : 'text-[#4A647A]'}`}
                aria-hidden="true"
              />
              <span>생활정보</span>
            </a>
            <a
              href="/faq"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('/faq');
              }}
              className={`flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                currentRoute.type === 'faq'
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#273444] hover:bg-[#E8EFF5]/50'
              }`}
            >
              <HelpCircle
                className={`h-4 w-4 shrink-0 ${currentRoute.type === 'faq' ? 'text-white' : 'text-[#4A647A]'}`}
                aria-hidden="true"
              />
              <span>자주 묻는 질문</span>
            </a>
            <a
              href="/sitemap"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('/sitemap');
              }}
              className={`flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                currentRoute.type === 'sitemap'
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#273444] hover:bg-[#E8EFF5]/50'
              }`}
            >
              <Map
                className={`h-4 w-4 shrink-0 ${currentRoute.type === 'sitemap' ? 'text-white' : 'text-[#4A647A]'}`}
                aria-hidden="true"
              />
              <span>사이트맵</span>
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('/contact');
              }}
              className={`flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                currentRoute.type === 'info' && currentRoute.pageId === 'contact'
                  ? 'border-[#263B53] bg-[#263B53] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#273444] hover:bg-[#E8EFF5]/50'
              }`}
            >
              <MessageSquare
                className={`h-4 w-4 shrink-0 ${
                  currentRoute.type === 'info' && currentRoute.pageId === 'contact'
                    ? 'text-white'
                    : 'text-[#4A647A]'
                }`}
                aria-hidden="true"
              />
              <span>문의하기</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
