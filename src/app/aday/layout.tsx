import { Suspense, type ReactNode } from "react";
import { CandidateShell, PanelSkeleton } from "@/features/aday/CandidateShell";
import { remainingOf } from "@/lib/mappers";
import { requireCandidateReady } from "@/lib/session";

async function Frame({ children }: { children: ReactNode }) {
  // Kısa sorular veya plan eksikse ilgili adıma yönlendirir
  const { viewer, usage } = await requireCandidateReady();
  return (
    <CandidateShell name={viewer.fullName} remaining={remainingOf(usage, "eslestirme")}>
      {children}
    </CandidateShell>
  );
}

export default function AdayLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Frame>{children}</Frame>
    </Suspense>
  );
}
