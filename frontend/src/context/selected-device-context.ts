import { createContext, useContext } from "react";
import type { Device } from "@/types/types";

export interface SelectedDeviceContextValue {
  selectedDevice: string | null;
  setSelectedDevice: (samId: string | null) => void;
  devices: Device[];
}

export const SelectedDeviceContext =
  createContext<SelectedDeviceContextValue | null>(null);

export function useSelectedDevice() {
  const context = useContext(SelectedDeviceContext);
  if (!context) {
    throw new Error(
      "useSelectedDevice must be used within SelectedDeviceProvider"
    );
  }
  return context;
}
