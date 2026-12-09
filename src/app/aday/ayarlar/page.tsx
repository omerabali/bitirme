// SAHİBİ: Kişi 2 (Kerem) · Ayarlar (A2-07, A2-08). ?sekme=plan ile doğrudan plan sekmesi
import { Suspense } from "react";
import { Ayarlar } from "@/features/aday/Ayarlar";
import { PanelSkeleton } from "@/features/aday/CandidateShell";
import { mainCv } from "@/features/aday/veri";
import { completionSteps } from "@/lib/cv";
import { requireCandidateReady } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";

async function Data({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { profile, usage } = await requireCandidateReady();
  const cv = await mainCv(await serverDb());
  return (
    <Ayarlar
      key={typeof sp.sekme === "string" ? sp.sekme : "profil"}
      profile={profile}
      usage={usage!}
      steps={completionSteps(cv?.latest ?? null, profile.onboardingDone)}
      initialTab={typeof sp.sekme === "string" ? sp.sekme : undefined}
    />
  );
}

export default function Page({ searchParams }: PageProps<"/aday/ayarlar">) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Data searchParams={searchParams} />
    </Suspense>
  );
}
