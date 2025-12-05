"use server";

import { categories, products, users } from "@/app/lib/_sql/_schema";
import { db } from "@/app/lib/_sql/sqlConnect";
import { like, sql } from "drizzle-orm";

export async function getSuggestions(query: string) {
  if (!query) return [];

  const terms = query.split(/\s+/);
  const lastTerm = terms[terms.length - 1];

  if (!lastTerm) return [];

  try {
    let results: string[] = [];

    if (lastTerm.startsWith("#")) {
      const tagQuery = lastTerm.slice(1);
      const categoryResults = await db
        .select({ name: categories.name })
        .from(categories)
        .where(like(categories.name, `%${tagQuery}%`))
        .limit(5);
      results = categoryResults.map((c) => `#${c.name}`);
    } else if (lastTerm.startsWith("@")) {
      const userQuery = lastTerm.slice(1);
      const userResults = await db
        .select({ nickName: users.nickName })
        .from(users)
        .where(like(users.nickName, `%${userQuery}%`))
        .limit(5);
      results = userResults.map((u) => `@${u.nickName}`);
    } else {
      const productResults = await db
        .selectDistinct({ name: products.name })
        .from(products)
        .where(like(products.name, `%${lastTerm}%`))
        .limit(5);
      results = productResults.map((p) => p.name);
    }
    return results;
  } catch (error) {
    console.error("Error fetching suggestions:", error);
    return [];
  }
}
