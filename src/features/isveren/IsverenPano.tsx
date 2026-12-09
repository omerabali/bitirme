"use client";
// SAHİBİ: Kişi 3 (Murat) · İşveren panosu (S-42; I2-06). Görüntülenme ve yanıt süresi v0.9'a kadar örnek.
import { ArrowRight, Briefcase, Clock, Eye, PlusCircle, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import { Avatar, EmptyState, PageHeader, SectionCard, StatCard, hoverKart } from "@/components/kit";
import { FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Badge, ButtonLink, Notice } from "@/components/ui";
import { fmtDate, STAGE as STAGE_LABELS } from "@/lib/labels";
import type { Application, Company } from "@/lib/types";
import { EMPLOYER_STATS } from "@/mocks/isveren";
import { ApplicationBarChart, type BarDatum } from "./ApplicationBarChart";
import { STAGE_TONE } from "./Basvurular";
import type { EmployerJob } from "./veri";

export function IsverenPano({ company, jobs: myJobs, applications, welcome, monthAgo }: { company: Company; jobs: EmployerJob[]; applications: Application[]; welcome: boolean; monthAgo: string }) {
  const applicants = applications.filter((a) => a.stage !== "geri-cekildi");
  const activeJobsCount = myJobs.filter((j) => j.status === "yayinda").length;

  // Grafik: yayındaki ve son 30 günde kapanan ilanlar (S-42)
  const chartItems: BarDatum[] = myJobs
    .filter((j) => j.status === "yayinda" || (j.status === "kapali" && j.updatedAt >= monthAgo))
    .map((j) => ({ label: j.title, count: j.applicationCount, statusLabel: j.status === "kapali" ? "Kapalı" : undefined }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const recentApplicants = applicants.slice(0, 5);

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        eyebrow="İşveren panosu"
        title={company.name}
        description="İlanlarını, gelen başvuruları ve aday süreçlerini tek yerden yönet."
        actions={
          <ButtonLink href="/isveren/ilan/yeni">
            <PlusCircle size={16} aria-hidden />
            Yeni ilan oluştur
          </ButtonLink>
        }
      />

      {welcome && myJobs.length === 0 && (
        <Notice tone="basari">Kurum profilin kaydedildi. Şimdi ilk ilanını oluştur; yayımladığın anda adaylar görebilir.</Notice>
      )}
      <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem>
          <StatCard
            icon={Briefcase}
            label="Aktif ilan"
            value={activeJobsCount}
            hint={`Toplam ${myJobs.length} ilan kaydı`}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            icon={Users}
            label="Toplam başvuru"
            value={applicants.length}
            hint={`${applicants.filter((a) => a.stage === "yeni").length} yeni inceleme bekliyor`}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            icon={Eye}
            label="Bu hafta görüntülenme"
            value={EMPLOYER_STATS.weeklyViews}
            hint="Örnek değer · gerçek sayım yakında"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            icon={Clock}
            label="Ortalama yanıt süresi"
            value={EMPLOYER_STATS.avgResponseHours}
            suffix=" sa"
            hint="Örnek değer · gerçek ölçüm yakında"
          />
        </StaggerItem>
      </Stagger>

      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <SectionCard
          title="İlan bazında başvurular"
          action={
            <ButtonLink href="/isveren/ilanlar" variant="sade">
              İlanlarım
            </ButtonLink>
          }
        >
          {chartItems.length ? (
            <ApplicationBarChart items={chartItems} />
          ) : (
            <EmptyState icon={Sparkles} title="Yayında ilan yok" text="İlk ilanını yayımladığında başvuru sayıları burada görünür." action={<ButtonLink href="/isveren/ilan/yeni">Yeni ilan oluştur</ButtonLink>} />
          )}
        </SectionCard>

        <SectionCard
          title="Son başvurular"
          action={
            <ButtonLink href="/isveren/basvurular" variant="sade">
              Tümünü gör
            </ButtonLink>
          }
        >
          {recentApplicants.length === 0 && (
            <p className="text-sm text-soluk">Henüz başvuru yok. Adaylar ilanına başvurduğunda en yeni beşi burada görünür.</p>
          )}
          <ul className="space-y-2.5">
            {recentApplicants.map((app) => (
              <li key={app.id}>
                <Link
                  href={`/isveren/basvurular/${app.id}`}
                  className={`flex items-center gap-3 rounded-xl border border-cizgi bg-yuzey p-3 ${hoverKart}`}
                >
                  <Avatar name={app.candidateName} size={38} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-murekkep">{app.candidateName}</p>
                    <p className="truncate text-xs text-soluk">
                      {app.job.title} · {fmtDate(app.createdAt)}
                    </p>
                  </div>
                  <Badge tone={STAGE_TONE[app.stage]}>{STAGE_LABELS[app.stage]}</Badge>
                  <ArrowRight size={15} className="shrink-0 text-soluk" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </FadeIn>
  );
}
