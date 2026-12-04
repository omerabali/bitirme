"use client";
// Ortak bileşen vitrini: ekip, panelleri kurarken hazır parçaları burada görür.
import { Bell, Briefcase, FileText, Inbox, LayoutDashboard, Send, Settings } from "lucide-react";
import { useState } from "react";
import { PublicShell } from "@/components/shell";
import { Avatar, EmptyState, PageHeader, SectionCard, SideLink, Skeleton, StatCard, hoverKart } from "@/components/kit";
import { FadeIn, ProgressBar, ScoreRing, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button, Chip } from "@/components/ui";

export default function Bilesenler() {
  const [k, setK] = useState(0);
  return (
    <PublicShell>
      <FadeIn key={k}>
        <PageHeader
          eyebrow="docs/TASARIM.md"
          title="Ortak bileşenler"
          description="Panelleri bu parçalarla kurun; hepsi aynı görünür ve aynı şekilde hareket eder."
          actions={<Button variant="ikincil" onClick={() => setK((x) => x + 1)}>Animasyonları tekrar oynat</Button>}
        />
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <nav className="space-y-1 rounded-xl border border-cizgi bg-yuzey p-3" aria-label="Örnek yan menü">
            <SideLink icon={LayoutDashboard} label="Panom" active />
            <SideLink icon={Briefcase} label="İlanlar" active={false} badge={<Badge tone="fosfor">3 yeni</Badge>} />
            <SideLink icon={FileText} label="CV Stüdyosu" active={false} />
            <SideLink icon={Send} label="Başvurularım" active={false} />
            <SideLink icon={Settings} label="Ayarlar" active={false} />
          </nav>
          <div className="space-y-6">
            <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StaggerItem><StatCard icon={Briefcase} label="Kaydedilen ilan" value={7} hint="Bu hafta +3" /></StaggerItem>
              <StaggerItem><StatCard icon={Send} label="Başvuru" value={4} /></StaggerItem>
              <StaggerItem><StatCard icon={FileText} label="Profil tamamlama" value={72} suffix="%" /></StaggerItem>
              <StaggerItem><StatCard icon={Bell} label="Kalan hak" value={2} hint="Yenilenme 7 Ocak" /></StaggerItem>
            </Stagger>
            <div className="grid gap-6 md:grid-cols-2">
              <SectionCard title="CV puanı" action={<Badge tone="petrol">ATS okunabilir</Badge>}>
                <div className="flex items-center gap-6">
                  <ScoreRing value={64} label="genel" />
                  <div className="flex-1 space-y-3 text-sm">
                    <div><div className="mb-1 flex justify-between"><span>Özet</span><span>48</span></div><ProgressBar value={48} tone="eksik" /></div>
                    <div><div className="mb-1 flex justify-between"><span>Deneyim</span><span>70</span></div><ProgressBar value={70} /></div>
                    <div><div className="mb-1 flex justify-between"><span>Eğitim</span><span>85</span></div><ProgressBar value={85} tone="uyum" /></div>
                  </div>
                </div>
              </SectionCard>
              <SectionCard title="Kartlar, avatar, chip">
                <div className={`flex items-center gap-3 rounded-xl border border-cizgi p-4 ${hoverKart}`}>
                  <Avatar name="Çankaya Doğum Merkezi (örnek)" />
                  <div>
                    <p className="font-semibold">Ebelik Stajı (Doğumhane)</p>
                    <p className="text-sm text-soluk">Ankara · Staj</p>
                  </div>
                  <Badge tone="uyum">✓ 2/3 şart</Badge>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Chip on>Staj</Chip>
                  <Chip on={false}>Tam zamanlı</Chip>
                  <Chip on={false}>Uzaktan</Chip>
                </div>
                <div className="mt-4 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </SectionCard>
            </div>
            <EmptyState icon={Inbox} title="Henüz başvurun yok" text="Bir ilanı kaydedip başvuru hazırladığında burada takip edebilirsin." action={<Button>İlanlara göz at</Button>} />
          </div>
        </div>
      </FadeIn>
    </PublicShell>
  );
}
