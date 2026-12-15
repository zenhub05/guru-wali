"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Lock, AlertCircle } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { ThreeBackdrop } from "@/components/three-backdrop";
import { gsap, useGSAP, useButtonMotion } from "@/lib/gsap";

export default function LoginPage() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useButtonMotion(rootRef);

  useGSAP(
    () => {
      gsap.fromTo(
        ".login-card",
        { opacity: 0, y: 18, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out", clearProps: "transform,opacity" }
      );
    },
    { scope: rootRef }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await api.post("/api/auth/login", { password });
      router.push("/");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.detail || "Kata sandi salah");
      } else {
        setError("Gagal menghubungi server");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={rootRef} className="relative flex min-h-screen items-center justify-center px-4">
      <ThreeBackdrop />
      <div className="login-card relative z-10 w-full max-w-sm rounded-3xl dash-glass-shell p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 bg-gradient-to-tr from-[#22d3ee] to-[#67f3d5] rounded-2xl flex items-center justify-center text-[#042834] mb-3 shadow-lg shadow-cyan-500/25">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-black text-white tracking-tight">
            guruwali<span className="text-[#67f3d5]">.id</span>
          </h1>
          <p className="text-xs font-medium text-cyan-200/70 mt-0.5">SMK Negeri 1 Jogonalan</p>
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-2xl bg-rose-500/20 border border-rose-400/35 p-3.5 text-xs text-rose-100 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="password" className="block text-xs font-bold text-cyan-100 mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi..."
                required
                autoFocus
                className="w-full rounded-2xl border border-cyan-200/25 bg-[#052936]/80 px-3.5 py-2.5 text-xs text-white placeholder-cyan-200/45 focus:border-[#67f3d5] focus:outline-none focus:ring-2 focus:ring-[#67f3d5]/20 transition-all"
              />
              <Lock className="w-4 h-4 text-cyan-200/50 absolute right-3.5 top-2.5 pointer-events-none" />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl dash-mint-active py-3 px-4 text-xs font-extrabold disabled:opacity-50 transition-all cursor-pointer"
          >
            {submitting ? "Memverifikasi..." : "Masuk ke Aplikasi"}
          </button>
        </form>

        <p className="text-center text-[11px] font-medium text-cyan-200/55 mt-6">
          Sistem lokal satu-pengguna • Offline
        </p>
      </div>
    </div>
  );
}
