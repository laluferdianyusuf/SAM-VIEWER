import { useEffect, useState, type ReactNode } from "react";
import { useDevices } from "@/hooks/queries/useDevices";
import {
  SelectedDeviceContext,
} from "./selected-device-context";

export function SelectedDeviceProvider({ children }: { children: ReactNode }) {
  const { data: devices = [] } = useDevices();
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedDevice && devices.length > 0) {
      setSelectedDevice(devices[0].samId ?? null);
    }
  }, [devices, selectedDevice]);

  return (
    <SelectedDeviceContext.Provider
      value={{ selectedDevice, setSelectedDevice, devices }}
    >
      {children}
    </SelectedDeviceContext.Provider>
  );
}
