import {useCallback, useEffect, useRef, useState} from 'react';
import {
  AlertCircle,
  Bell,
  BellOff,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getLocalDateKey,
  loadFocusStore,
  makeId,
  saveFocusStore,
  type FocusActiveTimer,
  type FocusSessionRecord,
  type FocusSettings,
  type FocusStoreData,
} from '../../utils/productivityStore';
import type {ProductivityStrings} from '../../config/productivityI18n';

interface ProductivityFocusToolProps {
  ui: ProductivityStrings;
}

type FocusMode = FocusActiveTimer['mode'];

function getModeDurationMs(mode: FocusMode, settings: FocusSettings): number {
  if (mode === 'short_break') return settings.shortBreakMinutes * 60_000;
  if (mode === 'long_break') return settings.longBreakMinutes * 60_000;
  return settings.focusMinutes * 60_000;
}

function formatClock(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function playGentleChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext})
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch {
    // ignore audio block errors
  }
}

export function ProductivityFocusTool({ui}: ProductivityFocusToolProps) {
  const [initial] = useState(() => loadFocusStore());
  const [store, setStore] = useState<FocusStoreData>(initial.data);
  const [storageError, setStorageError] = useState<string | null>(
    initial.recoveredFromError ? ui.storageRecoveredNotice : null
  );

  const initialTimer: FocusActiveTimer = initial.data.activeTimer ?? {
    mode: 'focus',
    running: false,
    remainingMs: initial.data.settings.focusMinutes * 60_000,
    endAt: null,
    cycleCount: 0,
    label: '',
  };

  const [timer, setTimer] = useState<FocusActiveTimer>(initialTimer);
  const [displayMs, setDisplayMs] = useState<number>(() => {
    if (initialTimer.running && initialTimer.endAt !== null) {
      return Math.max(0, initialTimer.endAt - Date.now());
    }
    return initialTimer.remainingMs;
  });
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);

  const notifySupported =
    typeof window !== 'undefined' && 'Notification' in window;
  const [notifyPermission, setNotifyPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => (notifySupported ? window.Notification.permission : 'unsupported'));

  const storeRef = useRef(store);
  storeRef.current = store;
  const timerRef = useRef(timer);
  timerRef.current = timer;

  const persistStore = useCallback(
    (next: FocusStoreData) => {
      setStore(next);
      storeRef.current = next;
      const res = saveFocusStore(next);
      if (!res.ok) {
        setStorageError(
          res.error === 'quota' ? ui.storageQuotaError : ui.storageUnavailableError
        );
      }
    },
    [ui.storageQuotaError, ui.storageUnavailableError]
  );

  const sendOptionalNotification = useCallback(
    (body: string) => {
      if (
        !notifySupported ||
        !storeRef.current.settings.notificationsEnabled ||
        window.Notification.permission !== 'granted'
      ) {
        return;
      }
      try {
        new window.Notification(ui.focus.notifyCompleteTitle, {body});
      } catch {
        // ignore notification constructor errors
      }
    },
    [notifySupported, ui.focus.notifyCompleteTitle]
  );

  const completePhase = useCallback(
    (completedTimer: FocusActiveTimer, recordSession: boolean) => {
      const s = storeRef.current.settings;
      let nextSessions = storeRef.current.sessions;
      let nextCycle = completedTimer.cycleCount;
      let nextMode: FocusMode = 'focus';

      if (completedTimer.mode === 'focus') {
        if (recordSession) {
          const now = Date.now();
          const rec: FocusSessionRecord = {
            id: makeId('fs'),
            completedAt: now,
            dateKey: getLocalDateKey(new Date(now)),
            durationMinutes: s.focusMinutes,
            label: completedTimer.label.trim(),
          };
          nextSessions = [rec, ...nextSessions].slice(0, 1000);
        }
        nextCycle = completedTimer.cycleCount + 1;
        nextMode =
          nextCycle % Math.max(1, s.sessionsBeforeLongBreak) === 0
            ? 'long_break'
            : 'short_break';
      } else {
        nextMode = 'focus';
      }

      const nextDuration = getModeDurationMs(nextMode, s);
      const nextTimer: FocusActiveTimer = {
        mode: nextMode,
        running: false,
        remainingMs: nextDuration,
        endAt: null,
        cycleCount: nextCycle,
        label: completedTimer.label,
      };
      setTimer(nextTimer);
      timerRef.current = nextTimer;
      setDisplayMs(nextDuration);
      persistStore({
        settings: s,
        sessions: nextSessions,
        activeTimer: nextTimer,
      });

      if (recordSession) {
        if (s.soundEnabled) playGentleChime();
        sendOptionalNotification(
          completedTimer.mode === 'focus'
            ? ui.focus.notifyFocusDoneBody
            : ui.focus.notifyBreakDoneBody
        );
      }
    },
    [
      persistStore,
      sendOptionalNotification,
      ui.focus.notifyBreakDoneBody,
      ui.focus.notifyFocusDoneBody,
    ]
  );

  const reconcileClock = useCallback(() => {
    const t = timerRef.current;
    if (!t.running || t.endAt === null) return;
    const left = t.endAt - Date.now();
    if (left <= 0) {
      completePhase(t, true);
    } else {
      setDisplayMs(left);
    }
  }, [completePhase]);

  // Strict timestamp ticker + visibilitychange reconciliation
  useEffect(() => {
    if (!timer.running) return;
    reconcileClock();
    const id = window.setInterval(reconcileClock, 250);
    const onVis = () => {
      if (document.visibilityState === 'visible') reconcileClock();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [timer.running, reconcileClock]);

  const updateTimerState = (next: FocusActiveTimer) => {
    setTimer(next);
    timerRef.current = next;
    setDisplayMs(
      next.running && next.endAt !== null
        ? Math.max(0, next.endAt - Date.now())
        : next.remainingMs
    );
    persistStore({...storeRef.current, activeTimer: next});
  };

  const handleStartOrResume = () => {
    const remaining = Math.max(1000, timer.remainingMs);
    updateTimerState({
      ...timer,
      running: true,
      remainingMs: remaining,
      endAt: Date.now() + remaining,
    });
  };

  const handlePause = () => {
    const left =
      timer.running && timer.endAt !== null
        ? Math.max(0, timer.endAt - Date.now())
        : timer.remainingMs;
    updateTimerState({
      ...timer,
      running: false,
      remainingMs: left,
      endAt: null,
    });
  };

  const handleReset = () => {
    const dur = getModeDurationMs(timer.mode, store.settings);
    updateTimerState({
      ...timer,
      running: false,
      remainingMs: dur,
      endAt: null,
    });
  };

  const handleModeSwitch = (mode: FocusMode) => {
    const dur = getModeDurationMs(mode, store.settings);
    updateTimerState({
      ...timer,
      mode,
      running: false,
      remainingMs: dur,
      endAt: null,
    });
  };

  const updateSetting = <K extends keyof FocusSettings>(
    key: K,
    value: FocusSettings[K]
  ) => {
    const nextSettings: FocusSettings = {...store.settings, [key]: value};
    let nextTimer = timer;
    if (!timer.running && (key === 'focusMinutes' || key === 'shortBreakMinutes' || key === 'longBreakMinutes')) {
      const dur = getModeDurationMs(timer.mode, nextSettings);
      nextTimer = {...timer, remainingMs: dur, endAt: null};
      setTimer(nextTimer);
      timerRef.current = nextTimer;
      setDisplayMs(dur);
    }
    persistStore({
      ...store,
      settings: nextSettings,
      activeTimer: nextTimer,
    });
  };

  const handleToggleNotification = async () => {
    if (!notifySupported) {
      setNotifyPermission('unsupported');
      return;
    }
    if (store.settings.notificationsEnabled && notifyPermission === 'granted') {
      updateSetting('notificationsEnabled', false);
      return;
    }
    try {
      const perm = await window.Notification.requestPermission();
      setNotifyPermission(perm);
      updateSetting('notificationsEnabled', perm === 'granted');
    } catch {
      setNotifyPermission('denied');
      updateSetting('notificationsEnabled', false);
    }
  };

  const handleDeleteSession = (id: string) => {
    persistStore({
      ...store,
      sessions: store.sessions.filter((s) => s.id !== id),
    });
  };

  const handleClearHistory = () => {
    persistStore({...store, sessions: []});
    setConfirmClearHistory(false);
  };

  const todayKey = getLocalDateKey();
  const todaySessions = store.sessions.filter((s) => s.dateKey === todayKey);
  const todayMinutes = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  const totalPhaseMs = getModeDurationMs(timer.mode, store.settings);
  const pctDone =
    totalPhaseMs > 0
      ? Math.max(0, Math.min(100, ((totalPhaseMs - displayMs) / totalPhaseMs) * 100))
      : 0;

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

      {/* Main timer card */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center sm:p-8">
        <div className="inline-flex flex-wrap justify-center gap-1 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-1">
          {(['focus', 'short_break', 'long_break'] as FocusMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleModeSwitch(m)}
              className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                timer.mode === m
                  ? 'bg-white text-[#0F766E] shadow-xs'
                  : 'text-[#475569] hover:text-[#1E334A]'
              }`}
            >
              {m === 'focus'
                ? ui.focus.modeFocus
                : m === 'short_break'
                  ? ui.focus.modeShortBreak
                  : ui.focus.modeLongBreak}
            </button>
          ))}
        </div>

        <div
          aria-live="off"
          className="mt-6 text-6xl font-extrabold tracking-tight tabular-nums text-[#1E334A] sm:text-7xl"
        >
          {formatClock(displayMs)}
        </div>

        <div className="mx-auto mt-5 h-2 max-w-md overflow-hidden rounded-full bg-[#E2E8F0]">
          <div
            className="h-full rounded-full bg-[#0F766E] transition-all duration-200"
            style={{width: `${pctDone}%`}}
          />
        </div>

        <div className="mx-auto mt-5 max-w-sm">
          <input
            type="text"
            value={timer.label}
            onChange={(e) =>
              updateTimerState({...timer, label: e.target.value.slice(0, 80)})
            }
            placeholder={ui.focus.sessionLabelPlaceholder}
            aria-label={ui.focus.sessionLabelPlaceholder}
            className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-center text-sm text-[#1E334A] focus:border-[#0F766E] focus:outline-none"
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {!timer.running ? (
            <button
              type="button"
              onClick={handleStartOrResume}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0F766E] px-7 text-sm font-bold text-white transition-colors hover:bg-[#115E59]"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>
                {displayMs < totalPhaseMs ? ui.focus.resume : ui.focus.start}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePause}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#1E334A] px-7 text-sm font-bold text-white transition-colors hover:bg-[#0F172A]"
            >
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>{ui.focus.pause}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{ui.focus.reset}</span>
          </button>
          <button
            type="button"
            onClick={() => completePhase(timer, false)}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]"
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" />
            <span>{ui.focus.skip}</span>
          </button>
        </div>

        <p className="mt-4 text-xs text-[#64748B]">{ui.focus.driftSafeNote}</p>
      </section>

      {/* Today stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs text-[#64748B]">{ui.focus.todayMinutes}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#0F766E]">
            {todayMinutes}
            {ui.focus.minutesUnit}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs text-[#64748B]">{ui.focus.todaySessions}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#1E334A]">
            {todaySessions.length}
            {ui.focus.sessionsUnit}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs text-[#64748B]">{ui.focus.cycleLabel}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#1E334A]">
            {timer.cycleCount}
          </p>
        </div>
      </div>

      {/* Settings & Notifications */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="text-sm font-bold text-[#1E334A]">
          {ui.focus.settingsTitle}
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.focus.focusDuration}
            </label>
            <input
              type="number"
              min={1}
              max={180}
              value={store.settings.focusMinutes}
              onChange={(e) =>
                updateSetting('focusMinutes', Math.max(1, Math.min(180, Number(e.target.value) || 25)))
              }
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm tabular-nums text-[#1E334A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.focus.shortBreakDuration}
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={store.settings.shortBreakMinutes}
              onChange={(e) =>
                updateSetting('shortBreakMinutes', Math.max(1, Math.min(60, Number(e.target.value) || 5)))
              }
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm tabular-nums text-[#1E334A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.focus.longBreakDuration}
            </label>
            <input
              type="number"
              min={1}
              max={90}
              value={store.settings.longBreakMinutes}
              onChange={(e) =>
                updateSetting('longBreakMinutes', Math.max(1, Math.min(90, Number(e.target.value) || 15)))
              }
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm tabular-nums text-[#1E334A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.focus.sessionsBeforeLong}
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={store.settings.sessionsBeforeLongBreak}
              onChange={(e) =>
                updateSetting('sessionsBeforeLongBreak', Math.max(1, Math.min(12, Number(e.target.value) || 4)))
              }
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm tabular-nums text-[#1E334A]"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#F1F5F9] pt-4">
          <button
            type="button"
            onClick={() => updateSetting('soundEnabled', !store.settings.soundEnabled)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#1E334A] hover:bg-[#F8FAFC]"
          >
            {store.settings.soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
            )}
            <span>{ui.focus.soundLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleNotification}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#1E334A] hover:bg-[#F8FAFC]"
          >
            {store.settings.notificationsEnabled && notifyPermission === 'granted' ? (
              <Bell className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
            ) : (
              <BellOff className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
            )}
            <span>
              {store.settings.notificationsEnabled && notifyPermission === 'granted'
                ? ui.focus.notifyDisableBtn
                : ui.focus.notifyEnableBtn}
            </span>
          </button>
        </div>

        <div className="mt-2.5 text-xs text-[#64748B]">
          {notifyPermission === 'unsupported' && ui.focus.notifyUnsupported}
          {notifyPermission === 'denied' && (
            <span className="text-[#B45309]">{ui.focus.notifyDenied}</span>
          )}
          {notifyPermission === 'granted' && store.settings.notificationsEnabled && (
            <span className="text-[#0F766E]">{ui.focus.notifyGranted}</span>
          )}
        </div>
      </section>

      {/* Session History */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#1E334A]">
            {ui.focus.historyTitle} ({store.sessions.length})
          </h2>
          {store.sessions.length > 0 &&
            (!confirmClearHistory ? (
              <button
                type="button"
                onClick={() => setConfirmClearHistory(true)}
                className="min-h-[38px] rounded-lg border border-[#FECACA] bg-white px-3 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
              >
                {ui.focus.clearHistory}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#991B1B]">
                  {ui.focus.clearHistoryConfirm}
                </span>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="min-h-[36px] rounded-md bg-[#B91C1C] px-2.5 text-xs font-semibold text-white"
                >
                  {ui.common.confirmDelete}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearHistory(false)}
                  className="min-h-[36px] rounded-md border border-[#CBD5E1] px-2.5 text-xs"
                >
                  {ui.common.cancel}
                </button>
              </div>
            ))}
        </div>

        {store.sessions.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-8 text-center text-xs text-[#64748B]">
            {ui.focus.emptyHistory}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[#F1F5F9]">
            {store.sessions.slice(0, 30).map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-3 py-2.5 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#1E334A]">
                    {s.label || ui.focus.unlabeledSession}
                  </p>
                  <p className="tabular-nums text-[#64748B]">
                    {s.dateKey} ·{' '}
                    {new Date(s.completedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <span className="font-bold tabular-nums text-[#0F766E]">
                  {s.durationMinutes}
                  {ui.focus.minutesUnit}
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteSession(s.id)}
                  aria-label={ui.common.delete}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
