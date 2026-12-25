// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { translations, type Language } from '@/lib/i18n/translations';
import type { Biography } from '@/lib/biographies';

const lang = vi.hoisted(() => ({ current: 'it' as string }));
vi.mock('@/lib/i18n/i18n-context', () => ({
  useTranslation: () => ({ t: translations[lang.current as Language], language: lang.current }),
}));

import { DeleteBiographyDialog } from '@/components/dashboard/delete-biography-dialog';
import { DeleteAccountDialog } from '@/components/settings/delete-account-dialog';

const LANGUAGES: Language[] = ['en', 'it', 'fr', 'de'];
const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement;
const type = (value: string) => fireEvent.change(screen.getByRole('textbox'), { target: { value } });

afterEach(cleanup);

describe.each(LANGUAGES)('conferma di eliminazione in %s', (code) => {
  const d = translations[code].deleteDialog;

  it('la parola attesa è quella mostrata', () => {
    expect(d.bioInputPlaceholder).toContain(d.bioConfirmWord);
    expect(d.accountInputPlaceholder).toContain(d.accountConfirmWord);
  });

  it('biografia: si sblocca con casella e parola, e resta aperta', () => {
    lang.current = code;
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <DeleteBiographyDialog
        biography={{ id: 'b1', title: 'Prova' } as Biography}
        isDeleting={false}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );
    fireEvent.click(button(d.buttonContinue));
    type(d.bioConfirmWord);
    expect(button(d.buttonDeleteBio).disabled).toBe(true);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(button(d.buttonDeleteBio).disabled).toBe(false);
    type('ALTRO');
    expect(button(d.buttonDeleteBio).disabled).toBe(true);
    // Come la scrive un telefono: iniziale maiuscola e spazio finale.
    type(`${d.bioConfirmWord[0]}${d.bioConfirmWord.slice(1).toLowerCase()} `);
    fireEvent.click(button(d.buttonDeleteBio));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('account: si sblocca con la frase mostrata', () => {
    lang.current = code;
    const onConfirm = vi.fn();
    render(<DeleteAccountDialog biographyCount={1} isDeleting={false} onConfirm={onConfirm} />);
    fireEvent.click(button(d.deleteAccountLink));
    fireEvent.click(button(d.buttonContinue));
    fireEvent.click(screen.getByRole('checkbox'));
    type(d.bioConfirmWord);
    expect(button(d.buttonDeleteAccount).disabled).toBe(true);
    type(d.accountConfirmWord);
    fireEvent.click(button(d.buttonDeleteAccount));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
