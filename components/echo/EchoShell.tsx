'use client';

import { EchoChatProvider, type EchoDraftHandlers } from '@/lib/echo/echo-chat-context';

interface EchoShellProps extends EchoDraftHandlers {
  children: React.ReactNode;
  biographyId?: string;
}

/** Dà Echo alla pagina dell'editor. Senza `biographyId` (Echo spento) resta la sola pagina. */
export function EchoShell({ children, biographyId, ...handlers }: EchoShellProps) {
  if (!biographyId) return children;
  return (
    <EchoChatProvider biographyId={biographyId} {...handlers}>
      {children}
    </EchoChatProvider>
  );
}
