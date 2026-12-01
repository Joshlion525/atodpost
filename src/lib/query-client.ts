import { QueryClient } from "@tanstack/react-query";
import { isClientError } from "@/lib/api/errors";

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // JSONPlaceholder never saves writes, so a background refetch would wipe out
        // posts created or edited in this session. Treat fetched data as fresh.
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        // Retry network/5xx errors once; a 404 won't fix itself.
        retry: (failureCount, error) => !isClientError(error) && failureCount < 1,
      },
      mutations: { retry: false },
    },
  });
}
