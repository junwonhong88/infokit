/**
 * Infokit Stage 5 Personal & Work Productivity Suite
 * 100% browser-local storage engine (zero server sync, zero external transmission).
 * Uses dedicated versioned keys so existing Infokit localStorage data is never touched.
 */

export const PROD_STORAGE_KEYS = {
  todo: 'infokit_prod_todo_v1',
  calendar: 'infokit_prod_calendar_v1',
  ledger: 'infokit_prod_ledger_v1',
  habits: 'infokit_prod_habits_v1',
  focus: 'infokit_prod_focus_v1',
  favs: 'infokit_prod_favs_v1',
  recent: 'infokit_prod_recent_v1',
} as const;

export const PROD_SCHEMA_VERSION = 1;

export interface StorageEnvelope<T> {
  version: number;
  updatedAt: number;
  data: T;
}

export interface StorageResult<T> {
  data: T;
  migrated: boolean;
  recoveredFromError: boolean;
}

export interface SaveResult {
  ok: boolean;
  error?: 'quota' | 'unavailable';
}

/* ===========================
 * Domain Models
 * =========================== */

export type TodoPriority = 'high' | 'medium' | 'low';
export type TodoStatus = 'todo' | 'in_progress' | 'done';
export type RecurrenceRule = 'none' | 'daily' | 'weekly' | 'monthly';

export interface TodoItem {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: TodoPriority;
  dueDate: string; // YYYY-MM-DD or ''
  status: TodoStatus;
  recurrence: RecurrenceRule;
  createdAt: number;
  completedAt: number | null;
}

export interface TodoStoreData {
  items: TodoItem[];
  categories: string[];
}

export type CalendarColorId = 'blue' | 'teal' | 'purple' | 'orange' | 'rose' | 'slate';

export interface CalendarEventItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  category: string;
  color: CalendarColorId;
  recurrence: RecurrenceRule;
  notes: string;
}

export interface CalendarStoreData {
  events: CalendarEventItem[];
}

export type LedgerEntryType = 'income' | 'expense';

export interface LedgerCategory {
  id: string;
  label: string;
  type: LedgerEntryType;
  isDefault?: boolean;
}

export interface LedgerEntry {
  id: string;
  type: LedgerEntryType;
  date: string; // YYYY-MM-DD
  amountInt: number; // Exact integer in smallest currency unit (e.g. KRW won, JPY yen, USD cents)
  categoryId: string;
  paymentMethod: string;
  memo: string;
}

export interface LedgerStoreData {
  entries: LedgerEntry[];
  categories: LedgerCategory[];
  monthlyBudgets: Record<string, number>; // key: YYYY-MM -> exact integer amountInt
}

export interface HabitItem {
  id: string;
  title: string;
  description: string;
  frequency: 'daily' | 'weekdays';
  targetDays: number[]; // 0=Sun..6=Sat (used when frequency==='weekdays')
  checkIns: string[]; // sorted unique YYYY-MM-DD strings
  createdAt: string; // YYYY-MM-DD
}

export interface GoalItem {
  id: string;
  title: string;
  description: string;
  targetDate: string; // YYYY-MM-DD or ''
  progress: number; // 0..100 integer
  status: 'in_progress' | 'completed';
  createdAt: string;
  completedAt: string | null;
}

export interface HabitsStoreData {
  habits: HabitItem[];
  goals: GoalItem[];
}

export interface FocusSessionRecord {
  id: string;
  completedAt: number; // epoch ms
  dateKey: string; // YYYY-MM-DD (local)
  durationMinutes: number;
  label: string;
}

export interface FocusSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
}

export interface FocusActiveTimer {
  mode: 'focus' | 'short_break' | 'long_break';
  running: boolean;
  remainingMs: number;
  endAt: number | null; // epoch ms when running === true
  cycleCount: number;
  label: string;
}

export interface FocusStoreData {
  settings: FocusSettings;
  sessions: FocusSessionRecord[];
  activeTimer: FocusActiveTimer | null;
}

export interface ProductivityBackupPayload {
  app: 'infokit-productivity';
  schemaVersion: number;
  exportedAt: string;
  modules: {
    todo: TodoStoreData;
    calendar: CalendarStoreData;
    ledger: LedgerStoreData;
    habits: HabitsStoreData;
    focus: FocusStoreData;
  };
}

