"use client";
// SAHİBİ: Kişi 2 (aday paneli) · İlana özel ön yazı örneği. Gerçek üretim 2. dönemde AI ile; şimdilik CV ve ilan verisinden şablonla kurulur.

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { FadeIn } from "@/components/motion";
import { Badge, Button } from "@/components/ui";
import { tokens } from "@/lib/match";
import type { CvData, Job } from "@/lib/types";

const TUR: Record<Job["workType"], string> = { staj: "staj", "tam-zamanli": "tam zamanlı", "yari-zamanli": "yarı zamanlı" };

// Her ilanda geçebilen genel kelimeler (kök hâli) örtüşme sayılmaz
const GENEL = new Set(["staj", "stajy", "deste", "görev", "ekip", "ekibe", "çalış", "yapma", "olmak", "öğren", "bilgi", "temel", "deney", "takip", "yarı", "zaman", "bölüm", "öğrenc"]);

/** Cümle içine alınan ifadenin ilk harfini küçültür; "REST API" gibi kısaltmalara dokunmaz. */
function cumleIci(t: string): string {
  const ilk = t.split(" ")[0] ?? "";
  if (ilk.length > 1 && ilk === ilk.toLocaleUpperCase("tr-TR")) return t;
  return t.charAt(0).toLocaleLowerCase("tr-TR") + t.slice(1);
}

export function onYaziMetni(job: Job, cv: CvData): string[] {
  const ad = cv.personal.fullName || "Aday";
  const okul = cv.education[0];
  const ilanTok = tokens([job.title, job.sector, ...job.tasks, ...job.requirements, ...job.preferred].join(" ")).filter((t) => !GENEL.has(t));
  const ortakMi = (metin: string) => tokens(metin).some((t) => !GENEL.has(t) && ilanTok.includes(t));
  // Deneyim ve beceriler ilanla örtüşüyorsa öne çıkarılır; örtüşmüyorsa ön yazı bunu iddia etmez
  const deneyim = cv.experience.find((e) => ortakMi(`${e.title} ${e.bullets.join(" ")}`));
  const beceriler = cv.skills.filter(ortakMi).slice(0, 2).map(cumleIci);
  const gorev = job.tasks[0] ? cumleIci(job.tasks[0]) : undefined;

  const giris = `${job.companyName} bünyesindeki ${job.title} ${TUR[job.workType]} ilanına başvurmak istiyorum.${
    okul ? ` ${okul.school} ${okul.department} bölümündeyim.` : ""
  }`;
  const orta = deneyim
    ? `${deneyim.company} kurumundaki ${deneyim.title} deneyimimde ${cumleIci(deneyim.bullets[0]?.replace(/\.$/, "") ?? "sorumluluk aldım")}.${
        gorev ? ` İlanda belirttiğiniz “${gorev}” görevinde bu deneyimi doğrudan kullanabilirim.` : ""
      }`
    : `Bu alanda henüz doğrudan iş deneyimim yok; ${gorev ? `ilanda belirttiğiniz “${gorev}” gibi görevleri` : "bu görevleri"} ekibinizin yanında öğrenmeye ve kısa sürede sorumluluk almaya hazırım.`;
  const kapanisHam = `${beceriler.length ? `${beceriler.join(" ve ")} konusundaki becerilerimle` : "Düzenli ve öğrenmeye açık çalışma biçimimle"} ekibinize katkı sağlayacağıma inanıyorum. Görüşme fırsatı için şimdiden teşekkür ederim.`;
  const kapanis = kapanisHam.charAt(0).toLocaleUpperCase("tr-TR") + kapanisHam.slice(1);
  return ["Sayın işe alım ekibi,", giris, orta, kapanis, `Saygılarımla,\n${ad}`];
}

export function OnYaziOrnegi({ job, cv }: { job: Job; cv: CvData }) {
  const [kopyalandi, setKopyalandi] = useState(false);
  const paragraflar = onYaziMetni(job, cv);

  async function kopyala() {
    try {
      await navigator.clipboard.writeText(paragraflar.join("\n\n"));
      setKopyalandi(true);
      setTimeout(() => setKopyalandi(false), 2000);
    } catch {
      setKopyalandi(false);
    }
  }

  return (
    <FadeIn>
      <div className="mt-5 rounded-[10px] border border-cizgi bg-kagit/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-base font-bold">Örnek ön yazı</p>
          <Badge>Örnek akış</Badge>
        </div>
        <div className="mt-3 space-y-2.5 break-words text-sm leading-relaxed">
          {paragraflar.map((p, i) => (
            <p key={i} className="whitespace-pre-line">{p}</p>
          ))}
        </div>
        <Button variant="ikincil" className="mt-4" onClick={kopyala} aria-live="polite">
          {kopyalandi ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
          {kopyalandi ? "Kopyalandı" : "Kopyala"}
        </Button>
      </div>
    </FadeIn>
  );
}
