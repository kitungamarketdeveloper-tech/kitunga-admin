import { daysBefore, inRange, type Order } from "../../../shared/orders/orders";
export function summary(rows: Order[], day: string, days: number) {
  const orders = inRange(rows, day, days);
  const activity = Array.from({ length: days === 1 ? 6 : days }, (_, i) => {
    const date = daysBefore(day, days === 1 ? 0 : days - 1 - i);
    const label =
      days === 1
        ? String(i * 4).padStart(2, "0") + " h"
        : date.slice(8) + "/" + date.slice(5, 7);
    const count = orders.filter(
      (row) =>
        row.day === date &&
        (days !== 1 || Math.floor(Number(row.time.slice(0, 2)) / 4) === i),
    ).length;
    return { label, count };
  });
  return {
    activity,
    count: orders.length,
    held: orders.reduce((sum, row) => sum + row.held, 0),
    deliveries: orders.filter((row) => row.state === "complete").length,
    disputes: orders.filter((row) => row.state === "dispute").length,
  };
}
