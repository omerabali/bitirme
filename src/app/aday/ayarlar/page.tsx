"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { Avatar, PageHeader, SectionCard } from "@/components/kit";
import { CountUp, EASE, FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button, ButtonLink } from "@/components/ui";
import { exampleName } from "@/features/aday/presentation";
import { planOf, remainingRuns } from "@/lib/actions";
import { fmtDate, WORK_TYPE } from "@/lib/labels";
import { useDemo } from "@/lib/store";
import { bildirimOrnekleri, profilAdimlari } from "@/mocks/aday";

const tabs = [
  { id: "profil", label: "Profil" },
  { id: "tercihler", label: "İş arama tercihleri" },
  { id: "plan", label: "Plan ve kullanım" },
  { id: "bildirimler", label: "Bildirimler" },
] as const;

type Tab = (typeof tabs)[number]["id"];

export default function Ayarlar() {
  const { state } = useDemo();
  const [selected, setSelected] = useState<Tab>("profil");
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const reduce = useReducedMotion();
  const { profile, usage } = state;
  if (!profile || !usage) return null;
  const name = exampleName(profile.fullName);
  const plan = planOf(state);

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
      <PageHeader title="Ayarlar" description="Profilini, iş arama tercihlerini ve eşleştirme kullanımını görüntüle." />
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
                    <div className="flex items-center gap-3"><Avatar name={name} size={48} /><div className="min-w-0"><p className="break-words font-semibold">{name}</p><p className="break-words text-sm text-soluk">{profile.email || "E-posta eklenmedi"}</p></div></div>
                    <h3 className="mt-5 font-display text-base font-bold">Profil tamamlama adımları</h3>
                    <Stagger className="mt-3 grid max-w-lg gap-2" role="list">
                      {profilAdimlari.map((step) => (
                        <StaggerItem role="listitem" key={step.label} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cizgi p-3 text-sm">
                          {step.label}<Badge tone={step.complete(profile) ? "uyum" : "eksik"}>{step.complete(profile) ? "Tamamlandı" : "Eksik"}</Badge>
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
                    <dl className="grid gap-4 text-sm sm:grid-cols-2">
                      <div><dt className="text-soluk">Aktif plan</dt><dd className="mt-1"><Badge tone="petrol">{plan.name}</Badge></dd></div>
                      <div><dt className="text-soluk">Kalan eşleştirme hakkı</dt><dd className="font-semibold"><CountUp value={remainingRuns(state)} /> / {plan.monthlyMatchRuns}</dd></div>
                      <div><dt className="text-soluk">Kullanım dönemi</dt><dd className="font-semibold">{fmtDate(usage.periodStart)} – {fmtDate(usage.periodEnd)}</dd></div>
                      <div><dt className="text-soluk">Yenilenme tarihi</dt><dd className="font-semibold">{fmtDate(usage.periodEnd)}</dd></div>
                    </dl>
                    <ButtonLink href="/plan" variant="ikincil" className="mt-4">Planı değiştir</ButtonLink>
                  </SectionCard>
                )}
                {id === "bildirimler" && (
                  <SectionCard title="Bildirimler">
                    <p className="mb-4 text-sm text-soluk">Örnek görünüm</p>
                    <Stagger className="grid max-w-2xl gap-3" role="list">
                      {bildirimOrnekleri.map((item) => (
                        <StaggerItem key={item.title} role="listitem" className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cizgi p-3">
                          <div><p className="text-sm font-semibold">{item.title}</p><p className="text-sm text-soluk">{item.description}</p></div>
                          <Badge tone={item.enabled ? "uyum" : "notr"}>{item.enabled ? "Açık" : "Kapalı"}</Badge>
                        </StaggerItem>
                      ))}
                    </Stagger>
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