export interface ProductivitySummarySnapshot {
  todoTotal: number;
  todoDone: number;
  todoDueSoonOrOverdue: number;
  calendarTodayCount: number;
  calendarTotalCount: number;
  ledgerMonthIncomeInt: number;
  ledgerMonthExpenseInt: number;
  ledgerEntryCount: number;
  habitsActiveCount: number;
  habitsCheckedToday: number;
  goalsInProgressCount: number;
  focusTodayMinutes: number;
  focusTodaySessions: number;
  hasAnyData: boolean;
}

/* ===========================
 * Default Factories & Helpers
 * =========================== */

export function makeId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [yStr, mStr] = monthKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isFinite(y) || !Number.isFinite(m)) return getMonthKey();
  const dt = new Date(y, m - 1 + delta, 1);
  return getMonthKey(dt);
}

export function parseLocalDateKey(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return dt;
}

export function addDaysToDateKey(key: string, days: number): string {
  const dt = parseLocalDateKey(key);
  if (!dt) return key;
  dt.setDate(dt.getDate() + days);
  return getLocalDateKey(dt);
}

export function advanceDateByRecurrence(key: string, rule: RecurrenceRule): string {
  if (!key || rule === 'none') return key;
  const dt = parseLocalDateKey(key);
  if (!dt) return key;
  if (rule === 'daily') {
    dt.setDate(dt.getDate() + 1);
  } else if (rule === 'weekly') {
    dt.setDate(dt.getDate() + 7);
  } else if (rule === 'monthly') {
    const origDay = dt.getDate();
    dt.setDate(1);
    dt.setMonth(dt.getMonth() + 1);
    const maxDay = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
    dt.setDate(Math.min(origDay, maxDay));
  }
  return getLocalDateKey(dt);
}

export function diffCalendarDays(fromKey: string, toKey: string): number {
  const a = parseLocalDateKey(fromKey);
  const b = parseLocalDateKey(toKey);
  if (!a || !b) return 0;
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86_400_000);
}

export const DEFAULT_TODO_STORE = (): TodoStoreData => ({
  items: [],
  categories: ['work', 'personal', 'study', 'finance'],
});

export const DEFAULT_CALENDAR_STORE = (): CalendarStoreData => ({
  events: [],
});

export const DEFAULT_LEDGER_CATEGORIES: LedgerCategory[] = [
  {id: 'exp-food', label: 'food', type: 'expense', isDefault: true},
  {id: 'exp-transport', label: 'transport', type: 'expense', isDefault: true},
  {id: 'exp-housing', label: 'housing', type: 'expense', isDefault: true},
  {id: 'exp-telecom', label: 'telecom', type: 'expense', isDefault: true},
  {id: 'exp-education', label: 'education', type: 'expense', isDefault: true},
  {id: 'exp-medical', label: 'medical', type: 'expense', isDefault: true},
  {id: 'exp-shopping', label: 'shopping', type: 'expense', isDefault: true},
  {id: 'exp-other', label: 'other', type: 'expense', isDefault: true},
  {id: 'inc-salary', label: 'salary', type: 'income', isDefault: true},
  {id: 'inc-side', label: 'side_income', type: 'income', isDefault: true},
  {id: 'inc-other', label: 'income_other', type: 'income', isDefault: true},
];

export const DEFAULT_LEDGER_STORE = (): LedgerStoreData => ({
  entries: [],
  categories: DEFAULT_LEDGER_CATEGORIES.map((c) => ({...c})),
  monthlyBudgets: {},
});

export const DEFAULT_HABITS_STORE = (): HabitsStoreData => ({
  habits: [],
  goals: [],
});

export const DEFAULT_FOCUS_SETTINGS: FocusSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  sessionsBeforeLongBreak: 4,
  soundEnabled: true,
  notificationsEnabled: false,
};

export const DEFAULT_FOCUS_STORE = (): FocusStoreData => ({
  settings: {...DEFAULT_FOCUS_SETTINGS},
  sessions: [],
  activeTimer: null,
});

/* ===========================
 * Integer-exact Currency Math
 * =========================== */

export function parseCurrencyInputToInt(raw: string, decimals: number): number | null {
  const cleaned = raw.trim().replace(/,/g, '').replace(/\s+/g, '');
  if (!cleaned) return null;
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const [intPart, fracPart = ''] = cleaned.split('.');
  if (decimals <= 0) {
    const val = Number(intPart);
    return Number.isSafeInteger(val) ? val : null;
  }
  const padded = fracPart.padEnd(decimals, '0').slice(0, decimals);
  const val = Number(`${intPart}${padded}`);
  return Number.isSafeInteger(val) ? val : null;
}

