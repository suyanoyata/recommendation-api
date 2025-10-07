import { Command } from "commander";
import { weightsTable } from "db/schema";
import { drizzle } from "drizzle-orm/node-postgres";

import { Logger } from "~/lib/logger";

const db = drizzle(process.env.DATABASE_URL);

const logger = new Logger("CreateWeights");

export const weightsCli = new Command("weights");

weightsCli
	.command("generate")
	.option("-p, --purge", "Purge existing weights", true)
	.action(async (purge) => {
		if (purge) {
			logger.warn("Purging existing weights...");

			await db.delete(weightsTable);
		}

		await db.insert(weightsTable).values([
			{
				name: "view",
				weight: 1,
			},
			{
				name: "like",
				weight: 3,
			},
		]);

		logger.log("Generated weights");
	});
