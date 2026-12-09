"use client";
// SAHİBİ: Kişi 2 (Kerem) · "Başvuru hazırla" (S-25, A2-06). v0.2'de öneri akışı örnektir (model v0.5'te);
// kabul edilen öneri ilana özel CV'nin YENİ sürümü olarak kaydedilir, ana CV değişmez.
import { FilePenLine } from "lucide-react";
import { useRef, useState } from "react";
import { SectionCard } from "@/components/kit";
import { Badge, ButtonLink, Notice } from "@/components/ui";
import { saveCvVersion } from "@/lib/server/cv";
import type { CvData, CvRecord, Job } from "@/lib/types";
import { CvFindingFlow } from "./CvFindingFlow";
import { OnYaziOrnegi } from "./OnYaziOrnegi";

export function PreparationPreview({ job, base, tailored }: { job: Job; base: CvData | null; tailored?: CvRecord }) {
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState<string | null>(null);
  const requestId = useRef<string | null>(null);
  const experience = base?.experience[0];
  const before = experience?.bullets[0] ?? base?.summary ?? "";

  async function accept(text: string) {
    if (!base) return false;
    const content = experience
      ? { ...base, experience: base.experience.map((e) => (e.id === experience.id ? { ...e, bullets: [text, ...e.bullets.slice(1)] } : e)) }
      : { ...base, summary: text };
    requestId.current ??= crypto.randomUUID();
    const r = await saveCvVersion({
      content,
      requestId: requestId.current,
      cvId: tailored?.id,
      jobId: tailored ? undefined : job.id,
      reason: "oneri",
    });
    requestId.current = null;
    if (r.ok) setSaved(`${r.data.label} sürüm ${r.data.versionNo}`);
    return r.ok;
  }

  return (
    <SectionCard title="Başvuru hazırla" action={<Badge>Öneri akışı örnek</Badge>}>
      <p className="text-sm text-soluk">
        Bu ilana özel bir CV hazırla. Ana CV’n değişmez; ilana özel CV’nin her kaydı ayrı bir sürümdür ve başvururken seçebilirsin.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <ButtonLink href={tailored ? `/aday/cv/duzenle?cv=${tailored.id}` : `/aday/cv/duzenle?ilan=${job.id}`}>
          <FilePenLine size={16} aria-hidden /> {tailored ? `“${tailored.label}” düzenle` : "İlana özel CV’yi elle hazırla"}
        </ButtonLink>
      </div>
      {saved && <Notice tone="basari" className="mt-3">Kaydedildi · {saved}. Başvururken bu sürümü seçebilirsin.</Notice>}
      {base ? (
        <CvFindingFlow
          key={attempt}
          before={before}
          question="Bu ilandaki görevlerle ilgili hangi deneyimini öne çıkarmak istersin?"
          onAccept={accept}
          onRetry={() => setAttempt((n) => n + 1)}
          acceptedMessage="Kabul edildi. Öneri ilana özel CV’nin yeni sürümü olarak kaydedildi."
        />
      ) : (
        <Notice tone="uyari" className="mt-3">Öneri için önce ana CV’ni oluştur.</Notice>
      )}
      {base && <OnYaziOrnegi job={job} cv={base} />}
    </SectionCard>
  );
}
