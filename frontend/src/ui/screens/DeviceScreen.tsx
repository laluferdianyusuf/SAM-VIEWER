import { useEffect, useMemo, useState, useCallback } from "react";
import { Checkbox } from "../../components/ui/checkbox";
import { useDeviceData } from "@/hooks/useDeviceHook";
import { CustomTableHeader } from "../components/CustomTableHeader";
import { CustomTableBody } from "../components/CustomTableBody";
import { CustomInput } from "../components/CustomInput";
import { CustomButton } from "../components/CustomButton";
import { useLocationData } from "@/hooks/useLocationHook";
import { CustomDropdown } from "../components/CustomDropdown";
import { CustomLoading } from "../components/CustomLoading";
import { CustomAlert } from "../components/CustomAlert";
import { AlertCircleIcon, CheckCircle2 } from "lucide-react";
import { CustomModalDialog } from "../components/CustomModalDialog";

interface DeviceForm {
  samId: string;
  deviceIP: string;
  deviceRootFolder: string;
  cameraIP: string;
  cameraType: string;
  location: string;
  utc: boolean;
  timezone: number;
}

const defaultForm: DeviceForm = {
  samId: "",
  deviceIP: "",
  deviceRootFolder: "",
  cameraIP: "",
  cameraType: "",
  location: "",
  utc: false,
  timezone: 8,
};

export const DeviceScreen = () => {
  const {
    devices,
    fetchAllDevices,
    handleGenerateDevice,
    handleDeleteDevice,
    success,
    error,
  } = useDeviceData({});
  const { locations, handleAllLocation } = useLocationData();
  const [form, setForm] = useState<DeviceForm>(defaultForm);
  const [selectedSam, setSelectedSam] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setInitialLoading(true);
      try {
        await fetchAllDevices();
        await handleAllLocation();
      } catch (error) {
        console.error("Failed to fetch devices:", error);
      } finally {
        setInitialLoading(false);
      }
    };
    fetch();
  }, [fetchAllDevices, handleAllLocation]);

  const handleChange = useCallback((field: keyof DeviceForm, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSave = useCallback(async () => {
    if (!form.samId) return;
    await handleGenerateDevice(form);
    await fetchAllDevices();
    handleClear();
  }, [form, handleGenerateDevice, fetchAllDevices]);

  const handleDelete = useCallback(async () => {
    if (!selectedSam) return;
    await handleDeleteDevice({ id: selectedSam });
    await fetchAllDevices();
    handleClear();
  }, [selectedSam, handleDeleteDevice, fetchAllDevices]);

  const handleClear = useCallback(() => {
    setForm(defaultForm);
    setSelectedSam(null);
  }, []);

  const handleRowClick = useCallback((row: any) => {
    console.log(row);

    setForm(row);
    setSelectedSam(row.samId);
  }, []);

  const dropdownItems = useMemo(
    () =>
      locations
        .filter((d) => d.location && d.location.trim() !== "")
        .map((d) => ({
          value: d.location!,
          text: d.location!,
        })),
    [locations]
  );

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
          onClose={() => console.log("alert closed")}
        />
      )}
      {error && (
        <CustomAlert
          title={error}
          icon={<AlertCircleIcon className="text-red-500 h-5 w-5" />}
          variant="destructive"
        />
      )}
      <div className="flex gap-4 p-6 pt-0 max-w-[1000px] mx-auto self-start items-start">
        <div className="border p-4 w-[300px] space-y-2 ">
          <div className="font-semibold border px-2 py-1 text-center text-sm">
            Register New Devices
          </div>

          {[
            { label: "SAM ID", field: "samId", type: "text" },
            { label: "Device IP", field: "deviceIP" },
            { label: "Device Root Folder", field: "deviceRootFolder" },
            { label: "Camera IP", field: "cameraIP" },
            { label: "Camera Type", field: "cameraType" },
          ].map(({ label, field, type }) => (
            <div key={field} className="mb-2">
              <CustomInput
                type={type}
                placeholder={label}
                value={form[field as keyof DeviceForm] ?? ""}
                onChange={(val) => handleChange(field as keyof DeviceForm, val)}
                className="w-full"
              />
            </div>
          ))}

          <CustomDropdown
            label="Locations"
            value={form.location}
            onChange={(val) => handleChange("location", val)}
            placeholder="Select Locations"
            itemValue={dropdownItems}
          />

          <div className="flex items-center gap-2 mt-2">
            <Checkbox
              id="utc"
              checked={form.utc}
              onCheckedChange={(v) => {
                const isUtc = !!v;
                handleChange("utc", isUtc);
                handleChange("timezone", isUtc ? 0 : form.timezone || 8);
              }}
            />
            <label htmlFor="utc" className="text-xs">
              UTC
            </label>
            <span className="ml-auto text-xs">Time Zone</span>
            <CustomInput
              placeholder="Timezone"
              className="text-xs w-16 h-7"
              type="number"
              min={-12}
              max={14}
              step={1}
              value={form.timezone || 8}
              onChange={(val) => handleChange("timezone", Number(val))}
              disabled={form.utc}
            />
          </div>

          <div className="flex justify-between mt-2 gap-1">
            {[
              { label: "Save", action: handleSave },
              { label: "Clear", action: handleClear },
              { label: "Delete", action: handleDelete },
            ].map((item) =>
              item.label === "Delete" ? (
                <CustomModalDialog
                  title="Are you absolutely sure?"
                  cancelLabel="Cancel"
                  description="This action cannot be undone. This will permanently delete your account and remove your data from our servers"
                  onConfirm={item.action}
                  trigger={
                    <CustomButton
                      disabled={!selectedSam}
                      text="Delete"
                      variant="outline"
                    />
                  }
                />
              ) : (
                <CustomButton
                  key={item.label}
                  text={item.label}
                  variant="outline"
                  onClick={item.action}
                />
              )
            )}
          </div>
        </div>

        <div className="overflow-x-auto max-h-72 overflow-y-auto border flex-1 p-4">
          <table className="min-w-[700px] w-full text-sm text-left bg-white border">
            <CustomTableHeader
              headers={[
                "No",
                "SAM ID",
                "Device IP",
                "Camera IP",
                // "Device Username",
                // "Camera Username",
                "Location",
              ]}
            />
            <CustomTableBody
              data={devices}
              selectedId={selectedSam}
              idKey="samId"
              columns={[
                "id",
                "samId",
                "deviceIP",
                "cameraIP",
                // "deviceUsername",
                // "cameraUsername",
                "location",
              ]}
              onRowClick={handleRowClick}
            />
          </table>
        </div>
      </div>
    </>
  );
};
