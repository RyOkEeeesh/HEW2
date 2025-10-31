/**
 * @fileoverview 驟埼・未騾｣縺ｮ繝・・繝悶Ν螳夂ｾｩ
 */

import { relations } from "drizzle-orm";
import { date, mysqlTable, bigint, varchar, int } from "drizzle-orm/mysql-core";
import { deliveryCompanies, deliveryStatus } from "./masters";
import { sales } from "./sales";

/**
 * 驟埼√ユ繝ｼ繝悶Ν (T_deliveries)
 *
 * @description 驟埼∵ュ蝣ｱ(驟埼∵･ｭ閠・√せ繝・・繧ｿ繧ｹ縲∽ｽ乗園縲∬ｿｽ霍｡逡ｪ蜿ｷ)繧堤ｮ｡逅・
 */
export const delivery = mysqlTable("T_deliveries", {
  /** 驟埼！D - serial().notNull().primaryKey() */
  deliveryID: bigint("C_delivery_id", { mode: "number", unsigned: true }).notNull().primaryKey().autoincrement(),
  /** 驟埼∵･ｭ閠・D - int().notNull().references(deliveryCompanies.deliveryCompanyID) */
  deliveryCompanyID: int("C_delivery_company_id")
    .notNull()
    .references(() => deliveryCompanies.deliveryCompanyID),
  /** 驟埼√せ繝・・繧ｿ繧ｹID - int().notNull().references(deliveryStatus.deliveryStatusID) */
  deliveryStatusID: int("C_delivery_status_id")
    .notNull()
    .references(() => deliveryStatus.deliveryStatusID),
  /** 驟埼∝・菴乗園 - varchar(255).notNull() */
  destinationAddress: varchar("C_destination_address", {
    length: 255,
  }).notNull(),
  /** 霑ｽ霍｡逡ｪ蜿ｷ - varchar(255).notNull() */
  trackingNumber: varchar("C_tracking_number", { length: 255 }).notNull(),
  /** 驟埼∵律 - date().notNull() */
  deliveryDate: date("C_delivery_date").notNull(),
});

export const deliveryRelations = relations(delivery, ({ one }) => ({
  sales: one(sales),
  deliveryStatus: one(deliveryStatus, {
    fields: [delivery.deliveryStatusID],
    references: [deliveryStatus.deliveryStatusID],
  }),
  deliveryCompanies: one(deliveryCompanies, {
    fields: [delivery.deliveryCompanyID],
    references: [deliveryCompanies.deliveryCompanyID],
  }),
}));

