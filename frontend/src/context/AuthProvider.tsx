import type { ReactNode } from "react";
import {
  useCurrentUser,
  useLogin,
  useLogout,
} from "@/hooks/queries/useAuth";
import { AuthContext, type AuthContextValue } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: user, isLoading, isFetching } = useCurrentUser();
  const loginMutation = useLogin();
  const logoutMutation = useLogout();

  const value: AuthContextValue = {
    user: user ?? null,
    isAuthenticated: Boolean(user),
    authChecking: isLoading || isFetching,
    isLoading: loginMutation.isPending || logoutMutation.isPending,
    loginUser: async (payload) => {
      const result = await loginMutation.mutateAsync({
        username: payload.username,
        password: payload.password,
        credential: payload.credential ?? "Operator",
      });
      return result;
    },
    handleLogout: async () => {
      await logoutMutation.mutateAsync();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
