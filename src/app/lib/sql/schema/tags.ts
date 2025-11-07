import "server-only";
import { relations } from "drizzle-orm";
import { pgTable, integer, varchar } from "drizzle-orm/pg-core";
import { products } from "./products";
export const tags = pgTable("T_tags", {
  tagID: integer("C_tag_id").primaryKey().generatedAlwaysAsIdentity(),
  categorieID: integer("C_categorie_id")
    .notNull()
    .references(() => categories.categoriesID),
  productID: integer("C_product_id")
    .notNull()
    .references(() => products.productID),
});
export const categories = pgTable("T_categories", {
  categoriesID: integer("C_categories_id")
    .primaryKey()
    .generatedAlwaysAsIdentity(),
  name: varchar("C_categories_name", { length: 255 }).notNull().unique(),
});
export const categoriesRelations = relations(categories, ({ many }) => ({
  tag: many(tags),
}));
export const tagsRelations = relations(tags, ({ one }) => ({
  category: one(categories, {
    fields: [tags.categorieID],
    references: [categories.categoriesID],
  }),
  product: one(products, {
    fields: [tags.productID],
    references: [products.productID],
  }),
}));
