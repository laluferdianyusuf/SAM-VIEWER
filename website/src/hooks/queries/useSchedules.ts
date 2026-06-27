import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  scheduleApi,
  type CreateSchedulePayload,
} from "@/api/services";
import { queryKeys } from "@/api/queryKeys";
import type { Schedule } from "@/types/types";

function parseSchedules(data: Schedule[] | undefined): Schedule[] {
  return (data ?? []).map((schedule) => ({
    ...schedule,
    samIds:
      typeof schedule.samIds === "string"
        ? schedule.samIds
        : JSON.stringify(schedule.samIds ?? []),
  }));
}

export function useSchedules() {
  return useQuery({
    queryKey: queryKeys.schedules.all,
    queryFn: async () => {
      const response = await scheduleApi.getAll();
      return parseSchedules(response.data.data);
    },
  });
}

export function useActiveSchedules() {
  return useQuery({
    queryKey: queryKeys.schedules.active,
    queryFn: async () => {
      const response = await scheduleApi.getActive();
      return parseSchedules(response.data.data);
    },
  });
}

export function useCreateSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSchedulePayload) => scheduleApi.create(payload),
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

export function parseSamIds(samIds?: string): string[] {
  if (!samIds) return [];
  try {
    const parsed = JSON.parse(samIds);
    return Array.isArray(parsed) ? parsed : [String(parsed)];
  } catch {
    return samIds.split(",").map((s) => s.trim()).filter(Boolean);
  }
}
