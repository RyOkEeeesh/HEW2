import "server-only";
import { relations } from "drizzle-orm";
import { date, pgTable, integer } from "drizzle-orm/pg-core";
import { users } from "./users";
export const sales = pgTable("T_sales", {
  salesID: integer("C_sales_id").primaryKey().generatedAlwaysAsIdentity(),
  userID: integer("C_user_id")
    .notNull()
    .references(() => users.id),
  saleDate: date("C_sales_date").notNull(),
  deliveryID: integer("C_delivery_id").notNull(),
});

export const salesDetails = pgTable("T_sales_details", {
  detailsID: integer("C_detail_id").primaryKey().generatedAlwaysAsIdentity(),
  salesID: integer("C_sales_id")
    .notNull()
    .references(() => sales.salesID),
  quantity: integer("C_quantity").notNull(),
  price: integer("C_price").notNull(),
});

export const salesDetailsRelations = relations(salesDetails, ({ one }) => ({
  sales: one(sales, {
    fields: [salesDetails.salesID],
    references: [sales.salesID],
  }),
}));
export const salesRelations = relations(sales, ({ many, one }) => ({
  salesDetails: many(salesDetails),
  user: one(users, {
    fields: [sales.userID],
    references: [users.id],
  }),
}));
