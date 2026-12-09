# 07 · Karar ve varsayım kaydı

> **Bu belge neyi anlatır?** Kesinleşen kararları, belirsizlik yüzünden seçilen varsayımları, dışarıya bağımlı işleri, ertelenen işleri ve açık çelişkileri.
> **Kural:** Bir karar değişirse eski satır silinmez. Durumu “Yerini aldı” yapılır, yeni satır eklenir ve iki satır birbirine bağlanır. Böylece kodda neden eski davranışın olduğu her zaman izlenebilir.
> **Önceki:** [06 · Çalışma düzeni](06-calisma-duzeni-ve-dogrulama.md) · **Giriş:** [00 · Başlangıç](00-baslangic.md)

---

## 1. Kararlar

Durum değerleri: **Geçerli** · **Uygulandı** (7 Aralık kodunda var) · **Yerini aldı**.

| Kimlik | Karar | Gerekçe | Durum | Tarih |
|---|---|---|---|---|
| K-01 | ProofCV iki taraflı (aday + işveren), Türkçe ve meslekten bağımsız bir platformdur. Aday akışında JobStep.io’nun ürün mantığı referans alınır; ad, logo, metin, görsel ve istatistik kopyalanmaz. | Hedef pazar Türkiye’deki staj ve ilk iş arayanlar; yazılım dışı meslekler de çalışmalı. | Uygulandı | Ara 2026 |
| K-02 | “Kanıta dayalı CV” (transkript, GitHub, sertifika doğrulama, rozet) yapılmaz. | Transkript beceriyi kanıtlamaz; GitHub yazılım dışı mesleklerde anlamsız; sahtecilik denetimi kapsam dışı. | Geçerli | Ara 2026 |
| K-03 | **Uydurma yok:** adayın beyan etmediği görev, kurum, tarih, sayı, araç, sertifika veya unvan CV’ye, ön yazıya ya da gerekçeye girmez. Bilgi eksikse Ask AI sorar; cevap yoksa bilgi eksik kalır. Her değişikliği aday onaylar. | Güvenilirlik ve mülakatta adayı zor durumda bırakmamak. | Geçerli | Ara 2026 |
| K-04 | İşverenin ilan yayımlaması ücretsizdir; işverenin hiçbir işlemi kullanım hakkı harcamaz. | Küçük kurumları platforma çekmek. | Uygulandı | Ara 2026 |
| K-05 | Veritabanı, kimlik doğrulama, dosya depolama ve vektör araması için **Supabase** (PostgreSQL, Auth, Storage, pgvector) kullanılır. Geliştirme için **tek ortak bulut projesi** vardır. | İlişkisel veri, esnek JSON içerik ve anlamsal arama tek yerde; RLS ile satır düzeyi güvenlik. | Geçerli (henüz uygulanmadı) | Ara 2026 |
| K-06 | Uygulama Supabase’e **publishable anahtar** ve kullanıcının oturumuyla bağlanır. Service role (secret) anahtarı yalnızca sunucudaki arka plan işlerinde kullanılır; tarayıcıya, ekran görüntüsüne, mesajlaşmaya ve commit’e girmez. `.env.example`’daki eski anahtar adları güncellenir. | RLS’in her sorguda devrede kalması. | Geçerli | Ara 2026 |
| K-07 | **Prisma kullanılmaz.** Şema Supabase migration’larında (SQL dosyaları) tutulur, veri erişimi Supabase istemcisiyle yapılır, TypeScript tipleri veritabanından üretilir. | Prisma tam yetkili bağlantıyla RLS’i atlar; RLS, fonksiyon, tetikleyici ve depolama kuralları Prisma şemasıyla ifade edilemez. | Geçerli | Ara 2026 |
| K-08 | Tarayıcı veritabanına doğrudan yazmaz. Bütün okuma ve yazmalar sunucu işlemlerinden (Next.js Server Action) geçer. Tek istisna: adayın kendi klasörüne CV dosyası yüklemesi (depolama kurallarıyla sınırlı). | Girdi doğrulama ve iş kuralları tek yerde. | Geçerli | Ara 2026 |
| K-09 | Asıl güvenlik veritabanındaki **RLS politikalarıdır**. Sayfa yönlendirmesi yalnızca kolaylıktır. | Arayüzde veya sunucu işleminde hata olsa bile başkasının verisi dönmez. | Geçerli | Ara 2026 |
| K-10 | Bir hesabın tek rolü olur (aday veya işveren) ve rol değişmez. İlk sürümlerde bir işveren hesabı = bir şirket. | Yetki kurallarını basit ve denetlenebilir tutmak. | Geçerli | Ara 2026 |
| K-11 | CV dosyası yalnızca PDF ve en fazla 5 MB. Taranmış (resim) PDF okunmaz; aday formla devam eder. | Ayrıştırma bileşeninin kapsamı; OCR süresi. | Geçerli (7 Aralık’ta DOC/DOCX de seçilebiliyor, F4) | Ara 2026 |
| K-12 | CV sürümleri **değişmez**. Her kayıt yeni sürüm üretir. Başvuruda kullanılan sürüm başvuruya ve takip kaydına kilitlenir. İlana özel CV ana CV’den ayrı bir kayıttır ve kendi sürümleri vardır. | Aday sonradan CV’sini değiştirse de işveren gönderileni görür. | Kısmen uygulandı (yalnızca etiket kilidi; F2, F3) | Ara 2026 |
| K-13 | **Kredi (kullanım hakkı)** özellik bazında ve aylık dönemle sınırlanır. Listeye bakmak, kaydetmek, başvurmak ücretsizdir. Aynı istek iki kez hak düşürmez; başarısız işlem hak tüketmez; her harcama değişmez bir defterde tutulur. | Yapay zekâ maliyetini sınırlamak, kullanıcıya adil davranmak. | Kısmen uygulandı (yalnızca eşleştirme, tarayıcıda) | Ara 2026 |
| K-14 | Plan değişikliğinde dönem tarihi korunur; yükseltmede limit hemen artar, düşürmede dönem sonunda uygulanır; kullanılan haklar korunur. | Kullanıcı dönemi sıfırlayarak hak kazanamasın. | Geçerli (7 Aralık’ta dönem yeniden başlıyor, F8) | Ara 2026 |
| K-15 | Eşleştirme üç adımdır: süz (yayında + şehir/uzaktan + çalışma türü), sırala, gerekçe göster. Zorunlu şartların karşılanması ile anlamsal benzerlik ayrı değerlendirilir ve ayrı gösterilir. Puan işe alınma olasılığı olarak sunulmaz. | Şeffaflık. | Kısmen uygulandı (kelime tabanlı) | Ara 2026 |
| K-16 | Dış ilan önce **aday tarafından elle** eklenir. Otomatik kaynak yalnızca kullanım ve yeniden yayımlama koşulları yazılı olarak uygunsa eklenir; sayfanın herkese açık olması izin sayılmaz. | Hukuki risk. | Geçerli | Ara 2026 |
| K-17 | Yapay zekâ aday adına hiçbir siteye başvuru göndermez. Dış başvuruda aday kaynak sitede başvurur ve geri dönüp “Başvurdum” der; dış bağlantıya tıklamak durumu değiştirmez. | Kontrol adayda kalmalı. | Geçerli | Ara 2026 |
| K-18 | Projede gerçek tahsilat yapılmaz. Pro, ödeme sağlayıcısının deneme ortamında alınır; ücretli yetki yalnızca imzası doğrulanmış sunucu bildirimiyle açılır. Sağlayıcı yetişmezse **demo ödeme modu** kullanılır (bkz. [05 · 4.2](05-yol-haritasi-mayis-2027.md)). | Bitirme projesi kapsamı. | Geçerli | Ara 2026 |
| K-19 | Klasör sahipliği: herkes yalnızca kendi alanına yazar. **Ortak veri sözleşmesi, ortak bileşenler, migration’lar, RLS ve ortak ilan/başvuru tanımlarının tek sorumlusu Ömer’dir.** | Paralel çalışırken çakışmayı önlemek. | Uygulandı | Ara 2026 |
| K-20 | Docker: veritabanı Docker’da yerel çalıştırılmaz (K-05). Web uygulaması için Compose dosyası isteğe bağlıdır. İkinci dönemdeki Python CV servisi Docker imajı olarak gelir. | 6 Aralık’ta yerel veritabanı fikri bırakıldı; Python bağımlılıkları en çok Docker’dan kazanır. | Geçerli | 6 Ara 2026 |
| K-21 | Proje dokümanları `docs/` altındaki bu Markdown dosyalarıdır. Daha önce verilen Word dokümanları (Sistem Dokümanı 3.0, 25 Aralık Planı 2.0) bunların önceki hâlidir; çelişkide **Markdown geçerlidir.** [PLAN.md](PLAN.md) tarihî kayıt olarak kalır. | Ajanlar repodaki belgeyi okur. | Geçerli | 6 Ara 2026 |
| K-22 | Final hedefi **Mayıs 2027 başında sunuma hazır sistemdir.** Daha önceki “Haziran’da final” planının yerini aldı. | Yeni yol haritası. | Geçerli | 6 Ara 2026 |
| K-23 | İlk sürümlerde yönetici paneli yoktur. Moderasyon (şikâyet edilen ilan) proje ekibi tarafından Supabase panelinden yapılır ve denetim kaydına yazılır. Yayından önce yönetici onayı ancak kötüye kullanım görülürse açılacak bir seçenektir. | Kapsam. | Geçerli | 6 Ara 2026 |
| K-24 | Next.js 16 kuralları: istek ara katmanının adı “proxy”dir; dinamik parametre kullanan sayfa iki dosyaya bölünür (sayfa sarmalayıcısı + istemci içeriği). | Derleme hataları yaşandı. | Uygulandı | Ara 2026 |
| K-25 | Bütün örnek kişi ve kurum adları uydurmadır ve “(örnek)” etiketi taşır; sahte yorum, puan veya istatistik kullanılmaz. Test e-postaları `example.com` uzantılıdır. | Dürüstlük, KVKK. | Uygulandı | Ara 2026 |
| K-26 | İşveren başvuruları ilana **ilan kimliğiyle** bağlanır; başvuru anında ilanın görev ve şartları başvuruya kopyalanır. | 7 Aralık’ta başlık değişince başvurular kayboluyordu (F6). | Geçerli | 6 Ara 2026 |
| K-27 | Arayüz Türkçedir; büyük/küçük harf ve karşılaştırmalar Türkçe kurallarıyla (i/İ, ı/I) yapılır. | Türkçe metin doğruluğu. | Uygulandı | Ara 2026 |
| K-28 | İşveren notu `applications` içinde değil, ayrı `application_notes` tablosunda tutulur; yalnızca ilan sahibi okur ve yazar. | Sütun izinleri satıra göre değişemez: aday ve işveren aynı veritabanı rolünde olduğu için not başvuru satırında kalsaydı aday da okuyabilirdi. Tablo sayısı 13’ten 14’e çıktı. | Uygulandı | 9 Ara 2026 |
| K-29 | Eşleştirme sonucu sunucuda hesaplanır, en fazla 50 ilan saklanır; kayıt ve hak düşümü tek veritabanı işleminde (`record_match_run`) yapılır. Platform başvurusu `apply_to_job`, CV sürümü `save_cv_version`, plan `choose_plan` ile yapılır; bu tablolara doğrudan yazma izni yoktur. | Çift tık, iki sekme ve yarım işlemde hakkın ve kayıtların tutarlı kalması. | Uygulandı | 9 Ara 2026 |
| K-30 | PDF dosyası tarayıcıdan doğrudan özel depolama alanına yüklenir, ardından sunucu işlemi dosya kaydını yazar; kayıt başarısızsa dosya silinir. | Sunucu işlemlerinin 1 MB gövde sınırı; 5 MB’a kadar PDF. | Uygulandı | 9 Ara 2026 |

