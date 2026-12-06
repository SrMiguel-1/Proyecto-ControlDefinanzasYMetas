const BLOCKED_WORDS = [
  'gonorrea', 'malparido', 'hijueputa', 'puta', 'puto', 'marica',
  'pirobo', 'guevon', 'huevon', 'cabron', 'pendejo', 'idiota',
  'estupido', 'mierda', 'verga', 'culo', 'fuck', 'shit', 'bitch'
];

export function containsProfanity(text) {
  const normalized = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');

  return BLOCKED_WORDS.some((word) => normalized.includes(word));
}