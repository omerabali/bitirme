"use client";

import { ArrowRight, Briefcase, Clock, Eye, PlusCircle, Users } from "lucide-react";
import Link from "next/link";
import { Avatar, PageHeader, SectionCard, Skeleton, StatCard, hoverKart } from "@/components/kit";
import { FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Badge, ButtonLink } from "@/components/ui";
import { ApplicationBarChart, type BarDatum } from "@/features/isveren/ApplicationBarChart";
import { useEmployerState } from "@/features/isveren/EmployerStateContext";
import { fmtDate } from "@/lib/labels";
import { useDemo } from "@/lib/store";
import { EMPLOYER_STATS, STAGE_LABELS, type ApplicationStage } from "@/mocks/isveren";

const STAGE_TONE: Record<ApplicationStage, "petrol" | "notr" | "uyum" | "fosfor"> = {
  yeni: "petrol",
  incelemede: "petrol",
  mulakat: "uyum",
  sonuclandi: "notr",
};

export default function IsverenPanoPage() {
  const { state, ready } = useDemo();
  const { applicants, companyProfile } = useEmployerState();

  const myJobs = state.jobs.filter((j) => j.companyId === state.employerCompanyId);
  const activeJobsCount = myJobs.filter((j) => j.status === "yayinda").length;

  // İlan bazında başvuru grafiği verisi: önce şirketin kendi ilanları, yoksa örnek ilan başlıkları
  const chartMap = new Map<string, number>();
  myJobs.forEach((j) => chartMap.set(j.title, 0));
  applicants.forEach((a) => {
    chartMap.set(a.jobTitle, (chartMap.get(a.jobTitle) ?? 0) + 1);
  });
  const chartItems: BarDatum[] = Array.from(chartMap.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const recentApplicants = [...applicants]
    .sort((a, b) => b.appliedAt.localeCompare(a.appliedAt))
    .slice(0, 5);

  if (!ready) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        eyebrow="İşveren panosu"
        title={companyProfile.name}
        description="İlan performansını, gelen başvuruları ve aday süreçlerini tek yerden yönetin."
        actions={
          <ButtonLink href="/isveren/ilan/yeni">
            <PlusCircle size={16} aria-hidden />
            Yeni ilan oluştur
          </ButtonLink>
        }
      />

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
            hint="Örnek haftalık erişim"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            icon={Clock}
            label="Ortalama yanıt süresi"
            value={EMPLOYER_STATS.avgResponseHours}
            suffix=" sa"
            hint="Örnek ilk değerlendirme süresi"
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
          <ApplicationBarChart items={chartItems} />
        </SectionCard>

        <SectionCard
          title="Son başvurular"
          action={
            <ButtonLink href="/isveren/basvurular" variant="sade">
              Tümünü gör
            </ButtonLink>
          }
        >
          <ul className="space-y-2.5">
            {recentApplicants.map((app) => (
              <li key={app.id}>
                <Link
                  href={`/isveren/basvurular/${app.id}`}
                  className={`flex items-center gap-3 rounded-xl border border-cizgi bg-yuzey p-3 ${hoverKart}`}
                >
                  <Avatar name={app.fullName} size={38} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-murekkep">{app.fullName}</p>
                    <p className="truncate text-xs text-soluk">
                      {app.jobTitle} · {fmtDate(app.appliedAt)}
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
