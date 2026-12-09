// SAHİBİ: Kişi 1 (Ömer) · Kısa sorular (S-03, G2-06). Altı cevap candidate_profiles'a yazılır.
import type { Metadata } from "next";
import { Suspense } from "react";
import { Onboarding } from "@/features/genel/Onboarding";
import { JOB_SELECT, toJob } from "@/lib/mappers";
import { getCandidateState } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Kısa sorular · ProofCV" };

async function Data() {
  const { profile, usage } = await getCandidateState();
  const db = await serverDb();
  const { data } = await db.from("jobs").select(JOB_SELECT).eq("status", "yayinda").limit(200);
  return <Onboarding initial={profile} hasPlan={!!usage} jobs={(data ?? []).map(toJob)} />;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <Data />
    </Suspense>
  );
}
