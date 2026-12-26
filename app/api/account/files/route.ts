export const dynamic = 'force-dynamic';

/**
 * Solo per le schede aperte prima di DELETE /api/account: chiamano questa rotta e poi la funzione
 * `delete_user_account` del database. Qui si elimina già tutto, righe per prime; quella funzione non
 * trova più nulla e risponde che è riuscita. Da togliere quando nessuno ha più la versione vecchia.
 */
export { DELETE } from '@/app/api/account/route';
