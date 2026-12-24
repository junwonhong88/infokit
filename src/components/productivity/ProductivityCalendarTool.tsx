import {useMemo, useState, type FormEvent} from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
} from 'lucide-react';
import {
  addDaysToDateKey,
  expandEventsForRange,
  getLocalDateKey,
  loadCalendarStore,
  makeId,
  parseLocalDateKey,
  saveCalendarStore,
  type CalendarColorId,
  type CalendarEventItem,
  type CalendarStoreData,
  type RecurrenceRule,
} from '../../utils/productivityStore';
import type {ProductivityStrings} from '../../config/productivityI18n';

interface ProductivityCalendarToolProps {
  ui: ProductivityStrings;
}

type CalendarViewMode = 'month' | 'week' | 'day';

const COLOR_STYLES: Record<CalendarColorId, {bg: string; border: string; text: string; dot: string}> = {
  blue: {bg: 'bg-[#EFF6FF]', border: 'border-[#BFDBFE]', text: 'text-[#1E40AF]', dot: 'bg-[#2563EB]'},
  teal: {bg: 'bg-[#F0FDFA]', border: 'border-[#99F6E4]', text: 'text-[#115E59]', dot: 'bg-[#0F766E]'},
  purple: {bg: 'bg-[#F5F3FF]', border: 'border-[#DDD6FE]', text: 'text-[#5B21B6]', dot: 'bg-[#7C3AED]'},
  orange: {bg: 'bg-[#FFF7ED]', border: 'border-[#FED7AA]', text: 'text-[#9A3412]', dot: 'bg-[#EA580C]'},
  rose: {bg: 'bg-[#FFF1F2]', border: 'border-[#FECDD3]', text: 'text-[#9F1239]', dot: 'bg-[#E11D48]'},
  slate: {bg: 'bg-[#F1F5F9]', border: 'border-[#CBD5E1]', text: 'text-[#334155]', dot: 'bg-[#475569]'},
};

const HOURS = Array.from({length: 17}, (_, i) => i + 6); // 06:00..22:00
const COLOR_IDS: CalendarColorId[] = ['teal', 'blue', 'purple', 'orange', 'rose', 'slate'];

function getMonthGridBounds(anchorKey: string): {start: string; end: string; days: string[]; year: number; month: number} {
  const dt = parseLocalDateKey(anchorKey) ?? new Date();
  const year = dt.getFullYear();
  const month = dt.getMonth();
  const first = new Date(year, month, 1);
  const startOffset = first.getDay();
  const gridStart = new Date(year, month, 1 - startOffset);
  const days: string[] = [];
  for (let i = 0; i < 42; i++) {
    const cur = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    days.push(getLocalDateKey(cur));
  }
  return {start: days[0], end: days[41], days, year, month};
}

function getWeekDays(anchorKey: string): string[] {
  const dt = parseLocalDateKey(anchorKey) ?? new Date();
  const start = addDaysToDateKey(getLocalDateKey(dt), -dt.getDay());
  return Array.from({length: 7}, (_, i) => addDaysToDateKey(start, i));
}

