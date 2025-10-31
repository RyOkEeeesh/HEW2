/**
 * @fileoverview お気に入り関連のチE�Eブル定義
 */

import { relations } from "drizzle-orm";
import { mysqlTable, bigint, int } from "drizzle-orm/mysql-core";
import { users } from "./users";
import { productDetails } from "./products";

/**
 * お気に入りテーブル (T_favorites)
 *
 * @description ユーザーがお気に入りに追加した啁E��を管琁E
 */
export const favorite = mysqlTable("T_favorites", {
  /** お気に入りID - serial().notNull().primaryKey() */
  favoriteID: bigint("C_favorite_id", { mode: "number", unsigned: true }).notNull().primaryKey().autoincrement(),
  /** 啁E��詳細ID - int().notNull().references(productDetails.productDetailID) */
  productID: int("C_product_detail_id")
    .notNull()
    .references(() => productDetails.productDetailID),
  /** ユーザーID - int().notNull().references(users.id) */
  userID: int("C_user_id")
    .notNull()
    .references(() => users.id),
});

export const favoriteRelations = relations(favorite, ({ one }) => ({
  user: one(users, {
    fields: [favorite.userID],
    references: [users.id],
  }),
  products: one(productDetails, {
    fields: [favorite.productID],
    references: [productDetails.productDetailID],
  }),
}));

