export function Priority({ value }: { value: string }) {
  return (
    <span
      className={
        "al-priority " +
        (value === "Critique"
          ? "danger"
          : value === "Attention"
            ? "caution"
            : "info")
      }
    >
      {value}
    </span>
  );
}
