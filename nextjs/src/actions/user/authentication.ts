'use server';
import 'server-only';
import { auth, signOut } from '@/auth';
import { getUserIdByEmail } from '@/database/functions';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { Session } from 'next-auth';
import { trace } from '@opentelemetry/api';

export const getCachedSession = cache(async (): Promise<Session | null> => await auth());

// Discriminated Union型

export async function getAuth(isRedirect = false) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getAuth', async span => {
    try {
      const session = await getCachedSession();

      if (!session || !session.user || !session.user.email) {
        if (isRedirect) {
          signOut();
          redirect('/');
        }
        return null;
      }

      const getid = await getUserIdByEmail({ email: session.user.email });
      if (getid) return getid;
      console.error('IDが見つかりません、dbを確認してください。');
      if (isRedirect) {
        signOut();
        redirect('/');
      }
      return null;
    } finally {
      span.end();
    }
  });
}
