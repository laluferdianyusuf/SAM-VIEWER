import { useDataSummary, useDevices } from "@/hooks";
import { Loading } from "@/components/Loading";
import { PageHeader, DataTable, StatCard } from "@/components/ui";

export function HomePage() {
  const { data: devices, isLoading: devicesLoading } = useDevices();
  const { data: summary, isLoading: summaryLoading } = useDataSummary();

  if (devicesLoading || summaryLoading) {
    return <Loading />;
  }

  const summaryList = summary ?? [];

  return (
    <div className="page-container">
      <PageHeader
        title="Dashboard"
        description="Ringkasan perangkat dan data kecepatan SAM"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Total Devices"
          value={devices?.length ?? 0}
          hint="Perangkat terdaftar"
        />
        <StatCard
          label="Summary Records"
          value={summaryList.length}
          hint="Data agregat per SAM ID"
        />
        <StatCard
          label="System Status"
          value="Online"
          accent="success"
          hint="Backend terhubung"
        />
      </div>

      {summaryList.length > 0 ? (
        <DataTable
          data={summaryList}
          rowKey={(row, index) => row.samId ?? index}
          columns={[
            {
              key: "samId",
              header: "SAM ID",
              render: (row) => (
                <span className="font-semibold text-surface-900">
                  {row.samId ?? "-"}
                </span>
              ),
            },
            {
              key: "totalRecords",
              header: "Records",
              render: (row) => row.totalRecords ?? "-",
            },
            {
              key: "averageSpeed",
              header: "Avg Speed",
              render: (row) =>
                row.averageSpeed != null
                  ? `${Number(row.averageSpeed).toFixed(1)} km/h`
                  : "-",
            },
            {
              key: "overSpeed",
              header: "Over Speed",
              render: (row) => (
                <span className="badge-muted">{row.overSpeed ?? "-"}</span>
              ),
            },
          ]}
        />
      ) : (
        <div className="panel empty-state">
          No summary data yet. Add devices and collect data to see statistics.
        </div>
      )}
    </div>
  );
}
