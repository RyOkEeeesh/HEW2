/**
 * @fileoverview 蝠・刀髢｢騾｣縺ｮ繝・・繝悶Ν螳夂ｾｩ
 */

import { relations } from "drizzle-orm";
import { date, mysqlTable, bigint, varchar, int } from "drizzle-orm/mysql-core";
import { users } from "./users";

/**
 * 蝠・刀繝・・繝悶Ν (T_products)
 *
 * @description 繝ｦ繝ｼ繧ｶ繝ｼ縺御ｽ懈・縺励◆蝠・刀縺ｮ蝓ｺ譛ｬ諠・ｱ繧堤ｮ｡逅・☆繧九ユ繝ｼ繝悶Ν
 *
 * @example
 * ```typescript
 * // 蝠・刀縺ｮ蜿門ｾ・
 * const allProducts = await db.select().from(products);
 *
 * // 蝠・刀縺ｮ謖ｿ蜈･
 * await db.insert(products).values({
 *   productName: "繧ｪ繝ｪ繧ｸ繝翫ΝT繧ｷ繝｣繝・,
 *   product_description: "縺九▲縺薙＞縺・ョ繧ｶ繧､繝ｳ",
 *   creatorID: 1,
 *   listingDate: new Date(),
 *   categoryID: 1
 * });
 * ```
 *
 * @see {@link productDetails} 蝠・刀縺ｮ隧ｳ邏ｰ諠・ｱ
 * @see {@link categories} 繧ｫ繝・ざ繝ｪ繝ｼ諠・ｱ
 */
export const products = mysqlTable("T_products", {
  /** 蝠・刀ID - serial().notNull().primaryKey() */
  productID: bigint("C_product_id", { mode: "number", unsigned: true }).notNull().primaryKey().autoincrement(),
  /** 蝠・刀蜷・- varchar(255).notNull() */
  productName: varchar("C_product_name", { length: 255 }).notNull(),
  /** 蝠・刀隱ｬ譏・- varchar(255).notNull() */
  product_description: varchar("C_product_description", {
    length: 255,
  }).notNull(),
  /** 菴懈・閠・D - int().references(users.id) */
  creatorID: int("C_creator_id").references(() => users.id),
  /** 蜃ｺ蜩∵律 - date().notNull() */
  listingDate: date("C_listing_date").notNull(),
  /** 繧ｫ繝・ざ繝ｪ繝ｼID - int() */
  categoryID: int("C_category_id"),
});

export const productsRelations = relations(products, ({ one }) => ({
  // tags 繝ｪ繝ｬ繝ｼ繧ｷ繝ｧ繝ｳ縺ｯ tags.ts 縺ｧ螳夂ｾｩ
  creator: one(users, {
    fields: [products.creatorID],
    references: [users.id],
  }),
}));

/**
 * 蝠・刀隧ｳ邏ｰ繝・・繝悶Ν (T_product_details)
 *
 * @description 蝠・刀縺ｨ繧｢繧､繝・Β(迚ｩ)縺ｮ髢｢騾｣諠・ｱ繧堤ｮ｡逅・☆繧九ユ繝ｼ繝悶Ν
 * 蝠・刀縺ｮ萓｡譬ｼ繧・し繧､繧ｺ繝ｻ邏譚舌↑縺ｩ縺ｮ隧ｳ邏ｰ諠・ｱ繧剃ｿ晄戟
 *
 * @example
 * ```typescript
 * // 蝠・刀隧ｳ邏ｰ縺ｮ蜿門ｾ・
 * const details = await db.select().from(productDetails)
 *   .where(eq(productDetails.productID, 1));
 *
 * // 蝠・刀隧ｳ邏ｰ縺ｮ謖ｿ蜈･
 * await db.insert(productDetails).values({
 *   productID: 1,
 *   value: 2980,
 *   object: 5
 * });
 * ```
 *
 * @see {@link products} 蝠・刀蝓ｺ譛ｬ諠・ｱ
 * @see {@link object} 繧｢繧､繝・Β(迚ｩ)諠・ｱ
 */
export const productDetails = mysqlTable("T_product_details", {
  /** 蝠・刀隧ｳ邏ｰID - serial().notNull().primaryKey() */
  productDetailID: bigint("_product_detail_id", { mode: "number", unsigned: true }).autoincrement()
    .notNull()
    
    .primaryKey(),
  /** 蝠・刀ID - int().references(products.productID) */
  productID: int("C_product_id").references(() => products.productID),
  /** 蛟､谿ｵ - int().notNull() */
  value: int("value").notNull(),
  /** 繧｢繧､繝・ΒID - int().notNull() */
  object: int("C_object_id").notNull(),
});

export const productDetailsRelations = relations(productDetails, ({ one }) => ({
  // favorite, object 繝ｪ繝ｬ繝ｼ繧ｷ繝ｧ繝ｳ縺ｯ favorites.ts, items.ts 縺ｧ螳夂ｾｩ
  product: one(products, {
    fields: [productDetails.productID],
    references: [products.productID],
  }),
}));

