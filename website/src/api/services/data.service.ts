import { apiClient, type ApiResponse } from "../client";
import type { DataSummaryRow, Datas } from "@/types/types";

export interface DataFilterParams {
  minSpeed?: string;
  maxSpeed?: string;
  startDate?: string;
  endDate?: string;
  category?: string;
}

export const dataApi = {
  getAll: (samId: string) =>
    apiClient.get<ApiResponse<{ data: Datas[] }>>(`/api/v3/all/data/${samId}`),

  filter: (samId: string, params: DataFilterParams) =>
    apiClient.get<ApiResponse<{ data: Datas[] }>>(
      `/api/v3/filter/data/${samId}`,
      { params }
    ),

  getSummary: () =>
    apiClient.get<ApiResponse<DataSummaryRow[]>>("/api/v3/get/summary"),
};
