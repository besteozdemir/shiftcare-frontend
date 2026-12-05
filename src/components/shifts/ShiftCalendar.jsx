import { Plus } from 'lucide-react';
import { calendarDays, calendarNurses, displayDate } from '../../utils/shiftCalendar.js';
import { shiftColors } from '../../utils/shiftPresentation.js';

export default function ShiftCalendar({ month, nurses, shifts, onCreate, onDetail }) {
  const days = calendarDays(month);
  const rows = calendarNurses(nurses, shifts);
  const cells = new Map(shifts.map((shift) => [`${shift.nurseId}/${shift.shiftDate}`, shift]));

  if (!rows.length) return <p role="status" className="p-10 text-center text-sm text-muted">Bu ay gösterilecek personel veya vardiya bulunamadı.</p>;

  return (
    <div role="region" aria-label="Kaydırılabilir aylık çizelge" tabIndex={0}
      className="relative isolate max-h-[60vh] overflow-auto focus-visible:outline-offset-[-3px]">
      <table className="w-full min-w-max border-separate border-spacing-0 text-sm">
        <caption className="sr-only">Aylık personel vardiya çizelgesi</caption>
        <thead>
          <tr>
            <th scope="col" className="sticky top-0 left-0 z-30 min-w-40 border-r border-b border-line bg-slate-100 px-4 py-3 text-left sm:min-w-52">Personel</th>
            {days.map(({ day, weekday, date, weekend }) => (
              <th key={date} scope="col" aria-label={`${displayDate(date)} ${weekday}`}
                className={`sticky top-0 z-20 min-w-11 border-r border-b border-line px-1 py-2 ${weekend ? 'bg-slate-200' : 'bg-slate-100'}`}>
                <span className="block font-semibold tabular-nums">{day}</span>
                <span className="block text-xs font-normal text-muted">{weekday}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((nurse) => {
            const name = `${nurse.firstName} ${nurse.lastName}`;
            return (
              <tr key={nurse.id}>
                <th scope="row" className="sticky left-0 z-10 max-w-48 border-r border-b border-line bg-surface px-4 py-2 text-left font-semibold wrap-anywhere">
                  {name}{!nurse.isActive && <span className="block text-xs font-medium text-muted">Pasif</span>}
                </th>
                {days.map(({ date, weekend }) => {
                  const shift = cells.get(`${nurse.id}/${date}`);
                  return (
                    <td key={date} className={`border-r border-b border-slate-200 px-1 py-1 text-center ${weekend ? 'bg-slate-100' : 'bg-surface'}`}>
                      {shift ? (
                        <button type="button" onClick={(event) => onDetail(shift, event.currentTarget)}
                          aria-label={`${name}, ${displayDate(date)}, ${shift.shiftType.name}, detay`}
                          className={`grid size-11 place-items-center rounded-lg border text-xs font-semibold focus-visible:outline-offset-0 ${shiftColors[shift.shiftTypeCode]}`}>
                          {shift.shiftTypeCode}
                        </button>
                      ) : nurse.isActive ? (
                        <button type="button" onClick={(event) => onCreate(nurse.id, date, event.currentTarget)}
                          aria-label={`${name}, ${displayDate(date)}, vardiya ata`}
                          className="grid size-11 place-items-center rounded-lg text-muted/60 hover:bg-teal-50 hover:text-primary focus-visible:outline-offset-0">
                          <Plus size={15} aria-hidden="true" />
                        </button>
                      ) : <span className="text-muted" aria-label="Pasif personele atama yapılamaz">—</span>}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
