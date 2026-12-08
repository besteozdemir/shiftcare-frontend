import { availabilityFields } from '../utils/nurseForm.js';
import { validShiftDate } from '../utils/shiftCalendar.js';

export const maxId = 2147483647;
export const shiftTypes = {
  M: { code: 'M', name: 'Normal mesai', startTime: '08:00', endTime: '17:00', durationHours: 9, endsNextDay: false },
  U: { code: 'U', name: 'Uzun mesai', startTime: '08:00', endTime: '21:00', durationHours: 13, endsNextDay: false },
  N: { code: 'N', name: '24 saat nöbet', startTime: '08:00', endTime: '08:00', durationHours: 24, endsNextDay: true },
};

export function demoError(code, message, status, details) {
  return Object.assign(new Error(message), { code, status, details });
}

function invalid(details) {
  return demoError('VALIDATION_ERROR', 'İstek doğrulanamadı.', 400, details);
}

export function validId(value) {
  return Number.isInteger(value) && value >= 1 && value <= maxId;
}

export function parseId(id) {
  const value = typeof id === 'string' && /^\d+$/.test(id) ? Number(id) : id;
  if (!validId(value)) throw invalid([{ field: 'id', message: 'ID pozitif bir tamsayı olmalıdır.' }]);
  return value;
}

export function validateNurseStatus(status) {
  if (!['active', 'inactive', 'all'].includes(status)) {
    throw invalid([{ field: 'status', message: 'Aktiflik filtresi active, inactive veya all olmalıdır.' }]);
  }
}

function checkFields(body, fields) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw invalid([{ field: 'body', message: 'JSON gövdesi bir nesne olmalıdır.' }]);
  }
  return Object.keys(body).some((field) => !fields.includes(field))
    ? [{ field: 'body', message: 'JSON gövdesi tanımlanmamış veya salt okunur bir alan içeriyor.' }]
    : [];
}

const availability = availabilityFields.map(({ name }) => name);
const names = ['firstName', 'lastName'];
const nurseFields = [...names, 'yearsOfService', ...availability, 'isActive'];

export function nursePayload(body, updating = false) {
  const details = checkFields(body, nurseFields);
  const nurse = {};
  for (const field of names) {
    const value = typeof body[field] === 'string' ? body[field].trim() : '';
    if (!value || !value.isWellFormed() || value.includes('\0') || [...value].length > 100) {
      details.push({ field, message: '1 ile 100 karakter arasında geçerli bir metin olmalıdır.' });
    }
    nurse[field] = value;
  }

  const { yearsOfService } = body;
  if (!Number.isInteger(yearsOfService) || yearsOfService < 0 || yearsOfService > maxId) {
    details.push({ field: 'yearsOfService', message: 'Hizmet yılı 0 ile 2147483647 arasında bir tamsayı olmalıdır.' });
  }

  const booleans = updating || Object.hasOwn(body, 'isActive') ? [...availability, 'isActive'] : availability;
  for (const field of booleans) {
    if (typeof body[field] !== 'boolean') {
      details.push({ field, message: 'true veya false olmalıdır.' });
    }
    nurse[field] = body[field];
  }
  if (details.length) throw invalid(details);
  return { ...nurse, yearsOfService, isActive: nurse.isActive ?? true };
}

const shiftFields = ['nurseId', 'shiftTypeCode', 'shiftDate'];

export function shiftPayload(body) {
  const details = checkFields(body, shiftFields);
  const { nurseId, shiftTypeCode, shiftDate } = body;
  if (!validId(nurseId)) {
    details.push({ field: 'nurseId', message: 'Personel ID’si pozitif bir tamsayı olmalıdır.' });
  }
  if (typeof shiftTypeCode !== 'string' || !Object.hasOwn(shiftTypes, shiftTypeCode)) {
    details.push({ field: 'shiftTypeCode', message: 'Vardiya türü M, U veya N olmalıdır.' });
  }
  if (typeof shiftDate !== 'string' || !validShiftDate(shiftDate)) {
    details.push({ field: 'shiftDate', message: 'Vardiya tarihi YYYY-MM-DD biçiminde geçerli bir takvim günü olmalıdır.' });
  }
  if (details.length) throw invalid(details);
  return { nurseId, shiftTypeCode, shiftDate };
}
