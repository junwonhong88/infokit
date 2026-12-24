import {useMemo, useState, type FormEvent} from 'react';
import {
  AlertCircle,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  advanceDateByRecurrence,
  buildCsvText,
  diffCalendarDays,
  getLocalDateKey,
  loadTodoStore,
  makeId,
  saveTodoStore,
  triggerFileDownload,
  type RecurrenceRule,
  type TodoItem,
  type TodoPriority,
  type TodoStatus,
  type TodoStoreData,
} from '../../utils/productivityStore';
import type {ProductivityStrings} from '../../config/productivityI18n';

interface ProductivityTodoToolProps {
  ui: ProductivityStrings;
}

const STATUS_ORDER: TodoStatus[] = ['todo', 'in_progress', 'done'];

function priorityTextColor(priority: TodoPriority): string {
  if (priority === 'high') return 'text-[#B91C1C]';
  if (priority === 'low') return 'text-[#64748B]';
  return 'text-[#B45309]';
}

export function ProductivityTodoTool({ui}: ProductivityTodoToolProps) {
  const [initial] = useState(() => loadTodoStore());
  const [store, setStore] = useState<TodoStoreData>(initial.data);
  const [storageError, setStorageError] = useState<string | null>(
    initial.recoveredFromError ? ui.storageRecoveredNotice : null
  );
  const [notice, setNotice] = useState<string | null>(null);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(store.categories[0] ?? 'work');
  const [priority, setPriority] = useState<TodoPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<TodoStatus>('todo');
  const [recurrence, setRecurrence] = useState<RecurrenceRule>('none');
  const [newCat, setNewCat] = useState('');

  // Filter state
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | TodoStatus>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterDate, setFilterDate] = useState<'all' | 'overdue' | 'today' | 'upcoming'>('all');

  // Interaction state
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TodoStatus | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const todayKey = getLocalDateKey();

  const persist = (next: TodoStoreData) => {
    setStore(next);
    const res = saveTodoStore(next);
    if (!res.ok) {
      setStorageError(
        res.error === 'quota' ? ui.storageQuotaError : ui.storageUnavailableError
      );
    } else if (storageError === ui.storageQuotaError || storageError === ui.storageUnavailableError) {
      setStorageError(null);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory(store.categories[0] ?? 'work');
    setPriority('medium');
    setDueDate('');
    setStatus('todo');
    setRecurrence('none');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setNotice(null);

    if (editingId) {
      const nextItems = store.items.map((item) => {
        if (item.id !== editingId) return item;
        return {
          ...item,
          title: trimmed,
          description: description.trim(),
          category,
          priority,
          dueDate,
          status,
          recurrence,
          completedAt:
            status === 'done'
              ? item.completedAt ?? Date.now()
              : null,
        };
      });
      persist({...store, items: nextItems});
      resetForm();
      return;
    }

    const newItem: TodoItem = {
      id: makeId('todo'),
      title: trimmed,
      description: description.trim(),
      category,
      priority,
      dueDate,
      status,
      recurrence,
      createdAt: Date.now(),
      completedAt: status === 'done' ? Date.now() : null,
    };
    persist({...store, items: [newItem, ...store.items]});
    resetForm();
  };

  const handleStartEdit = (item: TodoItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description);
    setCategory(item.category);
    setPriority(item.priority);
    setDueDate(item.dueDate);
    setStatus(item.status);
    setRecurrence(item.recurrence);
    setNotice(null);
  };

  const handleAddCategory = () => {
    const trimmed = newCat.trim().slice(0, 40);
    if (!trimmed) return;
    if (store.categories.includes(trimmed)) {
      setCategory(trimmed);
      setNewCat('');
      return;
    }
    const nextCats = [...store.categories, trimmed];
    persist({...store, categories: nextCats});
    setCategory(trimmed);
    setNewCat('');
  };

  const moveItemStatus = (id: string, nextStatus: TodoStatus) => {
    const target = store.items.find((i) => i.id === id);
    if (!target || target.status === nextStatus) return;

    const updatedItems = store.items.map((i) =>
      i.id === id
        ? {
            ...i,
            status: nextStatus,
            completedAt: nextStatus === 'done' ? Date.now() : null,
          }
        : i
    );

    if (nextStatus === 'done' && target.recurrence !== 'none') {
      const baseDate = target.dueDate || todayKey;
      const nextDue = advanceDateByRecurrence(baseDate, target.recurrence);
      const nextItem: TodoItem = {
        ...target,
        id: makeId('todo'),
        status: 'todo',
        dueDate: nextDue,
        createdAt: Date.now(),
        completedAt: null,
      };
      persist({...store, items: [nextItem, ...updatedItems]});
      setNotice(ui.todo.recurringCreatedHint);
    } else {
      persist({...store, items: updatedItems});
      setNotice(null);
    }
  };

  const handleDelete = (id: string) => {
    persist({...store, items: store.items.filter((i) => i.id !== id)});
    setConfirmDeleteId(null);
    if (editingId === id) resetForm();
  };

  const statusLabel = (s: TodoStatus) =>
    s === 'todo'
      ? ui.todo.statusTodo
      : s === 'in_progress'
        ? ui.todo.statusInProgress
        : ui.todo.statusDone;

  const priorityLabel = (p: TodoPriority) =>
    p === 'high'
      ? ui.todo.priorityHigh
      : p === 'low'
        ? ui.todo.priorityLow
        : ui.todo.priorityMedium;

  const recurrenceLabel = (r: RecurrenceRule) =>
    r === 'daily'
      ? ui.common.daily
      : r === 'weekly'
        ? ui.common.weekly
        : r === 'monthly'
          ? ui.common.monthly
          : ui.common.none;

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.items.filter((item) => {
      if (filterStatus !== 'all' && item.status !== filterStatus) return false;
      if (filterCategory !== 'all' && item.category !== filterCategory) return false;
      if (filterDate !== 'all') {
        if (!item.dueDate) return false;
        const delta = diffCalendarDays(todayKey, item.dueDate);
        if (filterDate === 'overdue' && (delta >= 0 || item.status === 'done')) return false;
        if (filterDate === 'today' && delta !== 0) return false;
        if (filterDate === 'upcoming' && (delta < 0 || delta > 2 || item.status === 'done')) return false;
      }
      if (q) {
        const hay = `${item.title} ${item.description} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [store.items, filterStatus, filterCategory, filterDate, search, todayKey]);

  const stats = useMemo(() => {
    const total = store.items.length;
    const done = store.items.filter((i) => i.status === 'done').length;
    const overdue = store.items.filter(
      (i) => i.status !== 'done' && i.dueDate && diffCalendarDays(todayKey, i.dueDate) < 0
    ).length;
    const dueSoon = store.items.filter((i) => {
      if (i.status === 'done' || !i.dueDate) return false;
      const d = diffCalendarDays(todayKey, i.dueDate);
      return d >= 0 && d <= 2;
    }).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return {total, done, overdue, dueSoon, pct};
  }, [store.items, todayKey]);

  const handleExportCsv = () => {
    const rows = filteredItems.map((i) => [
      i.title,
      i.description,
      i.category,
      priorityLabel(i.priority),
      statusLabel(i.status),
      i.dueDate,
      recurrenceLabel(i.recurrence),
    ]);
    const csv = buildCsvText(ui.todo.csvHeaders, rows);
    triggerFileDownload(
      csv,
      `infokit-tasks-${todayKey}.csv`,
      'text/csv;charset=utf-8'
    );
  };

  return (
    <div className="space-y-6">
      {storageError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{storageError}</span>
        </div>
      )}

      {/* Summary & progress strip */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[#64748B]">{ui.todo.completionRate}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#1E334A]">
              {stats.pct}%
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">{ui.todo.statusDone}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#0F766E]">
              {stats.done}/{stats.total}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">{ui.todo.overdue}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#B91C1C]">
              {stats.overdue}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">{ui.todo.dueSoon}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#B45309]">
              {stats.dueSoon}
            </p>
          </div>
        </div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
          <div
            className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
            style={{width: `${stats.pct}%`}}
          />
        </div>
      </section>

      {/* Add / Edit form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#E2E8F0] bg-white p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#1E334A]">
            {editingId ? ui.todo.editTask : ui.todo.newTask}
          </h2>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder={ui.todo.addCategoryPlaceholder}
              className="min-h-[40px] w-36 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#1E334A] focus:border-[#0F766E] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddCategory}
              className="min-h-[40px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#1E334A] hover:bg-[#F1F5F9]"
            >
              {ui.todo.addCategoryBtn}
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.common.title}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={ui.todo.titlePlaceholder}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E334A] focus:border-[#0F766E] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.common.description}
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={ui.todo.descPlaceholder}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E334A] focus:border-[#0F766E] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.common.category}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#1E334A] focus:border-[#0F766E] focus:outline-none"
            >
              {store.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.todo.priority}
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TodoPriority)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#1E334A] focus:border-[#0F766E] focus:outline-none"
            >
              <option value="high">{ui.todo.priorityHigh}</option>
              <option value="medium">{ui.todo.priorityMedium}</option>
              <option value="low">{ui.todo.priorityLow}</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.todo.dueDate}
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#1E334A] focus:border-[#0F766E] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.todo.status}
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TodoStatus)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#1E334A] focus:border-[#0F766E] focus:outline-none"
            >
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {statusLabel(s)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.todo.recurrence}
            </label>
            <select
              value={recurrence}
              onChange={(e) => setRecurrence(e.target.value as RecurrenceRule)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#1E334A] focus:border-[#0F766E] focus:outline-none"
            >
              <option value="none">{ui.common.none}</option>
              <option value="daily">{ui.common.daily}</option>
              <option value="weekly">{ui.common.weekly}</option>
              <option value="monthly">{ui.common.monthly}</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{editingId ? ui.common.save : ui.common.add}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[44px] rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              {ui.common.cancel}
            </button>
          )}
          {notice && (
            <span role="status" className="text-xs font-medium text-[#0F766E]">
              {notice}
            </span>
          )}
        </div>
      </form>

      {/* Filters & CSV Export */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[180px] flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={ui.common.searchPlaceholder}
              aria-label={ui.common.searchPlaceholder}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 text-sm text-[#1E334A] focus:border-[#0F766E] focus:outline-none"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'all' | TodoStatus)}
            aria-label={ui.todo.filterStatus}
            className="min-h-[44px] rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#1E334A]"
          >
            <option value="all">{ui.todo.filterStatus}: {ui.common.all}</option>
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>{statusLabel(s)}</option>
            ))}
          </select>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            aria-label={ui.todo.filterCategory}
            className="min-h-[44px] rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#1E334A]"
          >
            <option value="all">{ui.todo.filterCategory}: {ui.common.all}</option>
            {store.categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <select
            value={filterDate}
            onChange={(e) =>
              setFilterDate(e.target.value as 'all' | 'overdue' | 'today' | 'upcoming')
            }
            aria-label={ui.todo.filterDate}
            className="min-h-[44px] rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#1E334A]"
          >
            <option value="all">{ui.todo.dateAll}</option>
            <option value="overdue">{ui.todo.dateOverdue}</option>
            <option value="today">{ui.todo.dateToday}</option>
            <option value="upcoming">{ui.todo.dateUpcoming}</option>
          </select>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#1E334A] hover:bg-[#F8FAFC]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.common.exportCsv}</span>
          </button>
        </div>
        <p className="mt-2.5 text-xs text-[#64748B]">{ui.todo.kanbanHint}</p>
      </section>

      {/* Kanban Board */}
      {store.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center text-sm text-[#64748B]">
          {ui.todo.emptyAll}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {STATUS_ORDER.map((colStatus) => {
            const colItems = filteredItems.filter((i) => i.status === colStatus);
            const isOver = dragOverCol === colStatus;
            return (
              <section
                key={colStatus}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol(colStatus);
                }}
                onDragLeave={() => setDragOverCol((prev) => (prev === colStatus ? null : prev))}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedId = e.dataTransfer.getData('text/plain') || dragId;
                  setDragOverCol(null);
                  setDragId(null);
                  if (droppedId) moveItemStatus(droppedId, colStatus);
                }}
                className={`flex min-h-[220px] flex-col rounded-xl border p-3.5 transition-colors ${
                  isOver
                    ? 'border-[#0F766E] bg-[#F0FDFA]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]'
                }`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <h3 className="text-sm font-bold text-[#1E334A]">
                    {statusLabel(colStatus)}
                  </h3>
                  <span className="text-xs font-semibold tabular-nums text-[#64748B]">
                    {colItems.length}
                  </span>
                </div>

                {colItems.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[#CBD5E1] bg-white/70 px-3 py-8 text-center text-xs text-[#94A3B8]">
                    {ui.todo.emptyColumn}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {colItems.map((item) => {
                      const delta = item.dueDate
                        ? diffCalendarDays(todayKey, item.dueDate)
                        : null;
                      const isOverdue =
                        item.status !== 'done' && delta !== null && delta < 0;
                      const isDueSoon =
                        item.status !== 'done' && delta !== null && delta >= 0 && delta <= 2;

                      return (
                        <article
                          key={item.id}
                          draggable
                          onDragStart={(e) => {
                            setDragId(item.id);
                            e.dataTransfer.setData('text/plain', item.id);
                            e.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragEnd={() => {
                            setDragId(null);
                            setDragOverCol(null);
                          }}
                          className={`rounded-lg border bg-white p-3.5 transition-shadow hover:shadow-xs ${
                            dragId === item.id
                              ? 'border-[#0F766E] opacity-60'
                              : 'border-[#E2E8F0]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4
                              className={`text-sm font-semibold text-[#1E334A] ${
                                item.status === 'done' ? 'line-through text-[#64748B]' : ''
                              }`}
                            >
                              {item.title}
                            </h4>
                            <span
                              className={`shrink-0 text-[11px] font-semibold ${priorityTextColor(item.priority)}`}
                            >
                              {priorityLabel(item.priority)}
                            </span>
                          </div>

                          {item.description && (
                            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                              {item.description}
                            </p>
                          )}

                          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#64748B]">
                            <span>{item.category}</span>
                            {item.dueDate && (
                              <span
                                className={`tabular-nums ${
                                  isOverdue
                                    ? 'font-semibold text-[#B91C1C]'
                                    : isDueSoon
                                      ? 'font-semibold text-[#B45309]'
                                      : ''
                                }`}
                              >
                                {item.dueDate}
                                {isOverdue ? ` · ${ui.todo.overdue}` : isDueSoon ? ` · ${ui.todo.dueSoon}` : ''}
                              </span>
                            )}
                            {item.recurrence !== 'none' && (
                              <span>{recurrenceLabel(item.recurrence)}</span>
                            )}
                          </div>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5">
                            <select
                              aria-label={`${ui.todo.moveTo}: ${item.title}`}
                              value={item.status}
                              onChange={(e) =>
                                moveItemStatus(item.id, e.target.value as TodoStatus)
                              }
                              className="min-h-[36px] rounded-md border border-[#CBD5E1] bg-white px-2 text-xs text-[#334155]"
                            >
                              {STATUS_ORDER.map((s) => (
                                <option key={s} value={s}>
                                  {statusLabel(s)}
                                </option>
                              ))}
                            </select>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(item)}
                                aria-label={ui.common.edit}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9] hover:text-[#1E334A]"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              {confirmDeleteId === item.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(item.id)}
                                    className="min-h-[36px] rounded-md bg-[#B91C1C] px-2 text-[11px] font-semibold text-white"
                                  >
                                    {ui.common.confirmDelete}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="min-h-[36px] rounded-md border border-[#CBD5E1] px-2 text-[11px] text-[#475569]"
                                  >
                                    {ui.common.cancel}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  aria-label={ui.common.delete}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
