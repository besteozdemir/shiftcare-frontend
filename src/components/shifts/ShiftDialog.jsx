import { useEffect, useRef, useState } from 'react';
import Modal from '../common/Modal.jsx';
import ShiftForm from './ShiftForm.jsx';
import { shiftService } from '../../services/shiftService.js';
import { displayDate } from '../../utils/shiftCalendar.js';
import { shiftErrorMessage, shiftHours } from '../../utils/shiftPresentation.js';

const primary = 'min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover';
const secondary = 'min-h-11 rounded-lg border border-line px-4 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50';
const danger = 'min-h-11 rounded-lg bg-danger px-4 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50';

export default function ShiftDialog({ initial, nurses, types, onDismiss, onSaved, onStale }) {
  const [mode, setMode] = useState(initial.mode);
  const [detail, setDetail] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [failure, setFailure] = useState(null);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const dirty = useRef(false);
  const cancelDelete = useRef(null);
  const id = initial.shift?.id;
  const fetchDetail = initial.mode === 'detail' || initial.mode === 'edit';

  useEffect(() => {
    if (!fetchDetail) return;
    const controller = new AbortController();
    void shiftService.get(id, controller.signal).then((shift) => {
      if (!controller.signal.aborted) setDetail({ shift });
    }).catch((error) => {
      if (!controller.signal.aborted) setDetail({ error });
    });
    return () => controller.abort();
  }, [id, fetchDetail, attempt]);

  useEffect(() => {
    if (mode === 'delete') cancelDelete.current?.focus();
  }, [mode]);

  function dismiss() {
    if (busy.current) return;
    if (dirty.current && !window.confirm('Kaydedilmemiş değişiklikler var. Vazgeçmek istiyor musunuz?')) return;
    onDismiss();
  }

  async function save(payload) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setFailure(null);
    try {
      if (mode === 'delete') {
        await shiftService.remove(id);
        onSaved('Vardiya silindi.');
      } else if (mode === 'edit') {
        const updated = await shiftService.update(id, payload);
        onSaved('Vardiya güncellendi.', updated);
      } else {
        const created = await shiftService.create(payload);
        onSaved('Vardiya atandı.', created);
      }
    } catch (error) {
      setFailure(error);
    } finally {
      setPending(false);
      busy.current = false;
    }
  }

  const shift = detail?.shift ?? (mode === 'delete' ? initial.shift : null);
  const error = failure ?? detail?.error;
  const fieldErrors = Object.fromEntries((Array.isArray(error?.details) ? error.details : []).map(({ field, message }) => [field, message]));
  const titles = { create: 'Vardiya ata', detail: 'Vardiya detayı', edit: 'Vardiyayı düzenle', delete: 'Vardiyayı sil' };

  return (
    <Modal title={titles[mode]} onDismiss={dismiss} pending={pending}
      description={mode === 'delete' ? 'Vardiya kalıcı olarak silinir.' : undefined}>
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-danger">
          <p role="alert">{shiftErrorMessage(error, Boolean(failure))}</p>
          {['SHIFT_NOT_FOUND', 'NURSE_NOT_FOUND', 'NETWORK_ERROR', 'CONCURRENT_MODIFICATION'].includes(error.code) && (
            <button type="button" onClick={onStale} className="mt-2 min-h-11 font-semibold underline underline-offset-2">Listeyi yenile</button>
          )}
        </div>
      )}
      {fetchDetail && !detail && <p role="status" className="text-sm text-muted">Vardiya yükleniyor…</p>}
      {detail?.error && <button type="button" onClick={() => { setDetail(null); setAttempt((current) => current + 1); }} className={secondary}>Tekrar dene</button>}
      {(mode === 'create' || (mode === 'edit' && shift)) && (
        <ShiftForm initial={shift ?? initial} nurses={nurses} types={types} pending={pending} errors={fieldErrors}
          onSave={save} onCancel={dismiss} onDirty={(value) => { dirty.current = value; setFailure(null); }} />
      )}
      {shift && (mode === 'detail' || mode === 'delete') && (
        <>
          <dl className="divide-y divide-line rounded-lg border border-line text-sm">
            {[
              ['Personel', `${shift.nurse.firstName} ${shift.nurse.lastName}${shift.nurse.isActive ? '' : ' (Pasif)'}`],
              ['Tarih', displayDate(shift.shiftDate)], ['Vardiya', `${shift.shiftTypeCode} · ${shift.shiftType.name}`],
              ['Saatler', shiftHours(shift.shiftType)], ['Çalışma süresi', `${shift.shiftType.durationHours} saat`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 px-4 py-3"><dt className="shrink-0 text-muted">{label}</dt><dd className="text-right font-semibold wrap-anywhere">{value}</dd></div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap justify-end gap-2" aria-busy={pending}>
            {mode === 'delete' ? (
              <>
                <button ref={cancelDelete} type="button" data-dialog-focus disabled={pending} onClick={dismiss} className={secondary}>Vazgeç</button>
                <button type="button" disabled={pending} onClick={() => save()} className={danger}>{pending ? 'Siliniyor…' : 'Vardiyayı sil'}</button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => setMode('delete')} className={secondary}>Sil</button>
                <button type="button" onClick={() => setMode('edit')} className={primary}>Düzenle</button>
              </>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
