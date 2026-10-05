import type { BoardFormInput } from './schemas/board.schema';
import type {
  Board,
  BoardDetail,
  CreateBoardInput,
  RenameBoardInput,
  Workspace,
} from './types';

// Pure transformations of the boards list, kept in the order the api
// delivers it (by name). The id of a new board is assigned here so the
// optimistic tile and the stored row are the same board.

const byName = (a: Board, b: Board) => a.name.localeCompare(b.name);

export function newBoard(
  workspace: Workspace,
  form: BoardFormInput,
  createdBy: string,
): CreateBoardInput {
  return {
    id: crypto.randomUUID(),
    workspaceId: workspace.id,
    name: form.name,
    bg: form.bg || null,
    createdBy,
  };
}

export function upsertBoard(boards: Board[], board: Board): Board[] {
  const exists = boards.some((existing) => existing.id === board.id);
  const next = exists
    ? boards.map((existing) => (existing.id === board.id ? board : existing))
    : [...boards, board];
  return next.sort(byName);
}

export function renameBoard(
  boards: Board[],
  { boardId, name }: RenameBoardInput,
): Board[] {
  return boards
    .map((board) => (board.id === boardId ? { ...board, name } : board))
    .sort(byName);
}

export function removeBoard(boards: Board[], boardId: string): Board[] {
  return boards.filter((board) => board.id !== boardId);
}

// The open board's own copy of its name
export function renameBoardDetail(
  board: BoardDetail,
  { name }: RenameBoardInput,
): BoardDetail {
  return { ...board, name };
}
