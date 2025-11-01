import { relations } from "drizzle-orm";
import { mysqlTable, int, decimal, varchar } from "drizzle-orm/mysql-core";
import { productDetails } from "./products";
export const object = mysqlTable("T_items", {
  itemID: int("C_item_id").autoincrement().primaryKey(),
  sizeID: int("C_size_id")
    .notNull()
    .references(() => size.sizeID),
  materialID: int("C_material_id")
    .notNull()
    .references(() => material.materialID),
  stock: int("C_stock").notNull(),
});
export const size = mysqlTable("T_size", {
  sizeID: int("C_size_id").autoincrement().primaryKey(),
  width: decimal("C_width", { precision: 5, scale: 2 }),
  height: decimal("C_height", { precision: 5, scale: 2 }),
  depth: decimal("C_depth", { precision: 5, scale: 2 }),
});
export const sizeRelations = relations(size, ({ many }) => ({
  object: many(object),
}));
export const material = mysqlTable("T_material", {
  materialID: int("C_material_id").autoincrement().primaryKey(),
  name: varchar("C_name", { length: 255 }).unique(),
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
