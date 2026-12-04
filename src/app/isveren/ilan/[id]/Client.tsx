"use client";
// SAHİBİ: Geliştirici B · İlan düzenleme
import { useParams } from "next/navigation";
import { JobForm } from "@/components/JobForm";
import { AppShell } from "@/components/shell";
import { ButtonLink } from "@/components/ui";
import { useDemo } from "@/lib/store";

export default function IlanDuzenle() {
  const { id } = useParams<{ id: string }>();
  const { state, ready } = useDemo();
  const job = state.jobs.find((j) => j.id === id && j.companyId === state.employerCompanyId);
  return (
    <AppShell side="isveren">
      <ButtonLink href="/isveren" variant="sade">
        ← İlanlarım
      </ButtonLink>
      <h1 className="mb-6 mt-2 font-display text-3xl font-bold">İlanı düzenle</h1>
      {!ready ? null : job ? <JobForm key={job.id} editing={job} /> : <p>Bu ilan bulunamadı veya şirketinize ait değil.</p>}
    </AppShell>
  );
}
