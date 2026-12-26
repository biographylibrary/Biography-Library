import { redirect } from 'next/navigation';

/** Vecchio indirizzo, tenuto per i collegamenti già in giro: Echo vive nell'editor. */
export default function EchoLegacyRedirectPage() {
  redirect('/dashboard');
}
