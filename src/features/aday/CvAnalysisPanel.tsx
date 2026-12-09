"use client";

import { ClipboardCheck } from "lucide-react";
import { useState } from "react";
import { EmptyState, SectionCard } from "@/components/kit";
import { CountUp, ProgressBar, ScoreRing, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button } from "@/components/ui";
import type { CvAnalysis, CvData, CvFinding } from "@/lib/types";
import { cvOnerileri } from "@/mocks/aday";
import { CvFindingFlow } from "./CvFindingFlow";
import { cvSections } from "./presentation";

const priority = {
  yuksek: { label: "Yüksek öncelik", tone: "eksik" },
  orta: { label: "Orta öncelik", tone: "kursun" },
  dusuk: { label: "Düşük öncelik", tone: "uyum" },
} as const;

function currentLine(cv: CvData, finding: CvFinding) {
  if (finding.section === "ozet") return cv.summary;
  const entry = cv.experience.find(({ id }) => id === finding.recordId);
  return entry?.bullets.includes(finding.quote ?? "") ? finding.quote : entry?.bullets[0];
}

export function CvAnalysisPanel({ cv, analysis, onHighlight, onAccept, onUpload }: {
  cv: CvData;
  analysis: CvAnalysis;
  onHighlight: (finding: CvFinding) => void;
  onAccept: (finding: CvFinding, before: string, text: string) => boolean | Promise<boolean>;
  onUpload: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <div className="grid min-w-0 gap-4">
      <SectionCard title="CV analizi">
        <div className="flex flex-wrap items-center gap-3">
          <ScoreRing value={analysis.overall} label="/ 100" />
          <Badge tone={analysis.atsReadable ? "uyum" : "eksik"}>{analysis.atsReadable ? "ATS okunabilir" : "ATS okuyamıyor"}</Badge>
        </div>
        <Stagger className="mt-4 grid gap-3">
          {analysis.sections.map(({ section, score, note }) => (
            <StaggerItem key={section}>
              <div className="mb-1 flex justify-between gap-2 text-sm font-semibold"><span>{cvSections[section]}</span><CountUp value={score} suffix="/100" /></div>
              <div aria-label={cvSections[section] + " puanı"}><ProgressBar value={score} tone={score >= 75 ? "uyum" : score >= 50 ? "kursun" : "eksik"} /></div>
              <p className="mt-1 text-xs text-soluk">{note}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </SectionCard>
      <SectionCard title="Bulgular">
        {analysis.findings.length ? (
          <Stagger className="grid gap-3" role="list">
            {analysis.findings.map((finding) => {
              const { label, tone } = priority[finding.priority];
              const demo = cvOnerileri[finding.id];
              const before = currentLine(cv, finding);
              const canEdit = before !== undefined && Boolean(finding.askQuestion || demo?.suggested);
              return (
                <StaggerItem key={finding.id} role="listitem" className="min-w-0 rounded-md border border-cizgi p-3">
                  <Badge tone={tone}>{label}</Badge>
                  <h3 className="mt-2 text-sm font-semibold">
                    <button type="button" className="w-full rounded text-left hover:underline decoration-form/50 hover:decoration-form"
                      onClick={() => onHighlight({ ...finding, quote: finding.quote ? before ?? finding.quote : undefined })}>
                      {finding.title}
                    </button>
                  </h3>
                  <p className="mt-1 text-sm text-soluk">{finding.reason}</p>
                  {canEdit && (
                    <Button variant="sade" aria-expanded={expanded === finding.id} onClick={() => setExpanded(expanded === finding.id ? null : finding.id)}>
                      {expanded === finding.id ? "Öneriyi kapat" : "Öneriyi incele"}
                    </Button>
                  )}
                  {canEdit && expanded === finding.id && (
                    <CvFindingFlow before={before ?? ""} question={finding.askQuestion} exampleAnswer={demo?.exampleAnswer}
                      suggested={demo?.suggested} onRetry={() => setExpanded(null)} onAccept={(text) => onAccept(finding, before ?? "", text)}
                      acceptedMessage="Kabul edildi. CV önizlemesi güncellendi." />
                  )}
                </StaggerItem>
              );
            })}
          </Stagger>
        ) : <EmptyState icon={ClipboardCheck} title="Henüz bulgu yok" text="Analiz sonraki sürümde açılacak." action={<Button onClick={onUpload}>PDF yükle</Button>} />}
      </SectionCard>
    </div>
  );
}
