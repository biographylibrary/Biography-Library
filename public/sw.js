/*
 * L'app non usa più un service worker: copiava sul dispositivo pagine e risposte del server, cioè
 * anche testi e foto delle biografie, che restavano dopo l'uscita dall'account. Chi ne avesse uno
 * vecchio lo aggiorna con questo, che cancella le copie e si toglie da solo.
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.registration.unregister())
  );
});
