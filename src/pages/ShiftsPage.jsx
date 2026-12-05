import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { CalendarDays, ChevronLeft, ChevronRight, List, Plus } from 'lucide-react';
import PageHeading from '../components/PageHeading.jsx';
import ShiftCalendar from '../components/shifts/ShiftCalendar.jsx';
import ShiftDialog from '../components/shifts/ShiftDialog.jsx';
import ShiftList from '../components/shifts/ShiftList.jsx';
import { useShifts } from '../hooks/useShifts.js';
import { calendarDays, filterShifts, istanbulDate, monthKey, monthNames, moveMonth, validShiftDate } from '../utils/shiftCalendar.js';
import { shiftColors, shiftErrorMessage, shiftHours } from '../utils/shiftPresentation.js';

const noFilters = { nurse: '', date: '', type: '' };
const secondary = 'min-h-11 rounded-lg border border-line bg-surface px-3 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50';

export default function ShiftsPage() {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState(noFilters);
  const [localDialog, setDialog] = useState(null);
  const [notice, setNotice] = useState('');
  const addButton = useRef(null);
  const viewButton = useRef(null);
  const trigger = useRef(null);
  const { data, error, loading, refresh } = useShifts();
  const today = istanbulDate();
  const requestedMonth = params.get('month');
  const month = validShiftDate(`${requestedMonth}-01`) ? requestedMonth : today.slice(0, 7);
  const view = params.get('view') === 'list' ? 'list' : 'calendar';
  const [year, monthNumber] = month.split('-').map(Number);
  const previous = moveMonth(month, -1);
  const next = moveMonth(month, 1);
  const days = calendarDays(month);
  const defaultDate = today.startsWith(`${month}-`) ? today : days[0].date;
  const monthShifts = data ? filterShifts(data.shifts, month, noFilters) : [];
  const visibleFilters = { ...filters, date: filters.date.startsWith(`${month}-`) ? filters.date : '' };
  const visible = filterShifts(monthShifts, month, visibleFilters);
  const available = data?.nurses.some((nurse) => nurse.isActive) && data.types.length > 0;
  const quickCreate = params.get('action') === 'create';
  const dialog = localDialog ?? (quickCreate ? { mode: 'create', shiftDate: defaultDate, shiftTypeCode: '' } : null);

  function changeMonth(value) {
    if (value === month) return;
    setFilters((current) => ({ ...current, date: '' }));
    setParams((current) => { const updated = new URLSearchParams(current); updated.set('month', value); return updated; });
  }

  function changeView(value) {
    if (value === view) return;
    setParams((current) => { const updated = new URLSearchParams(current); updated.set('view', value); return updated; });
  }

  function open(mode, shift, element) {
    trigger.current = element;
    setNotice('');
    setDialog({ mode, shift });
  }

  function openCreate(nurseId, shiftDate, element) {
    trigger.current = element;
    setNotice('');
    setDialog({ mode: 'create', nurseId, shiftDate, shiftTypeCode: '' });
  }

  function closeDialog(destination = month) {
    setDialog(null);
    if (quickCreate || destination !== month) {
      const updated = new URLSearchParams(params);
      if (quickCreate) updated.delete('action');
      if (destination !== month) updated.set('month', destination);
      setParams(updated, { replace: quickCreate });
    }
  }

  function dismiss() {
    const opener = trigger.current;
    closeDialog();
    requestAnimationFrame(() => (opener?.isConnected ? opener : viewButton.current)?.focus());
  }

  function saved(message, shift) {
    const destination = shift ? shift.shiftDate.slice(0, 7) : month;
    if (shift) {
      if (!filterShifts([shift], destination, filters).length) setFilters(noFilters);
    }
    setNotice(message);
    closeDialog(destination);
    refresh();
    requestAnimationFrame(() => (addButton.current?.disabled ? viewButton.current : addButton.current)?.focus());
  }

  function commitYear(event) {
    const input = event.currentTarget;
    const value = input.valueAsNumber;
    if (Number.isInteger(value) && value >= 1 && value <= 9999) changeMonth(monthKey(value, monthNumber));
    else input.value = String(year);
  }

  const label = `${monthNames[monthNumber - 1]} ${year}`;
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-5">
        <PageHeading title="Vardiya Yönetimi" description="Manuel vardiya atamalarını çizelgede veya listede görüntüleyin ve düzenleyin." />
        <button ref={addButton} type="button" disabled={!available || Boolean(error)}
          onClick={(event) => openCreate(undefined, defaultDate, event.currentTarget)}
          className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50">
          <Plus size={18} aria-hidden="true" /> Vardiya ata
        </button>
      </div>

      <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">Taslak atamalar. Bu görünüm onaylı bir çalışma çizelgesi değildir.</p>
      <div role="status">{notice && <p className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-success">{notice}</p>}</div>
      {error && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 p-3 text-sm text-danger">
        <p role="alert">{data ? 'Vardiyalar yenilenemedi. Son yüklenen veriler gösteriliyor. ' : 'Vardiyalar yüklenemedi. '}{shiftErrorMessage(error)}</p>
        <button type="button" onClick={refresh} className={secondary}>Tekrar dene</button>
      </div>}

      <section aria-labelledby="shift-period-heading" className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-surface shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 sm:p-5">
          <h2 id="shift-period-heading" aria-live="polite" className="text-lg font-semibold">{label}</h2>
          <div role="group" aria-label="Vardiya görünümü" className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            <button ref={viewButton} type="button" aria-pressed={view === 'calendar'} onClick={() => changeView('calendar')}
              className={`inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold ${view === 'calendar' ? 'bg-surface text-primary shadow-sm' : 'text-muted'}`}>
              <CalendarDays size={17} aria-hidden="true" /> Aylık çizelge
            </button>
            <button type="button" aria-pressed={view === 'list'} onClick={() => changeView('list')}
              className={`inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold ${view === 'list' ? 'bg-surface text-primary shadow-sm' : 'text-muted'}`}>
              <List size={17} aria-hidden="true" /> Liste
            </button>
          </div>
          <div role="group" aria-label="Ay ve yıl seçimi" className="flex flex-wrap items-center gap-2">
            <button type="button" aria-label="Önceki ay" disabled={previous === month} onClick={() => changeMonth(previous)} className={`grid min-w-11 place-items-center ${secondary}`}><ChevronLeft size={18} aria-hidden="true" /></button>
            <select aria-label="Ay" value={monthNumber} onChange={(event) => changeMonth(monthKey(year, Number(event.target.value)))} className={secondary}>
              {monthNames.map((name, index) => <option value={index + 1} key={name}>{name}</option>)}
            </select>
            <input key={year} aria-label="Yıl" type="number" min="1" max="9999" step="1" defaultValue={year}
              onBlur={commitYear} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} className={`w-23 ${secondary}`} />
            <button type="button" aria-label="Sonraki ay" disabled={next === month} onClick={() => changeMonth(next)} className={`grid min-w-11 place-items-center ${secondary}`}><ChevronRight size={18} aria-hidden="true" /></button>
          </div>
        </div>

        {data && <ul className="flex flex-wrap gap-x-5 gap-y-2 border-b border-line px-4 py-3 text-xs text-muted sm:px-5" aria-label="Vardiya renk açıklamaları">
          {data.types.map((type) => <li key={type.code} className="flex items-center gap-2">
            <span className={`grid size-6 shrink-0 place-items-center rounded-md border font-semibold ${shiftColors[type.code]}`}>{type.code}</span>
            <span>{type.name} · {shiftHours(type)} · {type.durationHours} saat</span>
          </li>)}
        </ul>}

        {loading && <p role="status" className="p-4 text-sm text-muted">Vardiyalar yükleniyor…</p>}
        {data && !available && <p className="border-b border-line px-4 py-3 text-sm text-muted">Yeni atama için aktif personel ve vardiya türü gerekir.</p>}
        {data && (view === 'calendar' ? (
          <ShiftCalendar key={month} month={month} nurses={data.nurses} shifts={monthShifts}
            onCreate={openCreate} onDetail={(shift, element) => open('detail', shift, element)} />
        ) : (
          <ShiftList shifts={visible} nurses={data.nurses} types={data.types} filters={visibleFilters}
            onFilter={(field, value) => setFilters((current) => ({ ...current, [field]: value }))}
            onAction={open} monthStart={days[0].date} monthEnd={days.at(-1).date} />
        ))}
      </section>

      {dialog && data && <ShiftDialog initial={dialog} nurses={data.nurses} types={data.types} onDismiss={dismiss} onSaved={saved} onStale={refresh} />}
    </>
  );
}
