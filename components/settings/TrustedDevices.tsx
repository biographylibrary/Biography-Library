'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/i18n-context';
import {
  forgetThisDevice,
  isTrustedDevice,
  listTrustedDevices,
  rememberThisDevice,
  revokeTrustedDevices,
  type TrustedDevice,
} from '@/lib/trusted-device';

/** Accesso lungo su questo dispositivo, elenco degli altri e uscita da tutti. */
export function TrustedDevices() {
  const { session, signOut } = useAuth();
  const { t, language } = useTranslation();
  const accessToken = session?.access_token;
  const [enabled, setEnabled] = useState(false);
  const [devices, setDevices] = useState<TrustedDevice[]>([]);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setEnabled(isTrustedDevice());
    if (!accessToken) return;
    const found = await listTrustedDevices(accessToken);
    if (found) setDevices(found);
  }, [accessToken]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const run = async (action: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  };

  const toggle = (next: boolean) =>
    run(async () => {
      if (!accessToken) return;
      const outcome = next
        ? await rememberThisDevice(accessToken)
        : (await forgetThisDevice())
          ? 'ok'
          : 'failed';
      if (outcome !== 'ok') {
        toast.error(
          outcome === 'staff_not_allowed' ? t.trustedDevices.staffNotAllowed : t.trustedDevices.failed
        );
      }
      await refresh();
    });

  const disconnect = (id: string) =>
    run(async () => {
      if (!accessToken) return;
      const ok = await revokeTrustedDevices(accessToken, { scope: 'one', id });
      if (ok) toast.success(t.trustedDevices.disconnected);
      else toast.error(t.trustedDevices.failed);
      await refresh();
    });

  const signOutEverywhere = () =>
    run(async () => {
      // Prima i gettoni: se fallisce, un telefono perso potrebbe rientrare.
      if (!accessToken || !(await revokeTrustedDevices(accessToken, { scope: 'all' }))) {
        toast.error(t.trustedDevices.failed);
        return;
      }
      await signOut({ redirectToLogin: true, everywhere: true });
    });

  const others = devices.filter((d) => !d.current);

  return (
    <div className="rounded-xl border border-border bg-card divide-y divide-border">
      <div className="flex items-center justify-between gap-4 px-4 py-3.5">
        <div className="min-w-0">
          <p className="text-sm text-foreground leading-tight">{t.trustedDevices.stay}</p>
          <p className="text-xs text-muted-foreground mt-1">{t.trustedDevices.stayDescription}</p>
          <p className="text-xs text-muted-foreground mt-1">{t.trustedDevices.iphoneHint}</p>
        </div>
        <Switch
          aria-label={t.trustedDevices.stay}
          checked={enabled}
          disabled={busy || !accessToken}
          onCheckedChange={(checked) => void toggle(checked)}
        />
      </div>

      {others.map((device) => (
        <div key={device.id} className="flex items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="text-sm text-foreground leading-tight">
              {device.label || t.trustedDevices.unknown}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t.trustedDevices.lastUsed.replace(
                '{date}',
                new Date(device.lastUsedAt).toLocaleDateString(language, { dateStyle: 'long' })
              )}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => void disconnect(device.id)}
          >
            {t.trustedDevices.disconnect}
          </Button>
        </div>
      ))}

      <div className="px-4 py-3.5 space-y-2">
        <Button
          type="button"
          variant="outline"
          disabled={busy || !accessToken}
          onClick={() => void signOutEverywhere()}
        >
          {t.trustedDevices.signOutEverywhere}
        </Button>
        <p className="text-xs text-muted-foreground">
          {t.trustedDevices.signOutEverywhereDescription}
        </p>
      </div>
    </div>
  );
}
