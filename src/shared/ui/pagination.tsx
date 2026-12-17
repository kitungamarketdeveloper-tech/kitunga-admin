import { Button } from "./button";
import { ChevronLeft, ChevronRight } from "lucide-react";
export function Pagination({
  page,
  total,
  onChange,
}: {
  page: number;
  total: number;
  onChange: (page: number) => void;
}) {
  if (total < 2) return null;
  return (
    <nav data-slot="pagination" aria-label="Pagination">
      <Button
        variant="outline"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft />
        Précédent
      </Button>
      <span aria-live="polite">
        {page} / {total}
      </span>
      <Button
        variant="outline"
        disabled={page >= total}
        onClick={() => onChange(page + 1)}
      >
        Suivant
        <ChevronRight />
      </Button>
    </nav>
  );
}
