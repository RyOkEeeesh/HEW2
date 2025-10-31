/**
 * @fileoverview フォロー関連のチE�Eブル定義
 */

import { relations } from "drizzle-orm";
import { mysqlTable, int } from "drizzle-orm/mysql-core";
import { users } from "./users";

/**
 * フォローチE�Eブル (T_follows)
 *
 * @description ユーザー間�Eフォロー関係を管琁E
 */
export const follows = mysqlTable("T_follows", {
  /** フォローユーザーID - int().references(users.id) */
  followUserID: int("C_follow_id").references(() => users.id),
  /** ユーザーID - int().references(users.id) */
  user: int("C_follow_id").references(() => users.id),
});

export const followsRelations = relations(follows, ({ one, many }) => ({
  user: one(users, {
    fields: [follows.user],
    references: [users.id],
  }),
  followUserID: many(users),
}));

