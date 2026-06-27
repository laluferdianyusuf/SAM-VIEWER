import { apiClient, type ApiResponse } from "../client";
import type { Datas } from "@/types/types";

export interface DataFilterParams {
  minSpeed?: string | number;
  maxSpeed?: string | number;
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
};
