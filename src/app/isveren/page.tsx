"use client";
// SAHİBİ: Geliştirici B · İşveren paneli: ilanlar ve durumları. Başvuru listesi 5. ayda platform içi başvuruyla gelir.
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { Badge, Button, ButtonLink, Mono } from "@/components/ui";
import { setJobStatus } from "@/lib/actions";
import { JOB_STATUS, WORK_TYPE, fmtDate } from "@/lib/labels";
import { update, useDemo } from "@/lib/store";

export default function IsverenPaneli() {
  const { state: s, ready } = useDemo();
  const company = s.companies.find((c) => c.id === s.employerCompanyId)!;
  const mine = s.jobs.filter((j) => j.companyId === company.id);
  return (
    <AppShell side="isveren">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <Mono>Şirket</Mono>
          <h1 className="font-display text-3xl font-bold">{company.name}</h1>
          <p className="text-soluk">
            {company.sector} · {company.city} · İlan yayımlamak ücretsiz
          </p>
        </div>
        <ButtonLink href="/isveren/ilan/yeni" className="ml-auto">
          Yeni ilan
        </ButtonLink>
      </div>

      {ready && mine.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-cizgi bg-yuzey p-8 text-center">
          <p className="font-display text-lg font-bold">Henüz ilanın yok.</p>
          <p className="mt-1 text-sm text-soluk">İlk ilanını oluştur; yayımladığında adayların önerilerinde görünür.</p>
          <ButtonLink href="/isveren/ilan/yeni" className="mt-4">
            İlan oluştur
          </ButtonLink>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {mine.map((j) => {
            const followers = s.tracking.filter((t) => t.jobId === j.id).length;
            return (
              <li key={j.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-cizgi bg-yuzey p-4">
                <div className="min-w-0 flex-1">
                  <Link href={`/isveren/ilan/${j.id}`} className="font-display text-lg font-bold hover:underline">
                    {j.title}
                  </Link>
                  <p className="text-sm text-soluk">
                    {j.city} · {WORK_TYPE[j.workType]} · Son güncelleme {fmtDate(j.updatedAt)}
                  </p>
                </div>
                <Badge tone={j.status === "yayinda" ? "uyum" : j.status === "kapali" ? "eksik" : "notr"}>{JOB_STATUS[j.status]}</Badge>
                <span className="text-sm text-soluk">{followers} aday kaydetti</span>
                {j.status !== "yayinda" && <Button onClick={() => update((x) => setJobStatus(x, j.id, "yayinda"))}>Yayımla</Button>}
                {j.status === "yayinda" && (
                  <Button variant="ikincil" onClick={() => update((x) => setJobStatus(x, j.id, "kapali"))}>
                    Kapat
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
