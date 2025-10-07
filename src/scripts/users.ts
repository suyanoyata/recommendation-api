import { Command } from "commander";

import { drizzle } from "drizzle-orm/node-postgres";

import { usersTable } from "~/db/schema";

const db = drizzle(process.env.DATABASE_URL);

export const usersCli = new Command("users");

usersCli.command("create <name>").action(async (name) => {
	return await db.insert(usersTable).values({ name }).returning().then(console.log);
});

usersCli.command("list").action(async () => {
	return await db.select().from(usersTable).then(console.log);
});
