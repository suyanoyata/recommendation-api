import z from "zod";

export const createInteractionBody = z.object({
	user: z.object({
		id: z.string().describe("User ID which is interacting with post"),
	}),
	post: z.object({
		id: z.string().describe("Post ID which is being interacted with"),
	}),
	interactionType: z.enum(["view", "like"]).describe("Type of interaction"),
});

export type TCreateInteractionBody = z.infer<typeof createInteractionBody>;
