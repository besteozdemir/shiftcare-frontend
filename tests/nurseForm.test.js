import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptyNurseForm, prepareNursePayload } from '../src/utils/nurseForm.js';
import { searchNurses } from '../src/utils/nurseSearch.js';

const form = { ...emptyNurseForm, firstName: ' Örnek ', lastName: ' Çalışan ', yearsOfService: '0' };

test('create trims names and leaves activation to the API', () => {
  const { errors, payload } = prepareNursePayload(form, false);
  assert.deepEqual(errors, {});
  assert.deepEqual(payload, {
    firstName: 'Örnek', lastName: 'Çalışan', yearsOfService: 0,
    canWorkRegular: false, canWorkExtended: false, canWorkOnCall: false,
  });
});

test('edit sends the full writable DTO, including the current active flag', () => {
  const { errors, payload } = prepareNursePayload({ ...form, id: 1, createdAt: 'sample', isActive: false, canWorkOnCall: true }, true);
  assert.deepEqual(errors, {});
  assert.equal(payload.isActive, false);
  assert.equal(payload.canWorkOnCall, true);
  assert.equal(Object.hasOwn(payload, 'id'), false);
  assert.equal(Object.hasOwn(payload, 'createdAt'), false);
});

test('rejects blank, negative, fractional and out-of-range years', () => {
  for (const yearsOfService of ['', '  ', '-1', '1.5', '2147483648', '1e2']) {
    assert.ok(prepareNursePayload({ ...form, yearsOfService }, false).errors.yearsOfService);
  }
  assert.deepEqual(prepareNursePayload({ ...form, yearsOfService: '2147483647' }, false).errors, {});
});

test('checks names after trimming and counts Unicode characters', () => {
  const invalid = prepareNursePayload({ ...form, firstName: '   ', lastName: 'a'.repeat(101) }, false);
  assert.deepEqual(Object.keys(invalid.errors), ['firstName', 'lastName']);
  assert.deepEqual(prepareNursePayload({ ...form, lastName: 'ş'.repeat(100) }, false).errors, {});
});

test('search matches words in either name and respects Turkish casing', () => {
  const nurses = [ { firstName: 'İnce', lastName: 'ÖRNEK' }, { firstName: 'Işık', lastName: 'Deneme' } ];
  assert.deepEqual(searchNurses(nurses, ' örnek İNCE '), [nurses[0]]);
  assert.deepEqual(searchNurses(nurses, 'ışık'), [nurses[1]]);
  assert.deepEqual(searchNurses(nurses, 'bulunmayan'), []);
  assert.deepEqual(searchNurses(nurses, ' '), nurses);
});
