// Açılıştaki kişiler ve ilanlar. Hiçbiri gerçek değildir; sayfanın en altında tek satırla söylenir.
// Kurum adı bilerek yoktur: uydurma bir şirket gerçek sanılmasın.
import type { CvBilgisi } from "./mahalle/kagit";
import type { IsYeriAdi } from "./mahalle/isyeri";

/** portre.webp şeridindeki yüz sayısı: altı kişi, iki de fırına başvuran */
export const PORTRE_SAYISI = 8;

/** İlanın bir şartı ve onu karşılayan CV satırının sırası; bilgi CV'de yoksa null */
export type Sart = [metin: string, satir: number | null];
export type Kisi = {
  /** portre.webp içindeki sırası */
  portre: number;
  meslek: string;
  aday: string;
  /** "Elif’in" */
  nin: string;
  bolum: string;
  ilan: string;
  /** Haritadaki kısa adı */
  kisa: string;
  /** İlanın şehri ve çalışma türü */
  yer: string;
  cv: [string, string, string, string];
  sart: Sart[];
  /** Eksik şart adayda varsa kendi ekleyeceği satır */
  ekle: string;
};

export const KISILER: Record<IsYeriAdi, Kisi> = {
  klinik: {
    portre: 5,
    meslek: "Ebe",
    aday: "Elif Demir",
    nin: "Elif’in",
    bolum: "Ebelik, 4. sınıf",
    ilan: "Ebelik Stajı (Doğumhane)",
    kisa: "Ebelik Stajı",
    yer: "Ankara, staj",
    cv: ["Doğumhanede 240 saat klinik staj yaptım", "Gebe okulunda emzirme eğitimi anlattım", "NST çekimi ve takibinde görev aldım", "Öğrenci kulübünde sağlık standı kurdum"],
    sart: [["Doğumhane staj deneyimi", 0], ["Gebe eğitimi verebilmek", 1], ["Canlandırma sertifikası", null]],
    ekle: "Yenidoğan canlandırma sertifikam var",
  },
  firin: {
    portre: 1,
    meslek: "Pastacı",
    aday: "Mert Kaya",
    nin: "Mert’in",
    bolum: "Aşçılık, 2. sınıf",
    ilan: "Fırın ve Pastane Stajyeri",
    kisa: "Fırın Stajyeri",
    yer: "İstanbul, staj",
    cv: ["Otel mutfağında kahvaltı ürünleri hazırladım", "Okul kantininde kasada durdum", "Hijyen eğitimi belgesi aldım", "Son kullanma tarihlerini her gün takip ettim"],
    sart: [["Mutfak stajı ya da deneyimi", 0], ["Hijyen eğitimi belgesi", 2], ["Sabah vardiyasına uygunluk", null]],
    ekle: "Sabah vardiyasında çalışabilirim",
  },
  servis: {
    portre: 2,
    meslek: "Oto teknisyeni",
    aday: "Baran Koç",
    nin: "Baran’ın",
    bolum: "Otomotiv, 2. sınıf",
    ilan: "Otomotiv Teknisyeni Stajyeri",
    kisa: "Oto Teknisyeni",
    yer: "Bursa, staj",
    cv: ["Yetkili serviste periyodik bakım yaptım", "OBD cihazıyla arıza kodu okudum", "Fren balatası değişiminde çalıştım", "Yedek parça sayımını tuttum"],
    sart: [["Arıza tespit cihazı kullanabilmek", 1], ["Periyodik bakım deneyimi", 0], ["B sınıfı ehliyet", null]],
    ekle: "B sınıfı ehliyetim var",
  },
  anaokulu: {
    portre: 0,
    meslek: "Öğretmen",
    aday: "Zeynep Aydın",
    nin: "Zeynep’in",
    bolum: "Okul Öncesi, 4. sınıf",
    ilan: "Okul Öncesi Öğretmenliği Stajı",
    kisa: "Okul Öncesi Stajı",
    yer: "Ankara, staj",
    cv: ["Anasınıfında 14 hafta uygulama yaptım", "Drama ve müzik etkinliği planladım", "Kütüphanede masal saati düzenledim", "İlk yardım sertifikamı yeniledim"],
    sart: [["Sınıf içi uygulama deneyimi", 0], ["Drama ya da müzik etkinliği", 1], ["İlk yardım sertifikası", 3]],
    ekle: "",
  },
  santiye: {
    portre: 3,
    meslek: "İnşaat mühendisi",
    aday: "Can Öztürk",
    nin: "Can’ın",
    bolum: "İnşaat Müh., 3. sınıf",
    ilan: "İnşaat Mühendisi Stajyeri (Saha)",
    kisa: "Saha Stajyeri",
    yer: "Kocaeli, staj",
    cv: ["Şantiyede donatı kontrolüne katıldım", "Beton numunesi alımında görev aldım", "AutoCAD ile kalıp planı çizdim", "Metraj tablosunu Excel’de tuttum"],
    sart: [["Saha stajı", 0], ["AutoCAD bilgisi", 2], ["İş güvenliği eğitimi", null]],
    ekle: "İş güvenliği eğitimi aldım",
  },
  kuafor: {
    portre: 4,
    meslek: "Kuaför",
    aday: "Selin Yıldız",
    nin: "Selin’in",
    bolum: "Güzellik Hizmetleri",
    ilan: "Kuaför Kalfası",
    kisa: "Kuaför Kalfası",
    yer: "İzmir, tam zamanlı",
    cv: ["Kalfalık belgemi aldım", "Salonda bir yıl fön ve boya yaptım", "Randevu defterini ben tuttum", "Saç bakım seminerine katıldım"],
    sart: [["Boya uygulaması deneyimi", 1], ["Kalfalık belgesi", 0], ["Hafta sonu çalışabilmek", null]],
    ekle: "Hafta sonu çalışabilirim",
  },
};

