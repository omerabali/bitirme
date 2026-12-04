"use client";
// SAHİBİ: Geliştirici A · Aday panosu: CV, ilan önerileri, kaydedilenler ve takip.
// Kural: listeye bakmak hak harcamaz; yalnızca "Eşleştirmeyi çalıştır" 1 hak düşer.
import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/shell";
import { Badge, Button, ButtonLink, Card, Mono } from "@/components/ui";
import { useCandidateGuard } from "@/components/useCandidateGuard";
import { QuotaError, newId, newJobsSinceMatch, planOf, remainingRuns, removeTracking, runMatching, saveJob, setTrackStatus } from "@/lib/actions";
import { TRACK_STATUS, WORK_MODE, WORK_TYPE, fmtDate } from "@/lib/labels";
import { update } from "@/lib/store";
import type { DemoState, TrackStatus } from "@/lib/types";

function PlanCard({ s }: { s: DemoState }) {
  const plan = planOf(s);
  const left = remainingRuns(s);
  return (
    <Card>
      <div className="flex items-center justify-between">
        <Mono>Plan</Mono>
        <Badge tone={plan.id === "pro" ? "petrol" : "notr"}>{plan.name}</Badge>
      </div>
      <p className="mt-3 font-display text-3xl font-bold">
        {left}
        <span className="text-lg text-soluk"> / {plan.monthlyMatchRuns}</span>
      </p>
      <p className="text-sm text-soluk">eşleştirme hakkı kaldı</p>
      <p className="mt-3 text-xs text-soluk">Yenilenme: {fmtDate(s.usage!.periodEnd)}</p>
    </Card>
  );
}

