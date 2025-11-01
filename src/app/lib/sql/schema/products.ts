import { relations } from "drizzle-orm";
import { date, mysqlTable, varchar, int } from "drizzle-orm/mysql-core";
import { users } from "./users";
import { tags } from "./tags";

export const products = mysqlTable("T_products", {
  productID: int("C_product_id").autoincrement().primaryKey(),
  name: varchar("C_product_name", { length: 255 }).notNull(),
  description: varchar("C_product_description", {
    length: 255,
  }).notNull(),
  creatorID: int("C_creator_id").references(() => users.id),
  listingDate: date("C_listing_date").notNull(),
});

export const productsRelations = relations(products, ({ one, many }) => ({
  tag: many(tags),
  productDetails: many(productDetails),
  creatorID: one(users, {
    fields: [products.creatorID],
    references: [users.id],
  }),
}));

export const productDetails = mysqlTable("T_product_details", {
  productDetailID: int("_product_detail_id").autoincrement().primaryKey(),
  productID: int("C_product_id").references(() => products.productID),
  value: int("value").notNull(),
  object: int("C_object_id").notNull(),
});

export const productDetailsRelations = relations(productDetails, ({ one }) => ({
  product: one(products, {
    fields: [productDetails.productID],
    references: [products.productID],
  }),
}));
