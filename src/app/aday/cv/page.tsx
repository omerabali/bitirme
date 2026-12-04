"use client";

import { Upload } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { PageHeader, SectionCard, Skeleton } from "@/components/kit";
import { EASE, FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button } from "@/components/ui";
import { SAMPLE_ANALYSIS, SAMPLE_CV } from "@/data/seed";
import { applyCvSuggestion, cvVersionLabel, getCvDrafts } from "@/features/aday/candidateCv";
import { CvAnalysisPanel } from "@/features/aday/CvAnalysisPanel";
import { CvPreview, findingTarget, type CvHighlight } from "@/features/aday/CvPreview";
import { cvSections, interactiveInput, textLink } from "@/features/aday/presentation";
import { update, useDemo } from "@/lib/store";
import type { CvFinding, CvSectionKey } from "@/lib/types";

export default function CvStudyo() {
  const { state } = useDemo();
  const drafts = getCvDrafts(state);
  const [draftId, setDraftId] = useState("");
  const [highlight, setHighlight] = useState<CvHighlight | null>(null);
  const [filename, setFilename] = useState("");
  const [error, setError] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisRevision, setAnalysisRevision] = useState(0);
  const picker = useRef<HTMLInputElement>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduce = useReducedMotion();
  const draft = drafts[draftId];

  useEffect(() => () => {
    if (timeout.current !== null) clearTimeout(timeout.current);
  }, []);

  function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || analyzing) return;
    if (!/\.(pdf|docx?)$/i.test(file.name)) {
      setError("Örnek analiz için PDF, DOC veya DOCX dosyası seç.");
      return;
    }
    setError("");
    setFilename(file.name);
    setAnalyzing(true);
    timeout.current = setTimeout(() => {
      update((current) => ({
        ...current,
        cv: { ...structuredClone(SAMPLE_CV), version: current.cv.version + 1 },
        analysis: structuredClone(SAMPLE_ANALYSIS),
      }));
      setDraftId("");
      setHighlight(null);
      setAnalysisRevision((revision) => revision + 1);
      setAnalyzing(false);
      timeout.current = null;
    }, 2400);
  }

  function goTo(id: string) {
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: "nearest" });
  }

  function showFinding(finding: CvFinding) {
    if (draft) setDraftId("");
    setHighlight({ section: finding.section, recordId: finding.recordId, quote: finding.quote });
    requestAnimationFrame(() => goTo(findingTarget(finding)));
  }

  function accept(finding: CvFinding, before: string, text: string) {
    let accepted = false;
    update((current) => {
      const next = applyCvSuggestion(current, finding, before, text);
      accepted = next !== current || (text === before && current.cv === state.cv);
      return next;
    });
    if (accepted) showFinding({ ...finding, quote: text });
    return accepted;
  }

  return (
    <FadeIn className="max-sm:[&>div:first-child>div:first-child]:basis-full">
      <PageHeader title="CV Stüdyosu" description="CV’ni incele, analiz bulgularını gör ve örnek önerileri değerlendir."
        actions={<Button disabled={analyzing} onClick={() => picker.current?.click()}><Upload size={16} aria-hidden /> CV yükle</Button>} />
      <input ref={picker} type="file" accept=".pdf,.doc,.docx" hidden onChange={upload} />
      {error && <p role="alert" className="mb-4 rounded-lg border border-eksik p-3 text-sm text-eksik">{error}</p>}
      <AnimatePresence initial={false} mode="wait">
        <motion.div key={analyzing ? "analysis" : "studio"} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}>
          {analyzing ? (
            <div role="status" className="space-y-4 rounded-xl border border-cizgi bg-yuzey p-5">
              <p className="font-semibold">CV analiz ediliyor</p>
              <p className="break-words text-sm text-soluk">{filename} · Örnek analiz</p>
              <Skeleton className="h-8 w-1/2 motion-reduce:animate-none" />
              <Skeleton className="h-40 motion-reduce:animate-none" />
            </div>
          ) : (
            <>
              {analysisRevision > 0 && <p role="status" className="mb-4 text-sm font-semibold text-uyum">Örnek CV ve analiz hazır.</p>}
              <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(250px,.8fr)] xl:grid-cols-[160px_minmax(0,1fr)_minmax(270px,.75fr)]">
                <nav aria-label="CV bölümleri" className="md:col-span-2 xl:sticky xl:top-4 xl:col-span-1">
                  <SectionCard title="CV bölümleri">
                    <Stagger className="flex flex-wrap gap-x-3 gap-y-2 xl:grid">
                      {(Object.keys(cvSections) as CvSectionKey[]).map((key) => (
                        <StaggerItem key={key}><a href={"#cv-" + key} className={textLink + " inline-block py-1 text-sm"}
                          onClick={(event) => { event.preventDefault(); setHighlight(null); goTo("cv-" + key); }}>{cvSections[key]}</a></StaggerItem>
                      ))}
                    </Stagger>
                  </SectionCard>
                </nav>
                <div className="min-w-0 space-y-3">
                  {Object.keys(drafts).length > 0 && (
                    <label className="grid gap-1 text-sm font-semibold">CV sürümü
                      <select value={draftId} className={"min-w-0 rounded-lg border border-cizgi bg-yuzey p-2 " + interactiveInput}
                        onChange={(event) => { setDraftId(event.target.value); setHighlight(null); }}>
                        <option value="">Ana CV</option>
                        {Object.entries(drafts).map(([id, cv]) => cv && <option key={id} value={id}>{cvVersionLabel(cv)}</option>)}
                      </select>
                    </label>
                  )}
                  {draft && <Badge tone="petrol">İlana özel taslak</Badge>}
                  <CvPreview cv={draft ?? state.cv} highlight={highlight} />
                </div>
                <CvAnalysisPanel key={analysisRevision} cv={state.cv} analysis={state.analysis} onHighlight={showFinding} onAccept={accept} onUpload={() => picker.current?.click()} />
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </FadeIn>
  );
}
