import { relations } from "drizzle-orm";
import { mysqlTable, varchar, int } from "drizzle-orm/mysql-core";
import { users } from "./users";

export const payment = mysqlTable("T_payments", {
  payment_id: int("C_payment_id").autoincrement().primaryKey(),
  userID: int("C_user_id").references(() => users.id),
  paymentMethodID: int("C_payment_method_id").references(
    () => paymentMethods.paymentID,
  ),
});

export const paymentMethods = mysqlTable("T_payment_methods", {
  paymentID: int("C_payment_method_id").notNull().primaryKey(),
  paymentName: varchar("C_method_name", { length: 255 }).notNull().unique(),
});
export const paymentMethodsRelations = relations(
  paymentMethods,
  ({ many }) => ({
    payment: many(payment),
  }),
);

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
