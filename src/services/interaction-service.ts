import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";

import { interactionsTable, weightsTable } from "~/db/schema";

import type { TCreateInteractionBody } from "~/types/interactions";

const db = drizzle(process.env.DATABASE_URL);

export class InteractionService {
	public async create(interaction: TCreateInteractionBody) {
		const weights = await db
			.select()
			.from(weightsTable)
			.where(eq(weightsTable.name, interaction.interactionType))
			.limit(1);

		if (weights.length === 0) {
			throw new Error("Invalid interaction type");
		}

		const { id: typeId } = weights[0];

		return db
			.insert(interactionsTable)
			.values({
				postId: interaction.post.id,
				userId: interaction.user.id,
				typeId,
			})
			.returning();
	}
}
