"use client";
// SAHİBİ: Kişi 1 (Ömer) · Beklenmeyen hata sayfası (G2-08). Teknik ayrıntı gösterilmez; hata kodu verilir.
import Link from "next/link";
import { useEffect } from "react";
import { Logo } from "@/components/ui";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const missingEnv = error.message?.includes("Supabase bağlantısı tanımlı değil");
  return (
    <main className="grid min-h-[70vh] place-items-center px-6">
      <div className="max-w-md text-center">
        <Logo />
        <p className="mt-10 font-mono text-[11px] uppercase tracking-wider text-soluk">Bir şeyler ters gitti</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">Bu sayfa şu an açılamadı</h1>
        <p className="mt-3 text-soluk">
          {missingEnv
            ? "Uygulama veritabanına bağlanamıyor: .env.local dosyasındaki Supabase ayarları eksik."
            : "Bağlantını kontrol edip tekrar dene. Sorun sürerse aşağıdaki kodu ekiple paylaş."}
        </p>
        {error.digest && <p className="mt-3 font-mono text-xs text-soluk">Hata kodu: {error.digest}</p>}
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={reset} className="rounded-full bg-petrol px-5 py-2.5 text-sm font-semibold text-white hover:bg-petrol-koyu">Tekrar dene</button>
          <Link href="/" className="rounded-full border border-cizgi bg-yuzey px-5 py-2.5 text-sm font-semibold hover:border-petrol">Ana sayfa</Link>
        </div>
      </div>
    </main>
  );
}
