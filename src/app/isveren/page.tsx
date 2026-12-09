// SAHİBİ: Kişi 3 (Murat) · İşveren panosu (S-42)
import { Suspense } from "react";
import { EmployerLoading } from "@/features/isveren/EmployerShell";
import { IsverenPano } from "@/features/isveren/IsverenPano";
import { applications, myJobs } from "@/features/isveren/veri";
import { requireCompany } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";

/** Grafik penceresi: son 30 gün (istek anında hesaplanır) */
function monthAgo() {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return d.toISOString();
}

async function Data({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { company } = await requireCompany();
  const db = await serverDb();
  const [jobs, apps] = await Promise.all([myJobs(db, company.id), applications(db)]);
  return <IsverenPano company={company} jobs={jobs} applications={apps} welcome={sp.hosgeldin === "1"} monthAgo={monthAgo()} />;
}

export default function Page({ searchParams }: PageProps<"/isveren">) {
  return (
    <Suspense fallback={<EmployerLoading />}>
      <Data searchParams={searchParams} />
    </Suspense>
  );
}
