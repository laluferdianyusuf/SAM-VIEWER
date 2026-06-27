import { useDeviceData } from "@/hooks/useDeviceHook";
import { useEffect, useMemo, useState } from "react";
import type { Device } from "@/types/types";
import { useRaspiData } from "@/hooks/useRaspiHook";
import { deviceApi } from "@/api/services/device.service";
import { getErrorMessage } from "@/api/client";
import { CustomDropdown } from "../components/CustomDropdown";
import { CustomButton } from "../components/CustomButton";
import { CustomInput } from "../components/CustomInput";
import { CustomLoading } from "../components/CustomLoading";
import { CustomAlert } from "../components/CustomAlert";
import { AlertCircleIcon, CheckCircle2 } from "lucide-react";

export const SettingScreen = () => {
  const { fetchAllDevices, devices, isLoading } = useDeviceData({});
  const {
    handleConfigure,
    handleGetConfig,
    config,
    error,
    success,
    isLoading: raspiLoading,
  } = useRaspiData();
  const [selectedDevice, setSelectedDevice] = useState<string>("");
  const [form, setForm] = useState<Device | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [calRawSpeed, setCalRawSpeed] = useState("");
  const [calActualSpeed, setCalActualSpeed] = useState("");
  const [calFactor, setCalFactor] = useState(1);
  const [calOffset, setCalOffset] = useState(0);
  const [calPreview, setCalPreview] = useState<number | null>(null);
  const [calLoading, setCalLoading] = useState(false);
  const [calMessage, setCalMessage] = useState("");

  useEffect(() => {
    fetchAllDevices();
  }, []);

  useEffect(() => {
    if (devices.length > 0) {
      setSelectedDevice(devices[0].samId!);
      setForm(devices[0]);
    }
  }, [devices]);

  useEffect(() => {
    if (selectedDevice) {
      const found = devices.find((d) => d.samId === selectedDevice);
      setForm(found || null);
      setIsEditing(false);
      void loadCalibration(selectedDevice);
    }
  }, [selectedDevice, devices]);

  const loadCalibration = async (samId: string) => {
    try {
      const res = await deviceApi.getCalibration(samId);
      const cal = res.data.data?.calibration;
      if (cal) {
        setCalFactor(Number(cal.factor ?? 1));
        setCalOffset(Number(cal.offset ?? 0));
      }
      setCalPreview(null);
      setCalMessage("");
    } catch {
      setCalFactor(1);
      setCalOffset(0);
    }
  };

  const handlePreviewCalibration = async () => {
    const raw = Number(calRawSpeed);
    const actual = Number(calActualSpeed);
    if (!raw || raw <= 0 || actual < 0) {
      setCalMessage("Isi kecepatan terbaca alat dan kecepatan referensi (GPS/radar).");
      return;
    }

    setCalLoading(true);
    setCalMessage("");
    try {
      const res = await deviceApi.previewCalibration({
        rawSpeed: raw,
        actualSpeed: actual,
      });
      const data = res.data.data;
      if (data) {
        setCalFactor(data.calibration.factor);
        setCalOffset(data.calibration.offset);
        setCalPreview(data.preview.calibratedSpeed);
        setCalMessage(
          `Preview: ${raw} km/h → ${data.preview.calibratedSpeed} km/h (factor ${data.calibration.factor.toFixed(4)})`
        );
      }
    } catch (err) {
      setCalMessage(getErrorMessage(err, "Gagal preview kalibrasi"));
    } finally {
      setCalLoading(false);
    }
  };

  const handleSaveCalibration = async () => {
    if (!selectedDevice) return;
    const raw = Number(calRawSpeed);
    const actual = Number(calActualSpeed);
    if (!raw || !actual) {
      setCalMessage("Isi kecepatan referensi terlebih dahulu.");
      return;
    }

    setCalLoading(true);
    try {
      await deviceApi.saveCalibration(selectedDevice, {
        rawSpeed: raw,
        actualSpeed: actual,
      });
      setCalMessage("Kalibrasi tersimpan. Data collect berikutnya akan disesuaikan.");
      await loadCalibration(selectedDevice);
    } catch (err) {
      setCalMessage(getErrorMessage(err, "Gagal menyimpan kalibrasi"));
    } finally {
      setCalLoading(false);
    }
  };

  const handleResetCalibration = async () => {
    if (!selectedDevice) return;
    setCalLoading(true);
    try {
      await deviceApi.resetCalibration(selectedDevice);
      setCalFactor(1);
      setCalOffset(0);
      setCalPreview(null);
      setCalRawSpeed("");
      setCalActualSpeed("");
      setCalMessage("Kalibrasi direset ke default (1:1).");
    } catch (err) {
      setCalMessage(getErrorMessage(err, "Gagal reset kalibrasi"));
    } finally {
      setCalLoading(false);
    }
  };

  const handleChange = (field: keyof Device, value: string) => {
    if (!form) return;
    setForm({ ...form, [field]: value });
  };

  const handleSend = async () => {
    if (!form) return;
    await handleConfigure({
      samId: form.samId!,
      config: {
        speed_limit: form.speed_limit as number,
        record: form.record as number,
      },
    });
    setIsEditing(false);
  };

  const handleConfig = async () => {
    if (!form) return;
    await handleGetConfig({ samId: form.samId! });
  };

  const speedValue = form?.speed_limit ?? config?.speed_limit ?? 0;
  const durationValue = form?.record ?? config?.record ?? 0;
  const gatewayValue = form?.gateway ?? config?.gateway ?? "";
  const subnetValue = form?.subnet ?? config?.subnet ?? "";
  const ipValue = form?.deviceIP ?? config?.ip ?? "";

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

  if (isLoading) {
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
      <div className="p-6 pt-0 w-full max-w-4xl mx-auto text-sm">
        <div className="flex items-center self-start gap-2 mb-4 ">
          <CustomDropdown
            label="Devices"
            value={selectedDevice}
            onChange={(val) => setSelectedDevice(val)}
            placeholder="Select device"
            itemValue={dropdownItems}
          />

          <CustomButton
            variant="outline"
            text="Get Config"
            onClick={handleConfig}
            className="ml-4 border p-2 px-5"
          />
          <CustomButton
            variant="outline"
            text="Edit"
            onClick={() => setIsEditing(true)}
            className="border p-2 px-5"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 gap-y-3 mb-6 items-start">
          <div className="space-y-3 border p-3">
            <CustomInput
              placeholder="Device IP Address"
              className="shadow-none"
              value={ipValue || ""}
              readOnly
              label="Device IP Address"
            />
            <CustomInput
              placeholder="Device Root Folder"
              className="shadow-none"
              value={form?.deviceRootFolder || ""}
              readOnly
              label="Device Root Folder"
            />
            <CustomInput
              placeholder="Camera IP"
              className="shadow-none"
              value={form?.cameraIP || ""}
              readOnly
              label="Camera IP"
            />
            <CustomInput
              placeholder="Camera Root Folder"
              className="shadow-none"
              value={form?.cameraRootFolder || ""}
              readOnly
              label="Camera Root Folder"
            />
          </div>

          <div className="space-y-3 border p-3">
            {raspiLoading ? (
              <div className="flex justify-center items-center h-[55vh] w-full">
                <CustomLoading />
              </div>
            ) : (
              <>
                <CustomInput
                  placeholder="Device ID"
                  className="shadow-none"
                  value={form?.samId || ""}
                  readOnly
                  label="Device ID"
                />
                <div className="flex items-center gap-2">
                  <CustomInput
                    placeholder="Speed Threshold"
                    className="shadow-none w-full"
                    value={speedValue}
                    readOnly={!isEditing}
                    label="Speed Threshold"
                    onChange={(val) => handleChange("speed_limit", String(val))}
                  />
                  <CustomInput
                    placeholder="Video Duration"
                    className="shadow-none w-full"
                    value={durationValue}
                    readOnly={!isEditing}
                    label="Video Duration"
                    onChange={(val) => handleChange("record", String(val))}
                  />
                </div>
                <CustomInput
                  placeholder="Device Subnet Mask"
                  className="shadow-none"
                  value={subnetValue || ""}
                  readOnly
                  label="Device Subnet Mask"
                />
                <CustomInput
                  placeholder="Device GateWay"
                  className="shadow-none"
                  value={gatewayValue || ""}
                  readOnly
                  label="Device GateWay"
                />
                <CustomInput
                  placeholder="Device Timezone"
                  className="shadow-none w-[25%]"
                  value={config?.timezone || 0}
                  readOnly
                  label="Device Timezone"
                />
                <CustomInput
                  placeholder="Time Server"
                  className="shadow-none"
                  value={config?.timeserver || ""}
                  readOnly
                  label="Time Server"
                />
              </>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 items-start">
          {isEditing ? (
            <>
              <CustomButton
                text="Send"
                onClick={handleSend}
                variant="outline"
              />
              <CustomButton
                text="Cancel"
                onClick={() => setIsEditing(false)}
                variant="outline"
              />
            </>
          ) : null}
        </div>

        <div className="panel mt-6">
          <div className="panel-header">
            <h3 className="panel-title">Kalibrasi Kecepatan</h3>
          </div>
          <div className="panel-body space-y-4">
            <p className="text-xs text-muted-foreground leading-relaxed">
              Jika alat membaca lebih rendah/tinggi dari kenyataan, ukur dengan GPS atau
              radar lalu masukkan nilai referensi. Rumus:{" "}
              <span className="font-mono text-brand-700">
                kecepatan = (terbaca × factor) + offset
              </span>
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <CustomInput
                label="Kecepatan terbaca alat (km/h)"
                type="number"
                placeholder="Contoh: 72"
                value={calRawSpeed}
                onChange={(val) => setCalRawSpeed(String(val))}
              />
              <CustomInput
                label="Kecepatan sebenarnya / referensi (km/h)"
                type="number"
                placeholder="Contoh: 80 (dari GPS)"
                value={calActualSpeed}
                onChange={(val) => setCalActualSpeed(String(val))}
              />
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="badge-muted">Factor: {calFactor.toFixed(4)}</span>
              <span className="badge-muted">Offset: {calOffset.toFixed(2)} km/h</span>
              {calPreview != null && (
                <span className="badge-success">Hasil: {calPreview} km/h</span>
              )}
            </div>

            {calMessage && (
              <p className="text-xs text-surface-700 bg-surface-50 border border-surface-200 rounded-lg px-3 py-2">
                {calMessage}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <CustomButton
                text={calLoading ? "..." : "Preview"}
                onClick={handlePreviewCalibration}
                disabled={calLoading}
              />
              <CustomButton
                text={calLoading ? "..." : "Simpan Kalibrasi"}
                onClick={handleSaveCalibration}
                disabled={calLoading}
              />
              <CustomButton
                text="Reset"
                variant="secondary"
                onClick={handleResetCalibration}
                disabled={calLoading}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
