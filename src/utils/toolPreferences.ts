import {TOOLS_CATALOG, getCategoryLabel, type ToolItem} from '../config/catalog';
import type {CalculatorId} from '../types/calculator';

export const FAVORITE_TOOLS_STORAGE_KEY = 'infokit_favorite_tools_v1';
export const RECENT_TOOLS_STORAGE_KEY = 'infokit_recent_tools_v1';
export const MAX_RECENT_TOOLS = 20;

export interface RecentToolEntry {
  toolId: string;
  visitedAt: number;
}

export const AVAILABLE_TOOLS: ToolItem[] = TOOLS_CATALOG.filter(
  (tool) => tool.status === 'available' && Boolean(tool.path)
);

const AVAILABLE_TOOL_MAP = new Map<string, ToolItem>(
  AVAILABLE_TOOLS.map((tool) => [tool.id, tool])
);

const AVAILABLE_TOOL_BY_CALC_ID = new Map<CalculatorId, ToolItem>(
  AVAILABLE_TOOLS.filter((tool): tool is ToolItem & {calculatorId: CalculatorId} =>
    Boolean(tool.calculatorId)
  ).map((tool) => [tool.calculatorId, tool])
);

export function getAvailableToolById(toolId: string): ToolItem | undefined {
  return AVAILABLE_TOOL_MAP.get(toolId);
}

export function getAvailableToolByCalculatorId(
  calculatorId: CalculatorId
): ToolItem | undefined {
  return AVAILABLE_TOOL_BY_CALC_ID.get(calculatorId);
}

export function searchAvailableTools(rawQuery: string): ToolItem[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];

  return AVAILABLE_TOOLS.filter((tool) => {
    const categoryName = getCategoryLabel(tool.categoryId);
    const searchable = [tool.name, tool.description, categoryName, ...tool.keywords]
      .join(' ')
      .toLowerCase();
    return searchable.includes(query);
  });
}

export function sanitizeFavoriteIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const valid: string[] = [];

  for (const item of raw) {
    if (typeof item === 'string' && AVAILABLE_TOOL_MAP.has(item) && !seen.has(item)) {
      seen.add(item);
      valid.push(item);
    }
  }
  return valid;
}

export function loadFavoriteToolIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITE_TOOLS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    const sanitized = sanitizeFavoriteIds(parsed);
    if (Array.isArray(parsed) && sanitized.length !== parsed.length) {
      window.localStorage.setItem(FAVORITE_TOOLS_STORAGE_KEY, JSON.stringify(sanitized));
    }
    return sanitized;
  } catch {
    return [];
  }
}

export function saveFavoriteToolIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const sanitized = sanitizeFavoriteIds(ids);
    window.localStorage.setItem(FAVORITE_TOOLS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // localStorage 접근 불가 환경(프라이빗 브라우징 등) 무시
  }
}

export function sanitizeRecentEntries(raw: unknown): RecentToolEntry[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, RecentToolEntry>();

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as {toolId?: unknown; visitedAt?: unknown};
    if (
      typeof candidate.toolId === 'string' &&
      AVAILABLE_TOOL_MAP.has(candidate.toolId) &&
      typeof candidate.visitedAt === 'number' &&
      Number.isFinite(candidate.visitedAt)
    ) {
      const existing = byId.get(candidate.toolId);
      if (!existing || candidate.visitedAt > existing.visitedAt) {
        byId.set(candidate.toolId, {
          toolId: candidate.toolId,
          visitedAt: candidate.visitedAt,
        });
      }
    }
  }

  return Array.from(byId.values())
    .sort((a, b) => b.visitedAt - a.visitedAt)
    .slice(0, MAX_RECENT_TOOLS);
}

export function recordRecentToolVisit(
  current: RecentToolEntry[],
  toolId: string,
  visitedAt: number = Date.now()
): RecentToolEntry[] {
  if (!AVAILABLE_TOOL_MAP.has(toolId)) return current;
  const filtered = current.filter((entry) => entry.toolId !== toolId);
  return [{toolId, visitedAt}, ...filtered].slice(0, MAX_RECENT_TOOLS);
}

export function loadRecentToolEntries(): RecentToolEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_TOOLS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    const sanitized = sanitizeRecentEntries(parsed);
    if (Array.isArray(parsed) && sanitized.length !== parsed.length) {
      window.localStorage.setItem(RECENT_TOOLS_STORAGE_KEY, JSON.stringify(sanitized));
    }
    return sanitized;
  } catch {
    return [];
  }
}

export function saveRecentToolEntries(entries: RecentToolEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    const sanitized = sanitizeRecentEntries(entries);
    window.localStorage.setItem(RECENT_TOOLS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // localStorage 접근 불가 환경 무시
  }
}