export function formatIntToInputString(amountInt: number, decimals: number): string {
  const safe = Math.trunc(Number.isFinite(amountInt) ? amountInt : 0);
  if (decimals <= 0) return String(safe);
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const factor = 10 ** decimals;
  const whole = Math.floor(abs / factor);
  const frac = String(abs % factor).padStart(decimals, '0');
  return `${sign}${whole}.${frac}`;
}

export function formatCurrencyInt(
  amountInt: number,
  intlLocale: string,
  currencyCode: string,
  decimals: number
): string {
  const safeInt = Math.trunc(Number.isFinite(amountInt) ? amountInt : 0);
  const divisor = decimals > 0 ? 10 ** decimals : 1;
  try {
    return new Intl.NumberFormat(intlLocale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(safeInt / divisor);
  } catch {
    return `${currencyCode} ${safeInt / divisor}`;
  }
}

/* ===========================
 * Sanitizers & Migrations
 * =========================== */

function sanitizeStr(v: unknown, maxLen = 500): string {
  return typeof v === 'string' ? v.slice(0, maxLen) : '';
}

function sanitizeTodoData(raw: unknown): TodoStoreData {
  if (!raw || typeof raw !== 'object') return DEFAULT_TODO_STORE();
  const obj = raw as Record<string, unknown>;
  const rawCats = Array.isArray(obj.categories)
    ? obj.categories.filter((c): c is string => typeof c === 'string' && c.trim().length > 0).map((c) => c.trim().slice(0, 40))
    : [];
  const categories = rawCats.length > 0 ? Array.from(new Set(rawCats)) : DEFAULT_TODO_STORE().categories;
  const items: TodoItem[] = [];
  if (Array.isArray(obj.items)) {
    for (const entry of obj.items) {
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as Record<string, unknown>;
      const title = sanitizeStr(e.title, 160).trim();
      if (!title) continue;
      const priority: TodoPriority =
        e.priority === 'high' || e.priority === 'low' ? e.priority : 'medium';
      const status: TodoStatus =
        e.status === 'in_progress' || e.status === 'done' ? e.status : 'todo';
      const recurrence: RecurrenceRule =
        e.recurrence === 'daily' || e.recurrence === 'weekly' || e.recurrence === 'monthly'
          ? e.recurrence
          : 'none';
      const dueRaw = sanitizeStr(e.dueDate, 10);
      const dueDate = parseLocalDateKey(dueRaw) ? dueRaw : '';
      items.push({
        id: sanitizeStr(e.id, 64) || makeId('todo'),
        title,
        description: sanitizeStr(e.description, 1000),
        category: sanitizeStr(e.category, 40) || categories[0],
        priority,
        dueDate,
        status,
        recurrence,
        createdAt: typeof e.createdAt === 'number' && Number.isFinite(e.createdAt) ? e.createdAt : Date.now(),
        completedAt: typeof e.completedAt === 'number' && Number.isFinite(e.completedAt) ? e.completedAt : null,
      });
    }
  }
  return {items, categories};
}

const VALID_COLORS = new Set<CalendarColorId>(['blue', 'teal', 'purple', 'orange', 'rose', 'slate']);

function sanitizeTime(v: unknown, fallback: string): string {
  const s = sanitizeStr(v, 5);
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : fallback;
}

function sanitizeCalendarData(raw: unknown): CalendarStoreData {
  if (!raw || typeof raw !== 'object') return DEFAULT_CALENDAR_STORE();
  const obj = raw as Record<string, unknown>;
  const events: CalendarEventItem[] = [];
  if (Array.isArray(obj.events)) {
    for (const entry of obj.events) {
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as Record<string, unknown>;
      const title = sanitizeStr(e.title, 160).trim();
      const dateRaw = sanitizeStr(e.date, 10);
      if (!title || !parseLocalDateKey(dateRaw)) continue;
      const color: CalendarColorId = VALID_COLORS.has(e.color as CalendarColorId)
        ? (e.color as CalendarColorId)
        : 'blue';
      const recurrence: RecurrenceRule =
        e.recurrence === 'daily' || e.recurrence === 'weekly' || e.recurrence === 'monthly'
          ? e.recurrence
          : 'none';
      events.push({
        id: sanitizeStr(e.id, 64) || makeId('ev'),
        title,
        date: dateRaw,
        startTime: sanitizeTime(e.startTime, '09:00'),
        endTime: sanitizeTime(e.endTime, '10:00'),
        category: sanitizeStr(e.category, 40) || 'work',
        color,
        recurrence,
        notes: sanitizeStr(e.notes, 1000),
      });
    }
  }
  return {events};
}

function sanitizeLedgerData(raw: unknown): LedgerStoreData {
  if (!raw || typeof raw !== 'object') return DEFAULT_LEDGER_STORE();
  const obj = raw as Record<string, unknown>;
  const catMap = new Map<string, LedgerCategory>();
  for (const def of DEFAULT_LEDGER_CATEGORIES) {
    catMap.set(def.id, {...def});
  }
  if (Array.isArray(obj.categories)) {
    for (const c of obj.categories) {
      if (!c || typeof c !== 'object') continue;
      const item = c as Record<string, unknown>;
      const id = sanitizeStr(item.id, 64).trim();
      const label = sanitizeStr(item.label, 40).trim();
      const type: LedgerEntryType = item.type === 'income' ? 'income' : 'expense';
      if (!id || !label) continue;
      catMap.set(id, {id, label, type, isDefault: Boolean(item.isDefault)});
    }
  }
  const categories = Array.from(catMap.values());
  const entries: LedgerEntry[] = [];
  if (Array.isArray(obj.entries)) {
    for (const entry of obj.entries) {
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as Record<string, unknown>;
      const dateRaw = sanitizeStr(e.date, 10);
      if (!parseLocalDateKey(dateRaw)) continue;
      const rawAmt = typeof e.amountInt === 'number' ? Math.trunc(e.amountInt) : NaN;
      if (!Number.isSafeInteger(rawAmt) || rawAmt < 0) continue;
      const type: LedgerEntryType = e.type === 'income' ? 'income' : 'expense';
      entries.push({
        id: sanitizeStr(e.id, 64) || makeId('lg'),
        type,
        date: dateRaw,
        amountInt: rawAmt,
        categoryId: sanitizeStr(e.categoryId, 64) || (type === 'income' ? 'inc-other' : 'exp-other'),
        paymentMethod: sanitizeStr(e.paymentMethod, 40) || 'card',
        memo: sanitizeStr(e.memo, 240),
      });
    }
  }
  const monthlyBudgets: Record<string, number> = {};
  if (obj.monthlyBudgets && typeof obj.monthlyBudgets === 'object') {
    for (const [k, v] of Object.entries(obj.monthlyBudgets as Record<string, unknown>)) {
      if (/^\d{4}-\d{2}$/.test(k) && typeof v === 'number' && Number.isSafeInteger(v) && v >= 0) {
        monthlyBudgets[k] = v;
      }
    }
  }
  return {entries, categories, monthlyBudgets};
}

function sanitizeHabitsData(raw: unknown): HabitsStoreData {
  if (!raw || typeof raw !== 'object') return DEFAULT_HABITS_STORE();
  const obj = raw as Record<string, unknown>;
  const habits: HabitItem[] = [];
  if (Array.isArray(obj.habits)) {
    for (const h of obj.habits) {
      if (!h || typeof h !== 'object') continue;
      const item = h as Record<string, unknown>;
      const title = sanitizeStr(item.title, 120).trim();
      if (!title) continue;
      const frequency = item.frequency === 'weekdays' ? 'weekdays' : 'daily';
      const targetDays = Array.isArray(item.targetDays)
        ? Array.from(
            new Set(
              item.targetDays.filter((d): d is number => typeof d === 'number' && d >= 0 && d <= 6 && Number.isInteger(d))
            )
          ).sort()
        : [1, 2, 3, 4, 5];
      const checkIns = Array.isArray(item.checkIns)
        ? Array.from(
            new Set(item.checkIns.filter((d): d is string => typeof d === 'string' && Boolean(parseLocalDateKey(d))))
          ).sort()
        : [];
      const createdRaw = sanitizeStr(item.createdAt, 10);
      habits.push({
        id: sanitizeStr(item.id, 64) || makeId('hb'),
        title,
        description: sanitizeStr(item.description, 400),
        frequency,
        targetDays: frequency === 'weekdays' && targetDays.length === 0 ? [1, 2, 3, 4, 5] : targetDays,
        checkIns,
        createdAt: parseLocalDateKey(createdRaw) ? createdRaw : getLocalDateKey(),
      });
    }
  }
  const goals: GoalItem[] = [];
  if (Array.isArray(obj.goals)) {
    for (const g of obj.goals) {
      if (!g || typeof g !== 'object') continue;
      const item = g as Record<string, unknown>;
      const title = sanitizeStr(item.title, 120).trim();
      if (!title) continue;
      const targetRaw = sanitizeStr(item.targetDate, 10);
      const progress =
        typeof item.progress === 'number' && Number.isFinite(item.progress)
          ? Math.max(0, Math.min(100, Math.round(item.progress)))
          : 0;
      const status = item.status === 'completed' || progress >= 100 ? 'completed' : 'in_progress';
      const createdRaw = sanitizeStr(item.createdAt, 10);
      const completedRaw = sanitizeStr(item.completedAt, 10);
      goals.push({
        id: sanitizeStr(item.id, 64) || makeId('gl'),
        title,
        description: sanitizeStr(item.description, 500),
        targetDate: parseLocalDateKey(targetRaw) ? targetRaw : '',
        progress: status === 'completed' ? 100 : progress,
        status,
        createdAt: parseLocalDateKey(createdRaw) ? createdRaw : getLocalDateKey(),
        completedAt: parseLocalDateKey(completedRaw) ? completedRaw : null,
      });
    }
  }
  return {habits, goals};
}

function clampInt(v: unknown, min: number, max: number, fallback: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, Math.round(v)));
}

