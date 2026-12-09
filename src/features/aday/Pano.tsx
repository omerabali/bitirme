"use client";
// SAHİBİ: Kişi 2 (Kerem) · Aday panosu (S-41, A2-07, A2-08). Veri sunucudan gelir; eşleştirme sunucu işlemiyle.
import { Bookmark, BriefcaseBusiness, CheckCircle2, Circle, Clock3, FileText, Loader2, RefreshCw, Sparkles, UserRound } from "lucide-react";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { EmptyState, PageHeader, SectionCard, StatCard } from "@/components/kit";
import { FadeIn, ProgressBar, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button, ButtonLink, Notice } from "@/components/ui";
import { fmtDate, fmtDateTime, WORK_TYPE } from "@/lib/labels";
import { runMatching } from "@/lib/server/eslestirme";
import type { CandidateProfile, Job, MatchResult, TrackingRecord } from "@/lib/types";
import { JobCard } from "./JobCard";
import type { ActivityItem } from "./veri";

export type PanoProps = {
  profile: CandidateProfile;
  remaining: number;
  limit: number;
  periodEnd: string;
  results: { job: Job; match: MatchResult }[];
  ranAt?: string;
  stale: boolean;
  fresh: number;
  tracking: TrackingRecord[];
  steps: { key: string; label: string; done: boolean }[];
  cvLabel?: string;
  activity: ActivityItem[];
};

/** Panonun üstünde tek, belirgin "sıradaki adım" kartı */
function SiradakiAdim({ baslik, metin, eylem }: { baslik: string; metin: string; eylem: React.ReactNode }) {
  return (
    <div className="relative mb-6 flex flex-wrap items-center gap-x-6 gap-y-4 overflow-hidden rounded-xl bg-petrol px-5 py-5 text-white sm:px-6">
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-fosfor/20 blur-3xl" />
      <div className="relative min-w-0 flex-1 basis-72">
        <p className="font-display text-xl font-bold">{baslik}</p>
        <p className="mt-1 max-w-2xl text-sm text-white/80">{metin}</p>
      </div>
      <div className="relative">{eylem}</div>
    </div>
  );
}

