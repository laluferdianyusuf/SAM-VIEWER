import { createContext, useContext } from "react";
import type { User } from "@/types/types";

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  authChecking: boolean;
  isLoading: boolean;
  loginUser: (payload: {
    username: string;
    password: string;
    credential?: string;
  }) => Promise<User | undefined>;
  handleLogout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
