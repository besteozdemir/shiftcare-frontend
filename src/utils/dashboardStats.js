import { monthKey } from './shiftCalendar.js';

export const shiftKinds = [
  { code: 'M', label: 'Normal mesai' },
  { code: 'U', label: 'Uzun mesai' },
  { code: 'N', label: '24 saat nöbet' },
];

const weekdayLabels = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export function nurseCounts(nurses) {
  return { total: nurses.length, active: nurses.filter(({ isActive }) => isActive).length };
}

export function shiftCounts(shifts, today) {
  const [year, month, day] = today.split('-').map(Number);
  // UTC is used for calendar arithmetic only. API shiftDate strings remain civil dates.
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  const week = weekdayLabels.map((label) => {
    const key = `${monthKey(date.getUTCFullYear(), date.getUTCMonth() + 1)}-${String(date.getUTCDate()).padStart(2, '0')}`;
    date.setUTCDate(date.getUTCDate() + 1);
    return { label, date: key, total: 0, M: 0, U: 0, N: 0 };
  });
  const byDate = new Map(week.map((entry) => [entry.date, entry]));

  for (const { shiftDate, shiftTypeCode } of shifts) {
    const entry = byDate.get(shiftDate);
    if (!entry) continue;
    entry.total += 1;
    if (['M', 'U', 'N'].includes(shiftTypeCode)) entry[shiftTypeCode] += 1;
  }

  return { today: byDate.get(today), week };
}
