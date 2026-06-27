import { useState } from "react";
import { IoEyeOutline, IoEyeOffOutline, IoClose } from "react-icons/io5";
import { CiSearch } from "react-icons/ci";

interface InputFieldProps {
  label?: string;
  type?: "text" | "password" | "email";
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  name?: string;
  isDisabled?: boolean;
  width?: string;
  isSearch?: boolean;
  toggleReset?: () => void;
  labelStyle?: string;
  style?: string;
}

export function InputField({
  label,
  type,
  placeholder,
  value,
  onChange,
  name,
  isDisabled,
  width = "w-full",
  isSearch,
  toggleReset,
  labelStyle = "field-label",
  style,
}: InputFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className={width}>
      {label && <label className={labelStyle}>{label}</label>}
      <div className={`relative flex gap-2 ${width}`}>
        <input
          type={showPassword && type === "password" ? "text" : type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          name={name}
          className={`input-field ${style ?? ""} ${isSearch ? "pl-9 pr-9" : ""}`}
          disabled={isDisabled}
        />

        {isSearch && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <CiSearch size={16} />
          </div>
        )}

        {toggleReset && value && value.length > 0 && (
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded"
            onClick={toggleReset}
          >
            <IoClose size={16} />
          </button>
        )}

        {type === "password" && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="btn-secondary px-3 shrink-0"
          >
            {showPassword ? (
              <IoEyeOffOutline size={18} />
            ) : (
              <IoEyeOutline size={18} />
            )}
          </button>
        )}
      </div>
    </div>
  );
}
