import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Guru Wali — SMK Negeri 1 Jogonalan",
  description: "Aplikasi Pendampingan Siswa dan Jurnal Guru Wali",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-w-[1280px] bg-slate-50 text-slate-900 antialiased font-sans">
        {children}
      </body>
    </html>
  );
}

