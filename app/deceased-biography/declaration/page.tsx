import { redirect } from 'next/navigation';

/** Vecchio indirizzo, tenuto per i collegamenti già in giro: ora c'è la guida. */
export default function DeceasedDeclarationRedirectPage() {
  redirect('/onboarding');
}
