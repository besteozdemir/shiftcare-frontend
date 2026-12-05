import { useEffect, useState } from 'react';
import Modal from '../common/Modal.jsx';
import NurseForm from './NurseForm.jsx';
import { nurseService } from '../../services/nurseService.js';
import { availabilityFields } from '../../utils/nurseForm.js';

export default function NurseRecordDialog({ mode, id, onDismiss, onSaved, onStale }) {
  const [editing, setEditing] = useState(mode === 'edit');
  const [pending, setPending] = useState(false);
  const [detail, setDetail] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    void nurseService.get(id, controller.signal).then((nurse) => {
      if (!controller.signal.aborted) setDetail({ nurse });
    }).catch((error) => {
      if (!controller.signal.aborted) setDetail({ error });
    });
    return () => controller.abort();
  }, [id, attempt]);

  async function save(payload) {
    if (id) await nurseService.update(id, payload);
    else await nurseService.create(payload);
    onSaved(id ? 'Personel bilgileri güncellendi.' : 'Personel eklendi.');
  }

  const nurse = detail?.nurse;
  const title = id ? (editing ? 'Personeli düzenle' : 'Personel detayı') : 'Personel ekle';
  return (
    <Modal title={title} pending={pending} onDismiss={onDismiss}
      description={mode === 'create' ? 'Planlama havuzuna sentetik bir personel kaydı ekleyin.' : undefined}>
      {(!id || (editing && nurse)) && (
        <NurseForm nurse={nurse} pending={pending} onPendingChange={setPending} onSave={save} onCancel={onDismiss} onStale={onStale} />
      )}
      {id && !detail && <p role="status" className="text-sm text-muted">Personel bilgileri yükleniyor…</p>}
      {detail?.error && (
        <div>
          <p role="alert" className="text-sm text-danger">{detail.error.message}</p>
          <button type="button" className="mt-4 min-h-11 rounded-lg border border-line px-4 text-sm font-semibold"
            onClick={() => { setDetail(null); setAttempt((value) => value + 1); }}>Tekrar dene</button>
        </div>
      )}
      {nurse && !editing && (
        <>
          <p className="mb-4 text-lg font-semibold break-words">{nurse.firstName} {nurse.lastName}</p>
          <dl className="divide-y divide-line rounded-lg border border-line text-sm">
            {[
              ['Hizmet yılı', nurse.yearsOfService],
              ...availabilityFields.map(({ name, label }) => [label, nurse[name] ? 'Uygun' : 'Uygun değil']),
              ['Durum', nurse.isActive ? 'Aktif' : 'Pasif'],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">{label}</dt><dd className="font-semibold">{value}</dd></div>
            ))}
          </dl>
          <button type="button" onClick={() => setEditing(true)}
            className="mt-5 min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover">Düzenle</button>
        </>
      )}
    </Modal>
  );
}
