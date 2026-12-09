// SAHİBİ: Kişi 3 (Murat) · Başvurular (S-34). ?ilan=<kimlik> ile ilana göre süzülü açılır
import { Suspense } from "react";
import { Basvurular } from "@/features/isveren/Basvurular";
import { EmployerLoading } from "@/features/isveren/EmployerShell";
import { applications, myJobs } from "@/features/isveren/veri";
import { requireCompany } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";

async function Data({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { company } = await requireCompany();
  const db = await serverDb();
  const [apps, jobs] = await Promise.all([applications(db), myJobs(db, company.id)]);
  return <Basvurular applications={apps} jobs={jobs.map((j) => ({ id: j.id, title: j.title }))} initialJob={typeof sp.ilan === "string" ? sp.ilan : undefined} />;
}

export default function Page({ searchParams }: PageProps<"/isveren/basvurular">) {
  return (
    <Suspense fallback={<EmployerLoading />}>
      <Data searchParams={searchParams} />
    </Suspense>
  );
}
