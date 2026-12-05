import { Suspense } from "react";
import { PanelSkeleton } from "@/features/aday/CandidateShell";
import Client from "./Client";

export default function Page() {
  return <Suspense fallback={<PanelSkeleton />}><Client /></Suspense>;
}
