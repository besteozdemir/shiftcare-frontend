import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calendarDays, calendarNurses, displayDate, filterShifts, localToday, moveMonth, validShiftDate } from '../src/utils/shiftCalendar.js';
import { canWorkShift, shiftErrorMessage, shiftHours } from '../src/utils/shiftPresentation.js';

test('generates every day in February, leap centuries and 31-day months', () => {
  assert.equal(calendarDays('2025-02').length, 28);
  assert.equal(calendarDays('2024-02').at(-1).date, '2024-02-29');
  assert.equal(calendarDays('1900-02').length, 28);
  assert.equal(calendarDays('2000-02').length, 29);
  assert.equal(calendarDays('2026-12').at(-1).date, '2026-12-31');
  assert.deepEqual(calendarDays('2026-12')[4], { date: '2026-12-05', day: 5, weekday: 'Cmt', weekend: true });
});

test('changes month across years and keeps supported dates in range', () => {
  assert.equal(moveMonth('2026-12', 1), '2027-01');
  assert.equal(moveMonth('2026-01', -1), '2025-12');
  assert.equal(moveMonth('9999-12', 1), '9999-12');
  assert.equal(moveMonth('0001-01', -1), '0001-01');
  for (const value of ['0000-01-01', '2025-02-29', '2024-04-31', '2024-13-01', '2024-01-01T00:00']) assert.equal(validShiftDate(value), false);
  assert.equal(validShiftDate('0001-01-01'), true);
  assert.equal(validShiftDate('2024-02-29'), true);
});

test('formats a local calendar day without converting shiftDate to a timestamp', () => {
  assert.equal(localToday(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
  assert.equal(displayDate('2027-01-01'), '01.01.2027');
});

test('applies combined date and status-independent list filters and retains passive calendar rows with assignments', () => {
  const selected = { nurseId: 1, shiftDate: '2026-12-05', shiftTypeCode: 'M' };
  const shifts = [selected, { ...selected, nurseId: 2 }, { ...selected, shiftTypeCode: 'N' }, { ...selected, shiftDate: '2027-01-01' }];
  assert.deepEqual(filterShifts(shifts, '2026-12', { nurse: '1', type: 'M', date: '2026-12-05' }), [selected]);
  const nurses = [{ id: 1, isActive: false }, { id: 2, isActive: true }, { id: 3, isActive: false }];
  assert.deepEqual(calendarNurses(nurses, [selected]), nurses.slice(0, 2));
});

test('formats overnight reference hours, matches eligibility and clarifies backend errors', () => {
  assert.equal(shiftHours({ startTime: '08:00', endTime: '08:00', endsNextDay: true }), '08:00 – ertesi gün 08:00');
  assert.equal(canWorkShift({ canWorkExtended: true }, 'U'), true);
  assert.equal(canWorkShift({ canWorkExtended: true }, 'N'), false);
  assert.match(shiftErrorMessage({ code: 'POST_CALL_REST_CONFLICT' }), /dinlenme/);
  assert.match(shiftErrorMessage({ code: 'NETWORK_ERROR' }, true), /Tekrar göndermeden önce/);
});
