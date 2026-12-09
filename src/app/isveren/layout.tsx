import { Suspense, type ReactNode } from "react";
import { EmployerLoading as Loading, EmployerShell } from "@/features/isveren/EmployerShell";
import { newApplicationCount } from "@/features/isveren/veri";
import { getEmployerState } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";

async function Frame({ children }: { children: ReactNode }) {
  const { viewer, company } = await getEmployerState();
  const newCount = company ? await newApplicationCount(await serverDb()) : 0;
  return (
    <EmployerShell company={company} newCount={newCount} userName={viewer.fullName}>
      {children}
    </EmployerShell>
  );
}

export default function IsverenLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <Frame>{children}</Frame>
    </Suspense>
  );
}
