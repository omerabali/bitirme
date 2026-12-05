"use client";

import { Briefcase, Pencil, PlusCircle } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState, PageHeader, Skeleton, hoverKart } from "@/components/kit";
import { DUR, EASE, FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button, ButtonLink } from "@/components/ui";
import { useEmployerState } from "@/features/isveren/EmployerStateContext";
import { setJobStatus } from "@/lib/actions";
import { JOB_STATUS, WORK_MODE, WORK_TYPE, fmtDate } from "@/lib/labels";
import { update, useDemo } from "@/lib/store";
import type { JobStatus } from "@/lib/types";

type TabFilter = "tumu" | JobStatus;

const TABS: { key: TabFilter; label: string }[] = [
  { key: "tumu", label: "Tümü" },
  { key: "yayinda", label: "Yayında" },
  { key: "taslak", label: "Taslak" },
  { key: "kapali", label: "Kapalı" },
];

export default function IlanlarimPage() {
  const { state, ready } = useDemo();
  const { applicants } = useEmployerState();
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<TabFilter>("tumu");

  const myJobs = state.jobs.filter((j) => j.companyId === state.employerCompanyId);
  const filtered = tab === "tumu" ? myJobs : myJobs.filter((j) => j.status === tab);

  const countFor = (key: TabFilter) =>
    key === "tumu" ? myJobs.length : myJobs.filter((j) => j.status === key).length;

  if (!ready) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        eyebrow="İlan yönetimi"
        title="İlanlarım"
        description="Yayımladığınız ilanları aday, eşleştirmeyi yenilediğinde listesinde görür. İlanı kapatmak mevcut başvuruları silmez."
        actions={
          <ButtonLink href="/isveren/ilan/yeni">
            <PlusCircle size={16} aria-hidden />
            Yeni ilan
          </ButtonLink>
        }
      />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="İlan durumu filtreleri">
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors ${
                active
                  ? "border-petrol bg-petrol text-white"
                  : "border-cizgi bg-yuzey text-soluk hover:border-petrol hover:text-murekkep"
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
                  active ? "bg-white/20 text-white" : "bg-kagit text-soluk"
                }`}
              >
                {countFor(t.key)}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: DUR.kisa, ease: EASE }}
        >
          {filtered.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title={tab === "tumu" ? "Henüz ilanın yok" : `${TABS.find((x) => x.key === tab)?.label} durumunda ilan yok`}
              text="İlk ilanını 3 adımda oluştur; yayımladığında adayların önerilerinde görünür."
              action={
                <ButtonLink href="/isveren/ilan/yeni">
                  <PlusCircle size={16} aria-hidden />
                  Yeni ilan oluştur
                </ButtonLink>
              }
            />
          ) : (
            <Stagger className="space-y-3">
              {filtered.map((job) => {
                const appCount = applicants.filter((a) => a.jobTitle === job.title).length;
                const savedCount = state.tracking.filter((t) => t.jobId === job.id).length;

                return (
                  <StaggerItem key={job.id}>
                    <div
                      className={`flex flex-wrap items-center gap-4 rounded-xl border border-cizgi bg-yuzey p-5 ${hoverKart}`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/isveren/ilan/${job.id}`}
                            className="font-display text-lg font-bold text-murekkep hover:underline"
                          >
                            {job.title}
                          </Link>
                          <Badge
                            tone={
                              job.status === "yayinda"
                                ? "uyum"
                                : job.status === "kapali"
                                  ? "eksik"
                                  : "notr"
                            }
                          >
                            {JOB_STATUS[job.status]}
                          </Badge>
                        </div>
                        <p className="mt-1 text-sm text-soluk">
                          {job.city} · {WORK_TYPE[job.workType]} · {WORK_MODE[job.workMode]} · Son güncelleme{" "}
                          {fmtDate(job.updatedAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="text-right">
                          <p className="text-sm font-semibold text-murekkep">{appCount} başvuru</p>
                          <p className="text-xs text-soluk">{savedCount} aday kaydetti</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <ButtonLink href={`/isveren/ilan/${job.id}`} variant="ikincil">
                            <Pencil size={14} aria-hidden />
                            Düzenle
                          </ButtonLink>
                          {job.status !== "yayinda" && (
                            <Button onClick={() => update((s) => setJobStatus(s, job.id, "yayinda"))}>
                              Yayımla
                            </Button>
                          )}
                          {job.status === "yayinda" && (
                            <Button
                              variant="ikincil"
                              onClick={() => update((s) => setJobStatus(s, job.id, "kapali"))}
                            >
                              Kapat
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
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
