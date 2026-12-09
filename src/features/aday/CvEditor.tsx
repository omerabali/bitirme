"use client";
// SAHİBİ: Kişi 2 (Kerem) · CV oluşturma ve düzenleme formu (S-10, A2-03).
// Her "Kaydet" yeni ve değişmez bir sürüm açar. Yazılanlar kaydedilene kadar tarayıcıda taslak olarak tutulur.
import {
  ArrowDown, ArrowLeft, ArrowUp, Award, BriefcaseBusiness, Check, GraduationCap, Loader2, Plus, Save, Sparkles, Trash2, UserRound, Wrench, X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Badge, Button, Field, Notice, inputCls } from "@/components/ui";
import { CV_LIMITS, newRecordId, normalizeCv, validateCv } from "@/lib/cv";
import { saveCvVersion } from "@/lib/server/cv";
import type { CvContent, CvEducation, CvExperience, CvTemplate } from "@/lib/types";
import { CvPreview } from "@/components/CvPreview";

type Props = {
  initial: CvContent;
  /** Yazılacak CV: verilmezse ana CV (yoksa açılır) ya da jobId ile ilana özel CV */
  cvId?: string;
  jobId?: string;
  label: string;
  nextVersion: number;
  context?: string;
};

const TEMPLATES: { id: CvTemplate; name: string; text: string }[] = [
  { id: "varsayilan", name: "Sade", text: "Tek sütun, bol boşluk" },
  { id: "kompakt", name: "Kompakt", text: "Daha çok bilgi, tek sayfa" },
  { id: "vurgulu", name: "Vurgulu", text: "Renkli başlık bandı" },
];

