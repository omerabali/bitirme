// Açılıştaki örnek kişiler ve ilanlar. Hiçbiri gerçek değildir; ekranda "(örnek)" yazar.
import type { CvBilgisi } from "./mahalle/kagit";
import type { IsYeriAdi } from "./mahalle/isyeri";

/** İlanın bir şartı ve onu karşılayan CV satırının sırası; bilgi CV'de yoksa null */
export type Sart = [metin: string, satir: number | null];
export type Kisi = {
  meslek: string;
  aday: string;
  /** "Elif’in" */
  nin: string;
  bolum: string;
  ilan: string;
  /** Haritadaki kısa adı */
  kisa: string;
  kurum: string;
  sehir: string;
  cv: [string, string, string, string];
  sart: Sart[];
  /** Eksik şart adayda varsa kendi ekleyeceği satır */
  ekle: string;
};

export const KISILER: Record<IsYeriAdi, Kisi> = {
  klinik: {
    meslek: "Ebe",
    aday: "Elif Demir",
    nin: "Elif’in",
    bolum: "Ebelik, 4. sınıf",
    ilan: "Ebelik Stajı (Doğumhane)",
    kisa: "Ebelik Stajı",
    kurum: "Çankaya Doğum Merkezi",
    sehir: "Ankara",
    cv: ["Doğumhanede 240 saat klinik staj yaptım", "Gebe okulunda emzirme eğitimi anlattım", "NST çekimi ve takibinde görev aldım", "Öğrenci kulübünde sağlık standı kurdum"],
    sart: [["Doğumhane staj deneyimi", 0], ["Gebe eğitimi verebilmek", 1], ["Canlandırma sertifikası", null]],
    ekle: "Yenidoğan canlandırma sertifikam var",
  },
  firin: {
    meslek: "Pastacı",
    aday: "Mert Kaya",
    nin: "Mert’in",
    bolum: "Aşçılık, 2. sınıf",
    ilan: "Fırın ve Pastane Stajyeri",
    kisa: "Fırın ve Pastane Stajyeri",
    kurum: "Moda Fırın",
    sehir: "İstanbul",
    cv: ["Otel mutfağında kahvaltı ürünleri hazırladım", "Okul kantininde kasada durdum", "Hijyen eğitimi belgesi aldım", "Son kullanma tarihlerini her gün takip ettim"],
    sart: [["Mutfak stajı ya da deneyimi", 0], ["Hijyen eğitimi belgesi", 2], ["Sabah vardiyasına uygunluk", null]],
    ekle: "Sabah vardiyasında çalışabilirim",
  },
  servis: {
    meslek: "Oto teknisyeni",
    aday: "Baran Koç",
    nin: "Baran’ın",
    bolum: "Otomotiv, 2. sınıf",
    ilan: "Otomotiv Teknisyeni Stajyeri",
    kisa: "Oto Teknisyeni Stajyeri",
    kurum: "Bursa Oto Servis",
    sehir: "Bursa",
    cv: ["Yetkili serviste periyodik bakım yaptım", "OBD cihazıyla arıza kodu okudum", "Fren balatası değişiminde çalıştım", "Yedek parça sayımını tuttum"],
    sart: [["Arıza tespit cihazı kullanabilmek", 1], ["Periyodik bakım deneyimi", 0], ["B sınıfı ehliyet", null]],
    ekle: "B sınıfı ehliyetim var",
  },
  anaokulu: {
    meslek: "Öğretmen",
    aday: "Zeynep Aydın",
    nin: "Zeynep’in",
    bolum: "Okul Öncesi, 4. sınıf",
    ilan: "Okul Öncesi Öğretmenliği Stajı",
    kisa: "Okul Öncesi Stajı",
    kurum: "Çankaya Eğitim Kurumları",
    sehir: "Ankara",
    cv: ["Anasınıfında 14 hafta uygulama yaptım", "Drama ve müzik etkinliği planladım", "Kütüphanede masal saati düzenledim", "İlk yardım sertifikamı yeniledim"],
    sart: [["Sınıf içi uygulama deneyimi", 0], ["Drama ya da müzik etkinliği", 1], ["İlk yardım sertifikası", 3]],
    ekle: "",
  },
  santiye: {
    meslek: "İnşaat mühendisi",
    aday: "Can Öztürk",
    nin: "Can’ın",
    bolum: "İnşaat Müh., 3. sınıf",
    ilan: "İnşaat Mühendisi Stajyeri (Saha)",
    kisa: "Saha Stajyeri",
    kurum: "Marmara Yapı İnşaat",
    sehir: "Kocaeli",
    cv: ["Şantiyede donatı kontrolüne katıldım", "Beton numunesi alımında görev aldım", "AutoCAD ile kalıp planı çizdim", "Metraj tablosunu Excel’de tuttum"],
    sart: [["Saha stajı", 0], ["AutoCAD bilgisi", 2], ["İş güvenliği eğitimi", null]],
    ekle: "İş güvenliği eğitimi aldım",
  },
  kuafor: {
    meslek: "Kuaför",
    aday: "Selin Yıldız",
    nin: "Selin’in",
    bolum: "Güzellik Hizmetleri",
    ilan: "Kuaför Kalfası",
    kisa: "Kuaför Kalfası",
    kurum: "Alsancak Saç Tasarım",
    sehir: "İzmir",
    cv: ["Kalfalık belgemi aldım", "Salonda bir yıl fön ve boya yaptım", "Randevu defterini ben tuttum", "Saç bakım seminerine katıldım"],
    sart: [["Boya uygulaması deneyimi", 1], ["Kalfalık belgesi", 0], ["Hafta sonu çalışabilmek", null]],
    ekle: "Hafta sonu çalışabilirim",
  },
};

