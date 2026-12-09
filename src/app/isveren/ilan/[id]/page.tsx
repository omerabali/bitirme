// SAHİBİ: Kişi 3 (Murat) · İlan düzenleme (S-17; I2-03). Başka şirketin ilanı RLS ile dönmez → "bulunamadı".
import { Briefcase } from "lucide-react";
import { Suspense } from "react";
import { EmptyState, PageHeader } from "@/components/kit";
import { FadeIn } from "@/components/motion";
import { Badge, ButtonLink } from "@/components/ui";
import { EmployerLoading } from "@/features/isveren/EmployerShell";
import { JobWizard } from "@/features/isveren/JobWizard";
import { myJob } from "@/features/isveren/veri";
import { JOB_STATUS } from "@/lib/labels";
import { requireCompany } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";

async function Data({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { company } = await requireCompany();
  const job = await myJob(await serverDb(), id);
  if (!job || job.companyId !== company.id) {
    return (
      <EmptyState icon={Briefcase} title="İlan bulunamadı" text="Bu ilan yok veya şirketine ait değil." action={<ButtonLink href="/isveren/ilanlar">İlanlarıma dön</ButtonLink>} />
    );
  }
  return (
    <FadeIn className="space-y-6">
      <PageHeader
        eyebrow="İlan düzenleme"
        title={job.title}
        description={job.applicationCount ? `${job.applicationCount} başvuru var. Başvurular, başvuru anındaki görev ve şartları saklar.` : "İlan bilgilerini güncelle ve kaydet."}
        actions={
          <>
            <Badge tone={job.status === "yayinda" ? "uyum" : job.status === "kapali" ? "eksik" : "notr"}>{JOB_STATUS[job.status]}</Badge>
            <ButtonLink href="/isveren/ilanlar" variant="ikincil">İlanlarıma dön</ButtonLink>
          </>
        }
      />
      <JobWizard key={job.id} editing={job} companyName={company.name} applicationCount={job.applicationCount} />
    </FadeIn>
  );
}

export default function Page({ params }: PageProps<"/isveren/ilan/[id]">) {
  return (
    <Suspense fallback={<EmployerLoading />}>
      <Data params={params} />
    </Suspense>
  );
}
