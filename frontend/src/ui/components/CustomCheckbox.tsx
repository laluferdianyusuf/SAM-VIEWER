import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

interface CustomCheckboxProps {
  id: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  className?: string;
}

export function CustomCheckbox({
  id,
  checked,
  onChange,
  label,
  className,
}: CustomCheckboxProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onChange?.(!!v)}
        className="rounded border-surface-300 data-[state=checked]:bg-brand-700 data-[state=checked]:border-brand-700"
      />
      {label && (
        <label
          htmlFor={id}
          className="text-sm text-surface-700 cursor-pointer select-none"
        >
          {label}
        </label>
      )}
    </div>
  );
}
