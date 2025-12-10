"use server";

import { db } from "@/app/lib/_sql/sqlConnect";

export async function getSuggestions(query: string) {
  if (!query) return [];

  const terms = query.split(/\s+/);
  const lastTerm = terms[terms.length - 1];

  if (!lastTerm) return [];

  try {
    let results: string[] = [];

    if (lastTerm.startsWith("#")) {
      const tagQuery = lastTerm.slice(1);
      const categoryResults = await db.query.categories.findMany({
        columns: { name: true },
        where: (ca, { like }) => like(ca.name, `%${tagQuery}%`),
        limit: 5,
      });
      results = categoryResults.map((c) => `#${c.name}`);
    } else if (lastTerm.startsWith("@")) {
      const userQuery = lastTerm.slice(1);
      const userResults = await db.query.users.findMany({
        columns: { nickName: true },
        where: (us, { like }) => like(us.nickName, `%${userQuery}%`),
        limit: 5,
      });
      results = userResults.map((u) => `@${u.nickName}`);
    } else {
      const productResults = await db.query.products.findMany({
        columns: { name: true },
        where: (prd, { like }) => like(prd.name, `%${lastTerm}%`),
        limit: 5,
      });
      results = productResults.map((p) => p.name);
    }
    return results;
  } catch (error) {
    console.error("Error fetching suggestions:", error);
    return [];
  }
}
