import type { StatusBimbingan } from "@/lib/types";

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

