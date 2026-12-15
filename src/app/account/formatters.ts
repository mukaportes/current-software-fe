const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const calendarDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function money(cents: number) {
  return dollars.format(cents / 100);
}

export function dateLabel(iso: string) {
  return calendarDate.format(new Date(iso));
}
