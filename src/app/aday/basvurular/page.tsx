// SAHİBİ: Kişi 2 (Kerem) · Başvurularım (S-28)
import { Suspense } from "react";
import { Basvurularim } from "@/features/aday/Basvurularim";
import { PanelSkeleton } from "@/features/aday/CandidateShell";
import { jobsByIds, trackingList } from "@/features/aday/veri";
import { requireCandidateReady } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";

async function Data() {
  await requireCandidateReady();
  const db = await serverDb();
  const tracking = await trackingList(db);
  const jobs = await jobsByIds(db, tracking.map((t) => t.jobId));
  return <Basvurularim items={tracking.map((record) => ({ record, job: jobs.find((j) => j.id === record.jobId) }))} />;
}

export default function Page() {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Data />
    </Suspense>
  );
}
