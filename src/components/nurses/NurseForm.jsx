import { useEffect, useId, useRef, useState } from 'react';
import { availabilityFields, emptyNurseForm, prepareNursePayload } from '../../utils/nurseForm.js';

const inputClass = 'min-h-11 w-full rounded-lg border bg-surface px-3 py-2 text-base';
const cancelClass = 'min-h-11 rounded-lg border border-line px-4 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50';
const saveClass = 'min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50';
const fields = [
  ['firstName', 'Ad', 'text'], ['lastName', 'Soyad', 'text'], ['yearsOfService', 'Hizmet yılı', 'number'],
];

export default function NurseForm({ nurse, pending, onPendingChange, onSave, onCancel, onStale }) {
  const [values, setValues] = useState(() => nurse ? { ...nurse } : { ...emptyNurseForm });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const submitting = useRef(false);
  const firstInput = useRef(null);
  const prefix = useId();

  useEffect(() => { firstInput.current?.focus(); }, []);

  function change(event) {
    const { name, value, checked, type } = event.target;
    setValues((previous) => ({ ...previous, [name]: type === 'checkbox' ? checked : value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const { errors: fieldErrors, payload } = prepareNursePayload(values, Boolean(nurse));
    setErrors(fieldErrors);
    setFailure('');
    const firstError = Object.keys(fieldErrors)[0];
    if (firstError) {
      event.currentTarget.elements.namedItem(firstError)?.focus();
      return;
    }

    submitting.current = true;
    onPendingChange(true);
    try {
      await onSave(payload);
    } catch (error) {
      setFailure(error.message);
      const details = Array.isArray(error.details) ? error.details : [];
      setErrors(Object.fromEntries(details.filter(({ field }) => Object.hasOwn(values, field))
        .map(({ field, message }) => [field, message])));
      if (error.code === 'NURSE_NOT_FOUND') onStale();
    } finally {
      submitting.current = false;
      onPendingChange(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate aria-busy={pending}>
      {failure && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-danger">{failure}</p>}
      <fieldset disabled={pending} className="min-w-0 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([name, label, type]) => (
            <div key={name} className={type === 'number' ? 'sm:col-span-2' : undefined}>
              <label htmlFor={`${prefix}-${name}`} className="mb-1.5 block text-sm font-semibold">{label}</label>
              <input ref={name === 'firstName' ? firstInput : undefined} id={`${prefix}-${name}`} name={name}
                data-dialog-focus={name === 'firstName' ? '' : undefined}
                type={type} required value={values[name]} onChange={change}
                min={type === 'number' ? 0 : undefined} max={type === 'number' ? 2147483647 : undefined}
                step={type === 'number' ? 1 : undefined}
                aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${prefix}-${name}-error` : undefined}
                className={`${inputClass} ${errors[name] ? 'border-danger' : 'border-line'}`} />
              {errors[name] && <p id={`${prefix}-${name}-error`} role="alert" className="mt-1 text-sm text-danger">{errors[name]}</p>}
            </div>
          ))}
        </div>
        <fieldset className="rounded-xl border border-line px-4 pb-3">
          <legend className="px-1 text-sm font-semibold">Vardiya uygunluğu</legend>
          {availabilityFields.map(({ name, inputLabel }) => (
            <label key={name} className="flex min-h-11 items-center gap-3 text-sm">
              <input type="checkbox" name={name} checked={values[name]} onChange={change} className="size-4 accent-primary" />
              {inputLabel}
            </label>
          ))}
          {!availabilityFields.some(({ name }) => values[name]) && (
            <p className="text-sm leading-6 text-muted">Uygunluk seçilmezse bu personele vardiya atanamaz.</p>
          )}
        </fieldset>
        {nurse && (
          <div>
            <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
              <input type="checkbox" name="isActive" checked={values.isActive} onChange={change} className="size-4 accent-primary" />
              Aktif personel
            </label>
            <p className="text-sm leading-6 text-muted">Değişiklikler mevcut vardiya atamalarını korur. Eski atamalarda güncel personel bilgileri görünür.</p>
          </div>
        )}
      </fieldset>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onCancel} disabled={pending} className={cancelClass}>Vazgeç</button>
        <button type="submit" disabled={pending} className={saveClass}>{pending ? 'Kaydediliyor…' : 'Kaydet'}</button>
      </div>
    </form>
  );
}
