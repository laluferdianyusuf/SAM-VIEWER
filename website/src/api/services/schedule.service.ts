import { apiClient, type ApiResponse } from "../client";
import type { Schedule } from "@/types/types";

export interface CreateSchedulePayload {
  samIds: string[];
  startTime: string;
  type: "daily" | "12h";
}

export const scheduleApi = {
  create: (payload: CreateSchedulePayload) =>
    apiClient.post<ApiResponse<Schedule>>("/api/v5/schedule/generate", payload),

  stop: (samIds: string[]) =>
    apiClient.put<ApiResponse<unknown>>("/api/v5/schedule/stop", { samIds }),

  getAll: () =>
    apiClient.get<ApiResponse<Schedule[]>>("/api/v5/schedule/get"),

  getActive: () =>
    apiClient.get<ApiResponse<Schedule[]>>("/api/v5/schedule/active"),

  load: () =>
    apiClient.get<ApiResponse<Schedule[]>>("/api/v5/schedule/load"),
};
