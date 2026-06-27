import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useDeviceData } from "@/hooks/useDeviceHook";
import { useRaspiData } from "@/hooks/useRaspiHook";
import { useSelectedDevice } from "@/context/selected-device-context";
import type { Device } from "@/types/types";
import { CustomDropdown } from "@/ui/components/CustomDropdown";
import { CustomInput } from "@/ui/components/CustomInput";
import { CustomButton } from "@/ui/components/CustomButton";
import { CustomTerminal } from "@/ui/components/CustomTerminal";
import { CustomLoading } from "@/ui/components/CustomLoading";
import { CustomAlert } from "@/ui/components/CustomAlert";
import { AlertCircleIcon, CheckCircle2 } from "lucide-react";
import { loadStoredLogs } from "@/utils/helpers";
import { getErrorMessage } from "@/api/client";

export const OnlineTab: React.FC = () => {
  const { fetchAllDevices } = useDeviceData({});
  const { devices, selectedDevice, setSelectedDevice } = useSelectedDevice();
  const { handleConnect, handleCollect, error, success, isConnect } =
    useRaspiData();
  const [form, setForm] = useState<Device | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const status = selectedDevice ? (isConnect[selectedDevice] ?? false) : false;

  const appendLog = useCallback((line: string) => {
    setLog((prev) => {
      const newLogs = [...prev, line];
      localStorage.setItem("deviceLogs", JSON.stringify(newLogs));
      return newLogs;
    });
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setInitialLoading(true);
        await fetchAllDevices();
        setLog(loadStoredLogs("deviceLogs"));
      } catch (err) {
        console.error("Error fetching devices:", err);
      } finally {
        setInitialLoading(false);
      }
    };
    fetchData();
  }, [fetchAllDevices]);

  useEffect(() => {
    if (selectedDevice) {
      const found = devices.find((d) => d.samId === selectedDevice);
      setForm(found || null);
    }
  }, [selectedDevice, devices]);

  const handleClearLog = () => {
    setLog([]);
    localStorage.removeItem("deviceLogs");
  };

  const handleChangeDevice = (samId: string) => {
    setSelectedDevice(samId);
  };

  const handleCheckConnection = async () => {
    if (!selectedDevice) {
      appendLog(`${new Date().toLocaleString()} : No device selected`);
      return;
    }

    setLoading(true);
    appendLog(`${new Date().toLocaleString()} : Checking connection...`);

    try {
      const res = await handleConnect({ id: selectedDevice, appendLog });
      appendLog(
        `${new Date().toLocaleString()} : ${
          res?.status ? "Device connected" : "Device disconnected"
        }`
      );
    } catch (err: unknown) {
      appendLog(`Connection error: ${getErrorMessage(err)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleStartCollect = async () => {
    if (!selectedDevice) return;

    try {
      await handleCollect({ id: selectedDevice, appendLog });
    } catch (err: unknown) {
      appendLog(`Collect error: ${getErrorMessage(err)}`);
    }
  };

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

  const formFields = [
    { label: "Device IP Address", key: "deviceIP" },
    { label: "Device Root Folder", key: "deviceRootFolder" },
    { label: "Camera IP Address", key: "cameraIP" },
  ];

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center h-[80vh] w-full">
        <CustomLoading />
      </div>
    );
  }

  return (
    <>
      {success && (
        <CustomAlert
          title={success}
          icon={<CheckCircle2 className="text-green-500 h-5 w-5" />}
        />
      )}
      {error && (
        <CustomAlert
          title={error}
          icon={<AlertCircleIcon className="text-red-500 h-5 w-5" />}
          variant="destructive"
        />
      )}
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        <div className="panel w-full lg:w-96 shrink-0">
          <div className="panel-header">
            <h3 className="panel-title">Device Configuration</h3>
          </div>
          <div className="panel-body space-y-3">
            <CustomDropdown
              label="Device"
              itemValue={dropdownItems}
              onChange={(val) => handleChangeDevice(val)}
              value={String(selectedDevice || "")}
              placeholder="Select device"
            />

            {form &&
              formFields.map((field) => (
                <CustomInput
                  key={field.key}
                  label={field.label}
                  value={String(form[field.key as keyof Device] ?? "")}
                  placeholder={field.label}
                  readOnly
                />
              ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 flex-1 min-w-0 w-full">
          <div className="panel">
            <div className="panel-body flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                <CustomButton
                  onClick={handleCheckConnection}
                  disabled={loading}
                  text={loading ? "Checking..." : "Check Connection"}
                  variant="default"
                />
                <CustomButton
                  onClick={handleStartCollect}
                  disabled={!status}
                  text="Start Collect"
                  variant="default"
                  className={
                    status
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "opacity-50"
                  }
                />
              </div>
              <span
                className={`status-badge ${
                  status ? "status-badge--online" : "status-badge--offline"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    status ? "bg-emerald-500" : "bg-red-500"
                  }`}
                />
                {status ? "Connected" : "Disconnected"}
              </span>
            </div>
          </div>

          <CustomTerminal logs={log} height="min-h-[320px]" />

          <div className="flex justify-end">
            <CustomButton
              variant="secondary"
              onClick={handleClearLog}
              text="Clear Log"
            />
          </div>
        </div>
      </div>
    </>
  );
};
