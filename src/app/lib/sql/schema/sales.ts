/**
 * @fileoverview 螢ｲ荳企未騾｣縺ｮ繝・・繝悶Ν螳夂ｾｩ
 */

import { relations } from "drizzle-orm";
import { date, mysqlTable, bigint, int } from "drizzle-orm/mysql-core";
import { users } from "./users";

/**
 * 螢ｲ荳翫ユ繝ｼ繝悶Ν (T_sales)
 *
 * @description 螢ｲ荳翫・蝓ｺ譛ｬ諠・ｱ(繝ｦ繝ｼ繧ｶ繝ｼ縲∵律莉倥・・騾・繧堤ｮ｡逅・
 */
export const sales = mysqlTable("T_sales", {
  /** 螢ｲ荳蟹D - serial().notNull().primaryKey() */
  salesID: bigint("C_sales_id", { mode: "number", unsigned: true }).notNull().primaryKey().autoincrement(),
  /** 繝ｦ繝ｼ繧ｶ繝ｼID - serial().notNull().references(users.id) */
  userID: bigint("C_user_id", { mode: "number", unsigned: true }).autoincrement()
    .notNull()
    .references(() => users.id),
  /** 螢ｲ荳頑律 - date().notNull() */
  saleDate: date("C_sales_date").notNull(),
  /** 驟埼！D - int().notNull() */
  deliveryID: int("C_delivery_id").notNull(),
});

export const salesRelations = relations(sales, ({ many }) => ({
  salesDetails: many(salesDetails),
  // delivery 繝ｪ繝ｬ繝ｼ繧ｷ繝ｧ繝ｳ縺ｯ delivery.ts 縺ｧ螳夂ｾｩ
}));

/**
 * 螢ｲ荳頑・邏ｰ繝・・繝悶Ν (T_sales_details)
 *
 * @description 螢ｲ荳翫・隧ｳ邏ｰ諠・ｱ(蝠・刀縲∵焚驥上∽ｾ｡譬ｼ)繧堤ｮ｡逅・
 */
export const salesDetails = mysqlTable("T_sales_details", {
  /** 譏守ｴｰID - serial().notNull().primaryKey() */
  detailsID: bigint("C_detail_id", { mode: "number", unsigned: true }).notNull().primaryKey().autoincrement(),
  /** 螢ｲ荳蟹D - int().notNull().references(sales.salesID) */
  salesID: int("C_sales_id")
    .notNull()
    .references(() => sales.salesID),
  /** 謨ｰ驥・- int().notNull() */
  quantity: int("C_quantity").notNull(),
  /** 萓｡譬ｼ - int().notNull() */
  price: int("C_price").notNull(),
});

export const salesDetailsRelations = relations(salesDetails, ({ one }) => ({
  sales: one(sales, {
    fields: [salesDetails.salesID],
    references: [sales.salesID],
  }),
}));

