import type { CandidateProfile } from "@/lib/types";

type ProfilAdimi = { label: string; complete: (profile: CandidateProfile) => boolean };
type Etkinlik = { id: string; title: string; description: string; date: string };
type CvOnerisi = { exampleAnswer?: string; suggested?: string };

export const profilAdimlari: ProfilAdimi[] = [
  { label: "Ad soyad", complete: (p) => Boolean(p.fullName.trim()) },
  { label: "E-posta", complete: (p) => Boolean(p.email.trim()) },
  { label: "Hedef pozisyon", complete: (p) => Boolean(p.targetRole.trim()) },
  { label: "Şehir", complete: (p) => Boolean(p.city.trim()) },
  { label: "Çalışma türü", complete: (p) => p.workTypes.length > 0 },
];

export const ornekEtkinlikler: Etkinlik[] = [
  { id: "analiz", title: "Örnek CV analizi hazırlandı", description: "Genel puan ve iyileştirme önerileri eklendi.", date: "2026-12-04" },
  { id: "cv", title: "Ana CV oluşturuldu", description: "Eğitim, staj ve beceri bilgileri eklendi.", date: "2026-12-03" },
];

export const cvOnerileri: Record<string, CvOnerisi> = {
  "f-1": { suggested: "Ankara’da ebelik stajı arayan 4. sınıf ebelik öğrencisiyim. Doğumhane ve aile sağlığı merkezi stajlarında deneyim kazandım." },
  "f-2": {
    exampleAnswer: "Doğumhanede hasta kabulünde kimlik ve randevu bilgilerini sisteme girdim, ilk vital bulguları ölçtüm.",
  },
};

type IlanCvOrnegi = { label: string; recordId: string };
export const ilanCvOrnegi: IlanCvOrnegi = { label: "Ankara Ebelik CV", recordId: "exp-1" };
export const bildirimOrnekleri = [
  { title: "Yeni uygun ilanlar", description: "Tercihlerine uyan yeni bir ilan yayımlandığında.", enabled: true },
  { title: "Başvuru hatırlatmaları", description: "Takip ettiğin ilanın son başvuru tarihi yaklaştığında.", enabled: true },
  { title: "CV önerileri", description: "CV analizine yeni bir öneri eklendiğinde.", enabled: false },
];
