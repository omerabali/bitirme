// Demo verisi. Tüm kişi, kurum ve ilanlar örnektir; `demo: true` ile işaretlenir.
import type { Company, CvAnalysis, CvData, Job, PlanDef } from "@/lib/types";

const T0 = "2026-12-01T09:00:00.000Z";

export const PLANS: PlanDef[] = [
  {
    id: "ucretsiz",
    name: "Ücretsiz",
    priceLabel: "0 ₺",
    monthlyMatchRuns: 3,
    features: ["CV formu ve sürümler", "İlan listesi, kaydetme ve platform başvurusu", "Başvuru takibi", "Ayda 3 eşleştirme çalıştırması"],
  },
  {
    id: "pro",
    name: "Pro (örnek)",
    priceLabel: "Fiyat belirlenmedi",
    monthlyMatchRuns: 15,
    features: ["Ücretsiz plandaki her şey", "Ayda 15 eşleştirme çalıştırması", "Yakında: daha fazla CV analizi, Fix AI, ilana özel CV ve ön yazı"],
  },
];

export const EMPLOYER_COMPANY: Company = {
  id: "c-cankaya",
  name: "Çankaya Doğum Merkezi (örnek)",
  sector: "Sağlık",
  city: "Ankara",
  demo: true,
};

const companies: Company[] = [
  EMPLOYER_COMPANY,
  { id: "c-kadikoy", name: "Kadıköy Kadın Sağlığı Kliniği (örnek)", sector: "Sağlık", city: "İstanbul", demo: true },
  { id: "c-yenimahalle", name: "Yenimahalle Aile Sağlığı Merkezi (örnek)", sector: "Sağlık", city: "Ankara", demo: true },
  { id: "c-bilkent", name: "Kuzey Yazılım (örnek)", sector: "Yazılım", city: "Ankara", demo: true },
  { id: "c-cankaya-kolej", name: "Çankaya Eğitim Kurumları (örnek)", sector: "Eğitim", city: "Ankara", demo: true },
  { id: "c-ostim-muhasebe", name: "Ostim Mali Müşavirlik (örnek)", sector: "Finans", city: "Ankara", demo: true },
  { id: "c-levent-tasarim", name: "Levent Kreatif Ajans (örnek)", sector: "Tasarım", city: "İstanbul", demo: true },
  { id: "c-bornova-lojistik", name: "Bornova Lojistik (örnek)", sector: "Lojistik", city: "İzmir", demo: true },
  { id: "c-karsiyaka", name: "Karşıyaka Doğumevi (örnek)", sector: "Sağlık", city: "İzmir", demo: true },
  // Her meslekten örnek: hukuk, mühendislik, turizm, gıda, medya, tarım…
  { id: "c-kizilay-hukuk", name: "Kızılay Hukuk Bürosu (örnek)", sector: "Hukuk", city: "Ankara", demo: true },
  { id: "c-marmara-yapi", name: "Marmara Yapı İnşaat (örnek)", sector: "İnşaat", city: "Kocaeli", demo: true },
  { id: "c-nilufer-makine", name: "Nilüfer Makine Sanayi (örnek)", sector: "Üretim", city: "Bursa", demo: true },
  { id: "c-konyaalti-otel", name: "Konyaaltı Sahil Oteli (örnek)", sector: "Turizm", city: "Antalya", demo: true },
  { id: "c-alsancak-mimarlik", name: "Alsancak Mimarlık Atölyesi (örnek)", sector: "Mimarlık", city: "İzmir", demo: true },
  { id: "c-moda-dijital", name: "Moda Dijital Pazarlama (örnek)", sector: "Pazarlama", city: "İstanbul", demo: true },
  { id: "c-luleburgaz-gida", name: "Lüleburgaz Gıda (örnek)", sector: "Gıda", city: "Kırklareli", demo: true },
  { id: "c-odunpazari-eczane", name: "Odunpazarı Eczanesi (örnek)", sector: "Eczacılık", city: "Eskişehir", demo: true },
  { id: "c-selcuklu-veteriner", name: "Selçuklu Veteriner Kliniği (örnek)", sector: "Veterinerlik", city: "Konya", demo: true },
  { id: "c-anadolu-market", name: "Anadolu Market Zinciri (örnek)", sector: "Perakende", city: "İstanbul", demo: true },
  { id: "c-karadeniz-haber", name: "Karadeniz Haber Ajansı (örnek)", sector: "Medya", city: "Trabzon", demo: true },
  { id: "c-sehitkamil-ticaret", name: "Şehitkamil Dış Ticaret (örnek)", sector: "Dış Ticaret", city: "Gaziantep", demo: true },
  { id: "c-sisli-danismanlik", name: "Şişli Psikolojik Danışmanlık Merkezi (örnek)", sector: "Psikoloji", city: "İstanbul", demo: true },
  { id: "c-baskent-elektrik", name: "Başkent Elektrik Taahhüt (örnek)", sector: "Enerji", city: "Ankara", demo: true },
  { id: "c-osmangazi-oto", name: "Osmangazi Oto Servis (örnek)", sector: "Otomotiv", city: "Bursa", demo: true },
  { id: "c-trakya-tarim", name: "Trakya Tarım Kooperatifi (örnek)", sector: "Tarım", city: "Kırklareli", demo: true },
  { id: "c-uskudar-fizyo", name: "Üsküdar Fizik Tedavi Merkezi (örnek)", sector: "Sağlık", city: "İstanbul", demo: true },
  { id: "c-baskent-sosyal", name: "Başkent Sosyal Hizmet Vakfı (örnek)", sector: "Sosyal Hizmet", city: "Ankara", demo: true },
];

