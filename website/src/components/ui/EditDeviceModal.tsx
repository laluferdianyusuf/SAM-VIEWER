import type { Device } from "@/types/types";
import { Btn } from "./Btn";

interface EditDeviceModalProps {
  device: Device | null;
  isOpen: boolean;
  isPending: boolean;
  onClose: () => void;
  onSave: (deviceId: string, data: Partial<Device>) => void;
}

export function EditDeviceModal({
  device,
  isOpen,
  isPending,
  onClose,
  onSave,
}: EditDeviceModalProps) {
  if (!isOpen || !device) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!device.deviceId) return;

    const formData = new FormData(e.currentTarget);
    onSave(device.deviceId, {
      samId: String(formData.get("samId") ?? ""),
      deviceIP: String(formData.get("deviceIP") ?? ""),
      cameraIP: String(formData.get("cameraIP") ?? ""),
      cameraType: String(formData.get("cameraType") ?? ""),
      location: String(formData.get("location") ?? ""),
      deviceRootFolder: String(formData.get("deviceRootFolder") ?? ""),
      timezone: Number(formData.get("timezone") || 0),
    });
  };

  return (
    <div
      className="fixed inset-0 bg-surface-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="panel w-full max-w-lg animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-header">
          <h3 className="text-lg font-semibold text-surface-900">Edit Device</h3>
        </div>

        <form onSubmit={handleSubmit} className="panel-body space-y-4">
          <Field label="SAM ID" name="samId" defaultValue={device.samId} />
          <Field
            label="Device IP"
            name="deviceIP"
            defaultValue={device.deviceIP}
            required
          />
          <Field label="Camera IP" name="cameraIP" defaultValue={device.cameraIP} />
          <Field
            label="Camera Type"
            name="cameraType"
            defaultValue={device.cameraType}
          />
          <Field label="Location" name="location" defaultValue={device.location} />
          <Field
            label="Root Folder"
            name="deviceRootFolder"
            defaultValue={device.deviceRootFolder}
          />
          <Field
            label="Timezone (offset)"
            name="timezone"
            type="number"
            defaultValue={String(device.timezone ?? 0)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Btn type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Btn>
            <Btn type="submit" loading={isPending}>
              Save Changes
            </Btn>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        className="input-field"
      />
    </div>
  );
}
