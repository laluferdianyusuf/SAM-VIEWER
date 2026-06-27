import { apiClient, type ApiResponse } from "../client";
import type { Device } from "@/types/types";

export const deviceApi = {
  getAll: () =>
    apiClient.get<ApiResponse<{ device: Device[] }>>("/api/v2/getAll/device"),

  create: (data: Device) =>
    apiClient.post<ApiResponse<{ device: Device }>>("/api/v2/add/device", data),

  update: (deviceId: string, data: Partial<Device>) =>
    apiClient.put<ApiResponse<{ device: Device }>>(
      `/api/v2/update/device/${deviceId}`,
      data
    ),

  delete: (samId: string) =>
    apiClient.delete<ApiResponse<unknown>>(`/api/v2/delete/device/${samId}`),

  getCalibration: (samId: string) =>
    apiClient.get<
      ApiResponse<{
        calibration: {
          factor: number;
          offset: number;
          updatedAt?: string;
        };
      }>
    >(`/api/v2/calibration/${samId}`),

  previewCalibration: (payload: {
    rawSpeed: number;
    actualSpeed: number;
  }) =>
    apiClient.post<
      ApiResponse<{
        calibration: { factor: number; offset: number };
        preview: { rawSpeed: number; calibratedSpeed: number };
      }>
    >("/api/v2/calibration/preview", payload),

  saveCalibration: (
    samId: string,
    payload: { rawSpeed: number; actualSpeed: number }
  ) =>
    apiClient.put<
      ApiResponse<{ calibration: { factor: number; offset: number } }>
    >(`/api/v2/calibration/${samId}`, payload),

  resetCalibration: (samId: string) =>
    apiClient.delete<
      ApiResponse<{ calibration: { factor: number; offset: number } }>
    >(`/api/v2/calibration/${samId}`),
};
