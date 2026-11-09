import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
      <h2 className="text-2xl font-black text-slate-800 tracking-tight mb-2">404 - Halaman Tidak Ditemukan</h2>
      <p className="text-xs text-slate-500 mb-6 max-w-sm">
        Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        href="/"
        className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl text-xs font-bold transition-colors shadow-xs"
      >
        Kembali ke Dasbor
      </Link>
    </div>
  );
}

