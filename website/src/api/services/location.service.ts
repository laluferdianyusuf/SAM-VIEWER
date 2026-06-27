import { apiClient, type ApiResponse } from "../client";
import type { Locations } from "@/types/types";

export const locationApi = {
  getAll: () =>
    apiClient.get<ApiResponse<Locations[]>>("/api/v8/location/get"),

  create: (location: string) =>
    apiClient.post<ApiResponse<Locations[]>>("/api/v8/location/create", {
      loc: location,
    }),

  update: (id: number, location: string) =>
    apiClient.put<ApiResponse<Locations[]>>(`/api/v8/location/update/${id}`, {
      loc: location,
    }),

  delete: (id: number) =>
    apiClient.delete<ApiResponse<Locations[]>>(`/api/v8/location/delete/${id}`),
};
