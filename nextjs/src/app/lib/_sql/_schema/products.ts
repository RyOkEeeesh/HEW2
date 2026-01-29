import { relations, sql } from "drizzle-orm";
import {
  date,
  pgTable,
  varchar,
  integer,
  boolean,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { tags } from "./tags";
import { object } from "./items";
import { salesDetails } from "./sales";
export const products = pgTable("T_products", {
  productID: integer("C_product_id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("C_product_name", { length: 255 }).notNull().unique(),
  description: varchar("C_product_description", {
    length: 255,
  }).notNull(),
  creatorID: integer("C_creator_id")
    .references(() => users.id)
    .notNull(),
  listingDate: date("C_listing_date").notNull(),
  amount: integer("C_amount"),
  isShare: boolean("C_is_share").notNull(),
  productImageCount: integer("C_image_count"),
  publicID: uuid("C_public_id").defaultRandom().notNull().unique(),
});

export const productsRelations = relations(products, ({ one, many }) => ({
  tag: many(tags),
  productDetails: many(productDetails),
  creatorID: one(users, {
    fields: [products.creatorID],
    references: [users.id],
  }),
}));

export const productDetails = pgTable("T_product_details", {
  productDetailID: integer("C_product_detail_id")
    .primaryKey()
    .generatedAlwaysAsIdentity(),
  productID: integer("C_product_id")
    .notNull()
    .references(() => products.productID),
  object: integer("C_object_id")
    .notNull()
    .references(() => object.itemID),
});

export const productDetailsRelations = relations(
  productDetails,
  ({ one, many }) => ({
    productDetailID: many(salesDetails),
    object: one(object, {
      fields: [productDetails.object],
      references: [object.itemID],
    }),
    product: one(products, {
      fields: [productDetails.productID],
      references: [products.productID],
    }),
  }),
);
