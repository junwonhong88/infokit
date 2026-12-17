import {useState} from 'react';
import {Menu, X} from 'lucide-react';
import {CATEGORIES, type CategoryId} from '../config/catalog';
import type {AppRoute} from '../config/routes';

interface SiteHeaderProps {
  currentRoute: AppRoute;
  onNavigate: (path: string) => void;
}

export function SiteHeader({currentRoute, onNavigate}: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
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

        {/* 우측 액션 및 모바일 햄버거 버튼 */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="/tools"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/tools');
            }}
            className="hidden sm:inline-flex rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap shrink-0"
          >
            도구 찾아보기
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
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
