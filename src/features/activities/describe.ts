import type { List } from '@/features/lists';

import type { Activity } from './types';

const listName = (lists: List[], id: unknown) =>
  lists.find((list) => list.id === id)?.title ?? 'another list';

// The sentence after the actor's name: "moved this card to Doing"
export function describeActivity(activity: Activity, lists: List[]) {
  const { type, payload } = activity;
  switch (type) {
    case 'card.created':
      return `added this card to ${listName(lists, payload.listId)}`;
    case 'card.moved':
      return `moved this card to ${listName(lists, payload.toListId)}`;
    case 'card.archived':
      return 'archived this card';
    case 'card.restored':
      return 'restored this card';
    case 'card.renamed':
      return typeof payload.title === 'string'
        ? `renamed this card to “${payload.title}”`
        : 'renamed this card';
    default:
      return type.replace('.', ' ');
  }
}
