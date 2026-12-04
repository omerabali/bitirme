"use client";
// SAHİBİ: Geliştirici A · İlan ayrıntısı. "Başvuru hazırla" bölümü 7 Aralık için örnek akıştır (Ask AI → Fix AI → onay).
import { useParams } from "next/navigation";
import { useState } from "react";
import { AppShell } from "@/components/shell";
import { Badge, Button, ButtonLink, Card, Mono, inputCls } from "@/components/ui";
import { useCandidateGuard } from "@/components/useCandidateGuard";
import { removeTracking, saveJob } from "@/lib/actions";
import { WORK_MODE, WORK_TYPE, fmtDate } from "@/lib/labels";
import { update } from "@/lib/store";

const SAMPLE_ANSWER = "Hastanın kimlik ve randevu bilgilerini sisteme girdim, ilk vital bulgularını ölçtüm.";
const BEFORE = "Hasta kabul ve kayıt işlemlerine destek oldum";
const AFTER = "Doğumhanede hasta kabulünde kimlik ve randevu bilgilerini sisteme girdim, ilk vital bulguları ölçtüm";

function PrepPreview() {
  const [answer, setAnswer] = useState("");
  const [asked, setAsked] = useState(false);
  const [decision, setDecision] = useState<"bekliyor" | "kabul" | "atla">("bekliyor");
  return (
    <Card className="border-dashed">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-display text-xl font-bold">Başvuru hazırla</h2>
        <Badge>Örnek akış · yapay zekâ 3.–5. ayda bağlanacak</Badge>
      </div>
      <p className="mt-1 text-sm text-soluk">Bu ilan için CV’nde yalnızca ilgili bölümler güncellenir; ana CV’n değişmez, ayrı bir sürüm oluşur.</p>

      <div className="mt-4 rounded-lg bg-kagit p-4">
        <Mono>Ask AI soruyor</Mono>
        <p className="mt-1 font-semibold">Doğumhane stajında hasta kabulüyle ilgili hangi işleri yaptın?</p>
        {!asked ? (
          <div className="mt-3 space-y-2">
            <textarea className={inputCls} rows={2} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Kendi cümlelerinle yaz" />
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setAsked(true)} disabled={!answer.trim()}>
                Cevabı gönder
              </Button>
              <Button variant="ikincil" onClick={() => setAnswer(SAMPLE_ANSWER)}>
                Örnek cevabı doldur
              </Button>
              <Button variant="sade" onClick={() => setDecision("atla")}>
                Bu soruyu atla
              </Button>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-sm">Cevabın: “{answer}”</p>
        )}
      </div>

      {asked && decision !== "atla" && (
        <div className="mt-4">
          <Mono>Fix AI önerisi · yalnızca CV’ndeki bilgi ve cevabın kullanıldı</Mono>
          <div className="mt-2 grid gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-cizgi p-3">
              <p className="text-xs font-semibold text-soluk">Önceki</p>
              <p className="mt-1 text-sm">{BEFORE}</p>
            </div>
            <div className="rounded-lg border-2 border-petrol p-3">
              <p className="text-xs font-semibold text-petrol">Önerilen</p>
              <p className="mt-1 text-sm">
                <span className={decision === "kabul" ? "fosfor" : ""}>{AFTER}</span>
              </p>
            </div>
          </div>
          <p className="mt-2 text-sm text-soluk">Gerekçe: İlan “hasta kabul ve kayıt” görevini istiyor; maddeyi senin anlattığın işlerle somutlaştırdık.</p>
          {decision === "bekliyor" ? (
            <div className="mt-3 flex gap-2">
              <Button onClick={() => setDecision("kabul")}>Kabul et</Button>
              <Button variant="ikincil" onClick={() => setDecision("atla")}>
                Atla
              </Button>
            </div>
          ) : (
            <p className="mt-3 text-sm font-semibold text-uyum">Kabul edildi · “Ankara Ebelik CV sürüm 1” taslağına eklendi.</p>
          )}
        </div>
      )}
      {decision === "atla" && <p className="mt-3 text-sm text-soluk">Atlandı. Bu bilgi eksik kalır, CV’ne eklenmez.</p>}
    </Card>
  );
}

export default function IlanAyrinti() {
  const { id } = useParams<{ id: string }>();
  const { state: s, ok } = useCandidateGuard();
  if (!ok) return <AppShell side="aday">{null}</AppShell>;
  const j = s.jobs.find((x) => x.id === id);
  if (!j)
    return (
      <AppShell side="aday">
        <p>Bu ilan bulunamadı. </p>
        <ButtonLink href="/aday" variant="sade">
          Panoya dön
        </ButtonLink>
      </AppShell>
    );
  const m = s.lastMatch?.results.find((r) => r.jobId === j.id);
  const saved = s.tracking.some((t) => t.jobId === j.id);
  const reqState = (text: string) => m?.requirements.find((r) => r.text === text);

  return (
    <AppShell side="aday">
      <ButtonLink href="/aday" variant="sade">
        ← Panoya dön
      </ButtonLink>
      <div className="mt-3 flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-3xl font-bold">{j.title}</h1>
          <p className="mt-1 text-soluk">
            {j.companyName} · {j.city} · {WORK_TYPE[j.workType]} · {WORK_MODE[j.workMode]}
            {j.deadline && ` · Son başvuru ${fmtDate(j.deadline)}`}
          </p>
        </div>
        {j.status !== "yayinda" && <Badge tone="eksik">İlan kapandı</Badge>}
        <Button variant={saved ? "ikincil" : "birincil"} onClick={() => update((x) => (saved ? removeTracking(x, j.id) : saveJob(x, j.id)))}>
          {saved ? "Kaydedildi ✓" : "Takip listesine kaydet"}
        </Button>
      </div>

      {m && (
        <Card className="mt-6 bg-[#fffbe6]">
          <Mono>Neden önerildi</Mono>
          <ul className="mt-2 space-y-1 text-sm">
            {m.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Card>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="font-display text-lg font-bold">Görevler</h2>
          <ul className="mt-2 space-y-1.5 text-sm">
            {j.tasks.map((t) => (
              <li key={t}>· {t}</li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-display text-lg font-bold">Zorunlu şartlar</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {j.requirements.map((t) => {
              const r = reqState(t);
              return (
                <li key={t}>
                  <div className="flex gap-2">
                    {r && <span className={r.state === "cv-de-var" ? "font-bold text-uyum" : "font-bold text-eksik"}>{r.state === "cv-de-var" ? "✓" : "?"}</span>}
                    <span>{t}</span>
                  </div>
                  {r?.state === "cv-de-var" && <p className="ml-5 text-xs text-soluk">CV’nde: “{r.evidence}”</p>}
                  {r?.state === "bilgi-eksik" && <p className="ml-5 text-xs text-eksik">CV’nde bu bilgi yok.</p>}
                </li>
              );
            })}
          </ul>
          {j.preferred.length > 0 && (
            <>
              <h3 className="mt-4 text-sm font-semibold">Tercih edilenler</h3>
              <ul className="mt-1 space-y-1 text-sm text-soluk">
                {j.preferred.map((t) => (
                  <li key={t}>· {t}</li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      <div className="mt-6">
        <PrepPreview />
      </div>
    </AppShell>
  );
}
