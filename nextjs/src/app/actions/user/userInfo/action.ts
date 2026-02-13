'use server';
import 'server-only';
import {
  getPurchaseHistory,
  getUserPrefecture,
  updateNickname,
  updateEmail,
  updateIntroduction,
  getUserNameByUserId,
  getUserByUserId,
} from '../../_sqlcall/user';
import { getAuth } from '../utilities/authentication';
import { signOut } from '@/auth';
import { getAvatar } from '../utilities/getavator';
import { getImage } from '../utilities/getImage';

export async function info() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return null;

  const userByIdResult = await getUserByUserId({ userId: au.data });
  const [avatar, userResult] = await Promise.all([
    getAvatar(userByIdResult?.data?.avatorImage ?? undefined),
    getUserNameByUserId({ userId: au.data }),
  ]);
  const user = userResult.data;

  return {
    avatar: avatar,
    introduction: user?.introduction ?? null,
    nickName: user?.nickName ?? null,
    email: user?.email ?? null,
  };
}

export async function getPrefecture() {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return null;
  return getUserPrefecture({ id: au.data });
}
export async function getBuyHistory(min: number, limit: number) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return null;
  const t = await getPurchaseHistory({ id: au.data, min: min, max: limit });
  const data: {
    img: string;
    salesID: number;
    saleDate: string | null;
    status: string;
    deliveryID: string;
    deliveryCompany: string | null;
    totalAmount: number;
  }[] = [];

  await Promise.all(
    t.map(async (e) => {
      const im = await getImage([
        'user',
        String(e.imageUrl.userid ?? ''),
        String(e.imageUrl.prodid ?? ''),
        'main.png',
      ]);
      if (im.data) {
        data.push({
          img: im.data,
          ...e.data,
        });
      }
    }),
  );

  return data;
}
export async function chengeProfile(params: {
  user?: string;
  mail?: string;
  intrd?: string;
  pref?: string;
  paym?: string;
}) {
  const au = await getAuth();
  if (au.error === 2) await signOut({ redirect: true, redirectTo: '/' });
  if (au.error != null) return { success: false, error: 'Auth failed' };

  try {
    if (params.user) {
      await updateNickname({ userId: au.data, newNickname: params.user });
    }
    if (params.mail) {
      await updateEmail({ userId: au.data, newEmail: params.mail });
    }
    if (params.intrd) {
      await updateIntroduction({
        userId: au.data,
        newIntroduction: params.intrd,
      });
    }
    return { success: true };
  } catch (e) {
    console.error(e);
    return { success: false, error: String(e) };
  }
}
