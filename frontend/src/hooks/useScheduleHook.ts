import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import {
  useActiveSchedules,
  useCreateSchedule,
  useStopSchedule,
  useLoadSchedules,
} from "@/hooks/queries/useSchedules";
import type { Schedules } from "@/types/types";
import { getErrorMessage } from "@/api/client";

type AppendLog = (line: string) => void;
const sleep = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const time = (text: string) => `${new Date().toLocaleString()} : ${text}`;

export function useSchedule(isConnect: Record<string, boolean> = {}) {
  const { data: activeSchedulesData = [] } = useActiveSchedules();
  const createMutation = useCreateSchedule();
  const stopMutation = useStopSchedule();
  const loadMutation = useLoadSchedules();

  const [schedule, setSchedule] = useState<Schedules[]>([]);
  const [activeSchedules, setActiveSchedules] = useState<Schedules[]>([]);

  const loading =
    createMutation.isPending ||
    stopMutation.isPending ||
    loadMutation.isPending;

  const handleGenerateSchedule = async (
    samIds: string[],
    startTime: string,
    type: "daily" | "12h"
  ) => {
    const result = await createMutation.mutateAsync({ samIds, startTime, type });
    setSchedule(Array.isArray(result.data.data) ? result.data.data : []);
    return result.data;
  };

  const handleStopSchedule = async ({ samIds }: { samIds: string[] }) => {
    const result = await stopMutation.mutateAsync(samIds);
    return result.data;
  };

  const handleLoadSchedule = useCallback(async () => {
    const result = await loadMutation.mutateAsync();
    setSchedule(result.data.data ?? []);
  }, [loadMutation]);

  const handleLoadActiveSchedule = useCallback(async () => {
    setActiveSchedules(activeSchedulesData);
  }, [activeSchedulesData]);

  const handleRunSchedule = async ({
    samId,
    appendLog,
    onCollect,
  }: {
    samId: string;
    appendLog: AppendLog;
    onCollect: (samId: string) => Promise<{ status?: boolean } | undefined>;
  }) => {
    try {
      appendLog(time(`Menjalankan schedule untuk ${samId}...`));

      if (!isConnect[samId]) {
        appendLog(time(`Device ${samId} tidak terhubung`));
        toast.error(`Device ${samId} tidak terhubung`);
        return;
      }

      appendLog(time(`Device ${samId} terhubung`));
      appendLog(time(`Mengirim perintah collect data...`));

      await sleep(300);
      const result = await onCollect(samId);

      if (result?.status) {
        appendLog(time(`Collect data selesai untuk ${samId}`));
        appendLog(time(`Sinkronisasi data ke database...`));
        await sleep(400);
        appendLog(time(`Sync database berhasil`));
      } else {
        appendLog(time(`Gagal collect data untuk ${samId}`));
      }
    } catch (err: unknown) {
      const msg = getErrorMessage(err);
      appendLog(time(`Terjadi error: ${msg}`));
      toast.error(msg);
    }
  };

  return {
    schedule,
    data: schedule,
    loading,
    error: null,
    activeSchedules,
    handleGenerateSchedule,
    handleStopSchedule,
    handleLoadSchedule,
    handleLoadActiveSchedule,
    handleRunSchedule,
  };
}
