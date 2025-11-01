import { relations } from "drizzle-orm";
import { date, mysqlTable, int } from "drizzle-orm/mysql-core";
import { users } from "./users";
export const sales = mysqlTable("T_sales", {
  salesID: int("C_sales_id").autoincrement().primaryKey(),
  userID: int("C_user_id")
    .notNull()
    .references(() => users.id),
  saleDate: date("C_sales_date").notNull(),
  deliveryID: int("C_delivery_id").notNull(),
});

export const salesDetails = mysqlTable("T_sales_details", {
  detailsID: int("C_detail_id").autoincrement().primaryKey(),
  salesID: int("C_sales_id")
    .notNull()
    .references(() => sales.salesID),
  quantity: int("C_quantity").notNull(),
  price: int("C_price").notNull(),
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