function CvCard({ s }: { s: DemoState }) {
  const a = s.analysis;
  const top = a.findings.filter((f) => f.priority !== "dusuk").slice(0, 2);
  return (
    <Card>
      <div className="flex items-center justify-between">
        <Mono>CV</Mono>
        <Badge tone="notr">Örnek CV</Badge>
      </div>
      <p className="mt-3 font-display text-lg font-bold">
        {s.cv.label} · sürüm {s.cv.version}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Badge tone="petrol">Genel puan {a.overall}</Badge>
        <Badge tone={a.atsReadable ? "uyum" : "eksik"}>{a.atsReadable ? "ATS okunabilir" : "ATS okuyamıyor"}</Badge>
      </div>
      <ul className="mt-3 space-y-2 text-sm">
        {top.map((f) => (
          <li key={f.id} className="border-l-2 border-eksik pl-2.5">
            {f.title}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-soluk">CV yükleme ve analiz 2.–3. ayda bağlanacak.</p>
    </Card>
  );
}

function Recommendations({ s }: { s: DemoState }) {
  const [error, setError] = useState<string | null>(null);
  const fresh = newJobsSinceMatch(s);
  const left = remainingRuns(s);
  const run = () => {
    setError(null);
    try {
      update((x) => runMatching(x, newId("req")));
    } catch (e) {
      setError(e instanceof QuotaError ? "Bu dönemdeki eşleştirme hakkın bitti. Mevcut listeyi görmeye devam edebilirsin." : String(e));
    }
  };
  const saved = new Set(s.tracking.map((t) => t.jobId));
  const p = s.profile!;

  return (
    <section>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Sana uyan ilanlar</h2>
          <p className="text-sm text-soluk">
            {p.targetRole} · {p.city} · {p.workTypes.map((t) => WORK_TYPE[t]).join(", ")}{" "}
            <Link href="/baslangic" className="font-semibold text-petrol hover:underline">
              Değiştir
            </Link>
          </p>
        </div>
        {s.lastMatch && (
          <Button variant="ikincil" className="ml-auto" onClick={run} disabled={left === 0}>
            Eşleştirmeyi yenile · 1 hak
          </Button>
        )}
      </div>

      {error && <p className="mt-3 rounded-lg border border-eksik/40 bg-[#f8ebe3] px-3 py-2 text-sm text-eksik">{error}</p>}

      {fresh > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-fosfor/70 px-4 py-3 text-sm">
          <strong>{fresh} yeni ilan tercihlerine uyuyor.</strong>
          <span>Listeye eklemek için eşleştirmeyi yenile.</span>
        </div>
      )}

      {!s.lastMatch ? (
        <Card className="mt-4 text-center">
          <p className="font-display text-lg font-bold">Henüz eşleştirme çalıştırmadın.</p>
          <p className="mt-1 text-sm text-soluk">Tercihlerine ve CV’ne göre ilanları sıralayalım. Bu işlem 1 hak kullanır.</p>
          <Button className="mt-4" onClick={run} disabled={left === 0}>
            Eşleştirmeyi çalıştır
          </Button>
        </Card>
      ) : s.lastMatch.results.length === 0 ? (
        <Card className="mt-4">
          <p className="font-semibold">Tercihlerine uyan açık ilan yok.</p>
          <p className="mt-1 text-sm text-soluk">Şehir veya çalışma türünü genişletmeyi dene.</p>
        </Card>
      ) : (
        <ol className="mt-4 space-y-3">
          {s.lastMatch.results.map((r) => {
            const j = s.jobs.find((x) => x.id === r.jobId);
            if (!j) return null;
            return (
              <li key={r.jobId}>
                <Card className={j.status !== "yayinda" ? "opacity-60" : ""}>
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <Link href={`/aday/ilan/${j.id}`} className="font-display text-lg font-bold hover:underline">
                        {j.title}
                      </Link>
                      <p className="text-sm text-soluk">
                        {j.companyName} · {j.city} · {WORK_TYPE[j.workType]} · {WORK_MODE[j.workMode]}
                      </p>
                    </div>
                    {j.status !== "yayinda" && <Badge tone="eksik">İlan kapandı</Badge>}
                    <Button
                      variant={saved.has(j.id) ? "ikincil" : "birincil"}
                      onClick={() => update((x) => (saved.has(j.id) ? removeTracking(x, j.id) : saveJob(x, j.id)))}
                    >
                      {saved.has(j.id) ? "Kaydedildi ✓" : "Kaydet"}
                    </Button>
                  </div>
                  <ul className="mt-3 space-y-1 text-sm">
                    {r.reasons.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {r.requirements.map((q) => (
                      <Badge key={q.text} tone={q.state === "cv-de-var" ? "uyum" : "eksik"}>
                        {q.state === "cv-de-var" ? "✓" : "?"} {q.text}
                      </Badge>
                    ))}
                  </div>
                </Card>
              </li>
            );
          })}
        </ol>
      )}
      {s.lastMatch && (
        <p className="mt-3 text-xs text-soluk">
          Sıralama, ilanın görev ve şartlarının CV’ndeki ifadelerle örtüşmesine bakar; işe alınma olasılığı değildir.
        </p>
      )}
    </section>
  );
}

function Tracking({ s }: { s: DemoState }) {
  return (
    <section>
      <h2 className="font-display text-2xl font-bold">Kaydettiklerin ve başvuruların</h2>
      {s.tracking.length === 0 ? (
        <p className="mt-2 text-sm text-soluk">Bir ilanı kaydettiğinde burada takip edebilirsin.</p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl border border-cizgi bg-yuzey">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-soluk">
              <tr className="border-b border-cizgi">
                <th className="px-4 py-2.5 font-semibold">İlan</th>
                <th className="px-4 py-2.5 font-semibold">Kaynak</th>
                <th className="px-4 py-2.5 font-semibold">Durum</th>
                <th className="px-4 py-2.5 font-semibold">CV sürümü</th>
              </tr>
            </thead>
            <tbody>
              {s.tracking.map((t) => {
                const j = s.jobs.find((x) => x.id === t.jobId);
                return (
                  <tr key={t.id} className="border-b border-cizgi last:border-0">
                    <td className="px-4 py-2.5">
                      <Link href={`/aday/ilan/${t.jobId}`} className="font-semibold hover:underline">
                        {j?.title ?? "Silinmiş ilan"}
                      </Link>
                      <div className="text-xs text-soluk">{j?.companyName}</div>
                    </td>
                    <td className="px-4 py-2.5">{j?.sourceType === "platform" ? "ProofCV" : "Dış kaynak"}</td>
                    <td className="px-4 py-2.5">
                      <select
                        aria-label="Başvuru durumu"
                        className="rounded-md border border-cizgi bg-yuzey px-2 py-1"
                        value={t.status}
                        onChange={(e) =>
                          update((x) => setTrackStatus(x, t.jobId, e.target.value as TrackStatus, `${x.cv.label} sürüm ${x.cv.version}`))
                        }
                      >
                        {Object.entries(TRACK_STATUS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2.5 text-soluk">{t.cvVersionLabel ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function AdayPanosu() {
  const { state: s, ok } = useCandidateGuard();
  if (!ok) return <AppShell side="aday">{null}</AppShell>;
  return (
    <AppShell side="aday">
      <h1 className="font-display text-3xl font-bold">Merhaba {s.profile!.fullName.split(" ")[0]}</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-10">
          <Recommendations s={s} />
          <Tracking s={s} />
        </div>
        <aside className="space-y-4">
          <PlanCard s={s} />
          <CvCard s={s} />
          <ButtonLink href="/aday/ayarlar" variant="sade">
            Tercihler ve plan ayarları
          </ButtonLink>
        </aside>
      </div>
    </AppShell>
  );
}