## 2. Varsayımlar

Bir varsayım doğrulanırsa “Doğrulandı” olur ve gerekirse karara dönüşür.

| Kimlik | Varsayım | Neden gerekti | Etkilediği yer | Doğrulayacak |
|---|---|---|---|---|
| V-01 | Final sunumunun kesin günü bilinmiyor. Sistem **3 Mayıs 2027** itibarıyla sunuma hazır olacak şekilde planlandı. | Tarih verilmedi. | [05](05-yol-haritasi-mayis-2027.md) | Ömer (bölümden öğrenir) |
| V-02 | Plan limitleri (aylık): Ücretsiz → eşleştirme 3, tam CV analizi 3, Fix AI önerisi 10, ilana özel CV 1, ön yazı 1. Pro (örnek) → 15, 20, 100, 15, 15. | Kesinleşmedi. | [02 · 8](02-urun-akislari.md), [03 · 6](03-teknik-tasarim.md) | Ekip, Nisan |
| V-03 | Pro planın fiyatı yok; ekranda “Fiyat belirlenmedi” yazar. | Kesinleşmedi. | Plan ekranı | Ekip, Nisan |
| V-04 | Supabase bölgesi Avrupa (Frankfurt). | Türkiye’ye yakın, KVKK açısından AB. | [03](03-teknik-tasarim.md) | Ömer, 8 Aralık |
| V-05 | Ocak 2027’nin ilk yarısı final sınavları; kapasite düşük. 4–17 Ocak arası yalnızca hata düzeltme ve hazırlık. | Akademik takvim. | [05](05-yol-haritasi-mayis-2027.md) | Ekip |
| V-06 | Dönem içinde kişi başı haftada 12–15 saat, 18–24 Aralık ve Nisan sonu yoğun haftalarda 20 saat. | Kapasite bilinmiyor. | Bütün planlar | Ekip |
| V-07 | Geliştirmede e-posta doğrulaması kapalı; pilot ve finalde açık. | Hazır e-posta servisinin gönderim sınırı düşük. | [02 · 1](02-urun-akislari.md) | Ömer, 24 Aralık |
| V-08 | Anlamsal arama için OpenAI’nin güncel küçük embedding modeli kullanılır. | Maliyet/başarı dengesi. | [03 · 9](03-teknik-tasarim.md) | Ömer, Mart |
| V-09 | GitHub’da `main` dalına doğrudan gönderim kapalı ve PR onayı zorunlu olmalı; ayar repodan görülemedi. | Dal koruması görünmüyor. | [06](06-calisma-duzeni-ve-dogrulama.md) | Ömer, 8 Aralık |
| V-10 | OpenAI için ekibin ortak hesabı ve aylık bir harcama sınırı olacak. | Bütçe belirsiz. | B-02 | Ömer |
| V-11 | KVKK metinleri pilottan önce danışman hocayla gözden geçirilir. | Hukuki görüş gerekli. | [03 · 12](03-teknik-tasarim.md) | Ömer, Nisan |
| V-12 | Yönetici rolünü (moderasyon) proje ekibi yürütür. | Yönetici paneli yok (K-23). | [02 · 9](02-urun-akislari.md) | — |
| V-13 | PDF üretimi sunucuda, HTML şablonundan tarayıcı motoruyla yapılır; Türkçe karakterler gömülü yazı tipiyle. | Seçilmedi. | [03 · 2](03-teknik-tasarim.md) | Kerem + Ömer, Nisan |
| V-14 | Zamanlanmış işler Supabase’in zamanlayıcısıyla (pg_cron) çalışır. | Seçilmedi. | [03 · 11](03-teknik-tasarim.md) | Ömer, Mart |
| V-15 | Dağıtım: web uygulaması bir Next.js barındırma hizmetinde, veritabanı Supabase bulutunda, Python servisi konteyner çalıştırabilen bir barındırmada. | Seçilmedi. | [05](05-yol-haritasi-mayis-2027.md) | Ömer, Nisan |
| V-16 | İlan sınırları: bir şirketin aynı anda en fazla 20 yayındaki ilanı, günde en fazla 10 yeni ilanı. | Kötüye kullanım önlemi. | [02 · 5](02-urun-akislari.md) | Murat, Mayıs |
| V-17 | Ödeme sağlayıcısı Türkiye’de çalışan ve deneme ortamı olan biri olacak. | Seçilmedi. | B-03 | Ömer, Mart |