/** Meslek düğmelerinin sırası */
export const SECENEKLER: IsYeriAdi[] = ["klinik", "firin", "servis", "anaokulu", "santiye", "kuafor"];
/** Mahalledeki sıra; seçilen kişi ilk durağa geçer, yerine ilk duraktaki gelir */
export function mahalleSirasi(kim: IsYeriAdi): IsYeriAdi[] {
  const s: IsYeriAdi[] = ["klinik", "firin", "servis", "anaokulu", "kuafor", "santiye"];
  const i = s.indexOf(kim);
  if (i > 0) [s[0], s[i]] = [s[i], s[0]];
  return s;
}

export const tutan = (k: Kisi) => k.sart.filter(([, s]) => s !== null).length;
/** "3 şartın 2’si" */
export const kacSart = (n: number) => `3 şartın ${["hiçbiri", "1’i", "2’si", "3’ü"][n]}`;
/** İlanın ilk şartını karşılayan satır: hikâyenin sarı satırı */
export const sariSatir = (k: Kisi) => k.cv[k.sart[0][1] as number];
/** Meydandaki kâğıda yazılanlar; sarı satır hep ikinci sırada durur */
export function kagittaki(k: Kisi): CvBilgisi {
  const sari = sariSatir(k);
  const [ilk, ...kalan] = k.cv.filter((s) => s !== sari);
  return { aday: k.aday, bolum: k.bolum, satirlar: [ilk, sari, ...kalan] };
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
    { ad: "Mert Kaya", bolum: "Aşçılık, 2. sınıf", satir: ["Otel mutfağında kahvaltı ürünleri hazırladım", "Hijyen eğitimi belgesi aldım", ""] },
    { ad: "Derya Acar", bolum: "Gıda Teknolojisi, 1. sınıf", satir: ["Okul yemekhanesinde servis hattında çalıştım", "", "Sabah 6’da işe başlayabilirim"] },
    { ad: "Onur Tekin", bolum: "Pastacılık kursu", satir: ["Mahalle pastanesinde bir yaz çıraklık yaptım", "Hijyen eğitimi belgesi aldım", "Üç ay sabah vardiyasında çalıştım"] },
  ],
};
