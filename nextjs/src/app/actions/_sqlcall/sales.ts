"use server";
import "server-only";
import { sales } from "@/app/lib/_sql/_schema";
import { readDatabase } from "@/app/lib/_sql/sqlConnect";
import { eq } from "drizzle-orm";
// export async function createOrder(params: { deliveryID: number }) {}

export async function getOrderHistory(params: { id: number }) {
>>>>>>> origin/development_branch
  try {
    const result = await readDatabase
      .select()
      .from(sales)
      .where(eq(sales.userID, params.id));

    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
