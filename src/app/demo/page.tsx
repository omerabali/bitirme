"use client";
// Sunum öncesi demo verisini sıfırlama ve iki paneli yan yana açma rehberi.
import { useState } from "react";
import { PublicShell } from "@/components/shell";
import { Button, ButtonLink, Card, Mono } from "@/components/ui";
import { resetDemo, useDemo } from "@/lib/store";

export default function Demo() {
  const { state, ready } = useDemo();
  const [done, setDone] = useState(false);
  return (
    <PublicShell>
      <div className="mx-auto mt-6 max-w-2xl space-y-4">
        <h1 className="font-display text-3xl font-bold">Demo kontrolü</h1>
        <Card>
          <Mono>Durum</Mono>
          {ready && (
            <ul className="mt-2 space-y-1 text-sm">
              <li>Aday profili: {state.profile ? `${state.profile.fullName} · ${state.profile.targetRole} · ${state.profile.city}` : "yok"}</li>
              <li>Plan: {state.usage ? `${state.usage.planId} · ${state.usage.matchRunsUsed} hak kullanıldı` : "seçilmedi"}</li>
              <li>İlan sayısı: {state.jobs.length} · Takip kaydı: {state.tracking.length}</li>
            </ul>
          )}
          <Button
            className="mt-4"
            variant="ikincil"
            onClick={() => {
              resetDemo();
              setDone(true);
            }}
          >
            Demo verisini sıfırla
          </Button>
          {done && <p className="mt-2 text-sm font-semibold text-uyum">Sıfırlandı. Örnek ilanlar yeniden yüklendi, profil ve plan silindi.</p>}
        </Card>
        <Card>
          <Mono>Sunum akışı</Mono>
          <ol className="mt-2 list-inside list-decimal space-y-1 text-sm">
            <li>Bu tarayıcıda iki sekme aç: biri aday, biri işveren. Veriler sekmeler arasında anında paylaşılır.</li>
            <li>Aday sekmesinde: Ana sayfa → Başla → Kayıt → Kısa sorular (Ebe, Ankara, Staj) → Ücretsiz devam et → Eşleştirmeyi çalıştır.</li>
            <li>İşveren sekmesinde: Yeni ilan → Örnek ilanı doldur → Önizle → Yayımla.</li>
            <li>Aday sekmesinde “1 yeni ilan” uyarısı → Eşleştirmeyi yenile → ilan ilk sırada, gerekçesiyle.</li>
            <li>İlanı kaydet, ilan ayrıntısında “Başvuru hazırla” örnek akışını göster, plan kartında kalan hakkı göster.</li>
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            <ButtonLink href="/" variant="ikincil">Aday: ana sayfa</ButtonLink>
            <ButtonLink href="/isveren" variant="ikincil">İşveren paneli</ButtonLink>
          </div>
        </Card>
      </div>
    </PublicShell>
  );
}
