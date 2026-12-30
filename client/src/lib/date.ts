/**
 * Returns today's date in the user's local timezone as YYYY-MM-DD.
 * Avoids off-by-one errors caused by `new Date().toISOString().slice(0, 10)` in UTC+ timezones.
 */
export function getLocalDateIso(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getMonthRangeIso(year: number, monthIndex0: number): { fromDate: string; toDate: string } {
  const first = new Date(year, monthIndex0, 1);
  const last = new Date(year, monthIndex0 + 1, 0);
  return {
    fromDate: getLocalDateIso(first),
    toDate: getLocalDateIso(last),
  };
}
