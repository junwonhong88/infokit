import React from 'react';
import {AlertCircle} from 'lucide-react';
import {
  formatDecimalInputWithCommas,
  formatIntegerInputWithCommas,
} from '../utils/formatters';

interface PresetOption {
  label: string;
  value: string;
}

interface NumberInputFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  unit: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  allowDecimal?: boolean;
  allowNegative?: boolean;
  presets?: PresetOption[];
  rightAction?: React.ReactNode;
}

export function NumberInputField({
  id,
  label,
  value,
  onChange,
  unit,
  placeholder,
  helperText,
  error,
  allowDecimal = false,
  allowNegative = false,
  presets,
  rightAction,
}: NumberInputFieldProps) {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const formatted = allowDecimal
      ? formatDecimalInputWithCommas(raw, allowNegative)
      : formatIntegerInputWithCommas(raw, allowNegative);
    onChange(formatted);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-semibold text-[#273444]">
          {label}
        </label>
        {rightAction}
      </div>

      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode={allowDecimal ? 'decimal' : 'numeric'}
          maxLength={24}
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : helperText ? `${id}-helper` : undefined
          }
          className={`h-12 w-full rounded-xl border bg-white pl-4 pr-14 text-right text-base font-semibold text-[#273444] tabular-nums transition-all placeholder:font-normal placeholder:text-[#718096]/70 focus:outline-none focus:ring-4 ${
            error
              ? 'border-red-500 focus:border-red-600 focus:ring-red-100'
              : 'border-[#CBD5E1] focus:border-[#263B53] focus:ring-[#E8EFF5]'
          }`}
        />
        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-[#718096]">
          {unit}
        </span>
      </div>

      {presets && presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-xs text-[#718096]">빠른 입력:</span>
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange(preset.value)}
              className="rounded-lg border border-[#E2E8F0] bg-[#F4F6F8] px-2.5 py-1 text-xs font-semibold text-[#273444] transition-colors hover:border-[#263B53]/30 hover:bg-[#E8EFF5] hover:text-[#263B53] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263B53]/40 whitespace-nowrap shrink-0"
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      {error ? (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-sm font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={`${id}-helper`} className="text-xs leading-relaxed text-[#718096]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
