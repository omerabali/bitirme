import type { ReactNode } from "react";
import { Card } from "@/components/ui";
import type { CvData, CvFinding, CvSectionKey } from "@/lib/types";
import { cvSections, exampleName } from "./presentation";

export type CvHighlight = { section: CvSectionKey; recordId?: string; quote?: string };

export function findingTarget(finding: CvFinding): string {
  return finding.recordId ? "cv-kayit-" + finding.recordId : "cv-" + finding.section;
}

export function CvPreview({ cv, highlight }: { cv: CvData; highlight: CvHighlight | null }) {
  const selected = (section: CvSectionKey, text: string, id?: string) =>
    highlight?.section === section && (!highlight.recordId || highlight.recordId === id) && (!highlight.quote || highlight.quote === text);

  const line = (section: CvSectionKey, text: string, id?: string) =>
    <span className={selected(section, text, id) ? "fosfor-anim" : undefined}>{text}</span>;

  const section = (key: CvSectionKey, children: ReactNode) => (
    <section id={"cv-" + key} tabIndex={-1} className="scroll-mt-6 border-t border-cizgi pt-3">
      <h3 className="font-display text-base font-bold text-petrol">{cvSections[key]}</h3>
      <div className="mt-1 text-sm leading-relaxed">{children}</div>
    </section>
  );

  return (
    <Card aria-label="CV önizlemesi" className="mx-auto min-h-[min(720px,141vw)] w-full max-w-[640px] space-y-4 break-words sm:aspect-[210/297] sm:p-6">
      <div id="cv-genel" tabIndex={-1} className="scroll-mt-6">
        <p className="text-xs font-semibold text-soluk">{cv.label} · sürüm {cv.version}</p>
        <h2 className="mt-2 font-display text-2xl font-bold">{line("genel", exampleName(cv.personal.fullName))}</h2>
        <p className="mt-1 break-all text-xs text-soluk">{[cv.personal.city, cv.personal.email, cv.personal.phone].filter(Boolean).join(" · ")}</p>
      </div>
      {section("ozet", <p>{line("ozet", cv.summary)}</p>)}
      {section("deneyim", <div className="space-y-3">{cv.experience.map((entry) => (
        <div key={entry.id} id={"cv-kayit-" + entry.id} tabIndex={-1} className="scroll-mt-6">
          <p className="font-semibold">{entry.title} · {exampleName(entry.company)}</p>
          <p className="text-xs text-soluk">{entry.start} – {entry.end ?? "Devam ediyor"}</p>
          <ul className="mt-1 list-disc space-y-1 pl-4">{entry.bullets.map((bullet, index) => <li key={index}>{line("deneyim", bullet, entry.id)}</li>)}</ul>
        </div>
      ))}</div>)}
      {section("egitim", <div className="space-y-2">{cv.education.map((entry) => (
        <div key={entry.id} id={"cv-kayit-" + entry.id} tabIndex={-1} className="scroll-mt-6">
          <p className="font-semibold">{line("egitim", entry.department, entry.id)} · {exampleName(entry.school)}</p>
          <p className="text-xs text-soluk">{[entry.start + " – " + (entry.end ?? "Devam ediyor"), entry.note].filter(Boolean).join(" · ")}</p>
        </div>
      ))}</div>)}
      {section("beceriler", <ul className="list-inside list-disc">{cv.skills.map((skill, index) => <li key={index}>{line("beceriler", skill)}</li>)}</ul>)}
      {section("sertifikalar", <ul className="space-y-2">{cv.certificates.map((entry) => (
        <li key={entry.id} id={"cv-kayit-" + entry.id} tabIndex={-1} className="scroll-mt-6">
          <p className="font-semibold">{line("sertifikalar", entry.name, entry.id)}</p>
          <p className="text-xs text-soluk">{[entry.issuer && (entry.issuer === "Beyan edilmiştir" ? entry.issuer : exampleName(entry.issuer)), entry.year].filter(Boolean).join(" · ")}</p>
        </li>
      ))}</ul>)}
    </Card>
  );
}
