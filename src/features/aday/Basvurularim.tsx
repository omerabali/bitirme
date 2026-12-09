"use client";
// SAHİBİ: Kişi 2 (Kerem) · Başvurularım (S-28)
import { Archive, ClipboardList, Columns3, Table2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { EmptyState, PageHeader } from "@/components/kit";
import { EASE, FadeIn } from "@/components/motion";
import { Button, ButtonLink } from "@/components/ui";
import { TrackingBoard, TrackingTable, type TrackingItem } from "./TrackingViews";

export function Basvurularim({ items }: { items: TrackingItem[] }) {
  const [view, setView] = useState<"table" | "board">("table");
  const [showArchived, setShowArchived] = useState(false);
  const reduce = useReducedMotion();
  const archived = items.filter((i) => i.record.archived).length;
  const visible = items.filter((i) => showArchived || !i.record.archived);

  return (
    <FadeIn className="max-sm:[&>div:first-child>div:first-child]:basis-full">
      <PageHeader
        title="Başvurularım"
        description="Kaydettiğin ilanlar ve başvuruların. Platform başvurularının durumu işveren güncelledikçe burada değişir."
        actions={items.length > 0 && (
          <div role="group" aria-label="Başvuru görünümü" className="flex flex-wrap gap-2">
            <Button variant={view === "table" ? "birincil" : "ikincil"} aria-pressed={view === "table"} onClick={() => setView("table")}><Table2 size={16} aria-hidden /> Tablo</Button>
            <Button variant={view === "board" ? "birincil" : "ikincil"} aria-pressed={view === "board"} onClick={() => setView("board")}><Columns3 size={16} aria-hidden /> Kanban</Button>
          </div>
        )}
      />
      {archived > 0 && (
        <div className="mb-4">
          <Button variant="sade" aria-pressed={showArchived} onClick={() => setShowArchived((s) => !s)}>
            <Archive size={16} aria-hidden /> {showArchived ? "Arşivi gizle" : `Arşivi göster (${archived})`}
          </Button>
        </div>
      )}
      {visible.length ? (
        <AnimatePresence initial={false} mode="wait">
          <motion.div key={view} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}>
            {view === "table" ? <TrackingTable items={visible} /> : <TrackingBoard items={visible} />}
          </motion.div>
        </AnimatePresence>
      ) : (
        <EmptyState icon={ClipboardList} title={items.length ? "Arşiv dışında kayıt yok" : "Henüz kayıt yok"}
          text="İlgini çeken ilanı kaydet veya başvur; durumunu buradan takip et."
          action={<ButtonLink href="/aday/ilanlar">İlanlara git</ButtonLink>} />
      )}
    </FadeIn>
  );
}
