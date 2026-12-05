"use client";

import { Bookmark, BriefcaseBusiness, Clock3, Sparkles, UserRound } from "lucide-react";
import { useState } from "react";
import { EmptyState, PageHeader, SectionCard, StatCard } from "@/components/kit";
import { FadeIn, ScoreRing, Stagger, StaggerItem } from "@/components/motion";
import { Button, ButtonLink } from "@/components/ui";
import { JobCard } from "@/features/aday/JobCard";
import { exampleName } from "@/features/aday/presentation";
import { newId, newJobsSinceMatch, QuotaError, remainingRuns, runMatching } from "@/lib/actions";
import { fmtDate, WORK_TYPE } from "@/lib/labels";
import { update, useDemo } from "@/lib/store";
import { ornekEtkinlikler, profilAdimlari } from "@/mocks/aday";

const priority = { yuksek: 0, orta: 1, dusuk: 2 };

export default function AdayPanosu() {
  const { state } = useDemo();
  const [error, setError] = useState("");
  const profile = state.profile;
  if (!profile) return null;

  const remaining = remainingRuns(state);
  const fresh = newJobsSinceMatch(state);
  const findings = [...state.analysis.findings].sort((a, b) => priority[a.priority] - priority[b.priority]).slice(0, 2);
  const profileProgress = Math.round(100 * profilAdimlari.filter((step) => step.complete(profile)).length / profilAdimlari.length);
  const results = (state.lastMatch?.results ?? []).flatMap((match) => {
    const job = state.jobs.find((entry) => entry.id === match.jobId);
    return job ? [{ job, match }] : [];
  });
  const applications = state.tracking.filter(({ status, cvVersionLabel }) => cvVersionLabel || ["basvuruldu", "mulakat", "sonuclandi"].includes(status)).length;

  function run() {
    setError("");
    try {
      update((current) => runMatching(current, newId("req")));
    } catch (cause) {
      setError(cause instanceof QuotaError ? cause.message : "Eşleştirme tamamlanamadı. Tekrar dene.");
    }
  }

  return (
    <FadeIn>
      <PageHeader title={"Merhaba, " + exampleName(profile.fullName)} description="CV’ni, sana uyan ilanları ve başvurularını buradan takip et." />
      <Stagger className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem><StatCard icon={UserRound} label="Profil tamamlama" value={profileProgress} suffix="%" /></StaggerItem>
        <StaggerItem><StatCard icon={Bookmark} label="Kaydedilen ilan" value={state.tracking.filter((record) => record.status === "kaydedildi" && !record.cvVersionLabel).length} /></StaggerItem>
        <StaggerItem><StatCard icon={BriefcaseBusiness} label="Başvuru sayısı" value={applications} /></StaggerItem>
        <StaggerItem><StatCard icon={Sparkles} label="Kalan eşleştirme hakkı" value={remaining} /></StaggerItem>
      </Stagger>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <SectionCard title="Sana uyan ilanlar">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-soluk">{[profile.targetRole, profile.city, ...profile.workTypes.map((type) => WORK_TYPE[type])].filter(Boolean).join(" · ")}</p>
            <ButtonLink href="/baslangic" variant="sade">Tercihleri değiştir</ButtonLink>
          </div>
          {error && <p role="alert" className="mb-4 rounded-lg border border-eksik p-3 text-sm text-eksik">{error}</p>}
          {fresh > 0 && <p role="status" className="mb-4 rounded-lg border border-eksik/40 bg-kagit p-3 text-sm"><strong>{fresh} yeni ilan tercihlerine uyuyor.</strong> Listeye eklemek için eşleştirmeyi yenile.</p>}
          {state.lastMatch && (
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <Button variant="ikincil" onClick={run} disabled={!remaining}>Eşleştirmeyi yenile · 1 hak</Button>
              {!remaining && <ButtonLink href="/aday/ayarlar" variant="sade">Plan ve kullanımı incele</ButtonLink>}
            </div>
          )}
          {!state.lastMatch ? (
            <EmptyState icon={Sparkles} title="İlk eşleştirmeni çalıştır" text="CV’ne ve tercihlerine göre ilanları sıralayalım. Bu işlem 1 hak kullanır."
              action={remaining ? <Button onClick={run}>Eşleştirmeyi çalıştır</Button> : <ButtonLink href="/aday/ayarlar">Plan ve kullanımı incele</ButtonLink>} />
          ) : results.length ? (
            <Stagger key={state.lastMatch.requestId} className="grid gap-3" role="list">
              {results.map(({ job, match }) => <StaggerItem key={job.id} role="listitem"><JobCard job={job} match={match} tracking={state.tracking.find((entry) => entry.jobId === job.id)} details /></StaggerItem>)}
            </Stagger>
          ) : (
            <EmptyState icon={BriefcaseBusiness} title="Tercihlerine uyan açık ilan yok" text="Şehir veya çalışma türü tercihlerini genişlet." action={<ButtonLink href="/baslangic">Tercihleri değiştir</ButtonLink>} />
          )}
        </SectionCard>
        <aside className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <SectionCard title="CV puanı">
            <ScoreRing value={state.analysis.overall} label="/ 100" />
            <ul className="mt-3 space-y-2 text-sm">{findings.map((finding) => <li key={finding.id} className="border-l-2 border-eksik pl-2">{finding.title}</li>)}</ul>
            <ButtonLink href="/aday/cv" variant="sade" className="mt-2">CV Stüdyosu’nu aç</ButtonLink>
          </SectionCard>
          <SectionCard title="Son etkinlikler">
            <Stagger className="grid gap-4 border-l border-cizgi pl-4" role="list">
              {ornekEtkinlikler.map((event) => (
                <StaggerItem key={event.id} role="listitem" className="relative">
                  <Clock3 size={16} aria-hidden className="absolute -left-6 top-0.5 bg-yuzey text-petrol" />
                  <time dateTime={event.date} className="text-xs text-soluk">{fmtDate(event.date)}</time>
                  <p className="text-sm font-semibold">{event.title}</p>
                  <p className="text-sm text-soluk">{event.description}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </SectionCard>
        </aside>
      </div>
    </FadeIn>
  );
}
