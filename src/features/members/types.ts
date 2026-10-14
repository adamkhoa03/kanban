import type { Profile } from '@/features/auth';

export type BoardRole = 'owner' | 'member' | 'viewer';

export type BoardMember = {
  boardId: string;
  userId: string;
  role: BoardRole;
  // null until the profile trigger has run for that account
  profile: Profile | null;
};

export type MemberRef = Pick<BoardMember, 'boardId' | 'userId'>;

export type CardAssignee = {
  cardId: string;
  userId: string;
};
