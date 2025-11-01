import { relations } from "drizzle-orm";
import { date, mysqlTable, varchar, int } from "drizzle-orm/mysql-core";

export const delivery = mysqlTable("T_delivery", {
  deliveryID: int("C_delivery_id").primaryKey().autoincrement(),
  companyID: int("C_delivery_company_id")
    .notNull()
    .references(() => deliveryCompany.companyID),
  status: int("C_delivery_status_id")
    .notNull()
    .references(() => deliveryStatus.statusID),
  address: varchar("C_destination_address", {
    length: 255,
  }).notNull(),
  trackingNumber: varchar("C_tracking_number", { length: 255 }),
  deliveryDate: date("C_delivery_date"),
});

export const deliveryStatus = mysqlTable("T_delivery_status", {
  statusID: int("C_status_id").autoincrement().primaryKey(),
  status: varchar("C_status", { length: 255 }).notNull().unique(),
});
export const deliveryStatusRelations = relations(
  deliveryStatus,
  ({ many }) => ({
    delivery: many(delivery),
  }),
);

export const deliveryCompany = mysqlTable("T_delivery_company", {
  companyID: int("C_company_id").autoincrement().primaryKey(),
  companyName: varchar("C_company_name", { length: 255 }),
});
export const deliveryCompanyRelations = relations(
  deliveryCompany,
  ({ many }) => ({
    delivery: many(delivery),
  }),
);

export const deliveryRelations = relations(delivery, ({ one }) => ({
  status: one(deliveryStatus, {
    fields: [delivery.status],
    references: [deliveryStatus.statusID],
  }),
  companyID: one(deliveryCompany, {
    fields: [delivery.companyID],
    references: [deliveryCompany.companyID],
  }),
}));
