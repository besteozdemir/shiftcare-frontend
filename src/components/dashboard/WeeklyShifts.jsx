import { shiftKinds } from '../../utils/dashboardStats.js';
import { displayDate } from '../../utils/shiftCalendar.js';
import { shiftColors } from '../../utils/shiftPresentation.js';

function shortDate(date) {
  return displayDate(date).slice(0, 5);
}

export default function WeeklyShifts({ week, today }) {
  const maximum = Math.max(1, ...week.map(({ total }) => total));
  return (
    <>
      <p className="mt-1 text-sm text-muted">{displayDate(week[0].date)} – {displayDate(week.at(-1).date)}</p>
      <ul className="mt-5 grid grid-cols-7 gap-1.5 sm:gap-3" aria-label="Pazartesi–pazar vardiya dağılımı">
        {week.map((entry) => (
          <li key={entry.date} className="flex min-w-0 flex-col items-center" aria-current={entry.date === today ? 'date' : undefined}>
            <span className="sr-only">{displayDate(entry.date)}, toplam {entry.total} atama. {shiftKinds.map(({ label, code }) => `${label}: ${entry[code]}`).join(', ')}.</span>
            <div aria-hidden="true" className="flex h-32 w-full flex-col items-center justify-end border-b border-line bg-slate-50/70 px-0.5 pb-0.5 sm:h-40">
              <span className="mb-1 text-xs font-semibold tabular-nums text-ink">{entry.total}</span>
              <div className="flex w-full max-w-12 flex-col-reverse overflow-hidden rounded-t-md" style={{ height: `${entry.total / maximum * 78}%` }}>
                {shiftKinds.filter(({ code }) => entry[code] > 0).map(({ code }) => (
                  <span key={code} className={shiftColors[code]} style={{ flexGrow: entry[code] }} />
                ))}
              </div>
            </div>
            <span aria-hidden="true" className={`mt-2 rounded-md px-1 text-xs font-semibold ${entry.date === today ? 'bg-teal-50 text-sidebar' : 'text-muted'}`}>{entry.label}</span>
            <span aria-hidden="true" className="text-xs tabular-nums text-muted">{shortDate(entry.date)}</span>
          </li>
        ))}
      </ul>
      {week.every(({ total }) => total === 0) && <p className="mt-4 text-sm text-muted">Bu hafta vardiya ataması bulunmuyor.</p>}
    </>
  );
}
