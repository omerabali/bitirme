"use client";

import { ArrowRight, Check, FileText, HelpCircle, Users } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar, EmptyState, PageHeader, Skeleton, hoverKart } from "@/components/kit";
import { DUR, EASE, FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Badge, inputCls } from "@/components/ui";
import { useEmployerState } from "@/features/isveren/EmployerStateContext";
import { fmtDate } from "@/lib/labels";
import { useDemo } from "@/lib/store";
import { STAGE_LABELS, type ApplicationStage } from "@/mocks/isveren";

type StageTab = "tumu" | ApplicationStage;

const STAGE_TABS: { key: StageTab; label: string }[] = [
  { key: "tumu", label: "Tümü" },
  { key: "yeni", label: STAGE_LABELS.yeni },
  { key: "incelemede", label: STAGE_LABELS.incelemede },
  { key: "mulakat", label: STAGE_LABELS.mulakat },
  { key: "sonuclandi", label: STAGE_LABELS.sonuclandi },
];

const STAGE_TONE: Record<ApplicationStage, "fosfor" | "petrol" | "uyum" | "notr"> = {
  yeni: "petrol",
  incelemede: "petrol",
  mulakat: "uyum",
  sonuclandi: "notr",
};

export default function BasvurularPage() {
  const { state, ready } = useDemo();
  const { applicants } = useEmployerState();
  const reduce = useReducedMotion();

  const [selectedJobTitle, setSelectedJobTitle] = useState<string>("tumu");
  const [stageTab, setStageTab] = useState<StageTab>("tumu");

  const jobOptions = useMemo(() => {
    const titles = new Set<string>();
    state.jobs
      .filter((j) => j.companyId === state.employerCompanyId)
      .forEach((j) => titles.add(j.title));
    applicants.forEach((a) => titles.add(a.jobTitle));
    return Array.from(titles);
  }, [state.jobs, state.employerCompanyId, applicants]);

  const byJob = useMemo(
    () =>
      selectedJobTitle === "tumu"
        ? applicants
        : applicants.filter((a) => a.jobTitle === selectedJobTitle),
    [applicants, selectedJobTitle],
  );

  const filtered = useMemo(
    () => (stageTab === "tumu" ? byJob : byJob.filter((a) => a.stage === stageTab)),
    [byJob, stageTab],
  );

  const countForStage = (key: StageTab) =>
    key === "tumu" ? byJob.length : byJob.filter((a) => a.stage === key).length;

  if (!ready) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-36 w-full" />
      </div>
    );
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        eyebrow="Aday değerlendirme"
        title="Başvurular"
        description="İlana göre filtreleyin, adayların eşleşme gerekçelerini ve gönderdikleri CV sürümünü inceleyin."
      />

      <div className="flex flex-col gap-4 rounded-xl border border-cizgi bg-yuzey p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex flex-col gap-1.5 sm:min-w-[280px]">
          <span className="text-xs font-semibold text-soluk">İlan seçici</span>
          <select
            className={inputCls}
            value={selectedJobTitle}
            onChange={(e) => setSelectedJobTitle(e.target.value)}
            aria-label="İlana göre filtrele"
          >
            <option value="tumu">Tüm ilanlar ({applicants.length})</option>
            {jobOptions.map((title) => (
              <option key={title} value={title}>
                {title} ({applicants.filter((a) => a.jobTitle === title).length})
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
          key={`${selectedJobTitle}-${stageTab}`}
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: DUR.kisa, ease: EASE }}
        >
          {filtered.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Bu filtrede başvuru yok"
              text="Farklı bir ilan veya aşama sekmesi seçerek diğer adayları görüntüleyebilirsiniz."
            />
          ) : (
            <Stagger className="space-y-3">
              {filtered.map((app) => (
                <StaggerItem key={app.id}>
                  <Link
                    href={`/isveren/basvurular/${app.id}`}
                    className={`block rounded-xl border border-cizgi bg-yuzey p-5 ${hoverKart}`}
                  >
                    <div className="flex flex-wrap items-start gap-4">
                      <Avatar name={app.fullName} size={44} />

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-lg font-bold text-murekkep">{app.fullName}</h2>
                          <Badge tone={STAGE_TONE[app.stage]}>{STAGE_LABELS[app.stage]}</Badge>
                          <span className="ml-auto font-mono text-xs text-soluk">
                            {fmtDate(app.appliedAt)}
                          </span>
                        </div>

                        <p className="text-sm text-soluk">
                          {app.school} · {app.department} ·{" "}
                          <span className="font-medium text-murekkep">{app.jobTitle}</span>
                        </p>

                        <p className="rounded-lg bg-kagit px-3 py-2 text-sm text-murekkep">
                          {app.matchReason}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {app.requirements.map((req) => (
                            <Badge key={req.text} tone={req.met ? "uyum" : "eksik"}>
                              {req.met ? (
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
                            Gönderilen CV: {app.cvVersionLabel}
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
              ))}
            </Stagger>
          )}
        </motion.div>
      </AnimatePresence>
    </FadeIn>
  );
}
