// SAHİBİ: Kişi 3 (Murat) · Yeni ilan (S-16; I2-03)
import { Suspense } from "react";
import { PageHeader } from "@/components/kit";
import { FadeIn } from "@/components/motion";
import { ButtonLink } from "@/components/ui";
import { EmployerLoading } from "@/features/isveren/EmployerShell";
import { JobWizard } from "@/features/isveren/JobWizard";
import { requireCompany } from "@/lib/session";

async function Data() {
  const { company } = await requireCompany();
  return <JobWizard companyName={company.name} />;
}

export default function Page() {
  return (
    <FadeIn className="space-y-6">
      <PageHeader
        eyebrow="3 adımlı ilan sihirbazı"
        title="Yeni ilan oluştur"
        description="Temel bilgileri gir, görev ve şartları ekle; önizleyip ücretsiz yayımla. Yazdıkların bu tarayıcıda taslak olarak tutulur."
        actions={<ButtonLink href="/isveren/ilanlar" variant="ikincil">İlanlarıma dön</ButtonLink>}
      />
      <Suspense fallback={<EmployerLoading />}>
        <Data />
      </Suspense>
    </FadeIn>
  );
}
