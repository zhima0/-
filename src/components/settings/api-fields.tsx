type ApiFieldProps = {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "password";
  placeholder?: string;
};

export function ApiField({
  label,
  name,
  value,
  onChange,
  type = "password",
  placeholder = ""
}: ApiFieldProps) {
  return (
    <label style={{ display: "grid", gap: "6px" }}>
      <span>{label}</span>
      <input
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        style={{ padding: "8px 10px", borderRadius: "8px", border: "1px solid #cfd4ff" }}
      />
    </label>
  );
}
