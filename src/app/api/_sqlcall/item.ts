"use server";
import "server-only";
import {
  categories,
  productDetails,
  products,
  tags,
  users,
} from "@/app/lib/_sql/_schema";
import { db } from "@/app/lib/_sql/sqlConnect";
import { and, eq, exists, like, or, sql } from "drizzle-orm";

export async function getItemsByUserId(params: { id: number }) {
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
  search,
}: {
  offset?: number;
  limit?: number;
  search?: string;
}) {
  try {
    const conditions: any[] = [];

    if (search) {
      const terms = search.split(/\s+/).filter((term) => term.length > 0);

      for (const term of terms) {
        if (term.startsWith("#")) {
          const tagSearch = term.slice(1);
          conditions.push(
            exists(
              db
                .select()
                .from(tags)
                .leftJoin(
                  categories,
                  eq(tags.categorieID, categories.categoriesID),
                )
                .where(
                  and(
                    eq(tags.productID, products.productID),
                    like(categories.name, `%${tagSearch}%`),
                  ),
                ),
            ),
          );
        } else if (term.startsWith("@")) {
          const userSearch = term.slice(1);
          conditions.push(
            exists(
              db
                .select()
                .from(users)
                .where(
                  and(
                    eq(users.id, products.creatorID),
                    like(users.nickName, `%${userSearch}%`),
                  ),
                ),
            ),
          );
        } else {
          conditions.push(like(products.name, `%${term}%`));
        }
      }
    }

    let query = db.select().from(products);

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    const result = await query.offset(offset).limit(limit);
    return { data: result, error: null };
  } catch (err) {
    console.log(err);
    return { data: null, error: err };
  }
}
