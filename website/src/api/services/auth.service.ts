import { apiClient, type ApiResponse } from "../client";
import type { User } from "@/types/types";

export interface LoginPayload {
  username: string;
  password: string;
  credential: string;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    apiClient.post<ApiResponse<{ user: User }>>("/api/v1/login/user", payload),

  logout: () => apiClient.post<ApiResponse<null>>("/api/v1/logout"),

  currentUser: () =>
    apiClient.get<ApiResponse<{ user: User }>>("/api/v1/current/user"),
};

export const userApi = {
  getAll: () =>
    apiClient.get<ApiResponse<{ user: User[] }>>("/api/v1/getAll/user"),

  register: (payload: LoginPayload) =>
    apiClient.post<ApiResponse<{ user: User }>>("/api/v1/register/user", payload),

  update: (userId: string, data: Partial<User>) =>
    apiClient.put<ApiResponse<{ user: User }>>(
      `/api/v1/update/user/${userId}`,
      data
    ),

  delete: (userId: string) =>
    apiClient.delete<ApiResponse<{ user: User }>>(
      `/api/v1/delete/user/${userId}`
    ),
};
