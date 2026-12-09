// SAHİBİ: Kişi 2 (Kerem) · Aday panosu (S-41)
import { Suspense } from "react";
import { PanelSkeleton } from "@/features/aday/CandidateShell";
import { Pano } from "@/features/aday/Pano";
import { isStale, jobsByIds, lastMatch, mainCv, newJobsSince, publishedJobs, recentActivity, trackingList } from "@/features/aday/veri";
import { completionSteps } from "@/lib/cv";
import { versionLabel } from "@/lib/mappers";
import { requireCandidateReady } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";
import type { MatchPreferences } from "@/lib/types";

async function Data() {
  const { profile, usage } = await requireCandidateReady();
  const db = await serverDb();
  const [jobs, tracking, run, cv, activity] = await Promise.all([
    publishedJobs(db), trackingList(db), lastMatch(db), mainCv(db), recentActivity(db),
  ]);
  const prefs: MatchPreferences = { targetRole: profile.targetRole, city: profile.city, workTypes: profile.workTypes, remoteOk: profile.remoteOk };

  // Sonuçtaki ilanlar: yayındakiler + sonradan kapananlar (en alta, "Kapandı" etiketiyle)
  const known = new Map(jobs.map((j) => [j.id, j]));
  const missing = (run?.results ?? []).map((r) => r.jobId).filter((id) => !known.has(id));
  for (const j of await jobsByIds(db, missing)) known.set(j.id, j);
  const results = (run?.results ?? [])
    .flatMap((match) => (known.get(match.jobId) ? [{ job: known.get(match.jobId)!, match }] : []))
    .sort((a, b) => Number(a.job.status !== "yayinda") - Number(b.job.status !== "yayinda"));

  const m = usage!.features.find((f) => f.feature === "eslestirme");
  return (
    <Pano
      profile={profile}
      remaining={m?.remaining ?? 0}
      limit={m?.limit ?? 0}
      periodEnd={usage!.periodEnd}
      results={results}
      ranAt={run?.ranAt}
      stale={isStale(run, prefs, cv?.latest.id)}
      fresh={newJobsSince(jobs, prefs, run)}
      tracking={tracking}
      steps={completionSteps(cv?.latest ?? null, profile.onboardingDone)}
      cvLabel={cv ? versionLabel(cv.record.label, cv.latest.version) : undefined}
      activity={activity}
    />
  );
}

export default function Page() {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Data />
    </Suspense>
  );
}
