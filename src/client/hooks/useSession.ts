import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Auth } from "@/auth";
import { authClient } from "@/client/auth-client";

interface SessionData {
  user: Auth["$Infer"]["Session"]["user"];
  session: Auth["$Infer"]["Session"]["session"];
}

export function useSession() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["auth", "session"],
    queryFn: async (): Promise<SessionData | null> => {
      const { data, error } = await authClient.getSession();
      if (error) {
        throw error;
      }
      return (data as SessionData) ?? null;
    },
    retry: 1,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  return {
    data: query.data ?? null,
    isPending: query.isPending,
    error: query.error,
    refetch: () =>
      queryClient.invalidateQueries({ queryKey: ["auth", "session"] }),
  };
}
