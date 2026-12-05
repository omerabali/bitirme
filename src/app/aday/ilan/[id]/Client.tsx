"use client";

import { ArrowLeft, BriefcaseBusiness } from "lucide-react";
import { useParams } from "next/navigation";
import { useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { Avatar, EmptyState, PageHeader, SectionCard } from "@/components/kit";
import { FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button, ButtonLink } from "@/components/ui";
import { JobCard, SaveJobButton } from "@/features/aday/JobCard";
import { PreparationPreview } from "@/features/aday/PreparationPreview";
import { exampleName } from "@/features/aday/presentation";
import { fmtDate, WORK_MODE, WORK_TYPE } from "@/lib/labels";
import { useDemo } from "@/lib/store";
import type { Job } from "@/lib/types";

function JobDetail({ job }: { job: Job }) {
  const { state } = useDemo();
  const [preparing, setPreparing] = useState(false);
  const prep = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const match = state.lastMatch?.results.find((entry) => entry.jobId === job.id);
  const tracking = state.tracking.find((entry) => entry.jobId === job.id);
  const similar = state.jobs.filter((entry) => entry.id !== job.id && entry.status === "yayinda")
    .map((entry) => ({ job: entry, score: Number(entry.sector === job.sector) * 4 + Number(entry.city === job.city) * 2 + Number(entry.workType === job.workType) }))
    .filter((entry) => entry.score).sort((a, b) => b.score - a.score).slice(0, 3);

  function prepare() {
    setPreparing(true);
    requestAnimationFrame(() => {
      prep.current?.focus({ preventScroll: true });
      prep.current?.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: "start" });
    });
  }

  return (
    <FadeIn y={0}>
      <ButtonLink href="/aday/ilanlar" variant="sade" className="mb-3"><ArrowLeft size={16} aria-hidden /> İlanlara dön</ButtonLink>
      <div className="mb-2 flex items-center gap-2 text-sm text-soluk"><Avatar name={job.companyName} />{exampleName(job.companyName)}</div>
      <PageHeader title={job.title} description={[job.city, WORK_TYPE[job.workType], WORK_MODE[job.workMode], job.sector].join(" · ")} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
        <aside className="lg:sticky lg:top-4 lg:col-start-2 lg:row-start-1">
          <SectionCard title="Başvuru işlemleri">
            <div className="grid gap-3">
              {job.deadline && <p className="text-sm text-soluk">Son başvuru {fmtDate(job.deadline)}</p>}
              {job.status !== "yayinda" && <Badge tone="eksik">İlan kapandı</Badge>}
              <SaveJobButton job={job} tracking={tracking} />
              <Button onClick={prepare} disabled={job.status !== "yayinda"} aria-controls="basvuru-hazirlik" aria-expanded={preparing}>Başvuru hazırla</Button>
            </div>
          </SectionCard>
        </aside>
        <div className="grid min-w-0 gap-4 lg:col-start-1 lg:row-start-1">
          {match && (
            <SectionCard title="Neden önerildi?">
              <Badge tone="fosfor">CV ile eşleşme</Badge>
              <ul className="mt-3 list-inside list-disc space-y-2 text-sm">{match.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
            </SectionCard>
          )}
          <SectionCard title="Görevler">
            <ul className="list-inside list-disc space-y-2 text-sm">{job.tasks.map((task, index) => <li key={index}>{task}</li>)}</ul>
          </SectionCard>
          <SectionCard title="Zorunlu şartlar">
            <ul className="grid gap-3 text-sm">
              {job.requirements.map((requirement, index) => {
                const evidence = match?.requirements.find(({ text }) => text === requirement);
                const met = evidence?.state === "cv-de-var";
                return (
                  <li key={index}>
                    <div className="flex items-start gap-2">
                      <Badge tone={met ? "uyum" : "eksik"}>{met ? "✓" : "?"}</Badge><span>{requirement}</span>
                    </div>
                    <p className="mt-1 pl-8 text-xs text-soluk">{met ? "CV’nde: “" + evidence.evidence + "”" : evidence ? "CV’nde bu bilgi bulunamadı." : "Bu şart son eşleştirmede değerlendirilmedi."}</p>
                  </li>
                );
              })}
            </ul>
            {job.preferred.length > 0 && (
              <div className="mt-4 border-t border-cizgi pt-3">
                <h3 className="text-sm font-semibold">Tercih edilenler</h3>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-soluk">{job.preferred.map((item, index) => <li key={index}>{item}</li>)}</ul>
              </div>
            )}
          </SectionCard>
          <div id="basvuru-hazirlik" ref={prep} tabIndex={-1} hidden={!preparing} className="scroll-mt-4">
            {preparing && <PreparationPreview job={job} />}
          </div>
          <SectionCard title="Benzer ilanlar">
            {similar.length ? (
              <Stagger className="grid gap-3" role="list">
                {similar.map(({ job: item }) => <StaggerItem key={item.id} role="listitem"><JobCard job={item} match={state.lastMatch?.results.find((entry) => entry.jobId === item.id)} tracking={state.tracking.find((entry) => entry.jobId === item.id)} /></StaggerItem>)}
              </Stagger>
            ) : <EmptyState icon={BriefcaseBusiness} title="Benzer ilan bulunamadı" text="Diğer açık ilanlara göz at." action={<ButtonLink href="/aday/ilanlar">İlanları aç</ButtonLink>} />}
          </SectionCard>
        </div>
      </div>
    </FadeIn>
  );
}

export default function IlanAyrinti() {
  const { id } = useParams<{ id: string }>();
  const { state } = useDemo();
  const job = state.jobs.find((entry) => entry.id === id && entry.status !== "taslak");
  if (job) return <JobDetail key={id} job={job} />;
  return (
    <FadeIn>
      <PageHeader title="İlan detayı" />
      <EmptyState icon={BriefcaseBusiness} title="İlan bulunamadı" text="Yayındaki ilanlara İlanlar sayfasından ulaşabilirsin." action={<ButtonLink href="/aday/ilanlar">İlanlara dön</ButtonLink>} />
    </FadeIn>
  );
}
