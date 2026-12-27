import {useState} from 'react';
import {Menu, X} from 'lucide-react';
import {
  getCountryHomePath,
  getGlobalInfoPath,
  type GlobalCountryCode,
  type GlobalLocaleCode,
} from '../config/globalCountries';
import {getUiDictionary} from '../config/globalTranslations';
import {
  getCountryForRoute,
  getLocaleForRoute,
  toTrailingSlashPath,
  type AppRoute,
} from '../config/routes';
import {CountrySwitcher} from './CountrySwitcher';

interface SiteHeaderProps {
  currentRoute: AppRoute;
  onNavigate: (path: string) => void;
}

const KR_PRIMARY_NAV_ITEMS = [
  {id: 'tools', label: '전체 도구', path: '/tools'},
  {id: 'categories', label: '카테고리', path: '/#categories'},
  {id: 'favorites', label: '즐겨찾기', path: '/#saved'},
] as const;

export function SiteHeader({currentRoute, onNavigate}: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activeCountry: GlobalCountryCode = getCountryForRoute(currentRoute);
  const activeLocale: GlobalLocaleCode = getLocaleForRoute(currentRoute);
  const isRegional = activeCountry !== 'kr';
  const dict = getUiDictionary(activeCountry, activeLocale);

  const brandHref = isRegional
    ? getCountryHomePath(activeCountry, activeLocale)
    : '/';

  const navItems = isRegional
    ? [
        {
          id: 'calculators',
          label: dict.nav.calculators,
          path: `${brandHref}#global-categories`,
          active:
            currentRoute.type === 'global-home' || currentRoute.type === 'global-tool',
        },
        {
          id: 'about',
          label: dict.nav.about,
          path: getGlobalInfoPath(activeCountry, 'about', activeLocale),
          active:
            currentRoute.type === 'global-info' && currentRoute.pageId === 'about',
        },
        {
          id: 'contact',
          label: dict.nav.contact,
          path: getGlobalInfoPath(activeCountry, 'contact', activeLocale),
          active:
            currentRoute.type === 'global-info' && currentRoute.pageId === 'contact',
        },
      ]
    : KR_PRIMARY_NAV_ITEMS.map((item) => ({
        ...item,
        active:
          item.id === 'tools'
            ? currentRoute.type === 'category' && currentRoute.categoryId === 'all'
            : item.id === 'categories'
              ? (currentRoute.type === 'category' && currentRoute.categoryId !== 'all') ||
                currentRoute.type === 'calculator' ||
                currentRoute.type === 'platform-category' ||
                currentRoute.type === 'excel-tool' ||
                currentRoute.type === 'docs-tool' ||
                currentRoute.type === 'file-studio-hub' ||
                currentRoute.type === 'file-studio-tool'
              : false,
      }));

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href={brandHref}
          onClick={(e) => {
            e.preventDefault();
            handleNavClick(brandHref);
          }}
          aria-label={
            isRegional
              ? `infokit ${dict.brandSubtitle} ${dict.nav.home}`
              : '인포킷(infokit) 홈으로 이동'
          }
          className="inline-flex items-center gap-2.5 rounded-lg py-1 whitespace-nowrap shrink-0 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40"
        >
          <img
            src="/favicon.svg"
            alt={isRegional ? `infokit ${dict.brandSubtitle}` : '인포킷(infokit) 로고'}
            width={30}
            height={30}
            className="h-[30px] w-[30px] shrink-0 rounded-lg"
          />
          <span className="flex items-baseline gap-1.5 leading-none">
            <span className="text-[18px] font-extrabold tracking-tight text-[#1E334A]">
              infokit
            </span>
            <span className="text-xs font-bold text-[#4A647A] sm:text-[13px]">
              {isRegional ? dict.brandSubtitle : '인포킷'}
            </span>
          </span>
        </a>

        <div className="flex items-center gap-3 md:gap-6">
          <nav
            aria-label={dict.nav.mainMenuLabel}
            className="hidden md:flex items-center gap-7"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={toTrailingSlashPath(item.path)}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.path);
                }}
                aria-current={item.active ? 'page' : undefined}
                className={`relative py-1 text-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40 rounded ${
                  item.active
                    ? 'font-bold text-[#1E334A]'
                    : 'font-medium text-[#475569] hover:text-[#1E334A]'
                }`}
              >
                {item.label}
                {item.active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[2px] h-0.5 rounded-full bg-[#3975C6]"
                  />
                )}
              </a>
            ))}
          </nav>

          <CountrySwitcher
            activeCountry={activeCountry}
            activeLocale={activeLocale}
            onSelectCountry={(_code, _locale, targetPath) => handleNavClick(targetPath)}
          />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-main-menu"
            aria-label={mobileMenuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#1E334A] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3975C6]/40 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-main-menu"
          aria-label={dict.nav.mobileMenuLabel}
          className="border-t border-[#E2E8F0] bg-white px-4 py-3 md:hidden"
        >
          <ul className="mx-auto max-w-6xl divide-y divide-[#F1F5F9]">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={toTrailingSlashPath(item.path)}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.path);
                  }}
                  aria-current={item.active ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center justify-between px-2 py-2.5 text-sm transition-colors ${
                    item.active
                      ? 'font-bold text-[#3975C6]'
                      : 'font-medium text-[#273444] hover:text-[#1E334A]'
                  }`}
                >
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
            {!isRegional && (
              <>
                <li>
                  <a
                    href="/faq/"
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
                    href="/contact/"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick('/contact');
                    }}
                    className="flex min-h-[44px] items-center px-2 py-2.5 text-sm font-medium text-[#64748B] hover:text-[#1E334A]"
                  >
                    문의하기
                  </a>
                </li>
              </>
            )}
          </ul>
          <CountrySwitcher
            variant="mobile"
            activeCountry={activeCountry}
            activeLocale={activeLocale}
            onSelectCountry={(_code, _locale, targetPath) => handleNavClick(targetPath)}
          />
        </nav>
      )}
    </header>
  );
}
