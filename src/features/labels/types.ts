import type { LabelColor } from '@/components/ui/label-colors';

export type Label = {
  id: string;
  boardId: string;
  name: string;
  color: LabelColor;
};

export type CardLabel = {
  cardId: string;
  labelId: string;
};
