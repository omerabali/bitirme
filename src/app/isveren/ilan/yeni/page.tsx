"use client";

import { PageHeader } from "@/components/kit";
import { FadeIn } from "@/components/motion";
import { ButtonLink } from "@/components/ui";
import { JobWizard } from "@/features/isveren/JobWizard";

export default function YeniIlanPage() {
  return (
    <FadeIn className="space-y-6">
      <PageHeader
        eyebrow="3 adımlı ilan sihirbazı"
        title="Yeni ilan oluştur"
        description="Temel bilgileri girin, görev ve şartları ekleyin; önizleyip ücretsiz yayımlayın."
        actions={
          <ButtonLink href="/isveren/ilanlar" variant="ikincil">
            İlanlarıma dön
          </ButtonLink>
        }
      />
      <JobWizard />
    </FadeIn>
  );
}
