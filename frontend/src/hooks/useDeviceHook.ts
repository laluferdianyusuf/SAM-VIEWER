import { useCallback, useState } from "react";
import {
  useDevices,
  useCreateDevice,
  useUpdateDevice,
  useDeleteDevice,
} from "@/hooks/queries/useDevices";
import type { Device } from "@/types/types";
import { getErrorMessage } from "@/api/client";

interface UseDeviceDataProps {
  deviceId?: string;
  closeModal?: () => void;
  value?: Partial<Device>;
}

export function useDeviceData({
  deviceId,
  closeModal,
  value,
}: UseDeviceDataProps = {}) {
  const { data: devices = [], isLoading, refetch } = useDevices();
  const createMutation = useCreateDevice();
  const updateMutation = useUpdateDevice();
  const deleteMutation = useDeleteDevice();

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchAllDevices = useCallback(async () => {
    setError(null);
    try {
      const result = await refetch();
      return result.data;
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed fetched devices"));
    }
  }, [refetch]);

  const handleGenerateDevice = async (deviceValue: Device) => {
    setError(null);
    setSuccess(null);
    try {
      const res = await createMutation.mutateAsync(deviceValue);
      setSuccess("Device created successfully");
      await refetch();
      closeModal?.();
      return res.data;
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Created unsuccessfully"));
    }
  };

  const handleUpdateDevice = async () => {
    if (!deviceId) {
      setError("Device ID not found");
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      const res = await updateMutation.mutateAsync({
        deviceId,
        data: value || {},
      });
      setSuccess("Device updated successfully");
      await refetch();
      closeModal?.();
      return res.data;
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Updated unsuccessfully"));
    }
  };

  const handleDeleteDevice = async ({ id }: { id: string }) => {
    if (!id) {
      setError("SAMID not found");
      return;
    }
    setError(null);
    setSuccess(null);
    try {
      await deleteMutation.mutateAsync(id);
      setSuccess("Device deleted");
      await refetch();
      closeModal?.();
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Delete unsuccessfully"));
    }
  };

  return {
    devices,
    isLoading:
      isLoading ||
      createMutation.isPending ||
      updateMutation.isPending ||
      deleteMutation.isPending,
    error,
    success,
    handleGenerateDevice,
    fetchAllDevices,
    handleUpdateDevice,
    handleDeleteDevice,
  };
}
