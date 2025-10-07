# Flexible Weighted Item-Based Recommendation API

A simple API that recommends items to users based on **item similarity**, computed from weighted user interactions (e.g., views and likes).

---

## **Concept**

The system computes **recommendations** based on **item-to-item similarity** using user interactions:

* Each **interaction** has a weight:
  * `view = 1`
  * `like = 3`
* Items are represented as **vectors** of weighted user interactions.
* Similarity between items is computed using **cosine similarity**:

![similarity formula](https://latex.codecogs.com/svg.image?\text{similarity}(A%2C%20B)%20%3D%20%5Cfrac%7B%5Csum_%7Bi%3D1%7D%5En%20w_%7Bi%2CA%7D%20%5Ccdot%20w_%7Bi%2CB%7D%7D%7B%5Csqrt%7B%5Csum_%7Bi%3D1%7D%5En%20w_%7Bi%2CA%7D%5E2%7D%20%5Ccdot%20%5Csqrt%7B%5Csum_%7Bi%3D1%7D%5En%20w_%7Bi%2CB%7D%5E2%7D%7D)

Where:
* ![explanation](https://latex.codecogs.com/svg.image?w_{i,A}) = weighted interaction of user (i) with item A
* ![explanation](https://latex.codecogs.com/svg.image?\%20n) = total number of users

**Intuition:** Items that are liked/viewed by similar users will have a high similarity score.

## **API Endpoints**

* **POST `/interact`** – create user interaction with a post

## Request Body
```json
{
  "user": {
    "id": "User ID which is interacting with post"
  },
  "post": {
    "id": "Post ID which is being interacted with"
  },
  "interactionType": "Type of interaction (view or like)"
}
```

## Response

```json
[
  {
    "id": "wz8q18vkmlndbu29ror92ymq",
    "userId": "fp8xbwdyx0muj6oyww0fj9fc",
    "postId": "poh9vev5ohjlg9zbfxzndjq8",
    "typeId": "zq3igv2qnw6fba7fisvz31n1",
    "createdAt": "2025-10-07T14:02:49.786Z"
  }
]
```

* **GET `/recommendations/:userId`** – get recommended items

## Request params
```json
{
  "userId": "fp8xbwdyx0muj6oyww0fj9fc",
}
```

## Response
```json
[
  {
    "id": "b6xfuc8t22ckgux1vvzxsffj",
    "tags": [
      "pets",
      "furr",
      "cats"
    ],
    "score": 0.625
  },
  {
    "id": "oqpgye4ir66usdv08cfcyw8k",
    "tags": [
      "dogs"
    ],
    "score": 0.25
  }
]
```

## **Flexibility**

It is designed to be flexible, allowing custom initialization with configurable parameters:

```typescript
new CosineSimilarityAlgorithm(
  interactions, // posts that were interacted with
  posts, // all posts
  {
    interactionJudgementKey: "userId", // key to look up at interaction array
    interactionWeightKey: "weight", // key to look up for weight value
    itemId: "postId", // key to look up for item id from interaction
    postJudgementKey: "id", // key to look up in posts
    postTagsKey: "tags", // key for tags at item object
  },
  {
    interactionWeight: 0.7,
    tagSimilarityWeight: 0.5,
  },
);
```