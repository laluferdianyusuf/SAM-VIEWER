import { useMutation } from "@tanstack/react-query";
import { raspiApi, type ConfigureRaspiPayload } from "@/api/services";

export function useConnectRaspi() {
  return useMutation({
    mutationFn: async (samId: string) => {
      const response = await raspiApi.connect(samId);
      return response.data;
    },
  });
}

export function useCollectRaspi() {
  return useMutation({
    mutationFn: async (samId: string) => {
      const response = await raspiApi.collect(samId);
      return response.data;
    },
  });
}

export function useConfigureRaspi() {
  return useMutation({
    mutationFn: async ({
      samId,
      config,
    }: {
      samId: string;
      config: ConfigureRaspiPayload;
    }) => {
      const response = await raspiApi.configure(samId, config);
      return response.data;
    },
  });
}

export function useFetchRaspiConfig() {
  return useMutation({
    mutationFn: async (samId: string) => {
      const response = await raspiApi.getConfig(samId);
      return response.data;
    },
  });
}

export function useFetchJsonFiles() {
  return useMutation({
    mutationFn: async (samId: string) => {
      const response = await raspiApi.getJsonFiles(samId);
      return response.data;
    },
  });
}

export function useFetchJsonFileData() {
  return useMutation({
    mutationFn: async ({
      samId,
      filename,
    }: {
      samId: string;
      filename: string;
    }) => {
      const response = await raspiApi.getJsonFileData(samId, filename);
      return response.data;
    },
  });
}
