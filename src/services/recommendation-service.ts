import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";

import { interactionsTable, postsTable, weightsTable } from "~/db/schema";

import { CosineSimilarityAlgorithm } from "~/lib/similarity-algorithm";

const db = drizzle(process.env.DATABASE_URL);

export class RecommendationService {
	public async recommendForUser(userId: string) {
		const interactions = await db
			.select({
				userId: interactionsTable.userId,
				postId: interactionsTable.postId,
				weight: weightsTable.weight,
			})
			.from(interactionsTable)
			.leftJoin(weightsTable, eq(interactionsTable.typeId, weightsTable.id));

		const posts = await db.select({ id: postsTable.id, tags: postsTable.tags }).from(postsTable);

		const userInteractions = await db
			.select({ postId: interactionsTable.postId })
			.from(interactionsTable)
			.where(eq(interactionsTable.userId, userId));

		const userInteractionIds = userInteractions.map((i) => i.postId);

		const similarity = new CosineSimilarityAlgorithm(
			interactions,
			posts,
			{
				interactionJudgementKey: "userId",
				interactionWeightKey: "weight",
				itemId: "postId",
				postJudgementKey: "id",
				postTagsKey: "tags",
			},
			{
				interactionWeight: 0.7,
				tagSimilarityWeight: 0.5,
			},
		);

		return similarity.generateRecommendations(userInteractionIds, 5);
	}
}