function job(p: Omit<Job, "createdAt" | "updatedAt" | "status" | "sourceType" | "applyMethod" | "demo"> & Partial<Job>): Job {
  return {
    status: "yayinda",
    sourceType: "platform",
    applyMethod: "platform",
    createdAt: T0,
    updatedAt: T0,
    demo: true,
    ...p,
  };
}

const jobs: Job[] = [
  job({
    id: "j-istanbul-ebe",
    companyId: "c-kadikoy",
    companyName: "Kadıköy Kadın Sağlığı Kliniği (örnek)",
    title: "Ebe",
    sector: "Sağlık",
    city: "İstanbul",
    workType: "tam-zamanli",
    workMode: "yerinde",
    tasks: ["Gebe izlemi ve doğum öncesi bakım", "Doğum sonrası anne ve bebek takibi"],
    requirements: ["Ebelik lisans mezunu olmak", "En az 1 yıl deneyim"],
    preferred: ["Emzirme danışmanlığı sertifikası"],
  }),
  job({
    id: "j-ankara-hemsire-staj",
    companyId: "c-yenimahalle",
    companyName: "Yenimahalle Aile Sağlığı Merkezi (örnek)",
    title: "Hemşirelik ve Ebelik Gönüllü Stajı",
    sector: "Sağlık",
    city: "Ankara",
    workType: "staj",
    workMode: "yerinde",
    tasks: ["Aşı takvimi ve bebek izlemi kayıtlarına destek", "Hasta kabulünde vital bulgu ölçümü"],
    requirements: ["Hemşirelik veya ebelik bölümü öğrencisi olmak"],
    preferred: ["Hastane bilgi yönetim sistemi (HBYS) deneyimi"],
    deadline: "2027-01-15",
  }),
  job({
    id: "j-ankara-ebe-yari",
    companyId: "c-yenimahalle",
    companyName: "Yenimahalle Aile Sağlığı Merkezi (örnek)",
    title: "Yarı Zamanlı Ebe",
    sector: "Sağlık",
    city: "Ankara",
    workType: "yari-zamanli",
    workMode: "yerinde",
    tasks: ["Gebe izlemi", "Aile planlaması danışmanlığı"],
    requirements: ["Ebelik lisans mezunu olmak"],
    preferred: [],
  }),
  job({
    id: "j-ankara-backend-staj",
    companyId: "c-bilkent",
    companyName: "Kuzey Yazılım (örnek)",
    title: "Backend Geliştirici Stajyer",
    sector: "Yazılım",
    city: "Ankara",
    workType: "staj",
    workMode: "hibrit",
    tasks: ["REST API geliştirme", "PostgreSQL ile veri modeli tasarımı"],
    requirements: ["Bilgisayar veya yazılım mühendisliği öğrencisi olmak", "Python veya TypeScript bilgisi"],
    preferred: ["Git kullanımı"],
  }),
  job({
    id: "j-izmir-ebe-staj",
    companyId: "c-karsiyaka",
    companyName: "Karşıyaka Doğumevi (örnek)",
    title: "Ebelik Stajı",
    sector: "Sağlık",
    city: "İzmir",
    workType: "staj",
    workMode: "yerinde",
    tasks: ["Doğumhanede hasta kabulüne destek", "Lohusa bakımı"],
    requirements: ["Ebelik bölümü öğrencisi olmak"],
    preferred: [],
  }),
  job({
    id: "j-ankara-ogretmen-staj",
    companyId: "c-cankaya-kolej",
    companyName: "Çankaya Eğitim Kurumları (örnek)",
    title: "Okul Öncesi Öğretmenliği Stajı",
    sector: "Eğitim",
    city: "Ankara",
    workType: "staj",
    workMode: "yerinde",
    tasks: ["Sınıf içi etkinliklere destek", "Gelişim gözlem formlarının doldurulması"],
    requirements: ["Okul öncesi öğretmenliği öğrencisi olmak"],
    preferred: ["Drama veya müzik etkinliği deneyimi"],
    deadline: "2027-02-01",
  }),
  job({
    id: "j-ankara-muhasebe-staj",
    companyId: "c-ostim-muhasebe",
    companyName: "Ostim Mali Müşavirlik (örnek)",
    title: "Muhasebe Stajyeri",
    sector: "Finans",
    city: "Ankara",
    workType: "staj",
    workMode: "yerinde",
    tasks: ["Fatura ve fiş kayıtlarının girilmesi", "Beyanname hazırlığına destek"],
    requirements: ["İşletme, iktisat veya muhasebe öğrencisi olmak", "Excel bilgisi"],
    preferred: ["Logo veya Mikro programı deneyimi"],
  }),
  job({
    id: "j-ankara-frontend-staj",
    companyId: "c-bilkent",
    companyName: "Kuzey Yazılım (örnek)",
    title: "Frontend Geliştirici Stajyer",
    sector: "Yazılım",
    city: "Ankara",
    workType: "staj",
    workMode: "hibrit",
    tasks: ["React ile arayüz bileşenleri geliştirme", "Tasarım ekibiyle birlikte ekran uygulama"],
    requirements: ["Bilgisayar veya yazılım mühendisliği öğrencisi olmak", "JavaScript veya TypeScript bilgisi"],
    preferred: ["Tailwind CSS deneyimi"],
  }),
  job({
    id: "j-uzaktan-veri-staj",
    companyId: "c-bilkent",
    companyName: "Kuzey Yazılım (örnek)",
    title: "Veri Analizi Stajyeri",
    sector: "Yazılım",
    city: "Ankara",
    workType: "staj",
    workMode: "uzaktan",
    tasks: ["SQL ile rapor sorguları yazma", "Panolar için veri hazırlama"],
    requirements: ["İstatistik, mühendislik veya ilgili bölüm öğrencisi olmak", "SQL bilgisi"],
    preferred: ["Python ile veri analizi"],
  }),
  job({
    id: "j-istanbul-grafik",
    companyId: "c-levent-tasarim",
    companyName: "Levent Kreatif Ajans (örnek)",
    title: "Junior Grafik Tasarımcı",
    sector: "Tasarım",
    city: "İstanbul",
    workType: "tam-zamanli",
    workMode: "hibrit",
    tasks: ["Sosyal medya görselleri hazırlama", "Marka kılavuzuna uygun tasarım"],
    requirements: ["Grafik tasarım veya iletişim tasarımı mezunu olmak", "Figma veya Adobe araçları"],
    preferred: ["Hareketli grafik deneyimi"],
  }),
  job({
    id: "j-istanbul-ebe-staj",
    companyId: "c-kadikoy",
    companyName: "Kadıköy Kadın Sağlığı Kliniği (örnek)",
    title: "Ebelik Stajı (Gebe Polikliniği)",
    sector: "Sağlık",
    city: "İstanbul",
    workType: "staj",
    workMode: "yerinde",
    tasks: ["Gebe izlem formlarının doldurulması", "Doğum öncesi eğitim sınıflarına destek"],
    requirements: ["Ebelik bölümü öğrencisi olmak"],
    preferred: [],
    deadline: "2027-01-20",
  }),
  job({
    id: "j-izmir-lojistik",
    companyId: "c-bornova-lojistik",
    companyName: "Bornova Lojistik (örnek)",
    title: "Lojistik Operasyon Uzman Yardımcısı",
    sector: "Lojistik",
    city: "İzmir",
    workType: "tam-zamanli",
    workMode: "yerinde",
    tasks: ["Sevkiyat planlaması", "Depo stok takibi"],
    requirements: ["Lojistik veya işletme mezunu olmak"],
    preferred: ["SAP deneyimi"],
  }),
  job({
    id: "j-ankara-hemsire",
    companyId: "c-yenimahalle",
    companyName: "Yenimahalle Aile Sağlığı Merkezi (örnek)",
    title: "Hemşire",
    sector: "Sağlık",
    city: "Ankara",
    workType: "tam-zamanli",
    workMode: "yerinde",
    tasks: ["Hasta bakımı ve ilaç uygulamaları", "Hasta kayıtlarının tutulması"],
    requirements: ["Hemşirelik lisans mezunu olmak"],
    preferred: ["Acil servis deneyimi"],
  }),
  job({
    id: "j-ankara-ik-staj",
    companyId: "c-ostim-muhasebe",
    companyName: "Ostim Mali Müşavirlik (örnek)",
    title: "İnsan Kaynakları Stajyeri",
    sector: "İnsan Kaynakları",
    city: "Ankara",
    workType: "staj",
    workMode: "hibrit",
    tasks: ["Aday ön görüşmelerine destek", "Personel özlük dosyalarının düzenlenmesi"],
    requirements: ["Üniversite öğrencisi olmak"],
    preferred: ["Psikoloji veya işletme bölümü"],
  }),
  job({
    id: "j-uzaktan-icerik",
    companyId: "c-levent-tasarim",
    companyName: "Levent Kreatif Ajans (örnek)",
    title: "İçerik Editörü (Yarı Zamanlı)",
    sector: "Tasarım",
    city: "İstanbul",
    workType: "yari-zamanli",
    workMode: "uzaktan",
    tasks: ["Blog ve sosyal medya metinleri yazma", "Yazım ve imla denetimi"],
    requirements: ["Türkçe yazım becerisi"],
    preferred: ["Portfolyo"],
  }),
];


