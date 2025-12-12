import { relations } from "drizzle-orm";
import { pgTable, integer } from "drizzle-orm/pg-core";
import { users } from "./users";
import { products } from "./products";

export const favorite = pgTable("T_favorites", {
  favoriteID: integer("C_favorite_id").primaryKey().generatedAlwaysAsIdentity(),
  productID: integer("C_product_id")
    .notNull()
    .references(() => products.productID),
  userID: integer("C_user_id")
    .notNull()
    .references(() => users.id),
});

export const favoriteRelations = relations(favorite, ({ one }) => ({
  user: one(users, {
    fields: [favorite.userID],
    references: [users.id],
  }),
  products: one(products, {
    fields: [favorite.productID],
    references: [products.productID],
  }),
}));
