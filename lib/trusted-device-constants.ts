/** Durata dell'accesso lungo: 12 mesi, rinnovati a ogni uso. */
export const TRUSTED_DEVICE_MAX_AGE_SEC = 365 * 24 * 60 * 60;

/** Gettone segreto: HttpOnly, inviato solo alle rotte dei dispositivi. */
export const TRUSTED_DEVICE_COOKIE = 'bl_device';
export const TRUSTED_DEVICE_COOKIE_PATH = '/api/auth/device';

/** Segnale senza segreti, leggibile dall'app: «qui c'è un accesso lungo». */
export const TRUSTED_DEVICE_MARKER_COOKIE = 'bl_device_on';

export const MAX_TRUSTED_DEVICES = 10;
