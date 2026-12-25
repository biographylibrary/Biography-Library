/**
 * Nome dei file che si scaricano: tiene accenti e scritture diverse dalla nostra («Größe & città» →
 * «größe-città»), toglie solo ciò che i sistemi non accettano o confondono.
 */
export function exportFileBase(title: string | null | undefined): string {
  const base = (title ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+/, '');
  const short = [...base].slice(0, 80).join('').replace(/-+$/, '');
  return short || 'biography';
}
