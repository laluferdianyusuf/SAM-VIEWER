import { cn } from "@/lib/utils";

interface CustomLoadingProps {
  width?: string;
  height?: string;
  classname?: string;
  label?: string;
}

export function CustomLoading({
  width = "w-10",
  height = "h-10",
  classname,
  label = "Loading...",
}: CustomLoadingProps) {
  return (
    <div
      className={cn(
        classname,
        "flex flex-col justify-center items-center gap-3"
      )}
    >
      <div
        className={cn(
          "rounded-full border-[3px] border-surface-200 border-t-brand-600 animate-spin",
          width,
          height
        )}
      />
      <p className="text-sm text-muted-foreground animate-pulse">{label}</p>
    </div>
  );
}
