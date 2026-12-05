// İşveren paneline özel örnek veri ve tipler. Tüm kişi ve kurum adları "(örnek)" etiketlidir.

export type ApplicationStage = "yeni" | "incelemede" | "mulakat" | "sonuclandi";

export const STAGE_LABELS: Record<ApplicationStage, string> = {
  yeni: "Yeni",
  incelemede: "İncelemede",
  mulakat: "Mülakat",
  sonuclandi: "Sonuçlandı",
};

export interface RequirementCheck {
  text: string;
  met: boolean;
}

export interface ApplicantCvPreview {
  email: string;
  phone: string;
  city: string;
  summary: string;
  education: {
    school: string;
    department: string;
    period: string;
    note?: string;
  }[];
  experience: {
    title: string;
    organization: string;
    period: string;
    bullets: string[];
  }[];
  skills: string[];
  certificates: string[];
}

export interface EmployerApplicant {
  id: string;
  fullName: string;
  school: string;
  department: string;
  /** İlan yayımlanınca id değişebildiği için eşleştirme başlığa göre yapılır */
  jobTitle: string;
  stage: ApplicationStage;
  appliedAt: string;
  cvVersionLabel: string;
  matchReason: string;
  requirements: RequirementCheck[];
  cv: ApplicantCvPreview;
  initialNote?: string;
  initialInterviewAt?: string;
  demo: true;
}

export interface EmployerStats {
  weeklyViews: number;
  avgResponseHours: number;
}

export const EMPLOYER_STATS: EmployerStats = {
  weeklyViews: 148,
  avgResponseHours: 6,
};

