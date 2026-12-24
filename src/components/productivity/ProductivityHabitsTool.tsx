import {useMemo, useState, type FormEvent} from 'react';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  addDaysToDateKey,
  calcHabitRateForRange,
  calcHabitStreak,
  getLocalDateKey,
  getMonthKey,
  isHabitScheduledOnDate,
  loadHabitsStore,
  makeId,
  parseLocalDateKey,
  saveHabitsStore,
  shiftMonthKey,
  type GoalItem,
  type HabitItem,
  type HabitsStoreData,
} from '../../utils/productivityStore';
import type {ProductivityStrings} from '../../config/productivityI18n';

interface ProductivityHabitsToolProps {
  ui: ProductivityStrings;
}

function getMonthDays(monthKey: string): string[] {
  const [yStr, mStr] = monthKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isFinite(y) || !Number.isFinite(m)) return [];
  const count = new Date(y, m, 0).getDate();
  return Array.from({length: count}, (_, i) => {
    const dt = new Date(y, m - 1, i + 1);
    return getLocalDateKey(dt);
  });
}

export function ProductivityHabitsTool({ui}: ProductivityHabitsToolProps) {
  const [initial] = useState(() => loadHabitsStore());
  const [store, setStore] = useState<HabitsStoreData>(initial.data);
  const [storageError, setStorageError] = useState<string | null>(
    initial.recoveredFromError ? ui.storageRecoveredNotice : null
  );

  const todayKey = getLocalDateKey();
  const [tab, setTab] = useState<'habits' | 'goals'>('habits');
  const [monthKey, setMonthKey] = useState(() => getMonthKey());

  // Habit form state
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [hTitle, setHTitle] = useState('');
  const [hDesc, setHDesc] = useState('');
  const [hFreq, setHFreq] = useState<'daily' | 'weekdays'>('daily');
  const [hDays, setHDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [hError, setHError] = useState<string | null>(null);
  const [confirmDeleteHabitId, setConfirmDeleteHabitId] = useState<string | null>(null);

  // Goal form state
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [gTitle, setGTitle] = useState('');
  const [gDesc, setGDesc] = useState('');
  const [gTargetDate, setGTargetDate] = useState('');
  const [gProgress, setGProgress] = useState(0);
  const [confirmDeleteGoalId, setConfirmDeleteGoalId] = useState<string | null>(null);

  const persist = (next: HabitsStoreData) => {
    setStore(next);
    const res = saveHabitsStore(next);
    if (!res.ok) {
      setStorageError(
        res.error === 'quota' ? ui.storageQuotaError : ui.storageUnavailableError
      );
    }
  };

  const monthDays = useMemo(() => getMonthDays(monthKey), [monthKey]);
  const weekStart = useMemo(() => addDaysToDateKey(todayKey, -6), [todayKey]);

  const resetHabitForm = () => {
    setEditingHabitId(null);
    setHTitle('');
    setHDesc('');
    setHFreq('daily');
    setHDays([1, 2, 3, 4, 5]);
    setHError(null);
  };

  const handleHabitSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = hTitle.trim();
    if (!trimmed) return;
    if (hFreq === 'weekdays' && hDays.length === 0) {
      setHError(ui.habits.selectDaysError);
      return;
    }
    setHError(null);
    if (editingHabitId) {
      const nextHabits = store.habits.map((h) =>
        h.id === editingHabitId
          ? {
              ...h,
              title: trimmed,
              description: hDesc.trim(),
              frequency: hFreq,
              targetDays: hFreq === 'daily' ? [] : [...hDays].sort(),
            }
          : h
      );
      persist({...store, habits: nextHabits});
      resetHabitForm();
      return;
    }
    const item: HabitItem = {
      id: makeId('hb'),
      title: trimmed,
      description: hDesc.trim(),
      frequency: hFreq,
      targetDays: hFreq === 'daily' ? [] : [...hDays].sort(),
      checkIns: [],
      createdAt: todayKey,
    };
    persist({...store, habits: [item, ...store.habits]});
    resetHabitForm();
  };

  const toggleDaySelect = (dayIdx: number) => {
    setHDays((prev) =>
      prev.includes(dayIdx)
        ? prev.filter((d) => d !== dayIdx)
        : [...prev, dayIdx].sort()
    );
  };

  const toggleCheckIn = (habitId: string, dateKey: string) => {
    const nextHabits = store.habits.map((h) => {
      if (h.id !== habitId) return h;
      const exists = h.checkIns.includes(dateKey);
      const nextCheckIns = exists
        ? h.checkIns.filter((d) => d !== dateKey)
        : [...h.checkIns, dateKey].sort();
      return {...h, checkIns: nextCheckIns};
    });
    persist({...store, habits: nextHabits});
  };

  const handleEditHabit = (habit: HabitItem) => {
    setEditingHabitId(habit.id);
    setHTitle(habit.title);
    setHDesc(habit.description);
    setHFreq(habit.frequency);
    setHDays(habit.targetDays.length > 0 ? [...habit.targetDays] : [1, 2, 3, 4, 5]);
    setHError(null);
  };

  const handleDeleteHabit = (id: string) => {
    persist({...store, habits: store.habits.filter((h) => h.id !== id)});
    setConfirmDeleteHabitId(null);
    if (editingHabitId === id) resetHabitForm();
  };

  // Goals CRUD
  const resetGoalForm = () => {
    setEditingGoalId(null);
    setGTitle('');
    setGDesc('');
    setGTargetDate('');
    setGProgress(0);
  };

  const handleGoalSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = gTitle.trim();
    if (!trimmed) return;
    const prog = Math.max(0, Math.min(100, Math.round(gProgress)));
    const status: GoalItem['status'] = prog >= 100 ? 'completed' : 'in_progress';
    if (editingGoalId) {
      const nextGoals = store.goals.map((g) =>
        g.id === editingGoalId
          ? {
              ...g,
              title: trimmed,
              description: gDesc.trim(),
              targetDate: gTargetDate,
              progress: prog,
              status,
              completedAt: status === 'completed' ? g.completedAt ?? todayKey : null,
            }
          : g
      );
      persist({...store, goals: nextGoals});
      resetGoalForm();
      return;
    }
    const item: GoalItem = {
      id: makeId('gl'),
      title: trimmed,
      description: gDesc.trim(),
      targetDate: gTargetDate,
      progress: prog,
      status,
      createdAt: todayKey,
      completedAt: status === 'completed' ? todayKey : null,
    };
    persist({...store, goals: [item, ...store.goals]});
    resetGoalForm();
  };

  const updateGoalProgress = (id: string, value: number) => {
    const prog = Math.max(0, Math.min(100, Math.round(value)));
    const status: GoalItem['status'] = prog >= 100 ? 'completed' : 'in_progress';
    persist({
      ...store,
      goals: store.goals.map((g) =>
        g.id === id
          ? {
              ...g,
              progress: prog,
              status,
              completedAt: status === 'completed' ? todayKey : null,
            }
          : g
      ),
    });
  };

  const toggleGoalComplete = (goal: GoalItem) => {
    if (goal.status === 'completed') {
      persist({
        ...store,
        goals: store.goals.map((g) =>
          g.id === goal.id
            ? {...g, status: 'in_progress', progress: Math.min(90, g.progress), completedAt: null}
            : g
        ),
      });
    } else {
      persist({
        ...store,
        goals: store.goals.map((g) =>
          g.id === goal.id
            ? {...g, status: 'completed', progress: 100, completedAt: todayKey}
            : g
        ),
      });
    }
  };

  const handleDeleteGoal = (id: string) => {
    persist({...store, goals: store.goals.filter((g) => g.id !== id)});
    setConfirmDeleteGoalId(null);
    if (editingGoalId === id) resetGoalForm();
  };

  const activeGoals = store.goals.filter((g) => g.status === 'in_progress');
  const completedGoals = store.goals.filter((g) => g.status === 'completed');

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

      {/* Sub-tabs */}
      <div className="inline-flex rounded-xl border border-[#CBD5E1] bg-white p-1">
        <button
          type="button"
          onClick={() => setTab('habits')}
          className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold transition-colors ${
            tab === 'habits' ? 'bg-[#0F766E] text-white' : 'text-[#475569] hover:text-[#1E334A]'
          }`}
        >
          {ui.habits.tabHabits} ({store.habits.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('goals')}
          className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold transition-colors ${
            tab === 'goals' ? 'bg-[#0F766E] text-white' : 'text-[#475569] hover:text-[#1E334A]'
          }`}
        >
          {ui.habits.tabGoals} ({store.goals.length})
        </button>
      </div>

      {tab === 'habits' && (
        <div className="space-y-5">
          {/* Habit form */}
          <form
            onSubmit={handleHabitSubmit}
            className="rounded-xl border border-[#E2E8F0] bg-white p-5"
          >
            <h2 className="text-sm font-bold text-[#1E334A]">
              {editingHabitId ? ui.habits.editHabit : ui.habits.newHabit}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  {ui.common.title}
                </label>
                <input
                  type="text"
                  required
                  value={hTitle}
                  onChange={(e) => setHTitle(e.target.value)}
                  placeholder={ui.habits.habitTitlePlaceholder}
                  className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E334A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  {ui.common.description}
                </label>
                <input
                  type="text"
                  value={hDesc}
                  onChange={(e) => setHDesc(e.target.value)}
                  placeholder={ui.habits.habitDescPlaceholder}
                  className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E334A]"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-xs font-medium text-[#334155]">
                <input
                  type="radio"
                  name="habit-freq"
                  checked={hFreq === 'daily'}
                  onChange={() => setHFreq('daily')}
                />
                <span>{ui.habits.freqDaily}</span>
              </label>
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-xs font-medium text-[#334155]">
                <input
                  type="radio"
                  name="habit-freq"
                  checked={hFreq === 'weekdays'}
                  onChange={() => setHFreq('weekdays')}
                />
                <span>{ui.habits.freqWeekdays}</span>
              </label>

              {hFreq === 'weekdays' && (
                <div className="flex flex-wrap gap-1.5">
                  {ui.habits.weekDaysShort.map((label, idx) => {
                    const active = hDays.includes(idx);
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => toggleDaySelect(idx)}
                        className={`min-h-[38px] min-w-[38px] rounded-md border text-xs font-semibold ${
                          active
                            ? 'border-[#0F766E] bg-[#0F766E] text-white'
                            : 'border-[#CBD5E1] bg-white text-[#475569]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {hError && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#B91C1C]">
                {hError}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{editingHabitId ? ui.common.save : ui.common.add}</span>
              </button>
              {editingHabitId && (
                <button
                  type="button"
                  onClick={resetHabitForm}
                  className="min-h-[44px] rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-semibold text-[#334155]"
                >
                  {ui.common.cancel}
                </button>
              )}
            </div>
          </form>

          {/* Month selector */}
          <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
            <button
              type="button"
              onClick={() => setMonthKey((m) => shiftMonthKey(m, -1))}
              aria-label={ui.common.prev}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="text-sm font-bold tabular-nums text-[#1E334A]">
              {monthKey}
            </span>
            <button
              type="button"
              onClick={() => setMonthKey((m) => shiftMonthKey(m, 1))}
              aria-label={ui.common.next}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {store.habits.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center text-sm text-[#64748B]">
              {ui.habits.emptyHabits}
            </div>
          ) : (
            <div className="space-y-4">
              {store.habits.map((habit) => {
                const checkedToday = habit.checkIns.includes(todayKey);
                const scheduledToday = isHabitScheduledOnDate(habit, todayKey);
                const streak = calcHabitStreak(habit, todayKey);
                const weekRate = calcHabitRateForRange(habit, weekStart, todayKey);
                const monthEnd = monthDays[monthDays.length - 1] ?? todayKey;
                const monthRate = calcHabitRateForRange(
                  habit,
                  monthDays[0] ?? todayKey,
                  monthEnd > todayKey ? todayKey : monthEnd
                );
                const totalRate = calcHabitRateForRange(habit, habit.createdAt, todayKey);
                const doneSet = new Set(habit.checkIns);

                return (
                  <article
                    key={habit.id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold text-[#1E334A]">
                          {habit.title}
                        </h3>
                        {habit.description && (
                          <p className="mt-1 text-xs text-[#475569]">
                            {habit.description}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums text-[#64748B]">
                          <span>
                            {ui.habits.streakLabel}:{' '}
                            <strong className="text-[#0F766E]">
                              {streak}
                              {ui.habits.daysUnit}
                            </strong>
                          </span>
                          <span>
                            {ui.habits.weekRate}: <strong>{weekRate.percent}%</strong>
                          </span>
                          <span>
                            {ui.habits.monthRate}: <strong>{monthRate.percent}%</strong>
                          </span>
                          <span>
                            {ui.habits.totalRate}: <strong>{totalRate.percent}%</strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCheckIn(habit.id, todayKey)}
                          className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors ${
                            checkedToday
                              ? 'border-[#0F766E] bg-[#0F766E] text-white'
                              : scheduledToday
                                ? 'border-[#0F766E] bg-white text-[#0F766E] hover:bg-[#F0FDFA]'
                                : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {checkedToday
                              ? ui.habits.checkedToday
                              : scheduledToday
                                ? ui.habits.checkToday
                                : ui.habits.notScheduledToday}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditHabit(habit)}
                          aria-label={ui.common.edit}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#CBD5E1] text-[#475569] hover:bg-[#F8FAFC]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        {confirmDeleteHabitId === habit.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteHabit(habit.id)}
                              className="min-h-[40px] rounded-lg bg-[#B91C1C] px-2.5 text-xs font-semibold text-white"
                            >
                              {ui.common.confirmDelete}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteHabitId(null)}
                              className="min-h-[40px] rounded-lg border border-[#CBD5E1] px-2.5 text-xs"
                            >
                              {ui.common.cancel}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteHabitId(habit.id)}
                            aria-label={ui.common.delete}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#CBD5E1] text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Monthly check-in grid */}
                    <div className="mt-4 overflow-x-auto pb-1">
                      <div className="flex min-w-[620px] flex-wrap gap-1.5">
                        {monthDays.map((dayKey) => {
                          const dt = parseLocalDateKey(dayKey)!;
                          const done = doneSet.has(dayKey);
                          const isToday = dayKey === todayKey;
                          const scheduled = isHabitScheduledOnDate(habit, dayKey);
                          return (
                            <button
                              key={dayKey}
                              type="button"
                              title={dayKey}
                              onClick={() => toggleCheckIn(habit.id, dayKey)}
                              className={`flex h-9 w-9 flex-col items-center justify-center rounded-md border text-[11px] tabular-nums transition-colors ${
                                done
                                  ? 'border-[#0F766E] bg-[#0F766E] font-bold text-white'
                                  : isToday
                                    ? 'border-[#0F766E] bg-[#F0FDFA] font-semibold text-[#0F766E]'
                                    : scheduled
                                      ? 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC]'
                                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]'
                              }`}
                            >
                              {dt.getDate()}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'goals' && (
        <div className="space-y-6">
          <form
            onSubmit={handleGoalSubmit}
            className="rounded-xl border border-[#E2E8F0] bg-white p-5"
          >
            <h2 className="text-sm font-bold text-[#1E334A]">
              {editingGoalId ? ui.habits.editGoal : ui.habits.newGoal}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  {ui.common.title}
                </label>
                <input
                  type="text"
                  required
                  value={gTitle}
                  onChange={(e) => setGTitle(e.target.value)}
                  placeholder={ui.habits.goalTitlePlaceholder}
                  className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E334A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  {ui.common.description}
                </label>
                <input
                  type="text"
                  value={gDesc}
                  onChange={(e) => setGDesc(e.target.value)}
                  placeholder={ui.habits.goalDescPlaceholder}
                  className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E334A]"
                />
              </div>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  {ui.habits.targetDate}
                </label>
                <input
                  type="date"
                  value={gTargetDate}
                  onChange={(e) => setGTargetDate(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E334A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#475569]">
                  {ui.habits.progress}: <span className="tabular-nums font-bold">{gProgress}%</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={gProgress}
                  onChange={(e) => setGProgress(Number(e.target.value))}
                  className="mt-2 w-full accent-[#0F766E]"
                />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{editingGoalId ? ui.common.save : ui.common.add}</span>
              </button>
              {editingGoalId && (
                <button
                  type="button"
                  onClick={resetGoalForm}
                  className="min-h-[44px] rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-semibold text-[#334155]"
                >
                  {ui.common.cancel}
                </button>
              )}
            </div>
          </form>

          {/* Active Goals */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-[#1E334A]">
              {ui.habits.activeGoals} ({activeGoals.length})
            </h3>
            {activeGoals.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-4 py-8 text-center text-xs text-[#64748B]">
                {ui.habits.emptyActiveGoals}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {activeGoals.map((goal) => (
                  <article
                    key={goal.id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-[#1E334A]">
                          {goal.title}
                        </h4>
                        {goal.description && (
                          <p className="mt-1 text-xs text-[#475569]">
                            {goal.description}
                          </p>
                        )}
                        {goal.targetDate && (
                          <p className="mt-1 text-[11px] tabular-nums text-[#64748B]">
                            {ui.habits.targetDate}: {goal.targetDate}
                          </p>
                        )}
                      </div>
                      <span className="text-sm font-bold tabular-nums text-[#0F766E]">
                        {goal.progress}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={goal.progress}
                      aria-label={`${ui.habits.progress}: ${goal.title}`}
                      onChange={(e) => updateGoalProgress(goal.id, Number(e.target.value))}
                      className="mt-3 w-full accent-[#0F766E]"
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleGoalComplete(goal)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#0F766E] px-3 text-xs font-semibold text-[#0F766E] hover:bg-[#F0FDFA]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{ui.habits.markComplete}</span>
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingGoalId(goal.id);
                            setGTitle(goal.title);
                            setGDesc(goal.description);
                            setGTargetDate(goal.targetDate);
                            setGProgress(goal.progress);
                          }}
                          aria-label={ui.common.edit}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        {confirmDeleteGoalId === goal.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteGoal(goal.id)}
                            className="min-h-[36px] rounded-md bg-[#B91C1C] px-2 text-[11px] font-semibold text-white"
                          >
                            {ui.common.confirmDelete}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteGoalId(goal.id)}
                            aria-label={ui.common.delete}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Completed Goals */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-[#64748B]">
              {ui.habits.completedGoals} ({completedGoals.length})
            </h3>
            {completedGoals.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-4 py-6 text-center text-xs text-[#94A3B8]">
                {ui.habits.emptyCompletedGoals}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {completedGoals.map((goal) => (
                  <article
                    key={goal.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-[#475569] line-through">
                          {goal.title}
                        </h4>
                        {goal.completedAt && (
                          <p className="mt-1 text-[11px] tabular-nums text-[#64748B]">
                            {goal.completedAt}
                          </p>
                        )}
                      </div>
                      <span className="text-xs font-bold tabular-nums text-[#0F766E]">
                        100%
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleGoalComplete(goal)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{ui.habits.reopenGoal}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGoal(goal.id)}
                        aria-label={ui.common.delete}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
