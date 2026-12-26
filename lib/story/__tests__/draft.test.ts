/** @vitest-environment jsdom */
import { beforeEach, expect, it } from 'vitest';
import { clearStoryDraft, readStoryDraft, writeStoryDraft } from '@/lib/story/draft';

const draft = { id: 'd', question_key: null, question: '', body: 'parole' };

beforeEach(() => {
  localStorage.clear();
  writeStoryDraft('u1', 'b1', draft);
  writeStoryDraft('u1', 'b2', draft);
  writeStoryDraft('u2', 'b3', draft);
  localStorage.setItem('altro_b1', 'resta');
});

it('toglie la bozza di quella biografia e nient’altro', () => {
  clearStoryDraft('b1');
  expect(readStoryDraft('u1', 'b1')).toBeNull();
  expect(readStoryDraft('u1', 'b2')).toMatchObject(draft);
  expect(readStoryDraft('u2', 'b3')).toMatchObject(draft);
  expect(localStorage.getItem('altro_b1')).toBe('resta');
});
