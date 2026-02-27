'use server';
import 'server-only';
import { auth } from '@/auth';
import { getUserIdByEmail } from '../../_sqlcall/user';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { Session } from 'next-auth';

export const getCachedSession = cache(async (): Promise<Session | null> => await auth());

// 成功時の型
type AuthSuccess = {
  error: null;
  errorMessage: null;
  data: number;
};

// エラー時の型
type AuthError = {
  error: number;
  errorMessage: string;
  data: null;
};

// Discriminated Union型
type AuthType = AuthSuccess | AuthError;

export async function getAuth(isRedirect = false): Promise<AuthType> {
  const session = await getCachedSession();

  if (!session || !session.user || !session.user.email) {
    if (isRedirect) redirect('/');
    return {
      error: 1,
      errorMessage: 'セッションが見つかりません',
      data: null,
    };
  }

  const getid = await getUserIdByEmail({ email: session.user.email });
  if (getid) return { error: null, errorMessage: null, data: getid };
  else if (getid == null) {
    console.error('IDが見つかりません、dbを確認してください。');
    if (isRedirect) redirect('/');
    return {
      error: 2,
      errorMessage: 'ユーザーIDが見つかりません',
      data: null,
    };
  }

  console.error(getid);
  if (isRedirect) redirect('/');
  return { error: 3, errorMessage: 'ユーザーIDが見つかりません', data: null };
}