function sanitizeFocusData(raw: unknown): FocusStoreData {
  if (!raw || typeof raw !== 'object') return DEFAULT_FOCUS_STORE();
  const obj = raw as Record<string, unknown>;
  const s = (obj.settings && typeof obj.settings === 'object' ? obj.settings : {}) as Record<string, unknown>;
  const settings: FocusSettings = {
    focusMinutes: clampInt(s.focusMinutes, 1, 180, DEFAULT_FOCUS_SETTINGS.focusMinutes),
    shortBreakMinutes: clampInt(s.shortBreakMinutes, 1, 60, DEFAULT_FOCUS_SETTINGS.shortBreakMinutes),
    longBreakMinutes: clampInt(s.longBreakMinutes, 1, 90, DEFAULT_FOCUS_SETTINGS.longBreakMinutes),
    sessionsBeforeLongBreak: clampInt(s.sessionsBeforeLongBreak, 1, 12, DEFAULT_FOCUS_SETTINGS.sessionsBeforeLongBreak),
    soundEnabled: typeof s.soundEnabled === 'boolean' ? s.soundEnabled : true,
    notificationsEnabled: typeof s.notificationsEnabled === 'boolean' ? s.notificationsEnabled : false,
  };
  const sessions: FocusSessionRecord[] = [];
  if (Array.isArray(obj.sessions)) {
    for (const r of obj.sessions) {
      if (!r || typeof r !== 'object') continue;
      const e = r as Record<string, unknown>;
      const completedAt = typeof e.completedAt === 'number' && Number.isFinite(e.completedAt) ? e.completedAt : NaN;
      if (!Number.isFinite(completedAt)) continue;
      const dateRaw = sanitizeStr(e.dateKey, 10);
      sessions.push({
        id: sanitizeStr(e.id, 64) || makeId('fs'),
        completedAt,
        dateKey: parseLocalDateKey(dateRaw) ? dateRaw : getLocalDateKey(new Date(completedAt)),
        durationMinutes: clampInt(e.durationMinutes, 1, 180, 25),
        label: sanitizeStr(e.label, 80),
      });
    }
  }
  let activeTimer: FocusActiveTimer | null = null;
  if (obj.activeTimer && typeof obj.activeTimer === 'object') {
    const t = obj.activeTimer as Record<string, unknown>;
    const mode =
      t.mode === 'short_break' || t.mode === 'long_break' ? t.mode : 'focus';
    activeTimer = {
      mode,
      running: Boolean(t.running),
      remainingMs: clampInt(t.remainingMs, 0, 180 * 60_000, settings.focusMinutes * 60_000),
      endAt: typeof t.endAt === 'number' && Number.isFinite(t.endAt) ? t.endAt : null,
      cycleCount: clampInt(t.cycleCount, 0, 999, 0),
      label: sanitizeStr(t.label, 80),
    };
  }
  return {settings, sessions: sessions.slice(0, 1000), activeTimer};
}

