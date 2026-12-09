"use client";

import { Bookmark, Check, Loader2, MapPin } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Avatar, hoverKart } from "@/components/kit";
import { Badge, Button, Card } from "@/components/ui";
import { fmtDate, TRACK_STATUS, WORK_MODE, WORK_TYPE } from "@/lib/labels";
import type { Job, MatchResult, TrackingRecord } from "@/lib/types";
import { toggleSaved } from "./sunucu";
import { textLink } from "./presentation";

export function SaveJobButton({ job, tracking }: { job: Job; tracking?: TrackingRecord }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const saved = Boolean(tracking);
  const removable = tracking?.status === "kaydedildi" && !tracking.applicationId;
  const disabled = pending || (saved && !removable) || (!saved && job.status !== "yayinda");
  return (
    <span className="inline-grid gap-1">
      <Button
        type="button"
        variant="ikincil"
        aria-pressed={saved}
        aria-label={removable ? `${job.title} kaydını kaldır` : saved ? `${job.title} takipte` : `${job.title} ilanını kaydet`}
        title={saved && !removable ? "Başvuru takibinde; Başvurularım’dan yönet" : undefined}
        disabled={disabled}
        onClick={() => {
          setError("");
          start(async () => {
            const r = await toggleSaved(job.id);
            if (!r.ok) setError(r.error);
          });
        }}
      >
        {pending ? <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden /> : saved ? <Check size={16} aria-hidden /> : <Bookmark size={16} aria-hidden />}
        {saved ? (removable ? "Kaydedildi" : TRACK_STATUS[tracking!.status]) : "Kaydet"}
      </Button>
      {error && <span role="alert" className="max-w-48 text-xs text-eksik">{error}</span>}
    </span>
  );
}

export function JobCard({ job, match, tracking, details = false }: { job: Job; match?: MatchResult; tracking?: TrackingRecord; details?: boolean }) {
  const closed = job.status !== "yayinda";
  return (
    <Card className={hoverKart + " motion-reduce:transition-none motion-reduce:hover:translate-y-0" + (closed ? " opacity-75" : "")}>
      <div className="flex flex-wrap items-start gap-3">
        <Avatar name={job.companyName} />
        <div className="min-w-0 flex-1 basis-40">
          <h3 className="break-words font-display text-lg font-bold leading-snug">
            <Link className={textLink} href={"/aday/ilan/" + job.id}>{job.title}</Link>
          </h3>
          <p className="break-words text-sm text-soluk">{job.companyName}</p>
        </div>
        <SaveJobButton job={job} tracking={tracking} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-sm text-soluk"><MapPin size={16} aria-hidden />{job.city}</span>
        <Badge>{WORK_TYPE[job.workType]}</Badge><Badge>{WORK_MODE[job.workMode]}</Badge><Badge>{job.sector}</Badge>
        {match && !closed && <Badge tone="fosfor">{match.requirements.length ? `${match.requirements.filter((r) => r.state === "cv-de-var").length}/${match.requirements.length} şart CV’nde` : "Eşleşme"}</Badge>}
        {tracking?.applicationId && <Badge tone="uyum">Başvurdun</Badge>}
        {closed && <Badge tone="eksik">Kapandı</Badge>}
        {job.deadline && !closed && <span className="text-xs text-soluk">Son başvuru {fmtDate(job.deadline)}</span>}
      </div>
      {details && match && (
        <>
          {match.reasons.length > 0 && (
            <p className="mt-3 flex items-start gap-2 text-sm text-murekkep">
              <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-fosfor ring-2 ring-fosfor-cizgi" />
              <span>{match.reasons.join(" ")}</span>
            </p>
          )}
          {match.requirements.length > 0 && (
            <ul className="mt-3 grid gap-x-4 gap-y-1.5 rounded-lg bg-kagit/70 px-3 py-2.5 text-sm sm:grid-cols-2" aria-label="Zorunlu şartların durumu">
              {match.requirements.map(({ text, state, evidence }, index) => {
                const ok = state === "cv-de-var";
                return (
                  <li key={index} className="flex items-start gap-2">
                    <span aria-hidden className={`mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full text-[10px] font-bold ${ok ? "bg-uyum text-white" : "border border-eksik-cizgi bg-eksik-acik text-eksik"}`}>
                      {ok ? "✓" : "?"}
                    </span>
                    <span className="min-w-0">
                      <span className="sr-only">{ok ? "CV’de var: " : "Bilgi eksik: "}</span>
                      <span className={ok ? "" : "text-murekkep/80"}>{text}</span>
                      {ok && evidence && <span className="block text-xs text-soluk">CV’nde: <span className="fosfor">{evidence}</span></span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </Card>
  );
}
