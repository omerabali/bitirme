"use client";
// SAHİBİ: Geliştirici B · İlan formu → önizle → taslak kaydet / yayımla. Yeni ilan ve düzenleme aynı formu kullanır.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, Button, Card, Chip, Field, Mono, inputCls } from "@/components/ui";
import { type JobDraft, createJob, sampleJobDraft, setJobStatus, updateJob } from "@/lib/actions";
import { WORK_MODE, WORK_TYPE, fmtDate } from "@/lib/labels";
import { update, useDemo } from "@/lib/store";
import type { Job, WorkMode, WorkType } from "@/lib/types";

const empty: JobDraft = {
  title: "",
  sector: "Sağlık",
  city: "Ankara",
  workType: "staj",
  workMode: "yerinde",
  tasks: [],
  requirements: [],
  preferred: [],
  deadline: "",
};

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

export function JobForm({ editing }: { editing?: Job }) {
  const router = useRouter();
  const { state } = useDemo();
  const company = state.companies.find((c) => c.id === state.employerCompanyId);
  const [d, setD] = useState<JobDraft>(editing ? { ...editing } : empty);
  const [text, setText] = useState({
    tasks: (editing?.tasks ?? []).join("\n"),
    requirements: (editing?.requirements ?? []).join("\n"),
    preferred: (editing?.preferred ?? []).join("\n"),
  });
  const [preview, setPreview] = useState(false);

  const draft: JobDraft = {
    ...d,
    tasks: lines(text.tasks),
    requirements: lines(text.requirements),
    preferred: lines(text.preferred),
    deadline: d.deadline || undefined,
  };
  const valid = draft.title.trim() && draft.city.trim() && draft.tasks.length > 0 && draft.requirements.length > 0;

  const fillSample = () => {
    const s = sampleJobDraft();
    setD(s);
    setText({ tasks: s.tasks.join("\n"), requirements: s.requirements.join("\n"), preferred: s.preferred.join("\n") });
  };

  const save = (publish: boolean) => {
    if (editing) {
      update((s) => {
        const u = updateJob(s, editing.id, draft);
        return publish ? setJobStatus(u, editing.id, "yayinda") : u;
      });
    } else {
      update((s) => createJob(s, draft, publish ? "yayinda" : "taslak").state);
    }
    router.push("/isveren");
  };

  if (preview)
    return (
      <div className="max-w-3xl">
        <Mono>Önizleme · adaylar ilanı böyle görecek</Mono>
        <Card className="mt-3">
          <h2 className="font-display text-2xl font-bold">{draft.title}</h2>
          <p className="mt-1 text-soluk">
            {company?.name} · {draft.city} · {WORK_TYPE[draft.workType]} · {WORK_MODE[draft.workMode]}
            {draft.deadline && ` · Son başvuru ${fmtDate(draft.deadline)}`}
          </p>
          <h3 className="mt-4 font-semibold">Görevler</h3>
          <ul className="mt-1 list-inside list-disc text-sm">{draft.tasks.map((t) => <li key={t}>{t}</li>)}</ul>
          <h3 className="mt-4 font-semibold">Zorunlu şartlar</h3>
          <ul className="mt-1 list-inside list-disc text-sm">{draft.requirements.map((t) => <li key={t}>{t}</li>)}</ul>
          {draft.preferred.length > 0 && (
            <>
              <h3 className="mt-4 font-semibold">Tercih edilenler</h3>
              <ul className="mt-1 list-inside list-disc text-sm">{draft.preferred.map((t) => <li key={t}>{t}</li>)}</ul>
            </>
          )}
          <p className="mt-4 text-sm text-soluk">Başvuru yöntemi: ProofCV üzerinden</p>
        </Card>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => save(true)}>Yayımla</Button>
          <Button variant="ikincil" onClick={() => save(false)}>
            Taslak olarak kaydet
          </Button>
          <Button variant="sade" onClick={() => setPreview(false)}>
            Düzenlemeye dön
          </Button>
        </div>
      </div>
    );

  return (
    <form
      className="max-w-3xl space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        setPreview(true);
      }}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Badge tone="petrol">{company?.name}</Badge>
        {!editing && (
          <Button type="button" variant="ikincil" onClick={fillSample} className="ml-auto">
            Örnek ilanı doldur
          </Button>
        )}
      </div>
      <Field label="Pozisyon">
        <input className={inputCls} value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} placeholder="Örneğin: Ebelik Stajı" required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sektör">
          <input className={inputCls} value={d.sector} onChange={(e) => setD({ ...d, sector: e.target.value })} />
        </Field>
        <Field label="Şehir">
          <input className={inputCls} value={d.city} onChange={(e) => setD({ ...d, city: e.target.value })} required />
        </Field>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Çalışma türü</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(WORK_TYPE) as WorkType[]).map((t) => (
            <Chip key={t} on={d.workType === t} onClick={() => setD({ ...d, workType: t })}>{WORK_TYPE[t]}</Chip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Çalışma biçimi</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(WORK_MODE) as WorkMode[]).map((t) => (
            <Chip key={t} on={d.workMode === t} onClick={() => setD({ ...d, workMode: t })}>{WORK_MODE[t]}</Chip>
          ))}
        </div>
      </fieldset>
      <Field label="Görevler" hint="Her satıra bir görev.">
        <textarea className={inputCls} rows={4} value={text.tasks} onChange={(e) => setText({ ...text, tasks: e.target.value })} required />
      </Field>
      <Field label="Zorunlu şartlar" hint="Her satıra bir şart.">
        <textarea className={inputCls} rows={3} value={text.requirements} onChange={(e) => setText({ ...text, requirements: e.target.value })} required />
      </Field>
      <Field label="Tercih edilen nitelikler" hint="İsteğe bağlı.">
        <textarea className={inputCls} rows={2} value={text.preferred} onChange={(e) => setText({ ...text, preferred: e.target.value })} />
      </Field>
      <Field label="Son başvuru tarihi" hint="İsteğe bağlı.">
        <input type="date" className={inputCls} value={d.deadline ?? ""} onChange={(e) => setD({ ...d, deadline: e.target.value })} />
      </Field>
      <Button type="submit" disabled={!valid}>
        Önizle
      </Button>
    </form>
  );
}
