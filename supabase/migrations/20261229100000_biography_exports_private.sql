/*
  # Il contenitore dei file definitivi diventa privato

  DA APPLICARE DOPO LA PUBBLICAZIONE DELL'APP che serve i file da
  /api/biography/{id}/files/{tipo}. Prima, l'app vecchia usa ancora gli indirizzi
  pubblici: copertine del catalogo e pulsanti PDF, testo e Word smetterebbero di funzionare.
  L'app nuova funziona sia prima sia dopo.

  Motivo: con il contenitore pubblico chi aveva salvato l'indirizzo di un PDF continuava
  ad aprirlo anche quando la biografia tornava privata, veniva riaperta o sospesa.

  Le colonne final_pdf_url, export_txt_url, export_docx_url e listing_cover_url non si
  toccano: ora dicono solo che il file esiste. Scrive e legge solo il server.

  Per tornare indietro: UPDATE storage.buckets SET public = true WHERE id = 'biography-exports';
*/

UPDATE storage.buckets SET public = false WHERE id = 'biography-exports';
