"use client";

import { useState } from "react";
import { SectionCard } from "@/components/kit";
import { Badge, Button, ButtonLink } from "@/components/ui";
import { update, useDemo } from "@/lib/store";
import type { Job } from "@/lib/types";
import { cvOnerileri, ilanCvOrnegi } from "@/mocks/aday";
import { cvVersionLabel, getCvDrafts, saveApplicationDraft } from "./candidateCv";
import { CvFindingFlow } from "./CvFindingFlow";
import { OnYaziOrnegi } from "./OnYaziOrnegi";

export function PreparationPreview({ job }: { job: Job }) {
  const { state } = useDemo();
  const [editing, setEditing] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const targeted = job.sector === "Sağlık" && job.city === "Ankara" && /ebe|doğumhane/i.test(job.title);
  const draft = getCvDrafts(state)[job.id];
  const base = draft ?? state.cv;
  const recordId = targeted ? ilanCvOrnegi.recordId : undefined;
  const experience = base.experience.find((entry) => entry.id === recordId) ?? base.experience[0];
  const before = experience?.bullets[0] ?? base.summary;

  function accept(text: string) {
    let accepted = false;
    update((current) => {
      const currentDraft = getCvDrafts(current)[job.id];
      if (currentDraft?.version !== draft?.version) return current;
      if (!draft && (current.cv.id !== base.id || current.cv.version !== base.version)) return current;
      const next = saveApplicationDraft(current, job.id, targeted ? ilanCvOrnegi.label : job.title + " CV", text, recordId);
      accepted = next !== current;
      return next;
    });
    if (accepted) setEditing(false);
    return accepted;
  }

  return (
    <SectionCard title="Başvuru hazırla">
      <p className="text-sm text-soluk">Cevabını kullanarak bu ilana özel bir CV taslağı oluştur.</p>
      {draft && !editing ? (
        <div className="mt-3 grid gap-2 text-sm">
          <p role="status"><Badge tone="uyum">Kabul edildi · {cvVersionLabel(draft)}</Badge></p>
          <p className="break-words text-petrol">{before}</p>
          <Button variant="ikincil" onClick={() => setEditing(true)}>Taslağı düzenle</Button>
        </div>
      ) : (
        <CvFindingFlow key={attempt} before={before}
          question={targeted ? "Doğumhane stajında hasta kabulüyle ilgili hangi işleri yaptın?" : "Bu ilandaki görevlerle ilgili hangi deneyimini öne çıkarmak istersin?"}
          exampleAnswer={targeted ? cvOnerileri["f-2"].exampleAnswer : undefined}
          onAccept={accept} onRetry={() => setAttempt((previous) => previous + 1)} acceptedMessage="Kabul edildi. Öneri ilana özel CV taslağına eklendi." />
      )}
      {draft && <ButtonLink href="/aday/basvurular" className="mt-3" variant="sade">Başvurularım’a git</ButtonLink>}
      <OnYaziOrnegi job={job} cv={base} />
    </SectionCard>
  );
}
