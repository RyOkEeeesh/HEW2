/**
 * @fileoverview 謾ｯ謇輔＞髢｢騾｣縺ｮ繝・・繝悶Ν螳夂ｾｩ
 */

import { relations } from "drizzle-orm";
import { mysqlTable, bigint, int } from "drizzle-orm/mysql-core";
import { users } from "./users";
import { paymentMethods } from "./masters";

/**
 * 謾ｯ謇輔＞諠・ｱ繝・・繝悶Ν (T_payments)
 *
 * @description 繝ｦ繝ｼ繧ｶ繝ｼ縺ｮ謾ｯ謇輔＞諠・ｱ繧堤ｮ｡逅・
 */
export const payment = mysqlTable("T_payments", {
  /** 謾ｯ謇輔＞ID - serial().notNull().primaryKey() */
  payment_id: bigint("C_payment_id", { mode: "number", unsigned: true }).notNull().primaryKey().autoincrement(),
  /** 繝ｦ繝ｼ繧ｶ繝ｼID - int().references(users.id) */
  userID: int("C_user_id").references(() => users.id),
  /** 謾ｯ謇輔＞譁ｹ豕肘D - int().references(paymentMethods.paymentID) */
  paymentMethodID: int("C_payment_method_id").references(
    () => paymentMethods.paymentID,
  ),
});

export const paymentRelations = relations(payment, ({ one }) => ({
  user: one(users, {
    fields: [payment.userID],
    references: [users.id],
  }),
  paymentMethod: one(paymentMethods, {
    fields: [payment.paymentMethodID],
    references: [paymentMethods.paymentID],
  }),
}));

