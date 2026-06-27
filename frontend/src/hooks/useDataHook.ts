import { getErrorMessage } from "@/api/client";
import { useFetchAllData, useFilterData } from "@/hooks/queries/useData";
import type { Datas } from "@/types/types";
import { useCallback, useState } from "react";
import { toast } from "react-toastify";

export function useData() {
  const {
    mutateAsync: fetchAllDataAsync,
    isPending: isFetchAllPending,
  } = useFetchAllData();
  const {
    mutateAsync: filterDataAsync,
    isPending: isFilterPending,
  } = useFilterData();

  const [data, setData] = useState<Datas[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isLoading = isFetchAllPending || isFilterPending;

  const handleFilterData = useCallback(
    async ({ samId, data: filter }: { samId: string; data: Datas }) => {
      setError("");
      setSuccess("");

      try {
        const rows = await filterDataAsync({
          samId,
          filters: {
            minSpeed: filter.minSpeed,
            maxSpeed: filter.maxSpeed,
            startDate: filter.startDate,
            endDate: filter.endDate,
            category: filter.category,
          },
        });
        setData(Array.isArray(rows) ? rows : []);
        toast.success("Berhasil memfilter data");
        setSuccess("Data filtered successfully");
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Gagal memfilter data");
        console.error(msg);
        toast.error(msg);
        setError(msg);
      }
    },
    [filterDataAsync],
  );

  const handleGetAllData = useCallback(
    async ({ samId }: { samId: string }) => {
      setError("");
      setSuccess("");

      try {
        const rows = await fetchAllDataAsync(samId);
        setData(Array.isArray(rows) ? rows : []);
        toast.success("Berhasil memuat semua data");
        setSuccess("Data loaded successfully");
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Gagal memuat data");
        console.error(msg);
        toast.error(msg);
        setError(msg);
      }
    },
    [fetchAllDataAsync],
  );

  return {
    isLoading,
    error,
    success,
    data,
    handleFilterData,
    handleGetAllData,
  };
}
