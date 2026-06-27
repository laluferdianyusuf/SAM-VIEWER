import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  scheduleApi,
  type CreateSchedulePayload,
} from "@/api/services";
import { queryKeys } from "@/api/queryKeys";

export function useSchedules() {
  return useQuery({
    queryKey: queryKeys.schedules.all,
    queryFn: async () => {
      const response = await scheduleApi.getAll();
      return response.data.data ?? [];
    },
  });
}

export function useActiveSchedules() {
  return useQuery({
    queryKey: queryKeys.schedules.active,
    queryFn: async () => {
      const response = await scheduleApi.getActive();
      return response.data.data ?? [];
    },
  });
}

export function useCreateSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSchedulePayload) =>
      scheduleApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.schedules.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.schedules.active });
    },
  });
}

export function useStopSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (samIds: string[]) => scheduleApi.stop(samIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.schedules.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.schedules.active });
    },
  });
}

export function useLoadSchedules() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => scheduleApi.load(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.schedules.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.schedules.active });
    },
  });
}
