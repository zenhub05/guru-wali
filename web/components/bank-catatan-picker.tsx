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
      b.permasalahan.toLowerCase().includes(search.toLowerCase()) ||
      b.saran_tindak_lanjut.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl bg-white rounded-lg border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <BookOpen className="w-4 h-4 text-blue-800" />
            <span>Pilih dari Bank Catatan</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari permasalahan atau saran..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
            />
          </div>

          <select
            value={selectedKategori}
            onChange={(e) => setSelectedKategori(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800"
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
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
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
                className="p-3.5 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/20 transition-all flex flex-col justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-semibold text-blue-800 uppercase tracking-wider">
                      {item.kategori}
                    </span>
                  </div>
                  <div className="font-medium text-slate-900 leading-snug mb-1.5">
                    {item.permasalahan}
                  </div>
                  <div className="text-slate-600 bg-slate-50 p-2 rounded border border-slate-100">
                    <span className="font-semibold text-slate-700">Saran:</span> {item.saran_tindak_lanjut}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-800 text-white rounded text-xs font-semibold hover:bg-blue-900 transition-colors"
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
