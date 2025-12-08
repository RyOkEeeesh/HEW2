"use server";
import { deliveryCompany, users } from "@/app/lib/_sql/_schema";
import { db } from "@/app/lib/_sql/sqlConnect";
import { eq } from "drizzle-orm";
import "server-only";
export async function updateDeliveryStatus(params: { deliveryID: number }) {}
export async function createDelivery(params: { salesID: number }) {}
export async function getDeliveryCompany() {
  try {
    const result = db.select().from(deliveryCompany);
    return { data: result, error: null };
  } catch (e) {
    console.log(e);
    return { data: null, error: e };
  }
}
export async function getLikeDelivery(params: { userid: number }) {
  try {
    const result = db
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
    const result = await db
      .update(users)
      .set({ likeDelivery: params.deliveryID })
      .where(eq(users.id, params.userid));
    return { data: result, error: null };
  } catch (e) {
    console.log(e);
    return { data: null, error: e };
  }
}
