import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDemoServices } from '../src/services/demoServices.js';
import { demoStorageKey } from '../src/services/demoStore.js';
import { nurseCounts, shiftCounts } from '../src/utils/dashboardStats.js';
import { filterShifts } from '../src/utils/shiftCalendar.js';

const initialTime = '2026-12-31T21:30:00.000Z';
const person = {
  firstName: ' Demo ', lastName: ' Deneme ', yearsOfService: 0,
  canWorkRegular: true, canWorkExtended: true, canWorkOnCall: true,
};
const assignment = (nurseId, shiftDate, shiftTypeCode = 'M') => ({ nurseId, shiftDate, shiftTypeCode });

function fixture() {
  const data = new Map();
  let time = initialTime;
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  const open = (options) => createDemoServices({ getStorage: () => storage, now: () => new Date(time), ...options });
  return { data, storage, open, advance: (value) => { time = value; } };
}

test('seeds once using the Istanbul date and preserves a deliberately emptied dataset across reloads', async () => {
  const { open, advance } = fixture();
  const { nurses, shifts } = open();
  const [people, samples] = await Promise.all([nurses.list(), shifts.list()]);
  assert.deepEqual(nurseCounts(people), { total: 6, active: 5 });
  assert.ok(people.every(({ firstName }) => firstName === 'Demo'));
  assert.equal((await nurses.list('active')).length, 5);
  assert.equal((await nurses.list('inactive')).length, 1);
  assert.equal(samples.length, 6);
  assert.deepEqual(shiftCounts(samples, '2027-01-01').today, {
    label: 'Cum', date: '2027-01-01', M: 1, U: 1, N: 1, total: 3,
  });
  assert.equal(filterShifts(samples, '2027-01', { date: '2027-01-01', nurse: '2', type: 'U' }).length, 1);

  advance('2027-02-24T13:00:00.000Z');
  assert.deepEqual(await open().shifts.list(), samples);
  for (const { id } of samples) await shifts.remove(id);
  for (const { id } of people) assert.equal(await nurses.remove(id), 'deleted');
  assert.deepEqual(await open().nurses.list(), []);
  assert.deepEqual(await open().shifts.list(), []);
  assert.ok((await open().nurses.create(person)).id > people.at(-1).id);
});

test('performs nurse CRUD with stable IDs, strict validation, and active/inactive filters', async () => {
  const { open, advance } = fixture();
  const { nurses } = open();
  const created = await nurses.create(person);
  assert.equal(created.firstName, 'Demo');
  assert.equal(created.lastName, 'Deneme');
  assert.equal(created.isActive, true);
  assert.deepEqual(await open().nurses.get(String(created.id)), created);
  await assert.rejects(nurses.create({ ...person, canWorkRegular: 'true' }), {
    status: 400, code: 'VALIDATION_ERROR',
  });
  await assert.rejects(nurses.update(created.id, person), { status: 400, code: 'VALIDATION_ERROR' });
  await assert.rejects(nurses.update(created.id, { ...person, isActive: true, yearsOfService: '5' }), {
    status: 400, code: 'VALIDATION_ERROR',
  });
  assert.deepEqual(await nurses.get(created.id), created);
  advance('2027-01-01T00:00:00.000Z');
  const updated = await nurses.update(created.id, { ...person, firstName: 'Sentetik', isActive: false });
  assert.equal(updated.id, created.id);
  assert.equal(updated.createdAt, created.createdAt);
  assert.notEqual(updated.updatedAt, created.updatedAt);
  assert.equal(updated.firstName, 'Sentetik');
  assert.ok((await open().nurses.list('inactive')).some(({ id }) => id === created.id));
  assert.ok(!(await nurses.list('active')).some(({ id }) => id === created.id));
  assert.equal(await nurses.remove(created.id), 'deleted');
  await assert.rejects(nurses.get(created.id), { status: 404, code: 'NURSE_NOT_FOUND' });
  await assert.rejects(nurses.get(-1), { status: 400, code: 'VALIDATION_ERROR' });
  assert.ok((await nurses.create(person)).id > created.id);
});

