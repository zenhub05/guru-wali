"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { PeriodeAktif, Semester } from "@/lib/types";

interface PeriodeFilterProps {
  tahunAjaran?: string;
  semester?: string;
  allowAll?: boolean;
  onChange: (periode: { tahun_ajaran?: string; semester?: string }) => void;
}

export function PeriodeFilter({
  tahunAjaran: controlledTahun,
  semester: controlledSemester,
  allowAll = true,
  onChange,
}: PeriodeFilterProps) {
  const [tahunList, setTahunList] = useState<string[]>([]);
  const [selectedTahun, setSelectedTahun] = useState<string>(controlledTahun || "");
  const [selectedSemester, setSelectedSemester] = useState<string>(controlledSemester || "");

  useEffect(() => {
    api
      .get<PeriodeAktif>("/api/pengaturan/periode")
      .then((data) => {
        if (!selectedTahun) {
          setSelectedTahun(data.tahun_ajaran);
          onChange({
            tahun_ajaran: data.tahun_ajaran,
            semester: selectedSemester || (allowAll ? "" : data.semester),
          });
        }
        // Generate list of tahun ajaran options around active period
        const baseYear = parseInt(data.tahun_ajaran.split("/")[0], 10) || new Date().getFullYear();
        const years = [
          `${baseYear - 1}/${baseYear}`,
          `${baseYear}/${baseYear + 1}`,
          `${baseYear + 1}/${baseYear + 2}`,
        ];
        setTahunList(years);
      })
      .catch(() => {
        const currentYear = new Date().getFullYear();
        setTahunList([`${currentYear}/${currentYear + 1}`]);
      });
  }, []);

  const handleTahunChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedTahun(val);
    onChange({ tahun_ajaran: val || undefined, semester: selectedSemester || undefined });
  };

  const handleSemesterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedSemester(val);
    onChange({ tahun_ajaran: selectedTahun || undefined, semester: val || undefined });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={selectedTahun}
        onChange={handleTahunChange}
        aria-label="Filter Tahun Ajaran"
        className="rounded-2xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 cursor-pointer transition-all"
      >
        {allowAll && <option value="">Semua Tahun Ajaran</option>}
        {tahunList.map((t) => (
          <option key={t} value={t}>
            T.A. {t}
          </option>
        ))}
      </select>

      <select
        value={selectedSemester}
        onChange={handleSemesterChange}
        aria-label="Filter Semester"
        className="rounded-2xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 cursor-pointer transition-all"
      >
        {allowAll && <option value="">Semua Semester</option>}
        <option value="Ganjil">Semester Ganjil</option>
        <option value="Genap">Semester Genap</option>
      </select>
    </div>
  );
}

