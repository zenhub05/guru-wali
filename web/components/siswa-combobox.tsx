"use client";

import { useState, useEffect, useRef } from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { api } from "@/lib/api";
import type { Siswa, PaginatedList } from "@/lib/types";

interface SiswaComboboxProps {
  value?: number | null;
  onChange: (siswaId: number, siswa: Siswa) => void;
  className?: string;
}

export function SiswaCombobox({ value, onChange, className = "" }: SiswaComboboxProps) {
  const [open, setOpen] = useState(false);
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .get<PaginatedList<Siswa>>("/api/siswa", { page_size: 500 })
      .then((data) => setSiswaList(data.items || []))
      .catch((err) => console.error("Error fetching siswa for combobox:", err));
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedSiswa = siswaList.find((s) => s.id === value);

  const filtered = siswaList.filter(
    (s) =>
      s.nama.toLowerCase().includes(search.toLowerCase()) ||
      s.nis.toLowerCase().includes(search.toLowerCase()) ||
      s.kelas.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between rounded-2xl border border-slate-200/90 bg-slate-50/60 hover:bg-slate-50 px-3.5 py-2.5 text-xs text-left font-medium text-slate-800 shadow-xs focus:bg-white focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 transition-all cursor-pointer"
      >
        <span>
          {selectedSiswa
            ? `${selectedSiswa.nama} (${selectedSiswa.kelas} - ${selectedSiswa.nis})`
            : "-- Pilih Siswa --"}
        </span>
        <ChevronsUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 w-full rounded-2xl border border-slate-100 bg-white shadow-xl z-50 p-2 overflow-hidden">
          <div className="p-2 mb-1 border-b border-slate-100 flex items-center gap-2 bg-slate-50/80 rounded-xl">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Ketik nama atau NIS..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
              className="w-full text-xs outline-none bg-transparent text-slate-800 placeholder-slate-400"
            />
          </div>

          <div className="max-h-56 overflow-y-auto py-1 space-y-0.5 text-xs">
            {filtered.length === 0 ? (
              <div className="py-3 text-center text-slate-400">Siswa tidak ditemukan</div>
            ) : (
              filtered.map((s) => {
                const isSelected = s.id === value;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onChange(s.id, s);
                      setOpen(false);
                      setSearch("");
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-left rounded-xl hover:bg-violet-50 hover:text-violet-900 transition-colors ${
                      isSelected ? "bg-violet-50 font-semibold text-violet-900" : "text-slate-700"
                    }`}
                  >
                    <div>
                      <div className="font-medium text-slate-900">{s.nama}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {s.kelas} • NIS {s.nis}
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-violet-600 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

