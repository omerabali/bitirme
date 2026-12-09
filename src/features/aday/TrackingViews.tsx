"use client";
// SAHİBİ: Kişi 2 (Kerem) · Başvurularım tablo ve kanban görünümleri (S-28, A2-02).
// Platform başvurusunda durumu işveren yönetir; aday not yazar ve arşivler. Başvurusuz kayıt silinebilir.
import { Archive, ArchiveRestore, BriefcaseBusiness, CalendarClock, Loader2, StickyNote, Trash2 } from "lucide-react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useState, useTransition } from "react";
import { EmptyState } from "@/components/kit";
import { CountUp, EASE, Isaret, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button, ButtonLink, Card, inputCls } from "@/components/ui";
import { fmtDateTime, TRACK_STATUS } from "@/lib/labels";
import type { Job, TrackingRecord, TrackStatus } from "@/lib/types";
import { interactiveInput, textLink } from "./presentation";
import { removeTracking, setArchived, setTrackingNote, setTrackingStatus } from "./sunucu";

export type TrackingItem = { record: TrackingRecord; job?: Job };
const statuses = Object.keys(TRACK_STATUS) as TrackStatus[];
const tone: Record<TrackStatus, "notr" | "kursun" | "isaret" | "uyum"> = {
  kaydedildi: "notr",
  hazirlaniyor: "kursun",
  basvuruldu: "kursun",
  mulakat: "isaret",
  sonuclandi: "uyum",
};

function useAction() {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setError("");
    start(async () => {
      const r = await fn();
      if (!r.ok) setError(r.error ?? "İşlem tamamlanamadı, tekrar dene.");
    });
  };
  return { pending, error, run };
}

function JobName({ item }: { item: TrackingItem }) {
  return item.job ? (
    <>
      <Link href={"/aday/ilan/" + item.job.id} className={textLink + " break-words"}>{item.job.title}</Link>
      <p className="break-words text-xs text-soluk">{item.job.companyName}</p>
      {item.job.status !== "yayinda" && <span className="mt-1 inline-block"><Badge tone="eksik">İlan kapandı</Badge></span>}
    </>
  ) : <p className="font-semibold">İlan artık erişilebilir değil</p>;
}

/** Başvurunun yolculuğu: beş aşama, geçilenler dolu */
function Sira({ status }: { status: TrackStatus }) {
  const idx = statuses.indexOf(status);
  return (
    <span className="flex items-center gap-1" aria-hidden title={`${idx + 1}/${statuses.length}: ${TRACK_STATUS[status]}`}>
      {statuses.map((s, i) => <Isaret key={s} dolu={i <= idx} size={10} delay={0.04 * i} />)}
    </span>
  );
}

function Status({ item }: { item: TrackingItem }) {
  const { pending, error, run } = useAction();
  const r = item.record;
  if (r.applicationId) {
    return (
      <div className="grid gap-1">
        <span className="flex flex-wrap items-center gap-2"><Badge tone={tone[r.status]}>{TRACK_STATUS[r.status]}</Badge><Sira status={r.status} /></span>
        <span className="text-xs text-soluk">İşveren günceller</span>
        {r.interviewAt && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-murekkep">
            <CalendarClock size={13} aria-hidden /> Mülakat {fmtDateTime(r.interviewAt)}
          </span>
        )}
      </div>
    );
  }
  return (
    <div className="grid gap-1">
      <select
        aria-label={(item.job?.title ?? "İlan") + " takip durumu"}
        className={inputCls + interactiveInput + " min-w-0"}
        value={r.status}
        disabled={pending}
        onChange={(e) => run(() => setTrackingStatus(r.id, e.target.value as TrackStatus))}
      >
        <option value="kaydedildi">Kaydedildi</option>
        <option value="hazirlaniyor">Hazırlanıyor</option>
      </select>
      {error && <span role="alert" className="text-xs text-hata">{error}</span>}
    </div>
  );
}

function Version({ record }: { record: TrackingRecord }) {
  return record.cvVersionLabel ? <span className="break-words">{record.cvVersionLabel}</span> : <span className="text-soluk">—</span>;
}

