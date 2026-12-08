import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nurseCounts, shiftCounts } from '../src/utils/dashboardStats.js';
import { istanbulDate } from '../src/utils/shiftCalendar.js';

test('uses Istanbul civil date across midnight even when the UTC day is different', () => {
  assert.equal(istanbulDate(new Date('2026-12-06T20:59:59Z')), '2026-12-06');
  assert.equal(istanbulDate(new Date('2026-12-06T21:00:00Z')), '2026-12-07');
});

test('counts all staff and active staff independently, including empty data', () => {
  assert.deepEqual(nurseCounts([{ isActive: true }, { isActive: false }, { isActive: true }]), { total: 3, active: 2 });
  assert.deepEqual(nurseCounts([]), { total: 0, active: 0 });
});

test('counts an overnight shift only on its start date and summarizes all three types', () => {
  const result = shiftCounts([
    { shiftDate: '2026-12-05', shiftTypeCode: 'M' },
    { shiftDate: '2026-12-05', shiftTypeCode: 'U' },
    { shiftDate: '2026-12-05', shiftTypeCode: 'N' },
    { shiftDate: '2026-12-04', shiftTypeCode: 'N', shiftType: { endsNextDay: true } },
  ], '2026-12-05');
  assert.deepEqual(result.today, { label: 'Cmt', date: '2026-12-05', total: 3, M: 1, U: 1, N: 1 });
  assert.equal(result.week[4].N, 1);
  assert.equal(result.week[6].total, 0);
});

test('Monday advances the week and the week can cross both month and year', () => {
  const monday = shiftCounts([], '2027-01-04');
  assert.equal(monday.week[0].date, '2027-01-04');
  assert.equal(monday.week[6].date, '2027-01-10');
  const sunday = shiftCounts([{ shiftDate: '2027-01-04', shiftTypeCode: 'N' }], '2027-01-03');
  assert.equal(sunday.week[0].date, '2026-12-28');
  assert.equal(sunday.week[6].date, '2027-01-03');
  assert.ok(sunday.week.every(({ total }) => total === 0));
});
