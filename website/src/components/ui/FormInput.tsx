import type { InputHTMLAttributes } from "react";

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  wrapperClassName?: string;
}

export function FormInput({
  label,
  wrapperClassName = "",
  className = "",
  id,
  ...props
}: FormInputProps) {
  const inputId = id ?? props.name;

  return (
    <div className={`filter-group ${wrapperClassName}`}>
      {label && (
        <label htmlFor={inputId} className="field-label">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`input-field ${className}`}
        {...props}
      />
    </div>
  );
}
