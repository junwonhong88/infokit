import {useEffect, useMemo, useState} from 'react';
import {ArrowRight, Check, Eye, Plus, Search, Trash2, X} from 'lucide-react';
import type {GlobalLocaleCode} from '../../config/globalCountries';
import {getDocsSuiteStrings} from '../../config/docsSuiteMeta';
import {
  CHECKLIST_PRESETS,
  CONTRACT_FORM_CATALOG,
  DOCS_TEMPLATES_LIBRARY,
  consumeTemplateHandoff,
  createDefaultChecklist,
  createDefaultContractDoc,
  createDefaultMeetingMinutes,
  createDefaultWorkLog,
  deleteSavedDoc,
  formatDocDate,
  loadSavedDocs,
  makeId,
  saveTemplateHandoff,
  upsertSavedDoc,
  type ChecklistDocData,
  type ContractDocData,
  type ContractFormId,
  type DocsTemplateDefinition,
  type MeetingMinutesData,
  type SavedDocumentRecord,
  type WorkLogData,
  type WorkLogEntry,
} from '../../utils/docsStudioEngine';
import {DocsSplitWorkspace, LogoUploader, PartyFieldsEditor} from './DocsStudioCommon';

/* ===================== 1. Contracts & Work Forms (9 forms) ===================== */
export function ContractsTool({locale}: {locale: GlobalLocaleCode}) {
  const ui = getDocsSuiteStrings(locale);
  const isKo = locale === 'ko-KR';

  const [docId, setDocId] = useState<string>(() => makeId('contracts'));
  const [doc, setDoc] = useState<ContractDocData>(() =>
    createDefaultContractDoc('labor-contract', locale)
  );
  const [savedDocs, setSavedDocs] = useState<SavedDocumentRecord[]>([]);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const all = loadSavedDocs();
    setSavedDocs(all);
    const handoff = consumeTemplateHandoff<ContractDocData>('contracts');
    if (handoff && handoff.bodySections) {
      setDocId(makeId('contracts'));
      setDoc(handoff);
      setHydrated(true);
      return;
    }
    const latest = all.find((d) => d.slug === 'contracts');
    if (latest && latest.data) {
      setDocId(latest.id);
      setDoc(latest.data as ContractDocData);
      setLastSavedAt(latest.updatedAt);
    }
    setHydrated(true);
  }, [locale]);

  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => {
      const next = upsertSavedDoc('contracts', docId, `${doc.docTitle} · ${doc.docNumber}`, doc);
      setSavedDocs(next);
      setLastSavedAt(Date.now());
    }, 650);
    return () => window.clearTimeout(t);
  }, [doc, docId, hydrated]);

  const switchForm = (formId: ContractFormId) => {
    setDocId(makeId('contracts'));
    setDoc(createDefaultContractDoc(formId, locale));
  };

  const editorContent = (
    <>
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4">
        <p className="text-xs font-bold text-[#1E334A]">
          {isKo ? '서식 선택 (9종)' : 'Select Form Template (9)'}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {CONTRACT_FORM_CATALOG.map((form) => {
            const active = doc.formId === form.id;
            return (
              <button
                key={form.id}
                type="button"
                onClick={() => switchForm(form.id)}
                className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#1E334A] bg-[#1E334A] text-white'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:text-[#1E334A]'
                }`}
              >
                {isKo ? form.labelKo : form.labelEn}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-xs sm:col-span-2">
            <span className="font-semibold text-[#1E334A]">
              {isKo ? '문서 제목' : 'Document Title'}
            </span>
            <input
              type="text"
              value={doc.docTitle}
              onChange={(e) => setDoc({...doc, docTitle: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-bold"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{ui.labels.docNumber}</span>
            <input
              type="text"
              value={doc.docNumber}
              onChange={(e) => setDoc({...doc, docNumber: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono-num"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{ui.labels.issueDate}</span>
            <input
              type="date"
              value={doc.issueDate}
              onChange={(e) => setDoc({...doc, issueDate: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm tabular-nums"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">
              {isKo ? '시작 / 효력 발생일' : 'Effective Date'}
            </span>
            <input
              type="date"
              value={doc.effectiveDate}
              onChange={(e) => setDoc({...doc, effectiveDate: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm tabular-nums"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">
              {isKo ? '종료 / 예정일' : 'End / Target Date'}
            </span>
            <input
              type="date"
              value={doc.endDate}
              onChange={(e) => setDoc({...doc, endDate: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm tabular-nums"
            />
          </label>
          <label className="block text-xs sm:col-span-2">
            <span className="font-medium text-[#475569]">
              {isKo ? '금액 / 보수 / 제출 용도' : 'Compensation / Purpose'}
            </span>
            <input
              type="text"
              value={doc.amountLabel}
              onChange={(e) => setDoc({...doc, amountLabel: e.target.value})}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
            />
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

      <PartyFieldsEditor
        title={isKo ? '당사자 갑 / 회사 / 수신처' : 'Party A / Organization'}
        value={doc.partyA}
        onChange={(partyA) => setDoc({...doc, partyA})}
        ui={ui}
      />
      <PartyFieldsEditor
        title={isKo ? '당사자 을 / 작성자 / 대상자' : 'Party B / Individual'}
        value={doc.partyB}
        onChange={(partyB) => setDoc({...doc, partyB})}
        ui={ui}
      />

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#1E334A]">
            {isKo ? '조항 및 본문 내용 (자유 편집)' : 'Editable Clauses & Content'}
          </h2>
          <button
            type="button"
            onClick={() =>
              setDoc((prev) => ({
                ...prev,
                bodySections: [
                  ...prev.bodySections,
                  {id: makeId('sec'), heading: isKo ? '추가 조항' : 'Additional Clause', content: ''},
                ],
              }))
            }
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#1E334A]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isKo ? '조항 추가' : 'Add Section'}</span>
          </button>
        </div>
        {doc.bodySections.map((sec) => (
          <div key={sec.id} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={sec.heading}
                onChange={(e) =>
                  setDoc((prev) => ({
                    ...prev,
                    bodySections: prev.bodySections.map((s) =>
                      s.id === sec.id ? {...s, heading: e.target.value} : s
                    ),
                  }))
                }
                className="flex-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-bold"
              />
              <button
                type="button"
                onClick={() =>
                  setDoc((prev) => ({
                    ...prev,
                    bodySections:
                      prev.bodySections.length > 1
                        ? prev.bodySections.filter((s) => s.id !== sec.id)
                        : prev.bodySections,
                  }))
                }
                aria-label="삭제"
                className="rounded p-1.5 text-[#64748B] hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <textarea
              rows={3}
              value={sec.content}
              onChange={(e) =>
                setDoc((prev) => ({
                  ...prev,
                  bodySections: prev.bodySections.map((s) =>
                    s.id === sec.id ? {...s, content: e.target.value} : s
                  ),
                }))
              }
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs leading-relaxed"
            />
          </div>
        ))}
      </section>
    </>
  );

  const previewContent = (
    <article className="space-y-5 text-[#1E293B]">
      <header className="border-b-2 border-[#1E334A] pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {doc.logoDataUrl && (
              <img src={doc.logoDataUrl} alt="Logo" className="h-10 max-w-[100px] object-contain" />
            )}
            <h2 className="text-2xl font-extrabold text-[#1E334A]">{doc.docTitle}</h2>
          </div>
          <div className="text-right text-xs text-[#64748B] tabular-nums">
            <p>{doc.docNumber}</p>
            <p>{formatDocDate(doc.issueDate, locale)}</p>
          </div>
        </div>
        <p className="mt-2 text-xs text-[#475569] tabular-nums">
          {formatDocDate(doc.effectiveDate, locale)} ~ {formatDocDate(doc.endDate, locale)}
          {doc.amountLabel ? ` · ${doc.amountLabel}` : ''}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
        <div className="rounded-lg border border-[#E2E8F0] p-3">
          <p className="font-bold text-[#1E334A]">
            {isKo ? '갑 / 회사 / 수신처' : 'Party A'}
          </p>
          <p className="mt-1 font-semibold">{doc.partyA.companyName || '—'}</p>
          <p className="text-[#64748B]">
            {[doc.partyA.contactName, doc.partyA.phone].filter(Boolean).join(' · ')}
          </p>
          {doc.partyA.address && <p className="text-[#64748B]">{doc.partyA.address}</p>}
        </div>
        <div className="rounded-lg border border-[#E2E8F0] p-3">
          <p className="font-bold text-[#1E334A]">
            {isKo ? '을 / 작성자 / 대상자' : 'Party B'}
          </p>
          <p className="mt-1 font-semibold">{doc.partyB.companyName || '—'}</p>
          <p className="text-[#64748B]">
            {[doc.partyB.contactName, doc.partyB.phone].filter(Boolean).join(' · ')}
          </p>
          {doc.partyB.address && <p className="text-[#64748B]">{doc.partyB.address}</p>}
        </div>
      </div>

      <div className="space-y-4">
        {doc.bodySections.map((sec) => (
          <section key={sec.id} className="break-inside-avoid">
            <h3 className="text-sm font-bold text-[#1E334A]">{sec.heading}</h3>
            <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#334155]">
              {sec.content || '—'}
            </p>
          </section>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6 border-t border-[#E2E8F0] pt-6 text-center text-xs">
        <div>
          <p className="text-[#64748B]">{isKo ? '갑 / 회사 확인 (서명·날인)' : 'Party A Signature'}</p>
          <div className="mt-8 border-b border-[#475569] pb-1 font-semibold">
            {doc.partyA.contactName || doc.partyA.companyName || '\u00A0'}
          </div>
        </div>
        <div>
          <p className="text-[#64748B]">{isKo ? '을 / 작성자 확인 (서명·날인)' : 'Party B Signature'}</p>
          <div className="mt-8 border-b border-[#475569] pb-1 font-semibold">
            {doc.partyB.contactName || doc.partyB.companyName || '\u00A0'}
          </div>
        </div>
      </div>

      <p className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[11px] leading-relaxed text-[#64748B]">
        {ui.legalNotice}
      </p>
    </article>
  );

  return (
    <DocsSplitWorkspace
      ui={ui}
      slug="contracts"
      savedDocs={savedDocs}
      activeDocId={docId}
      lastSavedAt={lastSavedAt}
      onSaveNow={() => {
        setSavedDocs(upsertSavedDoc('contracts', docId, `${doc.docTitle} · ${doc.docNumber}`, doc));
        setLastSavedAt(Date.now());
      }}
      onDuplicate={() => {
        const nid = makeId('contracts');
        const cloned = {...doc, docNumber: `${doc.docNumber}-COPY`};
        setDocId(nid);
        setDoc(cloned);
        setSavedDocs(upsertSavedDoc('contracts', nid, `${cloned.docTitle} · ${cloned.docNumber}`, cloned));
        setLastSavedAt(Date.now());
      }}
      onReset={() => {
        setDocId(makeId('contracts'));
        setDoc(createDefaultContractDoc(doc.formId, locale));
        setLastSavedAt(null);
      }}
      onLoadDoc={(rec) => {
        setDocId(rec.id);
        setDoc(rec.data as ContractDocData);
        setLastSavedAt(rec.updatedAt);
      }}
      onDeleteDoc={(id) => {
        const next = deleteSavedDoc(id);
        setSavedDocs(next);
        if (id === docId) setDoc(createDefaultContractDoc(doc.formId, locale));
      }}
      locale={locale}
      editorContent={editorContent}
      previewContent={previewContent}
    />
  );
}

/* ===================== 2. Meeting Minutes ===================== */
export function MeetingMinutesTool({locale}: {locale: GlobalLocaleCode}) {
  const ui = getDocsSuiteStrings(locale);
  const isKo = locale === 'ko-KR';
  const [docId, setDocId] = useState<string>(() => makeId('mtg'));
  const [doc, setDoc] = useState<MeetingMinutesData>(() => createDefaultMeetingMinutes(locale));
  const [savedDocs, setSavedDocs] = useState<SavedDocumentRecord[]>([]);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const all = loadSavedDocs();
    setSavedDocs(all);
    const handoff = consumeTemplateHandoff<MeetingMinutesData>('meeting-minutes');
    if (handoff) {
      setDocId(makeId('mtg'));
      setDoc(handoff);
      setHydrated(true);
      return;
    }
    const latest = all.find((d) => d.slug === 'meeting-minutes');
    if (latest && latest.data) {
      setDocId(latest.id);
      setDoc(latest.data as MeetingMinutesData);
      setLastSavedAt(latest.updatedAt);
    }
    setHydrated(true);
  }, [locale]);

  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => {
      setSavedDocs(upsertSavedDoc('meeting-minutes', docId, doc.docTitle, doc));
      setLastSavedAt(Date.now());
    }, 650);
    return () => window.clearTimeout(t);
  }, [doc, docId, hydrated]);

  const editorContent = (
    <>
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <label className="block text-xs">
          <span className="font-semibold text-[#1E334A]">{isKo ? '회의 제목' : 'Meeting Title'}</span>
          <input type="text" value={doc.docTitle} onChange={(e) => setDoc({...doc, docTitle: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-bold" />
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{isKo ? '날짜 및 시간' : 'Date & Time'}</span>
            <input type="text" value={doc.dateTime} onChange={(e) => setDoc({...doc, dateTime: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm tabular-nums" />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{isKo ? '장소 / 링크' : 'Location'}</span>
            <input type="text" value={doc.location} onChange={(e) => setDoc({...doc, location: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
          </label>
        </div>
        <label className="block text-xs">
          <span className="font-medium text-[#475569]">{isKo ? '참석자' : 'Attendees'}</span>
          <input type="text" value={doc.attendees} onChange={(e) => setDoc({...doc, attendees: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
        </label>
        <label className="block text-xs">
          <span className="font-medium text-[#475569]">{isKo ? '회의 목적' : 'Purpose'}</span>
          <input type="text" value={doc.purpose} onChange={(e) => setDoc({...doc, purpose: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
        </label>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <label className="block text-xs">
          <span className="font-semibold text-[#1E334A]">{isKo ? '주요 논의 내용' : 'Key Discussions'}</span>
          <textarea rows={4} value={doc.discussions} onChange={(e) => setDoc({...doc, discussions: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm leading-relaxed" />
        </label>
        <label className="block text-xs">
          <span className="font-semibold text-[#1E334A]">{isKo ? '결정 사항' : 'Decisions'}</span>
          <textarea rows={3} value={doc.decisions} onChange={(e) => setDoc({...doc, decisions: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm leading-relaxed" />
        </label>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#1E334A]">{isKo ? '담당자 및 후속 조치' : 'Action Items'}</h2>
          <button
            type="button"
            onClick={() =>
              setDoc((p) => ({
                ...p,
                actionItems: [...p.actionItems, {id: makeId('act'), task: '', owner: '', due: '', done: false}],
              }))
            }
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.addRow}</span>
          </button>
        </div>
        {doc.actionItems.map((act) => (
          <div key={act.id} className="grid grid-cols-1 gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 sm:grid-cols-12">
            <input
              type="text"
              placeholder={isKo ? '후속 조치 내용' : 'Task'}
              value={act.task}
              onChange={(e) => setDoc((p) => ({...p, actionItems: p.actionItems.map((x) => (x.id === act.id ? {...x, task: e.target.value} : x))}))}
              className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs sm:col-span-5"
            />
            <input
              type="text"
              placeholder={isKo ? '담당자' : 'Owner'}
              value={act.owner}
              onChange={(e) => setDoc((p) => ({...p, actionItems: p.actionItems.map((x) => (x.id === act.id ? {...x, owner: e.target.value} : x))}))}
              className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs sm:col-span-3"
            />
            <input
              type="date"
              value={act.due}
              onChange={(e) => setDoc((p) => ({...p, actionItems: p.actionItems.map((x) => (x.id === act.id ? {...x, due: e.target.value} : x))}))}
              className="rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs tabular-nums sm:col-span-3"
            />
            <button
              type="button"
              onClick={() => setDoc((p) => ({...p, actionItems: p.actionItems.filter((x) => x.id !== act.id)}))}
              aria-label="삭제"
              className="flex items-center justify-center rounded text-[#64748B] hover:bg-red-50 hover:text-red-700 sm:col-span-1"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
        <label className="block text-xs">
          <span className="font-medium text-[#475569]">{isKo ? '기타 메모' : 'Additional Notes'}</span>
          <input type="text" value={doc.notes} onChange={(e) => setDoc({...doc, notes: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
        </label>
      </section>
    </>
  );

  const previewContent = (
    <article className="space-y-5 text-[#1E293B]">
      <header className="border-b-2 border-[#1E334A] pb-3.5">
        <h2 className="text-2xl font-extrabold text-[#1E334A]">{doc.docTitle}</h2>
        <div className="mt-2 grid grid-cols-1 gap-1 text-xs text-[#475569] sm:grid-cols-2">
          <p><strong>{isKo ? '일시:' : 'Date:'}</strong> {doc.dateTime}</p>
          <p><strong>{isKo ? '장소:' : 'Location:'}</strong> {doc.location}</p>
          <p className="sm:col-span-2"><strong>{isKo ? '참석자:' : 'Attendees:'}</strong> {doc.attendees}</p>
          <p className="sm:col-span-2"><strong>{isKo ? '목적:' : 'Purpose:'}</strong> {doc.purpose}</p>
        </div>
      </header>
      <section>
        <h3 className="text-sm font-bold text-[#1E334A]">{isKo ? '주요 논의 내용' : 'Discussions'}</h3>
        <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#334155]">{doc.discussions || '—'}</p>
      </section>
      <section>
        <h3 className="text-sm font-bold text-[#1E334A]">{isKo ? '결정 사항' : 'Decisions'}</h3>
        <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#334155]">{doc.decisions || '—'}</p>
      </section>
      <section>
        <h3 className="text-sm font-bold text-[#1E334A]">{isKo ? '후속 조치' : 'Action Items'}</h3>
        <table className="mt-2 w-full border-collapse text-xs">
          <thead>
            <tr className="border-y border-[#1E334A] bg-[#F8FAFC]">
              <th className="px-2 py-2 text-left">{isKo ? '항목' : 'Task'}</th>
              <th className="px-2 py-2 text-left">{isKo ? '담당자' : 'Owner'}</th>
              <th className="px-2 py-2 text-right">{isKo ? '기한' : 'Due'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {doc.actionItems.map((act) => (
              <tr key={act.id}>
                <td className="px-2 py-2">{act.task || '—'}</td>
                <td className="px-2 py-2 text-[#475569]">{act.owner || '—'}</td>
                <td className="px-2 py-2 text-right tabular-nums text-[#64748B]">{formatDocDate(act.due, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {doc.notes && <p className="border-t border-[#E2E8F0] pt-3 text-xs text-[#64748B]">{doc.notes}</p>}
    </article>
  );

  return (
    <DocsSplitWorkspace
      ui={ui}
      slug="meeting-minutes"
      savedDocs={savedDocs}
      activeDocId={docId}
      lastSavedAt={lastSavedAt}
      onSaveNow={() => {
        setSavedDocs(upsertSavedDoc('meeting-minutes', docId, doc.docTitle, doc));
        setLastSavedAt(Date.now());
      }}
      onDuplicate={() => {
        const nid = makeId('mtg');
        const cloned = {...doc, docTitle: `${doc.docTitle} (${isKo ? '복사본' : 'Copy'})`};
        setDocId(nid);
        setDoc(cloned);
        setSavedDocs(upsertSavedDoc('meeting-minutes', nid, cloned.docTitle, cloned));
      }}
      onReset={() => {
        setDocId(makeId('mtg'));
        setDoc(createDefaultMeetingMinutes(locale));
        setLastSavedAt(null);
      }}
      onLoadDoc={(rec) => {
        setDocId(rec.id);
        setDoc(rec.data as MeetingMinutesData);
        setLastSavedAt(rec.updatedAt);
      }}
      onDeleteDoc={(id) => {
        setSavedDocs(deleteSavedDoc(id));
        if (id === docId) setDoc(createDefaultMeetingMinutes(locale));
      }}
      locale={locale}
      editorContent={editorContent}
      previewContent={previewContent}
    />
  );
}

/* ===================== 3. Work Log ===================== */
const STATUS_LABELS: Record<WorkLogEntry['status'], {ko: string; en: string}> = {
  todo: {ko: '예정', en: 'Todo'},
  in_progress: {ko: '진행 중', en: 'In Progress'},
  done: {ko: '완료', en: 'Done'},
  hold: {ko: '보류', en: 'On Hold'},
};

export function WorkLogTool({locale}: {locale: GlobalLocaleCode}) {
  const ui = getDocsSuiteStrings(locale);
  const isKo = locale === 'ko-KR';
  const [docId, setDocId] = useState<string>(() => makeId('log'));
  const [doc, setDoc] = useState<WorkLogData>(() => createDefaultWorkLog(locale));
  const [savedDocs, setSavedDocs] = useState<SavedDocumentRecord[]>([]);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const all = loadSavedDocs();
    setSavedDocs(all);
    const handoff = consumeTemplateHandoff<WorkLogData>('work-log');
    if (handoff) {
      setDocId(makeId('log'));
      setDoc(handoff);
      setHydrated(true);
      return;
    }
    const latest = all.find((d) => d.slug === 'work-log');
    if (latest && latest.data) {
      setDocId(latest.id);
      setDoc(latest.data as WorkLogData);
      setLastSavedAt(latest.updatedAt);
    }
    setHydrated(true);
  }, [locale]);

  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => {
      setSavedDocs(upsertSavedDoc('work-log', docId, `${doc.docTitle} · ${doc.workDate}`, doc));
      setLastSavedAt(Date.now());
    }, 650);
    return () => window.clearTimeout(t);
  }, [doc, docId, hydrated]);

  const totalHours = useMemo(
    () => doc.entries.reduce((s, e) => s + (Number.isFinite(e.hours) ? Math.max(0, e.hours) : 0), 0),
    [doc.entries]
  );

  const editorContent = (
    <>
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block text-xs sm:col-span-2">
          <span className="font-semibold text-[#1E334A]">{isKo ? '제목' : 'Log Title'}</span>
          <input type="text" value={doc.docTitle} onChange={(e) => setDoc({...doc, docTitle: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-bold" />
        </label>
        <label className="block text-xs">
          <span className="font-medium text-[#475569]">{isKo ? '날짜' : 'Date'}</span>
          <input type="date" value={doc.workDate} onChange={(e) => setDoc({...doc, workDate: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm tabular-nums" />
        </label>
        <label className="block text-xs">
          <span className="font-medium text-[#475569]">{isKo ? '작성자' : 'Author'}</span>
          <input type="text" value={doc.author} onChange={(e) => setDoc({...doc, author: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
        </label>
        <label className="block text-xs sm:col-span-2">
          <span className="font-medium text-[#475569]">{isKo ? '부서 / 팀' : 'Department / Team'}</span>
          <input type="text" value={doc.department} onChange={(e) => setDoc({...doc, department: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
        </label>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#1E334A]">
            {isKo ? `업무 항목 (총 ${totalHours.toFixed(1)}시간)` : `Tasks (${totalHours.toFixed(1)} hrs)`}
          </h2>
          <button
            type="button"
            onClick={() =>
              setDoc((p) => ({
                ...p,
                entries: [...p.entries, {id: makeId('log'), title: '', detail: '', status: 'in_progress', hours: 1, note: ''}],
              }))
            }
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.addRow}</span>
          </button>
        </div>

        {doc.entries.map((entry) => (
          <div key={entry.id} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-2">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                type="text"
                placeholder={isKo ? '업무 제목' : 'Task title'}
                value={entry.title}
                onChange={(e) => setDoc((p) => ({...p, entries: p.entries.map((x) => (x.id === entry.id ? {...x, title: e.target.value} : x))}))}
                className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-sm font-semibold sm:col-span-6"
              />
              <select
                value={entry.status}
                onChange={(e) => setDoc((p) => ({...p, entries: p.entries.map((x) => (x.id === entry.id ? {...x, status: e.target.value as WorkLogEntry['status']} : x))}))}
                className="rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs sm:col-span-3"
              >
                {Object.entries(STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{isKo ? v.ko : v.en}</option>
                ))}
              </select>
              <input
                type="number"
                min={0}
                step="0.5"
                value={entry.hours}
                onChange={(e) => setDoc((p) => ({...p, entries: p.entries.map((x) => (x.id === entry.id ? {...x, hours: Number(e.target.value) || 0} : x))}))}
                className="rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 text-right text-sm tabular-nums sm:col-span-2"
              />
              <button
                type="button"
                onClick={() => setDoc((p) => ({...p, entries: p.entries.length > 1 ? p.entries.filter((x) => x.id !== entry.id) : p.entries}))}
                aria-label="삭제"
                className="flex items-center justify-center rounded text-[#64748B] hover:bg-red-50 hover:text-red-700 sm:col-span-1"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <textarea
              rows={2}
              placeholder={isKo ? '업무 내용 및 특이사항' : 'Details & notes'}
              value={entry.detail}
              onChange={(e) => setDoc((p) => ({...p, entries: p.entries.map((x) => (x.id === entry.id ? {...x, detail: e.target.value} : x))}))}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
            />
          </div>
        ))}

        <label className="block text-xs">
          <span className="font-medium text-[#475569]">{isKo ? '종합 특이사항 / 익일 계획' : 'Summary & Next Plan'}</span>
          <textarea rows={2} value={doc.summaryNote} onChange={(e) => setDoc({...doc, summaryNote: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
        </label>
      </section>
    </>
  );

  const previewContent = (
    <article className="space-y-5 text-[#1E293B]">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#1E334A] pb-3.5">
        <div>
          <h2 className="text-2xl font-extrabold text-[#1E334A]">{doc.docTitle}</h2>
          <p className="mt-1 text-xs text-[#64748B]">
            {[doc.department, doc.author].filter(Boolean).join(' · ') || '—'}
          </p>
        </div>
        <div className="text-right text-xs tabular-nums">
          <p className="font-semibold">{formatDocDate(doc.workDate, locale)}</p>
          <p className="text-[#2B63B8] font-bold">
            {isKo ? `총 ${totalHours.toFixed(1)}시간` : `Total: ${totalHours.toFixed(1)} hrs`}
          </p>
        </div>
      </header>

      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="border-y border-[#1E334A] bg-[#F8FAFC]">
            <th className="px-2 py-2 text-left">{isKo ? '업무' : 'Task'}</th>
            <th className="px-2 py-2 text-left">{isKo ? '상태' : 'Status'}</th>
            <th className="px-2 py-2 text-right">{isKo ? '시간(h)' : 'Hrs'}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0]">
          {doc.entries.map((entry) => (
            <tr key={entry.id}>
              <td className="px-2 py-2.5">
                <p className="font-bold text-[#1E293B]">{entry.title || '—'}</p>
                {entry.detail && <p className="mt-0.5 text-[#64748B] whitespace-pre-line">{entry.detail}</p>}
              </td>
              <td className="px-2 py-2.5 text-[#475569] whitespace-nowrap">
                {isKo ? STATUS_LABELS[entry.status].ko : STATUS_LABELS[entry.status].en}
              </td>
              <td className="px-2 py-2.5 text-right tabular-nums font-semibold">
                {entry.hours.toFixed(1)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {doc.summaryNote && (
        <section className="border-t border-[#E2E8F0] pt-3">
          <h3 className="text-xs font-bold text-[#1E334A]">{isKo ? '특이사항 및 향후 계획' : 'Notes'}</h3>
          <p className="mt-1 whitespace-pre-line text-xs text-[#475569]">{doc.summaryNote}</p>
        </section>
      )}
    </article>
  );

  return (
    <DocsSplitWorkspace
      ui={ui}
      slug="work-log"
      savedDocs={savedDocs}
      activeDocId={docId}
      lastSavedAt={lastSavedAt}
      onSaveNow={() => {
        setSavedDocs(upsertSavedDoc('work-log', docId, `${doc.docTitle} · ${doc.workDate}`, doc));
        setLastSavedAt(Date.now());
      }}
      onDuplicate={() => {
        const nid = makeId('log');
        const cloned = {...doc, docTitle: `${doc.docTitle} (${isKo ? '복사본' : 'Copy'})`};
        setDocId(nid);
        setDoc(cloned);
        setSavedDocs(upsertSavedDoc('work-log', nid, cloned.docTitle, cloned));
      }}
      onReset={() => {
        setDocId(makeId('log'));
        setDoc(createDefaultWorkLog(locale));
        setLastSavedAt(null);
      }}
      onLoadDoc={(rec) => {
        setDocId(rec.id);
        setDoc(rec.data as WorkLogData);
        setLastSavedAt(rec.updatedAt);
      }}
      onDeleteDoc={(id) => {
        setSavedDocs(deleteSavedDoc(id));
        if (id === docId) setDoc(createDefaultWorkLog(locale));
      }}
      locale={locale}
      editorContent={editorContent}
      previewContent={previewContent}
    />
  );
}

/* ===================== 4. Checklist Builder ===================== */
export function ChecklistTool({locale}: {locale: GlobalLocaleCode}) {
  const ui = getDocsSuiteStrings(locale);
  const isKo = locale === 'ko-KR';
  const [docId, setDocId] = useState<string>(() => makeId('chk'));
  const [doc, setDoc] = useState<ChecklistDocData>(() => createDefaultChecklist(locale, 'launch'));
  const [savedDocs, setSavedDocs] = useState<SavedDocumentRecord[]>([]);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [newText, setNewText] = useState('');
  const [newCategory, setNewCategory] = useState(isKo ? '기본' : 'General');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const all = loadSavedDocs();
    setSavedDocs(all);
    const handoff = consumeTemplateHandoff<ChecklistDocData>('checklist');
    if (handoff) {
      setDocId(makeId('chk'));
      setDoc(handoff);
      setHydrated(true);
      return;
    }
    const latest = all.find((d) => d.slug === 'checklist');
    if (latest && latest.data) {
      setDocId(latest.id);
      setDoc(latest.data as ChecklistDocData);
      setLastSavedAt(latest.updatedAt);
    }
    setHydrated(true);
  }, [locale]);

  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => {
      setSavedDocs(upsertSavedDoc('checklist', docId, doc.docTitle, doc));
      setLastSavedAt(Date.now());
    }, 650);
    return () => window.clearTimeout(t);
  }, [doc, docId, hydrated]);

  const doneCount = doc.items.filter((i) => i.done).length;
  const pct = doc.items.length > 0 ? Math.round((doneCount / doc.items.length) * 100) : 0;

  const grouped = useMemo(() => {
    const map = new Map<string, typeof doc.items>();
    for (const item of doc.items) {
      const key = item.category.trim() || (isKo ? '기타' : 'General');
      const arr = map.get(key) ?? [];
      arr.push(item);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [doc.items, isKo]);

  const handleAddItem = () => {
    if (!newText.trim()) return;
    setDoc((p) => ({
      ...p,
      items: [...p.items, {id: makeId('chk'), category: newCategory.trim() || 'General', text: newText.trim(), done: false}],
    }));
    setNewText('');
  };

  const editorContent = (
    <>
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <p className="text-xs font-bold text-[#1E334A]">{isKo ? '자주 쓰는 템플릿' : 'Quick Presets'}</p>
        <div className="flex flex-wrap gap-1.5">
          {CHECKLIST_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setDocId(makeId('chk'));
                setDoc(createDefaultChecklist(locale, preset.id));
              }}
              className="min-h-[34px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#334155] hover:border-[#3975C6] hover:text-[#1E334A]"
            >
              {isKo ? preset.labelKo : preset.labelEn}
            </button>
          ))}
        </div>
        <label className="block text-xs">
          <span className="font-semibold text-[#1E334A]">{isKo ? '체크리스트 제목' : 'Title'}</span>
          <input type="text" value={doc.docTitle} onChange={(e) => setDoc({...doc, docTitle: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-bold" />
        </label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{isKo ? '작성일' : 'Date'}</span>
            <input type="date" value={doc.issueDate} onChange={(e) => setDoc({...doc, issueDate: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm tabular-nums" />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-[#475569]">{isKo ? '담당자' : 'Owner'}</span>
            <input type="text" value={doc.owner} onChange={(e) => setDoc({...doc, owner: e.target.value})} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#1E334A]">{isKo ? '진행률' : 'Progress'}</span>
          <span className="font-bold text-[#247A59] tabular-nums">{doneCount} / {doc.items.length} ({pct}%)</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
          <div className="h-full rounded-full bg-[#247A59] transition-all duration-200" style={{width: `${pct}%`}} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddItem();
          }}
          className="grid grid-cols-1 gap-2 sm:grid-cols-12"
        >
          <input
            type="text"
            placeholder={isKo ? '분류' : 'Category'}
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-xs sm:col-span-3"
          />
          <input
            type="text"
            placeholder={isKo ? '새 체크 항목 입력' : 'Add checklist item'}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            className="rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm sm:col-span-7"
          />
          <button
            type="submit"
            className="min-h-[38px] rounded-lg bg-[#1E334A] px-3 text-xs font-semibold text-white hover:bg-[#162739] sm:col-span-2"
          >
            {isKo ? '추가' : 'Add'}
          </button>
        </form>

        <ul className="divide-y divide-[#F1F5F9]">
          {doc.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-2 py-2">
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() =>
                    setDoc((p) => ({
                      ...p,
                      items: p.items.map((x) => (x.id === item.id ? {...x, done: !x.done} : x)),
                    }))
                  }
                  className="h-4 w-4 accent-[#247A59]"
                />
                <span className={`truncate text-sm ${item.done ? 'line-through text-[#94A3B8]' : 'text-[#1E293B]'}`}>
                  {item.text}
                </span>
                <span className="shrink-0 text-[11px] text-[#64748B]">· {item.category}</span>
              </label>
              <button
                type="button"
                onClick={() => setDoc((p) => ({...p, items: p.items.filter((x) => x.id !== item.id)}))}
                aria-label="삭제"
                className="rounded p-1.5 text-[#64748B] hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );

  const previewContent = (
    <article className="space-y-5 text-[#1E293B]">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#1E334A] pb-3.5">
        <div>
          <h2 className="text-2xl font-extrabold text-[#1E334A]">{doc.docTitle}</h2>
          <p className="mt-1 text-xs text-[#64748B]">
            {formatDocDate(doc.issueDate, locale)}{doc.owner ? ` · ${doc.owner}` : ''}
          </p>
        </div>
        <p className="text-sm font-bold text-[#247A59] tabular-nums">{doneCount}/{doc.items.length} ({pct}%)</p>
      </header>
      <div className="space-y-4">
        {grouped.map(([cat, list]) => (
          <section key={cat}>
            <h3 className="text-xs font-bold text-[#1E334A]">{cat}</h3>
            <ul className="mt-1.5 divide-y divide-[#F1F5F9]">
              {list.map((it) => (
                <li key={it.id} className="flex items-center gap-2 py-1.5 text-xs">
                  <span className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${it.done ? 'border-[#247A59] bg-[#247A59] text-white' : 'border-[#94A3B8]'}`}>
                    {it.done && <Check className="h-3 w-3" aria-hidden="true" />}
                  </span>
                  <span className={it.done ? 'line-through text-[#64748B]' : 'text-[#1E293B]'}>{it.text}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );

  return (
    <DocsSplitWorkspace
      ui={ui}
      slug="checklist"
      savedDocs={savedDocs}
      activeDocId={docId}
      lastSavedAt={lastSavedAt}
      onSaveNow={() => {
        setSavedDocs(upsertSavedDoc('checklist', docId, doc.docTitle, doc));
        setLastSavedAt(Date.now());
      }}
      onDuplicate={() => {
        const nid = makeId('chk');
        const cloned = {...doc, docTitle: `${doc.docTitle} (${isKo ? '복사본' : 'Copy'})`, items: doc.items.map((i) => ({...i, id: makeId('chk')}))};
        setDocId(nid);
        setDoc(cloned);
        setSavedDocs(upsertSavedDoc('checklist', nid, cloned.docTitle, cloned));
      }}
      onReset={() => {
        setDocId(makeId('chk'));
        setDoc(createDefaultChecklist(locale, 'launch'));
        setLastSavedAt(null);
      }}
      onLoadDoc={(rec) => {
        setDocId(rec.id);
        setDoc(rec.data as ChecklistDocData);
        setLastSavedAt(rec.updatedAt);
      }}
      onDeleteDoc={(id) => {
        setSavedDocs(deleteSavedDoc(id));
        if (id === docId) setDoc(createDefaultChecklist(locale, 'launch'));
      }}
      locale={locale}
      editorContent={editorContent}
      previewContent={previewContent}
    />
  );
}

/* ===================== 5. 18-Template Library ===================== */
export function DocsTemplatesTool({
  locale,
  onNavigate,
}: {
  locale: GlobalLocaleCode;
  onNavigate: (path: string) => void;
}) {
  const ui = getDocsSuiteStrings(locale);
  const isKo = locale === 'ko-KR';
  const [catFilter, setCatFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [previewTpl, setPreviewTpl] = useState<DocsTemplateDefinition | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    DOCS_TEMPLATES_LIBRARY.forEach((t) => set.add(isKo ? t.categoryKo : t.categoryEn));
    return Array.from(set);
  }, [isKo]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOCS_TEMPLATES_LIBRARY.filter((t) => {
      const cat = isKo ? t.categoryKo : t.categoryEn;
      if (catFilter !== 'all' && cat !== catFilter) return false;
      if (!q) return true;
      return `${t.titleKo} ${t.titleEn} ${t.descKo} ${t.descEn} ${cat}`.toLowerCase().includes(q);
    });
  }, [catFilter, query, isKo]);

  const handleLaunch = (tpl: DocsTemplateDefinition) => {
    saveTemplateHandoff(tpl.targetSlug, tpl.buildPayload(locale));
    onNavigate(`/platform/docs/${tpl.targetSlug}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isKo ? '템플릿 이름·용도 검색 (예: 견적서, 계약서, 회의록)' : 'Search 18 templates…'}
            className="w-full rounded-lg border border-[#CBD5E1] py-2 pl-9 pr-8 text-sm focus:border-[#3975C6] focus:outline-none"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="지우기" className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#64748B]">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-semibold ${
              catFilter === 'all' ? 'border-[#1E334A] bg-[#1E334A] text-white' : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]'
            }`}
          >
            {isKo ? `전체 (${DOCS_TEMPLATES_LIBRARY.length})` : `All (${DOCS_TEMPLATES_LIBRARY.length})`}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-semibold ${
                catFilter === cat ? 'border-[#1E334A] bg-[#1E334A] text-white' : 'border-[#E2E8F0] bg-white text-[#475569]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tpl) => (
          <article key={tpl.id} className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#CBD5E1]">
            <div>
              <p className="text-xs text-[#664FB2] font-semibold">
                {isKo ? tpl.categoryKo : tpl.categoryEn} · {ui.toolNames[tpl.targetSlug]}
              </p>
              <h2 className="mt-1.5 text-base font-bold text-[#1E334A]">
                {isKo ? tpl.titleKo : tpl.titleEn}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                {isKo ? tpl.descKo : tpl.descEn}
              </p>
              <ul className="mt-3 space-y-1 text-[11px] text-[#475569]">
                {(isKo ? tpl.highlightsKo : tpl.highlightsEn).map((h) => (
                  <li key={h}>· {h}</li>
                ))}
              </ul>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t border-[#F1F5F9] pt-3">
              <button
                type="button"
                onClick={() => setPreviewTpl(tpl)}
                className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#334155] hover:border-[#CBD5E1]"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{ui.labels.preview}</span>
              </button>
              <button
                type="button"
                onClick={() => handleLaunch(tpl)}
                className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-lg bg-[#1E334A] px-3 text-xs font-semibold text-white hover:bg-[#162739]"
              >
                <span>{ui.labels.startTemplate}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {previewTpl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setPreviewTpl(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div>
                <p className="text-xs font-semibold text-[#664FB2]">
                  {isKo ? previewTpl.categoryKo : previewTpl.categoryEn} · {ui.toolNames[previewTpl.targetSlug]}
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-[#1E334A]">
                  {isKo ? previewTpl.titleKo : previewTpl.titleEn}
                </h3>
              </div>
              <button type="button" onClick={() => setPreviewTpl(null)} aria-label="닫기" className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#475569]">
              {isKo ? previewTpl.descKo : previewTpl.descEn}
            </p>
            <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <p className="text-xs font-bold text-[#1E334A]">
                {isKo ? '포함된 구성 요소' : 'Included structure'}
              </p>
              <ul className="mt-2 space-y-1 text-xs text-[#475569]">
                {(isKo ? previewTpl.highlightsKo : previewTpl.highlightsEn).map((h) => (
                  <li key={h}>· {h}</li>
                ))}
              </ul>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewTpl(null)}
                className="min-h-[40px] rounded-lg border border-[#E2E8F0] px-4 text-xs font-semibold text-[#475569]"
              >
                {isKo ? '닫기' : 'Close'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const t = previewTpl;
                  setPreviewTpl(null);
                  handleLaunch(t);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1E334A] px-4 text-xs font-semibold text-white hover:bg-[#162739]"
              >
                <span>{ui.labels.startTemplate}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
