
import Select from "react-select";

export default function SearchableCitySelect({
  value = "",
  onChange,
  options = [],
  placeholder = "Any city",
  
}) {
  const cityOptions = options.map((item) => ({
    value: item.value,
    label: item.city,
  }));

  const selectedOption =
    cityOptions.find((item) => item.value === value) || null;
    const allOptions = [
  { value: "", label: "Any city" },
  ...cityOptions,
];

  const customStyles = {
    control: (base) => ({
      ...base,
      minHeight: "24px",
      border: "none",
      boxShadow: "none",
      backgroundColor: "transparent",
      cursor: "text",
    }),
    valueContainer: (base) => ({
      ...base,
      padding: "0",
    }),
  input: (base) => ({
  ...base,
  margin: "0",
  padding: "0",
  color: "#172b42",
  fontSize: "14px",
  fontWeight: 600,
  cursor: "text",
  caretColor: "#172b42",
}),

singleValue: (base) => ({
  ...base,
  color: "inherit",
  fontSize: "16px",
  fontWeight: "inherit",
  position: "absolute",
  pointerEvents: "none",
}),
    placeholder: (base) => ({
  ...base,
  color: "inherit",
  fontSize: "16px",
  fontWeight: "inherit",
}),
    indicatorsContainer: (base) => ({
      ...base,
      padding: "0",
    }),
    dropdownIndicator: (base) => ({
      ...base,
      padding: "4px",
      color: "#94a3b8",
    }),
    indicatorSeparator: () => ({
      display: "none",
    }),
    menu: (base) => ({
      ...base,
      zIndex: 100,
      marginTop: "8px",
      borderRadius: "12px",
      overflow: "hidden",
    }),
    menuList: (base) => ({
      ...base,
      maxHeight: "240px",
      padding: "4px",
    }),
    option: (base, state) => ({
      ...base,
      fontSize: "inherit",
      fontWeight: "inherit",
      borderRadius:"4px",
      color: "inherit",
      backgroundColor: state.isFocused ? "#f0f0ed" : "white",
      cursor: "pointer",
    }),
  };

  return (
   <Select
  classNamePrefix="city-select"
  options={allOptions}
  value={selectedOption}
  onChange={(option) => onChange(option?.value || "")}
  placeholder={placeholder}
  isSearchable
  isClearable={false}
  openMenuOnClick
  openMenuOnFocus
  styles={customStyles}
  noOptionsMessage={() => "No cities found"}
  menuPlacement="auto"
  filterOption={(candidate, input) =>
    candidate.label.toLowerCase().startsWith(input.toLowerCase())
  }
/>
  );
}
