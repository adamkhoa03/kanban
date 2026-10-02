import {
  closestCenter,
  getFirstCollision,
  pointerWithin,
  rectIntersection,
  type CollisionDetection,
} from '@dnd-kit/core';

import { dragDataOf } from './types';

// The column under the pointer wins (overlap decides when the pointer is outside
// every column), then the target narrows to the closest card in that column.
// A column without cards stays a valid target by itself.
export const boardCollision: CollisionDetection = (args) => {
  const pointer = pointerWithin(args);
  const collisions = pointer.length > 0 ? pointer : rectIntersection(args);
  const overId = getFirstCollision(collisions, 'id');
  if (overId == null) return [];

  const over = args.droppableContainers.find((c) => c.id === overId);
  const data = dragDataOf(over);
  if (data?.type === 'list') {
    // The dragged card's own slot counts too: landing on it means "stay here"
    const cards = args.droppableContainers.filter((container) => {
      const candidate = dragDataOf(container);
      return (
        candidate?.type === 'card' && candidate.card.listId === data.list.id
      );
    });
    if (cards.length > 0) {
      return closestCenter({ ...args, droppableContainers: cards });
    }
  }
  return collisions;
};
