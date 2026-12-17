import { NativeSelect } from "../../../shared/ui/native-select";
export function Period({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <NativeSelect
      aria-label={label}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
    >
      <option value={1}>Aujourd’hui</option>
      <option value={7}>7 derniers jours</option>
      <option value={30}>30 derniers jours</option>
    </NativeSelect>
  );
}