type Ek = [id: string, companyId: string, title: string, workType: Job["workType"], workMode: Job["workMode"], tasks: string[], requirements: string[], preferred: string[], deadline?: string];
/** Her meslekten ek örnek ilanlar. Şirket adı, sektör ve şehir şirketten gelir. */
const EK: Ek[] = [
  ["j-hukuk-staj", "c-kizilay-hukuk", "Hukuk Stajyeri", "staj", "yerinde", ["Dilekçe ve sözleşme taslağı hazırlama", "Duruşma dosyalarının takibi", "İçtihat araştırması"], ["Hukuk fakültesi 3. veya 4. sınıf öğrencisi olmak", "UYAP kullanımına aşinalık"], ["İngilizce hukuki metin okuma"], "2027-02-15"],
  ["j-hukuk-avukat", "c-kizilay-hukuk", "Avukat (Yeni Mezun)", "tam-zamanli", "hibrit", ["Ticaret ve iş hukuku dosyalarını yürütme", "Müvekkil görüşmeleri"], ["Avukatlık ruhsatı", "Hukuk fakültesi mezunu olmak"], ["İş hukuku deneyimi"]],
  ["j-insaat-saha", "c-marmara-yapi", "İnşaat Mühendisi Stajyer (Saha)", "staj", "yerinde", ["Şantiyede metraj ve hakediş hazırlığına destek", "Günlük saha raporları", "İş güvenliği kontrollerine katılım"], ["İnşaat mühendisliği öğrencisi olmak", "AutoCAD bilgisi"], ["Primavera veya MS Project"], "2027-03-01"],
  ["j-insaat-teknik-ofis", "c-marmara-yapi", "Teknik Ofis Mühendisi", "tam-zamanli", "yerinde", ["Proje çizimlerini kontrol etme", "Taşeron hakedişleri"], ["İnşaat mühendisliği mezunu olmak", "AutoCAD ve Excel bilgisi"], ["SAP2000 veya ETABS"]],
  ["j-makine-uretim", "c-nilufer-makine", "Makine Mühendisi Stajyer (Üretim)", "staj", "yerinde", ["Üretim hattında verimlilik ölçümü", "Teknik resim ve parça listesi hazırlama"], ["Makine mühendisliği öğrencisi olmak", "SolidWorks bilgisi"], ["Yalın üretim eğitimi"], "2027-02-28"],
  ["j-endustri-kalite", "c-nilufer-makine", "Kalite Kontrol Uzman Yardımcısı", "tam-zamanli", "yerinde", ["Giriş ve son kontrol ölçümleri", "Uygunsuzluk raporları"], ["Endüstri veya makine mühendisliği mezunu olmak", "ISO 9001 bilgisi"], ["Ölçüm aletleri deneyimi"]],
  ["j-otel-on-buro", "c-konyaalti-otel", "Ön Büro Stajyeri", "staj", "yerinde", ["Misafir giriş ve çıkış işlemleri", "Rezervasyon programı kullanımı"], ["Turizm ve otelcilik öğrencisi olmak", "İngilizce iletişim"], ["Almanca veya Rusça"], "2027-04-15"],
  ["j-otel-asci", "c-konyaalti-otel", "Aşçı Yardımcısı (Sezonluk)", "tam-zamanli", "yerinde", ["Soğuk ve sıcak mutfak hazırlığı", "Hijyen kurallarına uygun çalışma"], ["Aşçılık veya gastronomi eğitimi", "Hijyen eğitimi sertifikası"], ["Otel mutfağı deneyimi"]],
  ["j-mimarlik-staj", "c-alsancak-mimarlik", "Mimarlık Stajyeri", "staj", "hibrit", ["Avan ve uygulama projesi çizimi", "3B modelleme ve görselleştirme"], ["Mimarlık öğrencisi olmak", "AutoCAD ve SketchUp bilgisi"], ["Lumion veya V-Ray"], "2027-02-20"],
  ["j-icmimar", "c-alsancak-mimarlik", "İç Mimar (Junior)", "tam-zamanli", "yerinde", ["Konut projelerinde malzeme seçimi", "Uygulama detayları"], ["İç mimarlık mezunu olmak", "Portfolyo"], ["3ds Max bilgisi"]],
  ["j-dijital-pazarlama", "c-moda-dijital", "Dijital Pazarlama Stajyeri", "staj", "uzaktan", ["Sosyal medya içerik takvimi", "Reklam kampanyası raporları"], ["İletişim, işletme veya pazarlama öğrencisi olmak", "Sosyal medya platformlarına hâkimiyet"], ["Google Analytics sertifikası"], "2027-01-31"],
  ["j-icerik-uzmani", "c-moda-dijital", "Sosyal Medya Uzmanı", "tam-zamanli", "hibrit", ["Marka hesaplarının yönetimi", "Topluluk etkileşimi"], ["En az 1 yıl sosyal medya deneyimi", "Canva veya Photoshop bilgisi"], ["Video kurgu"]],
  ["j-gida-muhendis", "c-luleburgaz-gida", "Gıda Mühendisi Stajyer", "staj", "yerinde", ["Üretim hijyen denetimleri", "Laboratuvar analizlerine destek", "HACCP kayıtları"], ["Gıda mühendisliği öğrencisi olmak", "HACCP bilgisi"], ["Mikrobiyoloji laboratuvar deneyimi"], "2027-03-10"],
  ["j-gida-uretim", "c-luleburgaz-gida", "Üretim Planlama Uzman Yardımcısı", "tam-zamanli", "yerinde", ["Haftalık üretim planı", "Stok ve hammadde takibi"], ["Endüstri veya gıda mühendisliği mezunu olmak", "Excel bilgisi"], ["ERP deneyimi"]],
  ["j-eczane-teknisyen", "c-odunpazari-eczane", "Eczane Teknisyeni", "tam-zamanli", "yerinde", ["Reçete karşılama ve stok kontrolü", "Hasta bilgilendirme"], ["Eczane hizmetleri programı mezunu olmak"], ["Medula kullanımı"]],
  ["j-eczacilik-staj", "c-odunpazari-eczane", "Eczacılık Stajyeri", "staj", "yerinde", ["İlaç danışmanlığına eşlik", "Stok ve miad takibi"], ["Eczacılık fakültesi öğrencisi olmak"], ["Dermokozmetik ürün bilgisi"], "2027-02-10"],
  ["j-veteriner-staj", "c-selcuklu-veteriner", "Veteriner Hekim Stajyeri", "staj", "yerinde", ["Klinik muayenelere eşlik", "Aşı ve kayıt takibi"], ["Veteriner fakültesi 4. veya 5. sınıf öğrencisi olmak"], ["Küçük hayvan kliniği deneyimi"], "2027-03-05"],
  ["j-perakende-yonetici", "c-anadolu-market", "Mağaza Yönetici Adayı", "tam-zamanli", "yerinde", ["Vardiya ve ekip planlama", "Satış ve stok raporları"], ["Üniversite mezunu olmak", "Hafta sonu çalışabilmek"], ["Perakende deneyimi"]],
  ["j-perakende-kasiyer", "c-anadolu-market", "Kasiyer (Yarı Zamanlı)", "yari-zamanli", "yerinde", ["Kasa işlemleri", "Reyon düzeni"], ["Hafta sonu çalışabilmek"], ["Müşteri hizmetleri deneyimi"]],
  ["j-muhabir-staj", "c-karadeniz-haber", "Muhabir Stajyeri", "staj", "hibrit", ["Haber takibi ve röportaj", "Haber metni yazımı"], ["Gazetecilik veya iletişim öğrencisi olmak", "Türkçe yazım becerisi"], ["Fotoğraf ve video çekimi"], "2027-02-01"],
  ["j-dis-ticaret", "c-sehitkamil-ticaret", "Dış Ticaret Uzman Yardımcısı", "tam-zamanli", "yerinde", ["İhracat evrakları hazırlama", "Gümrük süreçlerinin takibi"], ["Uluslararası ticaret veya işletme mezunu olmak", "İngilizce yazışma"], ["Arapça bilgisi"]],
  ["j-dis-ticaret-staj", "c-sehitkamil-ticaret", "Dış Ticaret Stajyeri", "staj", "uzaktan", ["Müşteri yazışmaları", "Navlun teklifi karşılaştırma"], ["Uluslararası ticaret veya lojistik öğrencisi olmak", "İngilizce yazışma"], ["Excel bilgisi"], "2027-01-25"],
  ["j-psikolog-staj", "c-sisli-danismanlik", "Psikoloji Stajyeri", "staj", "yerinde", ["Danışan kabul süreçlerine eşlik", "Test uygulama ve puanlamaya destek"], ["Psikoloji 3. veya 4. sınıf öğrencisi olmak"], ["Çocuk ve ergen çalışmalarına ilgi"], "2027-02-25"],
  ["j-elektrik-staj", "c-baskent-elektrik", "Elektrik-Elektronik Mühendisi Stajyer", "staj", "yerinde", ["Pano ve kablo projelerine destek", "Saha keşfine katılım"], ["Elektrik veya elektrik-elektronik mühendisliği öğrencisi olmak", "AutoCAD bilgisi"], ["Güneş enerjisi projelerine ilgi"], "2027-03-15"],
  ["j-oto-teknisyen", "c-osmangazi-oto", "Otomotiv Teknisyeni", "tam-zamanli", "yerinde", ["Periyodik bakım ve arıza tespiti", "Servis kayıtlarının tutulması"], ["Otomotiv teknolojisi programı mezunu olmak", "B sınıfı ehliyet"], ["Elektrikli araç eğitimi"]],
  ["j-ziraat-staj", "c-trakya-tarim", "Ziraat Mühendisi Stajyer", "staj", "yerinde", ["Tarla gözlemi ve verim kayıtları", "Üreticilere gübreleme danışmanlığına eşlik"], ["Ziraat mühendisliği öğrencisi olmak"], ["B sınıfı ehliyet"], "2027-04-01"],
  ["j-fizyoterapist", "c-uskudar-fizyo", "Fizyoterapist", "tam-zamanli", "yerinde", ["Rehabilitasyon programı uygulama", "Hasta ilerleme kayıtları"], ["Fizyoterapi ve rehabilitasyon mezunu olmak"], ["Manuel terapi sertifikası"]],
  ["j-sosyal-hizmet", "c-baskent-sosyal", "Sosyal Hizmet Uzmanı Stajyeri", "staj", "yerinde", ["Vaka ziyaretlerine eşlik", "Sosyal inceleme raporu taslağı"], ["Sosyal hizmet öğrencisi olmak"], ["Gönüllülük deneyimi"], "2027-02-12"],
];

