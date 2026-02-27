'use server';
import { deliveryCompany, users } from '@/app/lib/_sql/_schema';
import { readDatabase, writeDatabase } from '@/app/lib/_sql/sqlConnect';
import { eq } from 'drizzle-orm';
import 'server-only';
export async function getDeliveryCompany() {
  try {
    const result = await readDatabase.select().from(deliveryCompany);
    return result.length == 0 ? undefined : result;
  } catch (e) {
    console.log(e);
    return null;
  }
}
export async function getLikeDelivery(params: { userid: number }) {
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
}

export async function setLikeDelivery(params: { userid: number; deliveryID: number }) {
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
}
