import { memo } from "react";
import { cn } from "@/lib/utils";

interface CustomTableBodyProps<T> {
  data: T[];
  selectedId?: string | number | null;
  idKey?: keyof T;
  columns: (keyof T)[];
  onRowClick?: (row: T) => void;
  emptyText?: string;
}

function CustomTableBodyInner<T extends Record<string, unknown>>({
  data,
  selectedId,
  idKey = "id" as keyof T,
  columns,
  onRowClick,
  emptyText = "No data found",
}: CustomTableBodyProps<T>) {
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <tbody>
        <tr>
          <td
            colSpan={columns.length}
            className="px-4 py-8 text-center text-sm text-muted-foreground bg-surface-50"
          >
            {emptyText}
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody className="divide-y divide-surface-100">
      {data.map((row, idx) => {
        const rowId = row[idKey];
        const isSelected = selectedId === rowId;

        return (
          <tr
            key={String(rowId ?? idx)}
            className={cn(
              "cursor-pointer transition-colors duration-150",
              isSelected
                ? "bg-brand-50 hover:bg-brand-100"
                : "hover:bg-surface-50"
            )}
            onClick={() => onRowClick?.(row)}
          >
            {columns.map((colKey, colIdx) => (
              <td
                key={String(colKey)}
                className={cn(
                  "px-3 py-2.5 text-surface-700",
                  colIdx === 0 && "text-center text-muted-foreground font-medium"
                )}
              >
                {colIdx === 0 ? idx + 1 : String(row[colKey] ?? "")}
              </td>
            ))}
          </tr>
        );
      })}
    </tbody>
  );
}

export const CustomTableBody = memo(
  CustomTableBodyInner
) as typeof CustomTableBodyInner;
