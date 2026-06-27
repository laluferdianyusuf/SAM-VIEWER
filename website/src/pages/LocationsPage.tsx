import { useState } from "react";
import {
  useLocations,
  useCreateLocation,
  useDeleteLocation,
  isAdmin,
} from "@/hooks";
import { useDashboardUser } from "@/components/layout/DashboardLayout";
import { Loading } from "@/components/Loading";
import { PageHeader, DataTable, FormInput, Btn } from "@/components/ui";
import { Navigate } from "react-router-dom";
import { notify } from "@/lib/notify";

export function LocationsPage() {
  const { user } = useDashboardUser();
  const { data: locations, isLoading } = useLocations();
  const createLocation = useCreateLocation();
  const deleteLocation = useDeleteLocation();
  const [locationName, setLocationName] = useState("");

  if (!isAdmin(user)) {
    return <Navigate to="/dashboard/home" replace />;
  }

  if (isLoading) return <Loading />;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationName.trim()) return;

    try {
      await createLocation.mutateAsync(locationName.trim());
      setLocationName("");
      notify.success("Location added");
    } catch (err) {
      notify.error(err, "Failed to add location");
    }
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Locations"
        description="Kelola lokasi perangkat"
      />

      <form onSubmit={handleCreate} className="filter-bar">
        <FormInput
          label="Location Name"
          placeholder="Enter location name"
          value={locationName}
          onChange={(e) => setLocationName(e.target.value)}
          wrapperClassName="flex-1 min-w-[200px]"
        />
        <Btn type="submit" loading={createLocation.isPending}>
          Add Location
        </Btn>
      </form>

      <DataTable
        data={locations ?? []}
        rowKey={(loc) => loc.id ?? loc.location ?? ""}
        columns={[
          { key: "id", header: "ID", render: (loc) => loc.id },
          {
            key: "location",
            header: "Location",
            render: (loc) => (
              <span className="font-medium text-surface-900">{loc.location}</span>
            ),
          },
          {
            key: "actions",
            header: "Actions",
            render: (loc) => (
              <button
                type="button"
                className="text-red-600 hover:text-red-700 text-xs font-medium px-2 py-1 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                disabled={deleteLocation.isPending}
                onClick={async () => {
                  if (!loc.id) return;
                  try {
                    await deleteLocation.mutateAsync(loc.id);
                    notify.success("Location deleted");
                  } catch (err) {
                    notify.error(err, "Failed to delete location");
                  }
                }}
              >
                Delete
              </button>
            ),
          },
        ]}
      />
    </div>
  );
}
