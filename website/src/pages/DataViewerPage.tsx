import { useState } from "react";
import { useDevices, useFilteredData } from "@/hooks";
import { Loading } from "@/components/Loading";
import { PageHeader, DataTable, FormInput, FormSelect, Btn } from "@/components/ui";

export function DataViewerPage() {
  const { data: devices, isLoading: devicesLoading } = useDevices();
  const [samId, setSamId] = useState("");
  const [appliedSamId, setAppliedSamId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: records, isLoading: dataLoading } = useFilteredData(
    appliedSamId,
    { startDate, endDate },
    Boolean(appliedSamId)
  );

  const handleLoad = () => {
    if (samId) setAppliedSamId(samId);
  };

  if (devicesLoading) return <Loading />;

  const deviceOptions = (devices ?? [])
    .filter((d) => d.samId)
    .map((d) => ({ value: d.samId!, label: d.samId! }));

  return (
    <div className="page-container">
      <PageHeader
        title="Data Viewer"
        description="Filter dan lihat data kecepatan per device"
      />

      <div className="filter-bar">
        <FormSelect
          label="Device"
          value={samId}
          onChange={(e) => setSamId(e.target.value)}
          placeholder="Select SAM ID"
          options={deviceOptions}
        />
        <FormInput
          label="Start Date"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <FormInput
          label="End Date"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
        <Btn type="button" onClick={handleLoad} disabled={!samId}>
          Load Data
        </Btn>
      </div>

      {dataLoading ? (
        <Loading />
      ) : (
        <DataTable
          data={records ?? []}
          rowKey={(row, index) => row.id ?? index}
          emptyMessage={
            appliedSamId
              ? "No data for selected filters"
              : "Select a device and click Load Data"
          }
          columns={[
            {
              key: "speed",
              header: "Speed",
              render: (row) =>
                row.speed != null ? `${row.speed} km/h` : "-",
            },
            {
              key: "category",
              header: "Category",
              render: (row) => (
                <span
                  className={
                    row.category === "over speed"
                      ? "badge bg-red-50 text-red-700 ring-1 ring-red-200"
                      : "badge-success"
                  }
                >
                  {row.category ?? "-"}
                </span>
              ),
            },
            {
              key: "createdAt",
              header: "Created At",
              render: (row) => row.createdAt ?? "-",
            },
          ]}
        />
      )}
    </div>
  );
}
