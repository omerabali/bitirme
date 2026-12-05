"use client";

import { ArrowLeft, Calendar, Check, FileCheck2, HelpCircle, Save, Users } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Avatar, EmptyState, PageHeader, SectionCard } from "@/components/kit";
import { FadeIn } from "@/components/motion";
import { Badge, Button, ButtonLink, Field, inputCls } from "@/components/ui";
import { ApplicantCvPreview } from "@/features/isveren/ApplicantCvPreview";
import { useEmployerState } from "@/features/isveren/EmployerStateContext";
import { fmtDate } from "@/lib/labels";
import { STAGE_LABELS, type ApplicationStage } from "@/mocks/isveren";

const STAGES: ApplicationStage[] = ["yeni", "incelemede", "mulakat", "sonuclandi"];

export default function BasvuruDetayClient() {
  const { id } = useParams<{ id: string }>();
  const {
    applicants,
    updateApplicantStage,
    updateApplicantNote,
    updateApplicantInterview,
  } = useEmployerState();

  const applicant = applicants.find((a) => a.id === id);

  const [noteDraft, setNoteDraft] = useState(applicant?.note ?? "");
  const [interviewDraft, setInterviewDraft] = useState(applicant?.interviewAt ?? "");
  const [savedBanner, setSavedBanner] = useState(false);

  if (!applicant) {
    return (
      <FadeIn>
        <EmptyState
          icon={Users}
          title="Başvuru bulunamadı"
          text="Aradığınız aday kaydı mevcut değil."
          action={<ButtonLink href="/isveren/basvurular">Başvurulara dön</ButtonLink>}
        />
      </FadeIn>
    );
  }

  const handleSaveDetails = () => {
    updateApplicantNote(applicant.id, noteDraft);
    updateApplicantInterview(applicant.id, interviewDraft);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <FadeIn className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <ButtonLink href="/isveren/basvurular" variant="sade">
          <ArrowLeft size={16} aria-hidden />
          Başvurulara dön
        </ButtonLink>
      </div>

      <PageHeader
        eyebrow={`Başvurulan ilan: ${applicant.jobTitle}`}
        title={applicant.fullName}
        description={`${applicant.school} · ${applicant.department} · Başvuru tarihi ${fmtDate(applicant.appliedAt)}`}
      />

      <div className="flex items-center gap-2.5 rounded-xl border border-petrol-cizgi bg-petrol-acik px-4 py-3 text-sm text-petrol">
        <FileCheck2 size={18} className="shrink-0" aria-hidden />
        <span>
          <strong>Gizlilik kuralı:</strong> İşveren yalnızca adayın bu ilana gönderdiği CV sürümünü görür;
          adayın diğer taslak ve sürümleri paylaşılmaz.
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sol: A4 kâğıdı görünümünde CV sürümü */}
        <div className="lg:col-span-7">
          <ApplicantCvPreview applicant={applicant} />
        </div>

        {/* Sağ: Durum değiştirme, not, mülakat tarihi */}
        <div className="space-y-5 lg:col-span-5">
          <SectionCard title="Aşama yönetimi">
            <div className="flex items-center gap-3 pb-4">
              <Avatar name={applicant.fullName} size={40} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-murekkep">{applicant.fullName}</p>
                <p className="text-xs text-soluk">Mevcut aşama: {STAGE_LABELS[applicant.stage]}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Başvuru aşaması seçimi">
              {STAGES.map((st) => {
                const active = applicant.stage === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateApplicantStage(applicant.id, st)}
                    className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? "border-petrol bg-petrol text-white"
                        : "border-cizgi bg-kagit text-murekkep hover:border-petrol"
                    }`}
                  >
                    {STAGE_LABELS[st]}
                  </button>
                );
              })}
            </div>
          </SectionCard>

          <SectionCard title="Zorunlu şart kontrolü">
            <p className="mb-3 text-sm text-soluk">{applicant.matchReason}</p>
            <ul className="space-y-2">
              {applicant.requirements.map((req) => (
                <li key={req.text} className="flex items-start gap-2 text-sm">
                  <Badge tone={req.met ? "uyum" : "eksik"}>
                    {req.met ? <Check size={12} aria-hidden /> : <HelpCircle size={12} aria-hidden />}
                  </Badge>
                  <span className="text-murekkep">{req.text}</span>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard title="Değerlendirme notu ve mülakat">
            <div className="space-y-4">
              <Field label="Mülakat tarihi ve saati" hint="İsteğe bağlı">
                <div className="relative">
                  <input
                    type="datetime-local"
                    className={inputCls}
                    value={interviewDraft}
                    onChange={(e) => setInterviewDraft(e.target.value)}
                  />
                </div>
              </Field>

              <Field label="İşveren notu" hint="Yalnızca bu oturumda ekibiniz için saklanır.">
                <textarea
                  className={inputCls}
                  rows={4}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Aday hakkında kısa değerlendirme notu..."
                />
              </Field>

              <div className="flex items-center justify-between gap-2">
                <Button type="button" onClick={handleSaveDetails}>
                  <Save size={15} aria-hidden />
                  Not ve tarihi kaydet
                </Button>
                {savedBanner && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-uyum">
                    <Calendar size={14} aria-hidden />
                    Kaydedildi
                  </span>
                )}
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </FadeIn>
  );
}
