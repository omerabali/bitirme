// Açılış sayfasındaki örnek veriler. Kişiler, kurumlar ve ilanlar gerçek değildir; hepsi "(örnek)" etiketiyle gösterilir.
import anaokulu from "./gorsel/yer-anaokulu.webp";
import firin from "./gorsel/yer-firin.webp";
import klinik from "./gorsel/yer-klinik.webp";
import kuafor from "./gorsel/yer-kuafor.webp";
import ofis from "./gorsel/yer-ofis.webp";
import santiye from "./gorsel/yer-santiye.webp";
import servis from "./gorsel/yer-servis.webp";

export type Sart = {
  metin: string;
  /** Şartı karşılayan CV satırının sırası; bilgi CV'de yoksa null */
  satir: number | null;
};

export type Meslek = {
  id: "klinik" | "firin" | "servis" | "anaokulu" | "santiye" | "ofis" | "kuafor";
  /** Resimdeki etikette ve sekmede görünen kısa ad */
  ad: string;
  gorsel: { src: string; width: number; height: number };
  ilan: string;
  kurum: string;
  yer: string;
  aday: string;
  bolum: string;
  /** Mahalle resmindeki işaretli satıra sığan kısa metin (en çok 30 harf) */
  kisa: string;
  cv: string[];
  sartlar: Sart[];
};

export const MESLEKLER: Meslek[] = [
  {
    id: "klinik",
    ad: "Ebe",
    gorsel: klinik,
    ilan: "Ebelik Stajı (Doğumhane)",
    kurum: "Çankaya Doğum Merkezi (örnek)",
    yer: "Ankara · Staj",
    aday: "Elif Demir (örnek)",
    bolum: "Ebelik · 4. sınıf",
    kisa: "Doğumhanede 240 saat staj",
    cv: ["Doğumhanede 240 saat klinik staj yaptım", "Gebe okulunda emzirme eğitimi anlattım", "NST çekimi ve takibinde görev aldım", "Öğrenci kulübünde sağlık standı kurdum"],
    sartlar: [
      { metin: "Doğumhane staj deneyimi", satir: 0 },
      { metin: "Gebe eğitimi verebilmek", satir: 1 },
      { metin: "Canlandırma sertifikası", satir: null },
    ],
  },
  {
    id: "firin",
    ad: "Pastacı",
    gorsel: firin,
    ilan: "Fırın ve Pastane Stajyeri",
    kurum: "Moda Fırın (örnek)",
    yer: "İstanbul · Staj",
    aday: "Mert Kaya (örnek)",
    bolum: "Aşçılık · 2. sınıf",
    kisa: "Otel mutfağında çalıştım",
    cv: ["Otel mutfağında kahvaltı ürünleri hazırladım", "Okul kantininde kasada durdum", "Hijyen eğitimi belgesi aldım", "Son kullanma tarihlerini her gün takip ettim"],
    sartlar: [
      { metin: "Mutfak stajı ya da deneyimi", satir: 0 },
      { metin: "Hijyen eğitimi belgesi", satir: 2 },
      { metin: "Sabah vardiyasına uygunluk", satir: null },
    ],
  },
  {
    id: "servis",
    ad: "Oto teknisyeni",
    gorsel: servis,
    ilan: "Otomotiv Teknisyeni Stajyeri",
    kurum: "Bursa Oto Servis (örnek)",
    yer: "Bursa · Staj",
    aday: "Baran Koç (örnek)",
    bolum: "Otomotiv Teknolojisi · 2. sınıf",
    kisa: "OBD ile arıza kodu okudum",
    cv: ["Yetkili serviste periyodik bakıma yardım ettim", "OBD cihazıyla arıza kodu okudum", "Fren balatası değişiminde çalıştım", "Yedek parça sayımını tuttum"],
    sartlar: [
      { metin: "Arıza tespit cihazı kullanabilmek", satir: 1 },
      { metin: "Periyodik bakım deneyimi", satir: 0 },
      { metin: "B sınıfı ehliyet", satir: null },
    ],
  },
  {
    id: "anaokulu",
    ad: "Öğretmen",
    gorsel: anaokulu,
    ilan: "Okul Öncesi Öğretmenliği Stajı",
    kurum: "Çankaya Eğitim Kurumları (örnek)",
    yer: "Ankara · Staj",
    aday: "Zeynep Aydın (örnek)",
    bolum: "Okul Öncesi Öğretmenliği · 4. sınıf",
    kisa: "Anasınıfında 14 hafta uygulama",
    cv: ["Anasınıfında 14 hafta uygulama yaptım", "Drama ve müzik etkinliği planladım", "Kütüphanede masal saati düzenledim", "İlk yardım sertifikamı yeniledim"],
    sartlar: [
      { metin: "Sınıf içi uygulama deneyimi", satir: 0 },
      { metin: "Drama ya da müzik etkinliği", satir: 1 },
      { metin: "İlk yardım sertifikası", satir: 3 },
    ],
  },
  {
    id: "santiye",
    ad: "İnşaat mühendisi",
    gorsel: santiye,
    ilan: "İnşaat Mühendisi Stajyeri (Saha)",
    kurum: "Marmara Yapı İnşaat (örnek)",
    yer: "Kocaeli · Staj",
    aday: "Can Öztürk (örnek)",
    bolum: "İnşaat Mühendisliği · 3. sınıf",
    kisa: "Şantiyede donatı kontrolü",
    cv: ["Şantiyede donatı kontrolüne katıldım", "Beton numunesi alımında görev aldım", "AutoCAD ile kalıp planı çizdim", "Metraj tablosunu Excel’de tuttum"],
    sartlar: [
      { metin: "Saha stajı", satir: 0 },
      { metin: "AutoCAD bilgisi", satir: 2 },
      { metin: "İş güvenliği eğitimi", satir: null },
    ],
  },
  {
    id: "ofis",
    ad: "Veri analisti",
    gorsel: ofis,
    ilan: "Veri Analizi Stajyeri",
    kurum: "Kuzey Yazılım (örnek)",
    yer: "Uzaktan · Staj",
    aday: "Ece Aksoy (örnek)",
    bolum: "İstatistik · 4. sınıf",
    kisa: "SQL ile satış raporu",
    cv: ["SQL ile satış raporu hazırladım", "Anket verisini Python ile temizledim", "Power BI’da haftalık pano kurdum", "İngilizce iki makale özetledim"],
    sartlar: [
      { metin: "SQL sorgusu yazabilmek", satir: 0 },
      { metin: "Raporlama aracı deneyimi", satir: 2 },
      { metin: "İngilizce okuyabilmek", satir: 3 },
    ],
  },
  {
    id: "kuafor",
    ad: "Kuaför",
    gorsel: kuafor,
    ilan: "Kuaför Kalfası",
    kurum: "Alsancak Saç Tasarım (örnek)",
    yer: "İzmir · Tam zamanlı",
    aday: "Selin Yıldız (örnek)",
    bolum: "Güzellik Hizmetleri · Mezun",
    kisa: "Bir yıl fön ve boya yaptım",
    cv: ["Kalfalık belgemi aldım", "Salonda bir yıl fön ve boya yaptım", "Randevu defterini ben tuttum", "Saç bakım seminerine katıldım"],
    sartlar: [
      { metin: "Boya uygulaması deneyimi", satir: 1 },
      { metin: "Kalfalık belgesi", satir: 0 },
      { metin: "Hafta sonu çalışabilmek", satir: null },
    ],
  },
];

export const karsilanan = (m: Meslek) => m.sartlar.filter((s) => s.satir !== null).length;
