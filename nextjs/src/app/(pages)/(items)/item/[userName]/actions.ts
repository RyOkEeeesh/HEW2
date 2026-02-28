'use server';
import 'server-only';

import { getAvatar } from '@/app/actions/user/utilities/getavator';
import { findUserByNickname, getUserByUserName } from '@/app/actions/_sqlcall/user';
import { trace } from '@opentelemetry/api';

export interface UserProfile {
  avatar: string;
  name: string;
  bio: string;
}
export async function getProfile(params: { userName: string }): Promise<UserProfile | undefined> {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getProfile', async span => {
    try {
      const [av, user] = await Promise.all([
        getAvatar(
          (await getUserByUserName({ nickName: params.userName }))?.avatorImage ?? undefined,
        ),
        findUserByNickname(params.userName),
      ]);
      if (!av || !user) return undefined;
      return {
        avatar: av,
        name: user.nickName,
        bio: user.introduction ?? '',
      };
    } finally {
      span.end();
    }
  });
}
