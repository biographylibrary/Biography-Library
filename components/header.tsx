'use client';

import { Bell, BookOpen, House, LayoutDashboard, LogOut, Menu, Shield, Settings, X } from 'lucide-react';
import { useAuth, ADMIN_ROLES } from '@/lib/auth-context';
import { isStaffRole } from '@/lib/waitlist';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { useTheme } from 'next-themes';
import { Logo } from '@/components/logo';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { IconHint } from '@/components/ui/icon-hint';
import { useEffect, useState, useCallback } from 'react';
import {
  fetchUnreadNotificationCount,
  NOTIFICATIONS_CHANGED_EVENT,
} from '@/lib/notifications-service';
import {
  EDITOR_SIDEBAR_STATE_EVENT,
  EDITOR_SIDEBAR_TOGGLE_EVENT,
} from '@/lib/onboarding/tour-mobile';

export function Header() {
  const { user, role, accountStatus, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useTranslation();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [editorSidebarOpen, setEditorSidebarOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onState = (event: Event) => {
      const open = (event as CustomEvent<boolean>).detail === true;
      setEditorSidebarOpen(open);
    };
    window.addEventListener(EDITOR_SIDEBAR_STATE_EVENT, onState);
    return () => window.removeEventListener(EDITOR_SIDEBAR_STATE_EVENT, onState);
  }, []);

  const refreshUnreadCount = useCallback(async () => {
    if (!user) {
      setUnreadCount(0);
      return;
    }
    const count = await fetchUnreadNotificationCount(user.id);
    setUnreadCount(count);
  }, [user]);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    void refreshUnreadCount();

    const onNotificationsChanged = () => {
      void refreshUnreadCount();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshUnreadCount();
      }
    };

    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, onNotificationsChanged);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, onNotificationsChanged);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [user, refreshUnreadCount]);

  useEffect(() => {
    if (user) {
      void refreshUnreadCount();
    }
  }, [pathname, user, refreshUnreadCount]);

  const handleSignOut = async () => {
    await signOut({ redirectToLogin: true });
  };

  const isEditorPage = pathname?.includes('/biography/') && pathname?.includes('/edit');
  const isAuthPage =
    pathname === '/' ||
    pathname === '/register' ||
    pathname === '/login' ||
    pathname === '/waitlist';
  const onWaitlist = accountStatus === 'waitlist' && !isStaffRole(role);
  const homeHref = onWaitlist ? '/waitlist' : user ? '/dashboard' : '/';
  const isDark = mounted && resolvedTheme === 'dark';
  const showAdminLink = user && role && ADMIN_ROLES.includes(role);
  const adminLinkLabel = role === 'reviewer' ? t.nav.reviewer : t.nav.admin;

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const displayName = user?.user_metadata?.name || user?.email || '';
  const initials = displayName ? getInitials(displayName) : '?';

  return (
    <>
    <header className="border-b border-border bg-background sticky top-0 z-50">
      <div className="h-16 flex items-center relative px-4 sm:px-6 lg:px-8">
        <div className="flex-1 flex items-center">
          {isEditorPage && (
            <IconHint
              label={editorSidebarOpen ? t.common.close : t.onboardingTour.mobileMenuTitle}
              side="bottom"
            >
            <Button
              type="button"
              size="icon"
              data-tour-id="mobile-sidebar-toggle"
              className="lg:hidden h-9 w-9 rounded-lg bg-brand-ink text-brand-paper hover:bg-brand-ink/90 hover:text-brand-paper"
              onClick={() => window.dispatchEvent(new Event(EDITOR_SIDEBAR_TOGGLE_EVENT))}
              aria-label={editorSidebarOpen ? t.common.close : t.onboardingTour.mobileMenuTitle}
            >
              {editorSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            </IconHint>
          )}
        </div>

        <div className="absolute left-1/2 -translate-x-1/2">
          <Link href={homeHref} className="flex items-center">
            <Logo height={48} />
          </Link>
          <span className="absolute left-full top-1/2 -translate-y-1/2 ml-2 text-[10px] tracking-widest text-muted-foreground">
            BETA
          </span>
        </div>

        <div className="flex-1 flex items-center justify-end gap-1">
          {!user && !isAuthPage && (
            <div className="flex items-center gap-1.5 ml-1">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">{t.publicBiographies.signIn}</Link>
              </Button>
              <Button size="sm" asChild className="hidden sm:inline-flex">
                <Link href="/">{t.publicBiographies.startBiography}</Link>
              </Button>
            </div>
          )}

          {user && onWaitlist && (
            <Button variant="ghost" size="sm" onClick={() => void handleSignOut()}>
              {t.common.signOut}
            </Button>
          )}

          {user && !onWaitlist && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full p-0 hover:opacity-80 relative"
                  aria-label={
                    unreadCount > 0
                      ? `${t.nav.accountMenu}, ${t.notifications.unreadCount.replace('{count}', String(unreadCount))}`
                      : t.nav.accountMenu
                  }
                >
                  <span className="flex items-center justify-center h-9 w-9 rounded-full bg-foreground text-background text-xs select-none">
                    {initials}
                  </span>
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-wine px-1 text-[10px] text-brand-paper leading-none">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="font-normal py-2.5 px-3">
                  <p className="text-sm text-foreground truncate">
                    {user.user_metadata?.name || user.email}
                  </p>
                  {user.user_metadata?.name && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{user.email}</p>
                  )}
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuCheckboxItem
                  checked={isDark}
                  onSelect={(e) => {
                    // Il menu resta aperto: si vede subito l'effetto.
                    e.preventDefault();
                    setTheme(isDark ? 'light' : 'dark');
                  }}
                  className="justify-between pl-2 cursor-pointer [&>span:first-child]:hidden"
                >
                  {t.nav.darkMode}
                  <Switch checked={isDark} aria-hidden tabIndex={-1} className="pointer-events-none" />
                </DropdownMenuCheckboxItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={() => router.push('/dashboard')} className="flex items-center gap-2 cursor-pointer">
                  <House className="h-4 w-4" />
                  <span>{t.nav.dashboard}</span>
                </DropdownMenuItem>

                <DropdownMenuItem onClick={() => router.push('/workspace')} className="flex items-center gap-2 cursor-pointer">
                  <LayoutDashboard className="h-4 w-4" />
                  <span>{t.nav.workspace}</span>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link href="/biographies" className="flex items-center gap-2 cursor-pointer">
                    <BookOpen className="h-4 w-4" />
                    <span>{t.nav.demoBiographies}</span>
                  </Link>
                </DropdownMenuItem>

                {showAdminLink && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="flex items-center gap-2 cursor-pointer">
                      <Shield className="h-4 w-4" />
                      <span>{adminLinkLabel}</span>
                    </Link>
                  </DropdownMenuItem>
                )}

                <DropdownMenuItem asChild>
                  <Link href="/notifications" className="flex items-center gap-2 cursor-pointer">
                    <div className="relative">
                      <Bell className="h-4 w-4" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-3 min-w-3 items-center justify-center rounded-full bg-brand-wine px-0.5 text-[9px] text-brand-paper leading-none">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </div>
                    <span>{t.nav.notifications}</span>
                    {unreadCount > 0 && (
                      <span className="ml-auto text-xs text-brand-wine dark:text-brand-mustardLight">{unreadCount}</span>
                    )}
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link href="/settings" className="flex items-center gap-2 cursor-pointer">
                    <Settings className="h-4 w-4" />
                    <span>{t.nav.settings}</span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={() => {
                    void handleSignOut();
                  }}
                  className="text-foreground focus:text-foreground focus:bg-destructive/10 cursor-pointer"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  {t.nav.signOut}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>

    </>
  );
}
