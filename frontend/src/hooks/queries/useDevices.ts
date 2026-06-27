import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deviceApi } from "@/api/services";
import { queryKeys } from "@/api/queryKeys";
import type { Device } from "@/types/types";

export function useDevices() {
  return useQuery({
    queryKey: queryKeys.devices.all,
    queryFn: async () => {
      const response = await deviceApi.getAll();
      return response.data.data.device ?? [];
    },
  });
}

export function useCreateDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Device) => deviceApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.devices.all });
    },
  });
}

export function useUpdateDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      deviceId,
      data,
    }: {
      deviceId: string;
      data: Partial<Device>;
    }) => deviceApi.update(deviceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.devices.all });
    },
  });
}

export function useDeleteDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (samId: string) => deviceApi.delete(samId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.devices.all });
    },
  });
}
