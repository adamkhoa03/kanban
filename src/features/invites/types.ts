import type { BoardRole } from '@/features/members';

export type Invite = {
  // Also the token in the link
  id: string;
  boardId: string;
  role: BoardRole;
  createdBy: string | null;
  expiresAt: string;
};

// What the invite page shows before joining
export type InvitePreview = {
  boardId: string;
  boardName: string;
  role: BoardRole;
  invitedBy: string | null;
  alreadyMember: boolean;
};
