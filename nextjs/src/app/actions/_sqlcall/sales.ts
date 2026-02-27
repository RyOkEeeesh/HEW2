'use server';
import 'server-only';
import { sales } from '@/app/lib/_sql/_schema';
import { readDatabase } from '@/app/lib/_sql/sqlConnect';
import { eq } from 'drizzle-orm';
// export async function createOrder(params: { deliveryID: number }) {}

export async function getOrderHistory(params: { id: number }) {
  try {
    const result = await readDatabase.select().from(sales).where(eq(sales.userID, params.id));

    return result.length == 0 ? undefined : result;
  } catch (err) {
    console.log(err);
    return null;
  }
}
