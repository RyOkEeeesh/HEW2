"use server";
import "server-only";
import { productDetails, sales, salesDetails } from "@/app/lib/_sql/_schema";
import { db } from "@/app/lib/_sql/sqlConnect";
import { eq, and, not } from "drizzle-orm";
export async function createOrder(params: { deliveryID: number }) {}

export async function getOrderHistory(params: { id: number }) {
  try {
    const result = await db
      .select()
      .from(sales)
      .where(eq(sales.userID, params.id));

    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
