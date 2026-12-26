'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { Users, Search, ChevronLeft, ChevronRight, Ban, RotateCcw, Trash2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { countLabel } from '@/lib/i18n/count-label';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { GRANT_ACCESS_BATCH_SIZE, chunkIds } from '@/lib/waitlist';

type UserRole = 'user' | 'reviewer' | 'admin' | 'super_admin';

type AccountStatus = 'active' | 'suspended' | 'waitlist';

interface UserRow {
  id: string;
  full_name: string | null;
  email: string | null;
  role: UserRole;
  account_status: AccountStatus;
  supporter_since: string | null;
  created_at: string;
  biography_count: number;
}

interface PendingChange {
  userId: string;
  name: string;
  oldRole: UserRole;
  newRole: UserRole;
}

type PendingAccountAction = 'suspend' | 'reinstate' | 'delete';

const PAGE_SIZE = 20;

const REVIEW_LANG_CODES = ['en', 'it', 'fr', 'de'] as const;

const ROLE_ORDER: UserRole[] = ['user', 'reviewer', 'admin', 'super_admin'];

function getRoleBadge(role: UserRole, label: string) {
  const base = 'text-xs px-2 py-0.5 rounded-full';
  switch (role) {
    case 'super_admin':
      return <span className={`${base} tone-danger`}>{label}</span>;
    case 'admin':
      return <span className={`${base} tone-warning`}>{label}</span>;
    case 'reviewer':
      return <span className={`${base} tone-info`}>{label}</span>;
    default:
      return <span className={`${base} border border-border bg-brand-beigeBg text-brand-ink dark:bg-brand-ink/30 dark:text-brand-beigeLight`}>{label}</span>;
  }
}

