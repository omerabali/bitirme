import type { ReactNode } from "react";
import { Card } from "@/components/ui";
import type { CvData, CvFinding, CvSectionKey } from "@/lib/types";
import { cvSections } from "@/lib/labels";

export type CvHighlight = { section: CvSectionKey; recordId?: string; quote?: string };

export function findingTarget(finding: CvFinding): string {
  return finding.recordId ? "cv-kayit-" + finding.recordId : "cv-" + finding.section;
}

const month = (v?: string) => {
  if (!v) return "";
  const m = /^(\d{4})-(\d{2})$/.exec(v);
  if (!m) return v;
  return new Date(Number(m[1]), Number(m[2]) - 1).toLocaleDateString("tr-TR", { month: "short", year: "numeric" });
};

/** CV önizlemesi: işverenin göreceği hâl. Şablon yalnızca görünüşü değiştirir. */
export function CvPreview({ cv, highlight, idPrefix = "" }: { cv: CvData; highlight: CvHighlight | null; idPrefix?: string }) {
  const template = cv.template ?? "varsayilan";
  const compact = template === "kompakt";
  const strong = template === "vurgulu";
  const selected = (section: CvSectionKey, text: string, id?: string) =>
    highlight?.section === section && (!highlight.recordId || highlight.recordId === id) && (!highlight.quote || highlight.quote === text);

  const line = (section: CvSectionKey, text: string, id?: string) =>
    <span className={selected(section, text, id) ? "isaret-anim" : undefined}>{text}</span>;

  const section = (key: CvSectionKey, show: boolean, children: ReactNode) =>
    show && (
      <section id={idPrefix + "cv-" + key} tabIndex={-1} className={`scroll-mt-6 border-t border-cizgi ${compact ? "pt-2" : "pt-3"}`}>
        <h3 className={`font-display font-bold ${strong ? "text-sm uppercase tracking-wider text-form-murekkep" : "text-base text-murekkep"}`}>{cvSections[key]}</h3>
        <div className={`mt-1 leading-relaxed ${compact ? "text-[13px]" : "text-sm"}`}>{children}</div>
      </section>
    );

  const contact = [cv.personal.city, cv.personal.email, cv.personal.phone, cv.personal.link].filter(Boolean).join(" · ");
  const empty = !cv.summary && !cv.experience.length && !cv.education.length && !cv.skills.length && !cv.certificates.length;

  return (
    <Card aria-label="CV önizlemesi" className={`mx-auto min-h-[min(720px,141vw)] w-full max-w-[640px] break-words sm:aspect-[210/297] ${compact ? "space-y-2.5 sm:p-5" : "space-y-4 sm:p-7"}`}>
      <div id={idPrefix + "cv-genel"} tabIndex={-1} className={`scroll-mt-6 ${strong ? "-m-5 mb-0 rounded-t-xl bg-kursun px-5 pb-5 pt-5 text-white sm:-m-7 sm:mb-0 sm:px-7 sm:pt-7" : ""}`}>
        <p className={`text-xs font-semibold ${strong ? "text-white/70" : "text-soluk"}`}>{cv.label} · sürüm {cv.version}</p>
        <h2 className={`mt-2 font-display font-bold ${compact ? "text-xl" : "text-2xl"}`}>{line("genel", cv.personal.fullName || "Ad Soyad")}</h2>
        {contact && <p className={`mt-1 break-all text-xs ${strong ? "text-white/80" : "text-soluk"}`}>{contact}</p>}
      </div>
      {empty && <p className="pt-4 text-sm text-soluk">Bölümleri doldurdukça CV’n burada şekillenecek.</p>}
      {section("ozet", !!cv.summary, <p>{line("ozet", cv.summary)}</p>)}
      {section("deneyim", cv.experience.length > 0, <div className={compact ? "space-y-2" : "space-y-3"}>{cv.experience.map((entry) => (
        <div key={entry.id} id={idPrefix + "cv-kayit-" + entry.id} tabIndex={-1} className="scroll-mt-6">
          <p className="font-semibold">{[entry.title, entry.company].filter(Boolean).join(" · ")}</p>
          {(entry.start || entry.end) && <p className="text-xs text-soluk">{month(entry.start) || "?"} – {entry.end ? month(entry.end) : "Devam ediyor"}</p>}
          {entry.bullets.length > 0 && <ul className="mt-1 list-disc space-y-1 pl-4">{entry.bullets.map((bullet, index) => <li key={index}>{line("deneyim", bullet, entry.id)}</li>)}</ul>}
        </div>
      ))}</div>)}
      {section("egitim", cv.education.length > 0, <div className="space-y-2">{cv.education.map((entry) => (
        <div key={entry.id} id={idPrefix + "cv-kayit-" + entry.id} tabIndex={-1} className="scroll-mt-6">
          <p className="font-semibold">{line("egitim", entry.department, entry.id)} · {entry.school}</p>
          <p className="text-xs text-soluk">{[entry.start ? `${entry.start} – ${entry.end ?? "Devam ediyor"}` : entry.end, entry.note].filter(Boolean).join(" · ")}</p>
        </div>
      ))}</div>)}
      {section("beceriler", cv.skills.length > 0, strong || compact ? (
        <p>{cv.skills.map((skill, index) => <span key={index}>{index > 0 && " · "}{line("beceriler", skill)}</span>)}</p>
      ) : (
        <ul className="list-inside list-disc">{cv.skills.map((skill, index) => <li key={index}>{line("beceriler", skill)}</li>)}</ul>
      ))}
      {section("sertifikalar", cv.certificates.length > 0, <ul className="space-y-2">{cv.certificates.map((entry) => (
        <li key={entry.id} id={idPrefix + "cv-kayit-" + entry.id} tabIndex={-1} className="scroll-mt-6">
          <p className="font-semibold">{line("sertifikalar", entry.name, entry.id)}</p>
          <p className="text-xs text-soluk">{[entry.issuer, entry.year].filter(Boolean).join(" · ")}</p>
        </li>
      ))}</ul>)}
    </Card>
  );
}
