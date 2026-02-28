'use server';
import { deliveryCompany, users } from '@/app/lib/_sql/_schema';
import { readDatabase, writeDatabase } from '@/app/lib/_sql/sqlConnect';
import { eq } from 'drizzle-orm';
import 'server-only';
import { trace } from '@opentelemetry/api';

export async function getDeliveryCompany() {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getDeliveryCompany', async span => {
    try {
      try {
        const result = await readDatabase.select().from(deliveryCompany);
        return result.length == 0 ? undefined : result;
      } catch (e) {
        console.log(e);
        return null;
      }
    } finally {
      span.end();
    }
  });
}
export async function getLikeDelivery(params: { userid: number }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('getLikeDelivery', async span => {
    try {
      try {
        const result = await readDatabase
          .select({ like: users.likeDelivery })
          .from(users)
          .where(eq(users.id, params.userid));
        return result.length == 0 ? undefined : result;
      } catch (e) {
        console.log(e);
        return null;
      }
    } finally {
      span.end();
    }
  });
}

export async function setLikeDelivery(params: { userid: number; deliveryID: number }) {
  const tracer = trace.getTracer('next-app');
  return await tracer.startActiveSpan('setLikeDelivery', async span => {
    try {
      try {
        const result = await writeDatabase
          .update(users)
          .set({ likeDelivery: params.deliveryID })
          .where(eq(users.id, params.userid));
        return result;
      } catch (e) {
        console.log(e);
        return null;
      }
    } finally {
      span.end();
    }
  });
}