/* ===========================
 * Versioned Load / Save API
 * =========================== */

function loadVersioned<T>(
  key: string,
  fallbackFactory: () => T,
  sanitize: (raw: unknown) => T
): StorageResult<T> {
  if (typeof window === 'undefined') {
    return {data: fallbackFactory(), migrated: false, recoveredFromError: false};
  }
  try {
    const rawStr = window.localStorage.getItem(key);
    if (!rawStr) {
      return {data: fallbackFactory(), migrated: false, recoveredFromError: false};
    }
    const parsed: unknown = JSON.parse(rawStr);
    // Support both versioned envelope ({ version, data }) and unversioned legacy objects (auto-migrate!)
    if (parsed && typeof parsed === 'object' && 'version' in parsed && 'data' in parsed) {
      const env = parsed as StorageEnvelope<unknown>;
      const data = sanitize(env.data);
      const migrated = env.version !== PROD_SCHEMA_VERSION;
      if (migrated) {
        saveVersioned(key, data);
      }
      return {data, migrated, recoveredFromError: false};
    }
    // Unversioned object migration
    const data = sanitize(parsed);
    saveVersioned(key, data);
    return {data, migrated: true, recoveredFromError: false};
  } catch {
    return {data: fallbackFactory(), migrated: false, recoveredFromError: true};
  }
}

