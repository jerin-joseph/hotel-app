const toUtc = (date: string) => new Date(`${date}T00:00:00Z`);

const shortDay = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  timeZone: "UTC",
});
const longDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const formatShortDay = (date: string) => shortDay.format(toUtc(date)); // "Tue 22"
export const formatDate = (date: string) => longDate.format(toUtc(date)); // "22 Dec 2026"
export const isWeekend = (date: string) =>
  [0, 6].includes(toUtc(date).getUTCDay());
