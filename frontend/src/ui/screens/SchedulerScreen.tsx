import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useSelectedDevice } from "@/context/selected-device-context";
import { useDeviceData } from "@/hooks/useDeviceHook";
import { useRaspiData } from "@/hooks/useRaspiHook";
import { useSchedule } from "@/hooks/useScheduleHook";
import {
  SCHEDULE_LOG_COLLECT_KEY,
  SCHEDULE_LOG_SYNC_KEY,
  appendScheduleLog,
  initScheduleLogs,
} from "@/services/scheduleLogs";
import { CustomTerminal } from "@/ui/components/CustomTerminal";
import { useEffect, useRef, useState } from "react";
import { CustomLoading } from "../components/CustomLoading";

export const SchedulerScreen = () => {
  const { selectedDevice } = useSelectedDevice();
  const { handleConnect, handleCollect, isConnect } = useRaspiData();

  const {
    handleGenerateSchedule,
    handleStopSchedule,
    loading,
    handleLoadSchedule,
    handleLoadActiveSchedule,
  } = useSchedule(isConnect);
  const { fetchAllDevices, devices } = useDeviceData({});
  const [startTime, setStartTime] = useState("23:12:00");
  const [type, setType] = useState<"daily" | "12h">("daily");
  const [selectedSamId, setSelectedSamId] = useState<string | null>(null);
  const [logCollect, setLogCollect] = useState<string[]>(() =>
    initScheduleLogs(SCHEDULE_LOG_COLLECT_KEY),
  );
  const [logSync, setLogSync] = useState<string[]>(() =>
    initScheduleLogs(SCHEDULE_LOG_SYNC_KEY),
  );

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hasStartedRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    fetchAllDevices();
    handleLoadSchedule();
    handleLoadActiveSchedule();

    return () => {
      isMountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [fetchAllDevices, handleLoadSchedule, handleLoadActiveSchedule]);

  useEffect(() => {
    if (selectedDevice && devices.length > 0) {
      setSelectedSamId(selectedDevice);
    }
  }, [selectedDevice, devices]);

  const appendLog = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    message: string,
    storageKey?: string,
  ) => {
    if (!isMountedRef.current || !storageKey) return;

    setter((prev) => appendScheduleLog(storageKey, prev, message));
  };

  const handleSamSelect = (samId: string) => {
    setSelectedSamId((prev) => (prev === samId ? null : samId));
  };

  const handleStart = async () => {
    if (!selectedSamId) {
      appendLog(setLogCollect, "No device selected.", SCHEDULE_LOG_COLLECT_KEY);
      return;
    }

    hasStartedRef.current = false;

    appendLog(
      setLogCollect,
      `Schedule created for ${selectedSamId}`,
      SCHEDULE_LOG_COLLECT_KEY,
    );
    await handleGenerateSchedule([selectedSamId], startTime, type);

    const [h, m, s] = startTime.split(":").map(Number);
    const start = new Date();
    start.setHours(h, m, s ?? 0, 0);
    const now = new Date();
    const delay = start.getTime() - now.getTime();

    appendLog(
      setLogCollect,
      `Waiting until ${startTime} to start collect process`,
      SCHEDULE_LOG_COLLECT_KEY,
    );

    if (delay <= 0) {
      runCollect();
    } else {
      timeoutRef.current = setTimeout(runCollect, delay);
    }
  };

  const runCollect = async () => {
    if (hasStartedRef.current || !isMountedRef.current) return;
    hasStartedRef.current = true;

    if (!selectedSamId) return;

    appendLog(
      setLogCollect,
      `Starting collect data for ${selectedSamId}`,
      SCHEDULE_LOG_COLLECT_KEY,
    );

    const connectResult = await handleConnect({
      id: selectedSamId,
      appendLog: (msg: string) =>
        appendLog(setLogCollect, msg, SCHEDULE_LOG_COLLECT_KEY),
    });

    if (!connectResult.status || !isMountedRef.current) {
      appendLog(
        setLogCollect,
        "Gagal konek ke device, collect dibatalkan.",
        SCHEDULE_LOG_COLLECT_KEY,
      );
      return;
    }

    appendLog(
      setLogCollect,
      "Koneksi ke device berhasil, lanjut collect...",
      SCHEDULE_LOG_COLLECT_KEY,
    );

    appendLog(setLogSync, "Syncing with database...", SCHEDULE_LOG_SYNC_KEY);

    const collectResult = await handleCollect({
      id: selectedSamId,
      appendLog: (msg: string) =>
        appendLog(setLogCollect, msg, SCHEDULE_LOG_COLLECT_KEY),
    });

    if (collectResult?.status) {
      appendLog(
        setLogSync,
        collectResult.message || "Sync finished successfully.",
        SCHEDULE_LOG_SYNC_KEY,
      );
    } else {
      appendLog(
        setLogSync,
        collectResult?.message || "Sync failed.",
        SCHEDULE_LOG_SYNC_KEY,
      );
    }
  };

  const handleStop = async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    hasStartedRef.current = false;

    if (selectedSamId) {
      appendLog(
        setLogCollect,
        "Stopping schedule...",
        SCHEDULE_LOG_COLLECT_KEY,
      );
      try {
        await handleStopSchedule({ samIds: [selectedSamId] });
        appendLog(setLogCollect, "Schedule stopped.", SCHEDULE_LOG_COLLECT_KEY);
      } catch {
        appendLog(
          setLogCollect,
          "Failed to stop schedule.",
          SCHEDULE_LOG_COLLECT_KEY,
        );
      }
    }
  };

  const handleClearLogs = () => {
    setLogCollect([]);
    setLogSync([]);
    localStorage.removeItem(SCHEDULE_LOG_COLLECT_KEY);
    localStorage.removeItem(SCHEDULE_LOG_SYNC_KEY);
  };

  return (
    <div className="p-6 pt-0 text-sm max-w-5xl mx-auto">
      <div className="flex gap-4 self-start items-start">
        <div className="border p-4 w-[250px] flex flex-col gap-3">
          <div className="font-semibold">Scheduler</div>

          <div className="space-y-2">
            <div className="flex gap-2 items-center">
              <label className="w-20">Start Time</label>
              <input
                type="time"
                className="border px-2 py-1 w-full text-xs"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>

            <div className="flex justify-between">
              <Button
                className="text-xs px-3 py-1 h-7 rounded-none flex-1"
                onClick={handleStop}
                disabled={loading}
                variant={"outline"}
              >
                Stop
              </Button>
              <Button
                className="text-xs px-3 py-1 h-7 rounded-none flex-1"
                variant={"outline"}
                onClick={handleStart}
                disabled={loading}
              >
                Start
              </Button>
            </div>

            <div className="text-xs text-muted-foreground">
              *Next schedule start at {startTime}
            </div>
          </div>

          <div className="mt-2 text-xs">
            {loading ? (
              <div className="flex justify-center items-center h-32">
                <CustomLoading height="h-10" width="w-10" />
              </div>
            ) : (
              <div
                className={`grid ${
                  devices.length >= 5 ? "grid-cols-3" : "grid-cols-1"
                }`}
              >
                {devices.map((sam) => (
                  <div key={sam.samId}>
                    <Checkbox
                      checked={selectedSamId === sam.samId}
                      onCheckedChange={() => handleSamSelect(sam.samId!)}
                      className="mr-2"
                    />
                    {sam.samId}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 space-y-2 text-xs">
            <div className="font-semibold text-sm">Schedule</div>
            <div>
              <Checkbox
                checked={type === "daily"}
                onCheckedChange={() => setType("daily")}
                className="mr-2"
              />
              Daily
            </div>
            <div>
              <Checkbox
                checked={type === "12h"}
                onCheckedChange={() => setType("12h")}
                className="mr-2"
              />
              Per 12 Hours
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="border px-4 pt-4 border-b-0">
            <div className="font-semibold mb-1 text-black">
              Collect & Schedule Log:
            </div>
            <CustomTerminal height="min-h-[192px]" logs={logCollect} />
          </div>

          <div className="border px-4 pb-4 border-t-0">
            <div className="font-semibold mb-1 text-black">
              Sync & Database Process:
            </div>
            <CustomTerminal height="min-h-[160px]" logs={logSync} />
          </div>

          <div className="flex justify-end mt-2">
            <Button
              variant="outline"
              className="text-xs px-4 py-5 h-7"
              onClick={handleClearLogs}
            >
              Clear Log Box
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