## 3. Dış bağımlılıklar

Bağımlılık gecikirse çekirdek akış **yedek yolla** ayakta kalır.

| Kimlik | Bağımlılık | Gerektiği sürüm | Sorumlu | Gecikirse yedek yol |
|---|---|---|---|---|
| B-01 | Önceki RAG çalışmasının CV parçalama ve analiz mantığı. **Kodu repoya gelmeyecek; mantığı Ömer tarafından yeniden yazılacak.** | Şubat (v0.3) | Ömer | CV formu her zaman çalışır; PDF’ten yalnızca düz metin çıkarılıp aday kendisi alanlara yerleştirir. Servis sözleşmesi aynı kalır. |
| B-02 | OpenAI API anahtarı ve bütçe | Mart (v0.4) | Ömer | Kurallı kontroller (model gerektirmez) çalışır; Ask/Fix örnek akışla kalır ve “Örnek” rozeti taşır. |
| B-03 | Ödeme sağlayıcısının deneme hesabı | Nisan (v0.5) | Ömer | Demo ödeme modu: ödeme sayfası taklit edilir, Pro yetkisi sunucuda “demo” işaretiyle açılır. |
| B-04 | Dış ilan kaynağının yazılı izni | Nisan, isteğe bağlı | Ömer | Otomatik kaynak yapılmaz; yalnızca elle ekleme. |
| B-05 | Supabase organizasyonu ve ücretsiz plan sınırları (kullanılmayan proje bir hafta sonra duraklar) | 8 Aralık | Ömer | Sunumdan önceki gün kontrol ve yeniden açma. |
| B-06 | E-posta gönderim sağlayıcısı | Nisan (v0.5) | Ömer | Yalnızca uygulama içi bildirim. |
| B-07 | Pilot kullanıcılar (öğrenciler) | Nisan sonu | Üçü | Ekip içi kullanılabilirlik testi ve uydurma örnek set. |
| B-08 | Dağıtım hesabı | Nisan (v0.9) | Ömer | Yerelde üretim derlemesiyle sunum. |
| B-09 | Bölümün final tarihi | Mart | Ömer | V-01 varsayımı. |