test('performs shift CRUD and keeps current nurse data and reference hours in assignment DTOs', async () => {
  const { open } = fixture();
  const { nurses, shifts } = open();
  const createdNurse = await nurses.create(person);
  const payload = assignment(createdNurse.id, '2027-02-28', 'N');
  const shift = await shifts.create(payload);
  const types = await shifts.listTypes();
  assert.deepEqual(types.map(({ code, startTime, endTime, durationHours, endsNextDay }) =>
    [code, startTime, endTime, durationHours, endsNextDay]), [
    ['M', '08:00', '17:00', 9, false], ['U', '08:00', '21:00', 13, false], ['N', '08:00', '08:00', 24, true],
  ]);
  assert.deepEqual(await open().shifts.get(shift.id), shift);
  assert.deepEqual(shift.shiftType, types[2]);
  assert.deepEqual(shift.nurse, { id: createdNurse.id, firstName: 'Demo', lastName: 'Deneme', isActive: true });
  assert.equal((await shifts.update(shift.id, payload)).id, shift.id);
  const modified = await shifts.update(shift.id, { ...payload, shiftDate: '2027-03-01', shiftTypeCode: 'U' });
  assert.equal(modified.createdAt, shift.createdAt);
  assert.equal(modified.shiftType.durationHours, 13);
  assert.deepEqual(await open().shifts.get(shift.id), modified);
  assert.equal(await nurses.remove(createdNurse.id), 'deactivated');
  assert.equal(await nurses.remove(createdNurse.id), 'deactivated');
  assert.equal((await shifts.get(shift.id)).nurse.isActive, false);
  assert.equal((await nurses.update(createdNurse.id, { ...person, firstName: 'Sentetik', isActive: true })).isActive, true);
  assert.equal((await open().shifts.get(shift.id)).nurse.firstName, 'Sentetik');
  await shifts.remove(shift.id);
  await assert.rejects(open().shifts.get(shift.id), { status: 404, code: 'SHIFT_NOT_FOUND' });
  assert.ok((await shifts.create(payload)).id > shift.id);
});

test('enforces assignment rules on create and update, preserving the prior record', async () => {
  const { open } = fixture();
  const { nurses, shifts } = open();
  const first = await nurses.create(person);
  const second = await nurses.create(person);
  const inactive = await nurses.create({ ...person, isActive: false });
  const ineligible = await nurses.create({ ...person, canWorkOnCall: false });
  const night = await shifts.create(assignment(first.id, '2030-12-31', 'N'));
  const morning = await shifts.create(assignment(second.id, '2031-01-01'));

  const cases = [
    [assignment(5000, '2031-01-01'), 'NURSE_NOT_FOUND', 404],
    [assignment(inactive.id, '2031-01-01'), 'NURSE_INACTIVE', 409],
    [assignment(ineligible.id, '2031-01-01', 'N'), 'SHIFT_NOT_ALLOWED', 409],
    [assignment(first.id, '2030-12-31'), 'DUPLICATE_ASSIGNMENT', 409],
    [assignment(first.id, '2031-01-01'), 'POST_CALL_REST_CONFLICT', 409],
    [assignment(second.id, '2030-12-31', 'N'), 'POST_CALL_REST_CONFLICT', 409],
    [assignment(first.id, '2031-02-29'), 'VALIDATION_ERROR', 400],
    [assignment(String(first.id), '2031-02-28'), 'VALIDATION_ERROR', 400],
  ];
  for (const [payload, code, status] of cases) {
    await assert.rejects(shifts.create(payload), { code, status });
    const edited = payload.nurseId === second.id ? night : morning;
    await assert.rejects(shifts.update(edited.id, payload), { code, status });
    assert.deepEqual(await open().shifts.get(edited.id), edited);
  }

  const leapDay = await shifts.create(assignment(first.id, '2032-02-29', 'N'));
  await assert.rejects(shifts.create(assignment(first.id, '2032-03-01')), { code: 'POST_CALL_REST_CONFLICT' });
  const moved = await shifts.update(leapDay.id, assignment(second.id, '2032-03-01'));
  assert.equal(moved.nurseId, second.id);
  assert.equal(moved.shiftDate, '2032-03-01');
});

test('handles denied storage, invalid stored data, write failure and cancellation safely', async () => {
  const { open, data, storage } = fixture();
  const denied = open({ getStorage() { throw new Error('private detail'); } });
  await assert.rejects(denied.nurses.list(), { code: 'DEMO_STORAGE_UNAVAILABLE' });
  const unreadable = open({ getStorage: () => ({ getItem() { throw new Error('private detail'); } }) });
  await assert.rejects(unreadable.shifts.list(), { code: 'DEMO_STORAGE_UNAVAILABLE' });
  const cancelled = AbortSignal.abort();
  await assert.rejects(open().nurses.list('all', cancelled), { name: 'AbortError' });
  assert.equal(data.size, 0);

  const created = await open().nurses.create(person);
  const before = data.get(demoStorageKey);
  const readOnly = open({
    getStorage: () => ({ ...storage, setItem() { throw new Error('private detail'); } }),
  });
  const payload = { ...person, firstName: 'Sentetik', isActive: false };
  await assert.rejects(readOnly.nurses.update(created.id, payload), { code: 'DEMO_STORAGE_WRITE_FAILED' });
  assert.equal(data.get(demoStorageKey), before);
  assert.deepEqual(await open().nurses.get(created.id), created);

  const orphaned = JSON.parse(before);
  orphaned.shifts[0].nurseId = 5000;
  for (const raw of ['{', 'null', '{"version":1,"nurses":[null]}', JSON.stringify(orphaned)]) {
    data.set(demoStorageKey, raw);
    await assert.rejects(open().nurses.list(), { code: 'DEMO_DATA_INVALID' });
    await assert.rejects(open().nurses.create(person), { code: 'DEMO_DATA_INVALID' });
    assert.equal(data.get(demoStorageKey), raw);
  }
});