export const EMPLOYER_APPLICANTS: EmployerApplicant[] = [
  {
    id: "app-1",
    fullName: "Elif Kaya (örnek)",
    school: "Ankara Sağlık Bilimleri Üniversitesi (örnek)",
    department: "Ebelik · 4. sınıf",
    jobTitle: "Ebelik Stajı (Doğumhane)",
    stage: "yeni",
    appliedAt: "2026-12-03T10:30:00.000Z",
    cvVersionLabel: "Doğumhane Stajı Özel CV (v2)",
    matchReason:
      "Doğumhane ve aile sağlığı merkezi staj deneyimi, vital bulgu takibi ve Temel Yaşam Desteği sertifikası ilan şartlarıyla birebir örtüşüyor.",
    requirements: [
      { text: "Ebelik bölümü 3. veya 4. sınıf öğrencisi olmak", met: true },
      { text: "Temel yaşam desteği eğitimi almış olmak", met: true },
      { text: "Hafta içi en az 3 gün staja katılabilmek", met: true },
    ],
    cv: {
      email: "elif.kaya@ornek.com",
      phone: "0500 000 01 01",
      city: "Ankara",
      summary:
        "Ebelik 4. sınıf öğrencisiyim. Doğumhane ve aile sağlığı merkezi stajlarımda hasta kabul, gebe izlemi ve lohusa bakımı süreçlerinde aktif görev aldım.",
      education: [
        {
          school: "Ankara Sağlık Bilimleri Üniversitesi (örnek)",
          department: "Ebelik (Lisans)",
          period: "2023 – 2027",
          note: "4. sınıf · GNO: 3.42",
        },
      ],
      experience: [
        {
          title: "Stajyer Ebe",
          organization: "Üniversite Hastanesi Doğumhanesi (örnek)",
          period: "Eyl 2025 – Oca 2026",
          bullets: [
            "Doğumhane hasta kabul ve HBYS kayıt işlemlerine destek verdim",
            "Gebe izleminde vital bulguları düzenli ölçüp ekibe raporladım",
            "Doğum sonrası anne bakımında ve emzirme eğitiminde görev aldım",
          ],
        },
        {
          title: "Stajyer",
          organization: "Yenimahalle Aile Sağlığı Merkezi (örnek)",
          period: "Şub 2025 – Haz 2025",
          bullets: ["Bebek izlemi ve aşı takvimi kayıtlarında hemşire ekibine destek oldum"],
        },
      ],
      skills: ["Vital bulgu takibi", "Hasta kabul ve kayıt", "Emzirme eğitimi", "HBYS kullanımı", "Temel yaşam desteği"],
      certificates: ["Temel Yaşam Desteği Eğitimi (2025)", "Anne Sütü ve Emzirme Danışmanlığı Semineri (2025)"],
    },
    demo: true,
  },
  {
    id: "app-2",
    fullName: "Zeynep Demir (örnek)",
    school: "Kuzey Sağlık Bilimleri Fakültesi (örnek)",
    department: "Ebelik · 4. sınıf",
    jobTitle: "Ebelik Stajı (Doğumhane)",
    stage: "incelemede",
    appliedAt: "2026-12-02T14:15:00.000Z",
    cvVersionLabel: "Klinik Doğumhane CV",
    matchReason:
      "Kadın doğum servisi gözlem stajı ve NST takibi tecrübesi öne çıkıyor; hafta içi devam durumu CV özetinde belirtilmiş.",
    requirements: [
      { text: "Ebelik bölümü 3. veya 4. sınıf öğrencisi olmak", met: true },
      { text: "Temel yaşam desteği eğitimi almış olmak", met: true },
      { text: "Hafta içi en az 3 gün staja katılabilmek", met: true },
    ],
    cv: {
      email: "zeynep.demir@ornek.com",
      phone: "0500 000 01 02",
      city: "Ankara",
      summary:
        "Hafta içi 4 gün klinik staja uygun, doğumhane ve kadın doğum polikliniği süreçlerine hâkim ebelik son sınıf öğrencisiyim.",
      education: [
        {
          school: "Kuzey Sağlık Bilimleri Fakültesi (örnek)",
          department: "Ebelik (Lisans)",
          period: "2023 – 2027",
          note: "4. sınıf",
        },
      ],
      experience: [
        {
          title: "Klinik Stajyer",
          organization: "Bilkent Eğitim Kliniği (örnek)",
          period: "Mar 2026 – Haz 2026",
          bullets: [
            "Gebe polikliniğinde NST cihazı hazırlığı ve hasta yönlendirmesi yaptım",
            "Doğum sonrası ilk 2 saatlik anne-bebek takibinde gözlem ve kayıt tuttum",
          ],
        },
      ],
      skills: ["NST hazırlığı", "Gebe izlemi", "Lohusa bakımı", "Hasta iletişimi"],
      certificates: ["Temel Yaşam Desteği Sertifikası (2024)"],
    },
    initialNote: "Klinik iletişimi güçlü görünüyor, mülakat listesine alınabilir.",
    demo: true,
  },
  {
    id: "app-3",
    fullName: "Merve Yıldız (örnek)",
    school: "Batıkent Sağlık Bilimleri Fakültesi (örnek)",
    department: "Ebelik · 3. sınıf",
    jobTitle: "Ebelik Stajı (Doğumhane)",
    stage: "mulakat",
    appliedAt: "2026-12-01T16:45:00.000Z",
    cvVersionLabel: "Ankara Doğumhane Başvuru CV",
    matchReason:
      "3. sınıf ebelik öğrencisi olarak ilk yardım ve temel yaşam desteği sertifikasına sahip; HBYS kullanımı tercih edilen nitelikte artı sağlıyor.",
    requirements: [
      { text: "Ebelik bölümü 3. veya 4. sınıf öğrencisi olmak", met: true },
      { text: "Temel yaşam desteği eğitimi almış olmak", met: true },
      { text: "Hafta içi en az 3 gün staja katılabilmek", met: false },
    ],
    cv: {
      email: "merve.yildiz@ornek.com",
      phone: "0500 000 01 03",
      city: "Ankara",
      summary:
        "Ebelik 3. sınıf öğrencisiyim. Hasta kayıt sistemleri ve doğum öncesi eğitim süreçlerinde deneyim kazanmak istiyorum.",
      education: [
        {
          school: "Batıkent Sağlık Bilimleri Fakültesi (örnek)",
          department: "Ebelik",
          period: "2024 – 2028",
          note: "3. sınıf",
        },
      ],
      experience: [
        {
          title: "Gönüllü Stajyer",
          organization: "Etlik Anne Sağlığı Merkezi (örnek)",
          period: "Tem 2025 – Eyl 2025",
          bullets: [
            "HBYS üzerinden randevu ve gebe takip kartı girişlerine yardım ettim",
            "Emzirme bilgilendirme broşürlerinin sunumuna eşlik ettim",
          ],
        },
      ],
      skills: ["HBYS", "Vital bulgu ölçümü", "Hasta karşılama", "Ekip çalışması"],
      certificates: ["Temel Yaşam Desteği ve İlk Yardım (2025)"],
    },
    initialNote: "Hafta içi 3 gün katılım uygunluğu mülakatta teyit edilecek.",
    initialInterviewAt: "2026-12-09T11:00",
    demo: true,
  },
  {
    id: "app-4",
    fullName: "Ayşe Nur Çelik (örnek)",
    school: "Ankara Ebelik Yüksekokulu (örnek)",
    department: "Ebelik · 4. sınıf",
    jobTitle: "Ebelik Stajı (Doğumhane)",
    stage: "yeni",
    appliedAt: "2026-12-03T15:20:00.000Z",
    cvVersionLabel: "Ana CV (v1)",
    matchReason:
      "4. sınıf ebelik öğrencisi ve doğum öncesi hazırlık sınıflarında gönüllü deneyimi var; Temel Yaşam Desteği sertifikası CV'de açıkça yer almıyor.",
    requirements: [
      { text: "Ebelik bölümü 3. veya 4. sınıf öğrencisi olmak", met: true },
      { text: "Temel yaşam desteği eğitimi almış olmak", met: false },
      { text: "Hafta içi en az 3 gün staja katılabilmek", met: true },
    ],
    cv: {
      email: "aysenur.celik@ornek.com",
      phone: "0500 000 01 04",
      city: "Ankara",
      summary:
        "Gebe eğitimi ve anne-bebek dostu hastane uygulamalarına ilgi duyan ebelik 4. sınıf öğrencisiyim.",
      education: [
        {
          school: "Ankara Ebelik Yüksekokulu (örnek)",
          department: "Ebelik",
          period: "2023 – 2027",
          note: "4. sınıf",
        },
      ],
      experience: [
        {
          title: "Stajyer Öğrenci",
          organization: "Keçiören Kadın Sağlığı Polikliniği (örnek)",
          period: "Eki 2025 – Ara 2025",
          bullets: ["Gebe eğitimi sınıflarında sunum hazırlığına ve kayıt alımına destek oldum"],
        },
      ],
      skills: ["Gebe eğitimi", "Lohusa takibi", "Empatik iletişim"],
      certificates: ["Anne Dostu Hastane Sempozyumu Katılım Belgesi (2025)"],
    },
    demo: true,
  },
  {
    id: "app-5",
    fullName: "Büşra Arslan (örnek)",
    school: "Gölbaşı Sağlık Bilimleri Fakültesi (örnek)",
    department: "Ebelik · 3. sınıf",
    jobTitle: "Ebelik Stajı (Doğumhane)",
    stage: "sonuclandi",
    appliedAt: "2026-11-29T09:10:00.000Z",
    cvVersionLabel: "Doğumhane Stajı CV",
    matchReason:
      "Tüm zorunlu şartları karşılıyor; önceki dönem yaz stajında doğrudan doğumhane ekibiyle çalışmış.",
    requirements: [
      { text: "Ebelik bölümü 3. veya 4. sınıf öğrencisi olmak", met: true },
      { text: "Temel yaşam desteği eğitimi almış olmak", met: true },
      { text: "Hafta içi en az 3 gün staja katılabilmek", met: true },
    ],
    cv: {
      email: "busra.arslan@ornek.com",
      phone: "0500 000 01 05",
      city: "Ankara",
      summary:
        "Doğumhane ekibine hızlı uyum sağlayabilen, temel yaşam desteği sertifikalı ebelik 3. sınıf öğrencisiyim.",
      education: [
        {
          school: "Gölbaşı Sağlık Bilimleri Fakültesi (örnek)",
          department: "Ebelik",
          period: "2024 – 2028",
          note: "3. sınıf",
        },
      ],
      experience: [
        {
          title: "Yaz Stajyeri",
          organization: "Çankaya Doğum Merkezi (örnek)",
          period: "Haz 2025 – Ağu 2025",
          bullets: [
            "Doğumhane kabul bankosunda ön kayıt ve evrak düzenleme süreçlerini yürüttüm",
            "Lohusa odalarında emzirme desteği ve vital kontrol takibi yaptım",
          ],
        },
      ],
      skills: ["Vital bulgu takibi", "HBYS", "Emzirme desteği", "Hasta güvenliği"],
      certificates: ["Temel Yaşam Desteği Eğitimi (2025)"],
    },
    initialNote: "Kabul teklifi iletildi, evrak teslimi bekleniyor.",
    demo: true,
  },
  {
    id: "app-6",
    fullName: "Selin Aydın (örnek)",
    school: "Orta Anadolu Teknik Üniversitesi (örnek)",
    department: "Bilgisayar Mühendisliği · 3. sınıf",
    jobTitle: "Bilgi İşlem Stajyeri",
    stage: "incelemede",
    appliedAt: "2026-12-02T11:00:00.000Z",
    cvVersionLabel: "Bilgi İşlem Stajı CV",
    matchReason:
      "Bilgisayar mühendisliği 3. sınıf; ağ kurulumu ve yardım masası deneyimi var, temel SQL biliyor.",
    requirements: [
      { text: "Bilgisayar veya yazılım mühendisliği öğrencisi olmak", met: true },
      { text: "Temel ağ ve donanım bilgisi", met: true },
      { text: "Hastane bilgi yönetim sistemi (HBYS) deneyimi", met: false },
    ],
    cv: {
      email: "selin.aydin@ornek.com",
      phone: "0500 000 01 06",
      city: "Ankara",
      summary: "Sağlık kurumlarında bilgi işlem altyapısını yakından öğrenmek ve yardım masası tecrübemi geliştirmek istiyorum.",
      education: [
        {
          school: "Orta Anadolu Teknik Üniversitesi (örnek)",
          department: "Bilgisayar Mühendisliği",
          period: "2023 – 2027",
          note: "3. sınıf",
        },
      ],
      experience: [
        {
          title: "Yardım Masası Stajyeri",
          organization: "Kızılay Bilişim Hizmetleri (örnek)",
          period: "Tem 2025 – Ağu 2025",
          bullets: ["Ofis ağındaki 40 bilgisayarın kurulum ve bakımına destek verdim", "Kullanıcı taleplerini yardım masası sisteminde kaydedip çözdüm"],
        },
      ],
      skills: ["Ağ kurulumu", "Windows sistem yönetimi", "SQL (temel)"],
      certificates: ["Ağ Temelleri Kursu (2025)"],
    },
    demo: true,
  },
  {
    id: "app-7",
    fullName: "Defne Şahin (örnek)",
    school: "Ankara İktisat ve Yönetim Üniversitesi (örnek)",
    department: "İşletme · 4. sınıf",
    jobTitle: "Muhasebe Stajyeri",
    stage: "yeni",
    appliedAt: "2026-12-03T09:00:00.000Z",
    cvVersionLabel: "Muhasebe Stajı CV",
    matchReason:
      "İşletme 4. sınıf; fatura kaydı ve e-Defter uygulamalarında staj deneyimi, Excel'i ileri düzeyde kullanıyor.",
    requirements: [
      { text: "İşletme, iktisat veya muhasebe öğrencisi olmak", met: true },
      { text: "Muhasebe programı deneyimi", met: true },
      { text: "SGK işlemleri bilgisi", met: false },
    ],
    cv: {
      email: "defne.sahin@ornek.com",
      phone: "0500 000 01 07",
      city: "Ankara",
      summary: "Sağlık sektöründe muhasebe ve finans süreçlerini öğrenmek isteyen işletme öğrencisiyim.",
      education: [
        {
          school: "Ankara İktisat ve Yönetim Üniversitesi (örnek)",
          department: "İşletme",
          period: "2022 – 2026",
          note: "4. sınıf",
        },
      ],
      experience: [
        {
          title: "Muhasebe Stajyeri",
          organization: "Ostim Mali Müşavirlik (örnek)",
          period: "Haz 2025 – Ağu 2025",
          bullets: ["Aylık 300'ü aşkın alış-satış faturasını muhasebe programına kaydettim", "Banka ekstrelerinin mutabakatına destek verdim"],
        },
      ],
      skills: ["Ön muhasebe", "Excel (ileri)", "e-Fatura / e-Defter"],
      certificates: ["Bilgisayarlı Muhasebe Sertifikası (2025)"],
    },
    demo: true,
  },
  {
    id: "app-8",
    fullName: "Kübra Koç (örnek)",
    school: "Ankara Meslek Yüksekokulu (örnek)",
    department: "Halkla İlişkiler · Mezun",
    jobTitle: "Hasta Danışma Görevlisi",
    stage: "mulakat",
    appliedAt: "2026-11-30T13:40:00.000Z",
    cvVersionLabel: "Hasta Danışma CV (v2)",
    matchReason:
      "Halkla ilişkiler mezunu; 2 yıl çağrı merkezi deneyimi var, İngilizce iletişim kurabiliyor.",
    requirements: [
      { text: "Ön lisans veya lisans mezunu olmak", met: true },
      { text: "En az 6 ay müşteri hizmetleri deneyimi", met: true },
    ],
    cv: {
      email: "kubra.koc@ornek.com",
      phone: "0500 000 01 08",
      city: "Ankara",
      summary: "Hastaları ve yakınlarını doğru birime yönlendirerek kurumda güler yüzlü bir ilk temas noktası olmak istiyorum.",
      education: [
        {
          school: "Ankara Meslek Yüksekokulu (örnek)",
          department: "Halkla İlişkiler ve Tanıtım",
          period: "2021 – 2023",
          note: "Mezun",
        },
      ],
      experience: [
        {
          title: "Müşteri Temsilcisi",
          organization: "Başkent Çağrı Merkezi (örnek)",
          period: "Eki 2023 – Kas 2025",
          bullets: ["Günde ortalama 80 çağrıyı yanıtlayıp talepleri ilgili birime yönlendirdim", "Şikâyet kayıtlarını takip ederek çözüm süresini kısalttım"],
        },
      ],
      skills: ["Hasta ve müşteri iletişimi", "Randevu sistemleri", "İngilizce (B1)"],
      certificates: ["Etkili İletişim Eğitimi (2024)"],
    },
    initialInterviewAt: "2026-12-10T14:30",
    demo: true,
  },
  {
    id: "app-9",
    fullName: "İrem Özkan (örnek)",
    school: "Ege Kıyı Üniversitesi (örnek)",
    department: "Grafik Tasarım · 4. sınıf",
    jobTitle: "Kurumsal İletişim Stajyeri",
    stage: "yeni",
    appliedAt: "2026-12-03T17:05:00.000Z",
    cvVersionLabel: "İletişim Stajı CV",
    matchReason:
      "Grafik tasarım 4. sınıf; sağlık kampanyası afişleri hazırlamış, sosyal medya içerik takvimi yönetmiş.",
    requirements: [
      { text: "Grafik tasarım, iletişim veya halkla ilişkiler öğrencisi olmak", met: true },
      { text: "Portfolyo paylaşmak", met: true },
    ],
    cv: {
      email: "irem.ozkan@ornek.com",
      phone: "0500 000 01 09",
      city: "İzmir",
      summary: "Hasta bilgilendirme materyallerini daha anlaşılır ve erişilebilir hale getirmek istiyorum.",
      education: [
        {
          school: "Ege Kıyı Üniversitesi (örnek)",
          department: "Grafik Tasarım",
          period: "2023 – 2027",
          note: "4. sınıf",
        },
      ],
      experience: [
        {
          title: "Tasarım Stajyeri",
          organization: "Alsancak Reklam Ajansı (örnek)",
          period: "Şub 2026 – May 2026",
          bullets: ["Bir aile sağlığı merkezi için aşı bilgilendirme afiş serisi tasarladım", "Aylık sosyal medya içerik takvimini hazırladım"],
        },
      ],
      skills: ["Adobe Illustrator", "Figma", "Sosyal medya içeriği"],
      certificates: ["Erişilebilir Tasarım Atölyesi (2025)"],
    },
    demo: true,
  },
];
