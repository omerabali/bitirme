"use client";
// SAHİBİ: Kişi 2 (Kerem) · İlan listesi (S-19). Arama ve filtreler tarayıcıda; veri sunucudan.

import { Search } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { Job, MatchRun, TrackingRecord } from "@/lib/types";
import { EmptyState, PageHeader } from "@/components/kit";
import { CountUp, EASE, FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Button, Card, Field, inputCls } from "@/components/ui";
import { JobCard } from "@/features/aday/JobCard";
import { interactiveInput, normalizeSearch } from "@/features/aday/presentation";
import { WORK_MODE, WORK_TYPE } from "@/lib/labels";

const initial = { query: "", city: "", type: "", mode: "", sector: "" };

const PAGE = 20;

export function IlanListesi({ jobs: open, tracking, lastMatch }: { jobs: Job[]; tracking: TrackingRecord[]; lastMatch: MatchRun | null }) {
  const [filters, setFilters] = useState(initial);
  const [shown, setShown] = useState(PAGE);
  const reduce = useReducedMotion();
  const options = (key: "city" | "sector") => [...new Set(open.map((job) => job[key]))]
    .sort((a, b) => a.localeCompare(b, "tr")).map((value) => [value, value]);
  const specs = [
    { key: "city", label: "Şehir", options: options("city") },
    { key: "type", label: "Çalışma türü", options: Object.entries(WORK_TYPE) },
    { key: "mode", label: "Çalışma biçimi", options: Object.entries(WORK_MODE) },
    { key: "sector", label: "Sektör", options: options("sector") },
  ] as const;
  const query = normalizeSearch(filters.query);
  const jobs = open.filter((job) =>
    (!filters.city || job.city === filters.city) &&
    (!filters.type || job.workType === filters.type) &&
    (!filters.mode || job.workMode === filters.mode) &&
    (!filters.sector || job.sector === filters.sector) &&
    (!query || normalizeSearch([job.title, job.companyName, job.city, job.sector, ...job.tasks, ...job.requirements].join(" ")).includes(query))
  );
  const matches = new Map(lastMatch?.results.map((result) => [result.jobId, result]));
  const records = new Map(tracking.map((record) => [record.jobId, record]));
  const filtered = Object.values(filters).some(Boolean);
  const change = (next: typeof initial) => { setFilters(next); setShown(PAGE); };
  const reset = <Button variant="ikincil" onClick={() => change(initial)}>Filtreleri temizle</Button>;

  return (
    <FadeIn>
      <PageHeader title="İlanlar" description="Yayındaki staj ve iş ilanlarını ara. İlanlara göz atmak eşleştirme hakkı kullanmaz." />
      <Card className="mb-5 space-y-4" aria-label="İlan arama ve filtreler">
        <Field label="İlan ara">
          <div className="relative">
            <Search size={18} aria-hidden className="pointer-events-none absolute left-3 top-3 text-soluk" />
            <input type="search" className={inputCls + interactiveInput + " pl-10"} value={filters.query}
              placeholder="Pozisyon, şirket veya beceri" onChange={(event) => change({ ...filters, query: event.target.value })} />
          </div>
        </Field>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {specs.map(({ key, label, options }) => (
            <Field key={key} label={label}>
              <select className={inputCls + interactiveInput + " min-w-0"} value={filters[key]} onChange={(event) => change({ ...filters, [key]: event.target.value })}>
                <option value="">Tümü</option>
                {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </select>
            </Field>
          ))}
        </div>
      </Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-soluk" role="status"><span className="sr-only">{jobs.length}</span><span aria-hidden><CountUp value={jobs.length} /></span> ilan</p>
        {filtered && reset}
      </div>
      <AnimatePresence initial={false} mode="wait">
        <motion.div key={JSON.stringify(filters)} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}>
          {jobs.length ? (
            <Stagger className="grid gap-4 xl:grid-cols-2" role="list">
              {jobs.slice(0, shown).map((job) => <StaggerItem key={job.id} role="listitem"><JobCard job={job} match={matches.get(job.id)} tracking={records.get(job.id)} /></StaggerItem>)}
            </Stagger>
          ) : <EmptyState icon={Search} title="İlan bulunamadı" text={filtered ? "Aramayı değiştir veya filtreleri temizle." : "Yeni ilanlar yayımlandığında burada görünecek."} action={filtered ? reset : <Button onClick={() => window.location.reload()}>Listeyi yenile</Button>} />}
          {jobs.length > shown && (
            <div className="mt-5 text-center">
              <Button variant="ikincil" onClick={() => setShown((n) => n + PAGE)}>Daha fazla göster ({jobs.length - shown} ilan daha)</Button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </FadeIn>
  );
}
