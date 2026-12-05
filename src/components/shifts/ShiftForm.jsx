import { useEffect, useId, useRef, useState } from 'react';
import { validShiftDate } from '../../utils/shiftCalendar.js';
import { canWorkShift, shiftHours } from '../../utils/shiftPresentation.js';

const control = 'min-h-11 w-full min-w-0 rounded-lg border border-line bg-surface px-3 text-sm aria-invalid:border-danger';

export default function ShiftForm({ initial, nurses, types, pending, errors, onSave, onCancel, onDirty }) {
  const id = useId();
  const focus = useRef(null);
  const available = nurses.filter((nurse) => nurse.isActive);
  const originalNurse = nurses.find((nurse) => nurse.id === initial.nurseId);
  const defaultValues = {
    nurseId: originalNurse?.isActive ? String(initial.nurseId) : '',
    shiftDate: initial.shiftDate,
    shiftTypeCode: originalNurse?.isActive && canWorkShift(originalNurse, initial.shiftTypeCode) ? initial.shiftTypeCode : '',
  };
  const [values, setValues] = useState(defaultValues);
  const [invalid, setInvalid] = useState({});
  const selected = available.find((nurse) => String(nurse.id) === values.nurseId);
  const type = types.find((item) => item.code === values.shiftTypeCode);
  const eligible = types.some((item) => canWorkShift(selected, item.code));

  useEffect(() => { focus.current?.focus(); }, []);

  function change(event) {
    const { name, value } = event.target;
    const next = { ...values, [name]: value };
    if (name === 'nurseId' && !canWorkShift(available.find((nurse) => String(nurse.id) === value), next.shiftTypeCode)) {
      next.shiftTypeCode = '';
    }
    setValues(next);
    setInvalid({});
    onDirty(!Object.keys(next).every((field) => next[field] === defaultValues[field]));
  }

  function submit(event) {
    event.preventDefault();
    const fieldErrors = {};
    if (!selected) fieldErrors.nurseId = 'Aktif bir personel seçin.';
    if (!validShiftDate(values.shiftDate)) fieldErrors.shiftDate = 'Geçerli bir vardiya tarihi girin.';
    if (!type || !canWorkShift(selected, type.code)) fieldErrors.shiftTypeCode = 'Uygun bir vardiya türü seçin.';
    setInvalid(fieldErrors);
    const first = Object.keys(fieldErrors)[0];
    if (first) {
      event.currentTarget.elements.namedItem(first)?.focus();
      return;
    }
    onSave({ ...values, nurseId: selected.id });
  }

  function fieldError(field) {
    return invalid[field] ?? errors[field];
  }

  function errorText(field) {
    const message = fieldError(field);
    return message && <span id={`${id}-${field}`} role="alert" className="block text-sm font-normal text-danger">{message}</span>;
  }

  return (
    <form onSubmit={submit} noValidate aria-busy={pending}>
      {originalNurse && !originalNurse.isActive && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Mevcut atama pasif bir personele ait. Atamayı taşımak için aktif bir personel seçin.</p>}
      {!available.length && <p role="status" className="mb-4 rounded-lg bg-slate-100 p-3 text-sm text-muted">Atama yapılabilecek aktif personel bulunamadı.</p>}
      <fieldset disabled={pending} className="space-y-4 text-sm font-semibold">
        <label className="block space-y-1.5">Personel
          <select ref={focus} data-dialog-focus name="nurseId" required value={values.nurseId} onChange={change}
            aria-invalid={Boolean(fieldError('nurseId'))} aria-describedby={fieldError('nurseId') ? `${id}-nurseId` : undefined} className={control}>
            <option value="">Personel seçin</option>
            {available.map((nurse) => <option key={nurse.id} value={nurse.id}>{nurse.firstName} {nurse.lastName} · #{nurse.id}</option>)}
          </select>
          {errorText('nurseId')}
        </label>
        <label className="block space-y-1.5">Vardiya tarihi
          <input name="shiftDate" type="date" required min="0001-01-01" max="9999-12-31" value={values.shiftDate} onChange={change}
            aria-invalid={Boolean(fieldError('shiftDate'))} aria-describedby={fieldError('shiftDate') ? `${id}-shiftDate` : undefined} className={control} />
          {errorText('shiftDate')}
        </label>
        <label className="block space-y-1.5">Vardiya türü
          <select name="shiftTypeCode" required disabled={!selected} value={values.shiftTypeCode} onChange={change}
            aria-invalid={Boolean(fieldError('shiftTypeCode'))} aria-describedby={[`${id}-eligibility`, fieldError('shiftTypeCode') && `${id}-shiftTypeCode`].filter(Boolean).join(' ')} className={control}>
            <option value="">Vardiya türü seçin</option>
            {types.map((item) => <option key={item.code} value={item.code} disabled={!canWorkShift(selected, item.code)}>{item.code} · {item.name}{selected && !canWorkShift(selected, item.code) ? ' (Uygun değil)' : ''}</option>)}
          </select>
          {errorText('shiftTypeCode')}
        </label>
        <p id={`${id}-eligibility`} className="text-sm font-normal text-muted">
          {selected ? (eligible ? types.map((item) => `${item.code}: ${canWorkShift(selected, item.code) ? 'uygun' : 'uygun değil'}`).join(' · ') : 'Seçilen personel hiçbir vardiya türüne uygun değil.') : 'Uygun vardiya türlerini görmek için personel seçin.'}
        </p>
        {type && <p className="rounded-lg bg-teal-50 p-3 text-sm font-medium text-sidebar">{shiftHours(type)} · {type.durationHours} saat</p>}
      </fieldset>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button type="button" disabled={pending} onClick={onCancel} className="min-h-11 rounded-lg border border-line px-4 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50">Vazgeç</button>
        <button type="submit" disabled={pending || !available.length || !types.length || Boolean(selected && !eligible)} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50">{pending ? 'Kaydediliyor…' : 'Kaydet'}</button>
      </div>
    </form>
  );
}
