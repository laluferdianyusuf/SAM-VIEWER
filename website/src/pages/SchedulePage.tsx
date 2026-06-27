import { useEffect, useState } from "react";
import {
  useDevices,
  useActiveSchedules,
  useCreateSchedule,
  useStopSchedule,
  useLoadSchedules,
  parseSamIds,
} from "@/hooks";
import { Loading } from "@/components/Loading";
import { PageHeader, DataTable } from "@/components/ui";
import type { Schedule } from "@/types/types";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/api/client";

export function SchedulePage() {
  const { data: devices, isLoading: devicesLoading } = useDevices();
  const { data: activeSchedules, isLoading: schedulesLoading } =
    useActiveSchedules();
  const createSchedule = useCreateSchedule();
  const stopSchedule = useStopSchedule();
  const loadSchedules = useLoadSchedules();

  const [selectedSamIds, setSelectedSamIds] = useState<string[]>([]);
  const [startTime, setStartTime] = useState("08:00");
  const [type, setType] = useState<"daily" | "12h">("daily");

  useEffect(() => {
    loadSchedules.mutate(undefined, {
      onError: (err) => notify.error(err, "Failed to load schedules"),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (devicesLoading || schedulesLoading) return <Loading />;

  const toggleSamId = (samId: string) => {
    setSelectedSamIds((prev) =>
      prev.includes(samId)
        ? prev.filter((id) => id !== samId)
        : [...prev, samId]
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedSamIds.length === 0) {
      notify.error(null, "Select at least one device");
      return;
    }

    try {
      const response = await createSchedule.mutateAsync({
        samIds: selectedSamIds,
        startTime,
        type,
      });
      notify.success(response.data.message ?? "Schedule created");
    } catch (err) {
      notify.error(err, "Failed to create schedule");
    }
  };

  const handleStop = async (samIds: string[]) => {
    try {
      const response = await stopSchedule.mutateAsync(samIds);
      notify.success(response.data.message ?? "Schedule stopped");
    } catch (err) {
      notify.error(err, "Failed to stop schedule");
    }
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Scheduler"
        description="Atur jadwal otomatis collect data per device"
      />

      <form onSubmit={handleCreate} className="panel p-5 space-y-5">
        <div>
          <p className="field-label mb-3">Select Devices</p>
          <div className="flex flex-wrap gap-2">
            {(devices ?? []).map((device) => (
              <label
                key={device.samId}
                className={`flex items-center gap-2 text-sm rounded-lg px-3 py-2 cursor-pointer border transition-all duration-200 ${
                  selectedSamIds.includes(device.samId ?? "")
                    ? "border-brand-500 bg-brand-50 text-brand-800"
                    : "border-surface-200 hover:bg-surface-50"
                }`}
              >
                <input
                  type="checkbox"
                  className="rounded border-surface-300 text-brand-600 focus:ring-brand-500"
                  checked={selectedSamIds.includes(device.samId ?? "")}
                  onChange={() => device.samId && toggleSamId(device.samId)}
                />
                {device.samId}
              </label>
            ))}
            {(devices ?? []).length === 0 && (
              <p className="text-sm text-slate-400">No devices available</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-4 items-end">
          <div className="filter-group">
            <label className="field-label">Start Time</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="input-field w-auto"
              required
            />
          </div>
          <div className="filter-group">
            <label className="field-label">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "daily" | "12h")}
              className="select-field"
            >
              <option value="daily">Daily</option>
              <option value="12h">Every 12 hours</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={createSchedule.isPending}
            className="btn-primary"
          >
            {createSchedule.isPending ? "Creating..." : "Create Schedule"}
          </button>
        </div>
      </form>

      <div>
        <h3 className="text-sm font-semibold text-surface-800 mb-3">
          Active Schedules
        </h3>
        <DataTable
          data={activeSchedules ?? []}
          rowKey={(schedule) => schedule.id ?? schedule.startTime ?? ""}
          emptyMessage="No active schedules"
          columns={[
            {
              key: "samIds",
              header: "SAM IDs",
              render: (schedule: Schedule) =>
                parseSamIds(schedule.samIds).join(", ") || "-",
            },
            {
              key: "startTime",
              header: "Start Time",
              render: (schedule) => schedule.startTime ?? "-",
            },
            {
              key: "type",
              header: "Type",
              render: (schedule) => schedule.type ?? "-",
            },
            {
              key: "actions",
              header: "Actions",
              render: (schedule) => {
                const samIds = parseSamIds(schedule.samIds);
                return (
                  <button
                    type="button"
                    className="text-red-600 text-xs hover:underline disabled:opacity-50"
                    disabled={stopSchedule.isPending || samIds.length === 0}
                    onClick={() => handleStop(samIds)}
                  >
                    Stop
                  </button>
                );
              },
            },
          ]}
        />
      </div>

      {loadSchedules.isPending && (
        <p className="text-xs text-slate-400">Syncing schedules with server...</p>
      )}
      {loadSchedules.isError && (
        <p className="text-xs text-red-500">
          {getErrorMessage(loadSchedules.error)}
        </p>
      )}
    </div>
  );
}
