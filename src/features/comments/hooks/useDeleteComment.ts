import { useMutation, useQueryClient } from '@tanstack/react-query';

import { commentsApi } from '../api/comments.api';
import { commentQueries } from '../api/comments.queries';
import { removeComment } from '../reducers';
import type { Comment } from '../types';

type DeleteCommentInput = { commentId: string; cardId: string };

export function useDeleteComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId }: DeleteCommentInput) =>
      commentsApi.remove(commentId),
    meta: { errorMessage: "Couldn't delete the comment. Try again." },
    onMutate: async ({ commentId, cardId }) => {
      const { queryKey } = commentQueries.list(cardId);
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Comment[]>(queryKey);
      queryClient.setQueryData<Comment[]>(queryKey, (comments) =>
        removeComment(comments ?? [], commentId),
      );
      return { previous, queryKey };
    },
    onError: (_error, _input, context) => {
      if (context) queryClient.setQueryData(context.queryKey, context.previous);
    },
    onSettled: (_result, _error, { cardId }) =>
      queryClient.invalidateQueries({
        queryKey: commentQueries.list(cardId).queryKey,
      }),
  });
}
