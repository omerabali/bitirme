// SAHİBİ: Kişi 2 (Kerem) · İlan detayı (S-19). Taslak ve başka şirketin kapalı ilanı RLS ile hiç dönmez.
import { BriefcaseBusiness } from "lucide-react";
import { Suspense } from "react";
import { EmptyState, PageHeader } from "@/components/kit";
import { ButtonLink } from "@/components/ui";
import type { VersionGroup } from "@/features/aday/BasvurDialog";
import { PanelSkeleton } from "@/features/aday/CandidateShell";
import { IlanDetay } from "@/features/aday/IlanDetay";
import { cvOverview, jobById, lastMatch, latestOf, publishedJobs, trackingList } from "@/features/aday/veri";
import { requireCandidateReady } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";

async function Data({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireCandidateReady();
  const db = await serverDb();
  const job = await jobById(db, id);
  if (!job) {
    return (
      <>
        <PageHeader title="İlan bulunamadı" />
        <EmptyState icon={BriefcaseBusiness} title="Bu ilan yok veya yayında değil" text="Yayındaki ilanlara İlanlar sayfasından ulaşabilirsin." action={<ButtonLink href="/aday/ilanlar">İlanlara dön</ButtonLink>} />
      </>
    );
  }
  const [run, tracking, jobs, overview] = await Promise.all([lastMatch(db), trackingList(db), publishedJobs(db), cvOverview(db)]);

  const similar = jobs
    .filter((j) => j.id !== job.id)
    .map((j) => ({ j, score: Number(j.sector === job.sector) * 4 + Number(j.city === job.city) * 2 + Number(j.workType === job.workType) }))
    .filter((x) => x.score >= 4)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.j);

  // Başvur penceresi: önce bu ilana özel CV (önerili), sonra ana CV, sonra diğerleri; her birinden son 5 sürüm
  const tailored = overview.cvs.find((c) => c.jobId === job.id);
  const main = overview.cvs.find((c) => c.isMain);
  const ordered = [tailored, main, ...overview.cvs.filter((c) => c !== tailored && c !== main)].filter((c) => c !== undefined);
  const groups: VersionGroup[] = ordered
    .map((cv) => ({ cv, versions: overview.versions.filter((v) => v.cvId === cv.id).slice(0, 5), recommended: cv === tailored }))
    .filter((g) => g.versions.length);

  const base = tailored ? await latestOf(db, tailored.id) : main ? await latestOf(db, main.id) : null;

  return (
    <IlanDetay
      key={job.id}
      job={job}
      match={run?.results.find((r) => r.jobId === job.id)}
      tracking={tracking.find((t) => t.jobId === job.id)}
      similar={similar}
      similarTracking={tracking}
      groups={groups}
      base={base}
      tailored={tailored}
    />
  );
}

export default function Page({ params }: PageProps<"/aday/ilan/[id]">) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Data params={params} />
    </Suspense>
  );
}
