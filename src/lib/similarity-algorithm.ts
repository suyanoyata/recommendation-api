export type Vectors = Record<string, Record<string, number>>;

export type SimilarityMatrix = Record<
	string,
	{
		tags: string[];
		similarities: Record<string, number>;
	}
>;

export interface SimilarityAlgorithmOptions {
	interactionWeight: number;
	tagSimilarityWeight: number;
}

export interface SimilarityKeyParams<T extends object, K extends object> {
	postJudgementKey: keyof K;
	interactionJudgementKey: keyof T;
	interactionWeightKey: keyof T;
	itemId: keyof T;
	postTagsKey: keyof K;
}

export class CosineSimilarityAlgorithm<T extends object, K extends object> {
	private readonly interactions: T[];
	private readonly posts: K[];
	private readonly similarityKeyParams: SimilarityKeyParams<T, K>;
	private readonly options: SimilarityAlgorithmOptions;
	private cachedMatrix?: SimilarityMatrix;

	constructor(
		interactions: T[],
		posts: K[],
		similarityKeyParams: SimilarityKeyParams<T, K>,
		options: SimilarityAlgorithmOptions = { interactionWeight: 0.7, tagSimilarityWeight: 0.3 },
	) {
		this.interactions = interactions;
		this.posts = posts;
		this.similarityKeyParams = similarityKeyParams;
		this.options = options;
	}

	private cosineSimilarity(a: Record<string, number>, b: Record<string, number>): number {
		const users = new Set([...Object.keys(a), ...Object.keys(b)]);
		let dot = 0;
		let normA = 0;
		let normB = 0;

		for (const u of users) {
			const x = a[u] ?? 0;
			const y = b[u] ?? 0;
			dot += x * y;
			normA += x ** 2;
			normB += y ** 2;
		}

		return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
	}

	private tagSimilarity(tagsA: string[], tagsB: string[]): number {
		const setA = new Set(tagsA);
		const setB = new Set(tagsB);
		const intersection = [...setA].filter((x) => setB.has(x));
		const union = new Set([...setA, ...setB]);
		return union.size > 0 ? intersection.length / union.size : 0;
	}

	public calculateSimilarityMatrix(): SimilarityMatrix {
		if (this.cachedMatrix) {
			return this.cachedMatrix;
		}

		const itemVectors = this.buildItemVectors();
		const itemTags = this.buildItemTagsMap();

		const allItemIds = Array.from(
			new Set([
				...Object.keys(itemVectors),
				...this.posts.map((post) => String(post[this.similarityKeyParams.postJudgementKey])),
			]),
		);

		const similarityMatrix: SimilarityMatrix = {};

		for (const itemA of allItemIds) {
			similarityMatrix[itemA] = {
				tags: itemTags[itemA] || [],
				similarities: {},
			};

			for (const itemB of allItemIds) {
				if (itemA === itemB) continue;

				const interactionSim =
					itemVectors[itemA] && itemVectors[itemB] ? this.cosineSimilarity(itemVectors[itemA], itemVectors[itemB]) : 0;

				const tagSim = this.tagSimilarity(itemTags[itemA] || [], itemTags[itemB] || []);

				similarityMatrix[itemA].similarities[itemB] =
					this.options.interactionWeight * interactionSim + this.options.tagSimilarityWeight * tagSim;
			}
		}

		this.cachedMatrix = similarityMatrix;

		return similarityMatrix;
	}

	private buildItemVectors(): Vectors {
		const itemVectors: Vectors = {};

		for (const interaction of this.interactions) {
			const userId = String(interaction[this.similarityKeyParams.interactionJudgementKey]);
			const weight = Number(interaction[this.similarityKeyParams.interactionWeightKey]);
			const itemId = String(interaction[this.similarityKeyParams.itemId]);

			if (userId && itemId) {
				itemVectors[itemId] ??= {};
				itemVectors[itemId][userId] = Math.max(itemVectors[itemId][userId] || 0, weight);
			}
		}

		return itemVectors;
	}

	private buildItemTagsMap(): Record<string, string[]> {
		const itemTags: Record<string, string[]> = {};

		for (const post of this.posts) {
			const itemId = String(post[this.similarityKeyParams.postJudgementKey]);

			const tags = post[this.similarityKeyParams.postTagsKey];

			itemTags[itemId] = Array.isArray(tags) ? (tags as string[]) : [];
		}

		return itemTags;
	}

	public generateRecommendations(seenItemIds: string[], top = 5) {
		const matrix = this.calculateSimilarityMatrix();
		const seen = new Set(seenItemIds);
		const scores: Record<string, number> = {};

		for (const itemId of seen) {
			const similarities = matrix[itemId]?.similarities || {};

			for (const [otherId, score] of Object.entries(similarities)) {
				if (seen.has(otherId)) continue;

				scores[otherId] = (scores[otherId] || 0) + score;
			}
		}

		return (
			Object.entries(scores)
				.sort((a, b) => b[1] - a[1])
				.slice(0, top)
				// .map(([id]) => this.posts.find((post) => String(post[this.similarityKeyParams.postJudgementKey]) === id));
				.map(([id, score]) => ({
					id,
					tags: matrix[id]?.tags || [],
					score,
				}))
		);
	}

	public clearCache(): void {
		this.cachedMatrix = undefined;
	}
}
