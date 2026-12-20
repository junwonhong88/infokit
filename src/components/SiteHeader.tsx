import {useState} from 'react';
import {Menu, X} from 'lucide-react';
import type {AppRoute} from '../config/routes';

interface SiteHeaderProps {
  currentRoute: AppRoute;
  onNavigate: (path: string) => void;
}

const PRIMARY_NAV_ITEMS = [
  {id: 'tools', label: '전체 도구', path: '/tools'},
  {id: 'categories', label: '카테고리', path: '/#categories'},
  {id: 'guide', label: '생활정보', path: '/guide'},
  {id: 'about', label: '소개', path: '/about'},
] as const;

export function SiteHeader({currentRoute, onNavigate}: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isNavItemActive = (id: (typeof PRIMARY_NAV_ITEMS)[number]['id']) => {
    if (id === 'tools') {
      return currentRoute.type === 'category' && currentRoute.categoryId === 'all';
    }
    if (id === 'categories') {
      return (
        (currentRoute.type === 'category' && currentRoute.categoryId !== 'all') ||
        currentRoute.type === 'calculator'
      );
    }
    if (id === 'guide') {
      return currentRoute.type === 'guide';
    }
    if (id === 'about') {
      return currentRoute.type === 'info' && currentRoute.pageId === 'about';
    }
    return false;
  };

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* 좌측: 영문·한글 병기 브랜드 로고 (PC·모바일 공통 표시) */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('/');
          }}
          aria-label="인포킷(infokit) 홈으로 이동"
          className="inline-flex items-center gap-2.5 rounded-lg py-1 whitespace-nowrap shrink-0 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40"
        >
          <img
            src="/favicon.svg"
            alt="인포킷(infokit) 로고"
            width={30}
            height={30}
            className="h-[30px] w-[30px] shrink-0 rounded-lg"
          />
          <span className="flex items-baseline gap-1.5 leading-none">
            <span className="text-[18px] font-extrabold tracking-tight text-[#1E334A]">
              infokit
            </span>
            <span className="text-xs font-bold text-[#4A647A] sm:text-[13px]">
              인포킷
            </span>
          </span>
        </a>

        {/* 우측: 4개 핵심 내비게이션 (PC) */}
        <nav
          aria-label="주 메뉴"
          className="hidden md:flex items-center gap-7"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item.id);
            return (
              <a
                key={item.id}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.path);
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 text-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40 rounded ${
                  active
                    ? 'font-bold text-[#1E334A]'
                    : 'font-medium text-[#475569] hover:text-[#1E334A]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[2px] h-0.5 rounded-full bg-[#3975C6]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* 모바일 햄버거 버튼 */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-main-menu"
          aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#1E334A] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40 md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* 모바일 햄버거 메뉴 */}
      {mobileMenuOpen && (
        <nav
          id="mobile-main-menu"
          aria-label="모바일 주 메뉴"
          className="border-t border-[#E2E8F0] bg-white px-4 py-3 md:hidden"
        >
          <ul className="mx-auto max-w-6xl divide-y divide-[#F1F5F9]">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item.id);
              return (
                <li key={item.id}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.path);
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center justify-between px-2 py-2.5 text-sm transition-colors ${
                      active
                        ? 'font-bold text-[#3975C6]'
                        : 'font-medium text-[#273444] hover:text-[#1E334A]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
            <li>
              <a
                href="/faq"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('/faq');
                }}
                className="flex min-h-[44px] items-center px-2 py-2.5 text-sm font-medium text-[#64748B] hover:text-[#1E334A]"
              >
                자주 묻는 질문 (FAQ)
              </a>
            </li>
            <li>
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('/contact');
                }}
                className="flex min-h-[44px] items-center px-2 py-2.5 text-sm font-medium text-[#64748B] hover:text-[#1E334A]"
              >
                문의하기
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
