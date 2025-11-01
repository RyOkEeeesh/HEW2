import { relations } from "drizzle-orm";
import { mysqlTable, int } from "drizzle-orm/mysql-core";
import { users } from "./users";

export const follows = mysqlTable("T_follows", {
  followID: int("C_follow_id").autoincrement().primaryKey(),
  userID: int("C_user_id")
    .notNull()
    .references(() => users.id),
  followingID: int("C_following_id")
    .notNull()
    .references(() => users.id),
});

export const followsRelations = relations(follows, ({ one }) => ({
  follower: one(users, {
    fields: [follows.userID],
    references: [users.id],
    relationName: "follower",
  }),
  following: one(users, {
    fields: [follows.followingID],
    references: [users.id],
    relationName: "following",
  }),
}));