const sirket = new Map(companies.map((c) => [c.id, c]));
for (const [id, companyId, title, workType, workMode, tasks, requirements, preferred, deadline] of EK) {
  const c = sirket.get(companyId)!;
  jobs.push(job({ id, companyId, companyName: c.name, title, sector: c.sector, city: c.city, workType, workMode, tasks, requirements, preferred, ...(deadline ? { deadline } : {}) }));
}

// Yayın zamanlarını sektörler arasında sırayla dağıt: "en yeni" sıralaması tek bir mesleğe yığılmasın.
{
  const bySector = new Map<string, Job[]>();
  for (const j of jobs) bySector.set(j.sector, [...(bySector.get(j.sector) ?? []), j]);
  const queues = [...bySector.values()];
  const order: Job[] = [];
  while (queues.some((q) => q.length)) for (const q of queues) if (q.length) order.push(q.shift()!);
  order.forEach((j, k) => {
    j.createdAt = j.updatedAt = new Date(Date.parse(T0) - k * 47 * 60_000).toISOString();
  });
}

/** İşveren panelindeki "Örnek ilanı doldur" düğmesi bu taslağı kullanır. Yayımlanınca adayın önerilerinde ilk sıraya çıkar. */
export const SAMPLE_EMPLOYER_JOB: Omit<Job, "id" | "createdAt" | "updatedAt" | "status"> = {
  companyId: EMPLOYER_COMPANY.id,
  companyName: EMPLOYER_COMPANY.name,
  title: "Ebelik Stajı (Doğumhane)",
  sector: "Sağlık",
  city: "Ankara",
  workType: "staj",
  workMode: "yerinde",
  tasks: [
    "Doğumhanede hasta kabul ve kayıt işlemlerine destek",
    "Gebe izleminde vital bulguların takibi",
    "Lohusa bakımına ve emzirme eğitimine yardım",
  ],
  requirements: [
    "Ebelik bölümü 3. veya 4. sınıf öğrencisi olmak",
    "Temel yaşam desteği eğitimi almış olmak",
    "Hafta içi en az 3 gün staja katılabilmek",
  ],
  preferred: ["Hastane bilgi yönetim sistemi (HBYS) deneyimi"],
  deadline: "2027-01-31",
  applyMethod: "platform",
  sourceType: "platform",
  demo: true,
};

