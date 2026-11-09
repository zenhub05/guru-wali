export interface MonthCount {
  bulan: string;
  jumlah: number;
}

export function fillMonths(data: MonthCount[], count = 12): MonthCount[] {
  if (count <= 0) return [];

  let latestYear: number;
  let latestMonth: number;

  if (data.length > 0) {
    const sorted = [...data].sort((a, b) => a.bulan.localeCompare(b.bulan));
    const [y, m] = sorted[sorted.length - 1].bulan.split("-").map(Number);
    latestYear = y;
    latestMonth = m;
  } else {
    const now = new Date();
    latestYear = now.getFullYear();
    latestMonth = now.getMonth() + 1;
  }

  const months: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    let year = latestYear;
    let month = latestMonth - i;
    while (month <= 0) {
      month += 12;
      year -= 1;
    }
    const monthStr = String(month).padStart(2, "0");
    months.push(`${year}-${monthStr}`);
  }

  const dataMap = new Map(data.map((d) => [d.bulan, d.jumlah]));
  return months.map((bulan) => ({
    bulan,
    jumlah: dataMap.get(bulan) ?? 0,
  }));
}

