/** @vitest-environment jsdom */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

const t = translations.it;
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t, language: 'it' }) }));

import { ReviewPublicationDialog } from '@/components/editor/ReviewPublicationDialog';

const noop = () => undefined;
const props = {
  open: true, onOpenChange: noop, biographyMode: 'freeflow' as const, completedSections: [], contentFreeflow: '<p>Testo</p>',
  onOpenFinalReview: noop, onSubmitForReview: noop, onPrepareFreeflowFinal: noop, onStartPdfDraft: noop,
  onOpenExport: noop, onApproveFinalPdf: noop, onBackToWriting: vi.fn(),
};
afterEach(cleanup);

describe('Revisione e pubblicazione', () => {
  it.each([false, true])('dalla bozza PDF si torna sempre alla scrittura (scrittura non coperta: %s)', (textOnlyPublication) => {
    props.onBackToWriting.mockClear();
    render(<ReviewPublicationDialog {...props} biographyStatus="pdf_draft" textOnlyPublication={textOnlyPublication} />);
    fireEvent.click(screen.getByText(t.editor.reviewPublication.backToWriting));
    expect(props.onBackToWriting).toHaveBeenCalledTimes(1);
  });

  it.each(['draft', 'final_version', 'pdf_draft'] as const)('in pausa (%s): la spiegazione al posto dei passaggi', (status) => {
    render(<ReviewPublicationDialog {...props} biographyStatus={status} frozenNotice={t.completion.pausedNotice} />);
    expect(screen.getByText(t.completion.pausedNotice)).toBeTruthy();
    expect(document.querySelector('ol')).toBeNull();
  });
});
