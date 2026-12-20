import {sanitizeInternalPath, sanitizePlainText} from './security';

export const CALCULATION_HISTORY_STORAGE_KEY = 'infokit_calculation_history_v1';
export const CALCULATION_HISTORY_EVENT = 'infokit:calculation-history-updated';
export const MAX_CALCULATION_HISTORY = 20;

export interface CalculationHistoryEntry {
  id: string;
  path: string;
  title: string;
  primaryLabel: string;
  primaryValue: string;
  calculatedAt: number;
}

export function sanitizeCalculationHistory(raw: unknown): CalculationHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const valid: CalculationHistoryEntry[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const c = item as Partial<CalculationHistoryEntry>;
    const safePath = typeof c.path === 'string' ? sanitizeInternalPath(c.path) : '';
    if (
      typeof c.id === 'string' &&
      safePath &&
      typeof c.title === 'string' &&
      typeof c.primaryLabel === 'string' &&
      typeof c.primaryValue === 'string' &&
      typeof c.calculatedAt === 'number' &&
      Number.isFinite(c.calculatedAt)
    ) {
      valid.push({
        id: sanitizePlainText(c.id, 48),
        path: safePath,
        title: sanitizePlainText(c.title, 120),
        primaryLabel: sanitizePlainText(c.primaryLabel, 120),
        primaryValue: sanitizePlainText(c.primaryValue, 120),
        calculatedAt: c.calculatedAt,
      });
    }
  }

  return valid
    .sort((a, b) => b.calculatedAt - a.calculatedAt)
    .slice(0, MAX_CALCULATION_HISTORY);
}

export function loadCalculationHistory(): CalculationHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CALCULATION_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeCalculationHistory(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveCalculationHistory(entries: CalculationHistoryEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    const sanitized = sanitizeCalculationHistory(entries);
    window.localStorage.setItem(CALCULATION_HISTORY_STORAGE_KEY, JSON.stringify(sanitized));
    window.dispatchEvent(new CustomEvent(CALCULATION_HISTORY_EVENT));
  } catch {
    // 프라이빗 브라우징 등 localStorage 비활성 환경 무시
  }
}

export function recordCalculationHistory(entry: {
  path: string;
  title: string;
  primaryLabel: string;
  primaryValue: string;
}): CalculationHistoryEntry[] {
  const current = loadCalculationHistory();
  const latest = current[0];
  if (
    latest &&
    latest.path === entry.path &&
    latest.title === entry.title &&
    latest.primaryValue === entry.primaryValue
  ) {
    return current;
  }

  const nextEntry: CalculationHistoryEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    path: entry.path,
    title: entry.title,
    primaryLabel: entry.primaryLabel,
    primaryValue: entry.primaryValue,
    calculatedAt: Date.now(),
  };

  const next = [nextEntry, ...current].slice(0, MAX_CALCULATION_HISTORY);
  saveCalculationHistory(next);
  return next;
}

export function removeCalculationHistoryEntry(id: string): CalculationHistoryEntry[] {
  const next = loadCalculationHistory().filter((item) => item.id !== id);
  saveCalculationHistory(next);
  return next;
}

export function clearCalculationHistory(): CalculationHistoryEntry[] {
  saveCalculationHistory([]);
  return [];
}
