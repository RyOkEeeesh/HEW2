import { relations } from "drizzle-orm";
import { mysqlTable, int, varchar } from "drizzle-orm/mysql-core";
import { products } from "./products";
export const tags = mysqlTable("T_tags", {
  tagID: int("C_tag_id").autoincrement().primaryKey(),
  categorieID: int("C_categorie_id")
    .notNull()
    .references(() => categories.categoriesID),
  productID: int("C_product_id")
    .notNull()
    .references(() => products.productID),
});
export const categories = mysqlTable("T_categories", {
  categoriesID: int("C_categories_id").autoincrement().primaryKey(),
  name: varchar("C_categories_name").notNull().unique(),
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
