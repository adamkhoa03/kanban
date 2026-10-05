export type Checklist = {
  id: string;
  cardId: string;
  title: string;
  position: string;
};

export type ChecklistItem = {
  id: string;
  checklistId: string;
  text: string;
  done: boolean;
  position: string;
};

export type RenameChecklistInput = {
  checklistId: string;
  title: string;
};

export type UpdateChecklistItemInput = {
  itemId: string;
  text?: string;
  done?: boolean;
};
