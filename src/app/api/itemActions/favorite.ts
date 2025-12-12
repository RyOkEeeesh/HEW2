"use server";

import { db } from "@/app/lib/_sql/sqlConnect";
import { favorite } from "@/app/lib/_sql/_schema/favorites";
import { products } from "@/app/lib/_sql/_schema/products";
import { users } from "@/app/lib/_sql/_schema/users";
import { and, eq, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getImage } from "../user/utilities/getImage";

export async function toggleFavorite(userId: number, productId: number) {
  console.log("toggleFavorite called", { userId, productId });
  try {
    const existing = await db
      .select()
      .from(favorite)
      .where(
        and(eq(favorite.userID, userId), eq(favorite.productID, productId))
      );

    if (existing.length > 0) {
      await db
        .delete(favorite)
        .where(
          and(eq(favorite.userID, userId), eq(favorite.productID, productId))
        );
      revalidatePath("/like");
      return { liked: false, error: null };
    } else {
      await db.insert(favorite).values({
        userID: userId,
        productID: productId,
      });
      revalidatePath("/like");
      return { liked: true, error: null };
    }
  } catch (err) {
    console.error("Error toggling favorite:", err);
    return { liked: false, error: err };
  }
}

export async function isFavorite(userId: number, productId: number) {
  try {
    const result = await db
      .select()
      .from(favorite)
      .where(
        and(eq(favorite.userID, userId), eq(favorite.productID, productId))
      );
    return { liked: result.length > 0, error: null };
  } catch (err) {
    console.error("Error checking favorite:", err);
    return { liked: false, error: err };
  }
}

export async function getFavorites(userId: number) {
  try {
    const result = await db
      .select({
        favoriteID: favorite.favoriteID,
        product: products,
        creator: users,
      })
      .from(favorite)
      .leftJoin(products, eq(favorite.productID, products.productID))
      .leftJoin(users, eq(products.creatorID, users.id))
      .where(eq(favorite.userID, userId))
      .orderBy(desc(favorite.favoriteID));
    
    // Filter out null products and map to ItemView-like structure
    const items = await Promise.all(
      result
        .filter((r) => r.product !== null && r.creator !== null)
        .map(async (r) => {
          const igResult = await getImage([
            "public",
            "user",
            `${r.product!.creatorID}`,
            `${r.product!.productID}`,
            "main.png",
          ]);
          let image: string = "null";
          if (igResult && igResult.error == null && igResult.data)
            image = igResult.data;

          return {
            ...r.product!,
            creatorName: r.creator!.nickName,
            image: image,
          };
        })
    );

    return { data: items, error: null };
  } catch (err) {
    console.error("Error fetching favorites:", err);
    return { data: [], error: err };
  }
}
