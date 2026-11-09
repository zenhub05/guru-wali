"use client";

import { useEffect, useState } from "react";
import { X, Search, BookOpen, Check } from "lucide-react";
import { api } from "@/lib/api";
import type { BankCatatan } from "@/lib/types";

interface BankCatatanPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (item: BankCatatan) => void;
}

export function BankCatatanPicker({ isOpen, onClose, onSelect }: BankCatatanPickerProps) {
  const [bankList, setBankList] = useState<BankCatatan[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedKategori, setSelectedKategori] = useState<string>("");

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    api
      .get<BankCatatan[]>("/api/bank-catatan")
      .then((data) => setBankList(data))
      .catch((err) => console.error("Error loading bank catatan:", err))
      .finally(() => setLoading(false));
  }, [isOpen]);

  if (!isOpen) return null;

  const categories = Array.from(new Set(bankList.map((b) => b.kategori))).sort();

  const filtered = bankList.filter((b) => {
    const matchCategory = !selectedKategori || b.kategori === selectedKategori;
    const matchSearch =
      !search ||
      b.topik.toLowerCase().includes(search.toLowerCase()) ||
      b.tindak_lanjut.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-sm">
            <div className="w-7 h-7 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <span>Pilih dari Bank Catatan</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-full hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari permasalahan atau saran..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-slate-200/80 bg-white pl-9 pr-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 shadow-xs"
            />
          </div>

          <select
            value={selectedKategori}
            onChange={(e) => setSelectedKategori(e.target.value)}
            className="rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/10 cursor-pointer"
          >
            <option value="">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {loading ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Memuat data bank catatan...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Tidak ada template catatan yang cocok.
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-100 hover:border-violet-200 hover:bg-violet-50/20 transition-all flex flex-col justify-between gap-3 text-xs bg-white shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold text-violet-700 bg-violet-50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                      {item.kategori}
                    </span>
                  </div>
                  <div className="font-semibold text-slate-900 leading-snug mb-2">
                    {item.topik}
                  </div>
                  <div className="text-slate-600 bg-slate-50/70 p-3 rounded-xl border border-slate-100 leading-relaxed">
                    <span className="font-bold text-slate-700">Tindak Lanjut:</span> {item.tindak_lanjut}
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Gunakan Catatan Ini</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
