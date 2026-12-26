/** Progetto Supabase di produzione (Zurigo). */
const PRODUCTION_REF = 'frycyhvhuifznxzamenn';

/** Ferma gli script che inventano dati se `.env.local` punta alla produzione. */
export function stopOnProduction(url) {
  if (!url?.includes(PRODUCTION_REF) || process.argv.includes('--produzione')) return;
  console.error(
    'Fermo: .env.local punta al database di produzione e questo script vi scrive dati di prova.\n' +
      'Se è proprio quello che vuoi, rilancialo con --produzione.'
  );
  process.exit(1);
}
