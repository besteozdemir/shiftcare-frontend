export const monthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const weekdayNames = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const monthLengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const istanbulFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function monthKey(year, month) {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}`;
}

export function localToday(now = new Date()) {
  return `${monthKey(now.getFullYear(), now.getMonth() + 1)}-${String(now.getDate()).padStart(2, '0')}`;
}

export function istanbulDate(now = new Date()) {
  const parts = Object.fromEntries(istanbulFormatter.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.year.padStart(4, '0')}-${parts.month}-${parts.day}`;
}

function daysInMonth(year, month) {
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return month === 2 && leap ? 29 : monthLengths[month - 1];
}

export function validShiftDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const [year, month, day] = text.split('-').map(Number);
  return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}

export function moveMonth(month, offset) {
  const [year, number] = month.split('-').map(Number);
  const index = year * 12 + number - 1 + offset;
  const nextYear = Math.floor(index / 12);
  return nextYear >= 1 && nextYear <= 9999 ? monthKey(nextYear, index % 12 + 1) : month;
}

export function calendarDays(month) {
  const [year, number] = month.split('-').map(Number);
  // Use UTC solely to calculate the weekday for the supplied calendar numbers.
  const first = new Date(0);
  first.setUTCFullYear(year, number - 1, 1);
  return Array.from({ length: daysInMonth(year, number) }, (_, index) => {
    const weekday = (first.getUTCDay() + index) % 7;
    return { day: index + 1, date: `${month}-${String(index + 1).padStart(2, '0')}`, weekday: weekdayNames[weekday], weekend: weekday === 0 || weekday === 6 };
  });
}

export function displayDate(date) {
  return date.split('-').reverse().join('.');
}

export function filterShifts(shifts, month, filters) {
  return shifts.filter((shift) => shift.shiftDate.startsWith(`${month}-`)
    && (!filters.date || shift.shiftDate === filters.date)
    && (!filters.nurse || String(shift.nurseId) === filters.nurse)
    && (!filters.type || shift.shiftTypeCode === filters.type));
}

export function calendarNurses(nurses, monthShifts) {
  const assigned = new Set(monthShifts.map(({ nurseId }) => nurseId));
  return nurses.filter((nurse) => nurse.isActive || assigned.has(nurse.id));
}
