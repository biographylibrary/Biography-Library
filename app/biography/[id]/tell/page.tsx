'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { TellScreen } from '@/components/story/TellScreen';
import { useAuth } from '@/lib/auth-context';

export default function TellPage() {
  const { id } = useParams<{ id: string }>();
  const { user, session, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (!user) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  return (
    <TellScreen key={id} biographyId={id} userId={user.id} accessToken={session?.access_token} />
  );
}
