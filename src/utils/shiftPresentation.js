const eligibility = { M: 'canWorkRegular', U: 'canWorkExtended', N: 'canWorkOnCall' };

export const shiftColors = {
  M: 'border-sky-200 bg-sky-100 text-sky-900',
  U: 'border-amber-200 bg-amber-100 text-amber-900',
  N: 'border-violet-200 bg-violet-100 text-violet-900',
};

export function canWorkShift(nurse, code) {
  return nurse?.[eligibility[code]] === true;
}

export function shiftHours(type) {
  return `${type.startTime} – ${type.endsNextDay ? 'ertesi gün ' : ''}${type.endTime}`;
}

const messages = {
  NURSE_INACTIVE: 'Seçilen personel pasif. Atama için aktif bir personel seçin.',
  SHIFT_NOT_ALLOWED: 'Seçilen personel bu vardiya türüne uygun değil. Personeli veya vardiya türünü değiştirin.',
  DUPLICATE_ASSIGNMENT: 'Bu personele aynı gün için zaten bir vardiya atanmış.',
  POST_CALL_REST_CONFLICT: '24 saatlik nöbetin ertesi günü dinlenme günüdür. Vardiya tarihini veya türünü değiştirin.',
  SHIFT_NOT_FOUND: 'Vardiya ataması bulunamadı. Güncel listeyi kontrol edin.',
  NURSE_NOT_FOUND: 'Personel bulunamadı. Güncel personel listesini kontrol edin.',
  CONCURRENT_MODIFICATION: 'Atama başka bir işlemde değiştirildi. Güncel kaydı kontrol edip tekrar deneyin.',
  NETWORK_ERROR: 'Sunucuya ulaşılamadı. Bağlantıyı kontrol edin.',
};

export function shiftErrorMessage(error, writing = false) {
  if (writing && error.code === 'NETWORK_ERROR') {
    return 'Bağlantı koptu. Tekrar göndermeden önce işlemin gerçekleşip gerçekleşmediğini listeden kontrol edin.';
  }
  return messages[error.code] ?? error.message;
}
