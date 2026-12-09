// SAHİBİ: Kişi 1 (Ömer) · Plan seçimi (S-05, G2-06)
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PlanSecimi } from "@/features/genel/PlanSecimi";
import { getCandidateState } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";
import type { CreditFeature, PlanId } from "@/lib/types";

export const metadata: Metadata = { title: "Plan · ProofCV" };

async function Data() {
  const { profile, usage } = await getCandidateState();
  if (!profile.onboardingDone) redirect("/baslangic");
  const db = await serverDb();
  const { data } = await db.from("plan_limits").select("*");
  const limits: Record<PlanId, Partial<Record<CreditFeature, number>>> = { ucretsiz: {}, pro: {} };
  for (const r of data ?? []) limits[r.plan][r.feature] = r.monthly_limit;
  return <PlanSecimi usage={usage} limits={limits} />;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <Data />
    </Suspense>
  );
}
