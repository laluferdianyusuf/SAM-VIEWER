import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface DropdownItem {
  value: string;
  text: string;
}

interface CustomDropdownProps {
  value: string;
  onChange: (value: string) => void;
  itemValue: DropdownItem[];
  placeholder: string;
  label: string;
  className?: string;
}

export function CustomDropdown({
  value,
  itemValue,
  onChange,
  placeholder,
  label,
  className,
}: CustomDropdownProps) {
  const safeValue = itemValue.some((item) => item.value === value)
    ? value
    : undefined;

  return (
    <div className={cn("min-w-0", className)}>
      <label className="field-label">{label}</label>
      <Select value={safeValue} onValueChange={onChange}>
        <SelectTrigger className="h-9 w-full rounded-lg border-surface-200 bg-white text-sm shadow-sm">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className="rounded-lg border-surface-200">
          <SelectGroup>
            <SelectLabel className="text-xs text-muted-foreground">
              {label}
            </SelectLabel>
            {itemValue.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.text}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
