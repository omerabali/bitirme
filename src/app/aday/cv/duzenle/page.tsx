// SAHİBİ: Kişi 2 (Kerem) · CV formu (S-10, A2-03). ?cv=<kimlik>: o CV · ?ilan=<kimlik>: ilana özel CV · yoksa ana CV
import { FileX2 } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { EmptyState } from "@/components/kit";
import { ButtonLink } from "@/components/ui";
import { PanelSkeleton } from "@/features/aday/CandidateShell";
import { CvEditor } from "@/features/aday/CvEditor";
import { cvOverview, jobById, latestOf } from "@/features/aday/veri";
import { emptyCv } from "@/lib/cv";
import { requireCandidateReady } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";
import type { CvContent, CvData } from "@/lib/types";

const contentOf = ({ personal, summary, experience, education, skills, certificates, template }: CvData): CvContent => ({
  personal, summary, experience, education, skills, certificates, template,
});

function NotFound({ text }: { text: string }) {
  return <EmptyState icon={FileX2} title="Bulunamadı" text={text} action={<ButtonLink href="/aday/cv">CV Stüdyosu’na dön</ButtonLink>} />;
}

async function Data({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { viewer, profile } = await requireCandidateReady();
  const db = await serverDb();
  const overview = await cvOverview(db);
  const main = overview.cvs.find((c) => c.isMain);
  const fresh = emptyCv({ fullName: viewer.fullName, email: viewer.email, city: profile.city });

  if (typeof sp.cv === "string") {
    const target = overview.cvs.find((c) => c.id === sp.cv);
    if (!target) return <NotFound text="Bu CV sana ait değil veya silinmiş." />;
    const latest = await latestOf(db, target.id);
    return (
      <CvEditor initial={latest ? contentOf(latest) : fresh} cvId={target.id} label={target.label} nextVersion={target.latestVersion + 1}
        context={target.isMain ? "Ana CV" : "İlana özel CV"} />
    );
  }

  if (typeof sp.ilan === "string") {
    const job = await jobById(db, sp.ilan);
    if (!job) return <NotFound text="İlan bulunamadı veya yayından kalktı." />;
    const tailored = overview.cvs.find((c) => c.jobId === job.id);
    if (tailored) redirect(`/aday/cv/duzenle?cv=${tailored.id}`);
    const base = main ? await latestOf(db, main.id) : null;
    return (
      <CvEditor initial={base ? contentOf(base) : fresh} jobId={job.id} label={`${job.title.slice(0, 70)} CV`} nextVersion={1}
        context={`İlana özel · ${job.companyName} · ana CV’n değişmez`} />
    );
  }

  const latest = main ? await latestOf(db, main.id) : null;
  return (
    <CvEditor initial={latest ? contentOf(latest) : fresh} cvId={main?.id} label={main?.label ?? "Ana CV"} nextVersion={(main?.latestVersion ?? 0) + 1}
      context={main ? "Ana CV" : "İlk CV’n · sıfırdan oluştur"} />
  );
}

export default function Page({ searchParams }: PageProps<"/aday/cv/duzenle">) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Data searchParams={searchParams} />
    </Suspense>
  );
}
