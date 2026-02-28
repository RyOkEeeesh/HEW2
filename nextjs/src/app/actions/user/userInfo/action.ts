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
import { getAvatar } from '../utilities/getavator';
import { getImage } from '../utilities/getImage';
import { trace } from '@opentelemetry/api';

export async function info() {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('info', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;

      const userByIdResult = await getUserByUserId({ userId: au });
      const [avatar, userResult] = await Promise.all([
        getAvatar(userByIdResult?.avatorImage ?? undefined),
        getUserNameByUserId({ userId: au }),
      ]);
      const user = userResult;

      return {
        avatar: avatar,
        introduction: user?.introduction ?? null,
        nickName: user?.nickName ?? null,
        email: user?.email ?? null,
      };
    } finally {
      span.end();
    }
  });
}

export async function getPrefecture() {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getPrefecture', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;
      return getUserPrefecture({ id: au });
    } finally {
      span.end();
    }
  });
}
export async function getBuyHistory(min: number, limit: number) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getBuyHistory', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;
      const t = await getPurchaseHistory({ id: au, min: min, max: limit });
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
        t.map(async e => {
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
    } finally {
      span.end();
    }
  });
}
export async function chengeProfile(params: {
  user?: string;
  mail?: string;
  intrd?: string;
  pref?: string;
  paym?: string;
}) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('chengeProfile', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;

      try {
        if (params.user) {
          await updateNickname({ userId: au, newNickname: params.user });
        }
        if (params.mail) {
          await updateEmail({ userId: au, newEmail: params.mail });
        }
        if (params.intrd) {
          await updateIntroduction({
            userId: au,
            newIntroduction: params.intrd,
          });
        }
        return { success: true };
      } catch (e) {
        console.error(e);
        return { success: false, error: String(e) };
      }
    } finally {
      span.end();
    }
  });
}
