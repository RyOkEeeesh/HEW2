/**
 * @fileoverview 繧｢繧､繝・Β(迚ｩ)髢｢騾｣縺ｮ繝・・繝悶Ν螳夂ｾｩ
 */

import { relations } from "drizzle-orm";
import { mysqlTable, bigint, int } from "drizzle-orm/mysql-core";
import { size, material } from "./masters";
import { productDetails } from "./products";

/**
 * 繧｢繧､繝・Β(迚ｩ)繝・・繝悶Ν (T_items)
 *
 * @description 螳滄圀縺ｮ迚ｩ逅・噪縺ｪ繧｢繧､繝・Β縺ｮ諠・ｱ(繧ｵ繧､繧ｺ縲∫ｴ譚舌∝惠蠎ｫ)繧堤ｮ｡逅・
 */
export const object = mysqlTable("T_items", {
  /** 繧｢繧､繝・ΒID - serial().notNull().primaryKey() */
  itemID: bigint("C_item_id", { mode: "number", unsigned: true }).notNull().primaryKey().autoincrement(),
  /** 繧ｵ繧､繧ｺID - int().notNull().references(size.sizeID) */
  sizeID: int("C_size_id")
    .notNull()
    .references(() => size.sizeID),
  /** 邏譚蝕D - int().notNull().references(material.materialID) */
  materialID: int("C_material_id")
    .notNull()
    .references(() => material.materialID),
  /** 蝨ｨ蠎ｫ謨ｰ - int().notNull() */
  stock: int("C_stock").notNull(),
});

export const objectRelations = relations(object, ({ one, many }) => ({
  size: one(size, {
    fields: [object.sizeID],
    references: [size.sizeID],
  }),
  material: one(material, {
    fields: [object.materialID],
    references: [material.materialID],
  }),
  productDetails: many(productDetails),
}));