function saveVersioned<T>(key: string, data: T): SaveResult {
  if (typeof window === 'undefined') return {ok: false, error: 'unavailable'};
  try {
    const env: StorageEnvelope<T> = {
      version: PROD_SCHEMA_VERSION,
      updatedAt: Date.now(),
      data,
    };
    window.localStorage.setItem(key, JSON.stringify(env));
    return {ok: true};
  } catch (err) {
    const name = (err as {name?: string} | null)?.name ?? '';
    if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED') {
      return {ok: false, error: 'quota'};
    }
    return {ok: false, error: 'unavailable'};
  }
}

export const loadTodoStore = () => loadVersioned(PROD_STORAGE_KEYS.todo, DEFAULT_TODO_STORE, sanitizeTodoData);
export const saveTodoStore = (data: TodoStoreData) => saveVersioned(PROD_STORAGE_KEYS.todo, data);

export const loadCalendarStore = () => loadVersioned(PROD_STORAGE_KEYS.calendar, DEFAULT_CALENDAR_STORE, sanitizeCalendarData);
export const saveCalendarStore = (data: CalendarStoreData) => saveVersioned(PROD_STORAGE_KEYS.calendar, data);

export const loadLedgerStore = () => loadVersioned(PROD_STORAGE_KEYS.ledger, DEFAULT_LEDGER_STORE, sanitizeLedgerData);
export const saveLedgerStore = (data: LedgerStoreData) => saveVersioned(PROD_STORAGE_KEYS.ledger, data);

export const loadHabitsStore = () => loadVersioned(PROD_STORAGE_KEYS.habits, DEFAULT_HABITS_STORE, sanitizeHabitsData);
export const saveHabitsStore = (data: HabitsStoreData) => saveVersioned(PROD_STORAGE_KEYS.habits, data);

export const loadFocusStore = () => loadVersioned(PROD_STORAGE_KEYS.focus, DEFAULT_FOCUS_STORE, sanitizeFocusData);
export const saveFocusStore = (data: FocusStoreData) => saveVersioned(PROD_STORAGE_KEYS.focus, data);

/* ===========================
 * Dedicated Favorites / Recent (non-conflicting with existing KR keys)
 * =========================== */

const VALID_PROD_SLUGS = new Set(['todo', 'calendar', 'ledger', 'habits', 'focus']);

export interface ProdRecentEntry {
  slug: string;
  visitedAt: number;
}

export function loadProdFavorites(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PROD_STORAGE_KEYS.favs);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed.filter((s): s is string => typeof s === 'string' && VALID_PROD_SLUGS.has(s))));
  } catch {
    return [];
  }
}

export function toggleProdFavorite(slug: string): string[] {
  if (!VALID_PROD_SLUGS.has(slug)) return loadProdFavorites();
  const current = loadProdFavorites();
  const next = current.includes(slug) ? current.filter((s) => s !== slug) : [slug, ...current];
  try {
    window.localStorage.setItem(PROD_STORAGE_KEYS.favs, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadProdRecent(): ProdRecentEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PROD_STORAGE_KEYS.recent);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (e): e is ProdRecentEntry =>
          Boolean(e) &&
          typeof (e as ProdRecentEntry).slug === 'string' &&
          VALID_PROD_SLUGS.has((e as ProdRecentEntry).slug) &&
          typeof (e as ProdRecentEntry).visitedAt === 'number' &&
          Number.isFinite((e as ProdRecentEntry).visitedAt)
      )
      .sort((a, b) => b.visitedAt - a.visitedAt)
      .slice(0, 10);
  } catch {
    return [];
  }
}

