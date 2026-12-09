export const STEPS = [
  { h: "CV’ni hazırla", p: "PDF yükle ya da bölüm bölüm doldur. Eksik yer kalırsa sana sorulur." },
  { h: "Analiz ve sorular", p: "Kanıt yetmiyorsa kısa bir soru gelir. Cevap vermezsen o bilgi eksik kalır." },
  { h: "Sana uyan ilanlar", p: "Şehir ve çalışma türüne göre süzülür. Yanında neden uyduğu yazar." },
  { h: "İlana özel CV ve takip", p: "Her başvuru kendi sürümünü saklar. Sonraki düzenleme eski kaydı bozmaz." },
] as const;

export const FEATURES = [
  { icon: "message", h: "Ask AI", p: "Eksik kanıt varsa somut bir soru sorar. İstersen atlarsın." },
  { icon: "pen", h: "Fix AI", p: "Yalnızca elindeki bilgiyle taslak yazar. Sen kabul eder, düzeltir veya atlarsın." },
  { icon: "list", h: "Gerekçeli öneriler", p: "İlanın neden listede olduğu ve hangi şartın açık olduğu görünür." },
  { icon: "layers", h: "Sürüm takibi", p: "Hangi CV sürümüyle başvurduğun kayıtlı kalır." },
  { icon: "briefcase", h: "Her meslek için", p: "Yazılım, muhasebe, eğitim, tasarım, sağlık. Pozisyonu sen yazarsın." },
  { icon: "building", h: "İşverene ücretsiz ilan", p: "İlan yayımlamak ücretsiz. Başvurular panelde toplanır." },
] as const;

export const AUDIENCES = {
  aday: {
    label: "Aday",
    lead: "CV’ni güçlendir, ilanı gör, başvurunu takip et.",
    points: ["Kendi CV’n ve ilan listesi", "Eksik bilgide soru, uydurma yok", "İlana özel sürüm ve takip"],
    preview: "Muhasebe · Ankara · Staj",
  },
  isveren: {
    label: "İşveren",
    lead: "İlanını ücretsiz yayımla, başvuruları panelinden yönet.",
    points: ["Taslak, yayında ve kapalı durumlar", "Başvuru kaydı silinmeden kapanır", "Adayın gönderdiği sürüm durur"],
    preview: "Frontend Geliştirici Stajyer",
  },
} as const;

export const BEFORE_AFTER = {
  before: "Muhasebe işlemlerine yardımcı oldum",
  after: "Fatura ve fiş kayıtlarını muhasebe programına girdim, KDV beyannamesi hazırlığına destek oldum.",
  why: "Soru: “Stajında hangi kayıt işlemlerini yaptın?” Cevabın dışında kurum, tarih veya sayı eklenmedi.",
};

export const FAQ = [
  {
    q: "Yapay zekâ CV’me yeni deneyim yazar mı?",
    a: "Hayır. Beyan etmediğin görev, işveren, tarih, sayı veya sertifika eklenmez. Bilgi yoksa sorulur; cevap yoksa o satır eksik kalır.",
  },
  {
    q: "Ücretsiz plan neyi açar?",
    a: "Panonu, CV’ni, ilan listesini ve takip kayıtlarını kullanırsın. Eşleştirme hakkı sınırlıdır ve ekranda kalan hak görünür.",
  },
  {
    q: "İlan yayımlamak ücretli mi?",
    a: "Hayır. İşveren ilanı ücretsiz yayımlar. Aday planının sınırı ilan açmaya uygulanmaz.",
  },
  {
    q: "Başvuru benim yerime gönderilir mi?",
    a: "Hayır. Belgeler ve işveren erişimi senin seçimine bağlıdır. Otomatik dış başvuru yoktur.",
  },
  {
    q: "Veriler nerede duruyor?",
    a: "Hesabın ve CV’n bulut veritabanında, satır düzeyinde erişim kurallarıyla saklanır. İşveren yalnızca kendi ilanına gönderdiğin CV sürümünü okuyabilir; PDF dosyaların gizli bir depoda durur.",
  },
  {
    q: "Mesleğim listede yoksa?",
    a: "Pozisyonu kendin yazarsın. Öneriler yalnızca hız içindir.",
  },
] as const;

export const ROLE_GROUPS = [
  { group: "Sağlık", roles: ["Ebe", "Hemşire", "Eczacı", "Fizyoterapist", "Sağlık teknisyeni"] },
  { group: "Yazılım", roles: ["Yazılım geliştirici", "Veri analisti", "Test mühendisi"] },
  { group: "Eğitim", roles: ["Sınıf öğretmeni", "Okul öncesi öğretmeni", "Rehber öğretmen"] },
  { group: "Finans", roles: ["Muhasebe", "Mali müşavir stajyeri", "Finans asistanı"] },
  { group: "Tasarım", roles: ["Grafik tasarımcı", "Ürün tasarımcısı"] },
] as const;

export const CITIES = ["Ankara", "İstanbul", "İzmir", "Bursa", "Antalya", "Kocaeli", "Konya", "Eskişehir", "Gaziantep", "Trabzon", "Kırklareli"] as const;
