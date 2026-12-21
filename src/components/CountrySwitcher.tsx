import {useEffect, useRef, useState} from 'react';
import {Check, ChevronDown, Globe} from 'lucide-react';
import {
  GLOBAL_COUNTRIES,
  GLOBAL_COUNTRY_ORDER,
  GLOBAL_LOCALES,
  getCountryHomePath,
  resolveLocaleForCountry,
  type GlobalCountryCode,
  type GlobalLocaleCode,
} from '../config/globalCountries';
import {getUiDictionary} from '../config/globalTranslations';
import {saveCountryPreference} from '../utils/geoDetection';

interface CountrySwitcherProps {
  activeCountry: GlobalCountryCode;
  activeLocale?: GlobalLocaleCode;
  onSelectCountry: (
    country: GlobalCountryCode,
    locale: GlobalLocaleCode,
    targetPath: string
  ) => void;
  variant?: 'header' | 'mobile';
}

export function CountrySwitcher({
  activeCountry,
  activeLocale,
  onSelectCountry,
  variant = 'header',
}: CountrySwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const resolvedLocale = resolveLocaleForCountry(activeCountry, activeLocale);
  const current = GLOBAL_COUNTRIES[activeCountry];
  const currentLocaleMeta = GLOBAL_LOCALES[resolvedLocale];
  const dict = getUiDictionary(activeCountry, resolvedLocale);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleChoose = (code: GlobalCountryCode, locale?: GlobalLocaleCode) => {
    setOpen(false);
    const nextLocale = resolveLocaleForCountry(code, locale);
    saveCountryPreference(code, nextLocale);
    const targetPath = code === 'kr' ? '/' : getCountryHomePath(code, nextLocale);
    onSelectCountry(code, nextLocale, targetPath);
  };

  if (variant === 'mobile') {
    return (
      <div className="pt-3 mt-2 border-t border-[#E2E8F0]">
        <p className="px-2 pb-2 text-xs font-semibold text-[#64748B] flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{dict.switcherTitle}</span>
        </p>
        <div className="grid grid-cols-1 gap-1 max-h-72 overflow-y-auto pr-1">
          {GLOBAL_COUNTRY_ORDER.map((code) => {
            const item = GLOBAL_COUNTRIES[code];
            const isActiveCountry = code === activeCountry;
            const targetPath = code === 'kr' ? '/' : item.homePath;
            const hasMultipleLocales = item.supportedLocales.length > 1;
            return (
              <div
                key={code}
                className={`rounded-lg ${
                  isActiveCountry
                    ? 'bg-[#EEF4FC] border border-[#D5E4F7]'
                    : 'hover:bg-[#F8FAFC]'
                }`}
              >
                <a
                  href={targetPath}
                  onClick={(e) => {
                    e.preventDefault();
                    handleChoose(code, item.defaultLocale);
                  }}
                  aria-current={isActiveCountry ? 'true' : undefined}
                  className={`flex min-h-[44px] items-center justify-between px-3 py-2 text-sm transition-colors ${
                    isActiveCountry
                      ? 'font-bold text-[#1E334A]'
                      : 'font-medium text-[#475569] hover:text-[#1E334A]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="text-base leading-none">
                      {item.flag}
                    </span>
                    <span>{item.nativeName}</span>
                    <span className="text-xs font-normal text-[#64748B]">
                      {item.languageDisplay}
                    </span>
                  </span>
                  {isActiveCountry && !hasMultipleLocales && (
                    <Check className="h-4 w-4 text-[#2B63B8]" aria-hidden="true" />
                  )}
                </a>
                {hasMultipleLocales && (
                  <div className="flex gap-1.5 px-3 pb-2.5">
                    {item.supportedLocales.map((loc) => {
                      const locMeta = GLOBAL_LOCALES[loc];
                      const locPath = getCountryHomePath(code, loc);
                      const isActiveLoc = isActiveCountry && resolvedLocale === loc;
                      return (
                        <a
                          key={loc}
                          href={locPath}
                          onClick={(e) => {
                            e.preventDefault();
                            handleChoose(code, loc);
                          }}
                          className={`inline-flex min-h-[34px] items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                            isActiveLoc
                              ? 'border-[#2B63B8] bg-white text-[#2B63B8]'
                              : 'border-[#CBD5E1] bg-white/80 text-[#475569]'
                          }`}
                        >
                          <span>{locMeta.nativeLabel}</span>
                          {isActiveLoc && <Check className="h-3 w-3" aria-hidden="true" />}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={dict.switcherAriaLabel}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs font-semibold text-[#1E334A] transition-colors hover:border-[#CBD5E1] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B63B8]/40 whitespace-nowrap"
      >
        <span aria-hidden="true" className="text-sm leading-none">
          {current.flag}
        </span>
        <span className="hidden sm:inline">
          {current.code.toUpperCase()}
          {current.supportedLocales.length > 1 ? ` · ${currentLocaleMeta.shortLabel}` : ''}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#64748B] transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={dict.switcherAriaLabel}
          className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-[0_12px_28px_-8px_rgba(30,51,74,0.16)]"
        >
          <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
            {dict.switcherTitle}
          </p>
          <div className="max-h-96 overflow-y-auto pr-0.5 space-y-0.5">
            {GLOBAL_COUNTRY_ORDER.map((code) => {
              const item = GLOBAL_COUNTRIES[code];
              const isActiveCountry = code === activeCountry;
              const targetPath = code === 'kr' ? '/' : item.homePath;
              const hasMultipleLocales = item.supportedLocales.length > 1;
              return (
                <div
                  key={code}
                  className={`rounded-lg transition-colors ${
                    isActiveCountry ? 'bg-[#EEF4FC]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <a
                    role="option"
                    aria-selected={isActiveCountry}
                    href={targetPath}
                    onClick={(e) => {
                      e.preventDefault();
                      handleChoose(code, item.defaultLocale);
                    }}
                    className={`flex min-h-[40px] items-center justify-between gap-2 px-2.5 py-2 text-xs ${
                      isActiveCountry
                        ? 'font-bold text-[#1E334A]'
                        : 'font-medium text-[#334155] hover:text-[#1E334A]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span aria-hidden="true" className="text-base leading-none shrink-0">
                        {item.flag}
                      </span>
                      <span className="min-w-0 truncate">
                        <span className="block truncate">{item.nativeName}</span>
                        <span className="block truncate text-[11px] font-normal text-[#64748B]">
                          {item.languageDisplay} · {item.currency.code}
                        </span>
                      </span>
                    </span>
                    {isActiveCountry && !hasMultipleLocales && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#2B63B8]" aria-hidden="true" />
                    )}
                  </a>
                  {hasMultipleLocales && (
                    <div className="flex gap-1.5 px-2.5 pb-2">
                      {item.supportedLocales.map((loc) => {
                        const locMeta = GLOBAL_LOCALES[loc];
                        const locPath = getCountryHomePath(code, loc);
                        const isActiveLoc = isActiveCountry && resolvedLocale === loc;
                        return (
                          <a
                            key={loc}
                            href={locPath}
                            onClick={(e) => {
                              e.preventDefault();
                              handleChoose(code, loc);
                            }}
                            className={`inline-flex min-h-[28px] items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                              isActiveLoc
                                ? 'border-[#2B63B8] bg-white text-[#2B63B8]'
                                : 'border-[#CBD5E1] bg-white/80 text-[#475569] hover:border-[#94A3B8]'
                            }`}
                          >
                            <span>{locMeta.nativeLabel}</span>
                            {isActiveLoc && <Check className="h-3 w-3" aria-hidden="true" />}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
