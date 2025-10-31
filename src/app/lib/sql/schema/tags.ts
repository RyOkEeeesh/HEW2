/**
 * @fileoverview 繧ｿ繧ｰ髢｢騾｣縺ｮ繝・・繝悶Ν螳夂ｾｩ
 */

import { relations } from "drizzle-orm";
import { mysqlTable, bigint, int } from "drizzle-orm/mysql-core";
import { categories } from "./masters";
import { products } from "./products";

/**
 * 繧ｿ繧ｰ繝槭せ繧ｿ繝・・繝悶Ν (T_tags)
 *
 * @description 蝠・刀縺ｫ莉倥￠繧九ち繧ｰ諠・ｱ繧堤ｮ｡逅・
 */
export const tags = mysqlTable("T_tags", {
  /** 繧ｿ繧ｰID - serial().notNull().primaryKey() */
  tagID: bigint("C_tag_id", { mode: "number", unsigned: true }).notNull().primaryKey().autoincrement(),
  /** 繧ｫ繝・ざ繝ｪ繝ｼID - int().notNull().references(categories.categoryID) */
  categorieID: int("C_categorie_id")
    .notNull()
    .references(() => categories.categoryID),
  /** 蝠・刀ID - int().notNull().references(products.productID) */
  productID: int("C_product_id")
    .notNull()
    .references(() => products.productID),
});

export const tagsRelations = relations(tags, ({ one }) => ({
  category: one(categories, {
    fields: [tags.categorieID],
    references: [categories.categoryID],
  }),
  product: one(products, {
    fields: [tags.productID],
    references: [products.productID],
  }),
}));

