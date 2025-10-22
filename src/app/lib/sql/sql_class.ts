"use server";
import { relations } from "drizzle-orm";
import {
  date,
  mysqlTable,
  serial,
  varchar,
  text,
  int,
} from "drizzle-orm/mysql-core";

//ユーザ
export const users = mysqlTable("T_users", {
  id: serial("C_user_id").notNull().primaryKey().autoincrement(),
  name: varchar("C_full_name", { length: 255 }),
  nickName: varchar("C_nickname", { length: 255 }).unique().notNull(),
  email: varchar("C_email", { length: 255 }).unique().notNull(),
  password: varchar("C_password", { length: 255 }).notNull(),
  birthday: date("C_birth_date"),
  phone: varchar("C_phone_number", { length: 20 }),
  introduction: text("C_introduction"),
  prefecture: int("C_prefecture_id").references(() => prefectures.prefectureID),
});

export const ManyUsersRelations = relations(users, ({ many }) => ({
  follows: many(follows),
}));
export const OneUsersRelations = relations(users, ({ one }) => ({
  prefectures: one(prefectures, {
    fields: [users.prefecture],
    references: [prefectures.prefectureID],
  }),
  follows: one(follows),
  payment: one(payment),
}));

//フォロー
export const follows = mysqlTable("T_follows", {
  followUserID: int("C_follow_id").references(() => users.id),
  user: int("C_follow_id").references(() => users.id),
});

export const oneFollowsRelations = relations(follows, ({ one }) => ({
  user: one(users, {
    fields: [follows.user],
    references: [users.id],
  }),
}));
export const manyFollowsRelations = relations(follows, ({ many }) => ({
  followUserID: many(users),
}));
//支払い区分
export const paymentMethods = mysqlTable("T_payment_methods", {
  paymentID: serial("C_payment_method_id").notNull().autoincrement(),
  paymentName: varchar("C_method_name", { length: 255 }).notNull().unique(),
});
export const paymentMethodsRelations = relations(
  paymentMethods,
  ({ many }) => ({
    payments: many(payment),
  }),
);
//支払い方法
export const payment = mysqlTable("T_payments", {
  payment_id: serial("C_payment_id").notNull().primaryKey().autoincrement(),
  userID: int("C_user_id").references(() => users.id),
  paymentMethodID: int("C_payment_method_id").references(
    () => paymentMethods.paymentID,
  ),
  paymentTypeID: int("C_payment_type_id"), //!←いらなくね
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

//都道府県
export const prefectures = mysqlTable("T_prefectures", {
  prefectureID: serial("C_prefecture_id")
    .notNull()
    .primaryKey()
    .autoincrement(),
  name: varchar("C_prefecture_name", { length: 255 }).notNull(),
});
export const prefecturesRelations = relations(prefectures, ({ many }) => ({
  users: many(users),
}));
//商品
export const products = mysqlTable("T_products", {
  productID: serial("C_product_id").notNull().autoincrement().primaryKey(),
  productName: varchar("C_product_name", { length: 255 }).notNull(),
  product_description: varchar("C_product_description", {
    length: 255,
  }).notNull(),
  creatorID: int("C_creator_id").references(() => users.id),
  listingDate: date("C_listing_date").notNull(),
  categoryID: int("C_category_id").references(() => categories.categoryID),
});
export const productsRelations = relations(products, ({ one }) => ({
  categorie: one(categories, {
    fields: [products.categoryID],
    references: [categories.categoryID],
  }),
}));
//カテゴリー
export const categories = mysqlTable("T_categories", {
  categoryID: serial("C_category_id").notNull().primaryKey().autoincrement(),
  categoryName: varchar("C_category_name").notNull().unique(),
});
export const categoriesRelations = relations(categories, ({ many }) => ({
  product: many(categories),
}));
//タグ

//商品詳細
//物のお気に入り
