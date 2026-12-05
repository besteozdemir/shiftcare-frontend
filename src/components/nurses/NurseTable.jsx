import { Check, Eye, Minus, Pencil, Trash2 } from 'lucide-react';
import { availabilityFields } from '../../utils/nurseForm.js';

const actions = [
  { mode: 'detail', label: 'Detay', icon: Eye },
  { mode: 'edit', label: 'Düzenle', icon: Pencil },
  { mode: 'delete', label: 'Sil', icon: Trash2 },
];

export default function NurseTable({ nurses, onAction }) {
  return (
    <div className="relative overflow-x-auto" role="region" aria-label="Kaydırılabilir personel tablosu" tabIndex={0}>
      <table className="w-full min-w-[56rem] text-left text-sm">
        <caption className="sr-only">Personel ve vardiya uygunlukları</caption>
        <thead className="border-y border-slate-200 bg-slate-50 text-muted">
          <tr>
            <th scope="col" className="px-5 py-3 font-semibold">Ad Soyad</th>
            <th scope="col" className="px-3 py-3 font-semibold">Hizmet yılı</th>
            {availabilityFields.map(({ name, label }) => <th scope="col" key={name} className="px-3 py-3 font-semibold">{label}<span className="sr-only"> uygunluğu</span></th>)}
            <th scope="col" className="px-3 py-3 font-semibold">Durum</th>
            <th scope="col" className="px-5 py-3 text-right font-semibold">İşlemler</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {nurses.map((nurse) => {
            const fullName = `${nurse.firstName} ${nurse.lastName}`;
            return (
              <tr key={nurse.id} className="hover:bg-slate-50/80">
                <th scope="row" className="max-w-60 px-5 py-3 font-semibold break-words">{fullName}</th>
                <td className="px-3 py-3 tabular-nums">{nurse.yearsOfService}</td>
                {availabilityFields.map(({ name }) => (
                  <td key={name} className="px-3 py-3">
                    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${nurse[name] ? 'text-primary' : 'text-muted'}`}>
                      {nurse[name] ? <Check size={16} aria-hidden="true" /> : <Minus size={16} aria-hidden="true" />}
                      {nurse[name] ? 'Uygun' : 'Uygun değil'}
                    </span>
                  </td>
                ))}
                <td className="px-3 py-3">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${nurse.isActive ? 'bg-teal-50 text-sidebar' : 'bg-slate-100 text-muted'}`}>
                    {nurse.isActive ? 'Aktif' : 'Pasif'}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-1">
                    {actions.map(({ mode, label, icon: Icon }) => (
                      <button key={mode} type="button" aria-label={`${label} — ${fullName}`} title={label}
                        onClick={(event) => onAction(mode, nurse, event.currentTarget)}
                        className={`grid size-11 place-items-center rounded-lg ${mode === 'delete' ? 'text-danger hover:bg-red-50' : 'text-muted hover:bg-slate-100 hover:text-ink'}`}>
                        <Icon size={17} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
