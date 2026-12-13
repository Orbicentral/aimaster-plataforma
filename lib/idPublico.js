import { createHash } from 'node:crypto';

export function idPublico(id) {
  if (!id) return '';
  return createHash('sha256').update(String(id)).digest('hex').slice(0, 16);
}
