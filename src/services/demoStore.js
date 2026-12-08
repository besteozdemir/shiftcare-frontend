import { istanbulDate } from '../utils/shiftCalendar.js';
import { demoError, maxId, nursePayload, shiftPayload, validId } from './demoValidation.js';

export const demoStorageKey = 'shiftcare.demo.v1';
const version = 1;
export const dayInMs = 86_400_000;

function seed(date) {
  const timestamp = date.toISOString();
  const today = Date.parse(istanbulDate(date));
  const nurses = [
    [2, true, true, true, true],
    [4, true, true, false, true],
    [6, true, false, true, true],
    [8, true, false, false, true],
    [10, true, true, true, true],
    [12, true, true, false, false],
  ].map(([yearsOfService, canWorkRegular, canWorkExtended, canWorkOnCall, isActive], index) => ({
    id: index + 1, firstName: 'Demo', lastName: `Personel ${index + 1}`, yearsOfService,
    canWorkRegular, canWorkExtended, canWorkOnCall, isActive, createdAt: timestamp, updatedAt: timestamp,
  }));
  const shifts = [
    [4, 'M', -1], [1, 'N', 0], [2, 'U', 0], [3, 'M', 0], [5, 'M', 1], [3, 'N', 2],
  ].map(([nurseId, shiftTypeCode, offset], index) => ({
    id: index + 1, nurseId, shiftTypeCode,
    shiftDate: new Date(today + offset * dayInMs).toISOString().slice(0, 10),
    createdAt: timestamp, updatedAt: timestamp,
  }));
  return { version, nextNurseId: nurses.length + 1, nextShiftId: shifts.length + 1, nurses, shifts };
}

function recordIds(records, nextId, validate) {
  if (!Array.isArray(records) || !Number.isInteger(nextId) || nextId < 1 || nextId > maxId + 1) {
    throw new Error('Invalid records or next ID');
  }
  const ids = new Set();
  for (const { id, createdAt, updatedAt, ...fields } of records) {
    if (!validId(id) || id >= nextId || ids.has(id)
      || ![createdAt, updatedAt].every((value) => typeof value === 'string' && Number.isFinite(Date.parse(value)))) {
      throw new Error('Invalid record metadata');
    }
    validate(fields);
    ids.add(id);
  }
  return ids;
}

function decode(raw) {
  try {
    const data = JSON.parse(raw);
    if (data.version !== version) throw new Error('Invalid data version');
    const nurseIds = recordIds(data.nurses, data.nextNurseId, (fields) => nursePayload(fields, true));
    recordIds(data.shifts, data.nextShiftId, shiftPayload);
    const scheduled = new Set();
    for (const { nurseId, shiftDate } of data.shifts) {
      const key = `${nurseId}/${shiftDate}`;
      if (!nurseIds.has(nurseId) || scheduled.has(key)) throw new Error('Invalid shift reference');
      scheduled.add(key);
    }
    return data;
  } catch {
    throw demoError('DEMO_DATA_INVALID', 'Bu tarayıcıdaki demo verileri okunamadı. Mevcut veriler korundu.');
  }
}

export function createDemoStore({ getStorage, now, locks }) {
  function save(storage, state) {
    try {
      storage.setItem(demoStorageKey, JSON.stringify(state));
    } catch {
      throw demoError('DEMO_STORAGE_WRITE_FAILED', 'Demo verileri kaydedilemedi. Tarayıcı depolama ayarlarını ve boş alanı kontrol edin.');
    }
  }

  return async function access(operation, { write = false, signal } = {}) {
    function run() {
      signal?.throwIfAborted();
      let storage;
      let raw;
      try {
        storage = getStorage();
        raw = storage.getItem(demoStorageKey);
      } catch {
        throw demoError('DEMO_STORAGE_UNAVAILABLE', 'Tarayıcı depolamasına erişilemedi. Site verilerine izin verip tekrar deneyin.');
      }

      const state = raw === null ? seed(now()) : decode(raw);
      const result = operation(state);
      if (write || raw === null) save(storage, state);
      return result;
    }

    // Re-read inside the lock so tabs use the latest IDs and assignment rules.
    return locks ? locks.request(demoStorageKey, signal ? { signal } : {}, run) : run();
  };
}
