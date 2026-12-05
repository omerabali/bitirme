import { Suspense, type ReactNode } from "react";
import { CandidateShell, PanelSkeleton } from "@/features/aday/CandidateShell";

export default function AdayLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PanelSkeleton />}><CandidateShell>{children}</CandidateShell></Suspense>;
}
