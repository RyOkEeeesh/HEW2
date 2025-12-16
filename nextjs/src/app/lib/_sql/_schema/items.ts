import { relations } from "drizzle-orm";
import { pgTable, integer, decimal, varchar } from "drizzle-orm/pg-core";
import { productDetails } from "./products";
export const object = pgTable("T_items", {
  itemID: integer("C_item_id").primaryKey().generatedAlwaysAsIdentity(),
  amount: integer("C_item_amount").notNull(),
  sizeID: integer("C_size_id")
    .notNull()
    .references(() => size.sizeID),
  materialID: integer("C_material_id")
    .notNull()
    .references(() => material.materialID),
  stock: integer("C_stock").notNull(),
});
export const size = pgTable("T_size", {
  sizeID: integer("C_size_id").primaryKey().generatedAlwaysAsIdentity(),
  width: decimal("C_width", { precision: 5, scale: 2 }).notNull(),
  height: decimal("C_height", { precision: 5, scale: 2 }).notNull(),
  depth: decimal("C_depth", { precision: 5, scale: 2 }).notNull(),
});
export const sizeRelations = relations(size, ({ many }) => ({
  object: many(object),
}));
export const material = pgTable("T_material", {
  materialID: integer("C_material_id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("C_name", { length: 255 }).notNull().unique(),
});
export const materialRelations = relations(material, ({ many }) => ({
  object: many(object),
}));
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
