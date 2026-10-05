import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';

type Options<TData, TInput, TResult> = {
  // The cached value the reducer rewrites
  queryKey: QueryKey;
  mutationFn: (input: TInput) => Promise<TResult>;
  reducer: (data: TData, input: TInput) => TData;
  // Toast shown when the request fails, once the cache has rolled back
  errorMessage: string | false;
  onSuccess?: (result: TResult, input: TInput) => void;
};

// The recipe every optimistic write follows: cancel in-flight fetches,
// snapshot, apply the reducer, roll back on error. The final invalidate is a
// safety net; realtime normally confirms the cache first.
export function useOptimisticMutation<TData, TInput, TResult = void>({
  queryKey,
  mutationFn,
  reducer,
  errorMessage,
  onSuccess,
}: Options<TData, TInput, TResult>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    meta: { errorMessage },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<TData>(queryKey);
      queryClient.setQueryData<TData>(queryKey, (data) =>
        data === undefined ? data : reducer(data, input),
      );
      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous !== undefined)
        queryClient.setQueryData(queryKey, context.previous);
    },
    onSuccess: (result, input) => onSuccess?.(result, input),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}
