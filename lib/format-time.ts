// Mirrors lib/format-time.ts in the EXE so the viewer renders timestamps
// identically. All output rendered in IST with 12-hour AM/PM.

const IST = "Asia/Kolkata";
const LOCALE = "en-IN";

export function formatTimeIST(iso: string): string {
  return new Date(iso).toLocaleTimeString(LOCALE, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: IST,
  });
}

export function formatLongDateIST(iso: string): string {
  return new Date(iso).toLocaleDateString(LOCALE, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: IST,
  });
}

export function formatDateTimeIST(iso: string): string {
  return new Date(iso).toLocaleString(LOCALE, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: IST,
  });
}
