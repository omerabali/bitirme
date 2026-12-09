"use client";
// SAHİBİ: Kişi 2 (Kerem) · İlan detayı (S-19): neden önerildi, şartların durumu, kaydet, başvuru hazırla, başvur.
import { ArrowLeft, BriefcaseBusiness, CheckCircle2, Send } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { Avatar, EmptyState, PageHeader, SectionCard } from "@/components/kit";
import { FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button, ButtonLink, Notice } from "@/components/ui";
import { fmtDate, TRACK_STATUS, WORK_MODE, WORK_TYPE } from "@/lib/labels";
import type { CvData, CvRecord, Job, MatchResult, TrackingRecord } from "@/lib/types";
import { BasvurDialog, type VersionGroup } from "./BasvurDialog";
import { JobCard, SaveJobButton } from "./JobCard";
import { PreparationPreview } from "./PreparationPreview";

export type IlanDetayProps = {
  job: Job;
  match?: MatchResult;
  tracking?: TrackingRecord;
  similar: Job[];
  similarTracking: TrackingRecord[];
  groups: VersionGroup[];
  base: CvData | null;
  tailored?: CvRecord;
};

export function IlanDetay({ job, match, tracking, similar, similarTracking, groups, base, tailored }: IlanDetayProps) {
  const [preparing, setPreparing] = useState(false);
  const [applying, setApplying] = useState(false);
  const prep = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const open = job.status === "yayinda";
  const applied = Boolean(tracking?.applicationId);
  const canApply = open && job.applyMethod === "platform" && !applied;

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
      <div className="mb-2 flex items-center gap-2 text-sm text-soluk"><Avatar name={job.companyName} />{job.companyName}</div>
      <PageHeader title={job.title} description={[job.city, WORK_TYPE[job.workType], WORK_MODE[job.workMode], job.sector].join(" · ")} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <aside className="lg:sticky lg:top-4 lg:col-start-2 lg:row-start-1">
          <SectionCard title="Başvuru">
            <div className="grid gap-3">
              {job.deadline && <p className="text-sm text-soluk">Son başvuru <strong className="text-murekkep">{fmtDate(job.deadline)}</strong></p>}
              {!open && <Notice tone="uyari">Bu ilan başvuruya kapandı. Kaydın ve başvurun duruyor.</Notice>}
              {applied && tracking && (
                <div className="rounded-md border border-uyum-cizgi bg-uyum-acik p-3 text-sm text-uyum">
                  <p className="flex items-center gap-2 font-semibold"><CheckCircle2 size={16} aria-hidden /> Başvurdun · {TRACK_STATUS[tracking.status]}</p>
                  {tracking.cvVersionLabel && <p className="mt-1 text-murekkep">Gönderilen: {tracking.cvVersionLabel}</p>}
                </div>
              )}
              {canApply && (
                <Button onClick={() => setApplying(true)}>
                  <Send size={16} aria-hidden /> Başvur
                </Button>
              )}
              <SaveJobButton job={job} tracking={tracking} />
              {open && !applied && (
                <Button variant="ikincil" onClick={prepare} aria-controls="basvuru-hazirlik" aria-expanded={preparing}>Başvuru hazırla</Button>
              )}
              {applied && <ButtonLink href="/aday/basvurular" variant="sade">Başvurularım’da gör</ButtonLink>}
            </div>
          </SectionCard>
        </aside>
        <div className="grid min-w-0 gap-4 lg:col-start-1 lg:row-start-1">
          {match && (
            <SectionCard title="Neden önerildi?">
              <Badge tone="isaret">Son eşleştirmende</Badge>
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
                      <Badge tone={met ? "uyum" : evidence ? "eksik" : "notr"}>{met ? "✓" : "?"}</Badge><span>{requirement}</span>
                    </div>
                    <p className="mt-1 pl-8 text-xs text-soluk">
                      {met ? `CV’nde: “${evidence.evidence}”` : evidence ? "CV’nde bu bilgi bulunamadı; varsa CV’ne ekle." : "Bu şart son eşleştirmende değerlendirilmedi."}
                    </p>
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
            {preparing && <PreparationPreview job={job} base={base} tailored={tailored} />}
          </div>
          <SectionCard title="Benzer ilanlar">
            {similar.length ? (
              <Stagger className="grid gap-3" role="list">
                {similar.map((item) => (
                  <StaggerItem key={item.id} role="listitem">
                    <JobCard job={item} tracking={similarTracking.find((t) => t.jobId === item.id)} />
                  </StaggerItem>
                ))}
              </Stagger>
            ) : (
              <EmptyState icon={BriefcaseBusiness} title="Benzer ilan bulunamadı" text="Diğer açık ilanlara göz at." action={<ButtonLink href="/aday/ilanlar">İlanları aç</ButtonLink>} />
            )}
          </SectionCard>
        </div>
      </div>
      {(canApply || applying) && <BasvurDialog job={job} groups={groups} open={applying} onClose={() => setApplying(false)} />}
    </FadeIn>
  );
}