## 4. Ertelenen işler

| Kimlik | İş | Neden ertelendi | Ne zaman yeniden bakılır |
|---|---|---|---|
| E-01 | Taranmış PDF için OCR | Süre | Mayıs sonrası |
| E-02 | Ortak takvim / randevu seçimi | Kapsam | Mayıs sonrası |
| E-03 | Otomatik dış ilan kaynağı | İzin (B-04) | İzin gelirse v0.9 |
| E-04 | Yönetici paneli ve yayın onayı | K-23 | Kötüye kullanım görülürse |
| E-05 | E-posta özetleri (günlük/haftalık) | Kapasite | v0.9’da zaman kalırsa |
| E-06 | Fatura | Gerçek tahsilat yok | — |
| E-07 | İşverende birden çok kullanıcı ve şirket | K-10 | Mayıs sonrası |
| E-08 | Gerçek tahsilat | K-18 | — |
| E-09 | İngilizce arayüz | Hedef pazar | Mayıs sonrası |
| E-10 | Hesap silme ve veri indirme ekranları | Kapasite | v0.9 (KVKK için gerekli) |

## 5. Açık çelişkiler

Bir ajan veya geliştirici belgelerle kod arasında ya da iki belge arasında çelişki bulursa **buraya yeni satır ekler**, kendi işine varsayımla devam eder ve PR açıklamasında satır kimliğini yazar. Ömer haftalık olarak çözer.

| Kimlik | Bulan | Tarih | Çelişki | Geçici varsayım | Çözüm |
|---|---|---|---|---|---|
| Ç-01 | Ömer | 6 Ara 2026 | [docs/PLAN.md](PLAN.md) finali Haziran’a koyuyor; bu belgeler Mayıs başına. | Bu belgeler geçerli (K-21, K-22). | PLAN.md’nin başına yönlendirme notu eklendi. |
| Ç-02 | Ömer | 6 Ara 2026 | `docs/promptlar/` 7 Aralık görevlerini anlatıyor; 25 Aralık görevleri [04](04-surum-25-aralik.md)’te. | 25 Aralık için 04 geçerli. | Promptlar tarihî kayıt olarak kalır. |
