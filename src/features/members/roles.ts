import type { BoardRole } from './types';

export const roleLabels: Record<BoardRole, string> = {
  owner: 'Owner',
  member: 'Member',
  viewer: 'Viewer',
};
