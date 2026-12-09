// SAHİBİ: Kişi 2 (Kerem) · CV Stüdyosu (A2-03, A2-04). ?surum=<kimlik> seçili sürüm; yoksa ana CV'nin son sürümü
import { Suspense } from "react";
import { PanelSkeleton } from "@/features/aday/CandidateShell";
import { CvStudyo } from "@/features/aday/CvStudyo";
import { cvOverview, jobsByIds, latestOf, versionById } from "@/features/aday/veri";
import { requireCandidateReady } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";

async function Data({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { viewer } = await requireCandidateReady();
  const db = await serverDb();
  const overview = await cvOverview(db);
  const main = overview.cvs.find((c) => c.isMain) ?? overview.cvs[0];
  const selected = (typeof sp.surum === "string" ? await versionById(db, sp.surum) : null) ?? (main ? await latestOf(db, main.id) : null);
  const jobs = await jobsByIds(db, overview.cvs.flatMap((c) => (c.jobId ? [c.jobId] : [])));
  return (
    <CvStudyo
      key={(selected?.id ?? "bos") + (sp.kaydedildi ?? "")}
      userId={viewer.id}
      overview={overview}
      selected={selected}
      justSaved={sp.kaydedildi === "1"}
      jobTitles={Object.fromEntries(jobs.map((j) => [j.id, j.title]))}
    />
  );
}

export default function Page({ searchParams }: PageProps<"/aday/cv">) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Data searchParams={searchParams} />
    </Suspense>
  );
}
