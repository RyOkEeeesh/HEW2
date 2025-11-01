import "server-only";
import { relations } from "drizzle-orm";
import { pgTable, integer } from "drizzle-orm/pg-core";
import { users } from "./users";
import { productDetails } from "./products";

export const favorite = pgTable("T_favorites", {
  favoriteID: integer("C_favorite_id").primaryKey().generatedAlwaysAsIdentity(),
  productID: integer("C_product_detail_id")
    .notNull()
    .references(() => productDetails.productDetailID),
  userID: integer("C_user_id")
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
