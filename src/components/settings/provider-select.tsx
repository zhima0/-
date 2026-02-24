type ProviderOption = {
  value: string;
  label: string;
};

type ProviderSelectProps = {
  label: string;
  name: string;
  value: string;
  options: ProviderOption[];
  onChange: (value: string) => void;
};

export function ProviderSelect({
  label,
  name,
  value,
  options,
  onChange
}: ProviderSelectProps) {
  return (
    <label style={{ display: "grid", gap: "6px" }}>
      <span>{label}</span>
      <select
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={{ padding: "8px 10px", borderRadius: "8px", border: "1px solid #cfd4ff" }}
      >
        {options.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
