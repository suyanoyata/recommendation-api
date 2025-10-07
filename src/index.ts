import { Elysia } from "elysia";

import { InteractionService } from "~/services/interaction-service";
import { RecommendationService } from "~/services/recommendation-service";

import { createInteractionBody } from "~/types/interactions";

const recommendations = new RecommendationService();

const interactions = new InteractionService();

const app = new Elysia()
	.post("/interact", ({ body }) => interactions.create(body), {
		body: createInteractionBody,
	})
	.get("/recommendations/:userId", async ({ params: { userId } }) => {
		return await recommendations.recommendForUser(userId);
	});

app.listen(1040);