/** Mesleklerin sırası: düğmeler, meydandaki kâğıt ve mahalle hep bu sırayla döner */
export const SECENEKLER: IsYeriAdi[] = ["anaokulu", "firin", "servis", "santiye", "kuafor", "klinik"];
/** Mahalledeki sıra: seçilen kişi ilk durağa geçer. İkinci durakta hep eksik şartı olan biri durur */
export function mahalleSirasi(secilen: IsYeriAdi | null): IsYeriAdi[] {
  const s = secilen ? [secilen, ...SECENEKLER.filter((id) => id !== secilen)] : [...SECENEKLER];
  if (!KISILER[s[1]].ekle) [s[1], s[2]] = [s[2], s[1]];
  return s;
}

export const tutan = (k: Kisi) => k.sart.filter(([, s]) => s !== null).length;
/** "3 şartın 2’si" */
export const kacSart = (n: number) => `3 şartın ${["hiçbiri", "1’i", "2’si", "3’ü"][n]}`;
/** İlanın ilk şartını karşılayan satır: hikâyenin sarı satırı */
export const sariSatir = (k: Kisi) => k.cv[k.sart[0][1] as number];
/** Meydandaki kâğıda yazılanlar: sarı satır hep ikinci sırada durur, en kısa satır dar yere, en uzunu geniş yere geçer */
export function kagittaki(k: Kisi): CvBilgisi {
  const sari = sariSatir(k);
  const [kisa, orta, uzun] = k.cv.filter((s) => s !== sari).sort((a, b) => a.length - b.length);
  return { aday: k.aday, bolum: k.bolum, portre: k.portre, satirlar: [orta, sari, kisa, uzun] };
}
/** İlana özel sürümün satır sırası: şartı karşılayanlar öne geçer */
export function ilanSirasi(k: Kisi) {
  const once = k.sart.flatMap(([, s]) => (s === null ? [] : [s]));
  return [...once, ...[0, 1, 2, 3].filter((n) => !once.includes(n))];
}

/** İşveren bölümü: aynı ilana gelen üç başvuru. Boş satır "CV’de yok" demektir */
export const BASVURULAR = {
  ilan: "Fırın ve Pastane Stajyeri",
  sart: ["Mutfak stajı ya da deneyimi", "Hijyen eğitimi belgesi", "Sabah vardiyasına uygunluk"],
  aday: [
    { ad: "Mert Kaya", portre: 1, bolum: "Aşçılık, 2. sınıf", satir: ["Otel mutfağında kahvaltı ürünleri hazırladım", "Hijyen eğitimi belgesi aldım", ""] },
    { ad: "Derya Acar", portre: 6, bolum: "Gıda Teknolojisi, 1. sınıf", satir: ["Okul yemekhanesinde servis hattında çalıştım", "", "Sabah 6’da işe başlayabilirim"] },
    { ad: "Onur Tekin", portre: 7, bolum: "Pastacılık kursu", satir: ["Mahalle pastanesinde bir yaz çıraklık yaptım", "Hijyen eğitimi belgesi aldım", "Üç ay sabah vardiyasında çalıştım"] },
  ],
};
