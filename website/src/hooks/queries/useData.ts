import { useQuery } from "@tanstack/react-query";
import { dataApi, type DataFilterParams } from "@/api/services";
import { queryKeys } from "@/api/queryKeys";

export function useDataSummary() {
  return useQuery({
    queryKey: queryKeys.data.summary,
    queryFn: async () => {
      const response = await dataApi.getSummary();
      return response.data.data ?? [];
    },
  });
}

export function useDeviceData(samId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.data.all(samId),
    queryFn: async () => {
      const response = await dataApi.getAll(samId);
      return response.data.data.data ?? [];
    },
    enabled: Boolean(samId) && enabled,
  });
}

export function useFilteredData(
  samId: string,
  filters: DataFilterParams,
  enabled = false
) {
  return useQuery({
    queryKey: queryKeys.data.filter(samId, filters as Record<string, unknown>),
    queryFn: async () => {
      const response = await dataApi.filter(samId, filters);
      return response.data.data.data ?? [];
    },
    enabled: Boolean(samId) && enabled,
  });
}
