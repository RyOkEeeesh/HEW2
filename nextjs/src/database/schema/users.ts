import { relations } from "drizzle-orm";
import { date, pgTable, varchar, integer } from "drizzle-orm/pg-core";
import { favorite } from "./favorites";
import { follows } from "./follows";
import { payment } from "./payment";
import { sales } from "./sales";

export const users = pgTable("T_users", {
  id: integer("C_user_id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("C_full_name", { length: 255 }),
  nickName: varchar("C_nickname", { length: 255 }).notNull().unique(),
  email: varchar("C_email", { length: 255 }).notNull().unique(),
  password: varchar("C_password", { length: 255 }).notNull(),
  birthday: date("C_birth_date"),
  phone: varchar("C_phone_number", { length: 20 }),
  introduction: varchar("C_introduction", { length: 255 }),
  likeDelivery: integer("C_like_delivery_company"),
  prefecture: integer("C_prefecture_id").references(
    () => prefectures.prefectureID,
  ),
  avatorImage:varchar("C_avator",{length:255}).default("default/userIcon1.png")
});
export const prefectures = pgTable("T_prefectures", {
  prefectureID: integer("C_prefecture_id")
    .primaryKey()
    .generatedAlwaysAsIdentity(),
  name: varchar("C_prefecture_name", { length: 255 }).notNull().unique(),
});
export const prefecturesRelations = relations(prefectures, ({ many }) => ({
  user: many(users),
}));
export const usersRelations = relations(users, ({ one, many }) => ({
  prefectures: one(prefectures, {
    fields: [users.prefecture],
    references: [prefectures.prefectureID],
  }),
  sales: many(sales),
  favorites: many(favorite),
  following: many(follows, { relationName: "following" }),
  followers: many(follows, { relationName: "follower" }),
  payment: many(payment),
}));
