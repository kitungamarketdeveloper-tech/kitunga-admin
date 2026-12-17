/** Calendar helpers for Kinshasa reporting windows, independent of business domains. */
export function today(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Kinshasa" }).format(now);
}
export function daysBefore(day: string, offset: number) {
  return new Date(Date.parse(day) - offset * 86400000).toISOString().slice(0, 10);
}
