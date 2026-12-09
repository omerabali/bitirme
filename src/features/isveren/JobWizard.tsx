"use client";

import { AlertCircle, ArrowLeft, ArrowRight, Check, Plus, Sparkles, Trash2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DUR, EASE, Isaret } from "@/components/motion";
import { Badge, Button, Card, Chip, Field, Mono, Notice, inputCls } from "@/components/ui";
import { SAMPLE_EMPLOYER_JOB } from "@/data/seed";
import { WORK_MODE, WORK_TYPE, fmtDate } from "@/lib/labels";
import type { Job, JobDraft, WorkMode, WorkType } from "@/lib/types";
import { createJob, updateJob } from "./sunucu";

const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });

const STEPS = [
  { id: 1, title: "Temel bilgiler" },
  { id: 2, title: "Görevler ve şartlar" },
  { id: 3, title: "Önizleme" },
] as const;

const emptyDraft: JobDraft = {
  title: "",
  sector: "Sağlık",
  city: "Ankara",
  workType: "staj",
  workMode: "yerinde",
  tasks: [""],
  requirements: [""],
  preferred: [],
  deadline: "",
};

function ListEditor({
  label,
  hint,
  items,
  placeholder,
  required,
  onChange,
}: {
  label: string;
  hint: string;
  items: string[];
  placeholder: string;
  required?: boolean;
  onChange: (next: string[]) => void;
}) {
  const [draftItem, setDraftItem] = useState("");

  const add = () => {
    const val = draftItem.trim();
    if (!val) return;
    onChange([...items.filter((x) => x.trim() !== ""), val]);
    setDraftItem("");
  };

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-murekkep">
          {label} {required && <span className="text-eksik">*</span>}
        </span>
        <span className="text-xs text-soluk">{hint}</span>
      </div>

      {items.filter((x) => x.trim() !== "").length > 0 && (
        <ul className="space-y-2">
          {items.map((item, idx) =>
            item.trim() === "" ? null : (
              <li key={`${idx}-${item}`} className="flex items-center gap-2">
                <input
                  className={inputCls}
                  value={item}
                  onChange={(e) => {
                    const copy = [...items];
                    copy[idx] = e.target.value;
                    onChange(copy);
                  }}
                />
                <button
                  type="button"
                  onClick={() => onChange(items.filter((_, i) => i !== idx))}
                  aria-label={`${label} maddesini sil`}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-cizgi bg-yuzey text-soluk transition-colors hover:border-eksik hover:text-eksik"
                >
                  <Trash2 size={16} aria-hidden />
                </button>
              </li>
            ),
          )}
        </ul>
      )}

      <div className="flex gap-2">
        <input
          className={inputCls}
          value={draftItem}
          onChange={(e) => setDraftItem(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
        />
        <Button type="button" variant="ikincil" onClick={add} className="shrink-0">
          <Plus size={16} aria-hidden />
          Ekle
        </Button>
      </div>
    </div>
  );
}

export function JobWizard({ editing, companyName, applicationCount = 0 }: { editing?: Job; companyName: string; applicationCount?: number }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const draftKey = `proofcv-ilan-taslak:${editing?.id ?? "yeni"}`;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<"taslak" | "yayinda" | null>(null);
  const [restored, setRestored] = useState(false);
  const requestId = useRef<string | null>(null);

  const [draft, setDraft] = useState<JobDraft>(() =>
    editing
      ? {
          title: editing.title,
          sector: editing.sector,
          city: editing.city,
          workType: editing.workType,
          workMode: editing.workMode,
          tasks: [...editing.tasks],
          requirements: [...editing.requirements],
          preferred: [...editing.preferred],
          deadline: editing.deadline ?? "",
        }
      : emptyDraft,
  );

  // Sihirbaz taslağı tarayıcıda tutulur; sayfa kapansa da geri yüklenir
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı taslağı yalnızca istemcide okunabilir
        setDraft(JSON.parse(raw) as JobDraft);
        setRestored(true);
      }
    } catch {
      /* bozuk taslak yok sayılır */
    }
  }, [draftKey]);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    try {
      localStorage.setItem(draftKey, JSON.stringify(draft));
    } catch {
      /* kota */
    }
    requestId.current = null;
  }, [draft, draftKey]);

  const cleanTasks = draft.tasks.map((t) => t.trim()).filter(Boolean);
  const cleanRequirements = draft.requirements.map((r) => r.trim()).filter(Boolean);
  const cleanPreferred = draft.preferred.map((p) => p.trim()).filter(Boolean);

  const fillSample = () => {
    const s = SAMPLE_EMPLOYER_JOB;
    setDraft({
      title: s.title, sector: s.sector, city: s.city, workType: s.workType, workMode: s.workMode,
      tasks: [...s.tasks], requirements: [...s.requirements], preferred: [...s.preferred],
      deadline: s.deadline && s.deadline >= today() ? s.deadline : "",
    });
    setError(null);
  };
  const changedAfterApplications =
    !!editing && applicationCount > 0 &&
    (JSON.stringify(cleanTasks) !== JSON.stringify(editing.tasks) || JSON.stringify(cleanRequirements) !== JSON.stringify(editing.requirements));

  const goToStep = (next: 1 | 2 | 3) => {
    setError(null);
    if (next > step) {
      if (step === 1 && (!draft.title.trim() || !draft.city.trim() || !draft.sector.trim())) {
        setError("Devam etmek için pozisyon, sektör ve şehir alanlarını doldurun.");
        return;
      }
      if (next === 3 && (cleanTasks.length === 0 || cleanRequirements.length === 0)) {
        setError("Önizlemeye geçmek için en az bir görev ve bir zorunlu şart ekleyin.");
        return;
      }
      if (next === 3 && draft.deadline && draft.deadline < today()) {
        setError("Son başvuru tarihi bugünden önce olamaz.");
        return;
      }
    }
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const handleSave = async (publish: boolean) => {
    setError(null);
    const payload: JobDraft = {
      ...draft,
      title: draft.title.trim(),
      sector: draft.sector.trim(),
      city: draft.city.trim(),
      tasks: cleanTasks,
      requirements: cleanRequirements,
      preferred: cleanPreferred,
      deadline: draft.deadline || undefined,
    };

    const status = publish ? "yayinda" : editing && editing.status !== "taslak" ? editing.status : "taslak";
    setSaving(publish ? "yayinda" : "taslak");
    requestId.current ??= crypto.randomUUID();
    try {
      const r = editing
        ? await updateJob(editing.id, payload, publish ? "yayinda" : undefined)
        : await createJob(payload, status === "yayinda" ? "yayinda" : "taslak", requestId.current);
      if (!r.ok) {
        setError(r.error);
        requestId.current = null;
        return;
      }
      localStorage.removeItem(draftKey);
      router.push(`/isveren/ilanlar?kaydedildi=${publish ? "yayinda" : "taslak"}`);
    } catch {
      setError("Bağlantı kesildi. Girdiklerin bu tarayıcıda duruyor; tekrar dene, ilan iki kez oluşmaz.");
    } finally {
      setSaving(null);
    }
  };


  return (
    <div className="max-w-3xl space-y-6">
      <div className="rounded-[10px] border border-cizgi bg-yuzey p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {STEPS.map((s) => {
              const active = step === s.id;
              const done = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => (s.id < step ? goToStep(s.id) : undefined)}
                  disabled={s.id > step}
                  aria-current={active ? "step" : undefined}
                  className={`inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs font-semibold transition-colors ${
                    active ? "border-murekkep bg-yuzey text-murekkep" : done ? "border-kursun-cizgi bg-yuzey text-murekkep hover:border-murekkep" : "border-transparent text-soluk"
                  }`}
                >
                  <span className="relative grid h-[22px] w-[22px] place-items-center">
                    <Isaret dolu={done || active} size={22} />
                    <span aria-hidden className={`absolute text-[10px] font-bold ${done || active ? "text-white" : "text-form-murekkep"}`}>{done ? <Check size={11} /> : s.id}</span>
                  </span>
                  {s.title}
                </button>
              );
            })}
          </div>
          {!editing && (
            <Button type="button" variant="ikincil" onClick={fillSample}>
              <Sparkles size={15} aria-hidden />
              Örnek ilanı doldur
            </Button>
          )}
        </div>
      </div>

      {restored && (
        <Notice tone="uyari">
          Kaydetmediğin bir taslak geri yüklendi.{" "}
          <button type="button" className="font-semibold underline underline-offset-2" onClick={() => { localStorage.removeItem(draftKey); window.location.reload(); }}>Taslağı sil</button>
        </Notice>
      )}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[10px] border border-hata-cizgi bg-hata-acik px-4 py-3 text-sm text-hata"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
          <span>{error}</span>
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={reduce ? false : { opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: direction * -20 }}
            transition={{ duration: DUR.kisa, ease: EASE }}
          >
            <Card className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Mono>Adım 1 / 3</Mono>
                  <h2 className="font-display text-lg font-bold">Temel bilgiler</h2>
                </div>
                <Badge tone="kursun">{companyName}</Badge>
              </div>

              <Field label="Pozisyon adı *">
                <input
                  className={inputCls}
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="Örneğin: Ebelik Stajı (Doğumhane)"
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Sektör *">
                  <input
                    className={inputCls}
                    value={draft.sector}
                    onChange={(e) => setDraft({ ...draft, sector: e.target.value })}
                    placeholder="Örneğin: Sağlık"
                  />
                </Field>
                <Field label="Şehir *">
                  <input
                    className={inputCls}
                    value={draft.city}
                    onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                    placeholder="Örneğin: Ankara"
                  />
                </Field>
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-semibold">Çalışma türü</legend>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(WORK_TYPE) as WorkType[]).map((t) => (
                    <Chip key={t} on={draft.workType === t} onClick={() => setDraft({ ...draft, workType: t })}>
                      {WORK_TYPE[t]}
                    </Chip>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-2 text-sm font-semibold">Çalışma biçimi</legend>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(WORK_MODE) as WorkMode[]).map((m) => (
                    <Chip key={m} on={draft.workMode === m} onClick={() => setDraft({ ...draft, workMode: m })}>
                      {WORK_MODE[m]}
                    </Chip>
                  ))}
                </div>
              </fieldset>

              <div className="flex justify-end pt-2">
                <Button type="button" onClick={() => goToStep(2)}>
                  Görevlere geç
                  <ArrowRight size={16} aria-hidden />
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            initial={reduce ? false : { opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: direction * -20 }}
            transition={{ duration: DUR.kisa, ease: EASE }}
          >
            <Card className="space-y-6">
              <div>
                <Mono>Adım 2 / 3</Mono>
                <h2 className="font-display text-lg font-bold">Görevler ve şartlar</h2>
              </div>

              <ListEditor
                label="Görevler"
                hint="En az 1 madde"
                items={draft.tasks}
                placeholder="Örneğin: Doğumhanede hasta kabul işlemlerine destek"
                required
                onChange={(tasks) => setDraft({ ...draft, tasks })}
              />

              <ListEditor
                label="Zorunlu şartlar"
                hint="En az 1 madde"
                items={draft.requirements}
                placeholder="Örneğin: Ebelik bölümü 3. veya 4. sınıf öğrencisi olmak"
                required
                onChange={(requirements) => setDraft({ ...draft, requirements })}
              />

              <ListEditor
                label="Tercih edilen nitelikler"
                hint="İsteğe bağlı"
                items={draft.preferred}
                placeholder="Örneğin: HBYS deneyimi"
                onChange={(preferred) => setDraft({ ...draft, preferred })}
              />

              <Field label="Son başvuru tarihi" hint="İsteğe bağlı · bugünden önce olamaz">
                <input
                  type="date"
                  min={today()}
                  className={inputCls}
                  value={draft.deadline ?? ""}
                  onChange={(e) => setDraft({ ...draft, deadline: e.target.value })}
                />
              </Field>

              <div className="flex flex-wrap justify-between gap-2 pt-2">
                <Button type="button" variant="ikincil" onClick={() => goToStep(1)}>
                  <ArrowLeft size={16} aria-hidden />
                  Geri
                </Button>
                <Button type="button" onClick={() => goToStep(3)}>
                  Önizlemeye geç
                  <ArrowRight size={16} aria-hidden />
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step-3"
            initial={reduce ? false : { opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: direction * -20 }}
            transition={{ duration: DUR.kisa, ease: EASE }}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Mono>Adım 3 / 3 · Adayın göreceği ilan kartı</Mono>
                <Badge tone="uyum">Ücretsiz yayım</Badge>
              </div>

              <Card className="space-y-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-murekkep">{draft.title}</h2>
                  <p className="mt-1 text-sm text-soluk">
                    {companyName} · {draft.city} · {WORK_TYPE[draft.workType]} ·{" "}
                    {WORK_MODE[draft.workMode]}
                    {draft.deadline ? ` · Son başvuru ${fmtDate(draft.deadline)}` : ""}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-murekkep">Görevler</h3>
                  <ul className="mt-1.5 list-inside list-disc space-y-1 text-sm text-murekkep">
                    {cleanTasks.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-murekkep">Zorunlu şartlar</h3>
                  <ul className="mt-1.5 list-inside list-disc space-y-1 text-sm text-murekkep">
                    {cleanRequirements.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>

                {cleanPreferred.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-murekkep">Tercih edilen nitelikler</h3>
                    <ul className="mt-1.5 list-inside list-disc space-y-1 text-sm text-murekkep">
                      {cleanPreferred.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="border-t border-cizgi pt-3 text-xs text-soluk">
                  Başvuru yöntemi: ProofCV üzerinden · Yayımlandığında aday eşleştirmeyi yenileyince listesinde görür.
                </p>
              </Card>

              {changedAfterApplications && (
                <Notice tone="uyari">
                  Bu ilana {applicationCount} kişi başvurdu ve ilanın eski hâlini gördü. Başvurular, başvuru anındaki görev ve şartları saklamaya devam eder.
                </Notice>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="ikincil" onClick={() => goToStep(2)}>
                  <ArrowLeft size={16} aria-hidden />
                  Düzenlemeye dön
                </Button>
                <div className="ml-auto flex flex-wrap gap-2">
                  {(!editing || editing.status === "taslak") && (
                    <Button type="button" variant="ikincil" disabled={!!saving} aria-busy={saving === "taslak"} onClick={() => handleSave(false)}>
                      {saving === "taslak" ? "Kaydediliyor…" : "Taslak olarak kaydet"}
                    </Button>
                  )}
                  {editing && editing.status !== "taslak" && (
                    <Button type="button" variant={editing.status === "yayinda" ? "birincil" : "ikincil"} disabled={!!saving} onClick={() => handleSave(false)}>
                      {saving === "taslak" ? "Kaydediliyor…" : "Değişiklikleri kaydet"}
                    </Button>
                  )}
                  {(!editing || editing.status !== "yayinda") && (
                    <Button type="button" disabled={!!saving} aria-busy={saving === "yayinda"} onClick={() => handleSave(true)}>
                      {saving === "yayinda" ? "Yayımlanıyor…" : editing?.status === "kapali" ? "Yeniden yayımla" : "Yayımla"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