export function recordProdRecentVisit(slug: string): ProdRecentEntry[] {
  if (!VALID_PROD_SLUGS.has(slug)) return loadProdRecent();
  const next: ProdRecentEntry[] = [
    {slug, visitedAt: Date.now()},
    ...loadProdRecent().filter((e) => e.slug !== slug),
  ].slice(0, 10);
  try {
    window.localStorage.setItem(PROD_STORAGE_KEYS.recent, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function removeProdRecent(slug: string): ProdRecentEntry[] {
  const next = loadProdRecent().filter((e) => e.slug !== slug);
  try {
    window.localStorage.setItem(PROD_STORAGE_KEYS.recent, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function clearProdRecent(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PROD_STORAGE_KEYS.recent);
  } catch {
    // ignore
  }
}

/* ===========================
 * Full Backup / Restore / Clear
 * =========================== */

export function buildAllProductivityBackup(): ProductivityBackupPayload {
  return {
    app: 'infokit-productivity',
    schemaVersion: PROD_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    modules: {
      todo: loadTodoStore().data,
      calendar: loadCalendarStore().data,
      ledger: loadLedgerStore().data,
      habits: loadHabitsStore().data,
      focus: loadFocusStore().data,
    },
  };
}

export function restoreAllProductivityBackup(rawJson: string): {
  ok: boolean;
  error?: string;
  counts?: {todo: number; calendar: number; ledger: number; habits: number; goals: number; focusSessions: number};
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {ok: false, error: 'invalid_json'};
  }
  if (!parsed || typeof parsed !== 'object') return {ok: false, error: 'invalid_format'};
  const root = parsed as Record<string, unknown>;
  if (root.app !== 'infokit-productivity' || !root.modules || typeof root.modules !== 'object') {
    return {ok: false, error: 'invalid_backup_source'};
  }
  const mods = root.modules as Record<string, unknown>;
  const todo = sanitizeTodoData(mods.todo);
  const calendar = sanitizeCalendarData(mods.calendar);
  const ledger = sanitizeLedgerData(mods.ledger);
  const habits = sanitizeHabitsData(mods.habits);
  const focus = sanitizeFocusData(mods.focus);

  const r1 = saveTodoStore(todo);
  const r2 = saveCalendarStore(calendar);
  const r3 = saveLedgerStore(ledger);
  const r4 = saveHabitsStore(habits);
  const r5 = saveFocusStore(focus);
  if (!r1.ok || !r2.ok || !r3.ok || !r4.ok || !r5.ok) {
    return {ok: false, error: r1.error ?? r2.error ?? r3.error ?? r4.error ?? r5.error ?? 'unavailable'};
  }
  return {
    ok: true,
    counts: {
      todo: todo.items.length,
      calendar: calendar.events.length,
      ledger: ledger.entries.length,
      habits: habits.habits.length,
      goals: habits.goals.length,
      focusSessions: focus.sessions.length,
    },
  };
}

export function clearAllProductivityData(): SaveResult {
  if (typeof window === 'undefined') return {ok: false, error: 'unavailable'};
  try {
    window.localStorage.removeItem(PROD_STORAGE_KEYS.todo);
    window.localStorage.removeItem(PROD_STORAGE_KEYS.calendar);
    window.localStorage.removeItem(PROD_STORAGE_KEYS.ledger);
    window.localStorage.removeItem(PROD_STORAGE_KEYS.habits);
    window.localStorage.removeItem(PROD_STORAGE_KEYS.focus);
    return {ok: true};
  } catch {
    return {ok: false, error: 'unavailable'};
  }
}

/* ===========================
 * Domain Calculations (pure, unit-testable)
 * =========================== */

export function expandEventsForRange(
  events: CalendarEventItem[],
  startKey: string,
  endKey: string
): Array<CalendarEventItem & {occurrenceDate: string}> {
  const results: Array<CalendarEventItem & {occurrenceDate: string}> = [];
  for (const ev of events) {
    if (ev.recurrence === 'none') {
      if (ev.date >= startKey && ev.date <= endKey) {
        results.push({...ev, occurrenceDate: ev.date});
      }
      continue;
    }
    if (ev.date > endKey) continue;
    let cursor = ev.date;
    let guard = 0;
    while (cursor <= endKey && guard < 400) {
      if (cursor >= startKey) {
        results.push({...ev, occurrenceDate: cursor});
      }
      const next = advanceDateByRecurrence(cursor, ev.recurrence);
      if (next === cursor) break;
      cursor = next;
      guard++;
    }
  }
  return results.sort((a, b) =>
    a.occurrenceDate === b.occurrenceDate
      ? a.startTime.localeCompare(b.startTime)
      : a.occurrenceDate.localeCompare(b.occurrenceDate)
  );
}

export function isHabitScheduledOnDate(habit: HabitItem, dateKey: string): boolean {
  const dt = parseLocalDateKey(dateKey);
  if (!dt) return false;
  if (dateKey < habit.createdAt) return false;
  if (habit.frequency === 'daily') return true;
  return habit.targetDays.includes(dt.getDay());
}

export function calcHabitStreak(habit: HabitItem, todayKey: string = getLocalDateKey()): number {
  const doneSet = new Set(habit.checkIns);
  let streak = 0;
  let cursor = todayKey;
  // If today is scheduled and not checked yet, allow checking streak up to yesterday
  if (!doneSet.has(cursor) && isHabitScheduledOnDate(habit, cursor)) {
    cursor = addDaysToDateKey(cursor, -1);
  }
  let guard = 0;
  while (cursor >= habit.createdAt && guard < 730) {
    if (isHabitScheduledOnDate(habit, cursor)) {
      if (doneSet.has(cursor)) {
        streak++;
      } else {
        break;
      }
    }
    cursor = addDaysToDateKey(cursor, -1);
    guard++;
  }
  return streak;
}

export function calcHabitRateForRange(
  habit: HabitItem,
  startKey: string,
  endKey: string
): {completed: number; scheduled: number; percent: number} {
  const doneSet = new Set(habit.checkIns);
  let scheduled = 0;
  let completed = 0;
  let cursor = startKey < habit.createdAt ? habit.createdAt : startKey;
  let guard = 0;
  while (cursor <= endKey && guard < 400) {
    if (isHabitScheduledOnDate(habit, cursor)) {
      scheduled++;
      if (doneSet.has(cursor)) completed++;
    }
    cursor = addDaysToDateKey(cursor, 1);
    guard++;
  }
  return {
    completed,
    scheduled,
    percent: scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0,
  };
}

export function getProductivitySummary(todayKey: string = getLocalDateKey()): ProductivitySummarySnapshot {
  const todo = loadTodoStore().data;
  const cal = loadCalendarStore().data;
  const ledger = loadLedgerStore().data;
  const habits = loadHabitsStore().data;
  const focus = loadFocusStore().data;
  const curMonth = todayKey.slice(0, 7);

  const todoDone = todo.items.filter((i) => i.status === 'done').length;
  const todoDueSoonOrOverdue = todo.items.filter((i) => {
    if (i.status === 'done' || !i.dueDate) return false;
    return diffCalendarDays(todayKey, i.dueDate) <= 2;
  }).length;

  const calToday = expandEventsForRange(cal.events, todayKey, todayKey).length;

  let income = 0;
  let expense = 0;
  for (const e of ledger.entries) {
    if (e.date.startsWith(curMonth)) {
      if (e.type === 'income') income += e.amountInt;
      else expense += e.amountInt;
    }
  }

  const habitsCheckedToday = habits.habits.filter((h) => h.checkIns.includes(todayKey)).length;
  const goalsInProgressCount = habits.goals.filter((g) => g.status === 'in_progress').length;

  const todaySessions = focus.sessions.filter((s) => s.dateKey === todayKey);
  const focusTodayMinutes = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  return {
    todoTotal: todo.items.length,
    todoDone,
    todoDueSoonOrOverdue,
    calendarTodayCount: calToday,
    calendarTotalCount: cal.events.length,
    ledgerMonthIncomeInt: income,
    ledgerMonthExpenseInt: expense,
    ledgerEntryCount: ledger.entries.length,
    habitsActiveCount: habits.habits.length,
    habitsCheckedToday,
    goalsInProgressCount,
    focusTodayMinutes,
    focusTodaySessions: todaySessions.length,
    hasAnyData:
      todo.items.length > 0 ||
      cal.events.length > 0 ||
      ledger.entries.length > 0 ||
      habits.habits.length > 0 ||
      habits.goals.length > 0 ||
      focus.sessions.length > 0,
  };
}

/* ===========================
 * Safe Download & CSV Export
 * =========================== */

export function escapeCsvCell(value: string | number): string {
  const raw = String(value ?? '');
  // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildCsvText(headers: string[], rows: Array<Array<string | number>>): string {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ];
  return `\uFEFF${lines.join('\r\n')}`;
}

export function triggerFileDownload(content: string, filename: string, mime: string): void {
  if (typeof window === 'undefined') return;
  const blob = new Blob([content], {type: mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
