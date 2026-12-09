"use client";
// SAHİBİ: Kişi 2 (Kerem) · "Başvur" penceresi (S-32, A2-05).
// Aday hangi CV sürümünü göndereceğini seçer; işveren yalnızca bu sürümü görür. Gönderilen sürüm sonradan değişmez.
import { CheckCircle2, FileText, Loader2, Send, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { Badge, Button, ButtonLink, Field, Notice, inputCls } from "@/components/ui";
import { fmtDateTime } from "@/lib/labels";
import { applyToJob } from "@/lib/server/basvuru";
import type { CvRecord, CvVersionSummary, Job } from "@/lib/types";

export type VersionGroup = { cv: CvRecord; versions: CvVersionSummary[]; recommended?: boolean };

export function BasvurDialog({ job, groups, open, onClose }: { job: Job; groups: VersionGroup[]; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const first = groups[0]?.versions[0]?.id ?? "";
  const [selected, setSelected] = useState(first);
  const [letter, setLetter] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const requestId = useRef<string | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const chosen = groups.flatMap((g) => g.versions).find((v) => v.id === selected);

  function submit() {
    if (!selected) return;
    setError("");
    requestId.current ??= crypto.randomUUID();
    start(async () => {
      try {
        const r = await applyToJob({ jobId: job.id, versionId: selected, requestId: requestId.current!, coverLetter: letter });
        if (r.ok) {
          setSent(chosen ? `${chosen.label} sürüm ${chosen.versionNo}` : "Seçtiğin sürüm");
          requestId.current = null;
        } else {
          setError(r.error);
          requestId.current = null;
        }
      } catch {
        setError("Bağlantı kesildi. Tekrar dene; başvurun iki kez gönderilmez.");
      }
    });
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="basvur-baslik"
      className="m-auto w-[min(560px,calc(100vw-24px))] rounded-2xl border border-cizgi bg-yuzey p-0 text-murekkep shadow-[0_40px_80px_-40px_rgba(19,35,46,.6)] backdrop:bg-murekkep/50 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex items-start gap-3 border-b border-cizgi px-5 py-4">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] uppercase tracking-wider text-soluk">Başvur</p>
          <h2 id="basvur-baslik" className="break-words font-display text-xl font-bold">{job.title}</h2>
          <p className="text-sm text-soluk">{job.companyName}</p>
        </div>
        <button type="button" onClick={onClose} className="rounded-lg p-2 text-soluk hover:bg-kagit hover:text-murekkep" aria-label="Pencereyi kapat">
          <X size={18} aria-hidden />
        </button>
      </div>

      {sent ? (
        <div className="px-5 py-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-uyum-acik text-uyum"><CheckCircle2 size={28} aria-hidden /></span>
          <p className="mt-4 font-display text-2xl font-bold" role="status">Başvurun gönderildi</p>
          <p className="mt-1 text-soluk">Gönderilen CV: <strong className="text-murekkep">{sent}</strong>. Bu sürüm sonradan değişmez; CV’ni güncellesen de işveren bunu görür.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/aday/basvurular">Başvurularım’a git</ButtonLink>
            <Button variant="ikincil" onClick={onClose}>Kapat</Button>
          </div>
        </div>
      ) : !groups.length ? (
        <div className="px-5 py-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-kagit text-petrol"><FileText size={22} aria-hidden /></span>
          <p className="mt-3 font-display text-lg font-bold">Önce CV’ni oluştur</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-soluk">Başvuruda işverene kaydedilmiş bir CV sürümü gönderilir. Formu doldurup kaydetmen yeterli.</p>
          <ButtonLink href={`/aday/cv/duzenle?ilan=${job.id}`} className="mt-4">İlana özel CV hazırla</ButtonLink>
          <p className="mt-2 text-sm"><Link className="font-semibold text-petrol hover:underline underline-offset-4" href="/aday/cv/duzenle">veya ana CV’ni oluştur</Link></p>
        </div>
      ) : (
        <form
          className="max-h-[70vh] overflow-y-auto px-5 py-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <fieldset>
            <legend className="text-sm font-semibold">Hangi CV sürümünü göndereceksin?</legend>
            <div className="mt-2 grid gap-3">
              {groups.map((g) => (
                <div key={g.cv.id} role="group" aria-label={g.cv.label} className="rounded-xl border border-cizgi">
                  <div className="flex flex-wrap items-center gap-2 border-b border-cizgi bg-kagit/60 px-3 py-2">
                    <span className="text-sm font-semibold">{g.cv.label}</span>
                    {g.recommended && <Badge tone="fosfor">Bu ilan için hazırlandı</Badge>}
                    {g.cv.isMain && <Badge>Ana CV</Badge>}
                  </div>
                  <ul className="divide-y divide-cizgi">
                    {g.versions.map((v, i) => (
                      <li key={v.id}>
                        <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 hover:bg-kagit/60">
                          <input type="radio" name="surum" value={v.id} checked={selected === v.id} onChange={() => setSelected(v.id)} className="h-4 w-4 accent-[var(--color-petrol)]" />
                          <span className="min-w-0 flex-1 text-sm">
                            <span className="font-medium">Sürüm {v.versionNo}</span>
                            {i === 0 && <span className="text-soluk"> · en güncel</span>}
                            <span className="block text-xs text-soluk">{fmtDateTime(v.createdAt)}</span>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </fieldset>
          <div className="mt-4">
            <Field label="Ön yazı (isteğe bağlı)" hint={`${letter.length}/3000 · İşveren başvurunla birlikte görür.`}>
              <textarea className={inputCls} rows={4} maxLength={3000} value={letter} onChange={(e) => setLetter(e.target.value)} placeholder="Neden bu ilana başvurduğunu kısaca yazabilirsin." />
            </Field>
          </div>
          <Notice tone="bilgi" className="mt-4">İşveren yalnızca seçtiğin sürümü ve ön yazını görür; diğer sürümlerini, notlarını ve takip listeni göremez.</Notice>
          {error && <Notice tone="hata" className="mt-3">{error}</Notice>}
          <div className="mt-4 flex flex-wrap justify-end gap-2 pb-1">
            <Button type="button" variant="ikincil" onClick={onClose}>Vazgeç</Button>
            <Button type="submit" disabled={pending || !selected} aria-busy={pending}>
              {pending ? <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Send size={16} aria-hidden />}
              {pending ? "Gönderiliyor…" : "Başvuruyu gönder"}
            </Button>
          </div>
        </form>
      )}
    </dialog>
  );
}
