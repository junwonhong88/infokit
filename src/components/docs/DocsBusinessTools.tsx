import {useEffect, useMemo, useState} from 'react';
import {ArrowRightLeft, Building2, Check, Plus, Trash2} from 'lucide-react';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {getDocsSuiteStrings} from '../../config/docsSuiteMeta';
import {
  computeBusinessTotals,
  consumeTemplateHandoff,
  createDefaultBusinessDoc,
  deleteSavedDoc,
  formatDocDate,
  formatDocMoney,
  loadSavedDocs,
  loadSupplierProfile,
  makeId,
  saveSupplierProfile,
  saveTemplateHandoff,
  upsertSavedDoc,
  type BusinessDocData,
  type LineItem,
  type SavedDocumentRecord,
} from '../../utils/docsStudioEngine';
import {
  DocsSplitWorkspace,
  LogoUploader,
  PartyFieldsEditor,
  SpreadsheetImportBar,
} from './DocsStudioCommon';

const CURRENCIES = ['KRW', 'USD', 'EUR', 'GBP', 'JPY', 'CNY', 'CAD', 'AUD', 'INR', 'BRL'];

interface BusinessDocToolProps {
  slug: 'quotation' | 'invoice' | 'receipt' | 'transaction-statement';
  locale: GlobalLocaleCode;
  onNavigate?: (path: string) => void;
}

const CONVERSION_TARGETS: Record<
  'quotation' | 'invoice' | 'receipt' | 'transaction-statement',
  Array<{
    slug: 'quotation' | 'invoice' | 'receipt' | 'transaction-statement';
    path: string;
    labelKo: string;
    labelEn: string;
    titleKo: string;
    titleEn: string;
    prefix: string;
  }>
> = {
  quotation: [
    {slug: 'transaction-statement', path: '/platform/docs/transaction-statement', labelKo: '거래명세서로 전환', labelEn: 'Convert to Statement', titleKo: '거래명세서', titleEn: 'Transaction Statement', prefix: 'ST'},
    {slug: 'invoice', path: '/platform/docs/invoice', labelKo: '인보이스(청구서)로 전환', labelEn: 'Convert to Invoice', titleKo: '인보이스 (청구서)', titleEn: 'INVOICE', prefix: 'INV'},
    {slug: 'receipt', path: '/platform/docs/receipt', labelKo: '영수증으로 전환', labelEn: 'Convert to Receipt', titleKo: '영수증', titleEn: 'RECEIPT', prefix: 'RCP'},
  ],
  'transaction-statement': [
    {slug: 'invoice', path: '/platform/docs/invoice', labelKo: '인보이스(청구서)로 전환', labelEn: 'Convert to Invoice', titleKo: '인보이스 (청구서)', titleEn: 'INVOICE', prefix: 'INV'},
    {slug: 'receipt', path: '/platform/docs/receipt', labelKo: '영수증으로 전환', labelEn: 'Convert to Receipt', titleKo: '영수증', titleEn: 'RECEIPT', prefix: 'RCP'},
  ],
  invoice: [
    {slug: 'receipt', path: '/platform/docs/receipt', labelKo: '영수증으로 전환', labelEn: 'Convert to Receipt', titleKo: '영수증', titleEn: 'RECEIPT', prefix: 'RCP'},
    {slug: 'transaction-statement', path: '/platform/docs/transaction-statement', labelKo: '거래명세서로 전환', labelEn: 'Convert to Statement', titleKo: '거래명세서', titleEn: 'Transaction Statement', prefix: 'ST'},
  ],
  receipt: [
    {slug: 'transaction-statement', path: '/platform/docs/transaction-statement', labelKo: '거래명세서로 전환', labelEn: 'Convert to Statement', titleKo: '거래명세서', titleEn: 'Transaction Statement', prefix: 'ST'},
    {slug: 'quotation', path: '/platform/docs/quotation', labelKo: '견적서로 복제', labelEn: 'Copy to Quotation', titleKo: '견적서', titleEn: 'QUOTATION', prefix: 'QT'},
  ],
};

