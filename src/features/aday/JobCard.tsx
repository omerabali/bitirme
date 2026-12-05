"use client";

import { Bookmark, Check, MapPin } from "lucide-react";
import Link from "next/link";
import { Avatar, hoverKart } from "@/components/kit";
import { Badge, Button, Card } from "@/components/ui";
import { WORK_MODE, WORK_TYPE } from "@/lib/labels";
import { update } from "@/lib/store";
import type { Job, MatchResult, TrackingRecord } from "@/lib/types";
import { toggleSavedJob } from "./candidateCv";
import { exampleName, textLink } from "./presentation";

export function SaveJobButton({ job, tracking }: { job: Job; tracking?: TrackingRecord }) {
  const saved = Boolean(tracking);
  const removable = tracking?.status === "kaydedildi" && !tracking.cvVersionLabel;
  return (
    <Button type="button" variant="ikincil" aria-pressed={saved}
      aria-label={removable ? job.title + " kaydını kaldır" : saved ? job.title + " kaydedildi" : job.title + " ilanını kaydet"}
      disabled={saved && !removable}
      onClick={() => update((state) => toggleSavedJob(state, job.id))}>
      {saved ? <Check size={16} aria-hidden /> : <Bookmark size={16} aria-hidden />}
      {saved ? "Kaydedildi" : "Kaydet"}
    </Button>
  );
}

export function JobCard({ job, match, tracking, details = false }: { job: Job; match?: MatchResult; tracking?: TrackingRecord; details?: boolean }) {
  return (
    <Card className={hoverKart + " motion-reduce:transition-none motion-reduce:hover:translate-y-0"}>
      <div className="flex flex-wrap items-start gap-3">
        <Avatar name={job.companyName} />
        <div className="min-w-0 flex-1 basis-40">
          <p className="break-words text-sm text-soluk">{exampleName(job.companyName)}</p>
          <h3 className="break-words font-display text-lg font-bold">
            <Link className={textLink} href={"/aday/ilan/" + job.id}>{job.title}</Link>
          </h3>
        </div>
        <SaveJobButton job={job} tracking={tracking} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-sm text-soluk"><MapPin size={16} aria-hidden />{job.city}</span>
        <Badge>{WORK_TYPE[job.workType]}</Badge><Badge>{WORK_MODE[job.workMode]}</Badge><Badge>{job.sector}</Badge>
        {match && <Badge tone="fosfor">Eşleşme</Badge>}
        {job.status !== "yayinda" && <Badge tone="eksik">İlan kapandı</Badge>}
      </div>
      {details && match && (
        <>
          <ul className="mt-3 list-inside list-disc space-y-1 text-sm">{match.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
          <div className="mt-3 flex flex-wrap gap-2">
            {match.requirements.map(({ text, state }, index) => (
              <Badge key={index} tone={state === "cv-de-var" ? "uyum" : "eksik"}>{state === "cv-de-var" ? "✓" : "?"} {text}</Badge>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}
