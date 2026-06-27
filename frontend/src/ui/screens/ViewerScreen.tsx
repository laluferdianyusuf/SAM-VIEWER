import { useCallback, useEffect, useMemo, useState } from "react";
import { Checkbox } from "../../components/ui/checkbox";import type { Datas } from "@/types/types";
import { useData } from "@/hooks/useDataHook";
import { useDeviceData } from "@/hooks/useDeviceHook";
import { useSelectedDevice } from "@/context/selected-device-context";
import { resolveVideoUrl } from "@/utils/videoUrl";
import { exportViewerDataToExcel } from "@/services/exportExcel";

import { CustomInput } from "../components/CustomInput";
import { CustomDropdown } from "../components/CustomDropdown";
import { CustomTableHeader } from "../components/CustomTableHeader";
import { CustomTableBody } from "../components/CustomTableBody";
import { CustomLoading } from "../components/CustomLoading";
import { CustomButton } from "../components/CustomButton";

export const ViewerScreen = () => {
  const { selectedDevice, devices } = useSelectedDevice();
  const [startDate, setStartDate] = useState("2025-05-06");
  const [endDate, setEndDate] = useState("2025-10-07");
  const [speedFrom, setSpeedFrom] = useState<number>(1);
  const [speedTo, setSpeedTo] = useState<number>(99);
  const [status, setStatus] = useState<"all" | "over speed">("all");
  const [device, setDevice] = useState<string>("");

  const { data, isLoading, handleFilterData, handleGetAllData } = useData();
  const { fetchAllDevices } = useDeviceData({});
  const [initialLoading, setInitialLoading] = useState(true);

  const [selectedItem, setSelectedItem] = useState<Datas | null>(null);
  const [videoList, setVideoList] = useState<string[]>([]);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  const getVideoUrl = useCallback(
    (path: string) => resolveVideoUrl(path),
    []
  );

  useEffect(() => {
    const fetchDevices = async () => {
      setInitialLoading(true);
      try {
        await fetchAllDevices();
      } catch (error) {
        console.error("Failed to fetch devices:", error);
      } finally {
        setInitialLoading(false);
      }
    };
    fetchDevices();
  }, [fetchAllDevices]);

  useEffect(() => {
    if (selectedDevice) {
      setDevice(selectedDevice);
      return;
    }

    const firstDevice = devices.find((d) => d.samId)?.samId;
    if (firstDevice) {
      setDevice(firstDevice);
    }
  }, [selectedDevice, devices]);

  useEffect(() => {
    if (!device) return;

    void handleGetAllData({ samId: device });
    setSelectedItem(null);
    setVideoList([]);
    setActiveVideo(null);
  }, [device, handleGetAllData]);

  useEffect(() => {
    if (!selectedItem) {
      setVideoList([]);
      setActiveVideo(null);
      return;
    }

    const videosFromGCS = Array.isArray(selectedItem.video)
      ? selectedItem.video
      : typeof selectedItem.video === "string"
      ? [selectedItem.video]
      : [];

    const videosFromLocal = Array.isArray(selectedItem.localVideo)
      ? selectedItem.localVideo
      : typeof selectedItem.localVideo === "string"
      ? [selectedItem.localVideo]
      : [];

    const combinedVideos = [...videosFromGCS, ...videosFromLocal].map(
      getVideoUrl
    );

    setVideoList(combinedVideos);
    setActiveVideo((prev) =>
      combinedVideos.includes(prev!) ? prev : combinedVideos[0] || null
    );
  }, [selectedItem, getVideoUrl]);

  const handleSearch = useCallback(() => {
    if (!device) return;
    handleFilterData({
      samId: device,
      data: {
        minSpeed: speedFrom,
        maxSpeed: speedTo,
        startDate,
        endDate,
        category: status,
      } as unknown as Datas,
    });
    setSelectedItem(null);
  }, [
    device,
    speedFrom,
    speedTo,
    startDate,
    endDate,
    status,
    handleFilterData,
  ]);

  const toggleStatus = useCallback((newStatus: "all" | "over speed") => {
    setStatus((prev) => (prev === newStatus ? "all" : newStatus));
  }, []);

  const deviceOptions = useMemo(() => {
    return Array.isArray(devices) && devices.length > 0
      ? devices
          .filter((d) => d.samId && d.samId !== "")
          .map((item) => ({
            value: item.samId!,
            text: item.samId!,
          }))
      : [];
  }, [devices]);

  const tableHeaders = [
    "No.",
    "Portable Name",
    "Log Time",
    "Is OverSpeed",
    "Speed",
  ];
  const tableColumns: (keyof Datas)[] = [
    "id",
    "samId",
    "createdAt",
    "category",
    "speed",
  ];

  const formattedData = useMemo(() => {
    if (!Array.isArray(data)) return [];

    return data.map((item) => ({
      ...item,
      createdAt: item.createdAt
        ? new Date(item.createdAt as string).toLocaleString("id-ID", {
            timeZone: "UTC",
          })
        : "",
    }));
  }, [data]);

  const handleExportExcel = () => {
    const exported = exportViewerDataToExcel(data ?? [], device);
    if (!exported) {
      alert("Tidak ada data untuk diexport.");
    }
  };

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center h-[80vh] w-full">
        <CustomLoading />
      </div>
    );
  }

  if (!device && deviceOptions.length === 0) {
    return (
      <div className="empty-state h-64 panel">
        No devices available. Register a device first.
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="filter-bar">
        <div className="filter-group">
          <span className="field-label">Date Range</span>
          <div className="filter-group-row">
            <CustomInput
              type="date"
              value={startDate}
              placeholder="Start"
              onChange={(val) => setStartDate(String(val))}
              className="w-36"
            />
            <span className="text-muted-foreground text-xs">to</span>
            <CustomInput
              type="date"
              value={endDate}
              placeholder="End"
              onChange={(val) => setEndDate(String(val))}
              className="w-36"
            />
          </div>
        </div>

        <div className="filter-group">
          <span className="field-label">Speed (km/h)</span>
          <div className="filter-group-row">
            <CustomInput
              type="number"
              value={speedFrom}
              placeholder="Min"
              onChange={(val) => setSpeedFrom(Number(val))}
              className="w-20"
            />
            <span className="text-muted-foreground text-xs">–</span>
            <CustomInput
              type="number"
              value={speedTo}
              placeholder="Max"
              onChange={(val) => setSpeedTo(Number(val))}
              className="w-20"
            />
          </div>
        </div>

        <div className="filter-group">
          <span className="field-label">Status</span>
          <div className="flex items-center gap-3 h-9">
            <label className="flex items-center gap-1.5 text-sm cursor-pointer">
              <Checkbox
                checked={status === "all"}
                onCheckedChange={() => toggleStatus("all")}
              />
              All
            </label>
            <label className="flex items-center gap-1.5 text-sm cursor-pointer">
              <Checkbox
                checked={status === "over speed"}
                onCheckedChange={() => toggleStatus("over speed")}
              />
              Over Speed
            </label>
          </div>
        </div>

        <div className="filter-group w-44">
          <CustomDropdown
            value={device}
            onChange={setDevice}
            itemValue={deviceOptions}
            placeholder="Select device"
            label="Device"
          />
        </div>

        <CustomButton
          text={isLoading ? "Searching..." : "Search"}
          onClick={handleSearch}
          disabled={isLoading}
        />
      </div>

      <div className="flex flex-col xl:flex-row gap-5">
        <div className="panel flex-1 min-w-0">
          <div className="panel-header flex items-center justify-between">
            <h3 className="panel-title">Data Records</h3>
            <CustomButton
              text="Export Excel"
              onClick={handleExportExcel}
              variant="secondary"
              className="h-8 text-xs"
            />
          </div>
          <div className="max-h-[360px] overflow-y-auto">
            {isLoading ? (
              <div className="flex justify-center items-center h-40">
                <CustomLoading width="w-8" height="h-8" label="" />
              </div>
            ) : (
              <table className="data-table">
                <CustomTableHeader headers={tableHeaders} />
                <CustomTableBody
                  data={formattedData}
                  selectedId={selectedItem?.id ?? null}
                  idKey="id"
                  columns={tableColumns}
                  onRowClick={(row) => setSelectedItem(row)}
                  emptyText="No data found"
                />
              </table>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4 w-full xl:w-72 shrink-0">
          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title">Videos</h3>
            </div>
            <div className="panel-body space-y-1.5 max-h-40 overflow-y-auto">
              {videoList.length > 0 ? (
                videoList.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveVideo(url)}
                    className={`w-full p-2 text-left text-xs truncate rounded-lg border transition-colors duration-150 cursor-pointer ${
                      activeVideo === url
                        ? "bg-brand-50 border-brand-300 text-brand-800"
                        : "border-surface-200 hover:bg-surface-50"
                    }`}
                  >
                    Video {idx + 1}
                  </button>
                ))
              ) : (
                <p className="text-xs text-muted-foreground">No videos</p>
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title">Details</h3>
            </div>
            <div className="panel-body space-y-2 text-sm">
              {selectedItem ? (
                <>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Date</span>
                    <span className="font-medium text-surface-800">
                      {selectedItem?.createdAt?.split(",")[0]}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Time</span>
                    <span className="font-medium text-surface-800">
                      {selectedItem?.createdAt?.split(",")[1]}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Over Speed</span>
                    <span
                      className={`font-medium ${
                        selectedItem.category === "over speed"
                          ? "text-red-600"
                          : "text-emerald-600"
                      }`}
                    >
                      {selectedItem.category === "over speed" ? "Yes" : "No"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Speed</span>
                    <span className="font-medium text-surface-800">
                      {selectedItem.speed} km/h
                    </span>
                  </div>
                </>
              ) : (
                <p className="text-muted-foreground text-xs">
                  Select a row to view details
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="panel flex-1 min-w-0 overflow-hidden">
          <div className="panel-header">
            <h3 className="panel-title">Video Preview</h3>
          </div>
          <div className="panel-body p-2">
            {activeVideo ? (
              <video
                key={activeVideo}
                controls
                className="w-full rounded-lg bg-black aspect-video"
              >
                <source src={activeVideo} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            ) : (
              <div className="w-full aspect-video flex items-center justify-center text-muted-foreground bg-surface-50 rounded-lg border border-dashed border-surface-200">
                No video selected
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
