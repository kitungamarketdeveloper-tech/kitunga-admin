import { Search } from "lucide-react";
import { Input } from "../../../shared/ui/input";
import { Button } from "../../../shared/ui/button";
export function SearchBox({
  value,
  change,
  placeholder,
}: {
  value: string;
  change: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="cat-search">
      <Search size={19} />
      <Input
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </div>
  );
}
export function Chips({
  options,
  value,
  change,
}: {
  options: string[][];
  value: string;
  change: (v: string) => void;
}) {
  return (
    <div className="cat-chips">
      {options.map(([id, label]) => (
        <Button key={id} aria-pressed={id === value} onClick={() => change(id)}>
          {label}
        </Button>
      ))}
    </div>
  );
}
export function StockBadge({ qty }: { qty: number }) {
  return (
    <span className={"cat-stock" + (qty ? "" : " out")}>
      {qty ? "En stock" : "Rupture"}
    </span>
  );
}
