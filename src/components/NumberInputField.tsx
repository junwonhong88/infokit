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
  presets,
  rightAction,
}: NumberInputFieldProps) {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const formatted = allowDecimal
      ? formatDecimalInputWithCommas(raw)
      : formatIntegerInputWithCommas(raw);
    onChange(formatted);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-semibold text-slate-900">
          {label}
        </label>
        {rightAction}
      </div>

      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode={allowDecimal ? 'decimal' : 'numeric'}
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : helperText ? `${id}-helper` : undefined
          }
          className={`w-full rounded-lg border bg-white py-3.5 pl-4 pr-14 text-right text-base font-medium text-slate-900 tabular-nums transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            error
              ? 'border-red-500 focus:border-red-600 focus:ring-red-100'
              : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
          }`}
        />
        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-500">
          {unit}
        </span>
      </div>

      {presets && presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <span className="text-xs text-slate-500">빠른 입력:</span>
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange(preset.value)}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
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
        <p id={`${id}-helper`} className="text-xs leading-relaxed text-slate-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
