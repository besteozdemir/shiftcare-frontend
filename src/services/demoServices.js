import { canWorkShift } from '../utils/shiftPresentation.js';
import { createDemoStore, dayInMs } from './demoStore.js';
import { demoError, nursePayload, parseId, shiftPayload, shiftTypes, validId, validateNurseStatus } from './demoValidation.js';

const messages = {
  NURSE_NOT_FOUND: 'Hemşire bulunamadı.',
  SHIFT_NOT_FOUND: 'Vardiya ataması bulunamadı.',
  NURSE_INACTIVE: 'Pasif hemşireye vardiya atanamaz.',
  SHIFT_NOT_ALLOWED: 'Bu hemşire seçilen vardiya türünde çalışamaz.',
  DUPLICATE_ASSIGNMENT: 'Hemşirenin bu tarihte zaten bir vardiya ataması var.',
  POST_CALL_REST_CONFLICT: 'Atama nöbet sonrası dinlenme kuralıyla çakışıyor.',
};

function findRecord(records, id, missingCode) {
  const record = records.find((item) => item.id === id);
  if (!record) throw demoError(missingCode, messages[missingCode], 404);
  return record;
}

function shiftDto(state, shift, nurse = findRecord(state.nurses, shift.nurseId, 'NURSE_NOT_FOUND')) {
  const { id, firstName, lastName, isActive } = nurse;
  return { ...shift, nurse: { id, firstName, lastName, isActive }, shiftType: { ...shiftTypes[shift.shiftTypeCode] } };
}

function validateAssignment(state, assignment, excludedId) {
  const { nurseId, shiftDate, shiftTypeCode } = assignment;
  const nurse = findRecord(state.nurses, nurseId, 'NURSE_NOT_FOUND');
  if (!nurse.isActive) throw demoError('NURSE_INACTIVE', messages.NURSE_INACTIVE, 409);
  if (!canWorkShift(nurse, shiftTypeCode)) throw demoError('SHIFT_NOT_ALLOWED', messages.SHIFT_NOT_ALLOWED, 409);

  const others = state.shifts.filter((shift) => shift.nurseId === nurseId && shift.id !== excludedId);
  if (others.some((shift) => shift.shiftDate === shiftDate)) {
    throw demoError('DUPLICATE_ASSIGNMENT', messages.DUPLICATE_ASSIGNMENT, 409);
  }
  const day = Date.parse(shiftDate);
  // Date-only strings are compared on the UTC calendar. The stored civil date is untouched.
  if (others.some((shift) => {
    const offset = Date.parse(shift.shiftDate) - day;
    return (offset === -dayInMs && shift.shiftTypeCode === 'N') || (offset === dayInMs && shiftTypeCode === 'N');
  })) {
    throw demoError('POST_CALL_REST_CONFLICT', messages.POST_CALL_REST_CONFLICT, 409);
  }
  return nurse;
}

function allocateId(state, counter) {
  const id = state[counter];
  if (!validId(id)) throw demoError('DEMO_ID_LIMIT', 'Demo kayıt sınırına ulaşıldı.');
  state[counter] += 1;
  return id;
}

export function createDemoServices({
  getStorage = () => globalThis.localStorage,
  now = () => new Date(),
  locks = globalThis.navigator?.locks,
} = {}) {
  const access = createDemoStore({ getStorage, now, locks });
  const timestamp = () => now().toISOString();
  const write = { write: true };

  return {
    nurses: {
      async list(status = 'all', signal) {
        validateNurseStatus(status);
        return access(({ nurses }) => nurses.filter((nurse) => status === 'all' || nurse.isActive === (status === 'active'))
          .sort((left, right) => left.id - right.id), { signal });
      },
      async get(id, signal) {
        const key = parseId(id);
        return access(({ nurses }) => findRecord(nurses, key, 'NURSE_NOT_FOUND'), { signal });
      },
      async create(body) {
        const payload = nursePayload(body);
        return access((state) => {
          const createdAt = timestamp();
          const nurse = { ...payload, id: allocateId(state, 'nextNurseId'), createdAt, updatedAt: createdAt };
          state.nurses.push(nurse);
          return nurse;
        }, write);
      },
      async update(id, body) {
        const key = parseId(id);
        const payload = nursePayload(body, true);
        return access(({ nurses }) => {
          const nurse = findRecord(nurses, key, 'NURSE_NOT_FOUND');
          return Object.assign(nurse, payload, { updatedAt: timestamp() });
        }, write);
      },
      async remove(id) {
        const key = parseId(id);
        return access((state) => {
          const nurse = findRecord(state.nurses, key, 'NURSE_NOT_FOUND');
          if (state.shifts.some(({ nurseId }) => nurseId === key)) {
            if (nurse.isActive) Object.assign(nurse, { isActive: false, updatedAt: timestamp() });
            return 'deactivated';
          }
          state.nurses = state.nurses.filter((item) => item.id !== key);
          return 'deleted';
        }, write);
      },
    },
    shifts: {
      async list(signal) {
        return access((state) => state.shifts.sort((left, right) =>
          left.shiftDate.localeCompare(right.shiftDate) || left.id - right.id)
          .map((shift) => shiftDto(state, shift)), { signal });
      },
      async listTypes(signal) {
        signal?.throwIfAborted();
        return Object.values(shiftTypes).map((type) => ({ ...type }));
      },
      async get(id, signal) {
        const key = parseId(id);
        return access((state) => shiftDto(state, findRecord(state.shifts, key, 'SHIFT_NOT_FOUND')), { signal });
      },
      async create(body) {
        const payload = shiftPayload(body);
        return access((state) => {
          const nurse = validateAssignment(state, payload);
          const createdAt = timestamp();
          const shift = { ...payload, id: allocateId(state, 'nextShiftId'), createdAt, updatedAt: createdAt };
          state.shifts.push(shift);
          return shiftDto(state, shift, nurse);
        }, write);
      },
      async update(id, body) {
        const key = parseId(id);
        const payload = shiftPayload(body);
        return access((state) => {
          const shift = findRecord(state.shifts, key, 'SHIFT_NOT_FOUND');
          const nurse = validateAssignment(state, payload, key);
          Object.assign(shift, payload, { updatedAt: timestamp() });
          return shiftDto(state, shift, nurse);
        }, write);
      },
      async remove(id) {
        const key = parseId(id);
        await access((state) => {
          findRecord(state.shifts, key, 'SHIFT_NOT_FOUND');
          state.shifts = state.shifts.filter((shift) => shift.id !== key);
        }, write);
      },
    },
  };
}

export const demoServices = createDemoServices();
