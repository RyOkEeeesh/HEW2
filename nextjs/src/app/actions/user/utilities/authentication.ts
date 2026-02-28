'use server';
import 'server-only';
import { auth, signOut } from '@/auth';
import { getUserIdByEmail } from '../../_sqlcall/user';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { Session } from 'next-auth';

export const getCachedSession = cache(async (): Promise<Session | null> => await auth());

// Discriminated Union型

export async function getAuth(isRedirect = false) {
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
}
