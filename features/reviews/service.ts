import type { MockOrder } from "../orders/model";

export type Review = { userId: string; productId: string; rating: number; text: string; createdAt: number; isMock: true };

export function getReviewableProducts(orders: readonly MockOrder[], userId: string) {
  return [...new Map(orders.filter((order) => order.userId === userId && order.status === "delivered")
    .flatMap((order) => order.items.map((item) => [item.productId, item] as const))).values()];
}

export function saveReview(reviews: readonly Review[], orders: readonly MockOrder[], userId: string, productId: string, rating: number, text: string, editing: boolean) {
  const current = reviews.find((review) => review.userId === userId && review.productId === productId);
  const body = text.trim();
  if (editing !== Boolean(current) || !getReviewableProducts(orders, userId).some((item) => item.productId === productId) ||
      !Number.isInteger(rating) || rating < 1 || rating > 5 || body.length < 5 || body.length > 500) return undefined;
  const next: Review = { userId, productId, rating, text: body, createdAt: current?.createdAt ?? Date.now(), isMock: true };
  return current ? reviews.map((review) => review === current ? next : review) : [...reviews, next];
}
