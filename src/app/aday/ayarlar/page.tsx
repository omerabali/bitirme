"use client";
// SAHİBİ: Geliştirici A · Ayarlar: profil, iş arama tercihleri, plan, kalan hak ve dönem. Ödeme geçmişi 6. ayda.
import { AppShell } from "@/components/shell";
import { ButtonLink, Card, Mono } from "@/components/ui";
import { useCandidateGuard } from "@/components/useCandidateGuard";
import { planOf, remainingRuns } from "@/lib/actions";
import { WORK_TYPE, fmtDate } from "@/lib/labels";

export default function Ayarlar() {
  const { state: s, ok } = useCandidateGuard();
  if (!ok) return <AppShell side="aday">{null}</AppShell>;
  const p = s.profile!;
  const plan = planOf(s);
  return (
    <AppShell side="aday">
      <h1 className="font-display text-3xl font-bold">Ayarlar</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <Mono>Profil ve iş arama tercihleri</Mono>
          <dl className="mt-3 space-y-2 text-sm">
            <div><dt className="text-soluk">Ad soyad</dt><dd className="font-semibold">{p.fullName}</dd></div>
            <div><dt className="text-soluk">Pozisyon</dt><dd className="font-semibold">{p.targetRole}</dd></div>
            <div><dt className="text-soluk">Şehir</dt><dd className="font-semibold">{p.city}</dd></div>
            <div><dt className="text-soluk">Çalışma türü</dt><dd className="font-semibold">{p.workTypes.map((t) => WORK_TYPE[t]).join(", ")}{p.remoteOk ? " · uzaktan da olur" : ""}</dd></div>
          </dl>
          <ButtonLink href="/baslangic" variant="ikincil" className="mt-4">
            Tercihleri değiştir
          </ButtonLink>
        </Card>
        <Card>
          <Mono>Plan ve kullanım</Mono>
          <dl className="mt-3 space-y-2 text-sm">
            <div><dt className="text-soluk">Aktif plan</dt><dd className="font-semibold">{plan.name}</dd></div>
            <div><dt className="text-soluk">Kalan eşleştirme hakkı</dt><dd className="font-semibold">{remainingRuns(s)} / {plan.monthlyMatchRuns}</dd></div>
            <div><dt className="text-soluk">Kullanım dönemi</dt><dd className="font-semibold">{fmtDate(s.usage!.periodStart)} – {fmtDate(s.usage!.periodEnd)}</dd></div>
          </dl>
          <ButtonLink href="/plan" variant="ikincil" className="mt-4">
            Planı değiştir
          </ButtonLink>
          <p className="mt-3 text-xs text-soluk">Abonelik ve ödeme geçmişi, ödeme sağlayıcısı seçildikten sonra eklenecek.</p>
        </Card>
      </div>
    </AppShell>
  );
}
