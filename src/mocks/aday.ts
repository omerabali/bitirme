// SAHİBİ: Kişi 2 (Kerem) · Aday tarafında örnek kalan metinler (öneri akışı ve bildirim görünümü).
type CvOnerisi = { exampleAnswer?: string; suggested?: string };

export const cvOnerileri: Record<string, CvOnerisi> = {
  "f-1": { suggested: "Ankara’da ebelik stajı arayan 4. sınıf ebelik öğrencisiyim. Doğumhane ve aile sağlığı merkezi stajlarında deneyim kazandım." },
  "f-2": {
    exampleAnswer: "Doğumhanede hasta kabulünde kimlik ve randevu bilgilerini sisteme girdim, ilk vital bulguları ölçtüm.",
  },
};

export const bildirimOrnekleri = [
  { title: "Yeni uygun ilanlar", description: "Tercihlerine uyan yeni bir ilan yayımlandığında.", enabled: true },
  { title: "Başvuru hatırlatmaları", description: "Takip ettiğin ilanın son başvuru tarihi yaklaştığında.", enabled: true },
  { title: "CV önerileri", description: "CV analizine yeni bir öneri eklendiğinde.", enabled: false },
];
