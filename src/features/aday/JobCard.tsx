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
          <p className="break-words text-sm text-soluk">{job.companyName}</p>
          <h3 className="break-words font-display text-lg font-bold">
            <Link className={textLink} href={"/aday/ilan/" + job.id}>{job.title}</Link>
          </h3>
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
          <ul className="mt-3 list-inside list-disc space-y-1 text-sm">{match.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
          {match.requirements.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Zorunlu şartların durumu">
              {match.requirements.map(({ text, state }, index) => (
                <Badge key={index} tone={state === "cv-de-var" ? "uyum" : "eksik"}>
                  <span aria-hidden className="mr-1">{state === "cv-de-var" ? "✓" : "?"}</span>
                  <span className="sr-only">{state === "cv-de-var" ? "CV’de var: " : "Bilgi eksik: "}</span>
                  {text}
                </Badge>
              ))}
            </div>
          )}
        </>
      )}
    </Card>
  );
}
