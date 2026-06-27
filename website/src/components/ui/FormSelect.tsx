import type { SelectHTMLAttributes } from "react";

interface FormSelectOption {
  value: string;
  label: string;
}

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: FormSelectOption[];
  placeholder?: string;
  wrapperClassName?: string;
}

export function FormSelect({
  label,
  options,
  placeholder,
  wrapperClassName = "",
  className = "",
  id,
  ...props
}: FormSelectProps) {
  const selectId = id ?? props.name;

  return (
    <div className={`filter-group ${wrapperClassName}`}>
      {label && (
        <label htmlFor={selectId} className="field-label">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`select-field ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
