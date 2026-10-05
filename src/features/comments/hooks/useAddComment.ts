import { useMutation, useQueryClient } from '@tanstack/react-query';

import { commentsApi } from '../api/comments.api';
import { commentQueries } from '../api/comments.queries';
import { upsertComment } from '../reducers';
import type { Comment } from '../types';

// The card comes with the comment, so one hook serves whichever card is open
export function useAddComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: commentsApi.create,
    meta: { errorMessage: "Couldn't post the comment. Try again." },
    onMutate: async (comment) => {
      const { queryKey } = commentQueries.list(comment.cardId);
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Comment[]>(queryKey);
      queryClient.setQueryData<Comment[]>(queryKey, (comments) =>
        upsertComment(comments ?? [], comment),
      );
      return { previous, queryKey };
    },
    onError: (_error, _comment, context) => {
      if (context) queryClient.setQueryData(context.queryKey, context.previous);
    },
    onSettled: (_result, _error, comment) =>
      queryClient.invalidateQueries({
        queryKey: commentQueries.list(comment.cardId).queryKey,
      }),
  });
}
