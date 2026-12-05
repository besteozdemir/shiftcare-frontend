export const availabilityFields = [
  { name: 'canWorkRegular', label: 'Normal mesai', inputLabel: 'Normal mesai yapabilir' },
  { name: 'canWorkExtended', label: 'Uzun mesai', inputLabel: 'Uzun mesai yapabilir' },
  { name: 'canWorkOnCall', label: 'Nöbet', inputLabel: 'Nöbet tutabilir' },
];

export const emptyNurseForm = {
  firstName: '', lastName: '', yearsOfService: '',
  canWorkRegular: false, canWorkExtended: false, canWorkOnCall: false,
  isActive: true,
};

export function prepareNursePayload(values, editing) {
  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();
  const years = String(values.yearsOfService).trim();
  const yearsOfService = Number(years);
  const errors = {};

  for (const [field, label, value] of [['firstName', 'Ad', firstName], ['lastName', 'Soyad', lastName]]) {
    if (!value || [...value].length > 100 || value.includes('\0') || !value.isWellFormed()) {
      errors[field] = `${label} 1 ile 100 karakter arasında olmalıdır.`;
    }
  }
  if (!/^\d+$/.test(years) || !Number.isInteger(yearsOfService) || yearsOfService > 2147483647) {
    errors.yearsOfService = 'Hizmet yılı 0 ile 2147483647 arasında bir tam sayı olmalıdır.';
  }

  return {
    errors,
    payload: {
      firstName, lastName, yearsOfService,
      canWorkRegular: values.canWorkRegular,
      canWorkExtended: values.canWorkExtended,
      canWorkOnCall: values.canWorkOnCall,
      ...(editing ? { isActive: values.isActive } : {}),
    },
  };
}
