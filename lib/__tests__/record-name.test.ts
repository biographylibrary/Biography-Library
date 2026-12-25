import { describe, expect, it } from 'vitest';
import { recordName } from '@/lib/record-schema';
import { buildEditorSavePayload } from '@/lib/editor/write-payloads';
import { buildBiographyInsertPayload } from '@/lib/server/biography-create-payload';

const auto = { biography_type: 'autobiography', title: 'La mia storia', author_name: 'Elena Rossi', subject_name: null, name_as_written: null };
const memorial = { biography_type: 'memorial', title: 'Nonno Gino', author_name: 'Maria Bianchi', subject_name: 'Gino Bianchi', name_as_written: null };

describe('nome nella scheda d’archivio', () => {
  it('autobiografia: chi la firma, non il titolo del libro', () => {
    expect(recordName(auto)).toBe('Elena Rossi');
  });
  it('memorial: la persona ricordata, mai chi scrive', () => {
    expect(recordName(memorial)).toBe('Gino Bianchi');
    expect(recordName({ ...memorial, subject_name: null })).toBe('Nonno Gino');
  });
  it('il nome scritto dall’autore vince; senza nessun nome resta il titolo', () => {
    expect(recordName({ ...auto, name_as_written: 'Rossi Elena' })).toBe('Rossi Elena');
    expect(recordName({ ...auto, author_name: ' ' })).toBe('La mia storia');
  });
  it('né la creazione né il salvataggio dell’editor scrivono il nome', () => {
    const created = buildBiographyInsertPayload('u', { title: 'La mia storia', authorName: 'Elena Rossi', contentLanguage: 'it' }, '2026-12-25T00:00:00Z');
    expect(created.ok && 'name_as_written' in created.payload).toBe(false);
    const saved = buildEditorSavePayload({
      fields: { title: 'La mia storia', author_name: 'Elena Rossi', content_freeflow: 'x' },
      isMemorial: false,
      visibility: 'private',
      biographyMode: 'freeflow',
    });
    expect('name_as_written' in saved).toBe(false);
  });
});
