import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { CircleCheck, LoaderCircle, Search, UserCheck, UserPlus, UserRound, UsersRound } from 'lucide-react';
import PageHeading from '../components/PageHeading.jsx';
import NurseDeleteDialog from '../components/nurses/NurseDeleteDialog.jsx';
import NurseRecordDialog from '../components/nurses/NurseRecordDialog.jsx';
import NurseTable from '../components/nurses/NurseTable.jsx';
import { useNurses } from '../hooks/useNurses.js';
import { searchNurses } from '../utils/nurseSearch.js';

const statuses = [ ['all', 'Tümü'], ['active', 'Aktif'], ['inactive', 'Pasif'] ];
const secondaryButton = 'min-h-11 rounded-lg border border-line px-4 text-sm font-semibold hover:bg-slate-50';

export default function NursesPage() {
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [localDialog, setDialog] = useState(null);
  const [notice, setNotice] = useState(null);
  const createButton = useRef(null);
  const dialogTrigger = useRef(null);
  const { all, list, error, loading, refresh } = useNurses(status);
  const active = all?.filter((nurse) => nurse.isActive).length ?? 0;
  const visible = list ? searchNurses(list, query) : [];
  const quickCreate = params.get('action') === 'create';
  const dialog = localDialog ?? (quickCreate ? { mode: 'create' } : null);

  function open(mode, nurse, trigger) {
    dialogTrigger.current = trigger;
    setNotice(null);
    setDialog({ mode, nurse });
  }

  function closeDialog() {
    setDialog(null);
    if (quickCreate) {
      const next = new URLSearchParams(params);
      next.delete('action');
      setParams(next, { replace: true });
    }
  }

  function dismiss() {
    const trigger = dialogTrigger.current;
    closeDialog();
    requestAnimationFrame(() => (trigger?.isConnected ? trigger : createButton.current)?.focus());
  }

  function complete(message, type = 'success') {
    setNotice({ message, type });
    closeDialog();
    refresh();
    requestAnimationFrame(() => createButton.current?.focus());
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-5">
        <PageHeading title="Personel Yönetimi" description="Hemşire kayıtlarını, aktiflik durumunu ve vardiya uygunluklarını yönetin." />
        <button ref={createButton} type="button" onClick={(event) => open('create', null, event.currentTarget)}
          className="mb-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover">
          <UserPlus size={18} aria-hidden="true" /> Personel ekle
        </button>
      </div>

      <dl aria-label="Personel özeti" className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { title: 'Toplam personel', count: all?.length, icon: UsersRound, tone: 'bg-teal-50 text-primary' },
          { title: 'Aktif personel', count: all && active, icon: UserCheck, tone: 'bg-green-50 text-success' },
          { title: 'Pasif personel', count: all && all.length - active, icon: UserRound, tone: 'bg-slate-100 text-muted' },
        ].map(({ title, count, icon: Icon, tone }) => (
          <div key={title} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-surface p-4 shadow-sm sm:p-5">
            <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={21} aria-hidden="true" /></span>
            <div><dt className="text-sm font-medium text-muted">{title}</dt><dd className="mt-1 text-2xl leading-none font-semibold tabular-nums">{count ?? '—'}</dd></div>
          </div>
        ))}
      </dl>

      <div role="status">
        {notice?.type === 'success' && <p className="mb-5 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-success"><CircleCheck size={18} aria-hidden="true" />{notice.message}</p>}
      </div>
      {notice?.type === 'error' && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-danger">{notice.message}</p>}

      <section aria-labelledby="nurse-list-heading" className="overflow-hidden rounded-xl border border-slate-200 bg-surface shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4 p-5">
          <div>
            <h2 id="nurse-list-heading" className="text-lg font-semibold">Personel listesi</h2>
            {list && <p className="mt-1 text-sm text-muted">{visible.length} kayıt gösteriliyor</p>}
          </div>
          <div className="flex w-full flex-wrap items-end gap-3 lg:w-auto">
            <div className="min-w-0 flex-1 lg:w-57">
              <label htmlFor="nurse-search" className="sr-only">Ad veya soyad ara</label>
              <div className="relative">
                <Search size={17} aria-hidden="true" className="pointer-events-none absolute start-3 top-3.5 text-muted" />
                <input id="nurse-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)}
                  placeholder="Ad veya soyad ara" className="min-h-11 w-full rounded-lg border border-line ps-9 pe-3 text-sm" />
              </div>
            </div>
            <div role="group" aria-label="Aktiflik filtresi" className="flex gap-0.5 rounded-lg bg-slate-100 p-1">
              {statuses.map(([value, label]) => (
                <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)}
                  className={`min-h-11 rounded-md px-3 text-sm font-semibold ${status === value ? 'bg-surface text-primary shadow-sm' : 'text-muted hover:text-ink'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div aria-busy={loading}>
          {loading && <p role="status" className="flex items-center justify-center gap-2 border-t border-slate-200 p-10 text-sm text-muted"><LoaderCircle size={18} aria-hidden="true" className="motion-safe:animate-spin" />Personel listesi yükleniyor…</p>}
          {error && (
            <div className="border-t border-slate-200 p-7 text-center">
              <p role="alert" className="text-sm text-danger">Personel listesi güncellenemedi. {error.message}</p>
              <button type="button" onClick={refresh} className={`mt-4 ${secondaryButton}`}>Tekrar dene</button>
            </div>
          )}
          {list && visible.length === 0 && (
            <div className="border-t border-slate-200 px-5 py-12 text-center">
              <UsersRound size={28} aria-hidden="true" className="mx-auto mb-3 text-primary" />
              <p role="status" className="font-semibold">{all?.length ? 'Aramaya veya filtreye uygun personel bulunamadı.' : 'Henüz personel kaydı yok.'}</p>
              {all?.length ? <button type="button" className={`mt-4 ${secondaryButton}`} onClick={() => { setQuery(''); setStatus('all'); }}>Filtreleri temizle</button>
                : <p className="mt-1 text-sm text-muted">İlk kaydı eklemek için Personel ekle düğmesini kullanın.</p>}
            </div>
          )}
          {list && visible.length > 0 && <NurseTable nurses={visible} onAction={open} />}
        </div>
      </section>

      {dialog?.mode === 'delete' && <NurseDeleteDialog nurse={dialog.nurse} onDismiss={dismiss}
        onSaved={complete} onMissing={(message) => complete(message, 'error')} />}
      {dialog && dialog.mode !== 'delete' && <NurseRecordDialog mode={dialog.mode} id={dialog.nurse?.id}
        onDismiss={dismiss} onSaved={complete} onStale={refresh} />}
    </>
  );
}
