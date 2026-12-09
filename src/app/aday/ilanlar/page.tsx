// SAHİBİ: Kişi 2 (Kerem) · İlanlar (S-19)
import { Suspense } from "react";
import { PanelSkeleton } from "@/features/aday/CandidateShell";
import { IlanListesi } from "@/features/aday/IlanListesi";
import { lastMatch, publishedJobs, trackingList } from "@/features/aday/veri";
import { requireCandidateReady } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";

async function Data() {
  await requireCandidateReady();
  const db = await serverDb();
  const [jobs, tracking, run] = await Promise.all([publishedJobs(db), trackingList(db), lastMatch(db)]);
  return <IlanListesi jobs={jobs} tracking={tracking} lastMatch={run} />;
}

export default function Page() {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Data />
    </Suspense>
  );
}
