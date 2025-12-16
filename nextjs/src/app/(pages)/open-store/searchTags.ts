"use server";

import { db } from "@/app/lib/_sql/sqlConnect";
import { categories } from "@/app/lib/_sql/_schema";
import { like } from "drizzle-orm";

export async function searchTagsAction(query: string) {
  if (!query || query.length < 1) return [];

  try {
    const results = await db
      .select({ name: categories.name })
      .from(categories)
      .where(like(categories.name, `%${query}%`))
      .limit(10);

    return results.map((r) => r.name);
  } catch (error) {
    console.error("Error searching tags:", error);
    return [];
  }
}