function Section({ id, icon: Icon, title, hint, children, action }: { id: string; icon: typeof UserRound; title: string; hint?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section id={id} aria-labelledby={id + "-baslik"} className="scroll-mt-24 rounded-xl border border-cizgi bg-yuzey">
      <div className="flex flex-wrap items-center gap-3 border-b border-cizgi px-5 py-3.5">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-kagit text-petrol"><Icon size={16} aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <h2 id={id + "-baslik"} className="font-display text-base font-bold">{title}</h2>
          {hint && <p className="text-xs text-soluk">{hint}</p>}
        </div>
        {action}
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

function RowTools({ index, count, onMove, onRemove, label }: { index: number; count: number; onMove: (d: -1 | 1) => void; onRemove: () => void; label: string }) {
  return (
    <div className="flex items-center gap-1">
      <button type="button" className="rounded-md p-1.5 text-soluk hover:bg-kagit hover:text-murekkep disabled:opacity-30" disabled={index === 0} onClick={() => onMove(-1)} aria-label={`${label} yukarı taşı`}>
        <ArrowUp size={15} aria-hidden />
      </button>
      <button type="button" className="rounded-md p-1.5 text-soluk hover:bg-kagit hover:text-murekkep disabled:opacity-30" disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`${label} aşağı taşı`}>
        <ArrowDown size={15} aria-hidden />
      </button>
      <button type="button" className="rounded-md p-1.5 text-soluk hover:bg-eksik-acik hover:text-eksik" onClick={onRemove} aria-label={`${label} sil`}>
        <Trash2 size={15} aria-hidden />
      </button>
    </div>
  );
}

const move = <T,>(list: T[], i: number, d: -1 | 1) => {
  const next = [...list];
  const j = i + d;
  if (j < 0 || j >= next.length) return list;
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

export function CvEditor({ initial, cvId, jobId, label, nextVersion, context }: Props) {
  const router = useRouter();
  const draftKey = `proofcv-cv-taslak:${cvId ?? (jobId ? "ilan-" + jobId : "ana")}`;
  const [cv, setCv] = useState<CvContent>(initial);
  const [dirty, setDirty] = useState(false);
  const [restored, setRestored] = useState(false);
  const [tried, setTried] = useState(false);
  const [serverError, setServerError] = useState("");
  const [serverFields, setServerFields] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [skill, setSkill] = useState("");
  const requestId = useRef<string | null>(null);

  // Taslağı geri yükle (yalnızca tarayıcıda)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return;
      const draft = JSON.parse(raw) as CvContent;
      if (JSON.stringify(draft) !== JSON.stringify(initial)) {
        setCv(draft);
        setDirty(true);
        setRestored(true);
      }
    } catch {
      /* bozuk taslak yok sayılır */
    }
  }, [draftKey, initial]);

  // Kaydedilmemiş değişiklik varsa sayfadan çıkarken uyar
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function update(fn: (c: CvContent) => CvContent) {
    setCv((c) => {
      const next = fn(c);
      try {
        localStorage.setItem(draftKey, JSON.stringify(next));
      } catch {
        /* kota veya gizli pencere */
      }
      return next;
    });
    setDirty(true);
    requestId.current = null; // içerik değişti: yeni kayıt isteği
  }

  const liveErrors = useMemo(() => (tried ? validateCv(cv) : {}), [cv, tried]);
  const errors = { ...serverFields, ...liveErrors };
  const err = (k: string) => errors[k];
  const errorCount = Object.keys(liveErrors).length;

  function discardDraft() {
    localStorage.removeItem(draftKey);
    setCv(initial);
    setDirty(false);
    setRestored(false);
  }

  async function save() {
    setTried(true);
    setServerError("");
    setServerFields({});
    const found = validateCv(cv);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.querySelector<HTMLElement>(`[data-alan="${first}"]`)?.focus();
      return;
    }
    setSaving(true);
    requestId.current ??= crypto.randomUUID();
    try {
      const r = await saveCvVersion({ content: normalizeCv(cv), requestId: requestId.current, cvId, jobId });
      if (!r.ok) {
        setServerError(r.error);
        if (r.fields) setServerFields(r.fields);
        if (r.code !== "BEKLENMEYEN") requestId.current = null;
        return;
      }
      localStorage.removeItem(draftKey);
      setDirty(false);
      router.push(`/aday/cv?surum=${r.data.id}&kaydedildi=1`);
    } catch {
      setServerError("Bağlantı kesildi. Taslağın korunuyor; tekrar dene, aynı sürüm iki kez açılmaz.");
    } finally {
      setSaving(false);
    }
  }

  const setPersonal = (k: keyof CvContent["personal"], v: string) => update((c) => ({ ...c, personal: { ...c.personal, [k]: v } }));
  const setExp = (i: number, patch: Partial<CvExperience>) => update((c) => ({ ...c, experience: c.experience.map((e, j) => (j === i ? { ...e, ...patch } : e)) }));
  const setEdu = (i: number, patch: Partial<CvEducation>) => update((c) => ({ ...c, education: c.education.map((e, j) => (j === i ? { ...e, ...patch } : e)) }));

  function addSkill() {
    const parts = skill.split(",").map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    update((c) => {
      const list = [...c.skills];
      for (const p of parts) if (!list.some((x) => x.toLocaleLowerCase("tr-TR") === p.toLocaleLowerCase("tr-TR"))) list.push(p.slice(0, CV_LIMITS.skill));
      return { ...c, skills: list.slice(0, CV_LIMITS.skills) };
    });
    setSkill("");
  }
  const onSkillKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill();
    }
  };

  const input = (k: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input className={inputCls} data-alan={k} aria-invalid={!!err(k) || undefined} {...props} />
  );

  return (
    <div>
      {/* Üst çubuk: ne düzenlendiği ve kaydet */}
      <div className="sticky top-0 z-20 -mx-4 mb-6 border-b border-cizgi bg-kagit/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/aday/cv" className="rounded-lg p-1.5 text-soluk hover:bg-yuzey hover:text-murekkep" aria-label="CV Stüdyosu’na dön">
            <ArrowLeft size={18} aria-hidden />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[11px] uppercase tracking-wider text-soluk">{context ?? "CV düzenleme"}</p>
            <h1 className="truncate font-display text-xl font-bold">{label} · sürüm {nextVersion}</h1>
          </div>
          <span className="text-xs font-medium text-soluk" aria-live="polite">
            {saving ? "Kaydediliyor…" : dirty ? "Kaydedilmemiş değişiklikler var" : "Değişiklik yok"}
          </span>
          <Button onClick={save} disabled={saving || !dirty} aria-busy={saving}>
            {saving ? <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Save size={16} aria-hidden />}
            Kaydet · yeni sürüm
          </Button>
        </div>
      </div>

      {restored && (
        <Notice tone="uyari" className="mb-4">
          Kaydetmediğin bir taslak geri yüklendi.{" "}
          <button type="button" className="font-semibold underline underline-offset-2" onClick={discardDraft}>Taslağı sil ve son kaydedilene dön</button>
        </Notice>
      )}
      {serverError && <Notice tone="hata" className="mb-4">{serverError}</Notice>}
      {tried && errorCount > 0 && <Notice tone="hata" className="mb-4">{errorCount} alan düzeltilmeli. İşaretli alanlara bak.</Notice>}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
        <form className="min-w-0 space-y-5" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
          <Section id="sablon" icon={Sparkles} title="Şablon" hint="Yalnızca görünüş; içerik şablondan bağımsız saklanır.">
            <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="CV şablonu">
              {TEMPLATES.map((t) => {
                const on = (cv.template ?? "varsayilan") === t.id;
                return (
                  <button key={t.id} type="button" role="radio" aria-checked={on} onClick={() => update((c) => ({ ...c, template: t.id }))}
                    className={`rounded-xl border p-3 text-left transition ${on ? "border-petrol ring-2 ring-petrol/20" : "border-cizgi hover:border-petrol/50"}`}>
                    <span className="flex items-center justify-between text-sm font-semibold">{t.name}{on && <Check size={15} className="text-petrol" aria-hidden />}</span>
                    <span className="text-xs text-soluk">{t.text}</span>
                  </button>
                );
              })}
            </div>
          </Section>

          <Section id="kisisel" icon={UserRound} title="Kişisel bilgiler" hint="Ad soyad ve e-posta zorunlu.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ad soyad" error={err("personal.fullName")}>{input("personal.fullName", { value: cv.personal.fullName, autoComplete: "name", onChange: (e) => setPersonal("fullName", e.target.value) })}</Field>
              <Field label="E-posta" error={err("personal.email")}>{input("personal.email", { type: "email", value: cv.personal.email, autoComplete: "email", onChange: (e) => setPersonal("email", e.target.value) })}</Field>
              <Field label="Telefon (isteğe bağlı)">{input("personal.phone", { type: "tel", value: cv.personal.phone ?? "", autoComplete: "tel", onChange: (e) => setPersonal("phone", e.target.value) })}</Field>
              <Field label="Şehir">{input("personal.city", { value: cv.personal.city, autoComplete: "address-level2", onChange: (e) => setPersonal("city", e.target.value) })}</Field>
              <div className="sm:col-span-2">
                <Field label="Bağlantı (isteğe bağlı)" hint="LinkedIn, GitHub veya portfolyo · https:// ile" error={err("personal.link")}>
                  {input("personal.link", { type: "url", value: cv.personal.link ?? "", placeholder: "https://", onChange: (e) => setPersonal("link", e.target.value) })}
                </Field>
              </div>
            </div>
          </Section>

          <Section id="ozet" icon={Sparkles} title="Özet" hint="2–4 cümle: hedef rolün ve en güçlü deneyimin.">
            <Field label="Kısa özet" hint={`${cv.summary.length}/${CV_LIMITS.summary}`} error={err("summary")}>
              <textarea className={inputCls} data-alan="summary" rows={4} maxLength={CV_LIMITS.summary} value={cv.summary} aria-invalid={!!err("summary") || undefined}
                onChange={(e) => update((c) => ({ ...c, summary: e.target.value }))} placeholder="Örneğin: Ankara’da ebelik stajı arayan 4. sınıf öğrencisiyim; doğumhane stajında hasta kabulü ve vital bulgu takibi yaptım." />
            </Field>
          </Section>

          <Section id="deneyim" icon={BriefcaseBusiness} title="Deneyim" hint="Staj ve gönüllü işler dahil. Maddeleri eylemle başlat."
            action={<Button type="button" variant="ikincil" className="!py-1.5" onClick={() => update((c) => ({ ...c, experience: [...c.experience, { id: newRecordId("exp"), company: "", title: "", start: "", bullets: [""] }] }))}><Plus size={15} aria-hidden /> Deneyim ekle</Button>}>
            {cv.experience.length === 0 && <p className="text-sm text-soluk">Henüz deneyim yok. Staj, proje veya gönüllü çalışma da eklenebilir.</p>}
            {cv.experience.map((x, i) => {
              const ongoing = x.end === undefined;
              return (
                <fieldset key={x.id} className="rounded-lg border border-cizgi p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <legend className="text-sm font-semibold">{x.title || x.company || `Deneyim ${i + 1}`}</legend>
                    <RowTools index={i} count={cv.experience.length} label={`Deneyim ${i + 1}`} onMove={(d) => update((c) => ({ ...c, experience: move(c.experience, i, d) }))} onRemove={() => update((c) => ({ ...c, experience: c.experience.filter((_, j) => j !== i) }))} />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Kurum" error={err(`experience.${i}.company`)}>{input(`experience.${i}.company`, { value: x.company, onChange: (e) => setExp(i, { company: e.target.value }) })}</Field>
                    <Field label="Unvan" error={err(`experience.${i}.title`)}>{input(`experience.${i}.title`, { value: x.title, placeholder: "Stajyer", onChange: (e) => setExp(i, { title: e.target.value }) })}</Field>
                    <Field label="Başlangıç" error={err(`experience.${i}.start`)}>{input(`experience.${i}.start`, { type: "month", value: x.start, onChange: (e) => setExp(i, { start: e.target.value }) })}</Field>
                    <div>
                      <Field label="Bitiş" error={err(`experience.${i}.end`)}>{input(`experience.${i}.end`, { type: "month", value: x.end ?? "", disabled: ongoing, onChange: (e) => setExp(i, { end: e.target.value }) })}</Field>
                      <label className="mt-1.5 flex items-center gap-2 text-xs text-soluk">
                        <input type="checkbox" className="accent-[var(--color-petrol)]" checked={ongoing} onChange={(e) => setExp(i, { end: e.target.checked ? undefined : "" })} /> Devam ediyor
                      </label>
                    </div>
                  </div>
                  <div className="mt-3 space-y-2">
                    <p className="text-sm font-semibold">Ne yaptın?</p>
                    {x.bullets.map((b, j) => (
                      <div key={j} className="flex items-start gap-2">
                        <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-petrol" aria-hidden />
                        <div className="min-w-0 flex-1">
                          <textarea className={inputCls} rows={2} maxLength={CV_LIMITS.bullet} value={b} data-alan={`experience.${i}.bullets.${j}`} aria-label={`Deneyim ${i + 1}, madde ${j + 1}`}
                            onChange={(e) => setExp(i, { bullets: x.bullets.map((y, k) => (k === j ? e.target.value : y)) })} placeholder="Örneğin: Hasta kabulünde kimlik ve randevu bilgilerini sisteme girdim." />
                          {err(`experience.${i}.bullets.${j}`) && <p role="alert" className="mt-1 text-xs text-eksik">{err(`experience.${i}.bullets.${j}`)}</p>}
                        </div>
                        <button type="button" className="mt-2 rounded-md p-1.5 text-soluk hover:bg-eksik-acik hover:text-eksik" onClick={() => setExp(i, { bullets: x.bullets.filter((_, k) => k !== j) })} aria-label={`Madde ${j + 1}’i sil`}>
                          <X size={15} aria-hidden />
                        </button>
                      </div>
                    ))}
                    {x.bullets.length < CV_LIMITS.bullets && (
                      <Button type="button" variant="sade" onClick={() => setExp(i, { bullets: [...x.bullets, ""] })}><Plus size={15} aria-hidden /> Madde ekle</Button>
                    )}
                  </div>
                </fieldset>
              );
            })}
          </Section>

          <Section id="egitim" icon={GraduationCap} title="Eğitim"
            action={<Button type="button" variant="ikincil" className="!py-1.5" onClick={() => update((c) => ({ ...c, education: [...c.education, { id: newRecordId("edu"), school: "", department: "", start: "" }] }))}><Plus size={15} aria-hidden /> Eğitim ekle</Button>}>
            {cv.education.length === 0 && <p className="text-sm text-soluk">Okul ve bölümünü ekle; öğrenciysen sınıfını not olarak yaz.</p>}
            {cv.education.map((x, i) => (
              <fieldset key={x.id} className="rounded-lg border border-cizgi p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <legend className="text-sm font-semibold">{x.school || `Eğitim ${i + 1}`}</legend>
                  <RowTools index={i} count={cv.education.length} label={`Eğitim ${i + 1}`} onMove={(d) => update((c) => ({ ...c, education: move(c.education, i, d) }))} onRemove={() => update((c) => ({ ...c, education: c.education.filter((_, j) => j !== i) }))} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Okul" error={err(`education.${i}.school`)}>{input(`education.${i}.school`, { value: x.school, onChange: (e) => setEdu(i, { school: e.target.value }) })}</Field>
                  <Field label="Bölüm" error={err(`education.${i}.department`)}>{input(`education.${i}.department`, { value: x.department, onChange: (e) => setEdu(i, { department: e.target.value }) })}</Field>
                  <Field label="Başlangıç yılı" error={err(`education.${i}.start`)}>{input(`education.${i}.start`, { inputMode: "numeric", maxLength: 7, placeholder: "2023", value: x.start, onChange: (e) => setEdu(i, { start: e.target.value }) })}</Field>
                  <Field label="Bitiş / beklenen mezuniyet" error={err(`education.${i}.end`)}>{input(`education.${i}.end`, { inputMode: "numeric", maxLength: 7, placeholder: "2027", value: x.end ?? "", onChange: (e) => setEdu(i, { end: e.target.value }) })}</Field>
                  <div className="sm:col-span-2">
                    <Field label="Not (isteğe bağlı)" hint="Sınıf, ortalama veya öne çıkan ders">{input(`education.${i}.note`, { value: x.note ?? "", placeholder: "4. sınıf", onChange: (e) => setEdu(i, { note: e.target.value }) })}</Field>
                  </div>
                </div>
              </fieldset>
            ))}
          </Section>

          <Section id="beceriler" icon={Wrench} title="Beceriler" hint={`En fazla ${CV_LIMITS.skills}. Deneyimde karşılığı olanlar daha güçlü görünür.`}>
            <div className="flex flex-wrap gap-2" aria-live="polite">
              {cv.skills.map((s, i) => (
                <span key={s + i} className="inline-flex items-center gap-1 rounded-full border border-petrol-cizgi bg-petrol-acik py-1 pl-3 pr-1 text-sm font-medium text-petrol">
                  {s}
                  <button type="button" className="rounded-full p-1 hover:bg-white" onClick={() => update((c) => ({ ...c, skills: c.skills.filter((_, j) => j !== i) }))} aria-label={`${s} becerisini kaldır`}>
                    <X size={13} aria-hidden />
                  </button>
                </span>
              ))}
              {!cv.skills.length && <span className="text-sm text-soluk">Henüz beceri yok.</span>}
            </div>
            <div className="flex gap-2">
              <input className={inputCls} data-alan="skills" value={skill} maxLength={CV_LIMITS.skill * 3} onChange={(e) => setSkill(e.target.value)} onKeyDown={onSkillKey}
                placeholder="Beceri yaz, Enter’a bas (virgülle birden fazla)" aria-label="Yeni beceri" aria-invalid={!!err("skills") || undefined} />
              <Button type="button" variant="ikincil" onClick={addSkill} disabled={!skill.trim()}>Ekle</Button>
            </div>
            {err("skills") && <p role="alert" className="text-xs text-eksik">{err("skills")}</p>}
          </Section>

          <Section id="sertifikalar" icon={Award} title="Sertifikalar" hint="Doğrulanmaz; yalnızca beyanındır."
            action={<Button type="button" variant="ikincil" className="!py-1.5" onClick={() => update((c) => ({ ...c, certificates: [...c.certificates, { id: newRecordId("cert"), name: "" }] }))}><Plus size={15} aria-hidden /> Sertifika ekle</Button>}>
            {cv.certificates.length === 0 && <p className="text-sm text-soluk">Varsa ekle; yoksa bu bölüm boş kalabilir.</p>}
            {cv.certificates.map((x, i) => (
              <div key={x.id} className="grid gap-3 rounded-lg border border-cizgi p-4 sm:grid-cols-[1fr_1fr_110px_auto] sm:items-end">
                <Field label="Ad">{input(`certificates.${i}.name`, { value: x.name, onChange: (e) => update((c) => ({ ...c, certificates: c.certificates.map((y, j) => (j === i ? { ...y, name: e.target.value } : y)) })) })}</Field>
                <Field label="Kurum">{input(`certificates.${i}.issuer`, { value: x.issuer ?? "", onChange: (e) => update((c) => ({ ...c, certificates: c.certificates.map((y, j) => (j === i ? { ...y, issuer: e.target.value } : y)) })) })}</Field>
                <Field label="Yıl" error={err(`certificates.${i}.year`)}>{input(`certificates.${i}.year`, { inputMode: "numeric", maxLength: 4, value: x.year ?? "", onChange: (e) => update((c) => ({ ...c, certificates: c.certificates.map((y, j) => (j === i ? { ...y, year: e.target.value } : y)) })) })}</Field>
                <button type="button" className="justify-self-start rounded-md p-2 text-soluk hover:bg-eksik-acik hover:text-eksik" onClick={() => update((c) => ({ ...c, certificates: c.certificates.filter((_, j) => j !== i) }))} aria-label={`Sertifika ${i + 1}’i sil`}>
                  <Trash2 size={15} aria-hidden />
                </button>
              </div>
            ))}
          </Section>

          <div className="flex flex-wrap items-center gap-3 pb-6">
            <Button type="submit" disabled={saving || !dirty} aria-busy={saving}><Save size={16} aria-hidden /> Kaydet · sürüm {nextVersion}</Button>
            <span className="text-sm text-soluk">Eski sürümler ve onlarla yaptığın başvurular değişmez.</span>
          </div>
        </form>

        <aside className="xl:sticky xl:top-24" aria-label="Canlı önizleme">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold">Önizleme</p>
            <Badge tone="petrol">İşverenin göreceği hâl</Badge>
          </div>
          <div className="max-h-none overflow-auto xl:max-h-[calc(100dvh-140px)]">
            <CvPreview cv={{ ...normalizeCv(cv), id: "onizleme", version: nextVersion, label }} highlight={null} />
          </div>
        </aside>
      </div>
    </div>
  );
}
