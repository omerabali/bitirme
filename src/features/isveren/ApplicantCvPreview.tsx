// SAHİBİ: Kişi 3 (Murat) · Başvuruda gönderilen CV sürümü (yalnızca o sürüm; K-12).
import { CvPreview } from "@/components/CvPreview";
import { Badge } from "@/components/ui";
import type { Application } from "@/lib/types";

export function ApplicantCvPreview({ application }: { application: Application }) {
  if (!application.cv) {
    return <p className="rounded-[10px] border border-cizgi bg-yuzey p-6 text-sm text-soluk">Gönderilen CV sürümü okunamadı.</p>;
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="kursun">Gönderilen sürüm · {application.cv.label} sürüm {application.cv.version}</Badge>
        <span className="text-xs text-soluk">Aday CV’sini sonradan güncellese de bu sürüm değişmez.</span>
      </div>
      <CvPreview cv={application.cv} highlight={null} />
    </div>
  );
}