export function ProductivityCalendarTool({ui}: ProductivityCalendarToolProps) {
  const [initial] = useState(() => loadCalendarStore());
  const [store, setStore] = useState<CalendarStoreData>(initial.data);
  const [storageError, setStorageError] = useState<string | null>(
    initial.recoveredFromError ? ui.storageRecoveredNotice : null
  );

  const todayKey = getLocalDateKey();
  const [view, setView] = useState<CalendarViewMode>('month');
  const [anchorDate, setAnchorDate] = useState<string>(todayKey);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayKey);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [category, setCategory] = useState('');
  const [color, setColor] = useState<CalendarColorId>('teal');
  const [recurrence, setRecurrence] = useState<RecurrenceRule>('none');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const persist = (next: CalendarStoreData) => {
    setStore(next);
    const res = saveCalendarStore(next);
    if (!res.ok) {
      setStorageError(
        res.error === 'quota' ? ui.storageQuotaError : ui.storageUnavailableError
      );
    }
  };

  const resetForm = (defaultDate?: string) => {
    setEditingId(null);
    setTitle('');
    setDate(defaultDate ?? anchorDate);
    setStartTime('09:00');
    setEndTime('10:00');
    setCategory('');
    setColor('teal');
    setRecurrence('none');
    setNotes('');
    setFormError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    if (endTime <= startTime) {
      setFormError(ui.calendar.timeOrderError);
      return;
    }
    setFormError(null);
    const item: CalendarEventItem = {
      id: editingId ?? makeId('ev'),
      title: trimmed,
      date,
      startTime,
      endTime,
      category: category.trim() || 'general',
      color,
      recurrence,
      notes: notes.trim(),
    };
    const nextEvents = editingId
      ? store.events.map((ev) => (ev.id === editingId ? item : ev))
      : [...store.events, item];
    persist({events: nextEvents});
    resetForm(date);
  };

  const handleEdit = (ev: CalendarEventItem) => {
    setEditingId(ev.id);
    setTitle(ev.title);
    setDate(ev.date);
    setStartTime(ev.startTime);
    setEndTime(ev.endTime);
    setCategory(ev.category);
    setColor(ev.color);
    setRecurrence(ev.recurrence);
    setNotes(ev.notes);
    setFormError(null);
  };

  const handleDelete = (id: string) => {
    persist({events: store.events.filter((ev) => ev.id !== id)});
    setConfirmDeleteId(null);
    if (editingId === id) resetForm();
  };

  const categories = useMemo(() => {
    return Array.from(new Set(store.events.map((e) => e.category).filter(Boolean))).sort();
  }, [store.events]);

  const monthMeta = useMemo(() => getMonthGridBounds(anchorDate), [anchorDate]);
  const weekDays = useMemo(() => getWeekDays(anchorDate), [anchorDate]);

  const rangeStart = view === 'month' ? monthMeta.start : view === 'week' ? weekDays[0] : anchorDate;
  const rangeEnd = view === 'month' ? monthMeta.end : view === 'week' ? weekDays[6] : anchorDate;

  const visibleOccurrences = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expandEventsForRange(store.events, rangeStart, rangeEnd).filter((ev) => {
      if (filterCategory !== 'all' && ev.category !== filterCategory) return false;
      if (q) {
        const hay = `${ev.title} ${ev.category} ${ev.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [store.events, rangeStart, rangeEnd, filterCategory, search]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, Array<CalendarEventItem & {occurrenceDate: string}>>();
    for (const ev of visibleOccurrences) {
      const list = map.get(ev.occurrenceDate) ?? [];
      list.push(ev);
      map.set(ev.occurrenceDate, list);
    }
    return map;
  }, [visibleOccurrences]);

  const shiftAnchor = (dir: -1 | 1) => {
    if (view === 'month') {
      const dt = parseLocalDateKey(anchorDate) ?? new Date();
      dt.setDate(1);
      dt.setMonth(dt.getMonth() + dir);
      setAnchorDate(getLocalDateKey(dt));
    } else if (view === 'week') {
      setAnchorDate(addDaysToDateKey(anchorDate, dir * 7));
    } else {
      setAnchorDate(addDaysToDateKey(anchorDate, dir));
    }
  };

  const headingLabel = useMemo(() => {
    if (view === 'month') {
      return `${monthMeta.year}-${String(monthMeta.month + 1).padStart(2, '0')}`;
    }
    if (view === 'week') {
      return `${weekDays[0]} ~ ${weekDays[6]}`;
    }
    return anchorDate;
  }, [view, monthMeta, weekDays, anchorDate]);

  return (
    <div className="space-y-6">
      {storageError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E] print:hidden"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{storageError}</span>
        </div>
      )}

      {/* Event form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#E2E8F0] bg-white p-5 print:hidden"
      >
        <h2 className="text-sm font-bold text-[#1E334A]">
          {editingId ? ui.calendar.editEvent : ui.calendar.newEvent}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.common.title}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={ui.calendar.titlePlaceholder}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E334A] focus:border-[#0F766E] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.common.date}
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#1E334A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.common.category}
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder={ui.calendar.categoryPlaceholder}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E334A]"
            />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.calendar.startTime}
            </label>
            <input
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#1E334A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.calendar.endTime}
            </label>
            <input
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#1E334A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.calendar.color}
            </label>
            <select
              value={color}
              onChange={(e) => setColor(e.target.value as CalendarColorId)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#1E334A]"
            >
              {COLOR_IDS.map((cid) => (
                <option key={cid} value={cid}>
                  {ui.calendar.colors[cid]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.calendar.recurrence}
            </label>
            <select
              value={recurrence}
              onChange={(e) => setRecurrence(e.target.value as RecurrenceRule)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#1E334A]"
            >
              <option value="none">{ui.common.none}</option>
              <option value="daily">{ui.common.daily}</option>
              <option value="weekly">{ui.common.weekly}</option>
              <option value="monthly">{ui.common.monthly}</option>
            </select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.common.notes}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E334A]"
            />
          </div>
        </div>

        {formError && (
          <p role="alert" className="mt-2.5 text-xs font-medium text-[#B91C1C]">
            {formError}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{editingId ? ui.common.save : ui.common.add}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => resetForm()}
              className="min-h-[44px] rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              {ui.common.cancel}
            </button>
          )}
        </div>
      </form>

      {/* Toolbar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-0.5">
            {(['month', 'week', 'day'] as CalendarViewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                className={`min-h-[38px] rounded-md px-3 text-xs font-semibold transition-colors ${
                  view === mode
                    ? 'bg-white text-[#0F766E] shadow-xs'
                    : 'text-[#475569] hover:text-[#1E334A]'
                }`}
              >
                {mode === 'month'
                  ? ui.calendar.viewMonth
                  : mode === 'week'
                    ? ui.calendar.viewWeek
                    : ui.calendar.viewDay}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAnchorDate(todayKey)}
            className="min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#1E334A] hover:bg-[#F8FAFC]"
          >
            {ui.common.today}
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => shiftAnchor(-1)}
              aria-label={ui.common.prev}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-[116px] text-center text-sm font-bold tabular-nums text-[#1E334A]">
              {headingLabel}
            </span>
            <button
              type="button"
              onClick={() => shiftAnchor(1)}
              aria-label={ui.common.next}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={ui.common.searchPlaceholder}
              className="min-h-[40px] w-44 rounded-lg border border-[#CBD5E1] bg-white pl-8 pr-2.5 text-xs text-[#1E334A]"
            />
          </div>
          {categories.length > 0 && (
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              aria-label={ui.calendar.filterCategory}
              className="min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#1E334A]"
            >
              <option value="all">{ui.common.all}</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#1E334A] hover:bg-[#F8FAFC]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.common.print}</span>
          </button>
        </div>
      </section>

      {/* Printable Calendar Area */}
      <div className="doc-print-area rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <div className="mb-4 hidden items-center justify-between border-b border-[#CBD5E1] pb-2 print:flex">
          <h2 className="text-lg font-bold text-[#1E334A]">{ui.calendar.printTitle}</h2>
          <span className="text-sm tabular-nums text-[#475569]">{headingLabel}</span>
        </div>

        {/* MONTH VIEW */}
        {view === 'month' && (
          <div className="overflow-x-auto">
            <div className="grid min-w-[640px] grid-cols-7 border-b border-[#E2E8F0] pb-2 text-center text-xs font-semibold text-[#64748B]">
              {ui.calendar.weekDaysShort.map((d, idx) => (
                <div
                  key={d}
                  className={idx === 0 ? 'text-[#B91C1C]' : idx === 6 ? 'text-[#2563EB]' : ''}
                >
                  {d}
                </div>
              ))}
            </div>
            <div className="grid min-w-[640px] grid-cols-7 divide-x divide-y divide-[#E2E8F0] border-b border-r border-[#E2E8F0]">
              {monthMeta.days.map((dayKey) => {
                const dt = parseLocalDateKey(dayKey)!;
                const isCurrentMonth = dt.getMonth() === monthMeta.month;
                const isToday = dayKey === todayKey;
                const list = eventsByDate.get(dayKey) ?? [];
                return (
                  <button
                    key={dayKey}
                    type="button"
                    onClick={() => {
                      setAnchorDate(dayKey);
                      setDate(dayKey);
                      setView('day');
                    }}
                    className={`flex min-h-[96px] flex-col items-stretch p-1.5 text-left transition-colors hover:bg-[#F8FAFC] ${
                      isCurrentMonth ? 'bg-white' : 'bg-[#F8FAFC] text-[#94A3B8]'
                    }`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs tabular-nums ${
                        isToday
                          ? 'bg-[#0F766E] font-bold text-white'
                          : isCurrentMonth
                            ? 'font-medium text-[#1E334A]'
                            : 'text-[#94A3B8]'
                      }`}
                    >
                      {dt.getDate()}
                    </span>
                    <div className="mt-1 space-y-1">
                      {list.slice(0, 3).map((ev) => {
                        const cs = COLOR_STYLES[ev.color];
                        return (
                          <div
                            key={`${ev.id}-${ev.occurrenceDate}`}
                            className={`truncate rounded border px-1.5 py-0.5 text-[11px] font-medium ${cs.bg} ${cs.border} ${cs.text}`}
                          >
                            {ev.startTime} {ev.title}
                          </div>
                        );
                      })}
                      {list.length > 3 && (
                        <div className="px-1 text-[10px] font-medium text-[#64748B]">
                          {ui.calendar.moreEvents.replace('{count}', String(list.length - 3))}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* WEEK VIEW */}
        {view === 'week' && (
          <div className="overflow-x-auto">
            <div className="min-w-[720px]">
              <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-[#E2E8F0]">
                <div className="p-2 text-[11px] text-[#94A3B8]">Time</div>
                {weekDays.map((dayKey, i) => {
                  const dt = parseLocalDateKey(dayKey)!;
                  const isToday = dayKey === todayKey;
                  return (
                    <div
                      key={dayKey}
                      className={`border-l border-[#E2E8F0] p-2 text-center text-xs ${
                        isToday ? 'bg-[#F0FDFA] font-bold text-[#0F766E]' : 'text-[#334155]'
                      }`}
                    >
                      <div>{ui.calendar.weekDaysShort[i]}</div>
                      <div className="tabular-nums">{dt.getMonth() + 1}/{dt.getDate()}</div>
                    </div>
                  );
                })}
              </div>

              <div className="divide-y divide-[#F1F5F9]">
                {HOURS.map((hour) => {
                  const hourPrefix = `${String(hour).padStart(2, '0')}:`;
                  return (
                    <div
                      key={hour}
                      className="grid min-h-[44px] grid-cols-[60px_repeat(7,1fr)]"
                    >
                      <div className="p-1.5 text-right text-[11px] tabular-nums text-[#94A3B8]">
                        {hourPrefix}00
                      </div>
                      {weekDays.map((dayKey) => {
                        const slotEvents = (eventsByDate.get(dayKey) ?? []).filter((ev) =>
                          ev.startTime.startsWith(hourPrefix)
                        );
                        return (
                          <div
                            key={`${dayKey}-${hour}`}
                            className="space-y-1 border-l border-[#E2E8F0] p-1"
                          >
                            {slotEvents.map((ev) => {
                              const cs = COLOR_STYLES[ev.color];
                              return (
                                <button
                                  key={`${ev.id}-${ev.occurrenceDate}`}
                                  type="button"
                                  onClick={() => handleEdit(ev)}
                                  className={`block w-full truncate rounded border px-1.5 py-0.5 text-left text-[11px] font-medium ${cs.bg} ${cs.border} ${cs.text}`}
                                >
                                  {ev.startTime} {ev.title}
                                </button>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* DAY VIEW */}
        {view === 'day' && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold tabular-nums text-[#1E334A]">
              {anchorDate}
            </h3>
            {(eventsByDate.get(anchorDate) ?? []).length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-10 text-center text-xs text-[#64748B]">
                {search || filterCategory !== 'all'
                  ? ui.calendar.noEventsMatch
                  : ui.calendar.noEventsDay}
              </p>
            ) : (
              <div className="space-y-2.5">
                {(eventsByDate.get(anchorDate) ?? []).map((ev) => {
                  const cs = COLOR_STYLES[ev.color];
                  return (
                    <article
                      key={`${ev.id}-${ev.occurrenceDate}`}
                      className={`break-inside-avoid flex flex-wrap items-start justify-between gap-3 rounded-lg border p-3.5 ${cs.bg} ${cs.border}`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tabular-nums text-[#334155]">
                          <span className={`h-2 w-2 rounded-full ${cs.dot}`} aria-hidden="true" />
                          <span>
                            {ev.startTime} – {ev.endTime}
                          </span>
                          <span className="text-[#64748B]">· {ev.category}</span>
                          {ev.recurrence !== 'none' && (
                            <span className="text-[#64748B]">
                              · {ev.recurrence === 'daily' ? ui.common.daily : ev.recurrence === 'weekly' ? ui.common.weekly : ui.common.monthly}
                            </span>
                          )}
                        </div>
                        <h4 className={`mt-1 text-sm font-bold ${cs.text}`}>
                          {ev.title}
                        </h4>
                        {ev.notes && (
                          <p className="mt-1 text-xs text-[#475569]">{ev.notes}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 print:hidden">
                        <button
                          type="button"
                          onClick={() => handleEdit(ev)}
                          aria-label={ui.common.edit}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-white/80 text-[#334155] hover:bg-white"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        {confirmDeleteId === ev.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(ev.id)}
                              className="min-h-[36px] rounded-md bg-[#B91C1C] px-2 text-[11px] font-semibold text-white"
                            >
                              {ui.common.confirmDelete}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[36px] rounded-md border border-[#CBD5E1] bg-white px-2 text-[11px] text-[#334155]"
                            >
                              {ui.common.cancel}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(ev.id)}
                            aria-label={ui.common.delete}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-white/80 text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
