export type List = {
  id: string;
  boardId: string;
  title: string;
  position: string;
};

export type RenameListInput = {
  listId: string;
  title: string;
};

export type MoveListInput = {
  listId: string;
  position: string;
};
