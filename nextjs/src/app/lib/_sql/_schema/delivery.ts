import { relations, sql } from "drizzle-orm";
import { date, pgTable, varchar, integer, uuid } from "drizzle-orm/pg-core";
import { sales } from "./sales";

export const delivery = pgTable("T_delivery", {
  deliveryID: uuid("C_delivery_id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  salesID: integer("C_sales_id")
    .notNull()
    .references(() => sales.salesID)
    .unique(),
  companyID: integer("C_delivery_company_id")
    .notNull()
    .references(() => deliveryCompany.companyID),
  status: integer("C_delivery_status_id")
    .notNull()
    .references(() => deliveryStatus.statusID),
  address: varchar("C_destination_address", {
    length: 255,
  }).notNull(),
  name: varchar("C_delivery_name", { length: 255 }).notNull(),
  postNumber: varchar("C_delivery_post_number", { length: 6 }).notNull(),
  phoneNumber: varchar("C_delivary_phone_number", { length: 11 }).notNull(),

  trackingNumber: varchar("C_tracking_number", { length: 255 }),
  deliveryDate: date("C_delivery_date"),
});

export const deliveryStatus = pgTable("T_delivery_status", {
  statusID: integer("C_status_id").primaryKey().generatedAlwaysAsIdentity(),
  status: varchar("C_status", { length: 255 }).notNull().unique(),
});
export const deliveryStatusRelations = relations(
  deliveryStatus,
  ({ many }) => ({
    delivery: many(delivery),
  }),
);

export const deliveryCompany = pgTable("T_delivery_company", {
  companyID: integer("C_company_id").primaryKey().generatedAlwaysAsIdentity(),
  companyName: varchar("C_company_name", { length: 255 }),
  value: integer("C_value"),
});
export const deliveryCompanyRelations = relations(
  deliveryCompany,
  ({ many }) => ({
    delivery: many(delivery),
  }),
);

export const deliveryRelations = relations(delivery, ({ one }) => ({
  sales: one(sales, {
    fields: [delivery.salesID],
    references: [sales.salesID],
  }),
  status: one(deliveryStatus, {
    fields: [delivery.status],
    references: [deliveryStatus.statusID],
  }),
  companyID: one(deliveryCompany, {
    fields: [delivery.companyID],
    references: [deliveryCompany.companyID],
  }),
}));
