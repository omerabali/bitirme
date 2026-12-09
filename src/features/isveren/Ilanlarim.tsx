"use client";
// SAHİBİ: Kişi 3 (Murat) · İlanlarım (S-18; I2-03). Kapatmak başvuruları ve adayların takibini silmez.
import { Briefcase, Loader2, Pencil, PlusCircle } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { EmptyState, PageHeader, hoverKart } from "@/components/kit";
import { DUR, EASE, FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button, ButtonLink, Notice, inputCls } from "@/components/ui";
import { JOB_STATUS, WORK_MODE, WORK_TYPE, fmtDate } from "@/lib/labels";
import type { JobStatus } from "@/lib/types";
import { setJobStatus } from "./sunucu";
import type { EmployerJob } from "./veri";

const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });

function JobActions({ job }: { job: EmployerJob }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [askDate, setAskDate] = useState(false);
  const [date, setDate] = useState("");
  const go = (status: "taslak" | "yayinda" | "kapali", deadline?: string) => {
    setError("");
    start(async () => {
      const r = await setJobStatus(job.id, status, deadline);
      if (!r.ok) {
        if (r.code === "YENI_TARIH") setAskDate(true);
        setError(r.error);
      } else setAskDate(false);
    });
  };
  return (
    <div className="grid justify-items-end gap-2">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {pending && <Loader2 size={16} className="animate-spin text-soluk motion-reduce:animate-none" aria-label="İşleniyor" />}
        <ButtonLink href={`/isveren/ilan/${job.id}`} variant="ikincil">
          <Pencil size={14} aria-hidden />
          Düzenle
        </ButtonLink>
        {job.status === "taslak" && <Button disabled={pending} onClick={() => go("yayinda")}>Yayımla</Button>}
        {job.status === "kapali" && !askDate && <Button disabled={pending} onClick={() => go("yayinda")}>Yeniden yayımla</Button>}
        {job.status === "yayinda" && job.applicationCount === 0 && (
          <Button variant="sade" disabled={pending} onClick={() => go("taslak")}>Taslağa al</Button>
        )}
        {job.status === "yayinda" && <Button variant="ikincil" disabled={pending} onClick={() => go("kapali")}>Kapat</Button>}
        {job.status === "incelemede" && <Badge tone="eksik">Ekip inceliyor</Badge>}
      </div>
      {askDate && (
        <form className="flex flex-wrap items-center justify-end gap-2" onSubmit={(e) => { e.preventDefault(); if (date) go("yayinda", date); }}>
          <label className="text-xs font-semibold" htmlFor={`tarih-${job.id}`}>Yeni son tarih</label>
          <input id={`tarih-${job.id}`} type="date" min={today()} required className={inputCls + " !w-auto !py-1.5"} value={date} onChange={(e) => setDate(e.target.value)} />
          <Button type="submit" disabled={pending || !date}>Yayımla</Button>
        </form>
      )}
      {error && <span role="alert" className="max-w-xs text-right text-xs text-eksik">{error}</span>}
    </div>
  );
}

type TabFilter = "tumu" | JobStatus;

const TABS: { key: TabFilter; label: string }[] = [
  { key: "tumu", label: "Tümü" },
  { key: "yayinda", label: "Yayında" },
  { key: "taslak", label: "Taslak" },
  { key: "kapali", label: "Kapalı" },
];

export function Ilanlarim({ jobs: myJobs, saved }: { jobs: EmployerJob[]; saved?: string }) {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<TabFilter>("tumu");

  const filtered = tab === "tumu" ? myJobs : myJobs.filter((j) => j.status === tab);

  const countFor = (key: TabFilter) =>
    key === "tumu" ? myJobs.length : myJobs.filter((j) => j.status === key).length;

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        eyebrow="İlan yönetimi"
        title="İlanlarım"
        description="Yayımladığın ilan hemen aday listelerine girer. İlanı kapatmak mevcut başvuruları ve adayların takibini silmez."
        actions={
          <ButtonLink href="/isveren/ilan/yeni">
            <PlusCircle size={16} aria-hidden />
            Yeni ilan
          </ButtonLink>
        }
      />

      {saved && (
        <Notice tone="basari">{saved === "yayinda" ? "İlan yayımlandı; adaylar artık görebilir." : "İlan kaydedildi."}</Notice>
      )}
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

                return (
                  <StaggerItem key={job.id}>
                    <div
                      role="group"
                      aria-label={job.title}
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
                          {job.deadline ? ` · Son başvuru ${fmtDate(job.deadline)}` : ""}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <Link href={`/isveren/basvurular?ilan=${job.id}`} className="rounded-lg px-2 py-1 text-right hover:bg-kagit">
                          <p className="text-sm font-semibold text-murekkep">{job.applicationCount} başvuru</p>
                          <p className="text-xs text-soluk">{job.newCount > 0 ? `${job.newCount} yeni` : "Başvuruları gör"}</p>
                        </Link>
                        <JobActions job={job} />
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
