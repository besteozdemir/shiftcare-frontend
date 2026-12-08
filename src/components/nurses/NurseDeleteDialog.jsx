import { useRef, useState } from 'react';
import Modal from '../common/Modal.jsx';
import { nurseService } from '../../services/nurseService.js';

export default function NurseDeleteDialog({ nurse, onDismiss, onSaved, onMissing }) {
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const submitting = useRef(false);

  async function confirm() {
    if (submitting.current) return;
    submitting.current = true;
    setPending(true);
    setFailure('');
    try {
      const action = await nurseService.remove(nurse.id);
      onSaved(action === 'deleted' ? 'Personel silindi.' : 'Personel pasife alındı. Vardiyaları korundu.');
    } catch (error) {
      if (error.code === 'NURSE_NOT_FOUND') onMissing('Personel artık mevcut değil.');
      else setFailure(error.message);
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <Modal title="Personeli sil veya pasife al" onDismiss={onDismiss} pending={pending}
      description="Vardiya geçmişi varsa personel pasife alınır ve vardiyalar korunur. Geçmişi yoksa kayıt kalıcı olarak silinir.">
      <p className="break-words text-sm"><strong>{nurse.firstName} {nurse.lastName}</strong> için devam etmek istiyor musunuz?</p>
      {failure && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-danger">{failure}</p>}
      <div className="mt-6 flex flex-wrap justify-end gap-2" aria-busy={pending}>
        <button type="button" data-dialog-focus onClick={onDismiss} disabled={pending}
          className="min-h-11 rounded-lg border border-line px-4 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50">Vazgeç</button>
        <button type="button" onClick={confirm} disabled={pending}
          className="min-h-11 rounded-lg bg-danger px-4 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50">
          {pending ? 'İşleniyor…' : 'Sil veya pasife al'}
        </button>
      </div>
    </Modal>
  );
}
