import "server-only";
import { relations } from "drizzle-orm";
import { pgTable, varchar, integer } from "drizzle-orm/pg-core";
import { users } from "./users";

export const payment = pgTable("T_payments", {
  payment_id: integer("C_payment_id").primaryKey().generatedAlwaysAsIdentity(),
  userID: integer("C_user_id").references(() => users.id),
  paymentMethodID: integer("C_payment_method_id").references(
    () => paymentMethods.paymentID,
  ),
});

export const paymentMethods = pgTable("T_payment_methods", {
  paymentID: integer("C_payment_method_id")
    .primaryKey()
    .generatedAlwaysAsIdentity(),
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
