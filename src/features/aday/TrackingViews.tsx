"use client";

import { BriefcaseBusiness } from "lucide-react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { EmptyState } from "@/components/kit";
import { CountUp, EASE, Stagger, StaggerItem } from "@/components/motion";
import { ButtonLink, Card, inputCls } from "@/components/ui";
import { TRACK_STATUS } from "@/lib/labels";
import type { Job, TrackingRecord, TrackStatus } from "@/lib/types";
import { exampleName, interactiveInput, textLink } from "./presentation";

export type TrackingItem = { record: TrackingRecord; job?: Job; draftLabel?: string };
type ChangeStatus = (jobId: string, status: TrackStatus) => void;
const statuses = Object.keys(TRACK_STATUS) as TrackStatus[];

function JobName({ item }: { item: TrackingItem }) {
  return item.job ? (
    <>
      <Link href={"/aday/ilan/" + item.job.id} className={textLink + " break-words"}>{item.job.title}</Link>
      <p className="break-words text-xs text-soluk">{exampleName(item.job.companyName)}</p>
    </>
  ) : <p className="font-semibold">İlan artık erişilebilir değil</p>;
}

function StatusSelect({ item, onChange }: { item: TrackingItem; onChange: ChangeStatus }) {
  return (
    <select aria-label={(item.job?.title ?? "İlan") + " başvuru durumu"} className={inputCls + interactiveInput + " min-w-0"}
      value={item.record.status} onChange={(event) => onChange(item.record.jobId, event.target.value as TrackStatus)}>
      {statuses.map((status) => <option key={status} value={status}>{TRACK_STATUS[status]}</option>)}
    </select>
  );
}

function Version({ item }: { item: TrackingItem }) {
  if (item.record.cvVersionLabel) return <span className="break-words">{item.record.cvVersionLabel}</span>;
  if (item.draftLabel) return <span className="break-words">Taslak · {item.draftLabel}</span>;
  return <span>—</span>;
}

function TrackingCard({ item, onChange }: { item: TrackingItem; onChange: ChangeStatus }) {
  return (
    <Card className="grid min-w-0 gap-3 !p-3 text-sm">
      <div><JobName item={item} /></div>
      <p className="text-xs text-soluk">{item.job ? (item.job.sourceType === "platform" ? "ProofCV" : "Dış kaynak") : "Kaynak bilinmiyor"}</p>
      <StatusSelect item={item} onChange={onChange} />
      <p className="text-xs text-soluk">CV sürümü · <Version item={item} /></p>
    </Card>
  );
}

export function TrackingTable({ items, onChange }: { items: TrackingItem[]; onChange: ChangeStatus }) {
  const reduce = useReducedMotion();
  return (
    <>
      <Stagger className="grid gap-3 md:hidden" role="list">
        {items.map((item) => <StaggerItem key={item.record.id} role="listitem"><TrackingCard item={item} onChange={onChange} /></StaggerItem>)}
      </Stagger>
      <div className="hidden rounded-xl border border-cizgi bg-yuzey md:block">
        <table className="w-full table-fixed text-left text-sm">
          <thead className="border-b border-cizgi text-soluk">
            <tr>
              <th scope="col" className="w-[33%] p-3">İlan</th><th scope="col" className="w-[16%] p-3">Kaynak</th>
              <th scope="col" className="w-[26%] p-3">Durum</th><th scope="col" className="p-3">Gönderilen CV sürümü</th>
            </tr>
          </thead>
          <motion.tbody initial={reduce ? false : "hidden"} animate="visible" variants={{ visible: { transition: { staggerChildren: reduce ? 0 : 0.05 } } }}>
            {items.map((item) => (
              <motion.tr key={item.record.id} className="border-b border-cizgi last:border-0 hover:bg-kagit"
                variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: reduce ? 0 : 0.35, ease: EASE } } }}>
                <td className="p-3"><JobName item={item} /></td>
                <td className="p-3">{item.job ? (item.job.sourceType === "platform" ? "ProofCV" : "Dış kaynak") : "—"}</td>
                <td className="p-3"><StatusSelect item={item} onChange={onChange} /></td>
                <td className="p-3 text-soluk"><Version item={item} /></td>
              </motion.tr>
            ))}
          </motion.tbody>
        </table>
      </div>
    </>
  );
}

export function TrackingBoard({ items, onChange }: { items: TrackingItem[]; onChange: ChangeStatus }) {
  return (
    <Stagger className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {statuses.map((status) => {
        const entries = items.filter(({ record }) => record.status === status);
        return (
          <StaggerItem key={status} className="min-w-0">
            <section className="grid gap-3 rounded-xl border border-cizgi bg-kagit p-3">
              <h2 className="flex flex-wrap justify-between gap-2 font-display text-base font-bold">
                {TRACK_STATUS[status]} <span className="text-sm text-soluk"><CountUp value={entries.length} /></span>
              </h2>
              {entries.length ? entries.map((item) => <TrackingCard key={item.record.id} item={item} onChange={onChange} />) : (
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
