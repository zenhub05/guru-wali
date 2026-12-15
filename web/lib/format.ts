import { StatusBimbingan } from "./types";

export function localToday(): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" }).format(new Date());
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return "-";
  try {
    const [year, month, day] = dateString.split("-").map(Number);
    if (!year || !month || !day) return dateString;
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return dateString;
  }
}

export function formatShortDate(dateString?: string | null): string {
  if (!dateString) return "-";
  try {
    const [year, month, day] = dateString.split("-").map(Number);
    if (!year || !month || !day) return dateString;
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return dateString;
  }
}

export function statusColor(
  status?: StatusBimbingan | string | null
): "green" | "amber" | "red" | "slate" {
  switch (status) {
    case "Baik":
      return "green";
    case "Perlu Perhatian":
      return "amber";
    case "Butuh Bantuan":
      return "red";
    default:
      return "slate";
  }
}
