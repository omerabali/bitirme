"use client";

import { ClipboardList, Columns3, Table2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { EmptyState, PageHeader } from "@/components/kit";
import { EASE, FadeIn } from "@/components/motion";
import { Button, ButtonLink } from "@/components/ui";
import { changeApplicationStatus, cvVersionLabel, getCvDrafts } from "@/features/aday/candidateCv";
import { TrackingBoard, TrackingTable } from "@/features/aday/TrackingViews";
import { update, useDemo } from "@/lib/store";
import type { TrackStatus } from "@/lib/types";

export default function Basvurular() {
  const { state } = useDemo();
  const drafts = getCvDrafts(state);
  const [view, setView] = useState<"table" | "board">("table");
  const reduce = useReducedMotion();
  const items = state.tracking.map((record) => {
    const draft = drafts[record.jobId];
    return {
      record,
      job: state.jobs.find((job) => job.id === record.jobId),
      draftLabel: draft ? cvVersionLabel(draft) : undefined,
    };
  });

  function changeStatus(jobId: string, status: TrackStatus) {
    update((current) => changeApplicationStatus(current, jobId, status));
  }

  return (
    <FadeIn className="max-sm:[&>div:first-child>div:first-child]:basis-full">
      <PageHeader title="Başvurularım" description="Kaydettiğin ilanları ve başvuru durumlarını takip et."
        actions={items.length > 0 && (
          <div role="group" aria-label="Başvuru görünümü" className="flex flex-wrap gap-2">
            <Button variant={view === "table" ? "birincil" : "ikincil"} aria-pressed={view === "table"} onClick={() => setView("table")}><Table2 size={16} aria-hidden /> Tablo</Button>
            <Button variant={view === "board" ? "birincil" : "ikincil"} aria-pressed={view === "board"} onClick={() => setView("board")}><Columns3 size={16} aria-hidden /> Kanban</Button>
          </div>
        )} />
      {items.length ? (
        <AnimatePresence initial={false} mode="wait">
          <motion.div key={view} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}>
            {view === "table" ? <TrackingTable items={items} onChange={changeStatus} /> : <TrackingBoard items={items} onChange={changeStatus} />}
          </motion.div>
        </AnimatePresence>
      ) : <EmptyState icon={ClipboardList} title="Henüz kayıt yok" text="Takip etmek istediğin ilanı kaydet ve başvuru durumunu buradan güncelle." action={<ButtonLink href="/aday/ilanlar">İlanlara git</ButtonLink>} />}
    </FadeIn>
  );
}
