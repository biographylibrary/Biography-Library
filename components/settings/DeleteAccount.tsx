'use client';

import { useEffect, useState } from 'react';
import { UserX } from 'lucide-react';
import { toast } from 'sonner';
import { DeleteAccountDialog } from '@/components/settings/delete-account-dialog';
import { useAuth } from '@/lib/auth-context';
import { deleteAccount } from '@/lib/biographies';
import { getUserBiographyCount } from '@/lib/biography-limits';
import { deleteAllRecordings } from '@/lib/echo/recording-store';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { clearStoryDraft } from '@/lib/story/draft';
import { supabase } from '@/lib/supabase';

/** Eliminazione dell'account, nelle Impostazioni e per chi è ancora in lista d'attesa. */
export function DeleteAccount() {
  const { user, signOut } = useAuth();
  const { t } = useTranslation();
  const [biographyCount, setBiographyCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    void getUserBiographyCount(userId).then(setBiographyCount);
  }, [userId]);

  if (!userId) return null;

  const handleDelete = async () => {
    setIsDeleting(true);
    // Una per una: sullo stesso dispositivo può avere un racconto in sospeso anche un'altra persona.
    const { data: own } = await supabase.from('biographies').select('id').eq('user_id', userId);
    const { error } = await deleteAccount();
    if (error) {
      toast.error(t.toast.error);
      setIsDeleting(false);
      return;
    }
    // Anche ciò che è rimasto su questo dispositivo: registrazioni e racconti non ancora salvati.
    own?.forEach(({ id }) => clearStoryDraft(id));
    await deleteAllRecordings(userId).catch(() => {});
    await signOut({ redirectToLogin: true });
  };

  return (
    <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3.5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <UserX className="h-4 w-4 text-destructive shrink-0" />
        <div>
          <p className="text-sm text-foreground leading-tight">{t.deleteDialog.deleteAccountLink}</p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{t.deleteDialog.accountModal1Message}</p>
        </div>
      </div>
      <div className="shrink-0">
        <DeleteAccountDialog biographyCount={biographyCount} isDeleting={isDeleting} onConfirm={() => void handleDelete()} />
      </div>
    </div>
  );
}
