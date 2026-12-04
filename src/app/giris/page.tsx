"use client";
// SAHİBİ: Geliştirici A · Demo girişi: kayıtlı profil varsa panoya, yoksa kısa sorulara gider.
import { PublicShell } from "@/components/shell";
import { ButtonLink, Card } from "@/components/ui";
import { useDemo } from "@/lib/store";

export default function Giris() {
  const { state, ready } = useDemo();
  const next = !ready ? "/aday" : !state.profile ? "/baslangic" : !state.usage ? "/plan" : "/aday";
  return (
    <PublicShell>
      <div className="mx-auto mt-8 max-w-md">
        <h1 className="font-display text-3xl font-bold">Giriş yap</h1>
        <p className="mt-2 text-soluk">Demo sürümde iki hazır hesap var.</p>
        <Card className="mt-6 space-y-3">
          <ButtonLink href={next} className="w-full">
            Aday olarak devam et
          </ButtonLink>
          <ButtonLink href="/isveren" variant="ikincil" className="w-full">
            İşveren olarak devam et
          </ButtonLink>
        </Card>
      </div>
    </PublicShell>
  );
}
