import { relations } from "drizzle-orm";
import { mysqlTable, int } from "drizzle-orm/mysql-core";
import { users } from "./users";
import { productDetails } from "./products";

export const favorite = mysqlTable("T_favorites", {
  favoriteID: int("C_favorite_id").autoincrement().primaryKey(),
  productID: int("C_product_detail_id")
    .notNull()
    .references(() => productDetails.productDetailID),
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
