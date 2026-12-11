export function normalizeWhitespace(input) {
  if (typeof input !== 'string') return '';
  return input.trim().replace(/\s+/g, ' ');
}

export function countWords(input) {
  const normalized = normalizeWhitespace(input);
  if (!normalized) return 0;
  return normalized.split(' ').length;
}
