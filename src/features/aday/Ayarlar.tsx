"use client";
// SAHİBİ: Kişi 2 (Kerem) · Ayarlar (A2-07, A2-08): ad düzenleme, tercihler, plan ve özellik bazında kalan hak, çıkış.
import { Loader2, LogOut } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState, useTransition, type KeyboardEvent } from "react";
import { Avatar, PageHeader, SectionCard } from "@/components/kit";
import { EASE, FadeIn, ProgressBar, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button, ButtonLink, Field, Notice, inputCls } from "@/components/ui";
import { fmtDate, PLAN_NAME, WORK_TYPE } from "@/lib/labels";
import { signOut } from "@/lib/server/hesap";
import { updateFullName } from "@/lib/server/profil";
import type { CandidateProfile, CreditFeature, UsageSummary } from "@/lib/types";
import { bildirimOrnekleri } from "@/mocks/aday";

const FEATURE: Record<CreditFeature, { label: string; live: boolean }> = {
  eslestirme: { label: "Eşleştirme", live: true },
  "cv-analizi": { label: "CV analizi", live: false },
  "fix-onerisi": { label: "Fix AI önerisi", live: false },
  "ilana-ozel-cv": { label: "İlana özel CV (yapay zekâ)", live: false },
  "on-yazi": { label: "Ön yazı (yapay zekâ)", live: false },
};

function NameForm({ initial }: { initial: string }) {
  const [name, setName] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="mt-5 grid max-w-md gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        setMsg(null);
        start(async () => {
          const r = await updateFullName(name);
          setMsg(r.ok ? { ok: true, text: "Adın güncellendi." } : { ok: false, text: r.error });
        });
      }}
    >
      <Field label="Ad soyad" error={msg && !msg.ok ? msg.text : undefined}>
        <input className={inputCls} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="ikincil" disabled={pending || name.trim() === initial}>
          {pending && <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden />} Adı kaydet
        </Button>
        {msg?.ok && <span role="status" className="text-sm font-semibold text-uyum">{msg.text}</span>}
      </div>
    </form>
  );
}

const tabs = [
  { id: "profil", label: "Profil" },
  { id: "tercihler", label: "İş arama tercihleri" },
  { id: "plan", label: "Plan ve kullanım" },
  { id: "bildirimler", label: "Bildirimler" },
  { id: "hesap", label: "Hesap" },
] as const;

type Tab = (typeof tabs)[number]["id"];

