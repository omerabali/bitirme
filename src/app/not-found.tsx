// SAHİBİ: Kişi 1 (Ömer) · Bulunamadı sayfası (G2-08)
import Link from "next/link";
import { Logo } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-6">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(700px_420px_at_50%_0%,rgba(255,225,90,.25),transparent_60%)]" />
      <div className="max-w-md text-center">
        <Link href="/" aria-label="ProofCV ana sayfa" className="inline-block"><Logo /></Link>
        <p className="mt-10 font-mono text-[11px] uppercase tracking-wider text-soluk">404 · sayfa bulunamadı</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">Bu satır <span className="fosfor">CV’de yok</span>.</h1>
        <p className="mt-3 text-soluk">Aradığın sayfa taşınmış, kaldırılmış ya da bağlantı hatalı olabilir.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Link href="/" className="rounded-full bg-petrol px-5 py-2.5 text-sm font-semibold text-white hover:bg-petrol-koyu">Ana sayfaya dön</Link>
          <Link href="/giris" className="rounded-full border border-cizgi bg-yuzey px-5 py-2.5 text-sm font-semibold hover:border-petrol">Panoma git</Link>
        </div>
      </div>
    </main>
  );
}
