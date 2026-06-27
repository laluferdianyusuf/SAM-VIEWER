import { apiClient, type ApiResponse } from "../client";
import type { Raspi } from "@/types/types";

export interface ConfigureRaspiPayload {
  speed_limit: number;
  record?: number;
}

export const raspiApi = {
  connect: (samId: string) =>
    apiClient.get<ApiResponse<Raspi>>(`/api/v4/raspi/${samId}/connect`),

  collect: (samId: string) =>
    apiClient.get<ApiResponse<unknown>>(`/api/v4/raspi/${samId}/collect`),

  getConfig: (samId: string) =>
    apiClient.get<ApiResponse<Raspi>>(`/api/v4/raspi/${samId}/config`),

  configure: (samId: string, config: ConfigureRaspiPayload) =>
    apiClient.post<ApiResponse<Raspi>>(
      `/api/v4/raspi/${samId}/configure`,
      config
    ),

  getJsonFiles: (samId: string) =>
    apiClient.get<ApiResponse<{ files?: string[] }>>(
      `/api/v4/raspi/${samId}/json`
    ),

  getJsonFileData: (samId: string, filename: string) =>
    apiClient.get<ApiResponse<unknown>>(
      `/api/v4/raspi/${samId}/json/filename`,
      { params: { filename } }
    ),
};
