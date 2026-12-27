import {ArrowRightLeft} from 'lucide-react';

export interface ComparisonPreset {
  id: string;
  label: string;
}

export interface ComparisonRow {
  label: string;
  baseValue: string;
  altValue: string;
  deltaText: string;
  tone?: 'neutral' | 'positive' | 'negative';
}

export interface ScenarioComparisonCardProps {
  title: string;
  subtitle: string;
  presets?: ComparisonPreset[];
  activePresetId?: string;
  onSelectPreset?: (presetId: string) => void;
  baseLabel: string;
  basePrimary: string;
  baseSub?: string;
  altLabel: string;
  altPrimary: string;
  altSub?: string;
  deltaSummary: string;
  rows: ComparisonRow[];
  explanations: string[];
  disclaimer?: string;
}

export function ScenarioComparisonCard({
  title,
  subtitle,
  presets,
  activePresetId,
  onSelectPreset,
  baseLabel,
  basePrimary,
  baseSub,
  altLabel,
  altPrimary,
  altSub,
  deltaSummary,
  rows,
  explanations,
  disclaimer = '동일한 계산 엔진으로 두 조건을 나란히 비교한 참고용 시뮬레이션입니다.',
}: ScenarioComparisonCardProps) {
  return (
    <section
      aria-label={title}
      className="mt-6 rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-[0_1px_6px_rgba(38,59,83,0.05)] sm:p-6 print:hidden"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div className="min-w-0">
          <h4 className="flex items-center gap-2 text-base font-bold text-[#1E334A]">
            <ArrowRightLeft className="h-4 w-4 shrink-0 text-[#2B63B8]" aria-hidden="true" />
            <span>{title}</span>
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-[#64748B] sm:text-sm">{subtitle}</p>
        </div>

        {presets && presets.length > 0 && onSelectPreset && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="비교 조건 선택">
            {presets.map((preset) => {
              const active = preset.id === activePresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectPreset(preset.id)}
                  className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#263B53] bg-[#263B53] text-white'
                      : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#334155] hover:border-[#263B53] hover:bg-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Side-by-side summary cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <p className="text-xs font-semibold text-[#64748B]">{baseLabel}</p>
          <p className="mt-1.5 font-mono-num text-xl font-bold text-[#1E334A] sm:text-2xl">
            {basePrimary}
          </p>
          {baseSub && <p className="mt-1 text-xs text-[#64748B]">{baseSub}</p>}
        </div>

        <div className="rounded-xl border border-[#D5E4F7] bg-[#EEF4FC]/70 p-4">
          <p className="text-xs font-semibold text-[#2B63B8]">{altLabel}</p>
          <p className="mt-1.5 font-mono-num text-xl font-bold text-[#1E334A] sm:text-2xl">
            {altPrimary}
          </p>
          {altSub && <p className="mt-1 text-xs text-[#475569]">{altSub}</p>}
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-[#CFEAD9] bg-[#ECF7F2]/80 px-4 py-2.5 text-xs font-semibold text-[#1D4B43] sm:text-sm">
        {deltaSummary}
      </div>

      {/* Breakdown table */}
      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-[#E2E8F0]">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                <th className="px-3.5 py-2.5">비교 항목</th>
                <th className="px-3.5 py-2.5 text-right">{baseLabel}</th>
                <th className="px-3.5 py-2.5 text-right">{altLabel}</th>
                <th className="px-3.5 py-2.5 text-right">차이</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-[#FAFBFD]">
                  <td className="px-3.5 py-2.5 font-medium text-[#1E293B]">{row.label}</td>
                  <td className="px-3.5 py-2.5 text-right font-mono-num text-[#475569] whitespace-nowrap">
                    {row.baseValue}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-mono-num font-semibold text-[#1E334A] whitespace-nowrap">
                    {row.altValue}
                  </td>
                  <td
                    className={`px-3.5 py-2.5 text-right font-mono-num font-bold whitespace-nowrap ${
                      row.tone === 'positive'
                        ? 'text-[#1D6B4F]'
                        : row.tone === 'negative'
                          ? 'text-[#B91C1C]'
                          : 'text-[#2B63B8]'
                    }`}
                  >
                    {row.deltaText}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {explanations.length > 0 && (
        <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/80 p-4">
          <p className="text-xs font-bold text-[#1E334A]">차이가 발생한 이유</p>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
            {explanations.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2B63B8]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-3 text-[11px] text-[#64748B]">{disclaimer}</p>
    </section>
  );
}
