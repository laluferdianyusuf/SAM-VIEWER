import { useState } from "react";
import {
  useDevices,
  useCreateDevice,
  useUpdateDevice,
  useDeleteDevice,
  isAdmin,
} from "@/hooks";
import { useDashboardUser } from "@/components/layout/DashboardLayout";
import { Loading } from "@/components/Loading";
import {
  PageHeader,
  DataTable,
  EditDeviceModal,
  FormInput,
  Btn,
} from "@/components/ui";
import type { Device } from "@/types/types";
import { getErrorMessage } from "@/api/client";
import { notify } from "@/lib/notify";

const emptyDeviceForm = {
  samId: "",
  deviceIP: "",
  cameraIP: "",
  location: "",
};

export function DevicesPage() {
  const { user } = useDashboardUser();
  const { data: devices, isLoading, error } = useDevices();
  const createDevice = useCreateDevice();
  const updateDevice = useUpdateDevice();
  const deleteDevice = useDeleteDevice();
  const [form, setForm] = useState(emptyDeviceForm);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);

  if (isLoading) return <Loading />;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.samId.trim() || !form.deviceIP.trim()) {
      notify.error(null, "SAM ID and Device IP are required");
      return;
    }

    try {
      await createDevice.mutateAsync(form as Device);
      setForm(emptyDeviceForm);
      notify.success("Device added successfully");
    } catch (err) {
      notify.error(err, "Failed to add device");
    }
  };

  const handleUpdate = async (deviceId: string, data: Partial<Device>) => {
    try {
      await updateDevice.mutateAsync({ deviceId, data });
      setEditingDevice(null);
      notify.success("Device updated successfully");
    } catch (err) {
      notify.error(err, "Failed to update device");
    }
  };

  const handleDelete = async (samId: string) => {
    try {
      await deleteDevice.mutateAsync(samId);
      notify.success("Device deleted");
    } catch (err) {
      notify.error(err, "Failed to delete device");
    }
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Devices"
        description="Daftar dan kelola perangkat SAM terdaftar"
      />

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-red-700 text-sm">
          {getErrorMessage(error)}
        </div>
      )}

      {isAdmin(user) && (
        <form onSubmit={handleCreate} className="filter-bar">
          <FormInput
            label="SAM ID"
            placeholder="e.g. SAM01"
            value={form.samId}
            onChange={(e) => setForm({ ...form, samId: e.target.value })}
            required
          />
          <FormInput
            label="Device IP"
            placeholder="192.168.1.10"
            value={form.deviceIP}
            onChange={(e) => setForm({ ...form, deviceIP: e.target.value })}
            required
          />
          <FormInput
            label="Camera IP"
            placeholder="192.168.1.11"
            value={form.cameraIP}
            onChange={(e) => setForm({ ...form, cameraIP: e.target.value })}
          />
          <FormInput
            label="Location"
            placeholder="Site name"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <Btn type="submit" loading={createDevice.isPending}>
            Add Device
          </Btn>
        </form>
      )}

      <DataTable
        data={devices ?? []}
        rowKey={(device) => device.samId ?? device.deviceId ?? ""}
        emptyMessage="No devices found"
        columns={[
          {
            key: "samId",
            header: "SAM ID",
            render: (device) => (
              <span className="font-semibold text-surface-900">
                {device.samId}
              </span>
            ),
          },
          {
            key: "deviceIP",
            header: "Device IP",
            render: (device) => device.deviceIP,
          },
          {
            key: "cameraIP",
            header: "Camera IP",
            render: (device) => device.cameraIP ?? "-",
          },
          {
            key: "location",
            header: "Location",
            render: (device) => device.location ?? "-",
          },
          {
            key: "actions",
            header: "Actions",
            render: (device) =>
              isAdmin(user) ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="btn-ghost px-2 py-1 text-xs"
                    onClick={() => setEditingDevice(device)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="text-red-600 hover:text-red-700 text-xs font-medium px-2 py-1 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                    disabled={deleteDevice.isPending}
                    onClick={() => device.samId && handleDelete(device.samId)}
                  >
                    Delete
                  </button>
                </div>
              ) : (
                "-"
              ),
          },
        ]}
      />

      <EditDeviceModal
        device={editingDevice}
        isOpen={Boolean(editingDevice)}
        isPending={updateDevice.isPending}
        onClose={() => setEditingDevice(null)}
        onSave={handleUpdate}
      />
    </div>
  );
}
