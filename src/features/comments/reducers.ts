import type { Comment } from './types';

const byTime = (a: Comment, b: Comment) =>
  a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;

export function newComment(
  cardId: string,
  authorId: string,
  body: string,
): Comment {
  return {
    id: crypto.randomUUID(),
    cardId,
    authorId,
    body,
    createdAt: new Date().toISOString(),
  };
}

// Idempotent, so a realtime echo of our own comment changes nothing
export function upsertComment(comments: Comment[], comment: Comment) {
  const exists = comments.some((existing) => existing.id === comment.id);
  const next = exists
    ? comments.map((existing) =>
        existing.id === comment.id ? comment : existing,
      )
    : [...comments, comment];
  return next.sort(byTime);
}

export function removeComment(comments: Comment[], commentId: string) {
  return comments.filter((comment) => comment.id !== commentId);
}
