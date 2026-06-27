import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useDeviceData } from "@/hooks/useDeviceHook";
import { useRaspiData } from "@/hooks/useRaspiHook";
import { useSelectedDevice } from "@/context/selected-device-context";
import { CustomDropdown } from "@/ui/components/CustomDropdown";
import { CustomTerminal } from "@/ui/components/CustomTerminal";
import { CustomButton } from "@/ui/components/CustomButton";
import { CustomCheckbox } from "@/ui/components/CustomCheckbox";
import { CustomLoading } from "@/ui/components/CustomLoading";
import { loadStoredLogs } from "@/utils/helpers";
import { getErrorMessage } from "@/api/client";

interface JsonFileItem {
  name?: string;
}

export const ManualInsert: React.FC = () => {
  const { fetchAllDevices } = useDeviceData({});
  const { devices, selectedDevice, setSelectedDevice } = useSelectedDevice();
  const { handleGetJsonFiles, handleGetJsonFileData, json } = useRaspiData();

  const [loading, setLoading] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [checkedFiles, setCheckedFiles] = useState<Record<string, boolean>>({});
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    if (!selectedDevice) return;
    void handleGetJsonFiles({ samId: selectedDevice });
  }, [selectedDevice, handleGetJsonFiles]);

  const appendLog = useCallback((line: string) => {
    setLog((prev) => {
      const newLogs = [...prev, line];
      localStorage.setItem("deviceManualLogs", JSON.stringify(newLogs));
      return newLogs;
    });
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setInitialLoading(true);
        await fetchAllDevices();
        setLog(loadStoredLogs("deviceManualLogs"));
      } catch (error) {
        console.error("Error fetching devices:", error);
      } finally {
        setInitialLoading(false);
      }
    };
    fetchData();
  }, [fetchAllDevices]);

  const jsonFiles = useMemo(() => {
    if (!json) return [] as JsonFileItem[];
    if (Array.isArray(json)) {
      return json.map((name) =>
        typeof name === "string" ? { name } : (name as JsonFileItem)
      );
    }
    return [] as JsonFileItem[];
  }, [json]);

  useEffect(() => {
    setCheckedFiles((prev) => {
      const next = { ...prev };
      jsonFiles.forEach((file) => {
        if (file.name && !(file.name in next)) {
          next[file.name] = false;
        }
      });
      return next;
    });
  }, [jsonFiles]);

  const handleChangeDevice = useCallback(
    (samId: string) => {
      setSelectedDevice(samId);
    },
    [setSelectedDevice]
  );

  const handleStartCollect = useCallback(async () => {
    if (!selectedDevice) return;
    setLoading(true);
    try {
      const selectedFiles = Object.keys(checkedFiles).filter(
        (key) => checkedFiles[key]
      );

      if (selectedFiles.length === 0) {
        appendLog("Tidak ada file yang dipilih untuk diproses.");
        setLoading(false);
        return;
      }

      for (const fileName of selectedFiles) {
        appendLog(`Memproses file: ${fileName}`);
        const res = await handleGetJsonFileData({
          samId: selectedDevice,
          filename: fileName,
          appendLog,
        });

        if (res?.status) {
          appendLog(`File ${fileName} berhasil diproses`);
        } else {
          appendLog(`Gagal memproses file ${fileName}`);
        }
      }

      appendLog("Semua file selesai diproses.");
    } catch (err: unknown) {
      appendLog(`Collect error: ${getErrorMessage(err)}`);
    } finally {
      setLoading(false);
    }
  }, [selectedDevice, handleGetJsonFileData, checkedFiles, appendLog]);

  const dropdownItems = useMemo(
    () =>
      devices
        .filter((d) => d.samId && d.samId !== "")
        .map((d) => ({
          value: d.samId!,
          text: d.samId!,
        })),
    [devices]
  );

  const handleClearLog = useCallback(() => {
    setLog([]);
    localStorage.removeItem("deviceManualLogs");
  }, []);

  const handleCheckFile = useCallback((fileName: string, checked: boolean) => {
    if (!checked) {
      setCheckedFiles({});
    } else {
      setCheckedFiles({ [fileName]: true });
    }
  }, []);

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center h-[80vh] w-full">
        <CustomLoading />
      </div>
    );
  }

  if (dropdownItems.length === 0) {
    return (
      <div className="empty-state h-64 panel">
        No devices available. Register a device first.
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      <div className="panel w-full lg:w-96 shrink-0">
        <div className="panel-header">
          <h3 className="panel-title">File Selection</h3>
        </div>
        <div className="panel-body space-y-4">
          <CustomDropdown
            label="Device"
            itemValue={dropdownItems}
            onChange={handleChangeDevice}
            value={String(selectedDevice || "")}
            placeholder="Select device"
          />

          <div className="rounded-lg border border-surface-200 bg-surface-50/50 p-3 space-y-2">
            <CustomCheckbox id="list-file-toggle" checked label="JSON Files" />
            {jsonFiles.length === 0 ? (
              <p className="text-xs text-muted-foreground py-2">
                No JSON files found for this device.
              </p>
            ) : (
              jsonFiles.map((item, idx) => (
                <CustomCheckbox
                  key={item.name ?? idx}
                  id={`file-${idx}`}
                  checked={!!checkedFiles[item.name ?? ""]}
                  label={item.name || "Unnamed file"}
                  onChange={(val) =>
                    item.name && handleCheckFile(item.name, !!val)
                  }
                />
              ))
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 flex-1 min-w-0 w-full">
        <CustomTerminal logs={log} height="min-h-[360px]" />
        <div className="flex justify-end gap-2">
          <CustomButton
            onClick={handleStartCollect}
            disabled={loading}
            text={loading ? "Processing..." : "Process Files"}
            variant="default"
          />
          <CustomButton
            variant="secondary"
            onClick={handleClearLog}
            text="Clear Log"
          />
        </div>
      </div>
    </div>
  );
};
