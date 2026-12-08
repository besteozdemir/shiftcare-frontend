export function searchNurses(nurses, query) {
  const normalize = (text) => text.toLocaleLowerCase('tr').normalize('NFC');
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return nurses;

  return nurses.filter(({ firstName, lastName }) => {
    const fullName = normalize(`${firstName} ${lastName}`);
    return terms.every((term) => fullName.includes(term));
  });
}