export function Pano(p: PanoProps) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  // Aynı basışın yeniden denemesi aynı kimliği taşır → hak bir kez düşer
  const requestId = useRef<string | null>(null);

  const done = p.steps.filter((s) => s.done).length;
  const progress = Math.round((100 * done) / p.steps.length);
  const active = p.tracking.filter((t) => !t.archived);
  const saved = active.filter((t) => !t.applicationId).length;
  const applications = p.tracking.filter((t) => ["basvuruldu", "mulakat", "sonuclandi"].includes(t.status)).length;
  const trackingOf = (id: string) => p.tracking.find((t) => t.jobId === id);

  function run() {
    setError("");
    requestId.current ??= crypto.randomUUID();
    start(async () => {
      try {
        const r = await runMatching(requestId.current!);
        if (r.ok) requestId.current = null;
        else {
          setError(r.error);
          if (r.code === "KOTA_BITTI" || r.code === "GECERSIZ_GIRDI") requestId.current = null;
        }
      } catch {
        // Ağ hatası: aynı kimlikle yeniden denenebilir
        setError("Bağlantı kesildi. Tekrar dene; hakkın iki kez düşmez.");
      }
    });
  }

  const runButton = (label: string, variant: "birincil" | "ikincil" = "birincil") => (
    <Button variant={variant} onClick={run} disabled={pending || p.remaining <= 0} aria-busy={pending}>
      {pending ? <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden /> : variant === "ikincil" ? <RefreshCw size={16} aria-hidden /> : <Sparkles size={16} aria-hidden />}
      {pending ? "İlanlar sıralanıyor…" : label}
    </Button>
  );

  return (
    <FadeIn>
      <PageHeader title={`Merhaba, ${p.profile.fullName.split(" ")[0]}`} description="CV’ni, sana uyan ilanları ve başvurularını buradan takip et." />
      {!p.cvLabel ? (
        <SiradakiAdim
          baslik="Sıradaki adım: CV’ni oluştur"
          metin="Eşleştirme ilanların zorunlu şartlarını CV’ndeki satırlarla karşılaştırır. CV’n olmadan her şart “bilgi eksik” görünür."
          eylem={<ButtonLink href="/aday/cv/duzenle" className="!bg-fosfor !text-murekkep hover:!bg-white"><FileText size={16} aria-hidden /> CV’ni oluştur</ButtonLink>}
        />
      ) : !p.ranAt && p.remaining > 0 ? (
        <SiradakiAdim
          baslik="Sıradaki adım: ilk eşleştirmeni çalıştır"
          metin="Yayındaki ilanları tercihlerine göre süzüp CV’ne göre sıralarız; her ilanda hangi şartı karşıladığını görürsün. 1 hak kullanır."
          eylem={<Button onClick={run} disabled={pending} className="!bg-fosfor !text-murekkep hover:!bg-white">{pending ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Sparkles size={16} aria-hidden />} Eşleştirmeyi çalıştır</Button>}
        />
      ) : null}
      <Stagger className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StaggerItem><StatCard icon={UserRound} label="Profil tamamlama" value={progress} suffix="%" hint={`${done}/${p.steps.length} adım`} progress={progress} /></StaggerItem>
        <StaggerItem><StatCard icon={Bookmark} label="Takipteki ilan" value={saved} hint="Başvurusuz kayıtlar" /></StaggerItem>
        <StaggerItem><StatCard icon={BriefcaseBusiness} label="Başvuru" value={applications} hint="Başvuruldu, mülakat, sonuç" /></StaggerItem>
        <StaggerItem><StatCard icon={Sparkles} label="Kalan eşleştirme hakkı" value={p.remaining} hint={`${p.limit} haktan · ${fmtDate(p.periodEnd)} yenilenir`} progress={p.limit ? (100 * p.remaining) / p.limit : 0} /></StaggerItem>
      </Stagger>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <SectionCard
          title="Sana uyan ilanlar"
          action={p.ranAt && <span className="text-xs text-soluk">Son çalıştırma {fmtDateTime(p.ranAt)}</span>}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-soluk">
              {[p.profile.targetRole, p.profile.city, ...p.profile.workTypes.map((t) => WORK_TYPE[t]), p.profile.remoteOk ? "Uzaktan da olur" : ""].filter(Boolean).join(" · ")}
            </p>
            <ButtonLink href="/baslangic" variant="sade">Tercihleri değiştir</ButtonLink>
          </div>
          {error && <Notice tone="hata" className="mb-4">{error}</Notice>}
          {p.stale && p.ranAt && (
            <Notice tone="uyari" className="mb-4">
              <strong>Bu sonuç güncel değil.</strong> Tercihlerin veya CV’n son eşleştirmeden sonra değişti; yenilersen yeni bilgilerle sıralanır.
            </Notice>
          )}
          {p.fresh > 0 && (
            <Notice tone="bilgi" className="mb-4">
              <strong>{p.fresh} yeni ilan tercihlerine uyuyor.</strong> Listeye eklemek için eşleştirmeyi yenile.
            </Notice>
          )}
          {p.ranAt && (
            <div className="mb-4 flex flex-wrap items-center gap-3">
              {runButton("Eşleştirmeyi yenile · 1 hak", "ikincil")}
              {p.remaining <= 0 && <span className="text-sm text-soluk">Bu ay hakkın bitti; {fmtDate(p.periodEnd)} tarihinde yenilenecek. <Link href="/plan" className="font-semibold text-petrol underline-offset-4 hover:underline">Pro ile ayda 15 hak</Link></span>}
            </div>
          )}
          {!p.ranAt ? (
            <EmptyState
              icon={Sparkles}
              title="İlk eşleştirmeni çalıştır"
              text="Yayındaki ilanları tercihlerine göre süzüp CV’ne göre sıralarız; her ilanda neden uyduğunu görürsün. Bu işlem 1 hak kullanır."
              action={p.remaining > 0 ? runButton("Eşleştirmeyi çalıştır") : <ButtonLink href="/plan">Planı incele</ButtonLink>}
            />
          ) : p.results.length ? (
            <Stagger key={p.ranAt} className="grid gap-3" role="list">
              {p.results.map(({ job, match }) => (
                <StaggerItem key={job.id} role="listitem">
                  <JobCard job={job} match={match} tracking={trackingOf(job.id)} details />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <EmptyState icon={BriefcaseBusiness} title="Tercihlerine uyan açık ilan yok" text="Şehir veya çalışma türü tercihini genişlet ya da uzaktan ilanları aç." action={<ButtonLink href="/baslangic">Tercihleri değiştir</ButtonLink>} />
          )}
        </SectionCard>

        <aside className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <SectionCard title="CV durumu" action={p.cvLabel && <Badge tone="petrol">{p.cvLabel}</Badge>}>
            <div className="mb-3"><ProgressBar value={progress} tone={progress >= 80 ? "uyum" : "petrol"} /></div>
            <ul className="space-y-2 text-sm">
              {p.steps.map((s) => (
                <li key={s.key} className="flex items-center gap-2">
                  {s.done ? <CheckCircle2 size={16} className="shrink-0 text-uyum" aria-hidden /> : <Circle size={16} className="shrink-0 text-cizgi" aria-hidden />}
                  <span className={s.done ? "" : "text-soluk"}>{s.label}</span>
                  <span className="sr-only">{s.done ? "tamamlandı" : "eksik"}</span>
                  {s.key === "analiz" && <Badge>Yakında</Badge>}
                </li>
              ))}
            </ul>
            <ButtonLink href={p.cvLabel ? "/aday/cv" : "/aday/cv/duzenle"} variant={p.cvLabel ? "sade" : "birincil"} className="mt-4">
              <FileText size={16} aria-hidden /> {p.cvLabel ? "CV Stüdyosu’nu aç" : "CV’ni oluştur"}
            </ButtonLink>
          </SectionCard>

          <SectionCard title="Son etkinlikler">
            {p.activity.length ? (
              <Stagger className="grid gap-4 border-l border-cizgi pl-4" role="list">
                {p.activity.map((e) => (
                  <StaggerItem key={e.id} role="listitem" className="relative">
                    <Clock3 size={16} aria-hidden className="absolute -left-6 top-0.5 bg-yuzey text-petrol" />
                    <time dateTime={e.date} className="text-xs text-soluk">{fmtDateTime(e.date)}</time>
                    <p className="text-sm font-semibold">{e.href ? <Link href={e.href} className="hover:text-petrol hover:underline underline-offset-4">{e.title}</Link> : e.title}</p>
                    <p className="break-words text-sm text-soluk">{e.description}</p>
                  </StaggerItem>
                ))}
              </Stagger>
            ) : (
              <p className="text-sm text-soluk">Henüz etkinlik yok. CV’ni kaydettiğinde, ilan kaydettiğinde veya başvurduğunda burada görünür.</p>
            )}
          </SectionCard>
        </aside>
      </div>
    </FadeIn>
  );
}