export function Ayarlar({ profile, usage, steps, initialTab }: {
  profile: CandidateProfile;
  usage: UsageSummary;
  steps: { key: string; label: string; done: boolean }[];
  initialTab?: string;
}) {
  const [selected, setSelected] = useState<Tab>(tabs.some((t) => t.id === initialTab) ? (initialTab as Tab) : "profil");
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const reduce = useReducedMotion();
  const name = profile.fullName;

  function move(event: KeyboardEvent, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
      case "ArrowRight": next = (index + 1) % tabs.length; break;
      case "Home": next = 0; break;
      case "End": next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    const { id } = tabs[next];
    setSelected(id);
    tabRefs.current[id]?.focus();
  }

  return (
    <FadeIn>
      <PageHeader title="Ayarlar" description="Profilini, iş arama tercihlerini, planını ve kalan haklarını yönet." />
      <div role="tablist" aria-label="Ayarlar" className="mb-5 flex flex-wrap gap-2">
        {tabs.map(({ id, label }, index) => (
          <Button key={id} type="button" role="tab" id={"sekme-" + id} aria-controls={"ayar-" + id}
            aria-selected={id === selected} tabIndex={id === selected ? 0 : -1} ref={(node) => { tabRefs.current[id] = node; }}
            variant={id === selected ? "birincil" : "ikincil"} onKeyDown={(event) => move(event, index)} onClick={() => setSelected(id)}>
            {label}
          </Button>
        ))}
      </div>
      {tabs.map(({ id }) => (
        <div key={id} role="tabpanel" aria-labelledby={"sekme-" + id} id={"ayar-" + id} tabIndex={id === selected ? 0 : -1} hidden={id !== selected}>
          <AnimatePresence initial={false}>
            {id === selected && (
              <motion.div key={id} initial={reduce ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}>
                {id === "profil" && (
                  <SectionCard title="Profil bilgileri">
                    <div className="flex items-center gap-3"><Avatar name={name} size={48} /><div className="min-w-0"><p className="break-words font-semibold">{name}</p><p className="break-words text-sm text-soluk">{profile.email}</p></div></div>
                    <NameForm initial={name} />
                    <p className="mt-2 text-xs text-soluk">E-posta değiştirme sonraki sürümde, yeni adrese doğrulama ile açılacak.</p>
                    <h3 className="mt-6 font-display text-base font-bold">Profil tamamlama adımları</h3>
                    <Stagger className="mt-3 grid max-w-lg gap-2" role="list">
                      {steps.map((step) => (
                        <StaggerItem role="listitem" key={step.key} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-cizgi p-3 text-sm">
                          {step.label}<Badge tone={step.done ? "uyum" : step.key === "analiz" ? "notr" : "eksik"}>{step.done ? "Tamamlandı" : step.key === "analiz" ? "Yakında" : "Eksik"}</Badge>
                        </StaggerItem>
                      ))}
                    </Stagger>
                  </SectionCard>
                )}
                {id === "tercihler" && (
                  <SectionCard title="İş arama tercihleri">
                    <dl className="grid gap-3 text-sm sm:grid-cols-2">
                      <div><dt className="text-soluk">Hedef pozisyon</dt><dd className="break-words font-semibold">{profile.targetRole || "Belirtilmedi"}</dd></div>
                      <div><dt className="text-soluk">Şehir</dt><dd className="font-semibold">{profile.city || "Tümü"}</dd></div>
                      <div><dt className="text-soluk">Çalışma türü</dt><dd className="font-semibold">{profile.workTypes.map((type) => WORK_TYPE[type]).join(", ") || "Tümü"}</dd></div>
                      <div><dt className="text-soluk">Uzaktan çalışma</dt><dd className="font-semibold">{profile.remoteOk ? "Uygun" : "Tercih edilmiyor"}</dd></div>
                    </dl>
                    <ButtonLink href="/baslangic" variant="ikincil" className="mt-4">Tercihleri değiştir</ButtonLink>
                  </SectionCard>
                )}
                {id === "plan" && (
                  <SectionCard title="Plan ve kullanım">
                    <dl className="grid gap-4 text-sm sm:grid-cols-3">
                      <div><dt className="text-soluk">Aktif plan</dt><dd className="mt-1"><Badge tone="kursun">{PLAN_NAME[usage.plan]}</Badge></dd></div>
                      <div><dt className="text-soluk">Kullanım dönemi</dt><dd className="font-semibold">{fmtDate(usage.periodStart)} – {fmtDate(usage.periodEnd)}</dd></div>
                      <div><dt className="text-soluk">Yenilenme tarihi</dt><dd className="font-semibold">{fmtDate(usage.periodEnd)}</dd></div>
                    </dl>
                    {usage.nextPlan && <Notice tone="bilgi" className="mt-4">Dönem sonunda {PLAN_NAME[usage.nextPlan]} plana geçeceksin.</Notice>}
                    <h3 className="mt-6 font-display text-base font-bold">Özellik bazında kalan hak</h3>
                    <ul className="mt-3 grid max-w-2xl gap-3">
                      {usage.features.map((f) => (
                        <li key={f.feature} className="rounded-md border border-cizgi p-3">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                            <span className="font-semibold">{FEATURE[f.feature].label}</span>
                            {FEATURE[f.feature].live ? (
                              <span><strong>{f.remaining}</strong> / {f.limit} kaldı</span>
                            ) : (
                              <Badge>Yakında · ayda {f.limit}</Badge>
                            )}
                          </div>
                          {FEATURE[f.feature].live && <ProgressBar value={f.limit ? (100 * f.remaining) / f.limit : 0} tone={f.remaining ? "kursun" : "eksik"} />}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-xs text-soluk">Hak yalnızca işlem başarıyla bitince düşer; aynı istek iki kez gelirse tek hak sayılır. Kullanılmayan hak sonraki döneme geçmez.</p>
                    <ButtonLink href="/plan" variant="ikincil" className="mt-4">Planı değiştir</ButtonLink>
                  </SectionCard>
                )}
                {id === "bildirimler" && (
                  <SectionCard title="Bildirimler">
                    <p className="mb-4 text-sm text-soluk"><Badge>Örnek</Badge> Bildirimler sonraki sürümde açılacak; şimdilik yalnızca görünüm.</p>
                    <Stagger className="grid max-w-2xl gap-3" role="list">
                      {bildirimOrnekleri.map((item) => (
                        <StaggerItem key={item.title} role="listitem" className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-cizgi p-3">
                          <div><p className="text-sm font-semibold">{item.title}</p><p className="text-sm text-soluk">{item.description}</p></div>
                          <Badge tone={item.enabled ? "uyum" : "notr"}>{item.enabled ? "Açık" : "Kapalı"}</Badge>
                        </StaggerItem>
                      ))}
                    </Stagger>
                  </SectionCard>
                )}
                {id === "hesap" && (
                  <SectionCard title="Hesap">
                    <div className="grid max-w-xl gap-3 text-sm">
                      <form action={signOut}>
                        <Button type="submit" variant="ikincil"><LogOut size={16} aria-hidden /> Çıkış yap</Button>
                      </form>
                      <p className="text-soluk">“Verilerimi indir” ve “Hesabımı sil” işlemleri yayın sürümünde açılacak. O zamana kadar talebini proje ekibine iletebilirsin.</p>
                    </div>
                  </SectionCard>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </FadeIn>
  );
}
