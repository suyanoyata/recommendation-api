import { createId } from "@paralleldrive/cuid2";
import { integer, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
	id: varchar("id", { length: 128 })
		.primaryKey()
		.$defaultFn(() => createId()),
	name: varchar("name", { length: 255 }).notNull(),
});

export const weightsTable = pgTable("weights", {
	id: varchar("id", { length: 128 })
		.primaryKey()
		.$defaultFn(() => createId()),
	name: varchar("name", { length: 255 }).notNull(),
	weight: integer("weight").notNull(),
});

export const postsTable = pgTable("posts", {
	id: varchar("id", { length: 128 })
		.primaryKey()
		.$defaultFn(() => createId()),
	text: varchar("text", { length: 255 }).notNull(),
	tags: text("tags").array().notNull(),
	createdAt: timestamp("created_at").defaultNow(),
});

export const interactionsTable = pgTable("interactions", {
	id: varchar("id", { length: 128 })
		.primaryKey()
		.$defaultFn(() => createId()),
	userId: varchar("user_id", { length: 128 })
		.references(() => usersTable.id, { onDelete: "cascade" })
		.notNull(),
	postId: varchar("post_id", { length: 128 })
		.references(() => postsTable.id, { onDelete: "cascade" })
		.notNull(),
	typeId: varchar("type_id", { length: 128 })
		.references(() => weightsTable.id, { onDelete: "cascade" })
		.notNull(),
	createdAt: timestamp("created_at").defaultNow(),
});
