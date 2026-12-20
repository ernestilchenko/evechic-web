/** Holiday look of the site: on from `start` to `end` inclusive, by Kyiv date. Change the dates for next season. */
export const FESTIVE_PERIOD = { start: "2026-12-20", end: "2027-01-08" };

function kyivDate(now: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Kyiv" }).format(now);
}

export function isFestive(now: Date = new Date(), period = FESTIVE_PERIOD) {
  const today = kyivDate(now);
  return today >= period.start && today <= period.end;
}
