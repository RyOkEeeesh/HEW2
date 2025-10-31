/**
 * @fileoverview ユーザー関連のチE�Eブル定義
 */

import { relations } from "drizzle-orm";
import { date, mysqlTable, serial, varchar, int } from "drizzle-orm/mysql-core";
import { prefectures } from "./masters";

/**
 * ユーザーチE�Eブル (T_users)
 *
 * @description アプリケーションのユーザー惁E��を管琁E
 *
 * @example
 * ```typescript
 * // ユーザーの取征E
 * const users = await db.select().from(users);
 *
 * // ユーザーの登録
 * await db.insert(users).values({
 *   nickName: "user123",
 *   email: "user@example.com",
 *   password: "hashed_password"
 * });
 * ```
 */
export const users = mysqlTable("T_users", {
  /** ユーザーID - serial().notNull().primaryKey() */
  id: serial("C_user_id").notNull().primaryKey(),
  /** 氏名 - varchar(255) */
  name: varchar("C_full_name", { length: 255 }),
  /** ニックネ�Eム - varchar(255).unique().notNull() */
  nickName: varchar("C_nickname", { length: 255 }).unique().notNull(),
  /** メールアドレス - varchar(255).unique().notNull() */
  email: varchar("C_email", { length: 255 }).unique().notNull(),
  /** パスワーチE- varchar(255).notNull() */
  password: varchar("C_password", { length: 255 }).notNull(),
  /** 生年月日 - date() */
  birthday: date("C_birth_date"),
  /** 電話番号 - varchar(20) */
  phone: varchar("C_phone_number", { length: 20 }),
  /** 自己紹仁E- varchar(255) */
  introduction: varchar("C_introduction", { length: 255 }),
  /** 都道府県ID - int().references(prefectures.prefectureID) */
  prefecture: int("C_prefecture_id").references(() => prefectures.prefectureID),
});

export const usersRelations = relations(users, ({ one }) => ({
  // followers, following, favorite, payment リレーションは吁E��ァイル側で定義
  prefectures: one(prefectures, {
    fields: [users.prefecture],
    references: [prefectures.prefectureID],
  }),
}));
