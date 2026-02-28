'use server';
import 'server-only';
import { getAuth } from './authentication';
import { getUserByUserId } from '@/database/functions';
import { trace } from '@opentelemetry/api';
import { getImage } from '../getImage';

export async function getAvatar(avatar: string | undefined) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getAvatar', async span => {
    try {
      const d = await getImage([avatar ?? 'default/userIcon2.png']);
      if (!d) {
        return await getImage(['default', 'userIcon2.png']);
      }
      return d;
    } finally {
      span.end();
    }
  });
}

export async function getAvatarAndAuth() {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getAvatarAndAuth', async span => {
    try {
      const au = await getAuth(true);
      if (!au) return;
      const q = await getUserByUserId({ userId: au });
      return await getAvatar(q?.avatorImage ?? undefined);
    } finally {
      span.end();
    }
  });
}