export function BusinessDocTool({slug, locale, onNavigate}: BusinessDocToolProps) {
  const ui = getDocsSuiteStrings(locale);
  const isKo = locale === 'ko-KR';

  const [docId, setDocId] = useState<string>(() => makeId(slug));
  const [doc, setDoc] = useState<BusinessDocData>(() => createDefaultBusinessDoc(slug, locale));
  const [savedDocs, setSavedDocs] = useState<SavedDocumentRecord[]>([]);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [hasSupplierProfile, setHasSupplierProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  // Hydrate from template handoff or latest saved doc for this slug
  useEffect(() => {
    setHasSupplierProfile(Boolean(loadSupplierProfile()));
    const allSaved = loadSavedDocs();
    setSavedDocs(allSaved);
    const handoff = consumeTemplateHandoff<BusinessDocData>(slug);
    if (handoff && typeof handoff === 'object') {
      setDocId(makeId(slug));
      setDoc(handoff);
      setHydrated(true);
      return;
    }
    const latest = allSaved.find((d) => d.slug === slug);
    if (latest && latest.data && typeof latest.data === 'object') {
      setDocId(latest.id);
      setDoc(latest.data as BusinessDocData);
      setLastSavedAt(latest.updatedAt);
    } else {
      setDoc(createDefaultBusinessDoc(slug, locale));
    }
    setHydrated(true);
  }, [slug, locale]);

  // Debounced autosave to localStorage
  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      const title = `${doc.docTitle} · ${doc.client.companyName || doc.docNumber}`;
      const next = upsertSavedDoc(slug, docId, title, doc);
      setSavedDocs(next);
      setLastSavedAt(Date.now());
    }, 650);
    return () => window.clearTimeout(timer);
  }, [doc, docId, slug, hydrated]);

  const totals = useMemo(() => computeBusinessTotals(doc), [doc]);

  const secondaryDateLabel =
    slug === 'quotation'
      ? ui.labels.validUntil
      : slug === 'invoice'
        ? ui.labels.dueDate
        : slug === 'receipt'
          ? isKo
            ? '거래 일시'
            : 'Transaction Time'
          : isKo
            ? '결제 예정일'
            : 'Settlement Date';

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setDoc((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? {...it, ...patch} : it)),
    }));
  };

  const addItem = () => {
    setDoc((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {id: makeId('item'), name: '', spec: '', qty: 1, unitPrice: 0, date: prev.issueDate},
      ],
    }));
  };

  const removeItem = (id: string) => {
    setDoc((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((it) => it.id !== id) : prev.items,
    }));
  };

  const handleSaveNow = () => {
    const title = `${doc.docTitle} · ${doc.client.companyName || doc.docNumber}`;
    const next = upsertSavedDoc(slug, docId, title, doc);
    setSavedDocs(next);
    setLastSavedAt(Date.now());
  };

  const handleDuplicate = () => {
    const newId = makeId(slug);
    const cloned: BusinessDocData = {
      ...doc,
      docNumber: `${doc.docNumber}-COPY`,
      items: doc.items.map((it) => ({...it, id: makeId('item')})),
    };
    setDocId(newId);
    setDoc(cloned);
    const next = upsertSavedDoc(
      slug,
      newId,
      `${cloned.docTitle} · ${cloned.client.companyName || cloned.docNumber}`,
      cloned
    );
    setSavedDocs(next);
    setLastSavedAt(Date.now());
  };

  const handleReset = () => {
    setDocId(makeId(slug));
    setDoc(createDefaultBusinessDoc(slug, locale));
    setLastSavedAt(null);
  };

  const handleLoadDoc = (rec: SavedDocumentRecord) => {
    setDocId(rec.id);
    setDoc(rec.data as BusinessDocData);
    setLastSavedAt(rec.updatedAt);
  };

  const handleDeleteDoc = (id: string) => {
    const next = deleteSavedDoc(id);
    setSavedDocs(next);
    if (id === docId) {
      handleReset();
    }
  };

  const handleSaveSupplierProfile = () => {
    if (saveSupplierProfile(doc.issuer)) {
      setHasSupplierProfile(true);
      setProfileNotice(isKo ? '내 회사 정보를 저장했습니다.' : 'Company profile saved.');
      window.setTimeout(() => setProfileNotice(null), 2600);
    }
  };

  const handleLoadSupplierProfile = () => {
    const profile = loadSupplierProfile();
    if (!profile) {
      setProfileNotice(isKo ? '저장된 회사 정보가 없습니다.' : 'No saved profile yet.');
      window.setTimeout(() => setProfileNotice(null), 2600);
      return;
    }
    setDoc((prev) => ({...prev, issuer: profile}));
    setProfileNotice(isKo ? '저장된 회사 정보를 불러왔습니다.' : 'Company profile loaded.');
    window.setTimeout(() => setProfileNotice(null), 2600);
  };

  const handleConvertDoc = (target: (typeof CONVERSION_TARGETS)[typeof slug][number]) => {
    const dateStamp = (doc.issueDate || new Date().toISOString().slice(0, 10)).replace(/-/g, '');
    const payload: BusinessDocData = {
      ...doc,
      docTitle: isKo ? target.titleKo : target.titleEn,
      docNumber: `${target.prefix}-${dateStamp}-${String(Math.floor(Math.random() * 900) + 100)}`,
      items: doc.items.map((it) => ({...it, id: makeId('item')})),
    };
    saveTemplateHandoff(target.slug, payload);
    if (onNavigate) {
      onNavigate(target.path);
    } else {
      window.location.href = `${target.path}/`;
    }
  };

  const editorContent = (
    <>
      <div className="rounded-xl border border-[#F0D9B5] bg-[#FEF8EC] px-3.5 py-2.5 text-xs leading-relaxed text-[#7C4A03]">
        {isKo
          ? '본 문서는 업무 참고용 초안이며 법률적·세무적 효력을 자동 보장하지 않습니다. 공식 제출 전 세금계산서·법정 서식 여부를 확인해 주세요.'
          : 'This draft is for business reference only and does not guarantee legal or tax validity. Verify statutory requirements before official submission.'}
      </div>

      {/* Document Handoff / Conversion */}
      <section className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E334A]">
            <ArrowRightLeft className="h-3.5 w-3.5 text-[#3975C6]" aria-hidden="true" />
            <span>{isKo ? '현재 입력값으로 다른 문서 바로 작성' : 'Convert current data to'}</span>
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CONVERSION_TARGETS[slug].map((target) => (
              <button
                key={target.slug}
                type="button"
                onClick={() => handleConvertDoc(target)}
                className="min-h-[30px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1E334A] transition-colors hover:border-[#3975C6] hover:text-[#2B63B8]"
              >
                {isKo ? target.labelKo : target.labelEn}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Basic Metadata & Logo */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-xs sm:col-span-2">
            <span className="font-semibold text-[#1E334A]">
              {isKo ? '문서 제목' : 'Document Title'}
            </span>
            <input
              type="text"
              maxLength={80}
              value={doc.docTitle}
              onChange={(e) => setDoc({...doc, docTitle: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-bold text-[#1E293B] focus:border-[#3975C6] focus:outline-none focus:ring-2 focus:ring-[#3975C6]/15"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{ui.labels.docNumber}</span>
            <input
              type="text"
              maxLength={50}
              value={doc.docNumber}
              onChange={(e) => setDoc({...doc, docNumber: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono-num text-[#1E293B] focus:border-[#3975C6] focus:outline-none focus:ring-2 focus:ring-[#3975C6]/15"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{isKo ? '통화' : 'Currency'}</span>
            <select
              value={doc.currency}
              onChange={(e) => setDoc({...doc, currency: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#3975C6] focus:outline-none"
            >
              {CURRENCIES.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{ui.labels.issueDate}</span>
            <input
              type="date"
              value={doc.issueDate}
              onChange={(e) => setDoc({...doc, issueDate: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm tabular-nums text-[#1E293B] focus:border-[#3975C6] focus:outline-none"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{secondaryDateLabel}</span>
            {slug === 'receipt' ? (
              <input
                type="text"
                maxLength={40}
                value={doc.secondaryDate}
                onChange={(e) => setDoc({...doc, secondaryDate: e.target.value})}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm tabular-nums text-[#1E293B] focus:border-[#3975C6] focus:outline-none"
              />
            ) : (
              <input
                type="date"
                value={doc.secondaryDate}
                onChange={(e) => setDoc({...doc, secondaryDate: e.target.value})}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm tabular-nums text-[#1E293B] focus:border-[#3975C6] focus:outline-none"
              />
            )}
          </label>
        </div>

        <div className="border-t border-[#F1F5F9] pt-3">
          <LogoUploader
            logoDataUrl={doc.logoDataUrl}
            onChange={(url) => setDoc({...doc, logoDataUrl: url})}
            ui={ui}
          />
        </div>
      </section>

      {/* Issuer & Client */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#475569]">
            <Building2 className="h-3.5 w-3.5 text-[#263B53]" aria-hidden="true" />
            <span>{isKo ? '공급자(내 회사) 정보 재사용' : 'Reuse My Company Info'}</span>
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleSaveSupplierProfile}
              className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1E334A] hover:border-[#263B53]"
            >
              {isKo ? '내 회사 정보 저장' : 'Save Profile'}
            </button>
            <button
              type="button"
              onClick={handleLoadSupplierProfile}
              disabled={!hasSupplierProfile}
              className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                hasSupplierProfile
                  ? 'border-[#31966B] bg-[#ECF7F2] text-[#1D4B43] hover:bg-[#DCF1E7]'
                  : 'cursor-not-allowed border-[#E2E8F0] bg-[#F1F5F9] text-[#94A3B8]'
              }`}
            >
              {isKo ? '불러오기' : 'Load Profile'}
            </button>
          </div>
        </div>
        {profileNotice && (
          <p role="status" className="inline-flex items-center gap-1 px-1 text-[11px] font-semibold text-[#1D6B4F]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{profileNotice}</span>
          </p>
        )}
        <PartyFieldsEditor
          title={
            slug === 'receipt'
              ? isKo
                ? '판매자 정보'
                : 'Seller'
              : ui.labels.issuer
          }
          value={doc.issuer}
          onChange={(issuer) => setDoc({...doc, issuer})}
          ui={ui}
        />
      </div>
      <PartyFieldsEditor
        title={
          slug === 'receipt'
            ? isKo
              ? '구매자 정보'
              : 'Buyer'
            : ui.labels.client
        }
        value={doc.client}
        onChange={(client) => setDoc({...doc, client})}
        ui={ui}
      />

      {/* Items + CSV/Excel Import */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-bold text-[#1E334A]">
            {isKo ? '품목 및 내역' : 'Line Items'}
          </h2>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#1E334A] hover:bg-white"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.addRow}</span>
          </button>
        </div>

        <SpreadsheetImportBar
          ui={ui}
          locale={locale}
          onImport={(imp) => {
            setDoc((prev) => ({
              ...prev,
              items: imp.items,
              client: imp.clientName
                ? {...prev.client, companyName: prev.client.companyName || imp.clientName}
                : prev.client,
            }));
          }}
        />

        <div className="space-y-2.5">
          {doc.items.map((item, idx) => {
            const lineTotal =
              (Number.isFinite(item.qty) ? Math.max(0, item.qty) : 0) *
              (Number.isFinite(item.unitPrice) ? Math.max(0, item.unitPrice) : 0);
            return (
              <div
                key={item.id}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#64748B] tabular-nums">
                    #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={ui.removeRow}
                    className="rounded p-1 text-[#64748B] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    placeholder={ui.labels.itemName}
                    value={item.name}
                    onChange={(e) => updateItem(item.id, {name: e.target.value})}
                    className="col-span-2 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-sm text-[#1E293B] sm:col-span-5"
                  />
                  <input
                    type="text"
                    placeholder={ui.labels.spec}
                    value={item.spec}
                    onChange={(e) => updateItem(item.id, {spec: e.target.value})}
                    className="col-span-2 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-sm text-[#1E293B] sm:col-span-2"
                  />
                  <input
                    type="number"
                    min={0}
                    step="any"
                    aria-label={ui.labels.qty}
                    placeholder={ui.labels.qty}
                    value={item.qty}
                    onChange={(e) => updateItem(item.id, {qty: Number(e.target.value) || 0})}
                    className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-right text-sm tabular-nums text-[#1E293B] sm:col-span-2"
                  />
                  <input
                    type="number"
                    min={0}
                    step="any"
                    aria-label={ui.labels.unitPrice}
                    placeholder={ui.labels.unitPrice}
                    value={item.unitPrice}
                    onChange={(e) =>
                      updateItem(item.id, {unitPrice: Number(e.target.value) || 0})
                    }
                    className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-right text-sm tabular-nums text-[#1E293B] sm:col-span-3"
                  />
                </div>
                <p className="mt-1.5 text-right text-xs font-semibold text-[#1E334A] tabular-nums">
                  {ui.labels.amount}: {formatDocMoney(lineTotal, doc.currency, locale)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Discount, Tax, Payment, Notes & Signature */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{ui.discount}</span>
            <div className="mt-1 flex gap-1.5">
              <select
                value={doc.discountType}
                onChange={(e) =>
                  setDoc({...doc, discountType: e.target.value as 'percent' | 'fixed'})
                }
                className="rounded-lg border border-[#CBD5E1] bg-white px-2 py-2 text-xs"
              >
                <option value="percent">%</option>
                <option value="fixed">{doc.currency}</option>
              </select>
              <input
                type="number"
                min={0}
                step="any"
                value={doc.discountValue}
                onChange={(e) => setDoc({...doc, discountValue: Number(e.target.value) || 0})}
                className="w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-right text-sm tabular-nums"
              />
            </div>
          </label>

          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{isKo ? '세금 항목명' : 'Tax Label'}</span>
            <input
              type="text"
              maxLength={30}
              value={doc.taxLabel}
              onChange={(e) => setDoc({...doc, taxLabel: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-sm"
            />
          </label>

          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{isKo ? '세율 (%)' : 'Tax Rate (%)'}</span>
            <input
              type="number"
              min={0}
              max={100}
              step="0.1"
              value={doc.taxRate}
              onChange={(e) => setDoc({...doc, taxRate: Number(e.target.value) || 0})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-right text-sm tabular-nums"
            />
          </label>
        </div>

        {(slug === 'receipt' || slug === 'invoice' || slug === 'quotation') && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {slug === 'receipt' && (
              <label className="block text-xs">
                <span className="font-medium text-[#475569]">{ui.labels.paymentMethod}</span>
                <input
                  type="text"
                  maxLength={50}
                  value={doc.paymentMethod}
                  onChange={(e) => setDoc({...doc, paymentMethod: e.target.value})}
                  placeholder={isKo ? '계좌이체 / 카드 / 현금' : 'Card / Transfer / Cash'}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                />
              </label>
            )}
            <label className={`block text-xs ${slug === 'receipt' ? '' : 'sm:col-span-2'}`}>
              <span className="font-medium text-[#475569]">{ui.labels.paymentInfo}</span>
              <input
                type="text"
                maxLength={160}
                value={doc.paymentInfo}
                onChange={(e) => setDoc({...doc, paymentInfo: e.target.value})}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
              />
            </label>
          </div>
        )}

        <label className="block text-xs">
          <span className="font-medium text-[#475569]">{ui.labels.notes}</span>
          <textarea
            rows={3}
            maxLength={1000}
            value={doc.notes}
            onChange={(e) => setDoc({...doc, notes: e.target.value})}
            className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm leading-relaxed"
          />
        </label>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{isKo ? '서명란 제목' : 'Signature Label'}</span>
            <input
              type="text"
              maxLength={40}
              value={doc.signatureLabel}
              onChange={(e) => setDoc({...doc, signatureLabel: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{isKo ? '서명자 이름' : 'Signer Name'}</span>
            <input
              type="text"
              maxLength={60}
              value={doc.signatureName}
              onChange={(e) => setDoc({...doc, signatureName: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
            />
          </label>
        </div>
      </section>
    </>
  );

  const previewContent = (
    <article className="space-y-6 text-[#1E293B]">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#1E334A] pb-4">
        <div className="flex items-start gap-3">
          {doc.logoDataUrl && (
            <img
              src={doc.logoDataUrl}
              alt="Logo"
              className="h-12 max-w-[120px] object-contain"
            />
          )}
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1E334A]">
              {doc.docTitle || 'DOCUMENT'}
            </h2>
            <p className="mt-1 text-xs text-[#64748B] font-mono-num">
              {ui.labels.docNumber}: {doc.docNumber || '—'}
            </p>
          </div>
        </div>
        <div className="text-right text-xs text-[#475569] tabular-nums space-y-0.5">
          <p>
            <span className="text-[#64748B]">{ui.labels.issueDate}:</span>{' '}
            {formatDocDate(doc.issueDate, locale)}
          </p>
          <p>
            <span className="text-[#64748B]">{secondaryDateLabel}:</span>{' '}
            {slug === 'receipt' ? doc.secondaryDate || '—' : formatDocDate(doc.secondaryDate, locale)}
          </p>
          {slug === 'receipt' && doc.paymentMethod && (
            <p>
              <span className="text-[#64748B]">{ui.labels.paymentMethod}:</span>{' '}
              {doc.paymentMethod}
            </p>
          )}
        </div>
      </header>

      {/* Parties */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[#E2E8F0] p-3.5 text-xs">
          <p className="font-bold text-[#1E334A]">
            {slug === 'receipt' ? (isKo ? '판매자' : 'Seller') : ui.labels.issuer}
          </p>
          <p className="mt-1.5 text-sm font-bold text-[#1E293B]">
            {doc.issuer.companyName || '—'}
          </p>
          {doc.issuer.contactName && <p className="mt-0.5 text-[#475569]">{doc.issuer.contactName}</p>}
          {doc.issuer.regNo && <p className="mt-0.5 text-[#64748B] tabular-nums">{doc.issuer.regNo}</p>}
          {doc.issuer.address && <p className="mt-0.5 text-[#475569]">{doc.issuer.address}</p>}
          {(doc.issuer.phone || doc.issuer.email) && (
            <p className="mt-0.5 text-[#64748B]">
              {[doc.issuer.phone, doc.issuer.email].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>

        <div className="rounded-lg border border-[#E2E8F0] p-3.5 text-xs">
          <p className="font-bold text-[#1E334A]">
            {slug === 'receipt' ? (isKo ? '구매자' : 'Buyer') : ui.labels.client}
          </p>
          <p className="mt-1.5 text-sm font-bold text-[#1E293B]">
            {doc.client.companyName || '—'}
          </p>
          {doc.client.contactName && <p className="mt-0.5 text-[#475569]">{doc.client.contactName}</p>}
          {doc.client.regNo && <p className="mt-0.5 text-[#64748B] tabular-nums">{doc.client.regNo}</p>}
          {doc.client.address && <p className="mt-0.5 text-[#475569]">{doc.client.address}</p>}
          {(doc.client.phone || doc.client.email) && (
            <p className="mt-0.5 text-[#64748B]">
              {[doc.client.phone, doc.client.email].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      </div>

      {/* Items Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-y border-[#1E334A] bg-[#F8FAFC] text-[#1E334A]">
              <th className="px-2 py-2.5 text-left font-bold">{ui.labels.itemName}</th>
              <th className="px-2 py-2.5 text-left font-bold">{ui.labels.spec}</th>
              <th className="px-2 py-2.5 text-right font-bold">{ui.labels.qty}</th>
              <th className="px-2 py-2.5 text-right font-bold">{ui.labels.unitPrice}</th>
              <th className="px-2 py-2.5 text-right font-bold">{ui.labels.amount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {doc.items.map((item) => {
              const amount =
                (Number.isFinite(item.qty) ? Math.max(0, item.qty) : 0) *
                (Number.isFinite(item.unitPrice) ? Math.max(0, item.unitPrice) : 0);
              return (
                <tr key={item.id}>
                  <td className="px-2 py-2.5 font-medium text-[#1E293B]">
                    {item.name || '—'}
                  </td>
                  <td className="px-2 py-2.5 text-[#64748B]">{item.spec || '—'}</td>
                  <td className="px-2 py-2.5 text-right tabular-nums">{item.qty}</td>
                  <td className="px-2 py-2.5 text-right tabular-nums">
                    {formatDocMoney(item.unitPrice, doc.currency, locale)}
                  </td>
                  <td className="px-2 py-2.5 text-right font-semibold tabular-nums">
                    {formatDocMoney(amount, doc.currency, locale)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex justify-end">
        <dl className="w-full max-w-xs space-y-1.5 text-xs tabular-nums">
          <div className="flex justify-between">
            <dt className="text-[#64748B]">{ui.subtotal}</dt>
            <dd className="font-semibold">{formatDocMoney(totals.subtotal, doc.currency, locale)}</dd>
          </div>
          {totals.discountAmount > 0 && (
            <div className="flex justify-between text-[#9F5528]">
              <dt>
                {ui.discount}
                {doc.discountType === 'percent' ? ` (${doc.discountValue}%)` : ''}
              </dt>
              <dd>-{formatDocMoney(totals.discountAmount, doc.currency, locale)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-[#64748B]">
              {doc.taxLabel || ui.tax} ({doc.taxRate}%)
            </dt>
            <dd className="font-semibold">{formatDocMoney(totals.taxAmount, doc.currency, locale)}</dd>
          </div>
          <div className="flex justify-between border-t-2 border-[#1E334A] pt-2 text-sm font-extrabold text-[#1E334A]">
            <dt>{ui.total}</dt>
            <dd>{formatDocMoney(totals.total, doc.currency, locale)}</dd>
          </div>
        </dl>
      </div>

      {/* Payment & Notes */}
      {(doc.paymentInfo || doc.notes) && (
        <div className="space-y-2 border-t border-[#E2E8F0] pt-4 text-xs text-[#475569]">
          {doc.paymentInfo && slug !== 'transaction-statement' && (
            <p>
              <span className="font-bold text-[#1E334A]">{ui.labels.paymentInfo}:</span>{' '}
              {doc.paymentInfo}
            </p>
          )}
          {doc.notes && (
            <p className="whitespace-pre-line leading-relaxed">
              <span className="font-bold text-[#1E334A]">{ui.labels.notes}:</span> {doc.notes}
            </p>
          )}
        </div>
      )}

      {/* Signature & Disclaimer */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[#E2E8F0] pt-5">
        <p className="max-w-sm text-[11px] leading-relaxed text-[#64748B]">
          {ui.nonStatutoryNotice}
        </p>
        <div className="min-w-[160px] text-center">
          <p className="text-[11px] font-semibold text-[#64748B]">{doc.signatureLabel}</p>
          <div className="mt-6 border-b border-[#475569] pb-1 text-xs font-semibold text-[#1E334A]">
            {doc.signatureName || '\u00A0'}
          </div>
        </div>
      </div>
    </article>
  );

  return (
    <DocsSplitWorkspace
      ui={ui}
      slug={slug}
      savedDocs={savedDocs}
      activeDocId={docId}
      lastSavedAt={lastSavedAt}
      onSaveNow={handleSaveNow}
      onDuplicate={handleDuplicate}
      onReset={handleReset}
      onLoadDoc={handleLoadDoc}
      onDeleteDoc={handleDeleteDoc}
      locale={locale}
      editorContent={editorContent}
      previewContent={previewContent}
    />
  );
}