function Actions({ item }: { item: TrackingItem }) {
  const r = item.record;
  const { pending, error, run } = useAction();
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState(r.note ?? "");
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-1">
        <Button variant="sade" className="!px-2 text-xs" aria-expanded={noteOpen} onClick={() => setNoteOpen((o) => !o)}>
          <StickyNote size={14} aria-hidden /> {r.note ? "Notu düzenle" : "Not ekle"}
        </Button>
        <Button variant="sade" className="!px-2 text-xs" disabled={pending} onClick={() => run(() => setArchived(r.id, !r.archived))}>
          {r.archived ? <ArchiveRestore size={14} aria-hidden /> : <Archive size={14} aria-hidden />} {r.archived ? "Arşivden çıkar" : "Arşivle"}
        </Button>
        {!r.applicationId && (
          <Button variant="sade" className="!px-2 text-xs !text-eksik" disabled={pending} onClick={() => run(() => removeTracking(r.id))}>
            <Trash2 size={14} aria-hidden /> Kaldır
          </Button>
        )}
        {pending && <Loader2 size={14} className="animate-spin self-center text-soluk motion-reduce:animate-none" aria-label="Kaydediliyor" />}
      </div>
      {r.note && !noteOpen && <p className="break-words rounded-md bg-kagit px-2 py-1 text-xs text-soluk">{r.note}</p>}
      {noteOpen && (
        <form
          className="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              const res = await setTrackingNote(r.id, note);
              if (res.ok) setNoteOpen(false);
              return res;
            });
          }}
        >
          <textarea className={inputCls + " text-xs"} rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} aria-label="Kendi notun (yalnızca sen görürsün)" placeholder="Yalnızca sen görürsün" />
          <Button type="submit" variant="ikincil" className="justify-self-start !py-1.5 text-xs" disabled={pending}>Notu kaydet</Button>
        </form>
      )}
      {error && <span role="alert" className="text-xs text-hata">{error}</span>}
    </div>
  );
}

function TrackingCard({ item }: { item: TrackingItem }) {
  return (
    <Card className={"grid min-w-0 gap-3 !p-3 text-sm" + (item.record.archived ? " opacity-70" : "")}>
      <div><JobName item={item} /></div>
      <Status item={item} />
      <p className="text-xs text-soluk">Gönderilen CV · <Version record={item.record} /></p>
      <Actions item={item} />
    </Card>
  );
}

export function TrackingTable({ items }: { items: TrackingItem[] }) {
  const reduce = useReducedMotion();
  return (
    <>
      <Stagger className="grid gap-3 md:hidden" role="list">
        {items.map((item) => <StaggerItem key={item.record.id} role="listitem"><TrackingCard item={item} /></StaggerItem>)}
      </Stagger>
      <div className="hidden rounded-[10px] border border-cizgi bg-yuzey md:block">
        <table className="w-full table-fixed text-left text-sm">
          <thead className="border-b border-form-cizgi bg-form-acik/50 text-xs font-semibold text-form-murekkep">
            <tr>
              <th scope="col" className="w-[30%] p-3">İlan</th>
              <th scope="col" className="w-[18%] p-3">Durum</th>
              <th scope="col" className="w-[20%] p-3">Gönderilen CV sürümü</th>
              <th scope="col" className="p-3">Not ve işlemler</th>
            </tr>
          </thead>
          <motion.tbody initial={reduce ? false : "hidden"} animate="visible" variants={{ visible: { transition: { staggerChildren: reduce ? 0 : 0.05 } } }}>
            {items.map((item) => (
              <motion.tr key={item.record.id} className={"border-b border-cizgi align-top last:border-0 hover:bg-kagit/50" + (item.record.archived ? " opacity-70" : "")}
                variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: reduce ? 0 : 0.35, ease: EASE } } }}>
                <td className="p-3"><JobName item={item} /></td>
                <td className="p-3"><Status item={item} /></td>
                <td className="p-3"><Version record={item.record} /></td>
                <td className="p-3"><Actions item={item} /></td>
              </motion.tr>
            ))}
          </motion.tbody>
        </table>
      </div>
    </>
  );
}

export function TrackingBoard({ items }: { items: TrackingItem[] }) {
  return (
    <Stagger className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {statuses.map((status) => {
        const entries = items.filter(({ record }) => record.status === status);
        return (
          <StaggerItem key={status} className="min-w-0">
            <section className="grid content-start gap-3 rounded-[10px] border border-form-cizgi bg-form-acik/40 p-3" aria-label={TRACK_STATUS[status]}>
              <h2 className="flex flex-wrap items-center gap-2 font-display text-base font-bold">
                <span className="grid h-5 w-5 place-items-center rounded-full border-[1.5px] border-form text-[10px] font-bold text-form-murekkep" aria-hidden>{String.fromCharCode(65 + statuses.indexOf(status))}</span>
                {TRACK_STATUS[status]} <span className="ml-auto text-sm text-soluk"><CountUp value={entries.length} /></span>
              </h2>
              {entries.length ? entries.map((item) => <TrackingCard key={item.record.id} item={item} />) : (
                <div className="[&_a]:text-xs [&_div.grid]:px-2 [&_div.grid]:py-4">
                  <EmptyState icon={BriefcaseBusiness} title="Kayıt yok" text="Durum değiştiğinde ilan burada görünür." action={<ButtonLink href="/aday/ilanlar" variant="sade">İlanlara göz at</ButtonLink>} />
                </div>
              )}
            </section>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}
