import {useMemo, useState, type FormEvent} from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Pencil,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import {
  buildCsvText,
  formatCurrencyInt,
  formatIntToInputString,
  getLocalDateKey,
  getMonthKey,
  loadLedgerStore,
  makeId,
  parseCurrencyInputToInt,
  saveLedgerStore,
  shiftMonthKey,
  triggerFileDownload,
  type LedgerCategory,
  type LedgerEntry,
  type LedgerEntryType,
  type LedgerStoreData,
} from '../../utils/productivityStore';
import {
  getCurrencyForLocale,
  type ProductivityStrings,
} from '../../config/productivityI18n';
import type {GlobalLocaleCode} from '../../config/globalCountries';

interface ProductivityLedgerToolProps {
  ui: ProductivityStrings;
  locale: GlobalLocaleCode;
}

export function ProductivityLedgerTool({
  ui,
  locale,
}: ProductivityLedgerToolProps) {
  const currency = useMemo(() => getCurrencyForLocale(locale), [locale]);
  const [initial] = useState(() => loadLedgerStore());
  const [store, setStore] = useState<LedgerStoreData>(initial.data);
  const [storageError, setStorageError] = useState<string | null>(
    initial.recoveredFromError ? ui.storageRecoveredNotice : null
  );

  const [monthKey, setMonthKey] = useState(() => getMonthKey());
  const [entryType, setEntryType] = useState<LedgerEntryType>('expense');
  const [date, setDate] = useState(() => getLocalDateKey());
  const [amountInput, setAmountInput] = useState('');
  const [categoryId, setCategoryId] = useState('exp-food');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [memo, setMemo] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [budgetInput, setBudgetInput] = useState(() => {
    const b = initial.data.monthlyBudgets[getMonthKey()];
    return typeof b === 'number' ? formatIntToInputString(b, currency.decimals) : '';
  });
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<LedgerEntryType>('expense');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatLabel, setEditingCatLabel] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fmt = (amtInt: number) =>
    formatCurrencyInt(amtInt, currency.intlLocale, currency.code, currency.decimals);

  const getCategoryLabel = (cat: LedgerCategory | undefined, fallbackId: string) => {
    if (!cat) return fallbackId;
    if (cat.isDefault && ui.ledger.defaultCategories[cat.id]) {
      return ui.ledger.defaultCategories[cat.id];
    }
    return cat.label;
  };

  const getPaymentLabel = (key: string) => {
    if (key === 'card') return ui.ledger.paymentCard;
    if (key === 'cash') return ui.ledger.paymentCash;
    if (key === 'transfer') return ui.ledger.paymentTransfer;
    return ui.ledger.paymentOther;
  };

  const persist = (next: LedgerStoreData) => {
    setStore(next);
    const res = saveLedgerStore(next);
    if (!res.ok) {
      setStorageError(
        res.error === 'quota' ? ui.storageQuotaError : ui.storageUnavailableError
      );
    }
  };

  const typeCategories = useMemo(
    () => store.categories.filter((c) => c.type === entryType),
    [store.categories, entryType]
  );

  const handleTypeChange = (nextType: LedgerEntryType) => {
    setEntryType(nextType);
    const first = store.categories.find((c) => c.type === nextType);
    if (first) setCategoryId(first.id);
  };

  const resetForm = () => {
    setEditingId(null);
    setAmountInput('');
    setMemo('');
    setFormError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedInt = parseCurrencyInputToInt(amountInput, currency.decimals);
    if (parsedInt === null || parsedInt < 0) {
      setFormError(ui.ledger.invalidAmount);
      return;
    }
    setFormError(null);
    const entry: LedgerEntry = {
      id: editingId ?? makeId('lg'),
      type: entryType,
      date,
      amountInt: parsedInt,
      categoryId,
      paymentMethod,
      memo: memo.trim(),
    };
    const nextEntries = editingId
      ? store.entries.map((it) => (it.id === editingId ? entry : it))
      : [entry, ...store.entries];
    persist({...store, entries: nextEntries});
    resetForm();
  };

  const handleEdit = (entry: LedgerEntry) => {
    setEditingId(entry.id);
    setEntryType(entry.type);
    setDate(entry.date);
    setAmountInput(formatIntToInputString(entry.amountInt, currency.decimals));
    setCategoryId(entry.categoryId);
    setPaymentMethod(entry.paymentMethod);
    setMemo(entry.memo);
    setFormError(null);
  };

  const handleDelete = (id: string) => {
    persist({...store, entries: store.entries.filter((e) => e.id !== id)});
    setConfirmDeleteId(null);
    if (editingId === id) resetForm();
  };

  const handleMonthShift = (delta: number) => {
    const next = shiftMonthKey(monthKey, delta);
    setMonthKey(next);
    const saved = store.monthlyBudgets[next];
    setBudgetInput(typeof saved === 'number' ? formatIntToInputString(saved, currency.decimals) : '');
  };

  const handleSaveBudget = () => {
    if (!budgetInput.trim()) {
      const nextBudgets = {...store.monthlyBudgets};
      delete nextBudgets[monthKey];
      persist({...store, monthlyBudgets: nextBudgets});
      return;
    }
    const val = parseCurrencyInputToInt(budgetInput, currency.decimals);
    if (val === null || val < 0) {
      setFormError(ui.ledger.invalidAmount);
      return;
    }
    setFormError(null);
    persist({
      ...store,
      monthlyBudgets: {...store.monthlyBudgets, [monthKey]: val},
    });
  };

  const handleAddCategory = () => {
    const label = newCatName.trim().slice(0, 40);
    if (!label) return;
    const cat: LedgerCategory = {
      id: makeId('cat'),
      label,
      type: newCatType,
      isDefault: false,
    };
    persist({...store, categories: [...store.categories, cat]});
    setNewCatName('');
  };

  const handleSaveCategoryRename = (id: string) => {
    const trimmed = editingCatLabel.trim().slice(0, 40);
    if (!trimmed) return;
    persist({
      ...store,
      categories: store.categories.map((c) =>
        c.id === id ? {...c, label: trimmed, isDefault: false} : c
      ),
    });
    setEditingCatId(null);
    setEditingCatLabel('');
  };

  const handleDeleteCategory = (id: string) => {
    const fallbackId = store.categories.find((c) => c.id === id)?.type === 'income' ? 'inc-other' : 'exp-other';
    persist({
      ...store,
      categories: store.categories.filter((c) => c.id !== id),
      entries: store.entries.map((e) =>
        e.categoryId === id ? {...e, categoryId: fallbackId} : e
      ),
    });
  };

  const monthEntries = useMemo(
    () =>
      store.entries
        .filter((e) => e.date.startsWith(monthKey))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [store.entries, monthKey]
  );

  const prevMonthKey = useMemo(() => shiftMonthKey(monthKey, -1), [monthKey]);

  const agg = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byCat = new Map<string, number>();
    for (const e of monthEntries) {
      if (e.type === 'income') {
        income += e.amountInt;
      } else {
        expense += e.amountInt;
        byCat.set(e.categoryId, (byCat.get(e.categoryId) ?? 0) + e.amountInt);
      }
    }
    let prevExpense = 0;
    for (const e of store.entries) {
      if (e.date.startsWith(prevMonthKey) && e.type === 'expense') {
        prevExpense += e.amountInt;
      }
    }
    const breakdown = Array.from(byCat.entries())
      .map(([catId, sum]) => ({
        catId,
        label: getCategoryLabel(
          store.categories.find((c) => c.id === catId),
          catId
        ),
        sum,
        percent: expense > 0 ? Math.round((sum / expense) * 100) : 0,
      }))
      .sort((a, b) => b.sum - a.sum);
    return {income, expense, balance: income - expense, prevExpense, breakdown};
  }, [monthEntries, store.entries, prevMonthKey, store.categories, ui]);

  const monthBudget = store.monthlyBudgets[monthKey];
  const budgetUsedPct =
    typeof monthBudget === 'number' && monthBudget > 0
      ? Math.round((agg.expense / monthBudget) * 100)
      : null;

  const handleExportCsv = () => {
    const rows = monthEntries.map((e) => {
      const cat = store.categories.find((c) => c.id === e.categoryId);
      return [
        e.date,
        e.type === 'income' ? ui.ledger.income : ui.ledger.expense,
        formatIntToInputString(e.amountInt, currency.decimals),
        getCategoryLabel(cat, e.categoryId),
        getPaymentLabel(e.paymentMethod),
        e.memo,
      ];
    });
    const csv = buildCsvText(ui.ledger.csvHeaders, rows);
    triggerFileDownload(
      csv,
      `infokit-ledger-${monthKey}.csv`,
      'text/csv;charset=utf-8'
    );
  };

  const diffInt = agg.expense - agg.prevExpense;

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

      {/* Month switcher & actions */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 print:hidden">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleMonthShift(-1)}
            aria-label={ui.common.prev}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="min-w-[96px] text-center text-base font-bold tabular-nums text-[#1E334A]">
            {monthKey}
          </span>
          <button
            type="button"
            onClick={() => handleMonthShift(1)}
            aria-label={ui.common.next}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#64748B]">
            {currency.code}
          </span>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#1E334A] hover:bg-[#F8FAFC]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.common.exportCsv}</span>
          </button>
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

      {/* Summary Cards + Budget + MoM */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs text-[#64748B]">{ui.ledger.income}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#0F766E]">
            {fmt(agg.income)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs text-[#64748B]">{ui.ledger.expense}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#B91C1C]">
            {fmt(agg.expense)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs text-[#64748B]">{ui.ledger.balance}</p>
          <p
            className={`mt-1 text-2xl font-bold tabular-nums ${
              agg.balance < 0 ? 'text-[#B91C1C]' : 'text-[#1E334A]'
            }`}
          >
            {fmt(agg.balance)}
          </p>
        </div>
      </div>

      {/* Entry form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#E2E8F0] bg-white p-5 print:hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#1E334A]">
            {editingId ? ui.ledger.editEntry : ui.ledger.newEntry}
          </h2>
          <div className="inline-flex rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-0.5">
            {(['expense', 'income'] as LedgerEntryType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => handleTypeChange(t)}
                className={`min-h-[36px] rounded-md px-3.5 text-xs font-semibold ${
                  entryType === t
                    ? t === 'expense'
                      ? 'bg-white text-[#B91C1C] shadow-xs'
                      : 'bg-white text-[#0F766E] shadow-xs'
                    : 'text-[#64748B]'
                }`}
              >
                {t === 'expense' ? ui.ledger.expense : ui.ledger.income}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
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
              {ui.ledger.amount}
            </label>
            <input
              type="text"
              inputMode="decimal"
              required
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder={ui.ledger.amountPlaceholder}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm tabular-nums text-[#1E334A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.common.category}
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#1E334A]"
            >
              {typeCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {getCategoryLabel(c, c.id)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.ledger.paymentMethod}
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#1E334A]"
            >
              <option value="card">{ui.ledger.paymentCard}</option>
              <option value="cash">{ui.ledger.paymentCash}</option>
              <option value="transfer">{ui.ledger.paymentTransfer}</option>
              <option value="other">{ui.ledger.paymentOther}</option>
            </select>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              {ui.ledger.memo}
            </label>
            <input
              type="text"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder={ui.ledger.memoPlaceholder}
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
              onClick={resetForm}
              className="min-h-[44px] rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-semibold text-[#334155]"
            >
              {ui.common.cancel}
            </button>
          )}
        </div>
      </form>

      {/* Budget & MoM */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">
            {ui.ledger.budgetTitle} ({monthKey})
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-2 print:hidden">
            <input
              type="text"
              inputMode="decimal"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              placeholder={ui.ledger.budgetSetPlaceholder}
              className="min-h-[42px] w-44 rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm tabular-nums text-[#1E334A]"
            />
            <button
              type="button"
              onClick={handleSaveBudget}
              className="min-h-[42px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-[#1E334A] hover:bg-[#F1F5F9]"
            >
              {ui.ledger.budgetSave}
            </button>
          </div>

          {typeof monthBudget === 'number' && monthBudget > 0 ? (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#475569]">
                  {ui.ledger.budgetUsed.replace('{percent}', String(budgetUsedPct ?? 0))}
                </span>
                <span className="tabular-nums text-[#64748B]">
                  {fmt(agg.expense)} / {fmt(monthBudget)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className={`h-full rounded-full transition-all ${
                    agg.expense > monthBudget ? 'bg-[#B91C1C]' : 'bg-[#0F766E]'
                  }`}
                  style={{width: `${Math.min(100, budgetUsedPct ?? 0)}%`}}
                />
              </div>
              {agg.expense > monthBudget ? (
                <p role="alert" className="text-xs font-semibold text-[#B91C1C]">
                  {ui.ledger.budgetOverrun.replace('{amount}', fmt(agg.expense - monthBudget))}
                </p>
              ) : (
                <p className="text-xs font-medium text-[#0F766E]">
                  {ui.ledger.budgetRemaining.replace('{amount}', fmt(monthBudget - agg.expense))}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-3 text-xs text-[#64748B]">{ui.ledger.budgetUnset}</p>
          )}
        </section>

        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">{ui.ledger.momTitle}</h2>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#1E334A]">
            {fmt(agg.expense)}
          </p>
          {agg.prevExpense > 0 ? (
            <p
              className={`mt-1 text-xs font-semibold tabular-nums ${
                diffInt > 0 ? 'text-[#B91C1C]' : diffInt < 0 ? 'text-[#0F766E]' : 'text-[#64748B]'
              }`}
            >
              {ui.ledger.momExpenseDiff
                .replace('{prev}', fmt(agg.prevExpense))
                .replace('{diff}', `${diffInt >= 0 ? '+' : ''}${fmt(diffInt)}`)}
            </p>
          ) : (
            <p className="mt-1 text-xs text-[#64748B]">{ui.ledger.momNoPrev}</p>
          )}
        </section>
      </div>

      {/* Breakdown & Printable Ledger */}
      <div className="doc-print-area space-y-4">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1E334A]">
            {ui.ledger.categoryBreakdown}
          </h2>
          {agg.breakdown.length === 0 ? (
            <p className="mt-3 text-xs text-[#64748B]">{ui.ledger.noExpensesMonth}</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {agg.breakdown.map((row) => (
                <div key={row.catId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#334155]">{row.label}</span>
                    <span className="tabular-nums text-[#475569]">
                      {fmt(row.sum)} ({row.percent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className="h-full rounded-full bg-[#0F766E]"
                      style={{width: `${row.percent}%`}}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1E334A]">
              {ui.ledger.entriesTitle} ({monthKey})
            </h2>
            <span className="text-xs tabular-nums text-[#64748B]">
              {monthEntries.length}
            </span>
          </div>
          {monthEntries.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-8 text-center text-xs text-[#64748B]">
              {ui.ledger.noEntriesMonth}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="py-2 pr-3 font-semibold">{ui.common.date}</th>
                    <th className="py-2 pr-3 font-semibold">{ui.common.category}</th>
                    <th className="py-2 pr-3 font-semibold">{ui.ledger.paymentMethod}</th>
                    <th className="py-2 pr-3 font-semibold">{ui.ledger.memo}</th>
                    <th className="py-2 pr-3 text-right font-semibold">{ui.ledger.amount}</th>
                    <th className="py-2 text-right font-semibold print:hidden" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {monthEntries.map((entry) => {
                    const cat = store.categories.find((c) => c.id === entry.categoryId);
                    return (
                      <tr key={entry.id}>
                        <td className="py-2.5 pr-3 tabular-nums text-[#475569]">
                          {entry.date}
                        </td>
                        <td className="py-2.5 pr-3 font-medium text-[#1E334A]">
                          {getCategoryLabel(cat, entry.categoryId)}
                        </td>
                        <td className="py-2.5 pr-3 text-[#64748B]">
                          {getPaymentLabel(entry.paymentMethod)}
                        </td>
                        <td className="py-2.5 pr-3 text-[#475569]">{entry.memo}</td>
                        <td
                          className={`py-2.5 pr-3 text-right font-semibold tabular-nums ${
                            entry.type === 'income' ? 'text-[#0F766E]' : 'text-[#B91C1C]'
                          }`}
                        >
                          {entry.type === 'income' ? '+' : '-'}
                          {fmt(entry.amountInt)}
                        </td>
                        <td className="py-2 text-right print:hidden">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleEdit(entry)}
                              aria-label={ui.common.edit}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9]"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            {confirmDeleteId === entry.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(entry.id)}
                                  className="min-h-[32px] rounded-md bg-[#B91C1C] px-2 text-[11px] font-semibold text-white"
                                >
                                  {ui.common.confirmDelete}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="min-h-[32px] rounded-md border border-[#CBD5E1] px-2 text-[11px]"
                                >
                                  {ui.common.cancel}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(entry.id)}
                                aria-label={ui.common.delete}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Category management */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 print:hidden">
        <h2 className="text-sm font-bold text-[#1E334A]">
          {ui.ledger.manageCategories}
        </h2>
        <p className="mt-1 text-xs text-[#64748B]">{ui.ledger.deleteCategoryHint}</p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            value={newCatType}
            onChange={(e) => setNewCatType(e.target.value as LedgerEntryType)}
            className="min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#1E334A]"
          >
            <option value="expense">{ui.ledger.expense}</option>
            <option value="income">{ui.ledger.income}</option>
          </select>
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder={ui.ledger.newCategoryPlaceholder}
            className="min-h-[40px] w-48 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs text-[#1E334A]"
          />
          <button
            type="button"
            onClick={handleAddCategory}
            className="min-h-[40px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 text-xs font-semibold text-[#1E334A] hover:bg-[#F1F5F9]"
          >
            {ui.ledger.addCategory}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {store.categories.map((cat) => (
            <div
              key={cat.id}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs"
            >
              {editingCatId === cat.id ? (
                <>
                  <input
                    type="text"
                    value={editingCatLabel}
                    onChange={(e) => setEditingCatLabel(e.target.value)}
                    className="w-24 rounded border border-[#CBD5E1] bg-white px-1.5 py-0.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveCategoryRename(cat.id)}
                    className="font-semibold text-[#0F766E]"
                  >
                    {ui.common.save}
                  </button>
                </>
              ) : (
                <>
                  <span className={cat.type === 'income' ? 'text-[#0F766E]' : 'text-[#334155]'}>
                    {getCategoryLabel(cat, cat.id)}
                  </span>
                  {!cat.isDefault && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setEditingCatLabel(cat.label);
                        }}
                        aria-label={ui.common.edit}
                        className="text-[#64748B] hover:text-[#1E334A]"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        aria-label={ui.common.delete}
                        className="text-[#64748B] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
