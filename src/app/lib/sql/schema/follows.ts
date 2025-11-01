import "server-only";
import { relations } from "drizzle-orm";
import { pgTable, integer } from "drizzle-orm/pg-core";
import { users } from "./users";

export const follows = pgTable("T_follows", {
  followID: integer("C_follow_id").primaryKey().generatedAlwaysAsIdentity(),
  userID: integer("C_user_id")
    .notNull()
    .references(() => users.id),
  followingID: integer("C_following_id")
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