export const SAMPLE_CV: CvData = {
  id: "cv-ana",
  version: 1,
  label: "Ana CV",
  personal: { fullName: "Elif Kaya", email: "elif.kaya@ornek.com", phone: "0500 000 00 00", city: "Ankara" },
  summary: "Ebelik 4. sınıf öğrencisiyim. Doğumhane ve aile sağlığı merkezi stajlarım oldu.",
  experience: [
    {
      id: "exp-1",
      company: "Üniversite Hastanesi Doğumhanesi (örnek)",
      title: "Stajyer Ebe",
      start: "2025-09",
      end: "2026-01",
      bullets: [
        "Hasta kabul ve kayıt işlemlerine destek oldum",
        "Gebe izleminde vital bulguları ölçüp kaydettim",
        "Doğum sonrası bakımda ekibe yardım ettim",
      ],
    },
    {
      id: "exp-2",
      company: "Aile Sağlığı Merkezi (örnek)",
      title: "Stajyer",
      start: "2025-02",
      end: "2025-06",
      bullets: ["Bebek izlemi ve aşı kayıtlarında görev aldım"],
    },
  ],
  education: [
    {
      id: "edu-1",
      school: "Ankara Sağlık Bilimleri Üniversitesi (örnek)",
      department: "Ebelik",
      start: "2023",
      end: "2027",
      note: "4. sınıf",
    },
  ],
  skills: ["Vital bulgu takibi", "Hasta kabul ve kayıt", "Emzirme eğitimi", "Temel yaşam desteği"],
  certificates: [{ id: "cert-1", name: "Temel Yaşam Desteği Eğitimi", issuer: "Beyan edilmiştir", year: "2025" }],
  demo: true,
};

