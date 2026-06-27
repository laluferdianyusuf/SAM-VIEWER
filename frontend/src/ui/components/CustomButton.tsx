import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CustomButtonProps {
  className?: string;
  text: string;
  variant?:
    | "default"
    | "outline"
    | "link"
    | "ghost"
    | "secondary"
    | "destructive";
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export function CustomButton({
  className,
  text,
  variant = "default",
  onClick,
  disabled = false,
  type,
}: CustomButtonProps) {
  return (
    <Button
      className={cn(
        "h-9 px-4 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer shadow-sm",
        variant === "default" &&
          "bg-brand-700 hover:bg-brand-800 text-white border-0",
        className
      )}
      variant={variant}
      onClick={onClick}
      disabled={disabled}
      type={type}
    >
      {text}
    </Button>
  );
}
