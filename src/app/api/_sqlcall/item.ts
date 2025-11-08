"use server";
import "server-only";
import {
  categories,
  products,
  sales,
  tags,
  users,
} from "@/app/lib/_sql/_schema";
import { db } from "@/app/lib/_sql/sqlConnect";
import { and, eq } from "drizzle-orm";

// シード値を使った疑似乱数生成器
function seededRandom(seed: number) {
  let state = seed;
  return function () {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

// シード値付きFisher-Yatesシャッフル
function seededShuffle<T>(array: T[], seed: number): T[] {
  const shuffled = [...array];
  const random = seededRandom(seed);

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

export async function getItems(params?: {
  seed?: number;
  offset?: number;
  limit: number;
}) {
  try {
    const result = await db.select().from(products);

    // シード値を使ってシャッフル（デフォルトは日付ベース）
    const seed = params?.seed ?? new Date().setHours(0, 0, 0, 0);
    const shuffled = seededShuffle(result, seed);

    const offset = params?.offset ?? 0;
    const limit = params?.limit ?? shuffled.length;
    const paginatedResult = shuffled.slice(offset, offset + limit);

    console.log("Query result:", paginatedResult);
    return { data: paginatedResult, seed: seed };
  } catch (error) {
    console.error("Error fetching items:", error);
    throw error;
  }
}

export async function getItemByUserID(params: { id: number }) {
  try {
    const result = await db
      .select()
      .from(products)
      .where(eq(products.creatorID, params.id));
    return { data: result, error: null };
  } catch (err) {
    console.log(err);
  }
}
export async function getItemByUserNameAndProductName(params: {
  name: string;
  productName: string;
}) {
  try {
    const result = await db
      .select()
      .from(products)
      .leftJoin(users, eq(users.id, products.creatorID))
      .where(
        and(eq(users.nickName, params.name), eq(products.name, params.productName)),
      );
    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
export async function getTagByItemID(params: { productID: number }) {
  try {
    const result = await db
      .select()
      .from(tags)
      .leftJoin(categories, eq(tags.categorieID, categories.categoriesID))
      .where(eq(tags.productID, params.productID));
    return { data: result, error: null };
  } catch (err) {
    console.error("Error fetching tags:", err);
    return { data: null, error: err };
  }
}
