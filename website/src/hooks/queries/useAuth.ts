import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi, type LoginPayload } from "@/api/services";
import { queryKeys } from "@/api/queryKeys";
import { getErrorMessage } from "@/api/client";
import type { User } from "@/types/types";

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.current,
    queryFn: async (): Promise<User | null> => {
      try {
        const response = await authApi.currentUser();
        return response.data.data.user ?? null;
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const response = await authApi.login(payload);
      return response.data.data.user;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.current, user);
    },
    onError: (error) => {
      throw new Error(getErrorMessage(error, "Login failed"));
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await authApi.logout();
    },
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.auth.current, null);
      queryClient.clear();
    },
  });
}

export function isAdmin(user: User | null | undefined) {
  return user?.credential === "Admin" || user?.credential === "Superadmin";
}
