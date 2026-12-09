"use client";
// SAHİBİ: Kişi 3 (Murat) · Başvurular listesi (S-34; I2-04). Yalnızca kendi ilanlarına gelen gerçek başvurular.
import { ArrowRight, Check, FileText, HelpCircle, Users } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Avatar, EmptyState, PageHeader, hoverKart } from "@/components/kit";
import { DUR, EASE, FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Badge, ButtonLink, inputCls } from "@/components/ui";
import { fmtDate, STAGE as STAGE_LABELS } from "@/lib/labels";
import { checkRequirements } from "@/lib/match";
import type { Application, ApplicationStage } from "@/lib/types";

type StageTab = "tumu" | Exclude<ApplicationStage, "geri-cekildi">;

const STAGE_TABS: { key: StageTab; label: string }[] = [
  { key: "tumu", label: "Tümü" },
  { key: "yeni", label: STAGE_LABELS.yeni },
  { key: "incelemede", label: STAGE_LABELS.incelemede },
  { key: "mulakat", label: STAGE_LABELS.mulakat },
  { key: "sonuclandi", label: STAGE_LABELS.sonuclandi },
];

export const STAGE_TONE: Record<ApplicationStage, "fosfor" | "petrol" | "uyum" | "notr" | "eksik"> = {
  yeni: "fosfor",
  incelemede: "petrol",
  mulakat: "uyum",
  sonuclandi: "notr",
  "geri-cekildi": "eksik",
};

export function Basvurular({ applications, jobs, initialJob }: { applications: Application[]; jobs: { id: string; title: string }[]; initialJob?: string }) {
  const reduce = useReducedMotion();
  const router = useRouter();
  const [selectedJob, setSelectedJob] = useState<string>(initialJob && jobs.some((j) => j.id === initialJob) ? initialJob : "tumu");
  const [stageTab, setStageTab] = useState<StageTab>("tumu");
  const applicants = applications;

  const byJob = useMemo(
    () => (selectedJob === "tumu" ? applicants : applicants.filter((a) => a.jobId === selectedJob)),
    [applicants, selectedJob],
  );

  const filtered = useMemo(
    () => (stageTab === "tumu" ? byJob : byJob.filter((a) => a.stage === stageTab)),
    [byJob, stageTab],
  );

  const countForStage = (key: StageTab) =>
    key === "tumu" ? byJob.length : byJob.filter((a) => a.stage === key).length;

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        eyebrow="Aday değerlendirme"
        title="Başvurular"
        description="İlana göre filtrele; adayın gönderdiği CV sürümünü ve başvuru anındaki şartlara göre durumunu incele."
      />

      <div className="flex flex-col gap-4 rounded-xl border border-cizgi bg-yuzey p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex flex-col gap-1.5 sm:min-w-[280px]">
          <span className="text-xs font-semibold text-soluk">İlan seçici</span>
          <select
            className={inputCls}
            value={selectedJob}
            onChange={(e) => {
              setSelectedJob(e.target.value);
              router.replace(e.target.value === "tumu" ? "/isveren/basvurular" : `/isveren/basvurular?ilan=${e.target.value}`, { scroll: false });
            }}
            aria-label="İlana göre filtrele"
          >
            <option value="tumu">Tüm ilanlar ({applicants.length})</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} ({applicants.filter((a) => a.jobId === j.id).length})
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Başvuru aşamaları">
          {STAGE_TABS.map((t) => {
            const active = stageTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStageTab(t.key)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? "border-petrol bg-petrol text-white"
                    : "border-cizgi bg-kagit text-soluk hover:border-petrol hover:text-murekkep"
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
                    active ? "bg-white/20 text-white" : "bg-yuzey text-soluk"
                  }`}
                >
                  {countForStage(t.key)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${selectedJob}-${stageTab}`}
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: DUR.kisa, ease: EASE }}
        >
          {filtered.length === 0 ? (
            applicants.length === 0 ? (
              <EmptyState
                icon={Users}
                title="Henüz başvuru yok"
                text="İlanını yayımladığında adaylar ProofCV üzerinden başvurur; başvurular, gönderilen CV sürümüyle burada toplanır."
                action={<ButtonLink href="/isveren/ilanlar">İlanlarıma git</ButtonLink>}
              />
            ) : (
              <EmptyState
                icon={Users}
                title="Bu filtrede başvuru yok"
                text="Farklı bir ilan veya aşama sekmesi seçerek diğer adayları görüntüleyebilirsin."
              />
            )
          ) : (
            <Stagger className="space-y-3">
              {filtered.map((app) => {
                const edu = app.cv?.education[0];
                const reqs = app.cv ? checkRequirements(app.job.requirements, app.cv) : [];
                return (
                <StaggerItem key={app.id}>
                  <Link
                    href={`/isveren/basvurular/${app.id}`}
                    className={`block rounded-xl border border-cizgi bg-yuzey p-5 ${hoverKart}`}
                  >
                    <div className="flex flex-wrap items-start gap-4">
                      <Avatar name={app.candidateName} size={44} />

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-lg font-bold text-murekkep">{app.candidateName}</h2>
                          <Badge tone={STAGE_TONE[app.stage]}>{STAGE_LABELS[app.stage]}</Badge>
                          <span className="ml-auto font-mono text-xs text-soluk">
                            {fmtDate(app.createdAt)}
                          </span>
                        </div>

                        <p className="text-sm text-soluk">
                          {edu ? `${edu.school} · ${edu.department} · ` : ""}
                          <span className="font-medium text-murekkep">{app.job.title}</span>
                        </p>

                        {app.reasons.length > 0 && (
                          <p className="rounded-lg bg-kagit px-3 py-2 text-sm text-murekkep">{app.reasons.slice(0, 2).join(" ")}</p>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {reqs.map((req, i) => (
                            <Badge key={i} tone={req.state === "cv-de-var" ? "uyum" : "eksik"}>
                              {req.state === "cv-de-var" ? (
                                <Check size={12} className="mr-1" aria-hidden />
                              ) : (
                                <HelpCircle size={12} className="mr-1" aria-hidden />
                              )}
                              {req.text}
                            </Badge>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cizgi pt-2.5 text-xs text-soluk">
                          <span className="inline-flex items-center gap-1.5 font-medium text-murekkep">
                            <FileText size={14} className="text-petrol" aria-hidden />
                            Gönderilen CV: {app.cv ? `${app.cv.label} sürüm ${app.cv.version}` : "—"}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-petrol">
                            Adayı incele
                            <ArrowRight size={14} aria-hidden />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
                );
              })}
            </Stagger>
          )}
        </motion.div>
      </AnimatePresence>
    </FadeIn>
  );
}
