import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import type { Datas } from "@/types/types";

export interface ViewerExportRow {
  No: number;
  Portable_Name?: string;
  Log_Time: string;
  Over_Speed: string;
  Speed?: number;
}

export function formatViewerExportRows(data: Datas[]): ViewerExportRow[] {
  return data.map((item, index) => ({
    No: index + 1,
    Portable_Name: item.samId,
    Log_Time: new Date(item.createdAt as string).toLocaleString("id-ID", {
      timeZone: "UTC",
    }),
    Over_Speed: item.category === "over speed" ? "TRUE" : "FALSE",
    Speed: item.speed,
  }));
}

export function exportViewerDataToExcel(data: Datas[], device: string): boolean {
  if (!data.length) {
    return false;
  }

  const exportData = formatViewerExportRows(data);
  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const file = new Blob([excelBuffer], {
    type: "application/octet-stream",
  });

  const filename = `data_viewer_${device}_${new Date().toISOString().split("T")[0]}.xlsx`;
  saveAs(file, filename);
  return true;
}
