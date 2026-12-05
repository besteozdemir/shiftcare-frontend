import { Eye, Pencil, Trash2 } from 'lucide-react';
import { displayDate } from '../../utils/shiftCalendar.js';
import { shiftColors, shiftHours } from '../../utils/shiftPresentation.js';

const controls = [['detail', 'Detay', Eye], ['edit', 'Düzenle', Pencil], ['delete', 'Sil', Trash2]];
const inputClass = 'mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-line bg-surface px-3 text-sm';

export default function ShiftList({ shifts, nurses, types, filters, onFilter, onAction, monthStart, monthEnd }) {
  return (
    <>
      <div className="grid gap-3 border-b border-line p-4 text-sm font-medium sm:grid-cols-3 sm:p-5">
        <label className="min-w-0">Personel
          <select value={filters.nurse} onChange={(event) => onFilter('nurse', event.target.value)} className={inputClass}>
            <option value="">Tüm personel</option>
            {nurses.map((nurse) => <option key={nurse.id} value={nurse.id}>{nurse.firstName} {nurse.lastName} · #{nurse.id}{nurse.isActive ? '' : ' (Pasif)'}</option>)}
          </select>
        </label>
        <label className="min-w-0">Tarih
          <input type="date" min={monthStart} max={monthEnd} value={filters.date} onChange={(event) => onFilter('date', event.target.value)} className={inputClass} />
        </label>
        <label className="min-w-0">Vardiya türü
          <select value={filters.type} onChange={(event) => onFilter('type', event.target.value)} className={inputClass}>
            <option value="">Tüm vardiya türleri</option>
            {types.map((type) => <option key={type.code} value={type.code}>{type.name}</option>)}
          </select>
        </label>
      </div>
      {!shifts.length ? (
        <p role="status" className="p-10 text-center text-sm text-muted">{Object.values(filters).some(Boolean) ? 'Filtrelere uygun vardiya bulunamadı.' : 'Bu aya henüz vardiya atanmadı.'}</p>
      ) : (
        <div role="region" aria-label="Kaydırılabilir vardiya listesi" tabIndex={0} className="relative overflow-x-auto focus-visible:outline-offset-[-3px]">
          <table className="w-full min-w-[49rem] text-left text-sm">
            <caption className="sr-only">Seçilen ayın vardiya atamaları</caption>
            <thead className="bg-slate-100 text-muted"><tr>
              {['Tarih', 'Personel', 'Vardiya türü', 'Başlangıç ve bitiş', 'Çalışma süresi', 'İşlemler'].map((label) => <th key={label} scope="col" className="px-4 py-3 font-semibold">{label}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-slate-200">
              {shifts.map((shift) => {
                const name = `${shift.nurse.firstName} ${shift.nurse.lastName}`;
                const date = displayDate(shift.shiftDate);
                return (
                  <tr key={shift.id} className="hover:bg-slate-50">
                    <th scope="row" className="px-4 py-3 font-semibold tabular-nums">{date}</th>
                    <td className="max-w-60 px-4 py-3 wrap-anywhere">{name}{!shift.nurse.isActive && <span className="block text-xs text-muted">Pasif</span>}</td>
                    <td className="px-4 py-3"><span className={`inline-flex rounded-full border px-2 py-1 text-xs font-semibold ${shiftColors[shift.shiftTypeCode]}`}>{shift.shiftTypeCode} · {shift.shiftType.name}</span></td>
                    <td className="px-4 py-3 whitespace-nowrap">{shiftHours(shift.shiftType)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{shift.shiftType.durationHours} saat</td>
                    <td className="px-4 py-3"><div className="flex gap-1">
                      {controls.map(([mode, label, Icon]) => (
                        <button key={mode} type="button" title={label} aria-label={`${label} — ${name}, ${date}`}
                          onClick={(event) => onAction(mode, shift, event.currentTarget)}
                          className={`grid size-11 place-items-center rounded-lg ${mode === 'delete' ? 'text-danger hover:bg-red-50' : 'text-muted hover:bg-slate-100'}`}>
                          <Icon size={17} aria-hidden="true" />
                        </button>
                      ))}
                    </div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
