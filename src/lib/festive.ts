export const FESTIVE_PERIOD = { start: "2026-12-20", end: "2027-01-08" };
export const QUANTITY_SALE_PERIOD = { start: "2026-12-24", end: "2026-12-26" };

function kyivDate(now: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Kyiv" }).format(now);
}

export function isFestive(now: Date = new Date(), period = FESTIVE_PERIOD) {
  const today = kyivDate(now);
  return today >= period.start && today <= period.end;
}

export function isQuantitySale(now: Date = new Date()) {
  return isFestive(now, QUANTITY_SALE_PERIOD);
}
