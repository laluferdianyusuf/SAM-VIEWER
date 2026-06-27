import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import {
  useLocations,
  useCreateLocation,
  useUpdateLocation,
  useDeleteLocation,
} from "@/hooks/queries/useLocations";
import type { Locations } from "@/types/types";
import { getErrorMessage } from "@/api/client";

export function useLocationData() {
  const { data: locations = [], refetch, isLoading: queryLoading } =
    useLocations();
  const createMutation = useCreateLocation();
  const updateMutation = useUpdateLocation();
  const deleteMutation = useDeleteLocation();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isLoading =
    queryLoading ||
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  const handleAllLocation = useCallback(async () => {
    setError("");
    try {
      const res = await refetch();
      setSuccess("Locations fetched successfully");
      return res.data;
    } catch (err: unknown) {
      const msg = getErrorMessage(err, "Load unsuccessfully");
      setError(msg);
      toast.error(msg);
    }
  }, [refetch]);

  const handleGenerateLocation = useCallback(
    async (value: Locations) => {
      setError("");
      setSuccess("");
      try {
        const locationName =
          typeof value === "string"
            ? value
            : (value.location ?? String(value));
        await createMutation.mutateAsync(locationName);
        toast.success("Location created successfully");
        setSuccess("Location created successfully");
        await handleAllLocation();
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Generate unsuccessfully");
        toast.error(msg);
        setError(msg);
      }
    },
    [createMutation, handleAllLocation]
  );

  const handleUpdateDevice = useCallback(
    async ({ id, location }: Locations) => {
      if (!id) {
        toast.error("Location ID tidak ditemukan");
        return;
      }
      setError("");
      try {
        await updateMutation.mutateAsync({
          id,
          location: location || "",
        });
        toast.success("Location updated successfully");
        setSuccess("Location updated successfully");
        await handleAllLocation();
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Update unsuccessfully");
        setError(msg);
        toast.error(msg);
      }
    },
    [updateMutation, handleAllLocation]
  );

  const handleDeleteLocation = useCallback(
    async ({ id }: { id: number }) => {
      if (!id) {
        toast.error("ID tidak ditemukan");
        return;
      }
      try {
        await deleteMutation.mutateAsync(id);
        toast.success("Berhasil menghapus lokasi");
        await handleAllLocation();
      } catch (err: unknown) {
        toast.error(getErrorMessage(err, "Gagal menghapus lokasi"));
      }
    },
    [deleteMutation, handleAllLocation]
  );

  return {
    locations,
    isLoading,
    error,
    success,
    handleGenerateLocation,
    handleAllLocation,
    handleUpdateDevice,
    handleDeleteLocation,
  };
}
