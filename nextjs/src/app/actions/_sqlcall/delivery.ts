"use server";
import { deliveryCompany, users } from "@/app/lib/_sql/_schema";
import { readDatabase,writeDatabase } from "@/app/lib/_sql/sqlConnect";
import { eq } from "drizzle-orm";
import "server-only";
export async function getDeliveryCompany() {
  try {
    const result = readDatabase.select().from(deliveryCompany);
    return { data: result, error: null };
  } catch (e) {
    console.log(e);
    return { data: null, error: e };
  }
}
export async function getLikeDelivery(params: { userid: number }) {
  try {
    const result = readDatabase
      .select({ like: users.likeDelivery })
      .from(users)
      .where(eq(users.id, params.userid));
    return { data: result, error: null };
  } catch (e) {
    console.log(e);
    return { data: null, error: e };
  }
}

export async function setLikeDelivery(params: {
  userid: number;
  deliveryID: number;
}) {
  try {
    const result = await writeDatabase
      .update(users)
      .set({ likeDelivery: params.deliveryID })
      .where(eq(users.id, params.userid));
    return { data: result, error: null };
  } catch (e) {
    console.log(e);
    return { data: null, error: e };
  }
}
