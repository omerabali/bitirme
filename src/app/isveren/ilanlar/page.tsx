// SAHİBİ: Kişi 3 (Murat) · İlanlarım (S-18)
import { Suspense } from "react";
import { EmployerLoading } from "@/features/isveren/EmployerShell";
import { Ilanlarim } from "@/features/isveren/Ilanlarim";
import { myJobs } from "@/features/isveren/veri";
import { requireCompany } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";

async function Data({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { company } = await requireCompany();
  const jobs = await myJobs(await serverDb(), company.id);
  return <Ilanlarim jobs={jobs} saved={typeof sp.kaydedildi === "string" ? sp.kaydedildi : undefined} />;
}

export default function Page({ searchParams }: PageProps<"/isveren/ilanlar">) {
  return (
    <Suspense fallback={<EmployerLoading />}>
      <Data searchParams={searchParams} />
    </Suspense>
  );
}
