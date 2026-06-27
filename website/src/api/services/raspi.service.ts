import { apiClient, type ApiResponse } from "../client";
import type { RaspiConfig } from "@/types/types";

export interface ConfigureRaspiPayload {
  speed_limit: number;
  record?: number;
}

export const raspiApi = {
  connect: (samId: string) =>
    apiClient.get<ApiResponse<RaspiConfig>>(`/api/v4/raspi/${samId}/connect`),

  collect: (samId: string) =>
    apiClient.get<ApiResponse<unknown>>(`/api/v4/raspi/${samId}/collect`),

  getConfig: (samId: string) =>
    apiClient.get<ApiResponse<RaspiConfig>>(`/api/v4/raspi/${samId}/config`),

  configure: (samId: string, config: ConfigureRaspiPayload) =>
    apiClient.post<ApiResponse<RaspiConfig>>(
      `/api/v4/raspi/${samId}/configure`,
      config
    ),
};
