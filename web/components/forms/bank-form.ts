export const KATEGORI_ORDER = [
  "Pendampingan Akademik",
  "Pengembangan Kompetensi",
  "Pengembangan Keterampilan",
  "Pembentukan Karakter",
];

export function groupByKategori<T extends { kategori: string; urutan?: number }>(
  items: T[]
): Record<string, T[]> {
  const result: Record<string, T[]> = {};

  for (const kat of KATEGORI_ORDER) {
    const matching = items.filter((item) => item.kategori === kat);
    if (matching.length > 0) {
      result[kat] = matching.sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0));
    }
  }

  for (const item of items) {
    if (!KATEGORI_ORDER.includes(item.kategori)) {
      if (!result[item.kategori]) {
        result[item.kategori] = [];
      }
      result[item.kategori].push(item);
    }
  }

  return result;
}

