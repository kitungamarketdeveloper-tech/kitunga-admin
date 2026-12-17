import { Button } from "./button";
import { ChevronLeft, ChevronRight } from "lucide-react";
export function Pagination({
  page,
  alwaysVisible = false,
  total,
  onChange,
}: {
  page: number;
  alwaysVisible?: boolean;
  total: number;
  onChange: (page: number) => void;
}) {
  if (!alwaysVisible && total < 2) return null;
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
      {!alwaysVisible && (
        <span aria-live="polite">
          {page} / {total}
        </span>
      )}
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