function getAvatarColor(_name: string) {
  return 'bg-[#121212] dark:bg-[#FDFBF7]';
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function AdminUsersPage() {
  const { user, role, loading } = useAuth();
  const { t, language } = useTranslation();

  const [users, setUsers] = useState<UserRow[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AccountStatus>('all');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [oldestCount, setOldestCount] = useState('100');
  const [grantConfirm, setGrantConfirm] = useState(false);
  const [granting, setGranting] = useState(false);
  const [page, setPage] = useState(1);
  const [pendingChanges, setPendingChanges] = useState<Record<string, UserRole>>({});
  const [confirmChange, setConfirmChange] = useState<PendingChange | null>(null);
  const [confirmAccount, setConfirmAccount] = useState<{
    action: PendingAccountAction;
    user: UserRow;
  } | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [accountActionLoading, setAccountActionLoading] = useState<string | null>(null);
  const [reviewerLangs, setReviewerLangs] = useState<Record<string, string[]>>({});
  const [savingReviewerLangs, setSavingReviewerLangs] = useState<string | null>(null);

  const isStaffAdmin = role === 'admin' || role === 'super_admin';
  const canEditRoles = role === 'super_admin';

  function canManageTargetRow(u: UserRow): boolean {
    if (!user || u.id === user.id) return false;
    if (role === 'super_admin') return true;
    if (role === 'admin') return u.role === 'user' || u.role === 'reviewer';
    return false;
  }

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    setLoadError(null);
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, name, email, role, account_status, supporter_since, created_at')
        .order('created_at', { ascending: false });
      if (profilesError) throw profilesError;

      const { data: bioCounts, error: bioError } = await supabase
        .from('biographies')
        .select('user_id');

      if (bioError) throw bioError;

      const { data: langRows, error: langError } = await supabase
        .from('reviewer_languages')
        .select('user_id, language_code');

      if (langError) throw langError;

      const langMap: Record<string, string[]> = {};
      for (const row of langRows ?? []) {
        const uid = (row as { user_id: string; language_code: string }).user_id;
        const code = (row as { user_id: string; language_code: string }).language_code;
        if (!langMap[uid]) langMap[uid] = [];
        langMap[uid].push(code);
      }
      setReviewerLangs(langMap);

      const countMap: Record<string, number> = {};
      for (const b of bioCounts ?? []) {
        countMap[b.user_id] = (countMap[b.user_id] ?? 0) + 1;
      }

      const rows: UserRow[] = (profiles ?? []).map((p) => {
        const row = p as {
          id: string;
          name: string | null;
          email: string | null;
          role: string;
          account_status?: string;
          supporter_since?: string | null;
          created_at: string;
        };
        return {
          id: row.id,
          full_name: row.name,
          email: row.email ?? null,
          role: row.role as UserRole,
          account_status: (row.account_status ?? 'active') as AccountStatus,
          supporter_since: row.supporter_since ?? null,
          created_at: row.created_at,
          biography_count: countMap[row.id] ?? 0,
        };
      });

      setUsers(rows);
    } catch {
      setLoadError(t.admin.usersLoadError);
    } finally {
      setLoadingUsers(false);
    }
  }, [t.admin.usersLoadError]);

  useEffect(() => {
    if (loading || !isStaffAdmin) return;
    void loadUsers();
  }, [loading, isStaffAdmin, loadUsers]);

  async function toggleReviewerLanguage(userId: string, code: string, enabled: boolean) {
    if (!user || !isStaffAdmin) return;
    setSavingReviewerLangs(userId);
    try {
      if (enabled) {
        const { error } = await supabase.from('reviewer_languages').insert({
          user_id: userId,
          language_code: code,
          assigned_by: user.id,
        });
        if (error) throw error;
        setReviewerLangs((prev) => ({
          ...prev,
          [userId]: [...(prev[userId] ?? []).filter((c) => c !== code), code],
        }));
      } else {
        const { error } = await supabase
          .from('reviewer_languages')
          .delete()
          .eq('user_id', userId)
          .eq('language_code', code);
        if (error) throw error;
        setReviewerLangs((prev) => ({
          ...prev,
          [userId]: (prev[userId] ?? []).filter((c) => c !== code),
        }));
      }
      toast.success(t.admin.usersReviewerLanguagesSaved);
    } catch {
      toast.error(t.admin.usersReviewerLanguagesError);
    } finally {
      setSavingReviewerLangs(null);
    }
  }

  async function callAdminUserApi(
    path: string,
    method: 'POST' | 'DELETE' | 'PATCH',
    jsonBody?: unknown
  ) {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) throw new Error('no_session');
    const res = await fetch(path, {
      method,
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        ...(jsonBody !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(jsonBody !== undefined ? { body: JSON.stringify(jsonBody) } : {}),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((body as { error?: string }).error ?? 'request_failed');
  }

  async function handleConfirmAccountAction() {
    if (!confirmAccount) return;
    const { action, user: u } = confirmAccount;
    setAccountActionLoading(u.id);
    try {
      const base = `/api/admin/users/${u.id}`;
      if (action === 'suspend') await callAdminUserApi(`${base}/suspend`, 'POST');
      else if (action === 'reinstate') await callAdminUserApi(`${base}/reinstate`, 'POST');
      else await callAdminUserApi(base, 'DELETE');

      setUsers((prev) =>
        action === 'delete'
          ? prev.filter((x) => x.id !== u.id)
          : prev.map((x) =>
              x.id === u.id
                ? { ...x, account_status: action === 'suspend' ? 'suspended' : 'active' }
                : x
            )
      );
      if (action === 'suspend') toast.success(t.admin.usersToastSuspended);
      else if (action === 'reinstate') toast.success(t.admin.usersToastReinstated);
      else toast.success(t.admin.usersToastDeleted);
    } catch {
      toast.error(t.admin.usersActionFailed);
    } finally {
      setAccountActionLoading(null);
      setConfirmAccount(null);
    }
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    let list = users;
    if (statusFilter !== 'all') {
      list = list.filter((u) => u.account_status === statusFilter);
    }
    if (q) {
      list = list.filter(
        (u) =>
          (u.full_name ?? '').toLowerCase().includes(q) ||
          (u.email ?? '').toLowerCase().includes(q)
      );
    }
    if (statusFilter === 'waitlist') {
      return [...list].sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
    }
    return list;
  }, [users, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageUsers = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleSearch(v: string) {
    setSearch(v);
    setPage(1);
  }

  const selectedWaitlistIds = useMemo(
    () =>
      Object.entries(selectedIds)
        .filter(([, on]) => on)
        .map(([id]) => id)
        .filter((id) => users.find((u) => u.id === id)?.account_status === 'waitlist'),
    [selectedIds, users]
  );

  function selectVisibleWaitlist() {
    const next = { ...selectedIds };
    for (const u of pageUsers) {
      if (u.account_status === 'waitlist') next[u.id] = true;
    }
    setSelectedIds(next);
  }

  async function toggleSupporter(target: UserRow) {
    setAccountActionLoading(target.id);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`/api/admin/users/${target.id}/supporter`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${session?.access_token ?? ''}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ supporter: !target.supporter_since }),
      });
      if (!res.ok) throw new Error('request_failed');
      const { supporter_since } = (await res.json()) as { supporter_since: string | null };
      setUsers((prev) => prev.map((u) => (u.id === target.id ? { ...u, supporter_since } : u)));
    } catch {
      toast.error(t.toast.requestFailed);
    } finally {
      setAccountActionLoading(null);
    }
  }

  function selectOldestWaitlist() {
    const n = Math.max(1, Math.min(1000, Number(oldestCount) || 100));
    const oldest = users
      .filter((u) => u.account_status === 'waitlist')
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .slice(0, n);
    const next: Record<string, boolean> = {};
    for (const u of oldest) next[u.id] = true;
    setSelectedIds(next);
  }

  async function handleGrantAccess() {
    if (selectedWaitlistIds.length === 0) {
      toast.error(t.admin.usersGrantNoneSelected);
      return;
    }
    setGranting(true);
    try {
      let granted = 0;
      let skippedActive = 0;
      let emailFailed = 0;
      const failedIds: Record<string, boolean> = {};
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error('no_session');
      for (const chunk of chunkIds(selectedWaitlistIds, GRANT_ACCESS_BATCH_SIZE)) {
        const res = await fetch('/api/admin/users/grant-access', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userIds: chunk }),
        });
        const body = (await res.json().catch(() => ({}))) as {
          granted?: string[];
          skippedActive?: string[];
          failed?: { id: string }[];
          emailFailed?: string[];
          error?: string;
        };
        if (!res.ok) throw new Error(body.error ?? 'request_failed');
        granted += body.granted?.length ?? 0;
        skippedActive += body.skippedActive?.length ?? 0;
        emailFailed += body.emailFailed?.length ?? 0;
        for (const { id } of body.failed ?? []) failedIds[id] = true;
        const grantedSet = new Set(body.granted ?? []);
        setUsers((prev) =>
          prev.map((u) =>
            grantedSet.has(u.id) ? { ...u, account_status: 'active' as AccountStatus } : u
          )
        );
      }
      // Chi non è passato resta selezionato: si riprova senza cercarlo di nuovo.
      setSelectedIds(failedIds);
      const failed = Object.keys(failedIds).length;
      const summary = t.admin.usersToastGranted
        .replace('{granted}', String(granted))
        .replace('{skippedActive}', String(skippedActive));
      const problems = [
        failed > 0 && t.admin.usersToastGrantFailed.replace('{failed}', String(failed)),
        emailFailed > 0 && t.admin.usersToastGrantEmailFailed.replace('{count}', String(emailFailed)),
      ].filter(Boolean);
      if (problems.length > 0) toast.error(summary, { description: problems.join(' ') });
      else toast.success(summary);
    } catch {
      toast.error(t.admin.usersActionFailed);
    } finally {
      setGranting(false);
      setGrantConfirm(false);
    }
  }

  function handleRoleChange(userId: string, newRole: UserRole) {
    setPendingChanges((prev) => ({ ...prev, [userId]: newRole }));
  }

  function handleSaveClick(u: UserRow) {
    if (!canEditRoles) return;
    if (u.id === user?.id) {
      toast.error(t.admin.usersCannotChangeSelf);
      return;
    }
    const newRole = pendingChanges[u.id] ?? u.role;
    setConfirmChange({
      userId: u.id,
      name: u.full_name ?? u.email ?? u.id,
      oldRole: u.role,
      newRole,
    });
  }

  async function handleConfirmChange() {
    if (!confirmChange) return;
    setSaving(confirmChange.userId);
    try {
      await callAdminUserApi(
        `/api/admin/users/${confirmChange.userId}/role`,
        'PATCH',
        { role: confirmChange.newRole }
      );

      setUsers((prev) =>
        prev.map((u) =>
          u.id === confirmChange.userId ? { ...u, role: confirmChange.newRole } : u
        )
      );
      setPendingChanges((prev) => {
        const next = { ...prev };
        delete next[confirmChange.userId];
        return next;
      });
      toast.success(t.admin.usersRoleUpdated);
    } catch {
      toast.error(t.admin.usersActionFailed);
    } finally {
      setSaving(null);
      setConfirmChange(null);
    }
  }

  function getRoleLabel(r: UserRole) {
    switch (r) {
      case 'super_admin': return t.admin.usersRoleSuperAdmin;
      case 'admin': return t.admin.usersRoleAdmin;
      case 'reviewer': return t.admin.usersRoleReviewer;
      default: return t.admin.usersRoleUser;
    }
  }

  if (loading) return null;

  return (
    <TooltipProvider>
      <>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl tone-info shrink-0">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-serif tracking-tight text-foreground">
                {t.admin.usersTitle}
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">{t.admin.usersSubtitle}</p>
            </div>
          </div>

          <div className="mt-8 mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                className="pl-9"
                placeholder={t.admin.usersSearchPlaceholder}
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v as 'all' | AccountStatus);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[180px] h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t.admin.usersFilterAll}</SelectItem>
                <SelectItem value="waitlist">{t.admin.usersStatusWaitlist}</SelectItem>
                <SelectItem value="active">{t.admin.usersStatusActive}</SelectItem>
                <SelectItem value="suspended">{t.admin.usersStatusSuspended}</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground sm:ml-auto tabular-nums">
              {countLabel(
                language,
                filtered.length,
                t.admin.usersCountOne,
                t.admin.usersCountOther
              )}
            </span>
          </div>

          {statusFilter === 'waitlist' && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={selectVisibleWaitlist}>
                {t.admin.usersSelectVisible}
              </Button>
              <div className="flex items-center gap-2">
                <Input
                  className="w-20 h-8"
                  inputMode="numeric"
                  value={oldestCount}
                  onChange={(e) => setOldestCount(e.target.value)}
                  aria-label={t.admin.usersOldestCount}
                />
                <Button type="button" variant="outline" size="sm" onClick={selectOldestWaitlist}>
                  {t.admin.usersSelectOldest}
                </Button>
              </div>
              <Button
                type="button"
                size="sm"
                disabled={selectedWaitlistIds.length === 0 || granting}
                onClick={() => setGrantConfirm(true)}
              >
                {t.admin.usersGrantAccess}
                {selectedWaitlistIds.length > 0 ? ` (${selectedWaitlistIds.length})` : ''}
              </Button>
            </div>
          )}

          {loadError && (
            <div className="notice tone-danger mb-4 p-4 text-sm">
              {loadError}
            </div>
          )}

          <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-4 py-3 text-left text-muted-foreground w-10">
                      {statusFilter === 'waitlist' ? (
                        <span className="sr-only">{t.admin.usersGrantAccess}</span>
                      ) : null}
                    </th>
                    <th className="px-4 py-3 text-left text-muted-foreground">{t.admin.usersColName}</th>
                    <th className="px-4 py-3 text-left text-muted-foreground hidden md:table-cell">{t.admin.usersColEmail}</th>
                    <th className="px-4 py-3 text-left text-muted-foreground">{t.admin.usersColRole}</th>
                    <th className="px-4 py-3 text-left text-muted-foreground hidden lg:table-cell">{t.admin.usersReviewerLanguages}</th>
                    <th className="px-4 py-3 text-left text-muted-foreground hidden xl:table-cell">{t.admin.usersColStatus}</th>
                    <th className="px-4 py-3 text-left text-muted-foreground hidden lg:table-cell">{t.admin.usersColJoined}</th>
                    <th className="px-4 py-3 text-center text-muted-foreground hidden sm:table-cell">{t.admin.usersColBiographies}</th>
                    <th className="px-4 py-3 text-right text-muted-foreground">{t.admin.usersColActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loadingUsers ? (
                    Array.from({ length: 8 }).map((_, i) => (
                      <tr key={i}>
                        <td className="px-4 py-3"><div className="h-8 w-8 rounded-full bg-muted animate-pulse" /></td>
                        <td className="px-4 py-3"><div className="h-4 w-32 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3 hidden md:table-cell"><div className="h-4 w-44 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3"><div className="h-8 w-28 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3 hidden xl:table-cell"><div className="h-4 w-16 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3 hidden lg:table-cell"><div className="h-4 w-24 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3 hidden sm:table-cell"><div className="h-4 w-8 bg-muted rounded animate-pulse mx-auto" /></td>
                        <td className="px-4 py-3"><div className="h-8 w-20 bg-muted rounded animate-pulse ml-auto" /></td>
                      </tr>
                    ))
                  ) : pageUsers.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-12 text-center text-muted-foreground text-sm">
                        {t.admin.usersNoUsersFound}
                      </td>
                    </tr>
                  ) : (
                    pageUsers.map((u) => {
                      const isSelf = u.id === user?.id;
                      const displayName = u.full_name || u.email || u.id;
                      const initial = displayName.charAt(0).toUpperCase();
                      const currentRole = pendingChanges[u.id] ?? u.role;
                      const hasChanged = pendingChanges[u.id] !== undefined && pendingChanges[u.id] !== u.role;
                      const isSavingThis = saving === u.id;
                      const showRoleSelect = canEditRoles && !isSelf;
                      const manage = canManageTargetRow(u);
                      const busyAccount = accountActionLoading === u.id;

                      return (
                        <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {u.account_status === 'waitlist' && (
                                <input
                                  type="checkbox"
                                  className="h-4 w-4"
                                  checked={!!selectedIds[u.id]}
                                  onChange={(e) =>
                                    setSelectedIds((prev) => ({ ...prev, [u.id]: e.target.checked }))
                                  }
                                  aria-label={t.admin.usersGrantAccess}
                                />
                              )}
                              <div className={`h-8 w-8 rounded-full flex items-center justify-center text-white dark:text-[#121212] text-xs shrink-0 ${getAvatarColor(displayName)}`}>
                                {initial}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-foreground truncate max-w-[160px]">
                              {u.full_name || <span className="text-muted-foreground italic">—</span>}
                            </div>
                            <div className="text-xs text-muted-foreground truncate max-w-[160px] md:hidden">
                              {u.email}
                            </div>
                          </td>
                          <td className="px-4 py-3 hidden md:table-cell">
                            <span className="text-muted-foreground truncate max-w-[200px] block">{u.email ?? '—'}</span>
                          </td>
                          <td className="px-4 py-3">
                            {isSelf ? (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="inline-block">
                                    <Select value={currentRole} disabled>
                                      <SelectTrigger className="w-36 h-8 text-xs opacity-60 cursor-not-allowed">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {ROLE_ORDER.map((r) => (
                                          <SelectItem key={r} value={r} className="text-xs">
                                            {getRoleLabel(r)}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                  <p>{t.admin.usersCannotChangeSelfTooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ) : showRoleSelect ? (
                              <Select
                                value={currentRole}
                                onValueChange={(v) => handleRoleChange(u.id, v as UserRole)}
                              >
                                <SelectTrigger className="w-36 h-8 text-xs">
                                  <SelectValue>
                                    {getRoleBadge(currentRole, getRoleLabel(currentRole))}
                                  </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                  {ROLE_ORDER.map((r) => (
                                    <SelectItem key={r} value={r} className="text-xs">
                                      <div className="flex items-center gap-2">
                                        {getRoleBadge(r, getRoleLabel(r))}
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : (
                              <span className="inline-flex">{getRoleBadge(currentRole, getRoleLabel(currentRole))}</span>
                            )}
                          </td>
                          <td className="px-4 py-3 hidden lg:table-cell">
                            {(currentRole === 'reviewer' || currentRole === 'admin' || currentRole === 'super_admin') && isStaffAdmin ? (
                              <div className="flex flex-wrap gap-1">
                                {REVIEW_LANG_CODES.map((code) => {
                                  const active = (reviewerLangs[u.id] ?? []).includes(code);
                                  const busy = savingReviewerLangs === u.id;
                                  return (
                                    <button
                                      key={code}
                                      type="button"
                                      disabled={busy}
                                      onClick={() => void toggleReviewerLanguage(u.id, code, !active)}
                                      className={`text-[10px] uppercase px-1.5 py-0.5 rounded transition-colors ${
                                        active
                                          ? 'tone-info'
                                          : 'border border-border text-muted-foreground hover:bg-muted/50'
                                      } disabled:opacity-50`}
                                    >
                                      {code}
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-xs">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3 hidden xl:table-cell">
                            <Badge
                              variant={
                                u.account_status === 'suspended'
                                  ? 'danger'
                                  : u.account_status === 'waitlist'
                                    ? 'warning'
                                    : 'outline'
                              }
                            >
                              {u.account_status === 'suspended'
                                ? t.admin.usersStatusSuspended
                                : u.account_status === 'waitlist'
                                  ? t.admin.usersStatusWaitlist
                                  : t.admin.usersStatusActive}
                            </Badge>
                            {u.supporter_since && (
                              <Badge variant="outline" className="ml-1">
                                {t.admin.usersSupporter}
                              </Badge>
                            )}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell text-xs">
                            {formatDate(u.created_at)}
                          </td>
                          <td className="px-4 py-3 text-center hidden sm:table-cell">
                            <span className="text-sm text-foreground tabular-nums">{u.biography_count}</span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex flex-col items-end gap-1.5 min-w-[7rem]">
                              {canEditRoles && hasChanged && !isSelf && (
                                <Button
                                  size="sm"
                                  className="h-8 text-xs"
                                  disabled={isSavingThis}
                                  onClick={() => handleSaveClick(u)}
                                >
                                  {isSavingThis ? '…' : t.admin.usersSaveRole}
                                </Button>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-auto min-h-8 whitespace-normal text-xs"
                                disabled={busyAccount}
                                onClick={() => void toggleSupporter(u)}
                              >
                                {u.supporter_since
                                  ? t.admin.usersSupporterRemove
                                  : t.admin.usersSupporterAdd}
                              </Button>
                              {manage && (
                                <div className="flex items-center justify-end gap-0.5">
                                  {u.account_status === 'active' ? (
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <button
                                          type="button"
                                          className="p-2 rounded-md text-muted-foreground hover:text-brand-wineDark hover:bg-brand-wine/10 disabled:opacity-50"
                                          disabled={busyAccount}
                                          onClick={() => setConfirmAccount({ action: 'suspend', user: u })}
                                          aria-label={t.admin.usersSuspend}
                                        >
                                          <Ban className="h-4 w-4" />
                                        </button>
                                      </TooltipTrigger>
                                      <TooltipContent>{t.admin.usersSuspend}</TooltipContent>
                                    </Tooltip>
                                  ) : u.account_status === 'suspended' ? (
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <button
                                          type="button"
                                          className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-50"
                                          disabled={busyAccount}
                                          onClick={() => setConfirmAccount({ action: 'reinstate', user: u })}
                                          aria-label={t.admin.usersReinstate}
                                        >
                                          <RotateCcw className="h-4 w-4" />
                                        </button>
                                      </TooltipTrigger>
                                      <TooltipContent>{t.admin.usersReinstate}</TooltipContent>
                                    </Tooltip>
                                  ) : null}
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <button
                                        type="button"
                                        className="p-2 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 disabled:opacity-50"
                                        disabled={busyAccount}
                                        onClick={() => setConfirmAccount({ action: 'delete', user: u })}
                                        aria-label={t.admin.usersDeleteUser}
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </button>
                                    </TooltipTrigger>
                                    <TooltipContent>{t.admin.usersDeleteUser}</TooltipContent>
                                  </Tooltip>
                                </div>
                              )}
                              {!manage && !(canEditRoles && hasChanged && !isSelf) && (
                                <span className="text-muted-foreground text-xs">—</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="gap-1.5"
              >
                <ChevronLeft className="h-4 w-4" />
                {t.admin.usersPrev}
              </Button>
              <span className="text-sm text-muted-foreground tabular-nums">
                {page} {t.admin.usersPageOf} {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="gap-1.5"
              >
                {t.admin.usersNext}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}

      <AlertDialog open={grantConfirm} onOpenChange={(open) => { if (!open && !granting) setGrantConfirm(false); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.admin.usersGrantConfirmTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.admin.usersGrantConfirmDetail.replace('{count}', String(selectedWaitlistIds.length))}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={granting}>{t.common.cancel}</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void handleGrantAccess();
              }}
              disabled={granting}
            >
              {granting ? '…' : t.admin.usersGrantAccess}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!confirmChange} onOpenChange={(open) => { if (!open) setConfirmChange(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.admin.usersChangeRoleTitle}</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {t.admin.usersChangeRoleMessage
                    .replace('{name}', confirmChange?.name ?? '')
                    .replace('{old}', getRoleLabel(confirmChange?.oldRole ?? 'user'))
                    .replace('{new}', getRoleLabel(confirmChange?.newRole ?? 'user'))}
                </p>
                {confirmChange && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/60">
                    {getRoleBadge(confirmChange.oldRole, getRoleLabel(confirmChange.oldRole))}
                    <span className="text-xs text-muted-foreground">→</span>
                    {getRoleBadge(confirmChange.newRole, getRoleLabel(confirmChange.newRole))}
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmChange}>{t.common.confirm}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!confirmAccount} onOpenChange={(open) => { if (!open) setConfirmAccount(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAccount?.action === 'suspend' && t.admin.usersConfirmSuspendTitle}
              {confirmAccount?.action === 'reinstate' && t.admin.usersConfirmReinstateTitle}
              {confirmAccount?.action === 'delete' && t.admin.usersConfirmDeleteTitle}
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <p className="text-sm text-muted-foreground">
                {confirmAccount?.action === 'suspend' && t.admin.usersConfirmSuspendDetail}
                {confirmAccount?.action === 'reinstate' && t.admin.usersConfirmReinstateDetail}
                {confirmAccount?.action === 'delete' && t.admin.usersConfirmDeleteDetail}
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={!!accountActionLoading}>{t.common.cancel}</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void handleConfirmAccountAction();
              }}
              disabled={!!accountActionLoading}
              className={confirmAccount?.action === 'delete' ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : undefined}
            >
              {accountActionLoading ? '…' : t.common.confirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      </>
    </TooltipProvider>
  );
}
