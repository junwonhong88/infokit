import {useState} from 'react';
import {ArrowRight, Search, X} from 'lucide-react';
import {
  COMMON_TOOLS_CATALOG,
  COMMON_TOOL_CATEGORIES,
} from '../config/commonToolsCatalog';

export function GlobalCommonHubPage({onNavigate}: {onNavigate: (path: string) => void}) {
  const [query, setQuery] = useState('');
  const trimmed = query.trim().toLowerCase();

  const filtered = trimmed
    ? COMMON_TOOLS_CATALOG.filter(
        (t) =>
          t.name.toLowerCase().includes(trimmed) ||
          t.shortDesc.toLowerCase().includes(trimmed) ||
          t.keywords.some((k) => k.toLowerCase().includes(trimmed))
      )
    : COMMON_TOOLS_CATALOG;

  return (
    <div className="space-y-10">
      <section className="mx-auto max-w-2xl pt-2 text-center sm:pt-4">
        <p className="text-xs font-semibold text-[#2B63B8]">infokit Global Utility Suite</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1E334A] sm:text-4xl">
          Global Common Calculators
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
          35 free browser-based calculators for math, leap-year-safe dates, SI &amp; Imperial unit conversions, everyday finance, and live ECB currency exchange.
        </p>

        <div className="relative mt-6 text-left">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search currency, percentage, age, kg to lb, compound interest…"
            className="w-full rounded-xl border border-[#CBD5E1] bg-white py-3.5 pl-12 pr-11 text-base text-[#1E293B] focus:border-[#2B63B8] focus:outline-none focus:ring-4 focus:ring-[#2B63B8]/12"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {COMMON_TOOL_CATEGORIES.map((cat) => {
        const items = filtered.filter((t) => t.category === cat.id);
        if (items.length === 0) return null;
        return (
          <section key={cat.id} className="space-y-4">
            <div className="border-b border-[#E2E8F0] pb-3">
              <h2 className="text-lg font-bold text-[#1E334A] sm:text-xl">{cat.label}</h2>
              <p className="mt-1 text-xs text-[#64748B] sm:text-sm">{cat.description}</p>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((tool) => (
                <a
                  key={tool.id}
                  href={tool.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(tool.path);
                  }}
                  className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_24px_-10px_rgba(30,51,74,0.10)]"
                >
                  <div>
                    <h3 className="text-base font-bold text-[#1E334A] group-hover:text-[#2B63B8]">
                      {tool.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                      {tool.shortDesc}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2B63B8]">
                    Open calculator <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </a>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
