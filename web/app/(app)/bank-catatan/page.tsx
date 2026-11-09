"use client";

import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, Copy, Check, Library } from "lucide-react";
import { api } from "@/lib/api";
import type { BankCatatan } from "@/lib/types";
import { groupByKategori, KATEGORI_ORDER } from "@/components/forms/bank-form.ts";
import { BankFormModal } from "@/components/forms/bank-form.tsx";

export default function BankCatatanPage() {
  const [bankList, setBankList] = useState<BankCatatan[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BankCatatan | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Bank Catatan Bimbingan</h1>
          <p className="text-sm text-slate-500 mt-1">
            Pustaka referensi permasalahan dan rekomendasi tindak lanjut wali kelas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 bg-blue-800 text-white px-4 py-2 rounded-md text-xs font-semibold hover:bg-blue-900 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Template Baru</span>
        </button>
      </div>

      {/* 4 Columns View */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400 bg-white rounded-lg border border-slate-200">
          Memuat bank catatan...
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-4 items-start">
          {KATEGORI_ORDER.map((kat) => {
            const items = grouped[kat] || [];
            return (
              <div
                key={kat}
                className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden flex flex-col"
              >
                {/* Column Header */}
                <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="text-xs font-bold text-slate-800 leading-tight">{kat}</h2>
                  <span className="text-[11px] font-mono text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded-full font-semibold">
                    {items.length}
                  </span>
                </div>

                {/* Items */}
                <div className="p-3 space-y-3 max-h-[75vh] overflow-y-auto">
                  {items.length === 0 ? (
                    <div className="py-6 text-center text-[11px] text-slate-400">
                      Belum ada catatan
                    </div>
                  ) : (
                    items.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-md border border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-white text-xs transition-all space-y-2 group"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 leading-snug">
                            {item.topik}
                          </div>
                          <div className="text-slate-600 mt-1 leading-relaxed text-[11px] bg-white p-2 rounded border border-slate-100">
                            <span className="font-semibold text-slate-700">Tindak Lanjut:</span>{" "}
                            {item.tindak_lanjut}
                          </div>
                        </div>

                        {/* Inline Actions */}
                        <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => handleCopy(item)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-blue-800 transition-colors"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span className="text-emerald-600">Disalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>

                          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingItem(item);
                                setModalOpen(true);
                              }}
                              className="p-1 text-slate-400 hover:text-blue-800 rounded transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                              title="Hapus"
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

