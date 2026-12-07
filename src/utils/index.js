// All dates and times are worked out in India time, using the server's clock.
const TZ = "Asia/Kolkata";

export const dateKey = (d = new Date()) => d.toLocaleDateString("en-CA", { timeZone: TZ });

export const timeText = (d) =>
  d ? d.toLocaleTimeString("en-IN", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit" }) : null;

export const clock24 = (d) =>
  d.toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

const utc = (key) => new Date(`${key}T00:00:00Z`);

export const isDateKey = (v) =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(utc(v).getTime()) &&
  utc(v).toISOString().startsWith(v);

export const longDate = (key) =>
  utc(key).toLocaleDateString("en-GB", { timeZone: "UTC", day: "2-digit", month: "short", year: "numeric" });

export const weekday = (key) => utc(key).toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "long" });

export const monthLabel = (monthKey) =>
  utc(`${monthKey}-01`).toLocaleDateString("en-GB", { timeZone: "UTC", month: "long", year: "numeric" });

// Monday to Friday between two dates, leaving out holidays
export function workingDays(from, to, holidays = []) {
  const list = [];
  for (let d = utc(from); d <= utc(to); d.setUTCDate(d.getUTCDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6 && !holidays.includes(key)) list.push(key);
  }
  return list;
}

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const text = (v) => (typeof v === "string" ? v.trim() : "");

export const pick = (source, keys) =>
  Object.fromEntries(keys.filter((k) => source?.[k] !== undefined).map((k) => [k, source[k]]));
