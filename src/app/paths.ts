// Every Link, navigate and redirect builds its URL here
export const paths = {
  boards: () => '/',
  board: (boardId: string) => `/b/${boardId}`,
  login: () => '/login',
  invite: (token: string) => `/invite/${token}`,
} as const;
