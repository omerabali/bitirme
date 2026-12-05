"use client";

import { Briefcase } from "lucide-react";
import { useParams } from "next/navigation";
import { EmptyState, PageHeader, Skeleton } from "@/components/kit";
import { FadeIn } from "@/components/motion";
import { ButtonLink } from "@/components/ui";
import { JobWizard } from "@/features/isveren/JobWizard";
import { useDemo } from "@/lib/store";

export default function IlanDuzenleClient() {
  const { id } = useParams<{ id: string }>();
  const { state, ready } = useDemo();
  const job = state.jobs.find((j) => j.id === id && j.companyId === state.employerCompanyId);

  if (!ready) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-14 w-72" />
        <Skeleton className="h-80 w-full max-w-3xl" />
      </div>
    );
  }

  if (!job) {
    return (
      <FadeIn>
        <EmptyState
          icon={Briefcase}
          title="İlan bulunamadı"
          text="Bu ilan kaldırılmış olabilir veya şirketinize ait değil."
          action={<ButtonLink href="/isveren/ilanlar">İlanlarıma dön</ButtonLink>}
        />
      </FadeIn>
    );
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        eyebrow="İlan düzenleme"
        title={job.title}
        description="İlan bilgilerini güncelleyin ve değişiklikleri kaydedin."
        actions={
          <ButtonLink href="/isveren/ilanlar" variant="ikincil">
            İlanlarıma dön
          </ButtonLink>
        }
      />
      <JobWizard key={job.id} editing={job} />
    </FadeIn>
  );
}
