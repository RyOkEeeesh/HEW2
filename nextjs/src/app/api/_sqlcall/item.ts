"use server";
import "server-only";
<<<<<<< HEAD
import { products, sales, users } from "@/app/lib/_sql/_schema";
import { db } from "@/app/lib/_sql/sqlConnect";
import { eq } from "drizzle-orm";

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
=======
import {
  categories,
  productDetails,
  products,
  tags,
  users,
} from "@/app/lib/_sql/_schema";
import { db } from "@/app/lib/_sql/sqlConnect";
import { and, eq, like, inArray } from "drizzle-orm";

export async function getItemsByUserId(params: { id: number }) {
>>>>>>> origin/development_branch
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
<<<<<<< HEAD
=======
export async function getItemByUserAndProductName(params: {
  name: string;
  productName: string;
}) {
  try {
    const result = await db
      .select()
      .from(products)
      .leftJoin(users, eq(users.id, products.creatorID))
      .where(
        and(
          eq(users.nickName, params.name),
          eq(products.name, params.productName),
        ),
      );
    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
export async function getProductDetailsById(params: { id: number }) {
  try {
    const result = await db
      .select()
      .from(productDetails)
      .where(eq(productDetails.productDetailID, params.id));
    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
export async function getUserByProductDetailId(params: { id: number }) {
  try {
    const result = await db
      .select({ user: users })
      .from(productDetails)
      .leftJoin(products, eq(productDetails.productID, products.productID))
      .leftJoin(users, eq(products.creatorID, users.id))
      .where(eq(productDetails.productDetailID, params.id));
    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
export async function getItemTags(params: { productID: number }) {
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
export async function getProductByDetailId(params: { id: number }) {
  try {
    const result = await db
      .select()
      .from(productDetails)
      .where(eq(productDetails.productDetailID, params.id));
    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
export async function findProductDetails(params: {
  productID: number;
  objectID: number;
}) {
  try {
    const result = await db
      .select()
      .from(productDetails)
      .where(
        and(
          eq(productDetails.productID, params.productID),
          eq(productDetails.object, params.objectID),
        ),
      );
    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err };
  }
}
export async function createProductDetails(params: {
  productID: number;
  objectID: number;
}) {
  try {
    const result = await db
      .insert(productDetails)
      .values({ object: params.objectID, productID: params.productID })
      .returning();
    return { data: result[0], error: null };
  } catch (err) {
    console.log(err);
    return { data: null, error: err };
  }
}

export async function getProductDetailsWithItems(params: {
  productID: number;
}) {
  try {
    const result = await db
      .select()
      .from(productDetails)
      .where(eq(productDetails.productID, params.productID));
    return { data: result, error: null };
  } catch (err) {
    console.error("Error fetching product details with items:", err);
    return { data: null, error: err };
  }
}
export async function getItem({
  offset = 0,
  limit = 100,
  search = undefined,
  StrictUser = false,
  StrictTag = false,
}: {
  offset?: number;
  limit?: number;
  search?: string;
  StrictUser?: boolean;
  StrictTag?: boolean;
}) {
  try {
    const conditions = [];

    if (search) {
      const terms = search.split(/\s+/).filter((t) => t.trim() !== "");
      for (const term of terms) {
        if (term.startsWith("@")) {
          const userQuery = term.slice(1);
          conditions.push(
            inArray(
              products.creatorID,
              db
                .select({ id: users.id })
                .from(users)
                .where(
                  StrictUser
                    ? eq(users.nickName, userQuery)
                    : like(users.nickName, `%${userQuery}%`),
                ),
            ),
          );
        } else if (term.startsWith("#")) {
          const tagQuery = term.slice(1);
          conditions.push(
            inArray(
              products.productID,
              db
                .select({ id: tags.productID })
                .from(tags)
                .leftJoin(
                  categories,
                  eq(tags.categorieID, categories.categoriesID),
                )
                .where(
                  StrictTag
                    ? eq(categories.name, tagQuery)
                    : like(categories.name, `%${tagQuery}%`),
                ),
            ),
          );
        } else {
          conditions.push(like(products.name, `%${term}%`));
        }
      }
    }

    let query = db.select().from(products).$dynamic();

    if (conditions.length > 0) query = query.where(and(...conditions));

    const result = await query.offset(offset).limit(limit);
    return { data: result, error: null };
  } catch (err) {
    console.log(err);
    return { data: null, error: err };
  }
}
>>>>>>> origin/development_branch
