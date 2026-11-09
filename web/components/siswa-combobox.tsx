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
      .get<PaginatedList<Siswa>>("/api/siswa")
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
        className="flex w-full items-center justify-between rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-left font-medium text-slate-800 shadow-sm focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
      >
        <span>
          {selectedSiswa
            ? `${selectedSiswa.nama} (${selectedSiswa.kelas} - ${selectedSiswa.nis})`
            : "-- Pilih Siswa --"}
        </span>
        <ChevronsUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1 w-full rounded-md border border-slate-200 bg-white shadow-lg z-50">
          <div className="p-2 border-b border-slate-100 flex items-center gap-2">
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

          <div className="max-h-56 overflow-y-auto py-1 divide-y divide-slate-50 text-xs">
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
                    className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-slate-50 transition-colors ${
                      isSelected ? "bg-blue-50/60 font-semibold text-blue-900" : "text-slate-700"
                    }`}
                  >
                    <div>
                      <div className="font-medium text-slate-900">{s.nama}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {s.kelas} • NIS {s.nis}
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-blue-800 shrink-0" />}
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

