"use client";

import { useEffect, useState, useRef } from "react";
import { Plus, Edit2, Trash2, Copy, Check, Library, Sparkles, BookOpen } from "lucide-react";
import { api } from "@/lib/api";
import type { BankCatatan } from "@/lib/types";
import { groupByKategori, KATEGORI_ORDER } from "@/components/forms/bank-form.ts";
import { BankFormModal } from "@/components/forms/bank-form.tsx";
import { AppHeader } from "@/components/app-header";
import { gsap, useGSAP } from "@/lib/gsap";

export default function BankCatatanPage() {
  const [bankList, setBankList] = useState<BankCatatan[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BankCatatan | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (loading || !containerRef.current) return;
      gsap.fromTo(
        ".bank-column-item",
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.06,
          duration: 0.35,
          ease: "power2.out",
          clearProps: "all",
        }
      );
    },
    { dependencies: [loading], scope: containerRef }
  );

  const fetchBank = () => {
    setLoading(true);
    api
      .get<BankCatatan[]>("/api/bank-catatan")
      .then((data) => setBankList(data))
      .catch((err) => console.error("Error loading bank catatan:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBank();
  }, []);

  const handleCopy = (item: BankCatatan) => {
    const text = `Topik: ${item.topik}\nTindak Lanjut: ${item.tindak_lanjut}`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus entri bank catatan ini?")) return;
    try {
      await api.del(`/api/bank-catatan/${id}`);
      fetchBank();
    } catch (err) {
      console.error("Gagal menghapus:", err);
    }
  };

  const grouped = groupByKategori(bankList);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header Bar */}
      <AppHeader breadcrumb="Bank Catatan" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black tracking-tight text-slate-900">Bank Catatan Bimbingan</h1>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Pustaka referensi standar permasalahan dan rekomendasi tindak lanjut wali kelas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Template Baru</span>
        </button>
      </div>

      {/* 4 Columns View */}
      {loading ? (
        <div className="py-24 text-center text-xs font-semibold text-slate-400 bg-white rounded-3xl border border-slate-100 shadow-xs">
          Memuat pustaka bank catatan...
        </div>
      ) : (
        <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
          {KATEGORI_ORDER.map((kat) => {
            const items = grouped[kat] || [];
            return (
              <div
                key={kat}
                className="bank-column-item bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden flex flex-col"
              >
                {/* Column Header */}
                <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-xs font-bold text-slate-900 leading-tight">{kat}</h2>
                  <span className="text-[10px] font-mono text-violet-700 bg-violet-50 px-2 py-0.5 rounded-full font-bold">
                    {items.length}
                  </span>
                </div>

                {/* Items */}
                <div className="p-3.5 space-y-3 max-h-[75vh] overflow-y-auto">
                  {items.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-400 font-medium">
                      Belum ada catatan
                    </div>
                  ) : (
                    items.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-2xl border border-slate-100 hover:border-violet-200 bg-slate-50/40 hover:bg-white text-xs transition-all space-y-2.5 group shadow-2xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900 leading-snug">
                            {item.topik}
                          </div>
                          <div className="text-slate-600 mt-1.5 leading-relaxed text-[11px] bg-white p-2.5 rounded-xl border border-slate-100">
                            <span className="font-bold text-slate-700">Tindak Lanjut:</span>{" "}
                            {item.tindak_lanjut}
                          </div>
                        </div>

                        {/* Inline Actions */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100/70">
                          <button
                            type="button"
                            onClick={() => handleCopy(item)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-violet-600 hover:text-violet-800 transition-colors cursor-pointer"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-600">Disalin!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>

                          <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingItem(item);
                                setModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-violet-700 hover:bg-violet-50 rounded-xl transition-colors cursor-pointer"
                              title="Edit Template"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                              title="Hapus Template"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <BankFormModal
        isOpen={modalOpen}
        initialData={editingItem}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchBank}
      />
    </div>
  );
}
