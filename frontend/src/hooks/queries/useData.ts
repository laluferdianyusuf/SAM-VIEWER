import { useMutation } from "@tanstack/react-query";
import { dataApi, type DataFilterParams } from "@/api/services";
import type { Datas } from "@/types/types";

export function useFetchAllData() {
  return useMutation({
    mutationFn: async (samId: string) => {
      const response = await dataApi.getAll(samId);
      return response.data.data?.data ?? [];
    },
  });
}

export function useFilterData() {
  return useMutation({
    mutationFn: async ({
      samId,
      filters,
    }: {
      samId: string;
      filters: DataFilterParams;
    }) => {
      const response = await dataApi.filter(samId, filters);
      return response.data.data?.data ?? [];
    },
  });
}

export type { DataFilterParams, Datas };
