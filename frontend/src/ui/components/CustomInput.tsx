import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface CustomInputProps {
  value: string | number | boolean;
  onChange?: (value: string | number) => void;
  placeholder: string;
  readOnly?: boolean;
  disabled?: boolean;
  className?: string;
  label?: string;
  type?: string;
  width?: string;
  min?: number;
  max?: number;
  step?: number;
}

export function CustomInput({
  placeholder,
  onChange,
  value,
  readOnly = false,
  className,
  label,
  type = "text",
  disabled,
  min,
  max,
  step,
}: CustomInputProps) {
  return (
    <div className={cn("min-w-0", className)}>
      {label && <label className="field-label">{label}</label>}
      <Input
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={placeholder}
        className={cn(
          "h-9 rounded-lg border-surface-200 bg-white text-sm shadow-sm transition-all duration-200",
          readOnly && "bg-surface-50 text-surface-600"
        )}
        value={String(value ?? "")}
        onChange={(e) => onChange?.(e.target.value)}
        type={type}
      />
    </div>
  );
}
