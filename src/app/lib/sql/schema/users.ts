import { relations } from "drizzle-orm";
import { date, mysqlTable, serial, varchar, int } from "drizzle-orm/mysql-core";
import { favorite } from "./favorites";
import { follows } from "./follows";
import { payment } from "./payment";
import { sales } from "./sales";

export const users = mysqlTable("T_users", {
  id: serial("C_user_id").autoincrement().primaryKey(),
  name: varchar("C_full_name", { length: 255 }),
  nickName: varchar("C_nickname", { length: 255 }).unique().notNull(),
  email: varchar("C_email", { length: 255 }).unique().notNull(),
  password: varchar("C_password", { length: 255 }).notNull(),
  birthday: date("C_birth_date"),
  phone: varchar("C_phone_number", { length: 20 }),
  introduction: varchar("C_introduction", { length: 255 }),
  prefecture: int("C_prefecture_id").references(() => prefectures.prefectureID),
});
export const prefectures = mysqlTable("T_prefectures", {
  prefectureID: int("C_prefecture_id").autoincrement().primaryKey(),
  name: varchar("C_prefecture_name").notNull().unique(),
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
  following: many(follows, { relationName: "follower" }),
  followers: many(follows, { relationName: "following" }),
  payment: many(payment),
}));
