"use client";
// SAHİBİ: Kişi 3 (Murat) · Aday detayı (S-33, S-34; I2-05): gönderilen sürüm, şart kontrolü, aşama, sonuç, mülakat, not.
import { ArrowLeft, Calendar, FileCheck2, Loader2, Lock, Save } from "lucide-react";
import { useState, useTransition } from "react";
import { Avatar, PageHeader, SartListesi, SectionCard } from "@/components/kit";
import { FadeIn, Isaret } from "@/components/motion";
import { Badge, Button, ButtonLink, Field, Notice, inputCls } from "@/components/ui";
import { fmtDate, fmtDateTime, RESULT, STAGE, WORK_MODE, WORK_TYPE } from "@/lib/labels";
import { checkRequirements } from "@/lib/match";
import type { Application, ApplicationResult, ApplicationStage } from "@/lib/types";
import { ApplicantCvPreview } from "./ApplicantCvPreview";
import { saveNote, updateApplication } from "./sunucu";

const STAGES: Exclude<ApplicationStage, "geri-cekildi">[] = ["yeni", "incelemede", "mulakat", "sonuclandi"];

/** ISO → datetime-local değeri (İstanbul saati) */
function toLocalInput(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function BasvuruDetay({ application: app, note }: { application: Application; note: string }) {
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");
  const [noteDraft, setNoteDraft] = useState(note);
  const [interview, setInterview] = useState(toLocalInput(app.interviewAt));
  const withdrawn = app.stage === "geri-cekildi";
  const reqs = app.cv ? checkRequirements(app.job.requirements, app.cv) : [];
  const edu = app.cv?.education[0];

  function run(key: string, fn: () => Promise<{ ok: boolean; error?: string }>, ok?: string) {
    setError("");
    setSavedMsg("");
    setBusy(key);
    start(async () => {
      const r = await fn();
      setBusy(null);
      if (!r.ok) setError(r.error ?? "İşlem tamamlanamadı, tekrar dene.");
      else if (ok) setSavedMsg(ok);
    });
  }

  const setStage = (stage: (typeof STAGES)[number]) => run("stage-" + stage, () => updateApplication(app.id, { stage }), `Aşama “${STAGE[stage]}” yapıldı; adayın takibine yansıdı.`);
  const setResult = (result: ApplicationResult) => run("result-" + result, () => updateApplication(app.id, { stage: "sonuclandi", result }), "Sonuç kaydedildi.");

  return (
    <FadeIn className="space-y-6">
      <ButtonLink href={`/isveren/basvurular?ilan=${app.jobId}`} variant="sade">
        <ArrowLeft size={16} aria-hidden />
        Başvurulara dön
      </ButtonLink>

      <PageHeader
        meta={<>Başvurulan ilan: <strong className="font-semibold text-murekkep">{app.job.title}</strong></>}
        title={app.candidateName}
        description={[edu ? `${edu.school} · ${edu.department}` : null, `Başvuru ${fmtDate(app.createdAt)}`].filter(Boolean).join(" · ")}
        actions={<Badge tone={withdrawn ? "eksik" : "kursun"}>{STAGE[app.stage]}{app.result ? ` · ${RESULT[app.result]}` : ""}</Badge>}
      />

      <div className="flex items-center gap-2.5 rounded-[10px] border border-form-cizgi bg-form-acik px-4 py-3 text-sm text-murekkep">
        <FileCheck2 size={18} className="shrink-0 text-form-murekkep" aria-hidden />
        <span>
          <strong>Gizlilik:</strong> Yalnızca adayın bu ilana gönderdiği CV sürümünü görürsün; diğer sürümleri, analizleri ve takip listesi paylaşılmaz. Notun adaya hiçbir zaman gösterilmez.
        </span>
      </div>
      {error && <Notice tone="hata">{error}</Notice>}
      {savedMsg && <Notice tone="basari">{savedMsg}</Notice>}
      {withdrawn && <Notice tone="uyari">Aday bu başvuruyu geri çekti; aşama değiştirilemez.</Notice>}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <ApplicantCvPreview application={app} />
          {app.coverLetter && (
            <SectionCard title="Ön yazı">
              <p className="whitespace-pre-line break-words text-sm leading-relaxed">{app.coverLetter}</p>
            </SectionCard>
          )}
        </div>

        <div className="space-y-5 lg:col-span-5">
          <SectionCard title="Aşama yönetimi">
            <div className="flex items-center gap-3 pb-4">
              <Avatar name={app.candidateName} size={40} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-murekkep">{app.candidateName}</p>
                <p className="text-xs text-soluk">Mevcut aşama: {STAGE[app.stage]}</p>
              </div>
            </div>
            <div className="grid gap-1.5" role="group" aria-label="Başvuru aşaması seçimi">
              {STAGES.map((st, i) => {
                const active = app.stage === st;
                const passed = STAGES.indexOf(app.stage as (typeof STAGES)[number]) >= i && !withdrawn;
                return (
                  <button
                    key={st}
                    type="button"
                    disabled={pending || withdrawn}
                    aria-pressed={active}
                    onClick={() => !active && setStage(st)}
                    className={`flex items-center gap-3 rounded-md border px-3 py-2 text-left text-sm font-semibold transition-colors disabled:cursor-not-allowed ${
                      active ? "border-murekkep bg-yuzey" : "border-transparent hover:border-kursun-cizgi hover:bg-kagit disabled:opacity-60"
                    }`}
                  >
                    <span className="relative grid h-[22px] w-[22px] place-items-center">
                      <Isaret dolu={passed} size={22} soluk={withdrawn} />
                      <span aria-hidden className={`absolute text-[10px] font-bold ${passed ? "text-white" : "text-form-murekkep"}`}>{String.fromCharCode(65 + i)}</span>
                    </span>
                    {STAGE[st]}
                    {active && <span aria-hidden className="ml-auto text-xs font-medium text-soluk">şu an</span>}
                    {busy === "stage-" + st && <Loader2 size={14} className="ml-auto animate-spin" aria-hidden />}
                  </button>
                );
              })}
            </div>
            {app.stage === "sonuclandi" && (
              <div className="mt-4 border-t border-cizgi pt-4">
                <p className="mb-2 text-sm font-semibold">Sonuç</p>
                <div className="grid grid-cols-2 gap-2">
                  {(["olumlu", "olumsuz"] as const).map((r) => (
                    <button key={r} type="button" disabled={pending} aria-pressed={app.result === r} onClick={() => setResult(r)}
                      className={`rounded-md border px-3 py-2 text-sm font-semibold transition-colors ${app.result === r ? (r === "olumlu" ? "border-uyum bg-uyum text-white" : "border-eksik bg-eksik text-white") : "border-cizgi bg-kagit hover:border-kursun"}`}>
                      {RESULT[r]}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-soluk">Aday sonucu nazik bir dille görür; notun gösterilmez.</p>
              </div>
            )}
            <p className="mt-3 text-xs text-soluk">“Mülakat” ve “Sonuçlandı” adayın Başvurularım listesine otomatik yansır.</p>
          </SectionCard>

          <SectionCard title="Zorunlu şart kontrolü">
            <p className="mb-3 text-xs text-soluk">Başvuru anındaki ilana göre ({fmtDateTime(app.job.capturedAt || app.createdAt)}). Kelime eşleşmesine dayanır; kesin karar değildir.</p>
            {reqs.length ? (
              <SartListesi requirements={reqs} />
            ) : (
              <p className="text-sm text-soluk">İlanda zorunlu şart yok.</p>
            )}
            {app.reasons.length > 0 && (
              <div className="mt-4 border-t border-cizgi pt-3">
                <p className="text-sm font-semibold">Adayın eşleştirme gerekçesi</p>
                <ul className="mt-1 list-inside list-disc space-y-1 text-sm text-soluk">{app.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
              </div>
            )}
          </SectionCard>

          <SectionCard title="Mülakat ve not">
            <div className="space-y-4">
              <form
                className="space-y-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  run("interview", () => updateApplication(app.id, { interviewAt: interview || null }), interview ? "Mülakat zamanı kaydedildi; adayın takibine yazıldı." : "Mülakat zamanı kaldırıldı.");
                }}
              >
                <Field label="Mülakat tarihi ve saati" hint="İsteğe bağlı · adayın takibine de yazılır">
                  <input type="datetime-local" className={inputCls} value={interview} disabled={withdrawn} onChange={(e) => setInterview(e.target.value)} />
                </Field>
                <Button type="submit" variant="ikincil" disabled={pending || withdrawn || interview === toLocalInput(app.interviewAt)}>
                  {busy === "interview" ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Calendar size={15} aria-hidden />}
                  Tarihi kaydet
                </Button>
              </form>
              <form
                className="space-y-2 border-t border-cizgi pt-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  run("note", () => saveNote(app.id, noteDraft), "Not kaydedildi.");
                }}
              >
                <Field label="İşveren notu" hint={`Yalnızca sen görürsün · ${noteDraft.length}/2000`}>
                  <textarea className={inputCls} rows={4} maxLength={2000} value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Aday hakkında kısa değerlendirme notu" />
                </Field>
                <div className="flex items-center gap-2">
                  <Button type="submit" disabled={pending || noteDraft === note}>
                    {busy === "note" ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Save size={15} aria-hidden />}
                    Notu kaydet
                  </Button>
                  <span className="inline-flex items-center gap-1 text-xs text-soluk"><Lock size={12} aria-hidden /> Adaya gösterilmez</span>
                </div>
              </form>
            </div>
          </SectionCard>

          <SectionCard title="Başvuru anındaki ilan">
            <p className="text-sm text-soluk">{[app.job.companyName, app.job.city, WORK_TYPE[app.job.workType], WORK_MODE[app.job.workMode]].join(" · ")}</p>
            <p className="mt-3 text-sm font-semibold">Görevler</p>
            <ul className="mt-1 list-inside list-disc space-y-1 text-sm">{app.job.tasks.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </SectionCard>
        </div>
      </div>
    </FadeIn>
  );
}
