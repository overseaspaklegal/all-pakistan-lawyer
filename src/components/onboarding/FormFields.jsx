
import React from "react";

const inputClass =
  "w-full rounded-xl border border-[#cfd8dc] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0f766e]";

export function InputField({
  label,
  value,
  onChange,
  placeholder = "",
  type = "text",
  required = false,
  min,
  max,
}) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1.5">
        {label} {required && <span className="text-red-600">*</span>}
      </label>

      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        className={inputClass}
      />
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Select an option",
  required = false,
  optionLabel,
}) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1.5">
        {label} {required && <span className="text-red-600">*</span>}
      </label>

      <select
        value={value}
        onChange={onChange}
        className={`${inputClass} bg-white`}
      >
        <option value="">{placeholder}</option>

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option[optionLabel]}
          </option>
        ))}
      </select>
    </div>
  );
}
