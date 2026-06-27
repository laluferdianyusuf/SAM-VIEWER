import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { raspiApi, type ConfigureRaspiPayload } from "@/api/services";
import { queryKeys } from "@/api/queryKeys";

export function useRaspiConnection(samId: string, enabled = false) {
  return useQuery({
    queryKey: queryKeys.raspi.connection(samId),
    queryFn: async () => {
      const response = await raspiApi.connect(samId);
      return response.data;
    },
    enabled: Boolean(samId) && enabled,
    retry: false,
  });
}

export function useRaspiConfig(samId: string, enabled = false) {
  return useQuery({
    queryKey: queryKeys.raspi.config(samId),
    queryFn: async () => {
      const response = await raspiApi.getConfig(samId);
      return response.data.data;
    },
    enabled: Boolean(samId) && enabled,
    retry: false,
  });
}

export function useConnectRaspi() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (samId: string) => raspiApi.connect(samId),
    onSuccess: (_data, samId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.raspi.connection(samId),
      });
    },
  });
}

export function useCollectRaspi() {
  return useMutation({
    mutationFn: (samId: string) => raspiApi.collect(samId),
  });
}

export function useConfigureRaspi() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      samId,
      config,
    }: {
      samId: string;
      config: ConfigureRaspiPayload;
    }) => raspiApi.configure(samId, config),
    onSuccess: (_data, { samId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.raspi.config(samId),
      });
    },
  });
}

export function useFetchRaspiConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (samId: string) => raspiApi.getConfig(samId),
    onSuccess: (response, samId) => {
      queryClient.setQueryData(
        queryKeys.raspi.config(samId),
        response.data.data
      );
    },
  });
}