export const SAMPLE_ANALYSIS: CvAnalysis = {
  cvId: "cv-ana",
  overall: 64,
  atsReadable: true,
  sections: [
    { section: "ozet", score: 48, note: "Hedef rol ve güçlü yanın belirsiz." },
    { section: "deneyim", score: 70, note: "Görevler var, kapsam ve sonuç az." },
    { section: "egitim", score: 85, note: "Bölüm ve sınıf bilgisi açık." },
    { section: "beceriler", score: 72, note: "Mesleki beceriler doğru, araçlar eksik." },
    { section: "sertifikalar", score: 60, note: "Kurum ve tarih bilgisi tamamlanabilir." },
  ],
  findings: [
    {
      id: "f-1",
      section: "ozet",
      title: "Özet hedef pozisyonu söylemiyor",
      reason: "İşverenin ilk okuduğu bölüm; hangi tür staj aradığın belli değil.",
      priority: "yuksek",
    },
    {
      id: "f-2",
      section: "deneyim",
      recordId: "exp-1",
      quote: "Hasta kabul ve kayıt işlemlerine destek oldum",
      title: "Hasta kabulünde ne yaptığın belirsiz",
      reason: "Hangi işlemleri yaptığın yazmıyor; ilanlarda bu görev sık geçiyor.",
      priority: "orta",
      askQuestion: "Doğumhane stajında hasta kabulüyle ilgili hangi işleri yaptın?",
    },
    {
      id: "f-3",
      section: "genel",
      title: "Staj tarihleri ile eğitim tarihleri tutarlı",
      reason: "Bütün CV birlikte kontrol edildi; çakışma yok.",
      priority: "dusuk",
    },
  ],
  createdAt: T0,
  demo: true,
};

/** Örnek veri: supabase/seed.sql bu listelerden üretilir (scripts/seed-sql.mjs). */
export const SEED = { companies, jobs };
