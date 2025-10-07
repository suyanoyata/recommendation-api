import { Command } from "commander";

import { eq, inArray, not } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";

import { interactionsTable, postsTable, weightsTable } from "~/db/schema";

import { Logger } from "~/lib/logger";

const db = drizzle(process.env.DATABASE_URL);

const logger = new Logger("CreatePosts");

export const postsCli = new Command("posts");

postsCli
	.command("generate")
	.option("-p, --purge", "Purge existing posts", true)
	.action(async (purge) => {
		if (purge) {
			logger.warn("Purging existing posts...");

			await db.delete(postsTable);
		}

		await db.insert(postsTable).values([
			{ tags: ["pets", "furr", "cats"], text: "Love my cat" },
			{ tags: ["pets", "dogs"], text: "Love my dog" },
			{ tags: ["dogs"], text: "Dogs are the best!" },
			{ tags: ["nature"], text: "Flowers are the best!" },
		]);

		logger.log("Generated posts");
	});

postsCli
	.command("list [userId]")
	.option("--no-interaction", "Display posts that weren't interacted with", false)
	.action(async (userId, noInteraction) => {
		if (noInteraction.interaction) {
			if (!userId) {
				return console.error("User ID is required when using --no-interaction flag");
			}

			const interactions = await db.select().from(interactionsTable).where(eq(interactionsTable.userId, userId));

			const interactedPostIds = interactions.map((p) => p.postId);

			return await db
				.select()
				.from(postsTable)
				.where(not(inArray(postsTable.id, interactedPostIds)))
				.then(console.log);
		}

		return await db.select().from(postsTable).then(console.log);
	});

postsCli.command("interact <userId> <postId> <interaction>").action(async (userId, postId, interaction) => {
	const result = await db.select().from(weightsTable).where(eq(weightsTable.name, interaction)).limit(1);
	const interactionType = result[0];

	await db
		.insert(interactionsTable)
		.values({
			postId,
			userId,
			typeId: interactionType.id,
		})
		.returning()
		.then(console.log);
});
